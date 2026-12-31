import { launchModel } from "./launch.js";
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
    return a;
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
  const added = launchModel(id, {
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
  });
  if (added) return added;
  if (id === "suspension") {
    const deck = group(scene),
      cables = [],
      towers = [],
      cars = [],
      water = group(scene);
    box(water, paint, 0, -1.56, 0, 7.56, 0.17, 2.04, 0.075);
    box(deck, black, 0, -0.513, 0, 7.52, 0.185, 1.18);
    for (let i = -12; i <= 12; i++)
      box(deck, chrome, 0.292 * i, -0.41, 0, 0.14, 0.025, 0.033, 0.004);
    for (const s of [-1, 1]) {
      const tower = at(group(scene), 2.12 * s, 0, 0);
      towers.push(tower);
      box(tower, steel, 0, -1.34, 0, 0.55, 0.44, 1.94);
      box(tower, black, 0, -1.12, 0, 0.43, 0.095, 1.77);
      for (let z of [-0.7, 0.7]) {
        box(tower, blue, 0, -0.81, z, 0.238, 0.62, 0.24);
        box(tower, steel, 0, -0.58, z, 0.302, 0.15, 0.31);
        box(deck, steel, 0, -0.61, z * 0.81, 7.48, 0.089, 0.096);
        box(deck, orange, 0, -0.38, z * 0.81, 7.48, 0.048, 0.042);
        box(deck, steel, 3.56 * s, -0.41, z, 0.28, 0.29, 0.28);
      }
      const top = group(tower);
      tower.userData.top = top;
      for (let z of [-0.7, 0.7]) {
        box(top, blue, 0, 0.5, z, 0.212, 1, 0.207);
        box(top, chrome, 0, 1, z, 0.239, 0.074, 0.235);
      }
      for (let y of [0.14, 0.76]) box(top, blue, 0, y, 0, 0.151, 0.094, 1.45);
      for (let j = 0; j < 4; j++) {
        const car = at(group(scene), 0, -0.318, s * 0.247);
        box(car, j % 2 ? gold : red, 0, 0, 0, 0.373, 0.117, 0.205, 0.037);
        box(car, steel, 0, 0.077, 0, 0.222, 0.091, 0.188, 0.032);
        for (let k of [-1, 1])
          band(
            axis(car, 0.108 * k, -0.044, 0),
            black,
            0.055,
            -0.113,
            0.226,
            0.006,
          );
        cars.push({ s, j, car });
      }
    }
    for (let s of [-1, 1]) {
      const g = at(group(scene), 0, 0, s * 0.7),
        spans = [],
        hangers = [];
      for (let j = 0; j < 26; j++)
        spans.push(
          mesh(g, new T.CylinderGeometry(0.046, 0.046, 1, 10), orange),
        );
      for (let j = 1; j < 24; j += 2)
        hangers.push(box(g, chrome, 0, 0, 0, 0.034, 1, 0.034, 0.009));
      cables.push({ s, g, spans, hangers });
    }
    return {
      scale: [1.06, 1.01, 1.19],
      focus(i) {
        water.visible = i !== 1;
        return [
          [0.36, 0.24, 1],
          [0, 0.01, 1],
          [0.54, 0.35, 1],
        ][i];
      },
      update(dt, speed, v, e, view, extra = 0) {
        const sag = 0.424 * (1 + 2 * v),
          low = -0.4 + 0.34 + 0.424 * extra,
          height = low + sag;
        for (const tower of towers) {
          tower.userData.top.position.y = -0.5;
          tower.userData.top.scale.y = height + 0.5;
        }
        for (const { s, g, spans, hangers } of cables) {
          g.position.z = s * (0.7 + e * 0.76);
          function point(i) {
            return i < 0
              ? [-3.56, -0.31]
              : i > 24
                ? [3.56, -0.31]
                : [((i - 12) * 2.12) / 12, low + sag * ((i - 12) / 12) ** 2];
          }
          spans.forEach((seg, j) => {
            const [x, y] = point(j - 1),
              [X, Y] = point(j);
            at(seg, (x + X) / 2, (y + Y) / 2);
            seg.rotation.z = Math.atan2(Y - y, X - x) - pi / 2;
            seg.scale.y = Math.hypot(X - x, Y - y) + 0.024;
          });
          hangers.forEach((h, j) => {
            const [x, y] = point(j * 2 + 1);
            at(h, x, (y - 0.5) / 2);
            h.scale.y = y + 0.5;
          });
        }
        phase += dt * speed * 0.85;
        for (const { s, j, car } of cars) {
          car.position.x = s * (((phase + 1.9 * j) % 7.6) - 3.8);
          car.visible = Math.abs(car.position.x) < 3.62;
          car.position.y = -0.318 - e * 0.39;
        }
        deck.position.y = -e * 0.39;
        water.position.y = -e * 0.3;
      },
    };
  }
  if (id === "fridge") {
    const rack = group(scene),
      unit = at(group(scene), 0, 1.18),
      valve = at(group(scene), 0, -1.32),
      runs = [],
      fans = [];
    box(rack, black, 0, 0, -0.64, 6.1, 3.96, 0.22, 0.13);
    for (let x of [-2.82, 2.82])
      for (let y of [-1.75, 1.75]) stud(rack, x, y, -0.52);
    band(unit, black, 0.49, -0.58, 1.13, 0.1);
    band(unit, steel, 0.504, -0.33, 0.07);
    band(unit, chrome, 0.488, 0.49, 0.12, 0.045);
    band(unit, paint, 0.32, 0.6, 0.14);
    box(unit, blue, 0, -0.008, 0.485, 0.55, 0.31, 0.051);
    for (let x of [-0.16, 0, 0.16])
      box(unit, chrome, x, 0, 0.52, 0.036, 0.18, 0.03);
    band(horizontal(valve), gold, 0.25, -0.41, 0.82);
    band(valve, chrome, 0.16, 0, 0.44);
    band(valve, red, 0.28, 0.38, 0.105);
    for (let s of [-1, 1]) {
      const x = s * 1.93,
        m = s > 0 ? red : blue;
      box(rack, m, x, 0, -0.43, 1.76, 2.67, 0.125, 0.12);
      for (let i = -5; i <= 5; i++)
        box(rack, steel, x + 0.135 * i, 0, -0.335, 0.043, 2.49, 0.075, 0.012);
      const fan = at(group(scene), x, 0, -0.19);
      fans.push(fan);
      for (let j = 0; j < 6; j++) {
        const blade = group(fan);
        blade.rotation.z = (tau * j) / 6;
        box(blade, m, 0.34, 0, 0, 0.65, 0.235, 0.048, 0.023).rotation.z = 0.2;
      }
      band(axis(fan, 0, 0, 0), chrome, 0.21, -0.13, 0.24);
      let points = [
        [s * 0.38, 1.37, 0],
        [s * 0.82, 1.37, 0.23],
        [x - 0.45 * s, 1.15, 0.28],
      ];
      for (let j = 0; j < 6; j++) {
        const dir = j % 2 ? -1 : 1,
          y = 1.15 - 0.46 * j;
        points.push([x + 0.57 * s * dir, y, 0.28]);
        if (j < 5)
          points.push(
            [x + 0.775 * s * dir, y - 0.23, 0.28],
            [x + 0.57 * s * dir, y - 0.46, 0.28],
          );
      }
      points.push([s * 0.83, -1.32, 0.19], [s * 0.4, -1.32, 0]);
      if (s < 0) points.reverse();
      const path = new T.CatmullRomCurve3(
        points.map((p) => new T.Vector3(...p)),
      );
      mesh(
        scene,
        new T.TubeGeometry(path, 180, 0.088, 10),
        s > 0 ? copper : paint,
      );
      for (let i = 0; i < 28; i++)
        runs.push({ s, path, i, d: bead(scene, s > 0 ? gold : glow, 0.099) });
      for (let j = 0; j < 3; j++) {
        const arrow = at(group(scene), x, 1 - j, 0.54);
        box(arrow, m, 0, 0, 0, 0.44, 0.075, 0.06);
        at(
          mesh(arrow, new T.ConeGeometry(0.127, 0.24, 16), m),
          0.28,
          0,
          0,
        ).rotation.z = -pi / 2;
      }
    }
    const pointer = at(
      mesh(scene, new T.ConeGeometry(0.159, 0.29, 24), glow),
      0,
      0,
      0.72,
    );
    pointer.rotation.z = pi;
    return {
      scale: [0.97, 0.96, 1.12],
      focus(i) {
        rack.visible = i !== 1;
        return [
          [0.27, 0.2, 1],
          [0, 0, 1],
          [0.56, 0.28, 1],
        ][i];
      },
      update(dt, speed, v, e) {
        phase += dt * speed;
        const stage = Math.min(3, Math.floor(v * 4));
        rack.position.z = -e;
        unit.position.z = valve.position.z = e * 0.87;
        at(
          pointer,
          [0, 1.9, 0, -1.9][stage],
          [2.1, 1.62, -0.52, 1.62][stage],
          0.72 + 0.87 * e,
        );
        fans.forEach((f) => (f.rotation.z = phase * 4));
        for (const { s, path, i, d } of runs) {
          const q = (i / 28 + phase * 0.14) % 1;
          path.getPointAt(q, d.position);
          d.scale.setScalar(s > 0 ? 1.29 - 0.46 * q : 0.87 + 0.44 * q);
        }
      },
    };
  }
  if (id === "generator") {
    const mount = group(scene),
      rotor = at(group(scene), -0.85, 0.51),
      pickup = horizontal(scene, 1.57, 0.51),
      scope = group(scene);
    box(mount, paint, 0, 0.35, -0.92, 5.22, 2.98, 0.25, 0.13);
    for (let x of [-2.38, 2.38])
      for (let y of [-0.91, 1.6]) stud(mount, x, y, -0.8);
    const hub = axis(rotor, 0, 0, 0);
    band(hub, steel, 0.235, -1.1, 1.69);
    band(hub, black, 0.367, 0.3, 0.18);
    bolts(hub, 6, 0.269, 0.49, 0.045);
    band(axis(mount, -0.85, 0.51, -0.8), black, 1.46, 0, 0.21, 0.02, 1.29);
    for (let s of [-1, 1]) {
      box(rotor, s > 0 ? red : blue, s * 0.64, 0, 0, 1.26, 0.66, 0.63, 0.09);
      box(rotor, steel, s * 1.238, 0, 0, 0.063, 0.58, 0.54, 0.015);
      const l = at(group(rotor), s * 0.834, 0, 0.33);
      if (s > 0) {
        for (let x of [-0.147, 0.147])
          box(l, chrome, x, 0, 0, 0.068, 0.438, 0.042);
        box(l, chrome, 0, 0, 0, 0.065, 0.495, 0.04).rotation.z = 0.61;
      } else {
        for (let y of [-0.18, 0, 0.18])
          box(l, chrome, 0, y, 0, 0.32, 0.063, 0.04);
        for (let b of [-1, 1])
          box(l, chrome, -b * 0.124, b * 0.09, 0, 0.067, 0.192, 0.04);
      }
    }
    band(pickup, steel, 0.395, -0.98, 1.93);
    for (let y of [-0.82, 0.72])
      band(pickup, black, 0.75, y, 0.103, 0.02, 0.399);
    for (let j = 0; j < 13; j++)
      band(pickup, copper, 0.648, -0.708 + j * 0.109, 0.101, 0.032, 0.405);
    for (let s of [-1, 1]) {
      pipe(
        pickup,
        black,
        [
          [0.515, s * 0.65, 0],
          [0.958, s * 0.65, 0],
          [1.11, s * 0.5, 0.28],
        ],
        0.044,
      );
      at(bead(pickup, s > 0 ? red : steel, 0.11), 1.11, s * 0.5, 0.28);
    }
    box(scope, black, 0, -1.56, 0.04, 5.22, 1.04, 0.16, 0.07);
    for (let i = -4; i <= 4; i++)
      box(scope, steel, i * 0.572, -1.56, 0.132, 0.009, 0.83, 0.008);
    box(scope, steel, 0, -1.56, 0.13, 4.9, 0.019, 0.011);
    const trace = Array.from({ length: 81 }, (_, j) =>
      bead(scope, j === 80 ? gold : glow, j === 80 ? 0.095 : 0.034),
    );
    const history = new Array(81).fill(0);
    let tick = 0;
    return {
      scale: [1.02, 0.99, 1.18],
      get angle() {
        return phase;
      },
      focus(i) {
        mount.visible = i !== 1;
        return [
          [0.24, 0.23, 1],
          [0, 0, 1],
          [0.68, 0.39, 1],
        ][i];
      },
      update(dt, speed, v, e) {
        const time = dt * speed;
        phase += time * v * 4;
        rotor.rotation.z = phase;
        mount.position.z = -1.2 * e;
        pickup.position.x = 1.57 + 0.75 * e;
        rotor.position.z = 0.65 * e;
        tick += time;
        while (tick >= 0.04) {
          tick -= 0.04;
          history.shift();
          history.push(v * Math.sin(phase - tick * v * 4));
        }
        trace.forEach((d, i) =>
          at(
            d,
            (i - 40) * 0.058,
            -1.56 + 0.38 * (i === 80 ? v * Math.sin(phase) : history[i]),
            0.17,
          ),
        );
      },
    };
  }
  if (id === "planet") {
    const sun = group(scene),
      ring = group(scene),
      carrier = group(scene),
      cage = group(carrier),
      planets = [];
    const r = 0.61;
    spur(sun, 12, r, gold, false);
    box(sun, black, 0.412, 0, 0.295, 0.155, 0.123, 0.03);
    at(bead(sun, glow, 0.057), 0.416, 0, 0.315);
    // The internal tooth profile is the inverse of the common module spur.
    const blank = new T.Shape(),
      inner = new T.Path();
    blank.absarc(0, 0, 2.16, 0, tau, false);
    for (let j = 0; j < 36; j++) {
      for (const [u, d] of [
        [-0.5, 1.17],
        [-0.36, 1.17],
        [-0.245, 0],
        [-0.13, -0.85],
        [0.13, -0.85],
        [0.245, 0],
        [0.36, 1.17],
      ]) {
        const a = (tau * (j + u)) / 36,
          R = 3 * r + (d * r) / 6;
        inner[j === 0 && u === -0.5 ? "moveTo" : "lineTo"](
          R * Math.cos(a),
          R * Math.sin(a),
        );
      }
    }
    inner.closePath();
    blank.holes.push(inner);
    mesh(
      ring,
      new T.ExtrudeGeometry(blank, {
        depth: 0.55,
        bevelSegments: 1,
        bevelThickness: 0.009,
        bevelSize: 0.006,
        curveSegments: 48,
      }),
      paint,
    ).position.z = -0.275;
    const rim = axis(ring, 0, 0, 0);
    band(rim, steel, 2.2, -0.3, 0.61, 0.018, 2.135);
    bolts(rim, 12, 2.048, 0.288, 0.056);
    box(ring, glow, 2.04, 0.197, 0.31, 0.22, 0.081, 0.05);
    band(axis(cage, 0, 0, 0), steel, 0.46, -1.15, 0.49);
    for (let j = 0; j < 3; j++) {
      const a = (tau * j) / 3,
        arm = group(cage);
      arm.rotation.z = a;
      box(arm, orange, 0.64, 0, -0.685, 1.65, 0.39, 0.18, 0.075);
      const x = 2 * r * Math.cos(a),
        y = 2 * r * Math.sin(a);
      const g = at(group(carrier), x, y);
      planets.push(g);
      spur(g, 12, r, steel, false);
      at(bead(g, black, 0.084), 0.416, 0, 0.284);
      at(bead(g, glow, 0.053), 0.416, 0, 0.345);
      const cap = axis(cage, x, y, 0);
      band(cap, orange, 0.178, -0.76, 1.39);
      band(cap, chrome, 0.106, 0.63, 0.046);
      if (!j) band(cap, orange, 0.23, 0.589, 0.041);
    }
    let c = 0;
    return {
      scale: [0.96, 0.94, 1.17],
      focus(i) {
        cage.visible = i !== 1;
        return [
          [0.29, 0.28, 1],
          [0, 0, 1],
          [0.56, 0.35, 1],
        ][i];
      },
      update(dt, speed, v, e) {
        // 12*(sun-carrier)+36*(ring-carrier)=0. Integrate to preserve mesh at shifts.
        const d = dt * speed * 2.4;
        phase += v < 0.33 || v >= 0.67 ? d : 0;
        c += v < 0.33 ? d / 4 : v < 0.67 ? d * 0.75 : 0;
        sun.rotation.z = phase;
        carrier.rotation.z = c;
        ring.rotation.z = (4 * c - phase) / 3;
        for (const p of planets) p.rotation.z = pi / 12 + c - phase;
        ring.position.z = -e * 0.99;
        sun.position.z = e * 1.18;
        cage.position.z = -e * 1.22;
      },
    };
  }
  if (id === "jet") {
    const shell = horizontal(scene),
      rotor = group(horizontal(scene)),
      front = group(rotor),
      back = group(rotor),
      burner = group(scene),
      flow = [];
    function duct(x, x2, r, r2, m) {
      const pts = [
        [r, x],
        [r2, x2],
        [r2 + 0.09, x2],
        [r + 0.09, x],
        [r, x],
      ].map((p) => new T.Vector2(...p));
      mesh(shell, new T.LatheGeometry(pts, 48, pi / 2, pi), m);
    }
    duct(-3, -1, 1.18, 0.88, paint);
    duct(-1, 1, 0.88, 0.98, steel);
    duct(1, 2, 0.98, 1.04, copper);
    duct(2, 3, 1.04, 0.68, black);
    for (let [x, r] of [
      [-3, 1.18],
      [-1, 0.88],
      [1, 0.98],
      [2, 1.04],
      [2.96, 0.7],
    ])
      band(shell, chrome, r + 0.13, x, 0.07, 0.016, r);
    band(rotor, chrome, 0.16, -2.97, 5.71);
    box(rotor, gold, 0, 0, 0.16, 0.065, 5.42, 0.03);
    for (let i = 0; i < 4; i++) {
      const x = -2.68 + i * 0.465,
        g = at(group(front), 0, x),
        r = 1.12 - 0.068 * i;
      impeller(g, r, 12, blue, 0.65);
      band(g, steel, 0.29 + i * 0.046, -0.23, 0.46);
      const stator = at(group(shell), 0, x + 0.228);
      for (let j = 0; j < 6; j++) {
        const vane = group(stator);
        vane.rotation.y = pi / 2 + (pi * (j + 0.5)) / 6;
        box(vane, chrome, 0, 0, r * 0.7, 0.05, 0.094, r * 0.6).rotation.z =
          -0.5;
      }
    }
    for (let i = 0; i < 2; i++)
      impeller(at(group(back), 0, 1.25 + 0.49 * i), 0.94, 12, copper, -0.64);
    const nose = mesh(front, new T.ConeGeometry(0.33, 0.59, 40), chrome);
    nose.rotation.x = pi;
    nose.position.y = -3.13;
    at(mesh(back, new T.ConeGeometry(0.39, 0.83, 40), steel), 0, 2.39);
    for (let s of [-1, 1]) {
      const chamber = horizontal(burner, 0, s * 0.57, 0);
      band(chamber, black, 0.29, -0.97, 0.24, 0.018, 0.11);
      band(chamber, gold, 0.19, -0.74, 0.14);
      for (let j = 0; j < 4; j++)
        band(chamber, chrome, 0.32, -0.54 + 0.41 * j, 0.058, 0.01, 0.29);
      const flame = at(
        mesh(chamber, new T.ConeGeometry(0.24, 1.27, 28), orange),
        0,
        0,
      );
      const center = at(
        mesh(chamber, new T.ConeGeometry(0.175, 1.31, 24), gold),
        0,
        0,
        0.09,
      );
      for (let j = 0; j < 19; j++)
        flow.push({
          s,
          j,
          flame,
          center,
          d: bead(scene, j < 10 ? glow : orange, 0.056),
        });
    }
    return {
      scale: [0.92, 0.86, 1.2],
      focus(i) {
        shell.visible = i !== 1;
        return [
          [-0.47, 0.34, 1],
          [0, 0.05, 1],
          [-0.54, 0.3, 1],
        ][i];
      },
      update(dt, speed, v, e) {
        phase += dt * speed * v * 4.3;
        rotor.rotation.y = phase;
        front.position.y = -e * 0.77;
        back.position.y = e * 0.74;
        shell.position.z = -1.4 * e;
        burner.position.y = e * 0.9;
        for (const { s, j, flame, center, d } of flow) {
          if (!j)
            for (const f of [flame, center]) {
              f.visible = v > 0;
              f.scale.y =
                (0.38 + 0.62 * v) * (0.96 + 0.07 * Math.sin(phase * 5 + s));
              f.position.y = -0.61 + 0.63 * f.scale.y;
            }
          const cold = j < 10,
            q = (phase * 0.31 + (cold ? j / 10 : (j - 10) / 9)) % 1;
          d.visible = v > 0 && e < 0.06;
          at(
            d,
            cold ? -3.65 + q * 3.22 : -0.42 + 4.2 * q,
            s * (cold ? 0.78 - 0.18 * q : 0.54 - 0.23 * q * q),
            cold ? 0.53 : 0.45,
          );
        }
      },
    };
  }
  // Axial machines use local Y along the main shaft.
  function horizontal(parent, x = 0, y = 0, z = 0) {
    const g = at(group(parent), x, y, z);
    g.rotation.z = -pi / 2;
    return g;
  }
  function impeller(parent, r, count, m, twist = 0.5) {
    band(parent, black, 0.29 * r, -0.22, 0.44);
    band(parent, chrome, 0.24 * r, -0.245, 0.49);
    for (let j = 0; j < count; j++) {
      const b = group(parent);
      b.rotation.y = (tau * j) / count;
      const blade = box(
        b,
        j === 0 ? gold : m,
        0,
        0,
        r * 0.61,
        0.088,
        0.44,
        r * 0.77,
        0.03,
      );
      blade.rotation.z = twist;
    }
  }
  if (id === "turbo") {
    const casing = group(scene),
      shaft = group(horizontal(scene)),
      wheels = [],
      streams = [],
      bypass = group(scene);
    band(shaft, chrome, 0.145, -1.91, 3.82);
    band(shaft, black, 0.236, -0.65, 1.3);
    box(shaft, gold, 0, 0, 0.236, 0.07, 1.29, 0.025, 0.01);
    for (const s of [-1, 1]) {
      const g = at(group(shaft), 0, s * 1.32),
        m = s < 0 ? red : blue;
      wheels.push(g);
      impeller(g, 1.07, 13, m, s * 0.62);
      const shell = horizontal(casing, 1.32 * s);
      // Translucent scroll around each impeller with an open inspection face.
      const skin = mat(s < 0 ? 0xff562a : 0x198efb, 0.27);
      skin.transparent = true;
      skin.opacity = 0.24;
      skin.depthWrite = false;
      mesh(shell, new T.TorusGeometry(1.12, 0.235, 12, 64), skin).rotation.x =
        pi / 2;
      for (let y of [-0.32, 0.27])
        band(shell, steel, 1.23, y, 0.05, 0.013, 1.115);
      const pipeEnd = at(group(casing), s * 1.32, 0, 0.99);
      band(pipeEnd, m, 0.31, 0.45, 1.09, 0.01, 0.225);
      band(pipeEnd, steel, 0.389, 1.48, 0.11, 0.015, 0.214);
      bolts(pipeEnd, 6, 0.319, 1.59, 0.04);
      band(shell, black, 0.32, -0.54, 1.08, 0.015, 0.27);
      for (let j = 0; j < 16; j++)
        streams.push({ s, j, d: bead(scene, s < 0 ? orange : glow, 0.072) });
    }
    pipe(
      bypass,
      copper,
      [
        [-1.32, 1.28, 0.99],
        [-2.18, 1.28, 0.99],
        [-2.54, 0.77, 0.65],
        [-2.62, 0, 0.25],
      ],
      0.098,
    );
    const valve = box(bypass, gold, -2.17, 1.28, 1, 0.55, 0.105, 0.25);
    const extra = Array.from({ length: 6 }, () => bead(bypass, red, 0.115));
    let exhaust = 0;
    return {
      scale: [0.94, 0.91, 1.14],
      focus(i) {
        casing.visible = i !== 1;
        return [
          [0.62, 0.34, 1],
          [-0.49, 0.2, 1],
          [0.46, 0.44, 1],
        ][i];
      },
      update(dt, speed, v, e, view, gate = 0) {
        exhaust += dt * speed * v;
        phase += dt * speed * v * (1 - gate);
        shaft.rotation.y = phase * 5;
        wheels.forEach(
          (w, i) => (w.position.y = (i ? 1 : -1) * (1.32 + 0.96 * e)),
        );
        casing.position.z = -1.4 * e;
        bypass.visible = e < 0.12;
        valve.rotation.z = (gate * pi) / 2;
        extra.forEach((d, j) => {
          d.visible = gate > 0 && v > 0;
          const t = (j / 6 + exhaust * gate) % 1;
          at(
            d,
            -1.32 - 1.3 * Math.sin((t * pi) / 2),
            1.28 * Math.cos((t * pi) / 2),
            1 - 0.68 * t,
          );
        });
        for (const { s, j, d } of streams) {
          d.visible = v > 0 && gate < 1 && e < 0.12;
          const t = (j / 16 + phase * 0.55) % 1,
            q = s < 0 ? t : 1 - t;
          if (q < 0.46) at(d, s * 1.32, 2 - 3.9 * q, 1.04);
          else {
            const a = (q - 0.46) / 0.54;
            at(
              d,
              s * (1.32 + 1.84 * a),
              0.21,
              1.04 - 0.84 * Math.min(1, a * 3),
            );
          }
        }
      },
    };
  }
  if (id === "bridge") {
    const deck = group(scene),
      truck = group(scene),
      piers = group(scene),
      tires = [],
      reactions = [];
    box(deck, black, 0, 0.14, 0, 6.2, 0.18, 1.43);
    for (let z of [-0.7, 0.7]) {
      box(deck, steel, 0, 0.23, z, 6.2, 0.12, 0.07);
      box(deck, paint, 0, 0, z, 6.2, 0.16, 0.12);
      box(deck, paint, 0, -0.6, z, 5.08, 0.12, 0.12);
      for (let i = 0; i < 8; i++) {
        const x = -2.1 + 0.6 * i;
        box(deck, blue, x, -0.3, z, 0.84, 0.082, 0.09, 0.01).rotation.z =
          ((i % 2 ? 1 : -1) * pi) / 4;
        stud(deck, x - 0.3, i % 2 ? 0 : -0.6, z + 0.045).scale.setScalar(0.44);
      }
      box(deck, gold, 0, 0.238, z * 0.78, 6.15, 0.012, 0.038, 0.002);
    }
    for (let s of [-1, 1]) {
      const g = at(group(piers), s * 2.4);
      box(g, steel, 0, -1.22, 0, 0.43, 0.85, 1.14);
      box(g, black, 0, -0.78, 0, 0.64, 0.17, 1.64);
      box(g, chrome, 0, -1.63, 0, 0.76, 0.21, 1.6);
      for (let z of [-0.7, 0.7]) box(g, gold, 0, -0.68, z, 0.41, 0.06, 0.19);
      const a = at(group(scene), s * 2.4, -0.13, 1);
      at(mesh(a, new T.ConeGeometry(0.18, 0.32, 24), glow), 0, -0.16);
      box(a, glow, 0, -0.89, 0, 0.104, 1.16, 0.104, 0.008);
      reactions.push(a);
    }
    box(truck, black, 0, 0.53, 0, 1.58, 0.18, 0.73);
    box(truck, orange, -0.25, 0.92, 0, 1.07, 0.63, 0.83);
    for (let j = 0; j < 6; j++)
      box(truck, gold, -0.68 + 0.17 * j, 0.91, 0, 0.045, 0.51, 0.846);
    box(truck, red, 0.55, 0.83, 0, 0.49, 0.66, 0.8, 0.08);
    box(truck, black, 0.59, 0.975, 0, 0.43, 0.25, 0.812);
    box(truck, chrome, 0.81, 0.57, 0, 0.075, 0.135, 0.83);
    for (let s of [-1, 1]) {
      box(truck, gold, 0.805, 0.735, 0.28 * s, 0.036, 0.063, 0.144);
      for (let x of [-0.51, 0.51]) {
        const wheel = at(group(truck), x, 0.43, s * 0.375),
          a = axis(wheel, 0, 0, 0);
        band(a, black, 0.2, -0.095, 0.19, 0.035);
        band(a, chrome, 0.128, -0.103, 0.206);
        band(a, black, 0.073, -0.11, 0.22);
        box(wheel, orange, 0, 0.091, 0, 0.033, 0.061, 0.215, 0.006);
        tires.push(wheel);
      }
    }
    const load = at(group(scene), 0, 1.28, 0);
    at(
      mesh(load, new T.ConeGeometry(0.18, 0.32, 24), gold),
      0,
      0.16,
    ).rotation.z = pi;
    box(load, gold, 0, 0.55, 0, 0.105, 0.52, 0.105);
    return {
      scale: [1, 0.98, 1.16],
      focus(i) {
        piers.visible = i !== 1;
        return [
          [0.34, 0.28, 1],
          [0, 0, 1],
          [0.54, 0.34, 1],
        ][i];
      },
      update(dt, speed, v, e) {
        truck.position.set((v - 0.5) * 4.8, 0.54 * e, 0);
        load.position.x = truck.position.x;
        load.position.y = 1.28 + 0.54 * e;
        tires.forEach((w) => (w.rotation.z = -truck.position.x / 0.2));
        reactions.forEach((a, i) => {
          let share = i ? v : 1 - v;
          a.visible = share > 0;
          a.scale.y = share;
        });
        piers.position.y = -0.65 * e;
      },
    };
  }
  if (id === "arm") {
    const base = at(group(scene), -2, -0.5),
      upper = group(base),
      fore = at(group(upper), 2.15),
      wrist = at(group(fore), 2.15),
      guide = group(base);
    band(base, black, 0.84, -1.18, 0.16);
    band(base, steel, 0.73, -1.02, 0.21);
    bolts(base, 8, 0.62, -0.81, 0.054);
    band(base, paint, 0.48, -0.81, 0.51);
    band(base, chrome, 0.49, -0.73, 0.08);
    box(base, black, 0, -0.29, -0.42, 0.78, 1, 0.31, 0.12);
    function bearing(g, r, z) {
      const a = axis(g, 0, 0, z);
      band(a, black, r, -0.35, 0.7, 0.04);
      band(a, chrome, r * 0.93, 0.35, 0.085);
      band(a, paint, r * 0.71, 0.435, 0.037);
      band(a, black, r * 0.48, 0.472, 0.04);
      band(a, steel, r * 0.28, 0.512, 0.017);
      bolts(a, 6, r * 0.798, 0.435, 0.036);
      box(g, glow, 0, r * 0.46, z + 0.525, 0.047, r * 0.31, 0.03, 0.01);
    }
    for (const [g, z, m] of [
      [upper, -0.12, orange],
      [fore, 0.22, gold],
    ]) {
      box(g, m, 1.075, 0, z, 2.16, 0.51, 0.32, 0.11);
      box(g, black, 1.075, 0, z + 0.158, 1.27, 0.243, 0.035, 0.016);
      box(g, chrome, 1.075, 0, z + 0.181, 0.92, 0.074, 0.022, 0.009);
      for (let x of [0.55, 1.6]) stud(g, x, 0, z + 0.17).scale.setScalar(0.46);
      box(g, m, 1.075, -0.19, z, 1.8, 0.14, 0.345);
    }
    bearing(upper, 0.438, 0);
    bearing(fore, 0.395, 0.09);
    bearing(wrist, 0.306, 0.22);
    box(wrist, black, 0, -0.33, 0.22, 0.21, 0.31, 0.21);
    box(wrist, chrome, 0, -0.49, 0.22, 0.59, 0.105, 0.27);
    for (let s of [-1, 1]) {
      box(wrist, black, 0.255 * s, -0.65, 0.22, 0.098, 0.28, 0.21);
      box(wrist, orange, 0.184 * s, -0.79, 0.22, 0.21, 0.096, 0.21);
    }
    for (let j = 0; j <= 20; j++)
      box(guide, glow, 0.215 * j, 0, 0.87, 0.094, 0.033, 0.035, 0.006);
    return {
      scale: [0.98, 0.94, 1.11],
      focus(i) {
        guide.visible = i === 1;
        return [
          [0.32, 0.2, 1],
          [0, 0, 1],
          [0.72, 0.31, 1],
        ][i];
      },
      update(dt, speed, v, e) {
        const a = (pi * v) / 3;
        upper.rotation.z = a;
        fore.rotation.z = -2 * a;
        wrist.rotation.z = a;
        fore.position.z = 0.7 * e;
        wrist.position.z = 0.7 * e;
        guide.scale.x = Math.cos(a);
      },
    };
  }
  if (id === "piston") {
    const block = group(scene),
      slider = group(scene),
      rod = group(scene),
      crank = at(group(scene), 0, -1.53),
      pin = group(crank);
    // Half cylinder leaves the wrist pin and connecting rod exposed.
    function sleeve(r, R, y, h, m) {
      const p = [
        [r, y],
        [R, y],
        [R, y + h],
        [r, y + h],
        [r, y],
      ].map(([x, y]) => new T.Vector2(x, y));
      mesh(block, new T.LatheGeometry(p, 56, pi / 2, pi), m);
      for (let s of [-1, 1])
        box(block, m, (s * (r + R)) / 2, y + h / 2, 0, R - r, h, 0.04, 0.007);
    }
    sleeve(0.84, 1, -0.34, 2.87, paint);
    for (let j = 0; j < 10; j++)
      sleeve(0.98, 1.19, -0.27 + j * 0.28, 0.09, steel);
    for (let y of [-0.42, 2.46]) sleeve(0.84, 1.25, y, 0.16, chrome);
    for (let s of [-1, 1]) {
      band(at(group(block), s * 1.1, 0, -0.21), black, 0.079, -0.45, 3.15);
      band(at(group(block), s * 1.1, 0, -0.21), gold, 0.125, 2.62, 0.1);
    }
    band(slider, steel, 0.81, -0.38, 0.98, 0.045, 0.68);
    band(slider, chrome, 0.81, 0.57, 0.12);
    for (let y of [0.19, 0.34, 0.49])
      band(slider, black, 0.82, y, 0.068, 0.009, 0.78);
    const wrist = axis(slider, 0, 0, 0);
    band(wrist, black, 0.235, -0.82, 1.64);
    band(wrist, chrome, 0.18, 0.815, 0.07, 0.02, 0.087);
    const shaft = axis(crank, 0, 0, 0);
    band(shaft, steel, 0.32, -1.6, 1.15);
    band(shaft, black, 1.13, -0.85, 0.38);
    band(shaft, steel, 1.16, -0.72, 0.18, 0.02, 0.99);
    band(shaft, paint, 0.99, -0.5, 0.14);
    bolts(shaft, 10, 0.898, -0.35, 0.064);
    box(crank, orange, 0, 0.22, -0.28, 0.52, 1.66, 0.18, 0.085);
    box(crank, orange, 0, -0.65, -0.26, 1.23, 0.54, 0.23, 0.11);
    stud(crank, 0, 0, -0.17);
    const journal = axis(pin, 0, 0, 0);
    band(journal, chrome, 0.202, -0.23, 0.64);
    band(journal, black, 0.165, 0.41, 0.045);
    band(journal, orange, 0.114, 0.456, 0.025);
    box(rod, gold, 0, 1.225, 0, 0.315, 2.45, 0.24, 0.06);
    for (let s of [-1, 1])
      box(rod, copper, 0, 1.25, s * 0.119, 0.115, 1.76, 0.017, 0.008);
    for (let y of [0, 2.45]) {
      const end = axis(rod, 0, y, 0);
      band(end, gold, y ? 0.29 : 0.375, -0.16, 0.32, 0.025, 0.2);
      band(end, chrome, 0.266, 0.16, 0.048, 0.01, 0.204);
    }
    return {
      scale: [1.13, 1.06, 1.18],
      focus(i) {
        block.visible = i !== 1;
        return [
          [0.46, 0.2, 1],
          [0, 0, 1],
          [0.86, 0.27, 1],
        ][i];
      },
      update(dt, speed, v, e) {
        phase += dt * speed * 2.2;
        const r = 0.4 + 0.4 * v,
          x = r * Math.sin(phase),
          y = -1.53 + r * Math.cos(phase);
        crank.rotation.z = -phase;
        pin.position.y = r;
        slider.position.y = y + Math.sqrt(2.45 ** 2 - x * x);
        rod.position.set(x, y, 0.85 * e);
        rod.rotation.z = Math.asin(x / 2.45);
        block.position.z = -1.2 * e;
        slider.position.z = 1.7 * e;
        crank.position.z = -0.45 * e;
      },
    };
  }
  if (id === "belt") {
    const base = group(scene),
      drive = group(scene),
      loop = group(scene);
    box(base, paint, -0.32, 0, -0.93, 4.84, 1.4, 0.26, 0.12);
    const wheels = [0.72, 1.44].map((r, i) => {
      const x = i ? 1.18 : -1.92,
        g = at(group(drive), x),
        a = axis(g, 0, 0, 0),
        mount = axis(base, x, 0, -0.81),
        m = i ? steel : gold;
      band(mount, black, 0.59, 0, 0.22);
      bolts(mount, 8, 0.49, 0.22, 0.055);
      band(mount, chrome, 0.205, 0.15, 1.18);
      band(a, m, r, -0.27, 0.54, 0.025, r - 0.16);
      for (let z of [-0.31, 0.27])
        band(a, chrome, r + 0.038, z, 0.04, 0.009, r - 0.085);
      band(a, m, 0.38, -0.36, 0.72, 0.025, 0.21);
      for (let j = 0; j < 6; j++) {
        const spoke = group(g);
        spoke.rotation.z = (tau * j) / 6;
        box(spoke, m, r / 2, 0, 0, r - 0.18, 0.16, 0.29, 0.046);
      }
      band(a, black, 0.31, 0.36, 0.07, 0.01, 0.21);
      band(a, chrome, 0.2, 0.42, 0.052);
      bolts(a, 4, 0.256, 0.43, 0.034);
      at(bead(g, glow, 0.092), r - 0.107, 0, 0.327);
      return g;
    });
    // Piecewise arc length of the external tangents and both wraps.
    const a = Math.asin(0.72 / 3.1),
      h = pi / 2 + a,
      L = 3.1 * Math.cos(a),
      big = 2 * h * 1.44,
      total = 2 * L + big + (tau - 2 * h) * 0.72;
    function track(d) {
      if (d < L)
        return [
          -1.92 - 0.72 * Math.sin(a) + d * Math.cos(a),
          0.72 * Math.cos(a) + d * Math.sin(a),
          a,
        ];
      if (d < L + big) {
        const t = h - (d - L) / 1.44;
        return [1.18 + 1.44 * Math.cos(t), 1.44 * Math.sin(t), t - pi / 2];
      }
      if (d < 2 * L + big) {
        const t = 2 * L + big - d;
        return [
          -1.92 - 0.72 * Math.sin(a) + t * Math.cos(a),
          -0.72 * Math.cos(a) - t * Math.sin(a),
          pi - a,
        ];
      }
      const t = -h - (d - 2 * L - big) / 0.72;
      return [-1.92 + 0.72 * Math.cos(t), 0.72 * Math.sin(t), t - pi / 2];
    }
    const pts = [];
    for (let i = 0; i <= 200; i++) {
      const [x, y, t] = track((i * total) / 200);
      for (const [r, z] of [
        [0, -0.235],
        [0.095, -0.235],
        [0.095, 0.235],
        [0, 0.235],
      ])
        pts.push(x - r * Math.sin(t), y + r * Math.cos(t), z);
    }
    const geo = new T.BufferGeometry(),
      idx = [];
    for (let i = 0; i < 200; i++)
      for (let j = 0; j < 4; j++) {
        const p = 4 * i + j,
          q = 4 * i + ((j + 1) % 4);
        idx.push(p, q, p + 4, q, q + 4, p + 4);
      }
    geo.setIndex(idx);
    geo.setAttribute("position", new T.Float32BufferAttribute(pts, 3));
    geo.computeVertexNormals();
    mesh(loop, geo, mat(0x273445, 0.15, 0.56));
    const marks = Array.from({ length: 14 }, () =>
      box(loop, glow, 0, 0, 0, 0.058, 0.1, 0.48, 0.006),
    );
    return {
      scale: [0.86, 0.84, 1.08],
      focus(i) {
        base.visible = i !== 1;
        return [
          [0.26, 0.31, 1],
          [0, 0, 1],
          [0.72, 0.43, 1],
        ][i];
      },
      update(dt, speed, v, e) {
        phase += dt * speed * v * 3.6;
        wheels[0].rotation.z = -phase;
        wheels[1].rotation.z = -phase / 2;
        base.position.z = -1.4 * e;
        loop.position.z = 1.2 * e;
        marks.forEach((b, j) => {
          const [x, y, t] = track(
            (phase * 0.72 + (j * total) / marks.length) % total,
          );
          at(b, x - 0.05 * Math.sin(t), y + 0.05 * Math.cos(t), 0);
          b.rotation.z = t;
        });
      },
    };
  }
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
    const core = group(rotor);
    band(core, black, 0.52, -1.18, 2.36);
    for (let j = 0; j < 21; j++)
      band(core, steel, 0.62, -1.15 + j * 0.11, 0.098, 0.008);
    for (let y of [-1.25, 1.16]) band(core, black, 0.68, y, 0.09);
    band(rotor, black, 0.43, -2.58, 0.84);
    band(rotor, steel, 0.29, 1.79, 0.48);
    box(rotor, black, 0, 2.92, 0.157, 0.078, 0.65, 0.038);
    // A single turn goes around the shaft at the far end. The two open
    // ends terminate on insulated, diametrically opposite copper segments.
    const winding = pipe(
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
    // Markers follow arc length along the same spline as the copper wire.
    const path = winding.geometry.parameters.path;
    const markers = Array.from({ length: 19 }, () => bead(rotor, glow, 0.111));
    const supports = [];
    let flow = 0;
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
      supports.push(box(segment, black, 0.687, 0, 0, 0.13, 2.43, 0.29));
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
      const wire = pipe(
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
      lead.userData.lead = true;
      // Move from the terminal to the fixed brush, then over the copper
      // segment to its solder joint. The segment changes each half turn.
      const cable = wire.geometry.parameters.path;
      const dots = Array.from({ length: 7 }, () => bead(brushes, glow, 0.086));
      contacts.push({ s, lead, cable, dots });
      const arrow = at(
        mesh(rotor, new T.ConeGeometry(0.19, 0.42, 24), glow),
        s * 0.89,
        0,
        0,
      );
      arrows.push({ s, arrow });
    }
    phase = -Math.PI / 4;
    let currentView = 0;
    return {
      scale: [0.9, 0.84, 1.32],
      get angle() {
        return phase;
      },
      step(direction = 1) {
        const increment = (direction * pi) / 12;
        phase = (Math.floor(phase / increment + 1e-6) + 1) * increment;
      },
      focus(i) {
        currentView = i;
        core.visible = i !== 1;
        for (const part of supports) part.visible = i !== 1;
        poles.forEach((p) => (p.visible = i !== 1));
        return [
          [0.39, 0.31, 1],
          [-0.32, 0.19, 1],
          [0.45, 0.33, 1],
        ][i];
      },
      update(dt, speed, v, e) {
        const supply = 2 * v - 1;
        phase += dt * speed * supply * 2;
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
        const conducting = !!direction && currentView !== 2 && e < 0.04;
        if (conducting)
          flow = (flow + dt * speed * (0.48 + Math.abs(supply) * 0.35)) % 1;
        markers.forEach((dot, j) => {
          dot.visible = conducting;
          if (conducting)
            path.getPointAt(
              (1 + j / markers.length + flow * direction) % 1,
              dot.position,
            );
        });
        for (const { s, lead, cable, dots } of contacts) {
          lead.material = !supply ? black : s * supply > 0 ? red : blue;
          dots.forEach((dot, j) => {
            dot.visible = conducting;
            if (!conducting) return;
            const t =
              (2 + j / dots.length + flow * s * Math.sign(supply) * 2) % 1;
            if (t < 0.44) cable.getPointAt(1 - t / 0.44, dot.position);
            else if (t < 0.7)
              at(dot, s * (1.1 - (0.59 * (t - 0.44)) / 0.26), -2.16, 0.14);
            else {
              const q = (t - 0.7) / 0.3,
                angle = q * Math.atan(Math.tan(phase));
              at(
                dot,
                s * 0.51 * Math.cos(angle),
                -2.16 + 0.32 * q,
                -s * 0.51 * Math.sin(angle),
              );
            }
          });
        }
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
