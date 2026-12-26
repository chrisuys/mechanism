const paths = {
  Explore: "M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M16 8l-3 5-5 3 3-5z",
  Saved: "M5 21V4q0-2 2-2h10q2 0 2 2v17l-7-5z",
  Completed: "M21 12a9 9 0 1 1-9-9h3M9 11l3 3 9-10",
  Search: "M16 16l6 6M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0",
  All: "M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z",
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
$("#search").onclick = () => {
  query.hidden = !query.hidden;
  query.value = "";
  render();
  query.focus();
};
const tabs = ["Explore", "Saved", "Completed"];
let category = "All",
  state = JSON.parse(localStorage.mechanism || '{"Saved":[],"Completed":[]}');
function toggle(key, id) {
  const list = state[key];
  if (list.includes(id)) list.splice(list.indexOf(id), 1);
  else list.push(id);
  localStorage.mechanism = JSON.stringify(state);
  render();
}
let currentTab = tabs.includes(location.hash.slice(1))
  ? location.hash.slice(1)
  : tabs[0];
function render() {
  const tab = currentTab;
  $("nav").innerHTML = tabs
    .map(
      (t) =>
        `<a class="${tab === t ? "active" : ""}" href="#${t}">${icon(t) + t}</a>`,
    )
    .join("");
  $("h1").textContent = tab + " lessons";
  $("section").innerHTML = ["All", ...new Set(lessons.map((l) => l.cat))]
    .map(
      (c) =>
        `<button class="${category === c ? "active" : ""}" onclick="category='${c}';render()">${icon(c) + c}</button>`,
    )
    .join("");
  $("#grid").innerHTML =
    lessons
      .filter(
        (l) =>
          (tab === "Explore" || state[tab].includes(l.id)) &&
          (category === "All" || category === l.cat) &&
          (l.title + " " + l.cat)
            .toLowerCase()
            .includes(query.value.trim().toLowerCase()),
      )
      .map((l) => {
        const saved = state.Saved.includes(l.id);
        const step = Number(localStorage.getItem("session-v1-" + l.id));
        return `<article><a href="#${l.id}"><img src="${l.cover}.webp" alt=""><div class=meta><span>${icon(l.cat) + l.cat}</span> · ${icon("time")} ${l.minutes} min ${step > 0 && step < 5 ? "· Resume" : ""} ${state.Completed.includes(l.id) ? icon("Completed") : ""}</div><h2>${l.title + icon("arrow")}</h2></a><button aria-label="Save ${l.title}" aria-pressed="${saved}" class="round ${saved ? "saved" : ""}" onclick="toggle('Saved','${l.id}')">${icon("Saved")}</button></article>`;
      })
      .join("") ||
    "<p>No lessons here yet. Try another filter or explore all lessons.</p>";
}
query.oninput = render;
function route() {
  modal.classList.remove("lab");
  delete modal.dataset.lab;
  const l = lessons.find((l) => "#" + l.id === location.hash);
  if (!l) {
    modal.close();
    category = "All";
    query.value = "";
    render();
    return;
  }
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
  render();
  modal.classList.remove("lab");
  delete modal.dataset.lab;
  if (lessons.some((l) => "#" + l.id === location.hash))
    history.replaceState(null, "", location.pathname + "#" + currentTab);
};
onhashchange = () => {
  if (tabs.includes(location.hash.slice(1)) || !location.hash)
    currentTab = location.hash.slice(1) || tabs[0];
  route();
};
render();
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
    slider.value = spec.start;
    slider.setAttribute("aria-label", spec.units);
    $(".panel small").textContent = spec.foot;
    document
      .querySelectorAll(".steer button")
      .forEach((b, i) => (b.textContent = spec.presets[i]));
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
    if (l.static && l.id !== "press") $(".transport").hidden = true;
    const replacement = document.createElement("canvas");
    replacement.width = 840;
    replacement.height = 380;
    replacement.setAttribute("aria-label", l.title + " diagram");
    canvas.replaceWith(replacement);
    canvas = replacement;
    $(".stage").classList.add("flat");
    $(".views").hidden = true;
    $("#reset").hidden = true;
    let phase = 0;
    const ctx = canvas.getContext("2d");
    ctx.scale(2, 2);
    sim = {
      focus() {},
      dispose() {},
      draw(dt, speed, bias) {
        const v = l.id === "differential" ? bias + 0.5 : bias;
        phase += dt * speed * (l.speed ? l.speed(v) : 1);
        ctx.clearRect(0, 0, 420, 190);
        l.draw(ctx, v, phase);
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
  function describe() {
    const v = +slider.value;
    if (spec) {
      const values = spec.meters(v);
      document
        .querySelectorAll(".meters b")
        .forEach((b, i) => (b.textContent = values[i]));
      $("#explain").textContent = spec.notes[view];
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
        sim.focus(i);
        views.forEach((x) => x.setAttribute("aria-pressed", x === b));
        describe();
      }),
  );
  $("#reset").onclick = () => sim.focus(view);
  slider.oninput = describe;
  document.querySelectorAll(".steer button").forEach(
    (b, i) =>
      (b.onclick = () => {
        slider.value = spec ? i * 50 : (i - 1) * 40;
        describe();
      }),
  );
  describe();
  const press = l.id === "press";
  let stroke = Math.acos(1 - slider.value / 50);
  if (press) {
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
    pause.textContent = paused ? (press ? "Cycle" : "Play") : "Pause";
  }
  playback();
  pause.onclick = () => {
    if (press) stroke = Math.acos(1 - slider.value / 50);
    paused = !paused;
    playback();
  };
  if (l.id === "motor" && !flat) {
    const step = document.createElement("button");
    step.textContent = "+15°";
    step.setAttribute(
      "aria-label",
      "Pause and turn shaft manually by 15 degrees",
    );
    step.onclick = () => {
      paused = true;
      playback();
      sim.step();
    };
    rate.after(step);
  }
  rate.onclick = () => {
    slow = !slow;
    rate.textContent = slow ? "¼×" : "1×";
  };
  $(".panel").hidden = false;
  startSession(l, slider, views);
  let last = performance.now();
  function frame(now) {
    if (!modal.open || !canvas.isConnected) {
      sim.dispose();
      return;
    }
    if (press && !paused) {
      stroke += Math.min(0.1, (now - last) / 1000) * (slow ? 0.4 : 1.6);
      slider.value = 50 - 50 * Math.cos(stroke);
      describe();
    }
    sim.draw(
      Math.min(0.1, (now - last) / 1000),
      paused ? 0 : slow ? 0.18 : 0.72,
      slider.value / 100,
    );
    last = now;
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
