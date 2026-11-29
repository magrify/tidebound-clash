# Tidebound Clash

Tidebound Clash is an original two player fighting game for one keyboard. Marlo, a dock crane operator, and Veska, a ferry captain, settle a harbour rivalry on a dock at dusk. Marlo hits harder and reaches longer. Veska moves quicker and jumps higher.

Matches are best of three rounds. Each round lasts 60 seconds. A round ends on a knockout or, when time runs out, for the fighter with more health left. Light attacks are fast and short. Heavy attacks are slower, reach further and hit harder. Each fighter has a special move that flies across the dock, with a cooldown between uses. Blocking cuts damage to a fraction and shows a guard arc.

## Run it locally

Serve the game folder with any static file server, then open it in a desktop browser. For example, from this folder:

    python3 -m http.server 8080 --directory game

Then open http://localhost:8080 in Chrome. The game loads only its own files and needs no network access.

## Controls

Player 1, Marlo:
- A and D move, W jumps, S blocks
- F light attack, G heavy attack, H special

Player 2, Veska:
- Arrow keys move, jump and block
- K light attack, L heavy attack, M or semicolon special

Press Enter or click to start and to play again. Press 1 at any time to toggle a simple AI opponent for Player 2, so one person can practise alone.

## Layout

- game/index.html is the page the browser opens
- game/src/config.js holds the arena, move data and fighter definitions
- game/src/fighter.js holds movement, attacks, hitboxes and drawing for one fighter
- game/src/game.js holds the match flow, rounds and hit detection
- game/src/stage.js draws the harbour stage, game/src/hud.js draws health bars and the timer
- game/src/audio.js synthesizes sound effects and the music loop, game/src/effects.js holds sparks and projectiles
- game/src/input.js reads both players keys, game/src/ai.js is the optional Player 2 AI
