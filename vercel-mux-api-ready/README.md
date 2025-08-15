# Vercel Mux API (Ready to Upload)

Endpoints:
- GET  /api/health
- POST /api/mux/create
- GET  /api/mux/status?id=ASSET_ID
- POST /api/mux/mp4

## Deploy steps
1) Go to Vercel (PERSONAL workspace) → Add New → Project → Import → Drag & Drop this ZIP.
2) Framework preset: **Other**. Root directory: **/**.
3) Add Environment Variables:
   - MUX_TOKEN_ID
   - MUX_TOKEN_SECRET
4) Deploy.
5) Test:
   - /api/health → {"ok": true, "method": "GET"}
   - /api/mux/create → returns {"error":"Use POST"} if opened in browser

## Notes
- Uses native `fetch` in Node 20 (no dependencies).
- Mux is called via REST with HTTP Basic (TokenID:TokenSecret).
