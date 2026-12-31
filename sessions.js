// Each session starts with a low-stakes prediction, then two experiments
// on the live model and two checks. Answers use zero-based indices.
const question = (prompt, choices, answer, why, hint) => ({
  prompt,
  choices,
  answer,
  why,
  hint,
});
const experiment = (prompt, view, target, why, hint) => ({
  prompt,
  view,
  target,
  why,
  hint,
});
const sessions = {
  suspension: [
    question(
      "What happens to tension if you pull a loaded cable almost flat?",
      ["It rises", "It disappears", "It stays the same"],
      0,
      "A flatter cable directs less of its pull upward. It needs more tension to hold the same load.",
    ),
    experiment(
      "Set just 10 m of sag. Check the horizontal pull.",
      1,
      0,
      "The horizontal pull is 1,200 kN per cable. Each tower also takes 480 kN vertically from this span, giving about 1,292 kN of peak cable tension.",
      "Select 10 m.",
    ),
    experiment(
      "Double the sag without changing the deck load.",
      0,
      50,
      "With 20 m of sag the horizontal pull halves to 600 kN. Peak tension falls to about 768 kN because the vertical share stays the same.",
      "Choose 20 m.",
    ),
    question(
      "Which parts carry the deck load mainly in compression?",
      ["The main cables", "The vertical hangers", "The towers"],
      2,
      "The cables pull down on the tower tops. The towers pass the load into the foundations.",
      "Think about which pieces get squeezed.",
    ),
    question(
      "Raise the tower tops and the cable midpoint equally. What happens to horizontal pull?",
      ["It doubles", "It stays the same", "It halves"],
      1,
      "The difference in height is unchanged. With the same span, load and sag, horizontal pull stays the same.",
      "Sag is measured from the top of a tower to the lowest point on the main cable.",
    ),
  ],
  fridge: [
    question(
      "Why does the outside coil of a working fridge feel warm?",
      [
        "It releases heat into the room",
        "It stores cold air",
        "It is the freezer",
      ],
      0,
      "Heat removed from food leaves through the condenser, along with the energy added by the compressor.",
    ),
    experiment(
      "Choose the valve. What happens to pressure as liquid passes through?",
      0,
      50,
      "Pressure drops. Some refrigerant immediately evaporates, cooling the remaining liquid and creating a cold mixture.",
      "Tap Valve to select the restriction at the bottom.",
    ),
    experiment(
      "Select the coil where refrigerant absorbs heat from the food.",
      1,
      100,
      "Liquid boils in the cold evaporator. The energy for that change comes from the cabinet, so the food cools.",
      "Choose Cold coil on the right of the controls.",
    ),
    question(
      "Which part brings low-pressure vapor back to high pressure?",
      ["Expansion valve", "Compressor", "Cold coil"],
      1,
      "The compressor uses electrical energy to do work on the vapor. It leaves hotter and at a higher pressure.",
      "Look at the unit on top.",
    ),
    question(
      "Leave the fridge door open in a sealed, insulated room. What happens overall?",
      ["The room cools", "The temperature never changes", "The room warms"],
      2,
      "Both coils now exchange heat with the same room. The fridge returns the heat it absorbed plus its electrical energy.",
      "Remember the compressor needs energy.",
    ),
  ],
  generator: [
    question(
      "A strong magnet sits motionless beside a fixed coil. What voltage does it induce?",
      ["A steady high voltage", "No voltage", "An alternating voltage"],
      1,
      "The coil responds to changes in magnetic flux. A stationary magnet produces no change here.",
    ),
    experiment(
      "Set 1,800 rpm. Watch the gold dot move above and below the line.",
      1,
      50,
      "The changing flux induces a voltage that reverses every half turn. With one pole pair, 30 turns per second give 30 cycles per second, or 30 Hz.",
      "Tap 1,800 rpm.",
    ),
    experiment(
      "Double the frequency to 60 Hz. Compare the height of the new waves.",
      1,
      100,
      "The faster field change doubles the peak voltage as well as the frequency. The trace shows twice as many waves in the same interval.",
      "Choose 3,600 rpm.",
    ),
    question(
      "When does this ideal generator produce its greatest voltage magnitude?",
      [
        "When the magnet stops",
        "When the flux is constant",
        "When the flux changes fastest",
      ],
      2,
      "The rate of change matters. The voltage peaks even as the flux passes through zero.",
      "Look for the steepest change in magnetic alignment.",
    ),
    question(
      "With one pole pair, what frequency would 600 rpm give?",
      ["10 Hz", "60 Hz", "600 Hz"],
      0,
      "Divide 600 turns per minute by 60 seconds per minute. Ten turns give ten cycles each second.",
      "Convert minutes into seconds.",
    ),
  ],
  planet: [
    question(
      "How can a transmission reverse without replacing gears?",
      [
        "Make the teeth longer",
        "Change which part is held still",
        "Stop the input",
      ],
      1,
      "Locking a different part changes how motion passes through the same gears.",
    ),
    experiment(
      "Lock the ring. Watch the planet centers orbit the sun.",
      0,
      0,
      "The sun drives at 360 rpm and the carrier delivers 90 rpm. Four sun turns give one carrier turn.",
      "Choose Ring under the slider.",
    ),
    experiment(
      "Stop the planets from orbiting. Make the ring turn backward.",
      0,
      100,
      "With the carrier locked, the planets spin in place. The sun drives them backward and their outer teeth drive the ring in that same reverse direction.",
      "Tap Carrier.",
    ),
    question(
      "With the ring fixed, how many carrier turns come from eight sun turns?",
      ["Two", "Four", "Eight"],
      0,
      "The reduction is four to one. Eight divided by four gives two.",
      "Four turns in give one turn out.",
    ),
    question(
      "The carrier is fixed. Why is the ring slower than the sun?",
      [
        "Its teeth slip",
        "It has fewer teeth",
        "It has three times as many teeth",
      ],
      2,
      "The 36-tooth ring needs three times the tooth travel of the 12-tooth sun. At 360 rpm in, the ring turns at 120 rpm in reverse.",
      "Compare 36 teeth with 12.",
    ),
  ],
  jet: [
    question(
      "What keeps a turbojet’s front compressor spinning after startup?",
      ["The hot gas turning the turbine", "The wings", "A battery alone"],
      0,
      "Hot gas drives the turbine. Its shaft transmits power to the compressor.",
    ),
    experiment(
      "Set half throttle. Trace the air from the intake to the exhaust.",
      0,
      50,
      "The blue stages compress the air. Fuel burns in the central chamber. The copper blades take energy from the expanding gas.",
      "Select Half.",
    ),
    experiment(
      "Select full throttle. Compare the two speeds on the exposed shaft.",
      1,
      100,
      "The turbine and compressor are locked to one shaft. They turn at the same speed even though they do different jobs.",
      "Tap Full.",
    ),
    question(
      "How can a flame stay lit in fast-moving air?",
      [
        "The exhaust flows back through the intake",
        "A sheltered region recirculates hot gas",
        "Fuel burns inside the compressor",
      ],
      1,
      "The combustion chamber slows some of the air. Recirculating hot gas keeps igniting fresh mixture.",
      "Look between the compressor and turbine.",
    ),
    question(
      "The nozzle sends gas backward. Why does the engine move forward?",
      [
        "The exhaust removes weight",
        "The nozzle pulls the runway",
        "The gas pushes back on the engine",
      ],
      2,
      "Changing the gas momentum produces a reaction force on the engine. That forward force is thrust.",
      "Think of releasing an inflated balloon.",
    ),
  ],
  turbo: [
    question(
      "What crosses from the exhaust side to the fresh air side?",
      ["Hot exhaust", "Power through a shaft", "Fuel"],
      1,
      "The exhaust turns a turbine. A shaft transfers its rotation to the compressor while the gas paths stay separate.",
    ),
    experiment(
      "Set the engine to 3,000 rpm with the bypass closed.",
      0,
      50,
      "In this example the compressor raises the intake pressure by 1 bar above ambient. This pressure rise is called boost.",
      "Select the middle preset.",
    ),
    experiment(
      "Double the engine speed. Watch both wheels and check the boost.",
      1,
      100,
      "Our simplified model reaches 2 bar. To limit boost, a wastegate can divert some exhaust around the turbine.",
      "Choose 6,000 rpm.",
    ),
    question(
      "At the same engine speed, what reduces turbine power?",
      [
        "Opening the wastegate",
        "Closing the wastegate",
        "Adding a larger fuel tank",
      ],
      0,
      "The bypass gives exhaust another route. Less exhaust drives the wheel.",
      "Look for the pipe around the turbine.",
    ),
    question(
      "Why can boost help an engine make more power?",
      [
        "It recycles all the exhaust",
        "It creates fuel",
        "It can put more oxygen in each cylinder",
      ],
      2,
      "More oxygen allows more fuel to burn during a power stroke.",
      "What does the compressor supply?",
    ),
  ],
  differential: [
    question(
      "A car turns right without slipping. Which rear wheel travels farther?",
      ["The right wheel", "The left wheel", "Both travel equally far"],
      1,
      "The left wheel follows a wider arc. To cover that extra distance in the same time, it must turn faster.",
    ),
    experiment(
      "Select Right turn. Compare both axle speeds with the carrier in the middle.",
      0,
      40,
      "The outside wheel gains 40 revolutions per minute (rpm). The inside wheel loses 40. The carrier stays at their average, 100 rpm.",
      "Tap Right turn below the slider.",
    ),
    experiment(
      "Reverse the turn. Make the right axle spin at 140 rpm.",
      1,
      -40,
      "The gold spider gears spin on their shaft, letting one axle gain the speed the other loses. Straight ahead, they just ride around with the carrier.",
      "Select Left turn. The right wheel is now on the outside.",
    ),
    question(
      "What would happen on a tight turn if the two axles were locked together?",
      [
        "The outside tire would grow",
        "Both tires would roll freely",
        "At least one tire would scrub",
      ],
      2,
      "Equal wheel speeds cannot cover two different distances without some slip, assuming equal tire sizes.",
      "Think about the two different arcs the tires must follow.",
    ),
    question(
      "The carrier turns at 100 rpm. If the left axle turns at 130 rpm, what speed must the right axle reach?",
      ["70 rpm", "100 rpm", "130 rpm"],
      0,
      "The left side gained 30 rpm, so the right side loses 30. Their average is still 100 rpm.",
      "The two axle speeds must add up to twice the carrier speed.",
    ),
  ],
  pump: [
    question(
      "Oil enters this gear pump on the left. Which route takes it to the outlet?",
      [
        "Through the gear shafts",
        "Between the meshing teeth",
        "Around the outside of the gears",
      ],
      2,
      "Oil fills pockets between teeth and the casing. The gears carry those pockets around the outside and squeeze them empty at the outlet.",
    ),
    experiment(
      "Set the shaft to 1,000 rpm. Follow the cyan markers around the two gears.",
      1,
      50,
      "Each turn moves 10 mL. In a minute, 1,000 turns move 10,000 mL, or 10 liters. The teeth meeting in the middle block the return path.",
      "Use the 1,000 rpm preset. RPM means revolutions per minute.",
    ),
    experiment(
      "Double the flow from 10 to 20 liters per minute.",
      0,
      100,
      "At 2,000 rpm the gears carry twice as many pockets past the outlet each minute. The volume of each pocket stays the same.",
      "Each revolution moves the same volume. Double the shaft speed.",
    ),
    question(
      "A worn casing lets some oil leak back to the inlet. At the same speed, what happens to delivered flow?",
      ["It falls", "It stays the same", "It rises"],
      0,
      "The gears still carry oil forward, but the recirculating part never reaches the load.",
      "Count only the oil that actually leaves through the outlet.",
    ),
    question(
      "A new pump moves 10 mL per turn. Ignoring leaks, what does it deliver at 500 rpm?",
      ["2 L/min", "5 L/min", "50 L/min"],
      1,
      "500 turns × 10 mL gives 5,000 mL each minute. That is 5 L/min.",
      "500 rpm is half the speed that delivered 10 L/min.",
    ),
  ],
  motor: [
    question(
      "When you connect the battery, what starts the shaft turning?",
      [
        "The magnets start spinning",
        "The field pushes on the coil carrying current",
        "The shaft heats up",
      ],
      1,
      "A wire carrying current in a magnetic field feels a sideways force. Current goes out on one side of this loop and back on the other, so the forces point in opposite directions.",
    ),
    experiment(
      "Switch on +12 V. Find the two opposite directions of current marked in cyan.",
      1,
      100,
      "Current flows from the positive brush, around the loop and back to the negative brush. Look along the shaft to see the forces.",
      "Tap +12 V on the right to connect the supply.",
    ),
    experiment(
      "Watch the gold force arrows. Select −12 V and see which way the shaft turns.",
      2,
      0,
      "The field still points from N to S. Reversing the current flips both forces, so the shaft turns the other way.",
      "Choose −12 V on the left. A dot means current toward you and a cross means away.",
    ),
    question(
      "The two forces are equal and opposite. Why does the shaft still turn?",
      [
        "One wire gets more current",
        "The magnets move",
        "The forces act on opposite sides of the shaft",
      ],
      2,
      "Think of turning a steering wheel. Push up on the left and down on the right. Both pushes turn it clockwise. Their turning effects, called torques, add.",
      "Follow the gold arrows. Picture your hands pushing on opposite sides of a steering wheel.",
    ),
    question(
      "After half a turn the wires trade places. What keeps the shaft turning the same way?",
      [
        "The split ring reverses current in the loop",
        "The magnets swap poles",
        "The battery reverses itself",
      ],
      0,
      "Each half of the split ring meets the other brush. The current in each wire reverses just as it changes sides, so both forces keep turning the shaft the same way.",
      "The brushes are fixed. Which moving part switches the connection between each brush and the loop?",
    ),
  ],
  gears: [
    question(
      "The small gold gear has 12 teeth. It drives a silver gear with 24. How far does the silver gear turn in one gold revolution?",
      ["Half a turn", "One turn", "Two turns"],
      0,
      "One turn advances 12 teeth. That covers only half of the larger gear’s 24 teeth.",
    ),
    experiment(
      "Set the input to 150 rpm. Follow the cyan dots on the gears if visible. Compare the speeds.",
      0,
      50,
      "The output turns at 75 revolutions per minute (rpm). Its mark goes around once for every two trips of the input mark.",
      "Select 150 rpm below the slider.",
    ),
    experiment(
      "Make the large gear turn at 150 rpm. Watch the teeth where they meet.",
      1,
      100,
      "At 300 rpm in, you get 150 rpm out. The gears rotate in opposite directions. The same tooth force acts at twice the radius, doubling torque in an ideal gearbox.",
      "The larger wheel turns half as fast. Try twice the target speed on the input.",
    ),
    question(
      "Why choose this reduction for a winch lifting a heavy load?",
      [
        "To double speed and torque",
        "To get more torque at lower speed",
        "To make both shafts turn the same way",
      ],
      1,
      "The large gear provides more leverage. You get twice the ideal torque, but lift at half the speed for the same drum size.",
      "A tooth pushes farther from the center of the larger gear. Think of a longer wrench.",
    ),
    question(
      "Now drive the 24-tooth gear at 60 rpm. How fast does the 12-tooth gear turn?",
      ["30 rpm", "60 rpm", "120 rpm"],
      2,
      "The large gear passes 24 teeth in one turn. The small gear has to turn twice to keep up.",
      "This time the bigger gear is the input. Count how many groups of 12 fit into 24.",
    ),
  ],
  press: [
    question(
      "The wide piston has four times the area of the narrow piston. Which moves farther when you push oil between them?",
      ["The wide piston", "They move equally far", "The narrow piston"],
      2,
      "The volume of oil leaving one cylinder enters the other. A wider cylinder needs less height to hold that volume.",
    ),
    experiment(
      "Choose Half stroke. Compare how far the small piston drops with how far the wide one rises.",
      0,
      50,
      "40 mm down produces 10 mm up. The same volume moves through both cylinders because the oil barely compresses.",
      "Tap Half stroke beneath the slider.",
    ),
    experiment(
      "Lift the wide piston by 20 mm. Compare the two blue oil columns.",
      1,
      100,
      "An 80 mm push produces a 20 mm lift. At equal pressure, the wider piston delivers four times the force over one quarter of the distance.",
      "Multiply the desired lift by four. Try Full stroke.",
    ),
    question(
      "If you push with 50 newtons, what force can the wide piston deliver ideally?",
      ["200 N", "50 N", "12.5 N"],
      0,
      "Force equals pressure times area. At the same pressure, four times the area gives four times the force.",
      "The larger piston trades travel for force. Multiply 50 N by the area ratio.",
    ),
    question(
      "A different press has an area ratio of 1 to 3. How far must you push to lift a load 10 mm?",
      ["10 mm", "30 mm", "3.3 mm"],
      1,
      "The large piston needs three times the volume per millimeter. A 30 mm push supplies enough for 10 mm of lift.",
      "The smaller piston must move farther. Use the new area ratio of three.",
    ),
  ],
  field: [
    question(
      "A compass sits halfway between these poles. Which way does its north-seeking tip point?",
      [
        "Toward the blue south pole",
        "Toward the red north pole",
        "Straight up",
      ],
      0,
      "Outside a magnet, the field points from north toward south. A compass aligns with the field at its position.",
    ),
    experiment(
      "Choose Near. Look at the spacing of the paths in the middle of the gap.",
      1,
      0,
      "At 14 mm the paths bunch together. Closely spaced lines represent a stronger field. The arrows show direction, not particles flowing.",
      "Select Near to bring the poles together.",
    ),
    experiment(
      "Increase the gap to 54 mm. Look for the paths spreading in depth.",
      2,
      100,
      "At 54 mm the field spreads through more space. The field midway between the poles weakens, even though its direction stays the same.",
      "Select Far. Compare the spacing in the middle with the narrow gap.",
    ),
    question(
      "What does a field line tell you at a particular point?",
      [
        "The path of a moving particle",
        "The local direction a compass would follow",
        "The speed of the magnet",
      ],
      1,
      "The north-seeking tip lines up with the local direction along the curve. The line is a drawing of the field.",
      "Imagine placing a tiny compass on a curved part of the line.",
    ),
    question(
      "The poles swap places without changing the gap. What happens to a compass at the center?",
      [
        "It keeps its direction",
        "It turns a quarter turn",
        "It turns half a turn",
      ],
      2,
      "Swapping north and south reverses the local field. The compass turns 180 degrees to follow it.",
      "The north-seeking end still points toward the south pole, which is now on the opposite side.",
    ),
  ],
  piston: [
    question(
      "What happens to piston travel if the crankpin moves farther from the shaft center?",
      ["It gets shorter", "It gets longer", "It stays the same"],
      1,
      "The pin traces a larger circle. Watch what happens to the piston at each end of its travel.",
    ),
    experiment(
      "Select a 20 mm crank radius. How far does the piston travel from top to bottom?",
      0,
      0,
      "It moves 40 mm. At one end the pin sits 20 mm above the shaft center. At the other it sits 20 mm below.",
      "Tap 20 mm under the slider.",
    ),
    experiment(
      "Double the radius. Compare the stroke with the unchanged rod length.",
      1,
      100,
      "The stroke doubles to 80 mm. The rod still measures 122.5 mm between its pivots.",
      "Choose 40 mm to double the radius.",
    ),
    question(
      "A compressor needs a 60 mm stroke. Where should its crankpin sit?",
      ["60 mm from center", "120 mm from center", "30 mm from center"],
      2,
      "The stroke spans the full diameter, so divide 60 mm by two.",
      "The radius is half the stroke.",
    ),
    question(
      "What lets the rod tilt while the piston slides straight?",
      ["A pivot at each end", "A rod that stretches", "A cylinder that swings"],
      0,
      "The wrist pin and crankpin act as pivots. The rigid connecting rod can change angle without changing length.",
      "Look at the two round joints on the gold rod.",
    ),
  ],
  belt: [
    question(
      "A small pulley drives one twice its diameter. Which turns faster?",
      ["The larger one", "The smaller one", "They tie"],
      1,
      "The belt travels the same distance at both rims. The smaller rim completes more turns over that distance.",
    ),
    experiment(
      "Set the gold driver to 300 rpm. Check the silver pulley’s speed.",
      0,
      50,
      "The silver pulley turns at 150 revolutions per minute. Its circumference is twice as long.",
      "Tap 300 rpm below the slider.",
    ),
    experiment(
      "Make the silver output turn at 300 rpm without changing the pulleys.",
      1,
      100,
      "The gold pulley needs 600 rpm. The ratio stays the same when you double the input.",
      "Select the fastest driver speed.",
    ),
    question(
      "A belt runs over both pulleys without slipping. What must be equal?",
      ["Turns per minute", "Pulley diameters", "Speed along each rim"],
      2,
      "A point on either rim moves with the belt during contact. The pulleys cover equal distances at their rims in different fractions of a turn.",
      "Think about how far one belt stripe moves in a second.",
    ),
    question(
      "Swap the drive around. The large pulley now drives at 100 rpm. How fast does the small one turn?",
      ["200 rpm", "50 rpm", "100 rpm"],
      0,
      "One large turn pulls enough belt for two small turns. The new output is twice the input speed.",
      "The smaller pulley needs half as much belt per turn.",
    ),
  ],
  bridge: [
    question(
      "A truck stops near the right end of a bridge. Which support carries more of its weight?",
      ["The left", "The right", "Both carry half"],
      1,
      "The nearer support carries more. Together the two supports carry the truck’s full weight.",
    ),
    experiment(
      "Move the truck to the center. Compare the two support forces.",
      0,
      50,
      "Each support pushes up with 6 kilonewtons (kN). Together they balance the truck’s 12 kN weight. We’re ignoring the deck’s own weight.",
      "Tap Center below the slider.",
    ),
    experiment(
      "Put the truck’s load directly over the right support.",
      1,
      100,
      "The right support now carries all 12 kN. The left carries none of the truck load. We treat the truck as one force at its center.",
      "Choose Right end.",
    ),
    question(
      "At 75% of the way across, how much of the 12 kN does the right support carry?",
      ["3 kN", "6 kN", "9 kN"],
      2,
      "The right support carries 75% of 12 kN, or 9 kN. This balances the turning effect of the truck about the left support.",
      "Multiply 12 by three quarters.",
    ),
    question(
      "If the right support carries 8 kN of the same load, what does the left carry?",
      ["4 kN", "8 kN", "12 kN"],
      0,
      "The upward forces must add to 12 kN. Subtract the right share to get the left.",
      "The bridge is stationary. The supports together balance the weight.",
    ),
  ],
  arm: [
    question(
      "Can a robot bring its wrist closer without shortening either link?",
      [
        "Only with a sliding joint",
        "Yes, by bending its elbow",
        "No, its reach is fixed",
      ],
      1,
      "The links stay the same length. Changing their angles changes the distance from the shoulder to the wrist.",
    ),
    experiment(
      "Straighten the arm. Check the reach of two 50 cm links.",
      0,
      0,
      "End to end, the links give 100 cm of reach. The shoulder, elbow and wrist are in one line.",
      "Tap Straight.",
    ),
    experiment(
      "Try a 120° elbow bend. Compare the reach with the length of one link.",
      1,
      100,
      "The wrist is now 50 cm from the shoulder. A 120° bend leaves a 60° inside angle, making a triangle with three equal sides.",
      "Choose 120° bend.",
    ),
    question(
      "The shoulder lifts 30°. How far must the elbow bend from straight to keep the wrist level?",
      ["15°", "30°", "60°"],
      2,
      "The second link must slope 30° down. Turning from 30° up to 30° down takes a 60° bend.",
      "The two links rise and fall by equal amounts. Double the shoulder angle.",
    ),
    question(
      "Replace both links with 40 cm links. What is the maximum reach to the wrist?",
      ["80 cm", "40 cm", "120 cm"],
      0,
      "At full extension the two lengths add. The gripper beyond the wrist is excluded.",
      "Imagine the two links in a straight line.",
    ),
  ],
};

