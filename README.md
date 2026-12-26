# mechanism
## Run locally

Serve this directory with `python3 -m http.server 4173` and visit http://localhost:4173. No dependencies or build step are required. For Vercel import this repository using the Other preset, the root directory and no build command.

## Add a lesson

Copy a record in lessons.js and give it a unique stable id, title, category (cat), estimated minutes, cover filename without .webp, explanatory text and a slider tip. Categories are derived from the records. Add a matching SVG path in app.js for new category icons.

The draw function receives a canvas context (420 × 190 logical pixels), a normalized slider value from 0 to 1 and an animation phase in radians. Return a plain text readout. Optional speed maps slider value to radians per second. Set start to an initial percentage. Drawings illustrate idealized relationships at slowed animation speeds.

Bookmarks and completion are stored locally under mechanism. Lesson links use # followed by the stable id.

## Interactive 3D lessons

Open any lesson to lazy-load the shared Three.js renderer. The original diagrams remain available as WebGL fallbacks. To add another 3D lesson, register its labels, presets, readout function and three view descriptions under its lesson id in labs.js. Implement the matching model in src/machines.js with camera scale factors, a focus function and an update function. The update receives elapsed seconds, playback speed, normalized control value, explosion progress and view index. The differential uses its own signed steering input and geometry in src/model.js. After editing either source module, regenerate diff.js with the following commands from the project root. Commit both files. Vercel can still serve the project as static files.

```sh
deps=$(mktemp -d)
npm install --prefix "$deps" three@0.180.0 esbuild@0.25.10
NODE_PATH="$deps/node_modules" "$deps/node_modules/.bin/esbuild" src/model.js --bundle --minify --format=esm --outfile=diff.js
```

### Open differential

The 12-tooth input pinion runs at four times the speed of the 48-tooth ring. Relative to the carrier the two 16-tooth side gears counterrotate, driving the 12-tooth spiders at 4/3 of that relative speed. Steering changes speed, preserving phase. This is a teaching model with simplified tooth profiles and an open carrier. The speed readouts describe ideal rolling conditions. The exploded view keeps parts rotating at their assembled ratios for comparison.

### Brushed DC motor

The motor uses one turn, two opposed permanent magnets and a two-part commutator. The shaft runs along local Y inside a stationary frame. The brush positions stay fixed. Each brush switches segments when the loop passes through its zero-torque position. The arrows represent conventional current, with a short interruption at the insulating gaps. Step through a full revolution with 24 presses of +15°.

The displayed speed is an idealized fraction of no-load speed at 12 V. Playback assumes momentum carries the rotor through the gaps. It does not model starting at dead center, acceleration, load, inductance or brush arcing.

### Guided sessions

Add an entry in sessions.js under the same id as the lesson. Each session contains five steps. Start with a prediction, use two experiments with reachable slider targets, then ask two questions with hints. The second experiment starts at the previous target. Experiment views and answer keys are zero-based. Check the targets against the actual preset values in app.js. Keep the wording usable with the 2D fallback.

The first answer is exploratory. The two experiments require interaction, and both final questions require correct answers. Finishing saves completion locally. The browser remembers the current step under session-v1-<id>. Free exploration leaves completion unchanged. Time labels estimate self-paced reading and hands-on time without imposing a countdown.
