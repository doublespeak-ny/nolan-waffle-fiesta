# Nolan and the Night of a Thousand Waffles

An original 16-bit-style birthday platformer. Plain HTML/JS with no build step and no dependencies: open `index.html` to play.

| | Desktop | Phone |
|---|---|---|
| Move | Arrow keys or A/D | ◀ ▶ |
| Jump | Space, Up or Z | JUMP |
| Music notes | X | MUSIC |
| Toss a waffle | C | TOSS |
| Pause / mute | P / M | buttons, top right |

Testing on desktop: Shift+1 to Shift+4 jumps to a stage, Shift+5 to the boss, Shift+6 to the ending.

- `art.js`: pixel art, drawn in code
- `audio.js`: original music and sound effects, synthesised live
- `levels.js`: the four stages
- `game.js`: engine, story text (`INTRO`, `MID`, `BOSSIN`, `OUTRO`) and ending
