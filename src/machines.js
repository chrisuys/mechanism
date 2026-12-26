import * as T from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
const pi = Math.PI,
  tau = 2 * pi;
export function machine(
  id,
  {
    scene,
    mesh,
    group,
    mat,
    band,
    bolts,
    repeat,
    steel,
    black,
    chrome,
    orange,
    gold,
    blue,
    red,
  },
) {
  const paint = mat(0x1672b6, 0.43),
    copper = mat(0xd6692c, 0.73),
    green = mat(0x178a72, 0.46);
  const glow = new T.MeshBasicMaterial({ color: 0x70efff });
  function at(g, x = 0, y = 0, z = 0) {
    g.position.set(x, y, z);
    return g;
  }
  function box(g, m, x, y, z, w, h, d, r = 0.045) {
    return at(mesh(g, new RoundedBoxGeometry(w, h, d, 1, r), m), x, y, z);
  }
  function axis(g, x, y, z) {
    const a = at(group(g), x, y, z);
    a.rotation.x = pi / 2;
    return a;
  }
  function pipe(g, m, points, r = 0.035) {
    const curve = new T.CatmullRomCurve3(
      points.map((p) => new T.Vector3(...p)),
    );
    return mesh(g, new T.TubeGeometry(curve, 40, r, 8), m);
  }
  function bead(g, m, r = 0.06) {
    return mesh(g, new T.SphereGeometry(r, 10, 8), m);
  }
  function stud(g, x, y, z) {
    const a = axis(g, x, y, z);
    band(a, black, 0.13, 0, 0.03);
    mesh(a, new T.CylinderGeometry(0.102, 0.11, 0.09, 6), chrome).position.y =
      0.07;
    mesh(a, new T.CylinderGeometry(0.053, 0.053, 0.01, 6), black).position.y =
      0.117;
  }
  // The pitch radius is proportional to tooth count. Angle zero points along +X.
  function spur(g, n, r, m, web) {
    const shape = new T.Shape(),
      pitch = tau / n,
      module = (2 * r) / n;
    for (let i = 0; i < n; i++) {
      for (let [a, h] of [
        [-0.5, -1.16],
        [-0.35, -1.16],
        [-0.25, 0],
        [-0.12, 0.88],
        [0.12, 0.88],
        [0.25, 0],
        [0.35, -1.16],
      ]) {
        let t = (i + a) * pitch,
          rad = r + h * module;
        if (!shape.curves.length && i === 0 && a === -0.5)
          shape.moveTo(Math.cos(t) * rad, Math.sin(t) * rad);
        else shape.lineTo(Math.cos(t) * rad, Math.sin(t) * rad);
      }
    }
    shape.closePath();
    if (web && n > 12)
      for (let i = 0; i < 6; i++) {
        const a = (tau * i) / 6,
          hole = new T.Path();
        hole.absarc(
          0.55 * r * Math.cos(a),
          0.55 * r * Math.sin(a),
          r * 0.155,
          0,
          tau,
          true,
        );
        shape.holes.push(hole);
      }
    const geo = new T.ExtrudeGeometry(shape, {
      depth: 0.52,
      bevelSegments: 2,
      bevelSize: 0.012,
      bevelThickness: 0.02,
      curveSegments: 12,
    });
    mesh(g, geo, m).position.z = -0.26;
    const hub = axis(g, 0, 0, 0);
    band(hub, black, 0.34, -0.38, 0.76);
    band(hub, steel, 0.265, -0.46, 1);
    band(hub, chrome, 0.205, 0.53, 0.045);
    band(hub, black, 0.127, 0.573, 0.01);
    box(g, black, 0, 0.206, 0.557, 0.07, 0.1, 0.045, 0.005);
    if (web) {
      band(
        hub,
        chrome,
        r - 1.33 * module,
        0.281,
        0.024,
        0.01,
        r - 1.5 * module,
      );
      band(hub, steel, 0.41, 0.28, 0.044, 0.012, 0.342);
    }
    if (web) {
      at(bead(g, black, 0.107), r - module * 1.85, 0, 0.304);
      at(bead(g, glow, 0.078), r - module * 1.85, 0, 0.373);
    }
  }
  let phase = 0;
  if (id === "gears") {
    const input = at(group(scene), -1.8),
      output = at(group(scene), 0.9);
    spur(input, 12, 0.9, gold, true);
    spur(output, 24, 1.8, steel, true);
    const mount = group(scene);
    box(mount, black, -0.45, 0, -0.94, 4.56, 1.39, 0.22, 0.12);
    for (let x of [-1.8, 0.9]) {
      let a = axis(mount, x, 0, -0.86);
      band(a, paint, 0.585, 0, 0.21);
      band(a, chrome, 0.36, 0.2, 0.22);
      band(a, black, 0.22, 0.38, 0.81);
      bolts(a, 6, 0.46, 0.21, 0.063);
    }
    return {
      scale: [1.01, 0.56, 1.16],
      focus(i) {
        mount.visible = i !== 1;
        return [
          [0.29, 0.23, 1],
          [0, 0, 1],
          [0.86, 0.46, 1],
        ][i];
      },
      update(dt, speed, v, e) {
        phase += dt * speed * v * 3;
        input.rotation.z = phase;
        output.rotation.z = pi / 24 - phase / 2;
        input.position.z = e * 1.65;
        output.position.z = e * 0.83;
        mount.position.z = -e * 0.83;
      },
    };
  }
  if (id === "pump") {
    const body = group(scene),
      wheels = [],
      streams = [];
    box(body, paint, 0, 0, -0.52, 3.42, 4.14, 0.38, 0.18);
    for (let s of [-1, 1]) {
      const g = at(group(scene), 0, s * 0.85);
      spur(g, 12, 0.85, s > 0 ? steel : gold, false);
      wheels.push(g);
      const a = axis(body, 0, s * 0.85, 0);
      // Leave the center open where the teeth mesh.
      const profile = [
        [1.01, -0.35],
        [1.18, -0.35],
        [1.18, 0.32],
        [1.14, 0.36],
        [1.01, 0.36],
        [1.01, -0.35],
      ].map(([r, z]) => new T.Vector2(r, z));
      mesh(
        a,
        new T.LatheGeometry(profile, 48, (s > 0 ? pi : 0) - 2.12, 4.24),
        paint,
      );
      box(body, paint, 1.5 * s, 0, -0.06, 0.42, 3.88, 0.66, 0.12);
      for (let y of [-1.63, 1.63]) stud(body, s * 1.46, y, 0.27);
      const port = group(body);
      port.rotation.z = (-s * pi) / 2;
      band(port, chrome, 0.39, 1.69, 1.13, 0.025, 0.25);
      band(port, paint, 0.53, 1.7, 0.24, 0.03, 0.245);
      for (let y of [2.44, 2.58, 2.72])
        band(port, black, 0.424, y, 0.07, 0.01, 0.38);
      band(port, steel, 0.54, 2.82, 0.18, 0.02, 0.25);
      bolts(port, 6, 0.418, 3, 0.057);
      for (let j = 0; j < 16; j++)
        streams.push({ s, j, b: bead(scene, glow, 0.059) });
    }
    return {
      scale: [1.05, 0.94, 1.2],
      focus(i) {
        body.visible = i !== 1;
        return [
          [0.31, 0.17, 1],
          [0, 0, 1],
          [0.85, 0.28, 1],
        ][i];
      },
      update(dt, speed, v, e) {
        phase += dt * speed * v * 2.8;
        body.position.z = -e * 1.24;
        wheels.forEach((w, i) => {
          w.rotation.z = (i ? -phase : phase) + (i ? pi / 12 : 0);
          w.position.z = e * (1 + i * 0.83);
        });
        for (const { s, j, b } of streams) {
          let u = (phase * 0.94 + j * 0.54) % 8.64,
            t = (u - 2.3) / 4.04;
          if (t < 0 || t > 1) at(b, t < 0 ? u - 3.24 : u - 5.4, s * 0.12, 0.56);
          else {
            let a = pi * t;
            at(
              b,
              -0.94 * Math.cos(a),
              s * (0.12 + 0.73 * Math.sin(a) ** 0.38 + 0.94 * Math.sin(a)),
              0.47,
            );
          }
          b.visible = e < 0.15;
        }
      },
    };
  }
  if (id === "motor") {
    // Local Y is the shaft. Rotate its stationary parent, then spin only the rotor.
    const frame = group(scene),
      rotor = group(frame),
      brushes = group(frame);
    frame.rotation.z = -pi / 2;
    const poles = [],
      arrows = [],
      contacts = [];
    band(rotor, chrome, 0.158, -3.14, 6.54);
    band(rotor, black, 0.52, -1.18, 2.36);
    for (let j = 0; j < 21; j++)
      band(rotor, steel, 0.62, -1.15 + j * 0.11, 0.098, 0.008);
    for (let y of [-1.25, 1.16]) band(rotor, black, 0.68, y, 0.09);
    band(rotor, black, 0.43, -2.58, 0.84);
    band(rotor, steel, 0.29, 1.79, 0.48);
    box(rotor, black, 0, 2.92, 0.157, 0.078, 0.65, 0.038);
    // A single turn goes around the shaft at the far end. The two open
    // ends terminate on insulated, diametrically opposite copper segments.
    pipe(
      rotor,
      copper,
      [
        [0.47, -1.84, 0],
        [0.81, -1.53, 0],
        [0.89, -1.24, 0],
        [0.89, 1.21, 0],
        [0.79, 1.44, 0.08],
        [0.43, 1.53, 0.27],
        [0, 1.53, 0.36],
        [-0.43, 1.53, 0.27],
        [-0.79, 1.44, 0.08],
        [-0.89, 1.21, 0],
        [-0.89, -1.24, 0],
        [-0.81, -1.53, 0],
        [-0.47, -1.84, 0],
      ],
      0.089,
    );
    function sector(g, m, inner, outer, start, end, halfAngle) {
      const profile = [
        [inner, start],
        [outer, start],
        [outer, end],
        [inner, end],
        [inner, start],
      ].map(([x, y]) => new T.Vector2(x, y));
      const part = mesh(
        g,
        new T.LatheGeometry(profile, 48, pi / 2 - halfAngle, 2 * halfAngle),
        m,
      );
      // Close radial end faces of the arc.
      for (let s of [-1, 1]) {
        const edge = group(g);
        edge.rotation.y = s * halfAngle;
        box(
          edge,
          m,
          (inner + outer) / 2,
          (start + end) / 2,
          0,
          outer - inner,
          end - start,
          0.013,
          0.003,
        );
      }
      return part;
    }
    for (let s of [-1, 1]) {
      const shoe = group(frame),
        segment = group(rotor);
      poles.push(shoe);
      if (s < 0) shoe.rotation.y = segment.rotation.y = pi;
      sector(segment, copper, 0.431, 0.51, -2.53, -1.78, pi / 2 - 0.07);
      box(segment, black, 0.687, 0, 0, 0.13, 2.43, 0.29);
      const pole = s < 0 ? red : blue;
      sector(shoe, pole, 1.105, 1.365, -1.28, 1.28, 0.78);
      sector(shoe, green, 1.365, 1.45, -1.42, 1.42, 0.91);
      for (let j = -3; j <= 3; j++) {
        const rib = group(shoe);
        rib.rotation.y = j * 0.25;
        box(rib, green, 1.52, 0, 0, 0.16, 2.88, 0.071, 0.022);
      }
      // Thin contact tips fit inside the insulating gap at commutation.
      box(brushes, black, s * 0.63, -2.16, 0, 0.24, 0.38, 0.054, 0.005);
      box(brushes, black, s * 0.875, -2.16, 0, 0.28, 0.45, 0.29);
      box(brushes, gold, s * 1.065, -2.16, 0, 0.11, 0.53, 0.38);
      pipe(
        brushes,
        black,
        [
          [s * 1.1, -2.16, 0],
          [s * 1.27, -2.21, 0],
          [s * 1.32, -2.63, 0],
          [s * 1.32, -2.93, 0],
        ],
        0.064,
      );
      const lead = at(bead(brushes, red, 0.128), s * 1.32, -2.93, 0);
      contacts.push({ s, lead });
      const arrow = at(
        mesh(rotor, new T.ConeGeometry(0.165, 0.36, 24), glow),
        s * 0.89,
        0,
        0,
      );
      arrows.push({ s, arrow });
    }
    phase = -Math.PI / 4;
    let currentView = 0;
    return {
      scale: [0.94, 0.84, 1.32],
      step() {
        const increment = pi / 12;
        phase = (Math.floor(phase / increment + 1e-6) + 1) * increment;
      },
      focus(i) {
        currentView = i;
        poles.forEach((p) => (p.visible = i !== 1));
        return [
          [0.39, 0.31, 1],
          [-0.53, 0.31, 1],
          [0.45, 0.33, 1],
        ][i];
      },
      update(dt, speed, v, e) {
        const supply = 2 * v - 1;
        phase += dt * speed * supply * 3.5;
        rotor.rotation.y = phase;
        const alignment = Math.cos(phase);
        const direction =
          Math.abs(alignment) < Math.sin(0.07)
            ? 0
            : Math.sign(supply * alignment);
        for (const { arrow, s } of arrows) {
          arrow.visible = !!direction && currentView !== 2;
          arrow.rotation.x = s * direction > 0 ? 0 : pi;
        }
        for (const { s, lead } of contacts)
          lead.material = !supply ? black : s * supply > 0 ? red : blue;
        poles.forEach((p, i) => (p.position.x = (2 * i - 1) * e * 1.04));
        brushes.position.y = -e * 0.81;
        rotor.position.y = e * 0.7;
      },
    };
  }
  if (id === "press") {
    const shell = group(scene),
      rams = [],
      fluid = group(scene);
    const oil = mat(0x078fee, 0.14, 0.18);
    box(shell, black, 0, -1.58, 0, 5.58, 0.28, 1.99, 0.09);
    box(shell, steel, 0, -1.39, 0, 5.44, 0.11, 1.88);
    box(fluid, oil, 0, -1.04, 0, 3.28, 0.27, 0.27);
    for (let i = 0; i < 2; i++) {
      const r = i ? 0.8 : 0.4,
        x = i ? 1.42 : -1.42;
      const p = at(group(shell), x),
        ram = at(group(scene), x),
        liquid = at(group(fluid), x, -1.18);
      band(liquid, oil, r, 0, 1);
      band(p, black, r + 0.16, -1.34, 0.19);
      // A half barrel leaves the oil column visible.
      const profile = [
        [r, -1.17],
        [r + 0.115, -1.17],
        [r + 0.115, 0.55],
        [r, 0.55],
        [r, -1.17],
      ].map(([a, b]) => new T.Vector2(a, b));
      mesh(p, new T.LatheGeometry(profile, 42, pi / 2, pi), steel);
      band(p, gold, r + 0.175, 0.53, 0.15, 0.02, r + 0.008);
      bolts(p, 8, r + 0.09, 0.68, 0.048);
      band(ram, chrome, r, 0, 0.25);
      band(ram, black, r + 0.006, 0.07, 0.086);
      band(ram, steel, r * 0.51, 0.24, 1.35);
      band(ram, black, r * 0.69, 1.48, 0.24);
      band(ram, i ? orange : gold, r + 0.13, 1.72, 0.175);
      band(ram, chrome, r + 0.06, 1.895, 0.036);
      rams.push({ ram, liquid, p });
    }
    const dots = Array.from({ length: 10 }, () => bead(fluid, glow, 0.041));
    return {
      scale: [0.92, 0.78, 1.21],
      focus(i) {
        shell.visible = i !== 1;
        return [
          [0.32, 0.18, 1],
          [0, 0.06, 1],
          [0.5, 0.38, 1],
        ][i];
      },
      update(dt, speed, v, e) {
        rams.forEach(({ ram, liquid, p }, i) => {
          let y = i ? -0.47 + 0.25 * v : 0.12 - v;
          liquid.scale.y = 1.18 + y;
          ram.position.y = y + e * 0.84;
          p.position.z = -e * 0.84;
        });
        shell.position.z = -0.4 * e;
        dots.forEach((d, i) =>
          at(d, -1.42 + ((i + v * 7) % 10) * 0.284, -1.035, 0.15),
        );
      },
    };
  }
  // Opposing pole faces and illustrative flux paths in three planes.
  const poles = [],
    paths = [],
    outer = group(scene);
  for (let s of [-1, 1]) {
    const p = group(scene),
      m = s < 0 ? red : blue;
    box(p, m, 0, 0, 0, 1.44, 1.86, 1.6, 0.12);
    box(p, chrome, -s * 0.73, 0, 0, 0.1, 1.82, 1.54, 0.035);
    box(p, black, s * 0.68, 0, 0, 0.09, 1.87, 1.605);
    box(p, steel, s * 0.77, 0, 0, 0.12, 1.88, 1.62);
    for (let y of [-0.72, 0.72])
      for (let x of [-0.46, 0.46]) stud(p, x, y, 0.8);
    if (s < 0) {
      for (let x of [-0.24, 0.24])
        box(p, chrome, x, 0, 0.82, 0.103, 0.72, 0.06);
      box(p, chrome, 0, 0, 0.82, 0.106, 0.85, 0.06).rotation.z = 0.61;
    } else {
      for (let y of [-0.31, 0, 0.31])
        box(p, chrome, 0, y, 0.82, 0.51, 0.101, 0.06);
      for (let j of [-1, 1])
        box(p, chrome, -j * 0.21, j * 0.155, 0.82, 0.1, 0.32, 0.06);
    }
    poles.push(p);
  }
  for (let k of [-1, 0, 1])
    for (let i = -3; i <= 3; i++) {
      const g = group(k ? outer : scene);
      const line = new T.Line(
        new T.BufferGeometry().setAttribute(
          "position",
          new T.BufferAttribute(new Float32Array(33 * 3), 3),
        ),
        new T.LineBasicMaterial({ color: k ? 0x388ece : 0x7edfff }),
      );
      line.frustumCulled = false;
      g.add(line);
      const arrow = mesh(
        g,
        new T.ConeGeometry(0.064, 0.19, 12),
        k ? blue : glow,
      );
      paths.push({ line, arrow, k, i });
    }
  let last;
  return {
    scale: [0.96, 0.95, 1.04],
    focus(i) {
      outer.visible = i !== 1;
      return [
        [0.32, 0.32, 1],
        [0, 0, 1],
        [0.03, 1, 0.37],
      ][i];
    },
    update(dt, speed, v) {
      phase += speed * dt * 0.58;
      let gap = 0.52 + v * 1.14;
      poles.forEach((p, i) => (p.position.x = (2 * i - 1) * (gap + 0.78)));
      for (let { line, arrow, k, i } of paths) {
        let y = i * 0.238,
          z = k * 0.57,
          amp = v * 0.88 + 0.09;
        function point(t) {
          let f = 1 + amp * Math.sin(t * pi);
          return [(t * 2 - 1) * gap, y * f, z * f];
        }
        if (last !== v) {
          let pos = line.geometry.attributes.position;
          for (let j = 0; j <= 32; j++) pos.setXYZ(j, ...point(j / 32));
          pos.needsUpdate = true;
        }
        let t = 0.12 + 0.76 * ((phase + Math.abs(i) * 0.12 + 0.1 * k + 1) % 1);
        at(arrow, ...point(t));
        arrow.lookAt(...point(t + 0.01));
        arrow.rotateX(pi / 2);
      }
      last = v;
    },
  };
}
