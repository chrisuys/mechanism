const paths = {
  Pneumatics: "M3 7h13v10H3zM11 7v10m0-5h10m0-4v8M1 12h2",
  Energy: "M2 8h11a3 3 0 1 0-3-3M3 12h16a3 3 0 1 0-3-3M5 16h8a3 3 0 1 1-3 3",
  Optics: "M12 2q-9 10 0 20 9-10 0-20zM1 7h11l11 9M1 17h11l11-9",
  Explore: "M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M16 8l-3 5-5 3 3-5z",
  Saved: "M5 21V4q0-2 2-2h10q2 0 2 2v17l-7-5z",
  Completed: "M21 12a9 9 0 1 1-9-9h3M9 11l3 3 9-10",
  Search: "M16 16l6 6M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0",
  All: "M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z",
  Thermodynamics:
    "M10 14V5a3 3 0 0 1 6 0v9a5 5 0 1 1-6 0M13 8v10m5-12h3m-3 4h2M4 3v6M1 6h6",
  Aerospace:
    "M2 11l8-3 1-5 1-1 1 1 1 5 8 3v2l-8-1-1 6 3 2v1l-4-1-4 1v-1l3-2-1-6-8 1z",
  Automotive: "M2 16v-5l3-6h14l3 6v5H2zm1-6h18M5 16v3m14-3v3M6 13h2m8 0h2",
  Robotics:
    "M3 21h10m-8 0v-4h6v4M6 17l-2-9 4-4 8 5m-7 8L7 9l2-2 6 4m0-2 2-2 3 3-3 3-2-2zM18 12l3 3m-4 1v3h3m1-5h2v3",
  Structures: "M2 14h20M5 20V5m14 15V5M2 10l3-4q7 13 14 0l3 4M9 11v3m6-3v3",
  Mechanical: "M3 18l9-9a6 6 0 0 1 7-7l-4 4 3 3 4-4a6 6 0 0 1-7 7l-9 9z",
  Hydraulics: "M12 2Q5 11 5 15a7 7 0 0 0 14 0Q19 11 12 2M9 15q0 2 2 3",
  Electrical: "M14 2L4 14h7l-1 8 10-12h-7z",
  time: "M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 6v6l4 2",
  arrow: "M3 12h17m-7-7 7 7-7 7",
  close: "M5 5l14 14M19 5L5 19",
};
const icon = (k) =>
  `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round"><path d="${paths[k]}"/></svg>`;
const $ = (s) => document.querySelector(s),
  modal = $("dialog"),
  query = $("input");
$("#logo").insertAdjacentHTML(
  "afterbegin",
  '<svg viewBox="0 0 36 36"><circle cx="18" cy="18" r="11" stroke="currentColor" stroke-width="8" fill="none"/><circle cx="18" cy="18" r="14" stroke="currentColor" stroke-width="8" stroke-dasharray="5 3.796" fill="none"/></svg>',
);
$("#search").innerHTML = icon("Search");
Object.assign(paths, {
  Discover: paths.Explore,
  Library: "M3 4v16M8 4v16M13 4v16M16 5l5 14",
  Daily: "M4 5h16v16H4zM8 3v4m8-4v4M4 10h16m-12 5 3 3 5-5",
  Progress: "M4 20v-6m7 6V9m7 11V4",
  cube: "M12 2l9 5v10l-9 5-9-5V7zM3 7l9 5 9-5m-9 5v10M8 5l9 4",
  share: "M12 15V2m-5 5 5-5 5 5M5 11H3v10h18V11h-2",
  lesson: "M12 6Q8 3 2 5v15q6-2 10 0 4-2 10 0V5Q16 3 12 6v14",
  play: "M6 3l14 9-14 9z",
  pause: "M7 4v16M17 4v16",
  mute: "M3 9h4l6-5v16l-6-5H3zM17 10l5 5m0-5-5 5",
  audio: "M3 9h4l6-5v16l-6-5H3zM16 9q3 3 0 6m3-9q6 6 0 12",
});
const tabs = ["Discover", "Library", "Daily", "Saved", "Progress"];
let category = "All",
  state = JSON.parse(localStorage.mechanism || '{"Saved":[],"Completed":[]}');
const player = initFeed();
function toggle(key, id) {
  const list = state[key];
  if (list.includes(id)) list.splice(list.indexOf(id), 1);
  else list.push(id);
  localStorage.mechanism = JSON.stringify(state);
  if (currentTab !== "Discover") render();
}
const tabFromURL = () =>
  ({ Explore: "Library", Completed: "Progress" })[location.hash.slice(1)] ||
  tabs.find((t) => "#" + t === location.hash);
