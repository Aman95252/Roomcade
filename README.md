# Roomcade

Play in a browser with 2–8 friends. Create a room, share the link or code and pick a game. Keep the host tab open during play.

- **Most Likely To** and **Would You Rather** · Vote privately, then see the totals together.
- **Word Rush** and **Quick Quiz** · Race to unscramble words or answer trivia.
- **Memory Match**, **Dice Dash** and **Four in a Row** · Turn-based games with a shared board.

## How rooms work

GitHub Pages serves the static client. PeerJS connects guests to the host over WebRTC. The host browser processes moves, keeps scores and sends each player their own view. A room ends when the host leaves. No account or database is required.

Share the code only with people you trust. Participants connect to the host directly, which can expose network addresses. The host controls the game state and can inspect submissions. Voting results are shown as totals only. Some networks block peer connections.

## Development

Serve the project folder with a static HTTP server such as `python -m http.server 8080`. Open the site in two tabs to host and join. Internet access is required for the signaling service. Run the engine tests with `node --test tests/*.test.mjs`.
