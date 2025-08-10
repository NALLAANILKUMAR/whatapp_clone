/*
Improved Payload Processor
- Works with your WhatsApp webhook JSON format (contacts[], messages[])
- Extracts name, wa_id, number properly
- Handles both "message" and "status" payloads
*/

require('dotenv').config();
const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');
const Message = require('../models/Message');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/whatsapp';

async function main() {
  await mongoose.connect(MONGODB_URI, { useNewUrlParser: true, useUnifiedTopology: true });
  console.log('Connected to DB');

  const dir = path.join(__dirname, '..', 'payloads');
  if (!fs.existsSync(dir)) {
    console.log('No payloads directory found. Create ./payloads and drop sample json files.');
    process.exit(0);
  }

  const files = fs.readdirSync(dir).filter(f => f.endsWith('.json'));
  for (const file of files) {
    const content = fs.readFileSync(path.join(dir, file), 'utf8');
    let data;
    try {
      data = JSON.parse(content);
    } catch (e) {
      console.error('Invalid JSON in', file);
      continue;
    }

    // Normalize to array
    const items = Array.isArray(data) ? data : [data];

    for (const payload of items) {
      // 1️⃣ STATUS payloads
      if (payload.type === 'status' || payload.metaData?.entry?.[0]?.changes?.[0]?.value?.statuses) {
        const statuses = payload.data?.status
          ? [payload.data]
          : payload.metaData?.entry?.[0]?.changes?.[0]?.value?.statuses || [];

        for (const st of statuses) {
          const id = st.message_id || st.meta_msg_id || st.id;
          if (!id) continue;

          const updated = await Message.findOneAndUpdate(
            { $or: [{ message_id: id }, { _id: id }] },
            { status: st.status || 'delivered', updatedAt: new Date() },
            { new: true }
          );
          if (updated) console.log(`Updated status for ${id} → ${st.status}`);
        }
      }

      // 2️⃣ MESSAGE payloads
      else if (payload.type === 'message' || payload.metaData?.entry?.[0]?.changes?.[0]?.value?.messages) {
        // Extract from simplified type:message format
        if (payload.type === 'message' && payload.data) {
          await Message.create({
            wa_id: payload.data.wa_id,
            name: payload.data.name,
            number: payload.data.number,
            message: payload.data.message,
            timestamp: payload.data.timestamp
              ? new Date(Number(payload.data.timestamp) * 1000 || payload.data.timestamp)
              : new Date(),
            status: payload.data.status || 'sent',
            message_id: payload.data.message_id || ''
          });
          console.log(`Inserted message from ${payload.data.name}`);
        } else {
          // Extract from full WhatsApp webhook format
          const change = payload.metaData.entry[0].changes[0];
          const contact = change.value.contacts?.[0] || {};
          const msg = change.value.messages?.[0] || {};

          await Message.create({
            wa_id: contact.wa_id || 'unknown',
            name: contact.profile?.name || 'unknown',
            number: contact.wa_id ? `+${contact.wa_id}` : '',
            message: msg.text?.body || '',
            timestamp: msg.timestamp ? new Date(Number(msg.timestamp) * 1000) : new Date(),
            status: 'sent',
            message_id: msg.id || ''
          });
          console.log(`Inserted message from ${contact.profile?.name || 'unknown'}`);
        }
      }
    }
  }

  console.log('✅ Done processing payloads.');
  process.exit(0);
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