let currentTab = tabFromURL() || "Discover";
function render() {
  const tab = currentTab,
    watching = tab === "Discover";
  $("nav").innerHTML = tabs
    .map(
      (t) =>
        `<a ${tab === t ? 'class="active" aria-current="page"' : ""} href="/#${t}">${icon(t) + t}</a>`,
    )
    .join("");
  $("#catalog").hidden = watching;
  $("#feed").hidden = !watching;
  document.body.classList.toggle("watching", watching);
  if (watching) {
    if (!modal.open) player.show(Math.max(0, selectedClip()));
    return;
  }
  player.pause();
  document.title = tab + " · Mechanism";
  $("#catalog h1").textContent = tab === "Daily" ? "Today’s discoveries" : tab;
  $("#summary").innerHTML =
    tab === "Progress"
      ? progressInfo()
      : tab === "Daily"
        ? `<p class=sub>Three picks for ${new Date().toLocaleDateString("en", { month: "long", day: "numeric" })} · 90 seconds of video</p>`
        : "";
  $("section").hidden = tab === "Daily" || tab === "Progress";
  $("section").innerHTML = ["All", ...new Set(lessons.map((l) => l.cat))]
    .map(
      (c) =>
        `<button aria-pressed="${category === c}" class="${category === c ? "active" : ""}" onclick="category='${c}';render()">${icon(c) + c}</button>`,
    )
    .join("");
  let list =
    tab === "Daily"
      ? dailyList()
      : tab === "Saved"
        ? lessons.filter((l) => state.Saved.includes(l.id))
        : lessons;
  if (tab === "Progress") {
    const ids = [
      ...new Set([
        ...stats.history.map((x) => x.id),
        ...state.Completed,
        ...stats.watched,
      ]),
    ];
    list = ids.map((id) => lessons.find((l) => l.id === id)).filter(Boolean);
  }
  $("#grid").innerHTML =
    list
      .filter(
        (l) =>
          (category === "All" || category === l.cat) &&
          (l.title + " " + l.cat)
            .toLowerCase()
            .includes(query.value.trim().toLowerCase()),
      )
      .map((l) => {
        const saved = state.Saved.includes(l.id),
          step = Number(localStorage.getItem("session-v1-" + l.id));
        const done = state.Completed.includes(l.id);
        const status =
          step > 0 && step < 5
            ? "Resume · " + (step + 1) + "/5"
            : done
              ? "Review lesson"
              : "Start lesson";
        return `<article><a href="#${l.id}"><img loading="lazy" src="/${l.cover}.webp" alt=""><div class=meta><span>${icon(l.cat) + l.cat}</span> · ${icon("time")} ${l.minutes} min ${done ? icon("Completed") : ""}</div><h2>${l.title + icon("arrow")}</h2></a><button aria-label="Save ${l.title}" aria-pressed="${saved}" class="round ${saved ? "saved" : ""}" onclick="toggle('Saved','${l.id}');if(state.Saved.includes('${l.id}'))record('save','${l.id}')">${icon("Saved")}</button><footer>${episodes[l.id] ? `<a href="${permalink(l)}" data-watch="${l.id}">${icon("play")}${stats.watched.includes(l.id) ? "Replay" : "Watch"} · 30s</a>` : ""}<a href="#${l.id}">${status}</a></footer></article>`;
      })
      .join("") ||
    `<div class=empty><p>${query.value || category !== "All" ? "No matching lessons." : tab === "Saved" ? "Bookmark a discovery to save its video and lesson here." : "Watch a discovery or start a lesson to see your progress."}</p><a href="/#Library">Browse library ${icon("arrow")}</a></div>`;
}
function resetCatalog() {
  category = "All";
  query.value = "";
  query.hidden = true;
}
$("#search").onclick = () => {
  if (currentTab !== "Library") {
    history.pushState(null, "", "/#Library");
    currentTab = "Library";
    resetCatalog();
  }
  query.hidden = !query.hidden;
  query.value = "";
  render();
  if (!query.hidden) query.focus();
};
query.oninput = render;
document.addEventListener("click", (e) => {
  const link = e.target.closest("a[data-watch]");
  if (!link || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  e.preventDefault();
  const fromLab = modal.open;
  if (modal.open) modal.close();
  history.pushState(null, "", link.href);
  currentTab = "Discover";
  resetCatalog();
  render();
  if (fromLab) player.replay();
  window.scrollTo(0, 0);
});
function route() {
  const l = lessons.find(
    (l) => location.hash === "#" + l.id || location.hash === "#model/" + l.id,
  );
  if (!l) {
    currentTab = tabFromURL() || "Discover";
    if (modal.open) modal.close();
    resetCatalog();
    render();
    return;
  }
  player.pause();
  modal.className = "";
  delete modal.dataset.lab;
  if (!location.hash.startsWith("#model/")) record("lesson", l.id);
  if (sessions[l.id]) {
    openLab(l);
    modal.scrollTop = 0;
    return;
  }
  $("#lesson").innerHTML =
    `<footer>${l.cat} · ${l.minutes} min<button class=round aria-label="Close" onclick="modal.close()">${icon("close")}</button></footer><h2>${l.title}</h2><p>${l.text}</p><canvas width=840 height=380></canvas><p>${l.tip}</p><input type=range aria-label="${l.tip}" value="${l.start ?? 50}"><output></output><footer><button id=pause>Pause</button><button class=primary id=done>${state.Completed.includes(l.id) ? "Mark incomplete" : "Mark complete"}</button></footer>`;
  modal.showModal();
  $("#done").onclick = () => {
    toggle("Completed", l.id);
    modal.close();
  };
  const ctx = $("canvas").getContext("2d"),
    range = $("input[type=range]"),
    out = $("output");
  ctx.scale(2, 2);
  let paused = matchMedia("(prefers-reduced-motion: reduce)").matches,
    last = performance.now(),
    phase = 0;
  const pause = $("#pause");
  pause.style.visibility = l.static ? "hidden" : "visible";
  pause.textContent = paused ? "Play" : "Pause";
  pause.onclick = () => {
    paused = !paused;
    pause.textContent = paused ? "Play" : "Pause";
  };
  function frame(now) {
    if (!modal.open || !range.isConnected) return;
    const v = range.value / 100;
    if (!paused)
      phase += (Math.min(now - last, 50) / 1000) * (l.speed ? l.speed(v) : 1);
    last = now;
    ctx.clearRect(0, 0, 420, 190);
    const result = l.draw(ctx, v, phase);
    if (out.value !== result) out.value = result;
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
modal.onclose = () => {
  if (modal.open) return;
  modal.className = "";
  delete modal.dataset.lab;
  if (
    lessons.some(
      (l) => location.hash === "#" + l.id || location.hash === "#model/" + l.id,
    )
  ) {
    const path =
      currentTab === "Discover"
        ? permalink(clips.find((l) => location.hash.endsWith(l.id)) || clips[0])
        : "/";
    history.replaceState(
      null,
      "",
      path + (currentTab === "Discover" ? "" : "#" + currentTab),
    );
  }
  render();
};
window.onpopstate = route;
route();

async function openLab(l) {
  const spec = labs[l.id];
  modal.classList.add("lab");
  modal.dataset.lab = l.id;
  modal.setAttribute("aria-label", l.title);
  const body = $("#lesson");
  body.innerHTML = `<div class="stage">
 <canvas aria-label="3D ${l.title}. Drag to rotate and pinch to zoom."></canvas>
 <footer><strong>${l.title}</strong><button class=round aria-label="Close" onclick="modal.close()">${icon("close")}</button></footer>
 <div class=views>${(spec?.views || ["Assembly", "Inside", "Exploded"]).map((t, i) => `<button aria-pressed="${!i}">${t}</button>`).join("")}</div>
 <small id=hint>Loading 3D assembly…</small>
 <div class=transport><button id=pause></button><button id=rate>1×</button><button id=reset aria-label="Reset view">↺</button></div></div>
 <div class=panel hidden>
 <footer class="session-head"><strong id="stepName">Guided lesson</strong><button id=mode>Explore model</button></footer>
 <div id=progress></div>
 <div id=guide aria-live="polite"></div>
 <div id=controls><footer class=meters><div>Left axle<b id=left></b></div><div>Carrier<b>100 rpm</b></div><div>Right axle<b id=right></b></div></footer>
 <input aria-label="Steering" type=range min=-50 max=50 value=0>
 <footer class=steer><button>← Left turn</button><button>Straight</button><button>Right turn →</button></footer></div>
 <p id=explain></p><small id=footnote>Ideal open differential · Motion slowed</small>
 <div role=status id=feedback></div><footer id=actions></footer></div>`;

  let canvas = $("canvas");
  const slider = $(".panel input"),
    hint = $("#hint"),
    pause = $("#pause"),
    rate = $("#rate");
  if (spec) {
    $(".meters").innerHTML = spec.labels
      .map((t) => `<div>${t}<b></b></div>`)
      .join("");
    slider.min = 0;
    slider.max = 100;
    slider.step = spec.step ?? 1;
    if (spec.stops)
      $(".steer").replaceChildren(
        ...spec.presets.map(() => document.createElement("button")),
      );
    slider.value = spec.start;
    slider.setAttribute("aria-label", spec.units);
    $(".panel small").textContent = spec.foot;
    document
      .querySelectorAll(".steer button")
      .forEach((b, i) => (b.textContent = spec.presets[i]));
  }
  let extra;
  if (spec?.extra) {
    $("#controls").insertAdjacentHTML(
      "beforeend",
      '<label class="extra">' +
        spec.extra +
        ' <output>0%</output><input type="range" min="0" max="100" step="5" value="0"></label>',
    );
    extra = $(".extra input");
    extra.oninput = describe;
  }
  modal.showModal();
  let sim;
  if (!window.no3d) {
    try {
      const { model } = await import("./diff.js");
      if (!canvas.isConnected || !modal.open) return;
      sim = model(canvas, l.id);
    } catch (e) {
      if (!canvas.isConnected || !modal.open) return;
      console.warn("Using 2D diagram", e);
      window.no3d = true;
    }
  }
  const flat = !sim;
  if (flat) {
    if (l.static && !spec?.cycle) $(".transport").hidden = true;
    const replacement = document.createElement("canvas");
    replacement.width = 840;
    replacement.height = 380;
    replacement.setAttribute("aria-label", l.title + " diagram");
    canvas.replaceWith(replacement);
    canvas = replacement;
    $(".stage").classList.add("flat");
    $(".views").hidden = true;
    $("#reset").hidden = true;
    let phase = l.id === "motor" ? -Math.PI / 4 : 0;
    const ctx = canvas.getContext("2d");
    ctx.scale(2, 2);
    sim = {
      get angle() {
        return phase;
      },
      focus() {},
      dispose() {},
      draw(dt, speed, bias) {
        const v = l.id === "differential" ? bias + 0.5 : bias;
        phase +=
          dt *
          speed *
          (l.speed ? l.speed(v) : 1) *
          (l.id === "turbo" ? 1 - (extra?.value || 0) / 100 : 1);
        ctx.clearRect(0, 0, 420, 190);
        l.draw(ctx, v, phase, (extra?.value || 0) / 100);
      },
    };
  }
  hint.textContent = flat
    ? "2D diagram"
    : "Drag to orbit · Pinch or scroll to zoom";
  let view = 0,
    paused = matchMedia("(prefers-reduced-motion: reduce)").matches,
    slow = false;
  const views = [...document.querySelectorAll(".views button")];
  // Keep the shaft diagram on the same angle as the 3D winding.
  const motor = l.id === "motor";
  let endView, motorStatus, drawnAngle, drawnVoltage;
  if (motor) {
    motorStatus = document.createElement("div");
    motorStatus.className = "motor-status";
    $(".panel").prepend(motorStatus);
    if (!flat) {
      const diagram = document.createElement("canvas");
      diagram.id = "shaft-view";
      diagram.width = 1260;
      diagram.height = 570;
      diagram.setAttribute(
        "aria-label",
        "Shaft end view. Dots show current toward you, crosses away. Gold arrows show magnetic forces.",
      );
      diagram.hidden = true;
      canvas.after(diagram);
      endView = diagram.getContext("2d");
      endView.scale(3, 3);
    }
  }
  function selectView() {
    const forces = motor && view === 2;
    if (endView) {
      canvas.style.visibility = forces ? "hidden" : "";
      endView.canvas.hidden = !forces;
      $("#reset").hidden = forces;
      hint.textContent = forces ? "Brush end view" : "Drag to orbit";
    }
    sim.focus(motor ? [0, 1, 1, 2][view] : view);
  }
  function describe() {
    const v = +slider.value;
    if (spec) {
      if (extra)
        $(".extra output").textContent =
          spec.extraValue?.(v, +extra.value) ?? extra.value + "%";
      const values = spec.meters(v, Number(extra?.value || 0));
      document
        .querySelectorAll(".meters b")
        .forEach((b, i) => (b.textContent = values[i]));
      $("#explain").textContent = spec.notes[flat && motor ? 2 : view];
      return;
    }
    $("#left").textContent = 100 + v + " rpm";
    $("#right").textContent = 100 - v + " rpm";
    $("#explain").textContent =
      [
        "The small input pinion turns the large ring gear. The orange carrier turns with it, carrying both gold spider gears.",
        "The carrier frame is hidden. Watch the gold gears on the shaft. They orbit with the carrier and can spin on their own axis.",
        "The blue and red axles end in silver side gears. In the assembled unit, each meshes with both gold spider gears.",
      ][view] +
      " " +
      (v === 0
        ? "Going straight, the spiders don’t spin on their shaft. Both axles turn together."
        : `Turning ${v > 0 ? "right" : "left"}, the spiders spin, adding ${Math.abs(v)} rpm to the outside ${v > 0 ? "left" : "right"} axle and subtracting the same from the inside axle.`);
  }
  views.forEach(
    (b, i) =>
      (b.onclick = () => {
        view = i;
        selectView();
        views.forEach((x) => x.setAttribute("aria-pressed", x === b));
        describe();
      }),
  );
  $("#reset").onclick = selectView;
  slider.oninput = describe;
  document.querySelectorAll(".steer button").forEach(
    (b, i) =>
      (b.onclick = () => {
        slider.value = spec ? (spec.stops?.[i] ?? i * 50) : (i - 1) * 40;
        describe();
      }),
  );
  describe();
  const cycle = spec?.cycle;
  let stroke = Math.acos(1 - slider.value / 50);
  if (cycle) {
    paused = true;
    slider.oninput = () => {
      paused = true;
      playback();
      describe();
    };
    document
      .querySelectorAll(".steer button")
      .forEach((b) => b.addEventListener("click", slider.oninput));
  }
  function playback() {
    pause.textContent = paused ? (cycle ? "Cycle" : "Play") : "Pause";
  }
  playback();
  pause.onclick = () => {
    if (cycle) stroke = Math.acos(1 - slider.value / 50);
    paused = !paused;
    playback();
  };
  if (l.id === "motor" && !flat) {
    const step = document.createElement("button");
    step.textContent = "Step 15°";
    step.setAttribute(
      "aria-label",
      "Pause and turn shaft manually by 15 degrees",
    );
    step.onclick = () => {
      paused = true;
      playback();
      sim.step(slider.value < 50 ? -1 : 1);
    };
    rate.after(step);
  }
  rate.onclick = () => {
    slow = !slow;
    rate.textContent = slow ? "¼×" : "1×";
  };
  $(".panel").hidden = false;
  startSession(l, slider, views);
  addChallenge(l, slider);
  const watch = document.createElement("a");
  watch.href = permalink(l);
  watch.dataset.watch = l.id;
  watch.className = "watchLink";
  watch.innerHTML = icon("play") + "Watch video · 30s";
  $(".panel").append(watch);
  if (location.hash.startsWith("#model/")) $("#mode").click();

  let last = performance.now();
  function frame(now) {
    if (!modal.open || !canvas.isConnected) {
      sim.dispose();
      return;
    }
    if (cycle && !paused) {
      stroke += Math.min(0.1, (now - last) / 1000) * (slow ? 0.4 : 1.6);
      slider.value = 50 - 50 * Math.cos(stroke);
      describe();
    }
    sim.draw(
      Math.min(0.1, (now - last) / 1000),
      paused ? 0 : slow ? 0.18 : 0.72,
      slider.value / 100,
      (extra?.value || 0) / 100,
    );
    if (motor) {
      const v = slider.value / 100,
        t = sim.angle;
      if (endView && view === 2 && (drawnAngle !== t || drawnVoltage !== v)) {
        drawnAngle = t;
        drawnVoltage = v;
        endView.clearRect(0, 0, 420, 190);
        l.draw(endView, v, t);
      }
      const message =
        v === 0.5
          ? "Power off · No coil current or torque"
          : Math.abs(Math.cos(t)) < Math.sin(0.07)
            ? "Brush gap · No current. Momentum carries the coil."
            : flat || view === 2
              ? "Opposite forces twist the shaft " +
                (v > 0.5 ? "clockwise" : "anticlockwise")
              : view === 3
                ? "The split ring turns with the coil. Brushes stay fixed."
                : "Cyan current · " +
                  (v > 0.5
                    ? "Lower (+) to upper (−) brush"
                    : "Upper (+) to lower (−) brush");
      if (motorStatus.textContent !== message)
        motorStatus.textContent = message;
    }
    last = now;
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
