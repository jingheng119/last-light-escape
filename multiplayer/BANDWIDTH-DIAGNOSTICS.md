# Bandwidth diagnostics

This branch adds temporary, server-side bandwidth counters for controlled testing.

## What is measured

Every 60 seconds the server prints one aggregated `[bandwidth]` JSON log:

- `websocket.byType`: outgoing WebSocket application payload bytes and message counts, grouped by message type (including `snapshot`, `rooms`, `roster`, chat and profile messages).
- `staticAssets.byPath`: bytes and response counts for files served by the game server, including HTML, JavaScript, CSS, images and video.
- Video range requests are counted using the actual partial response size, not the full video size.

Counters are recorded only after the server calls `ws.send()` or `res.end()` for the relevant response. They are aggregated in memory and reset after each log window; no per-packet logs are written.

## Controlled test procedure

1. Deploy/run this branch only in a separate test environment. Do not point the live game at it.
2. Open the test game in a fresh browser session and note the time.
3. Load the game once, create a room, and run a match with a fixed number of players for a fixed duration.
4. Save the `[bandwidth]` log lines covering the test.
5. Repeat with the same stage and duration but a different player count if possible.
6. Compare `websocket.totalBytes` and `staticAssets.totalBytes`, then inspect the largest entries in `byType` and `byPath`.

For a rough per-match estimate, sum the relevant 60-second windows for the test interval. Keep initial page loading separate from the gameplay interval so large first-time asset downloads do not distort the match measurement.

## Important limitations

- These are application payload byte counts. WebSocket framing, TLS, TCP/IP overhead, retransmissions and platform accounting are not included.
- Static asset counters measure successful file response payloads served by this Node process. They do not include API response bodies, database traffic, requests served by a CDN/proxy, or assets not served by this process.
- The counters reset every 60 seconds and are not persisted. Collect the logs during the test.
- The diagnostics do not change snapshot frequency, game logic, cache headers, or gameplay behaviour.
- Do not use these application counters as an exact substitute for Render's bandwidth dashboard. Compare trends and use Render's measured transfer for the final billable figure.
- This is diagnostic code. After testing, remove it or replace it with a production-grade metrics system before using it indefinitely.
