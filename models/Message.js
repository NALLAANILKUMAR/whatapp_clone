const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema({
  wa_id: { type: String, required: true },
  name: { type: String, default: '' },
  number: { type: String, default: '' },
  message: { type: String, default: '' },
  timestamp: { type: Date, default: Date.now },
  status: { type: String, enum: ['sent','delivered','read'], default: 'sent' },
  message_id: { type: String, default: '' }
}, { timestamps: true });

module.exports = mongoose.model('Message', messageSchema);
