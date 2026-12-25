# Benias

A Hebrew word-explanation game. Play on one device or open **משחק מרובה משתתפים**
on separate devices connected to the same Benias server.

## Run

Use Node.js 24 and the committed npm lockfile.

```sh
npm ci
npm run dev
```

Open Vite's network URL on each device on the same trusted network. Use separate
browsers or independent tabs for different seats. Players talk in person or on a
separate call. The app has no voice channel.

## Multiplayer

1. Enter a display name, choose **חדר חדש** and share the six-character code.
   Other players choose **הצטרפות** and enter their names and the code.
2. Players start on the smallest team and can switch in the lobby. The host
   starts when all 2–6 teams have 1–4 connected players each. The roster locks.
3. Teams take turns. Each team's least recently used online player explains,
   with join order breaking ties. Only that player starts the timer, gets the
   eight-word card with a highlighted target and can score. Everyone else sees
   the board, time, correct count and skips. One person per team works too.
4. Correct answers earn one step. Skips cost one. When time expires the
   explainer awards the last word to any team or chooses nobody. The board
   updates at turn end. Optional steal cells use five untimed awards. First
   team to reach or pass the final cell wins.

The server validates each action using a per-seat token and room revision.
Clients poll every 650 ms. Only the code and token persist in tab session
storage. Reloading the same tab resumes the seat. After 30 seconds without
contact, lobby seats expire and the host role transfers. In a game, an offline
explainer's turn ends with recorded points and offline seats are skipped.
The next turn waits for two connected teams. Explicitly leaving forfeits the
seat and closes an unfinished game if fewer than two teams remain.

## Verify

```sh
npm test
npm run build
npm run lint
helm lint helm/benias-game
```

For a manual check, start with two seats. Check the spectator's progress and
refresh both tabs mid-turn. Repeat with a teammate and verify that the next
turn for that team goes to the other explainer. Check that a fifth player
cannot join a team. The existing local start and resume flow is separate.

## Hosting

Run `npm run build && npm start` or build the Dockerfile. The production
process serves the client and `/api/rooms` together on `PORT` (default 8080).
Vite dev and preview also provide the API. Use a single process and replica.
Rooms live in memory and expire after two hours of inactivity or a restart.
The Helm chart routes the service to port 8080 and recreates the pod on upgrade.

The production Firebase sites at `benias-82492.web.app` and
`benias-82492.firebaseapp.com` call `https://benias.onrender.com/api/rooms`.
Only those origins get cross-origin access. Other builds use same-origin
`/api/rooms`. Render Free can take about a minute to wake up. Local play
remains available during startup. Restarting or redeploying clears rooms.
Use HTTPS and gateway access controls and rate limits for internet traffic.
The existing browser password is a convenience gate. Room codes allow joining
before start, so share them privately. Keep player tokens out of logs.

See [agent workflow](AGENTS.md) and [coding guidelines](CODING_GUIDELINES.md).
