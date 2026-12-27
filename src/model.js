import * as T from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

import { machine } from "./machines.js";
export function model(canvas, id = "differential") {
  const renderer = new T.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
  });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.65));
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.84;
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(32, 1, 0.1, 100);
  const orbit = new OrbitControls(camera, canvas);
  orbit.enablePan = false;
  orbit.enableDamping = true;
  orbit.minDistance = 3;
  orbit.maxDistance = 32;
  const pm = new T.PMREMGenerator(renderer),
    room = new RoomEnvironment(),
    env = pm.fromScene(room, 0.035);
  scene.environment = env.texture;
  scene.environmentIntensity = 0.56;
  room.dispose();
  pm.dispose();
  function light(x, y, z, color, intensity) {
    const l = new T.DirectionalLight(color, intensity);
    l.position.set(x, y, z);
    scene.add(l);
  }
  light(4, 6, 3, 0xfff1df, 2.4);
  light(-3, 3, -5, 0xbddfff, 4);
  light(1, -4, 2, 0xaccfff, 1);
  const mat = (color, metalness = 0.78, roughness = 0.25) =>
    new T.MeshStandardMaterial({ color, metalness, roughness });
  const steel = mat(0xbec9d2),
    black = mat(0x26313d, 0.65, 0.32),
    chrome = mat(0xe8eef4, 0.88, 0.17),
    orange = mat(0xff590c, 0.48),
    gold = mat(0xffb13b, 0.65),
    blue = mat(0x209aff, 0.48),
    red = mat(0xff511c, 0.48);
  function group(parent) {
    const g = new T.Group();
    parent.add(g);
    return g;
  }
  function mesh(g, geo, m) {
    const a = new T.Mesh(geo, m);
    g.add(a);
    return a;
  }
  // Axial cross sections in radius, distance coordinates.
  const rSegments = (pairs) =>
    Math.max(
      12,
      Math.min(
        72,
        Math.ceil(pairs.reduce((r, p) => Math.max(r, p[0]), 0) * 42),
      ),
    );
  function turn(g, m, ...pairs) {
    let pts = pairs.map(([r, y]) => new T.Vector2(r, y));
    mesh(g, new T.LatheGeometry([...pts, pts[0]], rSegments(pairs)), m);
  }
  function band(g, m, r, y, w, b = 0.016, hole = 0.001) {
    b = Math.min(w * 0.3, b);
    turn(
      g,
      m,
      [hole, y],
      [r - b, y],
      [r, y + b],
      [r, y + w - b],
      [r - b, y + w],
      [hole, y + w],
    );
  }
  function repeat(g, n, r, y, fn, offset = 0) {
    for (let i = 0; i < n; i++) {
      const a = (i * 2 * Math.PI) / n + offset,
        p = group(g);
      p.rotation.y = a;
      p.position.set(r * Math.sin(a), y, r * Math.cos(a));
      fn(p, i);
    }
  }
  function bolts(g, n, r, y, size) {
    repeat(g, n, r, y, (p) => {
      band(p, black, size * 1.25, 0, 0.024);
      mesh(
        p,
        new T.CylinderGeometry(size * 0.93, size, 0.065, 6),
        chrome,
      ).position.y = 0.052;
      mesh(
        p,
        new T.CylinderGeometry(size * 0.48, size * 0.48, 0.004, 6),
        black,
      ).position.y = 0.086;
    });
  }
  // Straight bevel teeth taper toward the common pitch cone apex.
  function bevel(g, m, n, r, h, inner, d, bore, phase = 0) {
    let len = Math.hypot(r, h);
    function point(s, u) {
      return [s * (r + (u * h) / len), s * (h - (u * r) / len)];
    }
    let a = point(inner, -d),
      b = point(1, -d);
    turn(
      g,
      m,
      [bore, a[1]],
      a,
      b,
      [b[0], b[1] + 0.075],
      [b[0] - 0.035, b[1] + 0.11],
      [bore, b[1] + 0.11],
    );
    const pos = [];
    for (let i = 0; i < n; i++) {
      let vs = [];
      for (let s of [inner, 1])
        for (let [height, width] of [
          [-1.08, -0.34],
          [0.8, -0.15],
          [0.8, 0.15],
          [-1.08, 0.34],
        ]) {
          let [radius, y] = point(s, height * d),
            ang = ((i + width + phase) * 2 * Math.PI) / n;
          vs.push([radius * Math.sin(ang), y, radius * Math.cos(ang)]);
        }
      for (let [a, b, c, e] of [
        [0, 1, 2, 3],
        [7, 6, 5, 4],
        [0, 4, 5, 1],
        [1, 5, 6, 2],
        [2, 6, 7, 3],
        [3, 7, 4, 0],
      ])
        pos.push(...vs[a], ...vs[c], ...vs[b], ...vs[a], ...vs[e], ...vs[c]);
    }
    const geo = new T.BufferGeometry();
    geo.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
    geo.computeVertexNormals();
    mesh(g, geo, m);
  }
  const rig =
    id === "differential"
      ? differential()
      : machine(id, {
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
        });
  function differential() {
    const carrier = group(scene),
      ring = group(carrier),
      pin = group(scene);
    ring.rotation.z = Math.PI / 2;
    bevel(ring, steel, 48, 2.12, 0.53, 0.82, 0.085, 1.47, 0.5);
    band(ring, orange, 1.74, 0.54, 0.18, 0.03, 1.21);
    band(ring, black, 1.71, 0.716, 0.03, 0.01, 1.52);
    bolts(ring, 16, 1.61, 0.75, 0.072);
    pin.rotation.x = Math.PI / 2;
    bevel(pin, steel, 12, 0.53, 2.12, 0.82, 0.085, 0.18);
    band(pin, black, 0.36, 2.2, 0.26);
    band(pin, chrome, 0.4, 2.29, 0.09);
    band(pin, steel, 0.25, 2.45, 1.02);
    band(pin, orange, 0.265, 2.57, 0.1);
    band(pin, black, 0.47, 3.3, 0.15);
    bolts(pin, 6, 0.36, 3.45, 0.062);
    band(pin, chrome, 0.21, 3.44, 0.07);
    const cross = group(carrier);
    band(cross, chrome, 0.12, -1.53, 3.06);
    const sides = [],
      spiders = [];
    for (let sign of [-1, 1]) {
      const axle = group(scene),
        spider = group(carrier);
      sides.push(axle);
      spiders.push(spider);
      axle.rotation.order = "ZXY";
      axle.rotation.z = (-sign * Math.PI) / 2;
      if (sign < 0) spider.rotation.x = Math.PI;
      bevel(axle, steel, 16, 1, 0.75, 0.55, 0.12, 0.2);
      bevel(spider, gold, 12, 0.75, 1, 0.55, 0.12, 0.12, 0.5);
      band(spider, black, 0.43, 1.18, 0.07, 0.01, 0.13);
      band(spider, chrome, 0.32, 1.25, 0.09, 0.01, 0.13);
      band(spider, orange, 0.22, 1.34, 0.09, 0.01, 0.13);
      repeat(spider, 4, 0.237, 1.34, (p, i) =>
        band(p, i === 0 ? blue : black, 0.033, -0.012, 0.027),
      );
      const color = sign < 0 ? blue : red;
      repeat(axle, 8, 0.42, 0.567, (p, i) =>
        band(p, i === 0 ? color : black, 0.041, -0.035, 0.03),
      );
      band(axle, black, 0.61, 0.95, 0.11);
      band(axle, chrome, 0.46, 1.05, 0.19);
      band(axle, steel, 0.27, 1.2, 2.54);
      band(axle, color, 0.295, 1.62, 1.32);
      repeat(
        axle,
        4,
        0.29,
        1.69,
        (p) =>
          (mesh(p, new T.BoxGeometry(0.043, 1.15, 0.018), black).position.y =
            0.58),
      );
      for (let y of [1.48, 2.98, 3.11]) band(axle, chrome, 0.32, y, 0.08);
      repeat(
        axle,
        20,
        0.272,
        3.2,
        (p) =>
          (mesh(p, new T.BoxGeometry(0.04, 0.42, 0.042), steel).position.y =
            0.21),
      );
      band(axle, black, 0.45, 3.6, 0.12);
      band(axle, steel, 0.68, 3.72, 0.15);
      band(axle, color, 0.68, 3.78, 0.05);
      band(axle, black, 0.31, 3.87, 0.12);
      band(axle, chrome, 0.24, 3.98, 0.04);
      bolts(axle, 6, 0.495, 3.87, 0.088);
    }
    // Open carrier bridges the ring flange to the spider cross-pin.
    for (let s of [-1, 1]) {
      const arm = group(carrier);
      arm.position.set(-0.78, s * 1.48, 0);
      mesh(arm, new T.BoxGeometry(1.6, 0.18, 0.29), orange);
      bandAtPin(s);
    }
    function bandAtPin(s) {
      let cap = group(carrier);
      if (s < 0) cap.rotation.x = Math.PI;
      band(cap, orange, 0.226, 1.42, 0.19);
      band(cap, black, 0.145, 1.61, 0.05);
      band(cap, chrome, 0.1, 1.66, 0.025);
    }
    // Batch all rigid parts by finish.
    for (let root of [
      ring,
      pin,
      ...sides,
      ...spiders,
      cross,
      ...carrier.children.filter((g) => ![ring, cross, ...spiders].includes(g)),
    ]) {
      root.updateWorldMatrix(true, true);
      const inverse = root.matrixWorld.clone().invert(),
        batches = new Map();
      root.traverse((o) => {
        if (!o.isMesh) return;
        const geo = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry;
        geo.deleteAttribute("uv");
        geo.applyMatrix4(
          new T.Matrix4().multiplyMatrices(inverse, o.matrixWorld),
        );
        if (!batches.has(o.material)) batches.set(o.material, []);
        batches.get(o.material).push(geo);
      });
      root.clear();
      for (let [m, list] of batches) mesh(root, mergeGeometries(list), m);
    }
    return {
      focus(i) {
        ring.visible = pin.visible = i !== 1;
        for (let g of carrier.children)
          if (g !== cross && !spiders.includes(g)) g.visible = i !== 1;
        return [
          [0.48, 0.45, 1],
          [0.32, 0.22, 1],
          [0.6, 0.58, 1],
        ][i];
      },
      scale: [1, 0.68, 1.34],
      update(dt, speed, bias, spread) {
        angle += speed * dt;
        delta += speed * dt * bias;
        carrier.rotation.x = angle;
        ring.position.x = -1.02 - 2.5 * spread;
        pin.position.set(-1.02, 0, spread * 1.42);
        pin.rotation.y = angle * 4;
        for (let i = 0; i < 2; i++) {
          let s = i * 2 - 1;
          sides[i].position.x = s * 1.45 * spread;
          sides[i].rotation.y = s * angle - delta;
          spiders[i].position.y = s * 1.1 * spread;
          spiders[i].rotation.y = (s * delta * 4) / 3;
        }
      },
    };
  }
  let previous, previousExtra;
  let dirty = true;
  orbit.addEventListener("change", () => (dirty = true));
  let width,
    height,
    view = 0,
    spread = 0,
    angle = 0.23,
    delta = 0,
    goal;
  function focus(i) {
    view = i;
    dirty = true;
    const distance = Math.max(11.6, 16.5 / camera.aspect);
    goal = new T.Vector3(...rig.focus(i)).setLength(distance * rig.scale[i]);
  }
  orbit.addEventListener("start", () => (goal = null));
  function resize() {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.setViewOffset(width, height, 0, -26, width, height);
    camera.updateProjectionMatrix();
    focus(view);
    camera.position.copy(goal);
    orbit.update();
  }
  resize();
  return {
    focus,
    get angle() {
      return rig.angle;
    },
    step(direction) {
      rig.step?.(direction);
      dirty = true;
    },
    draw(dt, speed, bias, extra = 0) {
      if (canvas.clientWidth !== width || canvas.clientHeight !== height)
        resize();
      const moving =
        Math.abs((view === 2 ? 1 : 0) - spread) > 0.001 ||
        (goal && goal.distanceTo(camera.position) > 0.001);
      if (
        bias === previous &&
        extra === previousExtra &&
        !speed &&
        !moving &&
        !dirty &&
        !orbit.update()
      )
        return;
      const ease = 1 - Math.exp(-dt * 6);
      if (goal) camera.position.lerp(goal, ease);
      spread += ((view === 2 ? 1 : 0) - spread) * ease;
      previous = bias;
      previousExtra = extra;
      rig.update(dt, speed, bias, spread, view, extra);
      dirty = false;
      orbit.update();
      renderer.render(scene, camera);
    },
    dispose() {
      orbit.dispose();
      env.dispose();
      scene.traverse((o) => {
        o.geometry?.dispose();
        o.material?.dispose();
      });
      renderer.dispose();
    },
  };
}
