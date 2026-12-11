# Patiala Tourism – deploy on Render

Folder layout (push this to GitHub):

```
server.js
package.json
.env.example
public/
  index.html
  script.js
  style.css
  hero-video.mp4      <- your existing video
```

## Render setup
1. New → **Web Service** → connect your GitHub repo (NOT "Static Site").
2. Build command: `npm install`   Start command: `npm start`
3. Environment → add `GROQ_API_KEY` = your key from https://console.groq.com/keys
   (optional: `GROQ_MODEL`, default `llama-3.3-70b-versatile`)
4. Deploy. Never commit your real key to GitHub.

Local test: `npm install` then `GROQ_API_KEY=xxx npm start` → http://localhost:3000

Notes
- News comes from Google News RSS through `/api/news` (cached 5 minutes). If the server is missing, the site falls back to rss2json.
- Free Render services sleep when idle, so the first visit after a break can take ~30–50 seconds.
- Voice input works best in Chrome/Edge. Punjabi audio needs a Punjabi voice installed on the visitor's device.