for (const lesson of additions)
  sessions[lesson.id] = lesson.steps.map((args, i) =>
    (i === 1 || i === 2 ? experiment : question)(...args),
  );
function startSession(lesson, slider, views) {
  const steps = sessions[lesson.id];
  const storageKey = "session-v1-" + lesson.id;
  let index = Number(localStorage.getItem(storageKey)) || 0;
  const panel = $(".panel"),
    guide = $("#guide"),
    controls = $("#controls"),
    actions = $("#actions");
  const mode = $("#mode"),
    progress = $("#progress"),
    feedback = $("#feedback");
  let free = false,
    ready = false,
    snapshot;
  const names = ["Predict", "Observe", "Experiment", "Explain", "Apply"];
  const previous = () => {
    index--;
    show();
  };
  const next = () => {
    if (index === 4) record("complete", lesson.id);
    index++;
    show();
  };
  function button(label, handler, primary = false) {
    const b = document.createElement("button");
    b.textContent = label;
    if (primary) b.className = "primary";
    b.onclick = handler;
    return b;
  }
  function navigation() {
    actions.replaceChildren();
    if (index > 0) actions.append(button("← Back", previous));
    if (ready)
      actions.append(
        button(index === 4 ? "Finish lesson" : "Continue →", next, true),
      );
  }
  function respond(text, success) {
    feedback.textContent = text;
    feedback.className = success ? "good" : "retry";
    navigation();
    if (success || steps[index].choices) {
      requestAnimationFrame(() => {
        if (feedback.isConnected)
          (success ? actions : feedback).scrollIntoView({ block: "nearest" });
      });
    }
  }
  function check() {
    const item = steps[index];
    if (free || item?.target === undefined || ready) return;
    if (
      labs[lesson.id]?.matches?.(+slider.value, item.target) ??
      +slider.value === item.target
    ) {
      ready = true;
      respond(item.why, true);
    } else respond(item.hint, false);
  }
  slider.addEventListener("change", check);
  document
    .querySelectorAll(".steer button")
    .forEach((b) => b.addEventListener("click", check));
  function show(restore = false) {
    const item = steps[index],
      finished = !item,
      trial = item?.target !== undefined;
    panel.dataset.mode = free ? "free" : trial ? "trial" : "quiz";
    controls.hidden = !(free || trial);
    $("#explain").hidden = !free;
    $("#footnote").hidden = !free;
    mode.textContent = free ? "Guided lesson" : "Explore model";
    for (const el of [progress, guide, feedback, actions]) el.hidden = free;
    if (free) return;
    const extra = $(".extra input");
    if (extra) {
      extra.value = 0;
      extra.oninput();
    }
    if (restore) {
      $("#stepName").textContent = snapshot.title;
      views[snapshot.view]?.click();
      slider.value = snapshot.value;
      slider.oninput();
      return;
    }
    ready = false;
    localStorage.setItem(storageKey, index);
    progress.innerHTML = steps
      .map((_, i) => `<i class="${i <= index ? "filled" : ""}"></i>`)
      .join("");
    $("#stepName").textContent = finished
      ? "Lesson complete"
      : `${index + 1} of 5 · ${names[index]}`;
    feedback.textContent = "";
    feedback.className = "";
    guide.replaceChildren();
    actions.replaceChildren();
    const title = document.createElement("h3");
    guide.append(title);
    if (finished) {
      if (!state.Completed.includes(lesson.id)) toggle("Completed", lesson.id);
      title.textContent = "What to remember";
      const recap = document.createElement("p");
      recap.textContent = steps[0].why + " " + steps[2].why;
      guide.append(recap);
      actions.append(
        button("Try again", () => {
          index = 0;
          show();
        }),
        button("Done", () => modal.close(), true),
      );
    } else {
      title.textContent = item.prompt;
      if (trial) {
        views[item.view]?.click();
        const baseline =
          index === 1 ? (labs[lesson.id]?.start ?? 0) : steps[1].target;
        slider.value = baseline;
        slider.oninput();
      } else {
        const list = document.createElement("div");
        list.className = "answers";
        guide.append(list);
        item.choices.forEach((choice, i) => {
          const b = button(choice, () => {
            if (ready) return;
            const correct = i === item.answer;
            b.classList.add(correct ? "right" : "wrong");
            if (!correct && index !== 0) {
              respond(item.hint + " Try again.", false);
              return;
            }
            ready = true;
            list.children[item.answer].classList.add("right");
            for (const option of list.children) option.disabled = true;
            respond(
              (correct ? "Correct. " : "Here’s what happens. ") + item.why,
              true,
            );
          });
          list.append(b);
        });
      }
      navigation();
    }
    modal.scrollTop = 0;
    panel.scrollTop = 0;
  }
  mode.onclick = () => {
    if (!free) {
      snapshot = {
        title: $("#stepName").textContent,
        value: slider.value,
        view: views.findIndex((b) => b.getAttribute("aria-pressed") === "true"),
      };
      $("#stepName").textContent = "Free exploration";
    }
    free = !free;
    record(free ? "model" : "lesson", lesson.id);
    show(!free);
  };
  show();
}
