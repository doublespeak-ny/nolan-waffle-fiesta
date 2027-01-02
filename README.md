# Nolan and the Night of a Thousand Waffles

An original 16-bit-style birthday platformer. Plain HTML/JS with no build step and no dependencies: open `index.html` to play.

| | Desktop | Phone |
|---|---|---|
| Move | Arrow keys or A/D | ◀ ▶ |
| Jump | Space, Up or Z | JUMP |
| Music notes | X | MUSIC |
| Toss a waffle | C | TOSS |
| Pause / mute | P / M | buttons, top right |

Testing on desktop: Shift+1 to Shift+4 jumps to a stage, Shift+5 to the boss, Shift+6 to the ending, Shift+0 to the dedication.

Controller (standard layout): stick or D-pad moves, A jumps, X or right shoulder plays music, Y, B or left shoulder tosses, Start pauses, Select turns rumble on or off. Rumble on the 8BitDo Ultimate 2C needs its USB adapter or a cable; it has none over Bluetooth.

- `dedication.js`: the ofrenda for Papa Jack
- `controller.js`: controller input and rumble
- `art.js`: pixel art, drawn in code
- `audio.js`: original music and sound effects, synthesised live
- `scores.js`: shared leaderboard (set `DB_URL`); `database.rules.json` holds the matching Firebase rules
- `levels.js`: the four stages
- `game.js`: engine, story text (`INTRO`, `MID`, `BOSSIN`, `OUTRO`) and ending
