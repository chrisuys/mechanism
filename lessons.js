const ink = "#232829",
  orange = "#f45c25",
  blue = "#2989cb",
  tau = 2 * Math.PI;
function box(c, x, y, w, h, color = ink) {
  c.fillStyle = color;
  c.fillRect(x, y, w, h);
}
function disk(c, x, y, r, color) {
  c.fillStyle = color;
  c.beginPath();
  c.arc(x, y, r, 0, tau);
  c.fill();
}
function gear(c, x, y, r, a, color, n = 12) {
  c.save();
  c.translate(x, y);
  c.rotate(a);
  for (let i = 0; i < n; i++) {
    box(c, r - 7, -4, 11, 8, color);
    c.rotate(tau / n);
  }
  disk(c, 0, 0, r - 4, color);
  disk(c, 0, 0, r * 0.65, "white");
  disk(c, 0, 0, r * 0.32, ink);
  disk(c, r * 0.8, 0, 3, "white");
  c.restore();
}
const lessons = [
  {
    id: "differential",
    cover: 0,
    title: "Car Differential",
    cat: "Mechanical",
    minutes: 4,
    text: "The outside wheel travels farther in a turn. Inside an open differential, small spider gears let one axle speed up as the other slows down. Their average speed stays equal to the carrier speed.",
    tip: "Steer left or right. Watch the tread marks on each tire at a constant 100 rpm carrier speed.",
    draw(c, v, t) {
      box(c, 90, 87, 240, 16);
      box(c, 201, 95, 18, 90);
      gear(c, 210, 95, 47, t * 2, orange);
      for (const side of [-1, 1]) {
        const x = 210 + side * 130;
        box(c, x - 29, 33, 58, 124);
        for (let i = 0; i < 6; i++)
          box(
            c,
            x - 24,
            35 + ((i * 20 + t * 60 * (1 - side * (v - 0.5))) % 114),
            48,
            6,
            "#ccc",
          );
      }
      return (
        "Left " +
        Math.round(50 + 100 * v) +
        " rpm  ·  Right " +
        Math.round(150 - 100 * v) +
        " rpm"
      );
    },
  },
  {
    id: "pump",
    cover: 1,
    title: "Hydraulic Pump",
    cat: "Hydraulics",
    minutes: 4,
    text: "An external gear pump traps oil between the teeth and the casing. Oil moves around the outer edges. Where the teeth mesh, they squeeze oil out toward the outlet.",
    tip: "Change shaft speed. With 10 mL per revolution, doubling speed doubles ideal flow. Resistance to flow creates pressure.",
    speed: (v) => v * 3,
    draw(c, v, t) {
      box(c, 20, 80, 380, 30, "#acd9ed");
      for (let s of [-1, 1]) {
        disk(c, 210, 95 + s * 40, 49, "#acd9ed");
        gear(c, 210, 95 + s * 40, 40, -s * t + (s === 1 ? tau / 24 : 0), ink);
        for (let i = 0; i < 14; i++) {
          let x = (t * 45 + i * 31) % 434;
          if (x < 145) disk(c, 20 + x, 95 + s * 6, 4, blue);
          else if (x < 289) {
            let a = ((x - 145) / 144) * Math.PI;
            disk(
              c,
              210 - 46 * Math.cos(a),
              95 + s * (40 + 46 * Math.sin(a)),
              3,
              blue,
            );
          } else disk(c, 255 + x - 289, 95 + s * 6, 4, blue);
        }
      }
      return (
        Math.round(v * 2000) + " rpm  ·  " + (v * 20).toFixed(1) + " L/min →"
      );
    },
  },
  {
    id: "motor",
    cover: 2,
    title: "Electric Motor",
    cat: "Electrical",
    minutes: 4,
    text: "Current through a coil in a magnetic field creates opposite forces on its two sides. Together they turn the shaft. A brushed DC motor switches the coil connections every half turn to keep torque pointing the same way.",
    tip: "Reverse the voltage to reverse the motor. A dot means current toward you, a cross means away.",
    start: 80,
    speed: (v) => (v - 0.5) * 4,
    draw(c, v, t) {
      // Look along the shaft from the brushes. Local +Y points into the page.
      const cyan = "#59f5ff",
        amber = "#ffbb48",
        field = "#9bb6fa",
        white = "#f6fbff",
        alignment = Math.cos(t),
        on = v !== 0.5 && Math.abs(alignment) >= Math.sin(0.07);
      c.save();
      function label(x, y, msg, color, size = 15, align = "left") {
        c.font = "bold " + size + "px Arial, sans-serif";
        c.fillStyle = color;
        c.textAlign = align;
        c.textBaseline = "middle";
        c.fillText(msg, x, y);
      }
      function line(x, y, X, Y, color, w) {
        c.lineWidth = w;
        c.strokeStyle = color;
        c.beginPath();
        c.moveTo(x, y);
        c.lineTo(X, Y);
        c.stroke();
      }
      function arrow(x, y, X, Y, color, w) {
        c.save();
        c.translate(x, y);
        c.rotate(Math.atan2(Y - y, X - x));
        const d = Math.hypot(X - x, Y - y);
        line(0, 0, d - w * 2, 0, color, w);
        c.beginPath();
        c.moveTo(d, 0);
        c.lineTo(d - w * 2.8, -w * 1.55);
        c.lineTo(d - w * 2.8, w * 1.55);
        c.closePath();
        c.fillStyle = color;
        c.fill();
        c.restore();
      }
      function symbol(x, y, out) {
        if (out) disk(c, x, y, 4.5, cyan);
        else
          for (let s of [-1, 1])
            line(x - 5, y - s * 5, x + 5, y + s * 5, cyan, 3);
      }
      for (let [x, color, pole] of [
        [6, "#e95038", "N"],
        [211, "#2383da", "S"],
      ]) {
        c.fillStyle = color;
        c.beginPath();
        c.roundRect(x, 37, 36, 116, 7);
        c.fill();
        label(x + 18, 95, pole, white, 22, "center");
      }
      disk(c, 126, 95, 75, "#111e30");
      for (let y of [55, 95, 135]) arrow(46, y, 207, y, field, 2.8);
      const dx = 53 * alignment,
        dy = 53 * Math.sin(t);
      line(126 - dx, 95 - dy, 126 + dx, 95 + dy, "#65758b", 13);
      disk(c, 126, 95, 12, "#8fa2b8");
      disk(c, 126, 95, 7, "#152235");
      for (let s of [-1, 1]) {
        const x = 126 + s * dx,
          y = 95 + s * dy,
          sign = Math.sign(s * alignment * (v - 0.5));
        if (on) arrow(x, y, x, y + sign * 41, amber, 5);
        disk(c, x, y, 15, s > 0 ? "#ff8845" : "#d57236");
        disk(c, x, y, 11, "#112338");
        if (on) symbol(x, y, sign < 0);
      }
      label(266, 23, "CURRENT", cyan, 14);
      symbol(274, 49, true);
      label(292, 49, "Toward you", white, 16);
      symbol(274, 74, false);
      label(292, 74, "Away from you", white, 16);
      arrow(263, 104, 286, 104, field, 3);
      label(292, 104, "Field", field, 16);
      arrow(274, 141, 274, 119, amber, 4);
      label(292, 130, "Force", amber, 16);
      const state =
        v === 0.5
          ? "Power off"
          : !on
            ? "Contact gap"
            : v > 0.5
              ? "Clockwise"
              : "Anticlockwise";
      label(266, 165, state, white, 17);
      c.restore();
      return state;
    },
  },
  {
    id: "gears",
    cover: 3,
    title: "Gear Ratios",
    cat: "Mechanical",
    minutes: 4,
    text: "Each tooth pushes one tooth on the next gear. A 24-tooth wheel turns once for every two turns of a 12-tooth driver. The output turns in reverse with twice the torque, ignoring losses.",
    tip: "Slide to change input speed. Follow the white dots through one full rotation.",
    speed: (v) => v * 5,
    draw(c, v, t) {
      gear(c, 130, 95, 40, t, ink);
      gear(c, 250, 95, 80, -t / 2 + tau / 48, "#885cb3", 24);
      return (
        Math.round(v * 300) + " rpm in  ·  " + (v * 150).toFixed(1) + " rpm out"
      );
    },
  },
  {
    id: "press",
    cover: 4,
    static: true,
    title: "Hydraulic Press",
    cat: "Hydraulics",
    minutes: 4,
    text: "Pressure spreads through confined fluid. With four times the piston area, the output produces four times the force. The tradeoff is travel. The larger piston moves just a quarter as far.",
    tip: "Push the small piston down. Compare the distances both pistons move.",
    draw(c, v, t) {
      box(c, 70, 145, 284, 20, blue);
      for (const [x, w, y] of [
        [70, 60, 45 + 80 * v],
        [234, 120, 65 - 20 * v],
      ]) {
        box(c, x, y, w, 155 - y, blue);
        box(c, x, y - 10, w, 12);
        box(c, x + w / 2 - 6, y - 38, 12, 30, orange);
      }
      return (
        Math.round(80 * v) + " mm down  ·  " + Math.round(20 * v) + " mm up"
      );
    },
  },
  {
    id: "field",
    cover: 5,
    static: true,
    title: "Magnetic Fields",
    cat: "Electrical",
    minutes: 4,
    text: "Outside a magnet, field lines point from north to south. A compass aligns with the local field. In the narrow gap between opposite poles, the field can be nearly uniform.",
    tip: "Move the poles apart. The lines spread out as the field in the gap weakens.",
    draw(c, v, t) {
      let d = 35 + v * 100;
      for (let i = -3; i <= 3; i++) {
        c.strokeStyle = ink;
        c.lineWidth = 2;
        c.beginPath();
        c.moveTo(210 - d, 95 + 12 * i);
        c.quadraticCurveTo(210, 95 + i * (12 + v * 30), 210 + d, 95 + 12 * i);
        c.stroke();
      }
      box(c, 150 - d, 45, 60, 100, orange);
      box(c, 210 + d, 45, 60, 100, blue);
      c.fillStyle = "white";
      c.font = "bold 24px Arial";
      c.fillText("N", 171 - d, 104);
      c.fillText("S", 232 + d, 104);
      return "Gap " + Math.round(14 + 40 * v) + " mm  ·  North → South";
    },
  },
  {
    id: "piston",
    cover: 6,
    title: "Piston and Crank",
    cat: "Mechanical",
    minutes: 3,
    text: "A piston slides in a straight cylinder. A connecting rod links it to a pin that circles the crankshaft. The distance between the piston’s highest and lowest positions is its stroke.",
    tip: "Change the crank radius and follow the orange pin.",
    speed: () => 2.2,
    draw(c, v, t) {
      const r = 13 + 13 * v,
        x = 210 + r * Math.sin(t),
        y = 141 - r * Math.cos(t),
        top = y - Math.sqrt(80 ** 2 - (x - 210) ** 2);
      for (let i of [177, 239]) box(c, i, 7, 4, 105, blue);
      disk(c, 210, 141, 40, ink);
      disk(c, 210, 141, 4, "white");
      c.strokeStyle = "#e29719";
      c.lineWidth = 10;
      c.beginPath();
      c.moveTo(210, top);
      c.lineTo(x, y);
      c.stroke();
      box(c, 182, top - 22, 56, 34, "#9cabb4");
      for (let i of [17, 11]) box(c, 182, top - i, 56, 3);
      disk(c, 210, top, 6, ink);
      disk(c, x, y, 8, orange);
      return "Stroke " + (40 + 40 * v).toFixed(1) + " mm";
    },
  },
  {
    id: "belt",
    cover: 7,
    title: "Belt Drive",
    cat: "Mechanical",
    minutes: 3,
    text: "A flexible belt carries motion between two shafts. With a good grip, both pulley rims move at the same speed. A larger pulley needs more belt to complete each turn.",
    tip: "Vary the drive speed. Count turns using the dots.",
    speed: (v) => 3.6 * v,
    draw(c, v, t) {
      const a = Math.asin(33 / 175);
      c.beginPath();
      c.arc(120, 95, 33, Math.PI / 2 + a, -Math.PI / 2 - a);
      c.arc(295, 95, 66, -Math.PI / 2 - a, Math.PI / 2 + a);
      c.closePath();
      c.lineWidth = 9;
      c.strokeStyle = ink;
      c.stroke();
      for (let [x, r, b, color] of [
        [120, 33, t, orange],
        [295, 66, t / 2, blue],
      ]) {
        disk(c, x, 95, r, color);
        disk(c, x, 95, r * 0.69, "white");
        disk(c, x, 95, 11, ink);
        disk(
          c,
          x + 0.82 * r * Math.cos(b),
          95 + 0.82 * r * Math.sin(b),
          5,
          "white",
        );
      }
      return "Output " + Math.round(v * 300) + " rpm";
    },
  },
  {
    id: "bridge",
    cover: 8,
    title: "Bridge Loads",
    cat: "Structures",
    minutes: 3,
    text: "A truck pushes down on the deck. Each support pushes back up. The closer the truck gets to one end, the more of its weight that support carries.",
    tip: "Move the truck. Compare the two upward arrows.",
    draw(c, v) {
      const x = 60 + 300 * v;
      for (let left of [true, false]) {
        const a = left ? 60 : 360,
          h = 82 * (left ? 1 - v : v);
        box(c, a - 18, 96, 36, 83, "#bcc7d2");
        if (h > 0) {
          box(c, a - 4, 99, 8, h, blue);
          c.beginPath();
          c.moveTo(a, 95);
          c.lineTo(a - 10, 95 + Math.min(16, h));
          c.lineTo(a + 10, 95 + Math.min(16, h));
          c.fill();
        }
      }
      box(c, 20, 83, 380, 13);
      box(c, x - 33, 47, 43, 26, orange);
      box(c, x + 11, 52, 20, 21, blue);
      for (let a of [-20, 20]) disk(c, x + a, 75, 8, ink);
      return (
        "Left " +
        (12 * (1 - v)).toFixed(1) +
        " kN · Right " +
        (12 * v).toFixed(1) +
        " kN"
      );
    },
  },
  {
    id: "arm",
    cover: 9,
    title: "Robot Arm",
    cat: "Robotics",
    minutes: 3,
    text: "Two rigid links position the wrist. Lift the first and fold the second back down by the same slope to shorten the reach without changing the wrist height.",
    tip: "Bend the elbow and follow the wrist.",
    draw(c, v) {
      const a = (v * Math.PI) / 3,
        x = 90 + 120 * Math.cos(a),
        y = 135 - 120 * Math.sin(a),
        end = 2 * x - 90;
      box(c, 60, 152, 60, 24);
      box(c, 90, 132, end - 90, 5, blue);
      for (let [xx, yy, m] of [
        [90, 135, orange],
        [end, 135, "#e6ac24"],
      ]) {
        c.lineWidth = 21;
        c.strokeStyle = m;
        c.beginPath();
        c.moveTo(xx, yy);
        c.lineTo(x, y);
        c.stroke();
      }
      for (let [xx, yy] of [
        [90, 135],
        [x, y],
        [end, 135],
      ]) {
        disk(c, xx, yy, 16, ink);
        disk(c, xx, yy, 8, blue);
      }
      return "Reach " + (100 * Math.cos(a)).toFixed(1) + " cm";
    },
  },
  {
    id: "turbo",
    cover: 10,
    title: "Turbocharger",
    cat: "Automotive",
    minutes: 3,
    text: "Hot exhaust drives a turbine. Its shaft turns a compressor that packs fresh air into the engine. The two gas streams stay separate.",
    tip: "Raise engine speed. In free exploration, open the wastegate to bypass the turbine.",
    speed: (v) => v * 5,
    draw(c, v, t, g = 0) {
      box(c, 99, 88, 222, 14);
      for (let s of [-1, 1]) {
        let x = 210 + s * 102;
        disk(c, x, 95, 67, s < 0 ? orange : blue);
        gear(c, x, 95, 52, t, s < 0 ? "#d74421" : "#1772aa");
        c.fillStyle = ink;
        c.font = "bold 14px Arial";
        c.textAlign = "center";
        c.fillText(s < 0 ? "Exhaust turbine" : "Air compressor", x, 183);
      }
      return (2 * v * (1 - g)).toFixed(2) + " bar";
    },
  },
  {
    id: "jet",
    cover: 11,
    title: "Jet Engine",
    cat: "Aerospace",
    minutes: 4,
    text: "A turbojet takes air in, compresses it and adds heat. The turbine takes enough energy to keep the compressor running. The nozzle accelerates gas backward to push the engine forward.",
    tip: "Change the throttle and compare both ends of the shaft.",
    speed: (v) => 4.3 * v,
    draw(c, v, t) {
      box(c, 41, 52, 337, 92, "#abc2d0");
      box(c, 34, 90, 352, 10);
      for (let x of [95, 310]) gear(c, x, 95, 38, t, x === 95 ? blue : orange);
      for (let s of [-1, 1]) {
        if (v) box(c, 159, 87 + s * 20, 44 + 65 * v, 16, orange);
        for (let j = 0; j < 12; j++) {
          let x = 12 + ((t * 24 + j * 33) % 396);
          disk(c, x, 95 + s * 39, 3, x < 180 ? blue : orange);
        }
      }
      return "Shaft speed " + Math.round(v * 100) + "%";
    },
  },
  {
    id: "planet",
    cover: 12,
    title: "Planetary Gearbox",
    cat: "Mechanical",
    minutes: 4,
    text: "A sun gear sits between three planets inside a toothed ring. Their axles share a carrier. Lock one part and drive another to change the output speed or direction.",
    tip: "Lock the ring, sun or carrier and track the cyan marks.",
    speed: () => 2.4,
    draw(c, v, t) {
      const a = v === 0.5 ? 0 : t,
        b = v === 0 ? t / 4 : v === 0.5 ? t * 0.75 : 0,
        d = (4 * b - a) / 3;
      disk(c, 210, 95, 92, blue);
      disk(c, 210, 95, 79, "#eee");
      disk(c, 210 + 85 * Math.cos(d), 95 + 85 * Math.sin(d), 4, "white");
      gear(c, 210, 95, 27, a, "#eda223");
      for (let i = 0; i < 3; i++) {
        let q = b + (i * tau) / 3,
          x = 210 + 54 * Math.cos(q),
          y = 95 + 54 * Math.sin(q);
        gear(c, x, y, 27, 2 * b - a + tau / 24, "#777");
        disk(c, x, y, 6, orange);
      }
      return "Output " + [90, 270, -120][2 * v] + " rpm";
    },
  },
  {
    id: "generator",
    cover: 13,
    title: "Electric Generator",
    cat: "Electrical",
    minutes: 3,
    text: "A rotating magnet changes the magnetic flux through a stationary coil. This induces an alternating voltage. A closed circuit would let current flow.",
    tip: "Change the rotor speed and compare the voltage cycles.",
    speed: (v) => 4 * v,
    draw(c, v, t) {
      c.save();
      c.translate(148, 67);
      c.rotate(t);
      box(c, -60, -15, 60, 30, blue);
      box(c, 0, -15, 60, 30, orange);
      disk(c, 0, 0, 9, ink);
      c.restore();
      for (let j = 0; j < 13; j++) box(c, 226 + 8 * j, 33, 6, 68, "#b85b24");
      box(c, 55, 130, 315, 60, ink);
      for (let j = 0; j <= 150; j++)
        disk(
          c,
          61 + 2 * j,
          160 - 23 * v * Math.sin(t - ((150 - j) * v * 12.8) / 150),
          j === 150 ? 4 : 1.5,
          j === 150 ? "#ffc355" : "#69ffff",
        );
      return 60 * v + " Hz";
    },
  },
  {
    id: "fridge",
    cover: 14,
    title: "Refrigeration Cycle",
    cat: "Thermodynamics",
    minutes: 4,
    text: "A fridge moves heat from the cold cabinet to the warmer room. Follow the refrigerant through compression, condensation, expansion and evaporation.",
    tip: "Move the pointer to see how pressure and phase change.",
    draw(c, v, t) {
      box(c, 80, 29, 264, 130, ink);
      box(c, 88, 37, 248, 114, "white");
      box(c, 58, 45, 56, 98, blue);
      box(c, 306, 45, 56, 98, orange);
      box(c, 176, 15, 68, 36, ink);
      box(c, 185, 143, 50, 24, "#e8af2e");
      for (let j = 0; j < 16; j++) {
        const a = ((j / 16 + t * 0.09) % 1) * 4;
        disk(
          c,
          a < 1 ? 80 + 260 * a : a < 2 ? 340 : a < 3 ? 340 - 260 * (a - 2) : 80,
          a < 1
            ? 33
            : a < 2
              ? 33 + 121 * (a - 1)
              : a < 3
                ? 154
                : 154 - 121 * (a - 3),
          5,
          "#52f6ff",
        );
      }
      let k = Math.min(3, Math.floor(v * 4));
      disk(c, [210, 334, 210, 85][k], [33, 94, 154, 94][k], 11, "#ffcf32");
      return ["Compressor", "Condenser", "Valve", "Evaporator"][k];
    },
  },
  {
    id: "suspension",
    cover: 15,
    title: "Suspension Bridge",
    cat: "Structures",
    minutes: 4,
    text: "Vertical hangers transfer the deck load to curved cables. The cables pull on the towers and anchorages. Adjust the sag and see how the horizontal pull changes.",
    tip: "Change sag while the supported load stays fixed.",
    draw(c, v, t, h = 0) {
      let low = 113 - 20 * h,
        top = low - 25 - 50 * v;
      box(c, 25, 143, 370, 9, ink);
      for (const x of [89, 321]) box(c, x - 6, top, 12, 174 - top, blue);
      c.lineWidth = 4;
      c.strokeStyle = orange;
      c.beginPath();
      c.moveTo(30, 141);
      for (let j = -10; j <= 10; j++) {
        let x = 205 + 11.6 * j,
          y = low + (top - low) * (j / 10) ** 2;
        c.lineTo(x, y);
        box(c, x, y, 2, 144 - y);
      }
      c.lineTo(390, 141);
      c.stroke();
      for (let i = 0; i < 5; i++)
        box(c, 28 + ((i * 70 + 30 * t) % 350), 134, 17, 9, orange);
      return Math.round(1200 / (1 + 2 * v)) + " kN horizontal pull";
    },
  },
];
