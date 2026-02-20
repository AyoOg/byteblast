# ByteBlast

A bright, arcade-style website that teaches coding concepts through browser games.
Built with pure HTML, CSS, and vanilla JavaScript — no frameworks, no build tools, no installs.

## How to Play

1. Clone or download this repository
2. Open `index.html` in any web browser (Chrome recommended)
3. Click **Code Catcher** and use arrow keys (← →) to catch falling keywords

## Games

### Code Catcher
Catch falling JavaScript keywords (`let`, `const`, `function`, `for`, `if`, `return`, `class`, `import`) with your paddle before they hit the ground.
Each keyword you catch shows you what it means — you learn coding vocabulary just by playing.

- **Controls:** Arrow keys ← → (or touch drag on mobile)
- **Scoring:** Each keyword is worth 10–30 points
- **Difficulty:** Speed increases every 150 points

## Tech Stack

- **HTML5** — Structure and Canvas API for game rendering
- **CSS3** — Custom properties, Grid, Flexbox, transitions, neon glow effects
- **Vanilla JavaScript** — Game loop, collision detection, DOM manipulation
- No libraries. No frameworks. No build step. Just open the file.

## Project Structure

```
byteblast/
├── index.html              Homepage — game selection hub
├── style.css               Global styles (design system)
├── README.md               This file
├── .gitignore
├── game/
│   ├── code-catcher.html   Game page
│   ├── code-catcher.css    Game styles
│   └── code-catcher.js     All game logic (~220 lines)
└── assets/
    ├── fonts/
    └── images/
```

## What I Learned Building This

| File | Concept |
|---|---|
| `index.html` | HTML document structure, semantic tags |
| `style.css` | CSS variables, Grid, Flexbox, transitions |
| `code-catcher.js` | Variables, arrays, objects, functions, loops, events, Canvas API |
| Git workflow | Version control, commits, GitHub |

## Status

v1.0 — Code Catcher playable. More games coming soon.
