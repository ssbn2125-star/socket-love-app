# Socket Love App

A simple web application for sending an "I miss you" message over WebSockets.

## Features

- Real-time socket connection using Socket.IO
- One-click **I miss you** button
- Shared room support via URL query parameter
- Designed for free hosting platforms like Railway or Render

## Run locally

1. Open a terminal in `socket-love-app`
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the app:
   ```bash
   npm start
   ```
4. Open `http://localhost:3000/?room=love&name=You`

## Share the link

Send your partner a link like:

```
http://your-host.com/?room=love&name=Partner
```

Both users must use the same `room` value to receive the message.

## Deployment

### Free deployment option

- Use Railway, Render, or Fly to deploy the app as a Node.js service.
- The app serves both the frontend and the WebSocket server from the same project.

### Example Railway steps

1. Create a Railway project
2. Connect the GitHub repository or upload this folder
3. Set `Start Command` to `npm start`
4. Deploy and share the resulting URL

Once deployed, open the app with the same `room` query. Example:

```
https://your-app.railway.app/?room=love&name=You
```
