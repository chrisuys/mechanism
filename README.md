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

The motor uses one turn, two opposed permanent magnets and a two-part commutator. The shaft runs along local Y inside a stationary frame. The brush positions stay fixed. Each brush switches segments when the loop passes through its zero-torque position. The arrows represent conventional current, with a short interruption at the insulating gaps. Step through a full revolution with 24 presses of Step 15°. The Current cutaway hides the core and magnets to expose the wire. Cyan pulses indicate conventional current direction, not charge speed. Forces looks along the shaft from the brush end and follows the same rotor angle. With north on the left, current toward the viewer produces an upward force and current away produces a downward force. Both disappear at zero voltage or while the brush crosses the insulating gap.

The displayed speed is an idealized fraction of no-load speed at 12 V. Playback assumes momentum carries the rotor through the gaps. It does not model starting at dead center, acceleration, load, inductance or brush arcing.

### Guided sessions

Add an entry in sessions.js under the same id as the lesson. Each session contains five steps. Start with a prediction, use two experiments with reachable slider targets, then ask two questions with hints. The second experiment starts at the previous target. Experiment views and answer keys are zero-based. Check the targets against the actual preset values in app.js. Keep the wording usable with the 2D fallback.

The first answer is exploratory. The two experiments require interaction, and both final questions require correct answers. Finishing saves completion locally. The browser remembers the current step under session-v1-<id>. Free exploration leaves completion unchanged. Time labels estimate self-paced reading and hands-on time without imposing a countdown.

## Discover and lesson pages

The feed uses the episode entries in discover.js and one active video. For a new episode add media/<id>.mp4, a matching .webp poster and .vtt captions. Keep the id aligned with the lesson. Current clips are 30 seconds with captions burned in and a separate text track. Add the matching control target and explanation in addChallenge. Run `node src/pages.cjs` after editing the HTML template, lesson copy or episode list and commit the resulting learn/ pages and sitemap.xml. Vercel serves these files directly.

The share URL opens a video at /learn/<slug>/. Existing /#<id> links open the guided session. /#model/<id> opens the free model. Arrow keys, wheel, swipes and on-screen controls advance the feed. Playback starts muted unless reduced motion or browser settings prevent autoplay.

Progress and bookmarks use local storage. Progress counts distinct videos played through to the end with at least 90% coverage. Days use local calendar dates. The three daily picks rotate by date. Saved items link to both formats.

The mechanism-stats storage entry records local play, watch, challenge, model, lesson, save, share and completion counts. To enable site-wide measurement, enable Web Analytics in the Vercel project, check custom event availability for the plan, add data-analytics="vercel" to the html tag in index.html and regenerate lesson pages. Without that setting no analytics script is loaded. Use campaign parameters before the hash in social links.

### Piston and crank, belt drive

The slider-crank uses a 122.5 mm rigid rod, a 20–40 mm adjustable crank radius and an inline cylinder. Each model unit represents 50 mm. The crank angle drives the demonstration, with wrist-pin height measured from the shaft as r cos(θ) + √(L² − r² sin²(θ)). One revolution includes a downstroke and an upstroke. The model demonstrates geometry without combustion or load.

The open belt follows external tangents between pulleys with a 1:2 diameter ratio. Both rotate in the same direction. The blue stripes travel by arc length at the speed of the driver rim. The model assumes no slip and ignores belt thickness in the speed ratio.

### Structures and Robotics

Bridge Loads uses a simply supported span with one 12 kN point load. For position x as a fraction of the span from the left, the right reaction is 12x kN and the left is 12(1 − x) kN. The arrows show only the truck's contribution. The model ignores deck weight, dynamics and the distance between axles.

Robot Arm uses two rigid 50 cm links. The elbow bend is measured from straight. The shoulder rises by half the bend and the wrist rotates to keep the gripper vertical. The wrist stays level with the shoulder at a reach of 100 cos(bend / 2) cm. For labs that sweep a position slider, set cycle to true in labs.js. Manual input pauses the sweep.

### Episodes 11–16

- Turbocharger uses a teaching curve of 2 bar times the normalized engine speed times the fraction of exhaust reaching the turbine. This is not a vehicle calibration. Wastegate bypass is adjustable in free exploration.
- Jet Engine represents one turbojet shaft with four compressor rows and two turbine rows. Throttle sets an illustrative steady speed. Startup, coast-down and thrust calculations are excluded.
- Planetary Gearbox uses a 12-tooth sun, three 12-tooth planets and a 36-tooth internal ring. With signed speeds, sun + 3 × ring = 4 × carrier. Mode changes preserve angular position and idealize clutch operation.
- Electric Generator uses one pole pair, sinusoidal flux and peak induced voltage proportional to rotor speed. The trace shows normalized open-circuit voltage in slow motion.
- Refrigeration Cycle follows an ideal vapor-compression loop. The pointer selects the component to inspect without changing the operating point. Colors distinguish the high and low pressure sides.
- Suspension Bridge uses a uniform 960 kN per main cable over a 100 m horizontal span. With sag f in meters the horizontal pull is 12000/f kN. Peak main-span tension combines that with 480 kN vertically. Traffic is illustrative. The second control raises the saddle and midspan together at fixed sag.

### Episodes 17–30

The records in `library.js` register the card, player, controls, challenge and five guided steps together. Each record uses three presets at 0, 50 and 100. The first and last two steps are multiple choice. The middle steps specify a target, explanation and hint. Keep records in episode order because the cover number is assigned at registration. Add the matching scene in `src/launch.js` and a Canvas fallback in `diagram`. The Discover order in `discover.js` follows the social launch calendar. New records automatically follow that sequence. Rebuild the bundle and pages as described above, then run `node src/check-library.cjs`.

- Bearing, rack, cam, yoke and Geneva drive assume ideal rolling or contact. The bearing has an inner contact radius of 1.05 and a ball center radius of 1.4 in scene units. The speed ratio is 1.05 / (2 × 1.4). The four-slot Geneva drive reports mean output speed through both movement and dwell.
- The universal joint uses the extrema for one Cardan joint. Brake force is summed across both pads at a fixed effective radius with constant friction. The brake test rig maintains shaft speed. The linear damper uses the free response from rest with a repeated release. Lever forces assume static balance and a weightless beam.
- The gas syringe assumes a fixed mass at constant temperature. Particle positions illustrate spacing. The spring-return solenoid uses steady DC current and idealized pull-in. Wind power is incoming kinetic power at fixed density and swept area. The gripper assumes equal opposite leads and no backlash. The lens uses three principal rays, an ideal thin lens and a real inverted image.
