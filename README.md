# mechanism
## Run locally

Serve this directory with `python3 -m http.server 4173` and visit http://localhost:4173. No dependencies or build step are required. For Vercel import this repository using the Other preset, the root directory and no build command.

## Add a lesson

Copy a record in lessons.js and give it a unique stable id, title, category (cat), estimated minutes, cover filename without .webp, explanatory text and a slider tip. Categories are derived from the records. Add a matching SVG path in app.js for new category icons.

The draw function receives a canvas context (420 × 190 logical pixels), a normalized slider value from 0 to 1 and an animation phase in radians. Return a plain text readout. Optional speed maps slider value to radians per second. Set start to an initial percentage. Drawings illustrate idealized relationships at slowed animation speeds.

Bookmarks and completion are stored locally under mechanism. Lesson links use # followed by the stable id.
