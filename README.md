# Roomcade

Play in a browser with 2–9 friends. Create a room, share the link or code and pick a game. Keep the host tab open during play.

- **Most Likely To** and **Would You Rather** · Vote privately, then see the totals together.
- **Word Rush** and **Quick Quiz** · Race to unscramble words or answer trivia.
- **Memory Match**, **Dice Dash** and **Four in a Row** · Turn-based games with a shared board.

- **Sketch Rush** · Draw a private word and guess friends’ sketches. Each player gets a 40-second turn.
- **Paint Arena** and **Star Patrol** · Aim with the mouse or hold Space to auto-target. Move with WASD or arrows. Touch players drag to move and hold Fire.
- **Undercover** · Submit clues and vote for the player who did not receive a secret word. Requires three players.
- **Chess** · Two seats with spectators. Automatic draws after threefold repetition or 50 moves without a pawn move or capture.
- **Ludo** · Two to four colours, with teammates sharing turns for larger rooms. Sixes and captures earn extra rolls.

## Solo arcade

Choose Play solo for Moon Hopper, Meteor Drift, Star Patrol, chess or Ludo. Scores are saved on this device. The two board games use local computer opponents. No room is needed.

## How rooms work

GitHub Pages serves the static client. PeerJS connects guests to the host over WebRTC. The host browser processes moves, keeps scores and sends each player their own view. A room ends when the host leaves. No account or database is required.

Share the code only with people you trust. Participants connect to the host directly, which can expose network addresses. The host controls the game state and can inspect submissions. Voting results are shown as totals only. Some networks block peer connections.

Host and players must use the same current version. Keep the host tab in the foreground for real-time matches.

## Development

Serve the project folder with a static HTTP server such as `python -m http.server 8080`. Open the site in two tabs to host and join. Internet access is required for the signaling service. Run the engine tests with `node --test tests/*.test.mjs`.
