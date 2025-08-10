# WhatsApp Web Clone - Demo (Node.js + MongoDB + Simple Frontend)

This is a deploy-ready demo that meets the evaluation task:
- Processes webhook-style payloads (script included)
- Stores messages in MongoDB
- Provides APIs to list conversations and messages
- Simple WhatsApp Web–like UI (mobile responsive)
- "Send Message" UI stores messages to DB
- Bonus: real-time updates with Socket.IO

## Quick start (local / server)

1. Copy `.env.example` to `.env` and set `MONGODB_URI` (MongoDB Atlas recommended).
2. Install dependencies:
   ```bash
   npm install
   ```
3. (Optional) Process payload JSON files:
   - Put sample JSON files into `payloads/` (create folder).
   - Run: `npm run process-payloads`
4. Start the server:
   ```bash
   npm start
   ```
   or for development with automatic restart:
   ```bash
   npm run dev
   ```
5. Open `http://localhost:8080` (or your host/port). The UI is a single-page app served by the server.

## API Endpoints

- `POST /webhook` — receive webhook payloads (type: message/status)
- `GET /api/conversations` — list conversations grouped by wa_id
- `GET /api/messages/:wa_id` — list messages for a conversation
- `POST /api/send` — store a new message (demo only)

## Deployment suggestions

- Use Render, Railway, Heroku, or any Node.js host.
- Set environment variable `MONGODB_URI`.
- Expose port `PORT` if needed (default 8080).
- For static hosting + separate API, you may split frontend to Vercel and backend to Render — but this repo serves both together for simplicity.

## Notes & Assumptions

- This is a demo implementation aiming for clarity and ease of deployment.
- The `scripts/process_payloads.js` script tries to be tolerant to different webhook shapes. It expects JSON payload files in `payloads/`.
- No external WhatsApp API calls are made — messages are stored locally in the DB.
- You can use the `/webhook` endpoint to POST payloads directly (e.g., using `curl` or Postman).

If you'd like, I can:
- Add a Dockerfile for container deployment,
- Add GitHub Actions to deploy automatically,
- Improve UI fidelity to more closely match WhatsApp Web (icons, avatars, read receipts).

