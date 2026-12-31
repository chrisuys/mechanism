import * as T from "three";
export function launchModel(
  id,
  {
    scene,
    mesh,
    group,
    mat,
    band,
    bolts,
    steel,
    black,
    chrome,
    orange,
    gold,
    blue,
    red,
    paint,
    copper,
    green,
    glow,
    at,
    box,
    axis,
    pipe,
    bead,
    stud,
    spur,
    horizontal,
    impeller,
  },
) {
  const pi = Math.PI,
    tau = 2 * pi,
    { sin, cos, sqrt } = Math;
  let phase = 0;
  const g = (p = scene, x = 0, y = 0, z = 0) => at(group(p), x, y, z);
  function plate(w, h, z = -0.68) {
    const p = g();
    box(p, paint, 0, 0, z, w, h, 0.24, 0.13);
    for (let x of [-1, 1])
      for (let y of [-1, 1])
        stud(
          p,
          x * (w / 2 - 0.21),
          y * (h / 2 - 0.21),
          z + 0.12,
        ).scale.setScalar(0.75);
    return p;
  }
  function disk(parent, x, y, r, m, z = 0, d = 0.42, hole = 0.001) {
    const a = axis(parent, x, y, z);
    band(a, m, r, -d / 2, d, 0.02, hole);
    return a;
  }
  function rod(p, m, x, y, X, Y, w = 0.17, z = 0) {
    const b = box(
      p,
      m,
      (x + X) / 2,
      (y + Y) / 2,
      z,
      Math.hypot(X - x, Y - y),
      w,
      w,
      0.028,
    );
    b.rotation.z = Math.atan2(Y - y, X - x);
    return b;
  }
  function rig(shell, update, scale = 1, eye = [0.33, 0.27, 1]) {
    return {
      scale: [scale, scale * 0.94, scale * 1.18],
      focus(i) {
        if (shell) shell.visible = i !== 1;
        return [eye, [0, 0, 1], [0.65, 0.38, 1]][i];
      },
      update,
    };
  }
  if (id === "bearing") {
    const inner = g(),
      outer = g(),
      cage = g(),
      balls = [];
    disk(inner, 0, 0, 1.05, steel, 0, 0.84, 0.64);
    disk(inner, 0, 0, 0.87, black, 0.416, 0.036, 0.71);
    box(inner, glow, 0.86, 0, 0.451, 0.32, 0.072, 0.024);
    disk(outer, 0, 0, 2.01, paint, 0, 0.92, 1.75);
    disk(outer, 0, 0, 1.99, chrome, 0.445, 0.047, 1.79);
    bolts(axis(outer, 0, 0, 0), 12, 1.88, 0.47, 0.053);
    disk(cage, 0, 0, 1.51, copper, -0.238, 0.12, 1.29);
    for (let j = 0; j < 10; j++) {
      let a = (j * tau) / 10,
        w = g(cage, 1.4 * cos(a), 1.4 * sin(a));
      at(mesh(w, new T.SphereGeometry(0.35, 32, 18), j ? chrome : gold));
      at(bead(w, black, 0.054), 0.2, 0, 0.276);
      balls.push(w);
      disk(
        cage,
        1.4 * cos(a + pi / 10),
        1.4 * sin(a + pi / 10),
        0.095,
        gold,
        0.05,
        0.52,
      );
    }
    return rig(
      null,
      (dt, s, v, e) => {
        phase += dt * s * v * 3;
        inner.rotation.z = phase;
        cage.rotation.z = 0.375 * phase;
        for (let b of balls) b.rotation.z = -1.875 * phase;
        inner.position.z = e * 1.2;
        outer.position.z = -e * 1.4;
      },
      0.94,
    );
  }
  if (id === "rack") {
    const mount = plate(5.1, 3.52),
      wheel = g(scene, 0, 0.37),
      rail = g();
    spur(wheel, 12, 0.92, gold, true);
    const pitch = (tau * 0.92) / 12;
    box(rail, steel, 0, -0.91, 0, 5.7, 0.45, 0.5);
    for (let j = -5; j <= 5; j++) {
      const x = (j + 0.5) * pitch + 0.25 * pitch;
      const shape = new T.Shape();
      shape.moveTo(x - 0.176, -0.71);
      shape.lineTo(x - 0.067, -0.417);
      shape.lineTo(x + 0.067, -0.417);
      shape.lineTo(x + 0.176, -0.71);
      mesh(
        rail,
        new T.ExtrudeGeometry(shape, { depth: 0.48, bevelEnabled: false }),
        chrome,
      ).position.z = -0.24;
    }
    for (let x of [-1.84, 1.84]) {
      box(mount, black, x, -1.29, -0.03, 0.6, 0.27, 0.94);
      stud(mount, x, -1.3, 0.42);
    }
    box(rail, orange, 0, -0.92, 0.27, 0.125, 0.4, 0.045);
    return rig(
      mount,
      (dt, s, v, e) => {
        wheel.rotation.z = pi / 24 + ((v - 0.5) * tau) / 3;
        rail.position.x = (v - 0.5) * 4 * pitch;
        rail.position.y = -e * 0.55;
        mount.position.z = -e;
        wheel.position.z = e * 0.86;
      },
      1.02,
    );
  }
  if (id === "cam") {
    const mount = plate(3.32, 4.47),
      shaft = g(scene, 0, -0.97),
      wheel = g(shaft),
      slider = g();
    disk(wheel, 0, 0, 0.87, gold);
    disk(wheel, 0, 0, 0.79, copper, 0.211, 0.042, 0.7);
    at(bead(wheel, glow, 0.08), 0, 0.58, 0.247);
    disk(shaft, 0, 0, 0.22, black, 0, 0.7);
    stud(shaft, 0, 0, 0.353);
    box(slider, steel, 0, 0.078, 0, 1.47, 0.156, 0.61);
    band(slider, chrome, 0.147, 0.14, 1.6);
    band(slider, orange, 0.29, 1.69, 0.105);
    band(mount, black, 0.345, 1.05, 0.23, 0.02, 0.155);
    box(mount, blue, 0, 1.17, -0.42, 0.96, 0.24, 0.46);
    const spring = g(slider);
    pipe(
      spring,
      steel,
      Array.from({ length: 81 }, (_, i) => [
        0.27 * cos((i * pi) / 8),
        i / 80,
        0.27 * sin((i * pi) / 8),
      ]),
      0.032,
    );
    return rig(
      mount,
      (dt, s, v, e) => {
        phase += dt * s * 2;
        let r = 0.35 * v;
        shaft.rotation.z = phase;
        wheel.position.y = r;
        slider.position.y = -0.1 + r * cos(phase);
        spring.position.y = 0.19;
        spring.scale.y = 0.83 - slider.position.y;
        mount.position.z = -e;
        shaft.position.z = e * 0.89;
      },
      1.08,
    );
  }
  if (id === "yoke") {
    const mount = plate(5.15, 3.66, -1),
      wheel = g(scene, 0, 0, -0.48),
      frame = g(),
      pin = g(wheel);
    disk(wheel, 0, 0, 1.33, steel);
    disk(wheel, 0, 0, 1.19, paint, 0.214, 0.045);
    bolts(axis(wheel, 0, 0, 0), 12, 1.26, 0.21, 0.045);
    box(wheel, black, 0.58, 0, 0.25, 1.27, 0.26, 0.045);
    disk(pin, 0, 0, 0.16, gold, 0.61, 0.79);
    stud(pin, 0, 0, 1);
    for (let s of [-1, 1]) {
      box(frame, orange, s * 0.28, 0, 0.22, 0.22, 3.03, 0.31);
      box(frame, orange, 0, s * 1.47, 0.22, 0.74, 0.15, 0.31);
      box(frame, chrome, 1.61 * s, 0, 0.22, 2.55, 0.24, 0.25);
      box(mount, black, 1.78 * s, 0, 0.22, 0.41, 0.68, 0.43);
      stud(mount, 1.78 * s, 0, 0.44);
    }
    return rig(
      mount,
      (dt, s, v, e) => {
        phase += dt * s * 2;
        let r = 0.4 + 0.8 * v;
        pin.position.x = r;
        wheel.rotation.z = phase;
        frame.position.x = r * cos(phase);
        frame.position.z = e;
        mount.position.z = -e;
      },
      1.07,
    );
  }
  if (id === "geneva") {
    const mount = plate(5.36, 3.44, -0.79),
      driver = g(scene, -0.95),
      wheel = g(scene, 0.95),
      d = 1.9,
      r = d / Math.SQRT2;
    mount.children[0].material = black;
    const blank = new T.Shape();
    for (let i = 0; i < 4; i++) {
      const angle = (i * pi) / 2;
      const add = (x, y, first = false) =>
        blank[first ? "moveTo" : "lineTo"](
          x * cos(angle) - y * sin(angle),
          x * sin(angle) + y * cos(angle),
        );
      add(0.42, -0.138, i === 0);
      add(0.42, 0.138);
      add(r, 0.138);
      for (let j = 0; j <= 30; j++) {
        const a = pi + ((j / 30) * pi) / 2;
        add(r + 1.195 * cos(a), r + 1.195 * sin(a));
      }
      add(0.138, r);
    }
    blank.closePath();
    mesh(
      wheel,
      new T.ExtrudeGeometry(blank, {
        depth: 0.33,
        bevelSize: 0.008,
        bevelThickness: 0.012,
        bevelSegments: 1,
      }),
      paint,
    ).position.z = -0.14;
    disk(wheel, 0, 0, 0.344, black, 0, 0.58);
    stud(wheel, 0, 0, 0.31);
    for (let j = 0; j < 4; j++) {
      const arm = g(wheel);
      arm.rotation.z = (j * pi) / 2;
      box(arm, j ? chrome : glow, 0.87, 0.204, 0.21, 0.64, 0.047, 0.03);
    }
    disk(driver, 0, 0, 1.46, gold, -0.38, 0.245);
    const lock = new T.Shape();
    lock.moveTo(0, 0);
    lock.absarc(0, 0, 1.17, 1.0, tau - 1.0, false);
    lock.closePath();
    mesh(
      driver,
      new T.ExtrudeGeometry(lock, {
        depth: 0.29,
        bevelEnabled: false,
        curveSegments: 48,
      }),
      copper,
    ).position.z = -0.16;
    disk(driver, 0, 0, 0.28, steel, 0.08, 0.48);
    stud(driver, 0, 0, 0.33);
    disk(driver, r, 0, 0.114, chrome, 0.025, 0.64);
    at(bead(driver, orange, 0.101), r, 0, 0.35);
    return rig(
      mount,
      (dt, s, v, e) => {
        phase += dt * s * v * 2.84;
        driver.rotation.z = phase;
        const a = Math.max(
          -pi / 4,
          Math.min(pi / 4, ((phase + pi) % tau) - pi),
        );
        wheel.rotation.z =
          Math.atan2(-r * sin(a), d - r * cos(a)) -
          (Math.floor((phase + pi) / tau) * pi) / 2;
        mount.position.z = -e;
        driver.position.z = -0.48 * e;
        wheel.position.z = 0.71 * e;
      },
      0.94,
    );
  }
  if (id === "joint") {
    const input = g(),
      bend = g(),
      output = g(bend),
      cross = g(),
      pin = g();
    for (const [s, w] of [
      [-1, input],
      [1, output],
    ]) {
      const shaft = horizontal(w);
      band(shaft, chrome, 0.244, s < 0 ? -3.13 : 1.09, 2.04);
      band(shaft, s < 0 ? paint : orange, 0.29, s < 0 ? -2.92 : 1.47, 1.45);
      band(shaft, steel, 0.64, s < 0 ? -1.42 : 1.08, 0.34);
      box(w, glow, 2.2 * s, 0.29, 0, 1.28, 0.032, 0.092);
      for (let i of [-1, 1]) {
        const fork = g(w);
        fork.rotation.x = s > 0 ? pi / 2 : 0;
        box(fork, steel, 0.615 * s, 0.56 * i, 0, 1.35, 0.26, 0.52, 0.12);
        band(
          fork,
          s < 0 ? paint : orange,
          0.336,
          0.56 * i - 0.166,
          0.332,
          0.025,
          0.199,
        );
      }
    }
    band(cross, gold, 0.19, -0.82, 1.64);
    band(axis(pin, 0, 0, 0), gold, 0.19, -0.82, 1.64);
    at(bead(cross, chrome, 0.32));
    return rig(
      null,
      (dt, s, v, e) => {
        phase += dt * s * 1.94;
        const a = (pi * v) / 6;
        bend.rotation.z = a;
        input.rotation.x = phase;
        cross.rotation.x = phase;
        output.rotation.x = Math.atan2(sin(phase), cos(phase) * cos(a));
        pin.rotation.copy(output.rotation);
        pin.rotation.order = "ZXY";
        pin.rotation.z = a;
        input.position.x = -0.88 * e;
        output.position.x = 0.88 * e;
      },
      0.97,
      [0.23, 0.5, 1],
    );
  }
  if (id === "brake") {
    const mount = g(),
      wheel = g(),
      pads = [];
    disk(wheel, 0, 0, 1.81, steel, 0, 0.264, 0.794);
    disk(wheel, 0, 0, 0.825, black, 0.08, 0.49);
    disk(wheel, 0, 0, 0.524, chrome, 0.26, 0.35, 0.236);
    bolts(axis(wheel, 0, 0, 0), 6, 0.655, 0.34, 0.078);
    for (let j = 0; j < 24; j++) {
      let p = g(wheel);
      p.rotation.z = (j * tau) / 24;
      for (let x of [1.22, 1.57]) disk(p, x, 0.05, 0.061, black, 0, 0.275);
    }
    box(wheel, glow, 1.3, 0, 0.151, 0.74, 0.07, 0.022);
    box(mount, red, 2.11, 0, 0, 0.45, 1.93, 1.55, 0.15);
    for (let s of [-1, 1]) {
      let p = g();
      pads.push({ s, p });
      box(p, black, 1.39, 0, 0, 0.724, 1.43, 0.212, 0.085);
      box(p, copper, 1.39, 0, s * 0.145, 0.8, 1.52, 0.101, 0.034);
      for (let y of [-0.37, 0.37]) disk(p, 1.46, y, 0.27, steel, s * 0.35, 0.3);
      box(mount, red, 1.61, 0, s * 0.786, 1.22, 1.92, 0.34, 0.16);
      for (let y of [-0.66, 0.66]) stud(mount, 1.6, y, s * 0.969);
    }
    return rig(
      mount,
      (dt, s, v, e) => {
        phase += dt * s * 1.7;
        wheel.rotation.z = -phase;
        for (const { s, p } of pads)
          p.position.z = s * (0.239 + (v === 0 ? 0.16 : 0) + e * 0.96);
        mount.position.x = 1.29 * e;
        wheel.position.x = -0.33 * e;
      },
      0.96,
      [0.65, 0.21, 1],
    );
  }
  if (id === "spring") {
    let damping;
    const mount = plate(3.63, 4.53, -0.77),
      slider = g(),
      coil = g(scene, 0, -1.86);
    for (let s of [-1, 1])
      band(at(group(mount), s * 1.11, 0), steel, 0.085, -1.96, 3.91);
    box(slider, gold, 0, 0, 0, 2.67, 0.6, 1.04, 0.112);
    for (let s of [-1, 1]) {
      const p = g(slider, s * 1.11);
      band(p, black, 0.183, -0.37, 0.74, 0.015, 0.095);
      stud(slider, s * 0.947, 0, 0.512);
    }
    box(mount, steel, 0, -1.99, 0, 2.97, 0.19, 1.23);
    band(mount, paint, 0.285, -1.87, 1.29);
    band(slider, chrome, 0.135, -1.53, 1.29);
    const helix = new T.CatmullRomCurve3(
      Array.from(
        { length: 161 },
        (_, i) =>
          new T.Vector3(
            0.707 * cos((i * pi) / 10),
            i / 160,
            0.707 * sin((i * pi) / 10),
          ),
      ),
    );
    mesh(coil, new T.TubeGeometry(helix, 220, 0.062, 8), orange);
    for (let s of [-1, 1])
      box(mount, glow, s * 1.55, 0.34, 0, 0.38, 0.046, 0.04);
    return rig(
      mount,
      (dt, s, v, e) => {
        if (damping !== v) {
          phase = 0;
          damping = v;
        }
        phase += dt * s;
        const t = (phase % 5) * 5,
          w = sqrt(1 - v * v);
        slider.position.y =
          0.34 -
          0.87 *
            Math.exp(-v * t) *
            (w < 1e-5 ? 1 + t : cos(w * t) + (v * sin(w * t)) / w);
        coil.scale.y = 1.56 + slider.position.y;
        coil.position.z = e * 1.36;
        mount.position.z = -e * 0.72;
      },
      1.1,
    );
  }
  if (id === "lever") {
    const mount = g(),
      beam = g(),
      effort = g(beam),
      load = g(beam, 1.12);
    box(mount, black, 0, -1.28, 0, 5.43, 0.24, 1.14);
    for (let s of [-1, 1])
      rod(mount, steel, -0.5 + s * 0.53, -1.18, -0.5, 0, 0.19);
    beam.position.x = -0.5;
    box(beam, gold, -0.14, 0, 0, 4.05, 0.23, 0.36);
    disk(beam, 0, 0, 0.295, paint, 0, 0.68);
    stud(beam, 0, 0, 0.36);
    for (let i = -3; i <= 2; i++)
      box(beam, black, i * 0.56, 0, 0.187, 0.041, 0.135, 0.025);
    box(load, steel, 0, 0.38, 0, 0.72, 0.52, 0.67);
    box(load, orange, 0, 0.37, 0.34, 0.44, 0.21, 0.02);
    const arrow = at(
      mesh(effort, new T.ConeGeometry(0.22, 0.36, 20), glow),
      0,
      0.314,
    );
    arrow.rotation.z = pi;
    const stem = box(effort, glow, 0, 0.89, 0, 0.14, 0.8, 0.14);
    return rig(
      mount,
      (dt, s, v, e) => {
        phase += dt * s * 1.4;
        beam.rotation.z = 0.197 * sin(phase);
        effort.position.x = -0.56 * (1 + 2 * v);
        stem.scale.y = 1.48 / (1 + 2 * v);
        stem.position.y = 0.49 + 0.4 * stem.scale.y;
        mount.position.z = -e;
        load.position.y = 0.62 * e;
        effort.position.y = 0.62 * e;
      },
      0.91,
    );
  }
  function thread(p, m, x, len, r, turns, width) {
    const path = new T.CatmullRomCurve3(
      Array.from(
        { length: 201 },
        (_, i) =>
          new T.Vector3(
            x + (len * i) / 200,
            r * cos((turns * tau * i) / 200),
            r * sin((turns * tau * i) / 200),
          ),
      ),
    );
    return mesh(p, new T.TubeGeometry(path, 280, width, 8), m);
  }
  if (id === "gas") {
    const mount = g(),
      push = g(),
      air = [];
    for (let y of [-0.82, 0.82]) {
      box(mount, paint, -0.52, y, 0, 3.45, 0.12, 1.2);
      for (let i = 0; i < 12; i++)
        box(
          mount,
          chrome,
          -2.05 + i * 0.25,
          y,
          0.61,
          0.028,
          i % 2 ? 0.06 : 0.118,
          0.03,
        );
    }
    band(horizontal(mount), steel, 0.935, -2.39, 0.33);
    band(horizontal(mount), orange, 0.32, -2.68, 0.32);
    band(horizontal(mount), paint, 1.06, 1.1, 0.15, 0.024, 0.77);
    let p = horizontal(push);
    band(p, chrome, 0.19, 0.16, 1.54);
    band(p, gold, 0.72, 1.68, 0.16);
    band(p, black, 0.76, 0, 0.32);
    band(p, orange, 0.778, 0.1, 0.114);
    for (let i = 0; i < 45; i++)
      air.push(bead(scene, i % 4 ? glow : gold, 0.056));
    return rig(
      mount,
      (dt, s, v, e) => {
        phase += dt * s;
        const length = 3 - 1.5 * v;
        push.position.x = -2.06 + length + 0.81 * e;
        mount.position.z = -e;
        air.forEach((b, i) => {
          let f = (a, seed = 0.618) =>
            2 * Math.abs(((i * seed + a * phase) % 1) - 0.5);
          at(
            b,
            -2 + (length - 0.12) * f(0.42 + (i % 5) * 0.045),
            1.32 * f(0.37 + (i % 7) * 0.057, 0.413) - 0.66,
            0.76 * f(0.31 + (i % 3) * 0.08, 0.271) - 0.38,
          );
        });
      },
      0.92,
      [0.13, 0.29, 1],
    );
  }
  if (id === "solenoid") {
    let travel;
    const mount = g(),
      coil = g(),
      pin = g(),
      spring = g(),
      flow = [];
    box(mount, paint, 0, -1.19, 0, 4.8, 0.29, 1.92);
    for (let x of [-1.95, 0.17, 1.97]) {
      band(horizontal(mount), steel, 0.94, x - 0.09, 0.18, 0.03, 0.45);
      box(mount, steel, x, -0.89, 0, 0.18, 0.38, 1.05);
    }
    thread(coil, copper, -1.85, 1.93, 0.71, 11, 0.084);
    for (let i = 0; i < 26; i++) flow.push(bead(coil, glow, 0.097));
    band(horizontal(pin), chrome, 0.405, -1.7, 3.72);
    band(horizontal(pin), gold, 0.52, 1.52, 0.19);
    thread(spring, steel, 0, 1, 0.514, 6, 0.04);
    spring.position.x = 0.26;
    for (let x of [-1.84, 0.08]) {
      pipe(
        coil,
        copper,
        [
          [x, 0.71, 0],
          [x, 0.91, 0.29],
          [x, 0.85, 0.93],
          [x, -0.94, 1],
        ],
        0.044,
      );
      disk(mount, x, -1, 0.121, black, 1, 0.162);
    }
    return rig(
      mount,
      (dt, s, v, e) => {
        const current = 2 * v - 1;
        phase += dt * s * current * 0.27;
        const stop = 0.89 * (1 - Math.min(1, Math.abs(current) * 2));
        travel =
          !s || travel === undefined
            ? stop
            : stop + (travel - stop) * Math.exp(-dt * s * 10);
        pin.position.x = travel + e;
        spring.scale.x = 1.26 + travel + e;
        mount.position.z = -e;
        flow.forEach((b, i) => {
          let a = (phase + i / 26) % 1;
          if (a < 0) a++;
          b.visible = Math.abs(current) > 0.001;
          at(
            b,
            -1.85 + 1.93 * a,
            0.75 * cos(tau * 11 * a),
            0.75 * sin(tau * 11 * a),
          );
        });
      },
      1,
    );
  }
  if (id === "wind") {
    const mount = g(),
      hub = g(scene, 0, 0.39, 0.5),
      wind = [];
    box(mount, paint, 0, 0.39, -0.34, 0.79, 0.76, 1.48, 0.19);
    mesh(
      mount,
      new T.CylinderGeometry(0.18, 0.29, 2.95, 24),
      steel,
    ).position.set(0, -1.14, -0.18);
    band(mount, black, 0.58, -2.66, 0.21);
    for (let i = 0; i < 3; i++) {
      let root = g(hub);
      root.rotation.z = (tau * i) / 3;
      band(root, chrome, 0.128, 0.23, 0.31);
      const blade = new T.Shape();
      blade.moveTo(-0.096, 0.45);
      blade.bezierCurveTo(-0.36, 0.82, 0.006, 1.89, 0.17, 2.27);
      blade.lineTo(0.244, 2.27);
      blade.lineTo(0.132, 0.45);
      mesh(
        root,
        new T.ExtrudeGeometry(blade, {
          depth: 0.063,
          bevelThickness: 0.02,
          bevelSize: 0.016,
        }),
        steel,
      );
      box(root, orange, 0.171, 2.11, 0.03, 0.113, 0.159, 0.125).rotation.z =
        -0.21;
    }
    disk(hub, 0, 0, 0.388, paint, 0, 0.39);
    at(bead(hub, gold, 0.294), 0, 0, 0.164);
    for (let i = 0; i < 26; i++)
      wind.push(box(scene, glow, 0, 0, 0, 0.027, 0.027, 0.44));
    return rig(
      mount,
      (dt, s, v, e) => {
        phase += dt * s * v;
        hub.rotation.z = -phase * 2.24;
        hub.position.z = 0.5 + e;
        wind.forEach((b, i) => {
          b.visible = v > 0;
          at(
            b,
            5.6 * ((i * 0.618) % 1) - 2.8,
            4 * ((i * 0.374) % 1) - 1.8,
            4 * ((phase * 0.92 + i * 0.39) % 1) - 2,
          );
        });
      },
      1.01,
      [0.58, 0.18, 1],
    );
  }
  if (id === "gripper") {
    const mount = g(),
      shaft = g(scene, 0, -0.43),
      jaws = [];
    box(mount, paint, 0, -0.45, -0.61, 4.32, 1.55, 0.24);
    band(horizontal(shaft), chrome, 0.149, -2.22, 4.44);
    for (let s of [-1, 1]) {
      thread(shaft, gold, 0, 1.66 * s, 0.184, 14, 0.039);
      box(mount, black, s * 1.91, -0.45, 0, 0.39, 1.54, 0.9);
      for (let y of [-0.95, 0.079]) {
        band(horizontal(mount), chrome, 0.09, -1.84, 3.68);
        stud(mount, s * 1.91, y, 0.46);
      }
      const j = g();
      jaws.push({ j, s });
      box(j, steel, 0, 0.38, 0, 0.41, 2.38, 0.73);
      box(j, orange, -s * 0.238, 1.2, 0, 0.112, 0.72, 0.75);
      for (let i = 0; i < 5; i++)
        box(j, black, -s * 0.298, 0.953 + i * 0.124, 0, 0.02, 0.035, 0.71);
      box(j, paint, 0, -0.429, 0, 0.603, 0.68, 0.848);
      stud(j, 0, -0.429, 0.43);
    }
    band(horizontal(shaft), paint, 0.55, -2.86, 0.77);
    box(shaft, glow, -2.46, 0, 0.554, 0.63, 0.07, 0.03);
    return rig(
      mount,
      (dt, s, v, e) => {
        shaft.rotation.x = tau * 10 * v;
        mount.position.z = -e;
        for (const { j, s } of jaws) {
          j.position.x = s * (0.31 + (1.66 / 14) * 10 * (1 - v));
          j.position.y = e;
        }
      },
      0.92,
    );
  }
  if (id === "lens") {
    const mount = g(),
      lens = g(),
      obj = g(),
      img = g();
    box(mount, black, 0, -1.67, 0, 6.56, 0.24, 0.67);
    for (let i = -3; i <= 3; i++)
      box(mount, steel, i, -1.52, 0, 0.023, 0.071, 0.59);
    box(mount, steel, 0, 0, 0, 6.58, 0.024, 0.024);
    for (let x of [-1, 1]) at(bead(mount, orange, 0.085), x);
    // Cut the front half away to expose the principal rays in their true plane.
    const glassMaterial = mat(0x2cbbef, 0.19, 0.23);
    glassMaterial.side = T.DoubleSide;
    glassMaterial.transparent = true;
    glassMaterial.opacity = 0.58;
    const glass = mesh(
      lens,
      new T.SphereGeometry(1, 40, 28, pi, pi),
      glassMaterial,
    );
    const rim = mesh(lens, new T.TorusGeometry(1.43, 0.046, 10, 80), chrome);
    rim.rotation.y = pi / 2;
    for (let s of [-1, 1]) {
      stud(mount, s * 3.1, -1.67, 0.334);
      for (let i = 1; i < 30; i++)
        if (i % 10)
          box(
            mount,
            chrome,
            (s * i) / 10,
            -1.59,
            0.34,
            0.012,
            i % 5 ? 0.04 : 0.081,
            0.024,
          );
    }
    glass.scale.set(0.215, 1.42, 1.42);
    for (let r of [-1, 1]) box(lens, steel, 0, r * 1.405, 0, 0.31, 0.28, 0.45);
    for (let [p, m] of [
      [obj, orange],
      [img, gold],
    ]) {
      box(p, m, 0, 0.294, 0, 0.096, 0.58, 0.099);
      at(mesh(p, new T.ConeGeometry(0.15, 0.25, 20), m), 0, 0.574);
    }
    const rays = [gold, glow, orange].map((m) => [
      box(scene, m, 0, 0, 0, 1, 0.034, 0.034),
      box(scene, m, 0, 0, 0, 1, 0.034, 0.034),
    ]);
    function ray(b, x, y, X, Y) {
      at(b, (x + X) / 2, (y + Y) / 2, 0.032);
      b.scale.x = Math.hypot(X - x, Y - y);
      b.rotation.z = Math.atan2(Y - y, X - x);
    }
    return rig(
      mount,
      (dt, s, v, e) => {
        const u = 3 / (1 + v),
          d = 3 / (2 - v),
          y = (-0.7 * d) / u;
        obj.position.x = -u;
        img.position.x = d;
        img.rotation.z = pi;
        img.scale.setScalar(d / u);
        lens.position.z = -e;
        rays.forEach(([a, b], i) => {
          let h = [0.7, 0, y][i];
          ray(a, -u, 0.7, 0, h);
          ray(b, 0, h, d, y);
        });
      },
      0.98,
      [0.08, 0.14, 1],
    );
  }
}
