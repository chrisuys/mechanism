// One lesson supplies the catalog, video, controls, guided exercises and free challenge.
const additions = [];
{
  function lesson(
    id,
    title,
    cat,
    text,
    labels,
    presets,
    start,
    meters,
    foot,
    steps,
    challenge,
    goal,
    options = {},
  ) {
    const split = (s) => s.split("|");
    const lab = {
      labels: split(labels),
      units: split(labels)[0],
      presets: split(presets),
      start,
      meters: (n) => meters(n / 100),
      foot,
      views: ["Assembly", "Front", "Exploded"],
      notes: [text, steps[1][2], steps[2][2]],
      ...options,
    };
    additions.push({
      id,
      title,
      cat,
      text,
      cover: 16 + additions.length,
      minutes: 3,
      tip: challenge,
      slug: title.toLowerCase().replaceAll(" ", "-"),
      lab,
      steps: steps.map(([prompt, arg, a, b, c], i) =>
        i === 1 || i === 2
          ? [prompt, i === 1 ? 1 : 0, arg, a, b]
          : [prompt, split(arg), a, b, c],
      ),
      challenge,
      goal,
      why: steps.find((s, i) => i > 0 && i < 3 && s[1] === goal)[2],
      draw: (c, v, t) => diagram(id, c, v, t),
    });
  }
  const rpm = (n) => +n.toFixed(1) + " rpm",
    mm = (n) => +n.toFixed(1) + " mm",
    cm = (n) => +n.toFixed(1) + " cm",
    N = (n) => Math.round(n) + " N";
  lesson(
    "bearing",
    "Ball Bearing",
    "Mechanical",
    "Follow the gold ball as it rolls between a spinning inner ring and a fixed outer ring. Its center travels with the cage.",
    "Shaft|Balls|Cage",
    "Stop|400 rpm|800 rpm",
    50,
    (v) => [rpm(800 * v), 10, rpm(300 * v)],
    "Pure rolling · Fixed outer ring · Slowed motion",
    [
      [
        "Which part completes a lap first?",
        "Inner ring|Cage|Both together",
        0,
        "The cage follows the centers of the balls. Rolling against the fixed outer ring slows their orbit.",
      ],
      [
        "Stop the shaft and locate the two contact surfaces.",
        0,
        "Each ball touches both rings. The cage spaces the balls around the shaft.",
        "Choose Stop.",
      ],
      [
        "Run the shaft at 800 rpm. Read the cage speed.",
        100,
        "The cage makes 300 revolutions per minute. Its speed depends on the ball and ring diameters.",
        "Try the fastest setting.",
      ],
      [
        "What does the black dot show as the ball orbits?",
        "Axial travel|Ball spin|Outer ring rotation",
        1,
        "Each ball spins about its own center while that center travels around the shaft.",
        "Track the dot relative to the gold ball.",
      ],
      [
        "Halve shaft speed to 400 rpm. What happens to the cage?",
        "150 rpm|300 rpm|400 rpm",
        0,
        "With the same geometry and no slip, halving shaft speed halves cage speed.",
        "Start with 300 rpm and halve it.",
      ],
    ],
    "Can you double the cage speed from 150 to 300 rpm?",
    100,
  );
  lesson(
    "rack",
    "Rack and Pinion",
    "Automotive",
    "A steering gear meshes with a straight row of teeth. Turn the pinion and track the orange mark on the rack.",
    "Pinion angle|Pitch|Travel",
    "0°|60°|120°",
    0,
    (v) => [+(120 * v).toFixed(1) + "°", "10 mm", mm(40 * v)],
    "12 teeth · Travel measured from the left stop",
    [
      [
        "What happens if you reverse the pinion?",
        "Rack keeps going|Pitch changes|Rack reverses",
        2,
        "The teeth push the rack in the opposite direction.",
      ],
      [
        "Slide the rack 20 mm from its left stop.",
        50,
        "A 60° turn moves two teeth past the contact point. Each adds 10 mm of travel.",
        "Try half of 120°.",
      ],
      [
        "Double the angle to 120°.",
        100,
        "Four tooth pitches take the rack 40 mm from its starting point.",
        "Turn the pinion to its right limit.",
      ],
      [
        "How far does one 30° tooth step move the rack?",
        "5 mm|10 mm|30 mm",
        1,
        "One pitch is the distance between matching points on adjacent teeth.",
        "Read the pitch.",
      ],
      [
        "What turn would move this rack 30 mm?",
        "30°|60°|90°",
        2,
        "Three tooth pitches need three 30° steps.",
        "Count the 10 mm steps.",
      ],
    ],
    "Can you move the rack exactly 20 mm?",
    50,
    { cycle: true },
  );
  lesson(
    "cam",
    "Cam and Follower",
    "Mechanical",
    "A round cam turns about an offset shaft. Watch its upper edge push a flat follower against a return spring.",
    "Offset|Lift|Cycles/rev",
    "0 mm|5 mm|10 mm",
    50,
    (v) => [mm(10 * v), mm(20 * v), 1],
    "Round eccentric cam · Flat follower",
    [
      [
        "Can a perfectly round cam lift a valve?",
        "Yes, off center|Only if oval|Only at high speed",
        0,
        "A moving center changes the height of the top edge.",
      ],
      [
        "Center the shaft for zero lift.",
        0,
        "The same radius faces the follower throughout a turn. The disk spins in place.",
        "Remove all offset.",
      ],
      [
        "Double the original 5 mm offset and read lift.",
        100,
        "The center moves 10 mm above and below the shaft. That gives 20 mm of lift.",
        "Choose 10 mm.",
      ],
      [
        "What keeps the follower in contact on the way down?",
        "Shaft speed|Return spring|A second cam",
        1,
        "The compressed spring pushes the follower back onto the cam.",
        "Look above the contact plate.",
      ],
      [
        "What offset gives 12 mm of lift?",
        "24 mm|12 mm|6 mm",
        2,
        "Lift is twice the offset for this circular cam.",
        "Divide the travel by two.",
      ],
    ],
    "Can you double the lift from 10 to 20 mm?",
    100,
  );
  lesson(
    "yoke",
    "Scotch Yoke",
    "Mechanical",
    "A crank pin slides inside a vertical slot. The guides let the orange frame follow only the horizontal part of the pin’s motion.",
    "Pin radius|Stroke|Cycles/rev",
    "10 mm|20 mm|30 mm",
    50,
    (v) => [mm(10 + 20 * v), mm(20 + 40 * v), 1],
    "Stroke measured between turning points",
    [
      [
        "When the pin is at the top, where is the frame?",
        "Left end|Center|Right end",
        1,
        "At the top of the circle the pin is directly above the shaft.",
      ],
      [
        "Shorten the pin radius to 10 mm.",
        0,
        "The frame moves 10 mm to either side of center. The full stroke is 20 mm.",
        "Pick the smallest radius.",
      ],
      [
        "Find the radius that produces 60 mm of stroke.",
        100,
        "A 30 mm radius gives 30 mm each way. The slot lets the pin move vertically.",
        "Halve the stroke.",
      ],
      [
        "When does the frame come to a momentary stop?",
        "At each end|At the center|At the top of the circle",
        0,
        "At each end the pin moves straight up or down.",
        "Which pin motion can the slot absorb?",
      ],
      [
        "How many full back-and-forth cycles in three turns?",
        "One|Six|Three",
        2,
        "Every turn takes the frame out and back once.",
        "Count complete cycles.",
      ],
    ],
    "Can you reach a 60 mm stroke?",
    100,
  );
  lesson(
    "geneva",
    "Geneva Drive",
    "Mechanical",
    "A rotating pin enters a slot, turns the blue wheel and slips out. The curved locking surface holds the wheel between steps.",
    "Driver|Step|Mean output",
    "Stop|30 rpm|60 rpm",
    25,
    (v) => [rpm(60 * v), "90°", rpm(15 * v)],
    "Four slots · Slowed motion · Average speed",
    [
      [
        "Can a steady motor make precise stops?",
        "Only with a brake|Yes, using slots|Only by reversing",
        1,
        "The pin drives the output for only part of each turn.",
      ],
      [
        "Start the driver at 30 rpm. Follow the pin through a slot.",
        50,
        "Each pass advances the four-slot wheel a quarter turn. The pause between steps is called dwell.",
        "Pick the middle speed.",
      ],
      [
        "Reach 15 rpm average output.",
        100,
        "At 60 input turns a minute the wheel takes 60 steps, completing 15 full turns.",
        "Four steps make one revolution.",
      ],
      [
        "What holds the wheel during dwell?",
        "Pin inside slot|Motor shuts off|Curved locking surface",
        2,
        "The circular part of the driver fits a curved recess between slots.",
        "Look between the slots.",
      ],
      [
        "How many input turns give half an output turn?",
        "Two|Four|Eight",
        0,
        "Two 90° steps add to 180°.",
        "Each turn advances one slot.",
      ],
    ],
    "Can you average 15 rpm at the output?",
    100,
  );
  lesson(
    "joint",
    "Universal Joint",
    "Automotive",
    "Two forks pivot on a cross to pass rotation through a bend. Compare the speed limits of the orange shaft as the angle changes.",
    "Bend angle|Min rpm|Max rpm",
    "0°|15°|30°",
    50,
    (v) => [
      +(30 * v).toFixed(1) + "°",
      Math.round(600 * Math.cos((v * Math.PI) / 6)),
      Math.round(600 / Math.cos((v * Math.PI) / 6)),
    ],
    "One joint · 600 rpm input · Slowed motion",
    [
      [
        "Does a bent joint transmit constant speed?",
        "Always|Only under load|It speeds up and slows down",
        2,
        "The two perpendicular pivots make output speed vary with shaft position.",
      ],
      [
        "Line up both shafts and compare the two speeds.",
        0,
        "With no bend the speed stays at 600 rpm for the entire revolution.",
        "Choose 0°.",
      ],
      [
        "Bend the shafts by 30° and read the limits.",
        100,
        "The output varies between about 520 and 693 rpm twice each turn. Its average remains 600 rpm.",
        "Choose the greatest angle.",
      ],
      [
        "How many output turns follow one complete input turn?",
        "One|Half|Two",
        0,
        "The fast and slow portions balance over each revolution.",
        "The shafts remain mechanically linked.",
      ],
      [
        "Which change reduces the speed variation?",
        "More bend|Less bend|Repainting the fork",
        1,
        "A smaller working angle brings the two limits closer together.",
        "Recall the straight shaft test.",
      ],
    ],
    "Can you get the peak above 690 rpm?",
    100,
    { step: 50 },
  );
  lesson(
    "brake",
    "Disc Brake",
    "Automotive",
    "A test motor keeps this disc spinning. Squeeze the pads and compare friction with the torque that resists rotation.",
    "Pad force|Friction|Torque",
    "Released|1,000 N|2,000 N",
    0,
    (v) => [N(2000 * v), N(800 * v), +(80 * v).toFixed(1) + " N·m"],
    "Both pads combined · Friction 0.4 · Radius 0.10 m",
    [
      [
        "Where does braking energy go?",
        "Into the axle only|Mostly into heat|It disappears",
        1,
        "Sliding friction heats the pads and disc.",
      ],
      [
        "Apply a total pad force of 1,000 N.",
        50,
        "Friction is 0.4 times the squeeze. At a 0.10 m radius, 400 N gives 40 N·m.",
        "Choose the middle force.",
      ],
      [
        "Double the braking torque to 80 N·m.",
        100,
        "Twice the squeeze doubles friction and torque. The test motor must supply more torque to keep spinning.",
        "Double the pad force.",
      ],
      [
        "Why does this test disc keep turning?",
        "Friction is zero|The pads miss it|A motor drives it",
        2,
        "The motor replaces energy transferred into heat.",
        "This is a driven test rig.",
      ],
      [
        "At the same friction force, what would double the torque?",
        "Double the radius|Halve the radius|Double the speed",
        0,
        "Torque equals tangential force times effective radius.",
        "Think of a longer wrench.",
      ],
    ],
    "Can you reach 80 N·m of braking torque?",
    100,
  );
  lesson(
    "spring",
    "Spring and Damper",
    "Automotive",
    "Release a compressed spring under a mass. Watch how a damper changes the return to the blue equilibrium marks.",
    "Damping|Mass|Spring rate",
    "0%|50%|100%",
    50,
    (v) => [Math.round(100 * v) + "%", "1 kg", "25 N/m"],
    "Percentage of critical damping · Repeated releases",
    [
      [
        "Why does a car settle after a bump?",
        "The spring loses stiffness|A damper removes energy|Gravity stops it",
        1,
        "A damper resists motion and converts energy to heat.",
      ],
      [
        "Remove all damping and watch one release.",
        0,
        "In this ideal system the spring keeps trading stored energy for motion. The bounce persists.",
        "Pick 0%.",
      ],
      [
        "Find the setting that returns without overshoot.",
        100,
        "Critical damping gives the fastest return without crossing equilibrium after release from rest.",
        "Try 100% of critical damping.",
      ],
      [
        "Which part stores energy when compressed?",
        "Spring|Damper|Guide rail",
        0,
        "Deforming the spring stores elastic energy.",
        "Look at the orange coil.",
      ],
      [
        "What happens at half critical damping?",
        "No movement|Permanent bouncing|Shrinking oscillations",
        2,
        "The mass crosses equilibrium but loses energy on each swing.",
        "A weaker damper still removes energy.",
      ],
    ],
    "Can you settle the mass without overshoot?",
    100,
    { step: 50 },
  );
  lesson(
    "lever",
    "Lever",
    "Mechanical",
    "Move the downward arrow along a lever. Compare the force needed to balance a 120 N load as the beam tilts slowly.",
    "Effort arm|Load|Effort",
    "20 cm|40 cm|60 cm",
    50,
    (v) => [cm(20 + 40 * v), "120 N", N(240 / (1 + 2 * v))],
    "40 cm load arm · Ideal balance · Travel illustrated",
    [
      [
        "Where should you push to use less force?",
        "Far from the pivot|Close to the pivot|On the pivot",
        0,
        "Force farther from the pivot creates a larger turning effect.",
      ],
      [
        "Move your hand to 20 cm from the pivot.",
        0,
        "The load is twice as far out. To balance it, your force must be twice the load, or 240 N.",
        "Choose the shortest effort arm.",
      ],
      [
        "Double the effort arm to 40 cm.",
        50,
        "Equal arm lengths need equal forces. Effort drops from 240 N to 120 N.",
        "Select the middle position.",
      ],
      [
        "What is the trade when you push farther out?",
        "More load weight|More hand travel|Less hand travel",
        1,
        "For the same tilt, a point farther from the pivot traces a longer arc.",
        "Compare the outer tick with the inner tick.",
      ],
      [
        "What effort balances the load with a 60 cm arm?",
        "180 N|120 N|80 N",
        2,
        "The moments balance when 80 × 60 equals 120 × 40.",
        "Divide 120 × 40 by 60.",
      ],
    ],
    "Can you halve the effort from 240 N to 120 N?",
    50,
  );
  lesson(
    "gas",
    "Gas Syringe",
    "Pneumatics",
    "Compress trapped air slowly at constant temperature. Watch the particles crowd together as the plunger reduces the volume.",
    "Volume|Absolute P|P × V",
    "60 mL|45 mL|30 mL",
    0,
    (v) => [
      +(60 - 30 * v).toFixed(1) + " mL",
      (2 / (2 - v)).toFixed(2) + " bar",
      "60 bar·mL",
    ],
    "Sealed ideal gas · Constant temperature",
    [
      [
        "Why does the syringe push back harder?",
        "More gas enters|Particles get bigger|More impacts per area",
        2,
        "The same number of moving particles now occupies less space.",
      ],
      [
        "Compress the air to 45 mL.",
        50,
        "The absolute pressure rises to about 1.33 bar. Pressure times volume stays constant.",
        "Move the piston halfway.",
      ],
      [
        "Now double the initial absolute pressure.",
        100,
        "At 30 mL the volume has halved, so the pressure doubles to 2 bar. This is Boyle’s law.",
        "Halve 60 mL.",
      ],
      [
        "What stayed the same during compression?",
        "Number of particles|Pressure|Distance between particles",
        0,
        "The nozzle is sealed so no air enters or leaves.",
        "Watch the closed end.",
      ],
      [
        "Expand from 30 to 60 mL at constant temperature. What pressure returns?",
        "4 bar|1 bar|2 bar",
        1,
        "Doubling the volume halves the absolute pressure.",
        "The product must still be 60 bar·mL.",
      ],
    ],
    "Can you double the absolute pressure?",
    100,
    { cycle: true },
  );
  lesson(
    "solenoid",
    "Solenoid",
    "Electrical",
    "A current through the copper coil creates a magnetic field. Follow the bright current markers and the sliding iron plunger.",
    "Voltage|Current|Resistance",
    "−12 V|Off|+12 V",
    50,
    (v) => [24 * v - 12 + " V", 4 * v - 2 + " A", "6 Ω"],
    "Steady DC · Spring return · Ideal switching",
    [
      [
        "What happens when you reverse the voltage on this iron plunger?",
        "It pushes out|It still pulls in|It stops conducting",
        1,
        "Soft iron magnetizes in either direction and is pulled toward the stronger field.",
      ],
      [
        "Power the coil with +12 V.",
        100,
        "A 6 ohm winding draws 2 A. The magnetic field pulls the iron inward against the spring.",
        "Choose positive voltage.",
      ],
      [
        "Reverse the current. Watch the markers and plunger.",
        0,
        "Current and magnetic field reverse together. The plunger still moves toward the interior of the coil.",
        "Try −12 V.",
      ],
      [
        "What returns the plunger when power is off?",
        "The wire|Residual current|The spring",
        2,
        "With magnetic pull removed, the compressed spring extends.",
        "Look for the silver coil.",
      ],
      [
        "How much steady current flows at −12 V through 6 ohms?",
        "−2 A|+2 A|−6 A",
        0,
        "Divide voltage by resistance. The sign tracks direction.",
        "Use I = V/R.",
      ],
    ],
    "Can you produce −2 A while pulling the pin inward?",
    0,
    { step: 50 },
  );
  lesson(
    "wind",
    "Wind Turbine",
    "Energy",
    "Air carries kinetic energy through the circle swept by the rotor. Compare the power in that air at different wind speeds.",
    "Wind|Airflow|Power",
    "Still|6 m/s|12 m/s",
    25,
    (v) => [
      +(12 * v).toFixed(2) + " m/s",
      +(2 * v).toFixed(2) + "×",
      +(8 * v ** 3).toFixed(3) + "×",
    ],
    "Relative to 6 m/s · Fixed area and air density",
    [
      [
        "If wind speed doubles, how much power crosses the rotor area?",
        "Twice|Four times|Eight times",
        2,
        "More air crosses every second and each kilogram carries more kinetic energy.",
      ],
      [
        "Start with the 6 m/s reference wind.",
        50,
        "Both airflow and available power read 1×. These are ratios relative to this starting point.",
        "Use the middle preset.",
      ],
      [
        "Double wind speed to 12 m/s.",
        100,
        "Twice as much air arrives with four times the energy per kilogram. That makes eight times the available power.",
        "Choose the strongest wind.",
      ],
      [
        "Which meter tells you how much air passes each second?",
        "Airflow|Power|Rotor angle",
        0,
        "At fixed area and density, mass flow scales directly with wind speed.",
        "Find the value that just doubled.",
      ],
      [
        "Does eight times the wind power guarantee eight times the electricity?",
        "Always|No, turbines have limits|Only at night",
        1,
        "A rotor captures only part of that power. The generator and controller can limit output.",
        "The meter measures incoming wind.",
      ],
    ],
    "Can you find eight times the reference power?",
    100,
  );
  lesson(
    "gripper",
    "Robot Gripper",
    "Robotics",
    "Opposite screw threads move two jaws toward a fixed center. Watch the guide rails prevent each jaw from rotating with the shaft.",
    "Turns|Each jaw|Gap",
    "0 turns|5 turns|10 turns",
    0,
    (v) => [+(10 * v).toFixed(1), mm(20 * v), mm(40 - 40 * v)],
    "2 mm per turn per jaw · Starting gap 40 mm",
    [
      [
        "Why do the jaws move in opposite directions?",
        "Two motors|Opposite threads|Different speeds",
        1,
        "The screw is right-handed on one side and left-handed on the other.",
      ],
      [
        "Close the gap halfway.",
        50,
        "Five turns move each jaw 10 mm inward. Together they reduce the gap by 20 mm.",
        "Try five turns.",
      ],
      [
        "Bring the pads together.",
        100,
        "After ten turns both pads have moved 20 mm. The grip center stays fixed.",
        "Look for a zero gap.",
      ],
      [
        "What prevents the jaws from spinning?",
        "Guide rails|Motor speed|Pad friction",
        0,
        "The rails allow sliding along the screw while resisting rotation.",
        "Look above and below the screw.",
      ],
      [
        "Reverse by two turns from closed. How wide is the gap?",
        "2 mm|4 mm|8 mm",
        2,
        "Each pad moves back 4 mm. Both movements open the gap.",
        "Count both jaws.",
      ],
    ],
    "Can you leave a 20 mm gap?",
    50,
    { cycle: true },
  );
  lesson(
    "lens",
    "Converging Lens",
    "Optics",
    "Trace rays from the orange arrow through a thin lens. The inverted image forms where the rays meet on the other side.",
    "Object|Image|Size",
    "30 cm|20 cm|15 cm",
    0,
    (v) => [
      cm(30 / (1 + v)),
      cm(30 / (2 - v)),
      ((1 + v) / (2 - v)).toFixed(2) + "×",
    ],
    "10 cm focal length · Real image · Thin lens",
    [
      [
        "Bring the object closer while keeping it beyond the focus. Where does its image move?",
        "Toward the lens|It stays put|Farther away",
        2,
        "The incoming rays spread more, so they need more distance to converge.",
      ],
      [
        "Make the image the same size as the object.",
        50,
        "At twice the focal length on each side, the size ratio is 1. The image is upside down.",
        "Try 20 cm, twice the focal length.",
      ],
      [
        "Move the object to 15 cm from the lens.",
        100,
        "The rays meet 30 cm away. The image is now twice as tall as the object.",
        "Choose the shortest object distance.",
      ],
      [
        "Where should a camera sensor sit for a sharp image?",
        "Where rays meet|Always at 10 cm|Against the lens",
        0,
        "Light from each object point needs to meet at its corresponding image point.",
        "Follow the colored rays.",
      ],
      [
        "What happens if you swap the 15 cm and 30 cm distances?",
        "Identical size|Half-size image|No image",
        1,
        "Light paths reverse. An object 30 cm away forms an image at 15 cm with half the height.",
        "Divide image distance by object distance.",
      ],
    ],
    "Can you make a life-size image?",
    50,
    { cycle: true, views: ["Lens", "Rays", "Separated"] },
  );
}
lessons.push(...additions);
// Low-power canvas diagrams use the same control ranges as the 3D assemblies.
function diagram(id, c, v, t) {
  const { cos, sin, PI, atan2, exp, sqrt } = Math;
  function line(x, y, X, Y, m = ink, w = 5) {
    c.strokeStyle = m;
    c.lineWidth = w;
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(X, Y);
    c.stroke();
  }
  function wheel(x, y, r, a) {
    disk(c, x, y, r, blue);
    disk(c, x, y, r * 0.68, ink);
    line(x, y, x + r * cos(a), y + r * sin(a), orange);
  }
  c.save();
  c.translate(210, 95);
  switch (id) {
    case "bearing":
      disk(c, 0, 0, 85, ink);
      disk(c, 0, 0, 73, "white");
      wheel(0, 0, 43, t * 3 * v);
      for (let i = 0; i < 10; i++) {
        let a = (i * tau) / 10 + t * v * 1.125,
          x = 58 * cos(a),
          y = 58 * sin(a);
        disk(c, x, y, 14, i ? blue : orange);
        disk(c, x + 8 * cos(-4.5 * t * v), y + 8 * sin(-4.5 * t * v), 2, ink);
      }
      break;
    case "rack": {
      let x = (v - 0.5) * 4 * 22;
      gear(c, 0, -12, 42, PI / 24 - ((v - 0.5) * tau) / 3, orange);
      box(c, x - 134, 35, 268, 22, blue);
      for (let i = -5; i <= 5; i++) box(c, x + i * 22 - 5, 23, 10, 14);
      box(c, x - 3, 35, 6, 22, orange);
      break;
    }
    case "cam": {
      let y = 30 - 16 * v * cos(2 * t);
      disk(c, 16 * v * sin(2 * t), y, 38, orange);
      disk(c, 0, 30, 7, ink);
      box(c, -38, y - 45, 76, 7);
      box(c, -6, y - 99, 12, 55, blue);
      break;
    }
    case "yoke": {
      let x = (20 + 40 * v) * cos(2 * t);
      wheel(0, 0, 68, 2 * t);
      box(c, x - 127, -5, 254, 10);
      for (let s of [-1, 1]) box(c, x - 4 + 14 * s, -74, 8, 148, orange);
      disk(c, x, (20 + 40 * v) * sin(2 * t), 9, blue);
      break;
    }
    case "geneva": {
      let p = t * 2.84 * v,
        a = Math.max(-PI / 4, Math.min(PI / 4, ((p + PI) % tau) - PI)),
        q =
          atan2(-sin(a), Math.SQRT2 - cos(a)) -
          (Math.floor((p + PI) / tau) * PI) / 2;
      wheel(-54, 0, 80, p);
      disk(c, 54, 0, 76, blue);
      for (let i = 0; i < 4; i++) {
        let b = q + (i * PI) / 2;
        line(
          54 + 21 * cos(b),
          21 * sin(b),
          54 + 77 * cos(b),
          77 * sin(b),
          "white",
          14,
        );
      }
      disk(c, -54 + 76 * cos(p), 76 * sin(p), 6, orange);
      break;
    }
    case "joint": {
      let a = (v * PI) / 6,
        q = atan2(sin(t), cos(t) * cos(a));
      line(-151, 0, 0, 0, blue, 36);
      line(-150, 16 * sin(t), -26, 16 * sin(t), "white", 3);
      c.rotate(-a);
      line(0, 0, 151, 0, orange, 36);
      line(26, 16 * sin(q), 151, 16 * sin(q), "white", 3);
      disk(c, 0, 0, 25, ink);
      break;
    }
    case "brake":
      wheel(0, 0, 76, 2 * t);
      box(c, v ? 48 : 84, -28, 33, 56, orange);
      break;
    case "spring": {
      let a = (t % 5) * 5,
        w = sqrt(1 - v * v),
        y =
          -15 +
          42 * exp(-v * a) * (w ? cos(w * a) + (v * sin(w * a)) / w : 1 + a);
      line(-90, -15, 90, -15, blue, 2);
      for (let j = 0; j < 12; j++)
        line(
          j % 2 ? 25 : -25,
          y + ((79 - y) * j) / 12,
          j % 2 ? -25 : 25,
          y + ((79 - y) * (j + 1)) / 12,
          orange,
        );
      box(c, -67, y - 12, 134, 24);
      box(c, -95, 79, 190, 7);
      break;
    }
    case "lever": {
      c.rotate(0.19 * sin(t));
      box(c, -146, -6, 275, 12);
      disk(c, 0, 0, 12, blue);
      box(c, 68, -42, 40, 36);
      let x = -44 - 88 * v;
      line(x, -65 / (1 + 2 * v), x, -8, orange);
      for (let s of [-1, 1]) line(x, -8, x + s * 9, -20, orange);
      break;
    }
    case "gas": {
      let w = 225 * (1 - v / 2);
      box(c, -130, -50, 239, 100, blue);
      box(c, -124, -44, w, 88, "white");
      box(c, w - 124, -44, 14, 88);
      box(c, w - 110, -7, 88, 14);
      for (let i = 0; i < 37; i++)
        disk(
          c,
          -119 + (w - 10) * Math.abs(sin(t + i)),
          39 * cos(i * 3 + t),
          3,
          orange,
        );
      break;
    }
    case "solenoid":
      box(c, -70 + (v === 0.5 ? 73 : 0), -15, 194, 30);
      for (let j = 0; j < 12; j++) {
        let x = -94 + 12 * j;
        line(x, -35, x + 6, 35, orange, 8);
        if (v !== 0.5)
          disk(c, x + 3, 32 * sin((2 * v - 1) * t * 5 - j), 4, blue);
      }
      break;
    case "wind":
      box(c, -6, -9, 12, 97);
      c.translate(0, -8);
      c.rotate(t * 2 * v);
      for (let i = 0; i < 3; i++) {
        line(0, 0, 0, -78, blue, 14);
        c.rotate(tau / 3);
      }
      disk(c, 0, 0, 12, orange);
      break;
    case "gripper":
      box(c, -119, 12, 238, 25);
      for (let s of [-1, 1]) {
        let x = s * 83 * (1 - v);
        box(c, x + (s < 0 ? -26 : 0), -62, 26, 113, blue);
        line(x, -62, x, -25, orange, 7);
      }
      break;
    case "lens": {
      let x = -165 / (1 + v),
        X = 165 / (2 - v),
        Y = (-35 * X) / x;
      line(-188, 0, 188, 0, ink, 2);
      line(0, -80, 0, 80, blue, 11);
      for (let h of [-35, 0, Y]) {
        line(x, -35, 0, h, orange, 2);
        line(0, h, X, Y, orange, 2);
      }
      line(x, 0, x, -35);
      line(X, 0, X, Y);
      break;
    }
  }
  c.restore();
}
