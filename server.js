require('dotenv').config();
const express = require('express');
const http = require('http');
const path = require('path');
const bodyParser = require('body-parser');
const mongoose = require('mongoose');
const cors = require('cors');

const Message = require('./models/Message');

const app = express();
const server = http.createServer(app);
const io = require('socket.io')(server, {cors:{origin:'*'}});

const PORT = process.env.PORT || 8080;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/whatsapp';

app.use(cors());
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, 'public')));

// connect to MongoDB
mongoose.connect(MONGODB_URI, {useNewUrlParser:true, useUnifiedTopology:true})
  .then(()=> console.log('Connected to MongoDB'))
  .catch(err=> console.warn('MongoDB connection warning:', err.message));

// Webhook-style endpoint to receive payloads (can be used by your script or external webhook)
app.post('/webhook', async (req, res) => {
  try{
    const payload = req.body;
    // Example payload type detection: {type: 'message'|'status', data: {...}}
    if(payload.type === 'message'){
      const msg = await Message.create({
        wa_id: payload.data.wa_id,
        name: payload.data.name,
        number: payload.data.number,
        message: payload.data.message,
        timestamp: payload.data.timestamp ? new Date(payload.data.timestamp) : new Date(),
        status: payload.data.status || 'sent',
        message_id: payload.data.message_id || payload.data.id || ''
      });
      io.emit('message:new', msg);
      return res.json({ok:true, inserted: msg});
    } else if(payload.type === 'status'){
      // update message status by message_id or meta_msg_id
      const id = payload.data.message_id || payload.data.meta_msg_id || payload.data.id;
      const updated = await Message.findOneAndUpdate(
        { $or: [{ message_id: id }, { _id: id }] },
        { status: payload.data.status, updatedAt: new Date() },
        { new: true }
      );
      if(updated) io.emit('message:update', updated);
      return res.json({ok:true, updated});
    } else {
      return res.status(400).json({ok:false, error:'unknown payload type'});
    }
  }catch(err){
    console.error(err);
    res.status(500).json({ok:false, error: err.message});
  }
});

// API: get conversations grouped by wa_id (latest message preview)
app.get('/api/conversations', async (req, res) => {
  try{
    const conv = await Message.aggregate([
      { $sort: { timestamp: -1 } },
      { $group: {
          _id: "$wa_id",
          name: { $first: "$name" },
          number: { $first: "$number" },
          lastMessage: { $first: "$message" },
          lastTimestamp: { $first: "$timestamp" },
          lastStatus: { $first: "$status" }
      }},
      { $sort: { lastTimestamp: -1 } }
    ]);
    res.json(conv);
  }catch(err){
    res.status(500).json({error: err.message});
  }
});

// API: get messages for a wa_id
app.get('/api/messages/:wa_id', async (req, res) => {
  try{
    const wa_id = req.params.wa_id;
    const msgs = await Message.find({ wa_id }).sort({ timestamp: 1 });
    res.json(msgs);
  }catch(err){
    res.status(500).json({error: err.message});
  }
});

// API: send (store) a new message
app.post('/api/send', async (req, res) => {
  try{
    const { wa_id, name, number, message } = req.body;
    const msg = await Message.create({
      wa_id,
      name,
      number,
      message,
      timestamp: new Date(),
      status: 'sent',
      message_id: 'local-' + Date.now()
    });
    io.emit('message:new', msg);
    res.json({ok:true, msg});
  }catch(err){
    res.status(500).json({error: err.message});
  }
});

// serve index.html for any other path (SPA)
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Socket.io connection logging
io.on('connection', (socket) => {
  console.log('socket connected', socket.id);
  socket.on('disconnect', ()=> console.log('socket disconnected', socket.id));
});

server.listen(PORT, () => {
  console.log('Server running on port', PORT);
});
