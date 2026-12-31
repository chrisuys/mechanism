const episodes = {
  suspension: [
    "suspension-bridge",
    "Adjust the sag of a suspension bridge and see how curved cables carry a steady deck load.",
    "Can you reduce horizontal pull from 1,200 to 600 kN per cable?",
  ],
  fridge: [
    "refrigeration-cycle",
    "Trace changing refrigerant pressure and phase through a refrigerator and locate the two heat exchangers.",
    "Can you locate the evaporator where liquid absorbs heat and boils?",
  ],
  generator: [
    "electric-generator",
    "Spin a magnet beside a copper coil and watch the induced AC voltage change with rotor speed.",
    "Can you produce 60 Hz with a single pole pair?",
  ],
  planet: [
    "planetary-gearbox",
    "Change which part of a planetary gearbox is locked to switch between forward speeds and reverse.",
    "Can you make the ring turn at −120 rpm?",
  ],
  jet: [
    "jet-engine",
    "Look inside a single-shaft turbojet and follow the flow from intake to nozzle.",
    "Can you shut off the fuel and stop both sets of blades?",
  ],
  turbo: [
    "turbocharger",
    "Follow the exhaust turbine and fresh air compressor, then open the wastegate to control boost.",
    "Can you reach 1 bar of boost?",
  ],
  bridge: [
    "bridge-loads",
    "Move a truck across a bridge and see how its weight shifts between the supports.",
    "Can you balance the truck load at 6 kN per support?",
  ],
  arm: [
    "robot-arm",
    "Coordinate the shoulder and elbow of a robot arm to move its wrist in a straight line.",
    "Can you bring the wrist exactly 50 cm from the shoulder?",
  ],
  piston: [
    "piston-and-crank",
    "Trace a crankpin’s circle and see how an engine turns straight piston travel into shaft rotation.",
    "Can you set the piston stroke to 80 mm?",
  ],
  belt: [
    "belt-drive",
    "Follow a moving belt between two pulleys and see why the larger wheel turns more slowly.",
    "Can you get 300 rpm from the silver pulley?",
  ],
  differential: [
    "car-differential",
    "See how two wheels on the same axle can turn at different speeds without dragging a tyre through a corner.",
    "Can you get the right wheel to 140 rpm while the carrier stays at 100?",
  ],
  pump: [
    "hydraulic-pump",
    "Follow the oil between the teeth and the casing to see how a pair of spinning gears drives a hydraulic system.",
    "Can you double the flow from 10 to 20 litres a minute?",
  ],
  motor: [
    "electric-motor",
    "Step through a brushed DC motor and see how a copper loop keeps spinning between two fixed magnets.",
    "Can you run the motor backwards at full speed?",
  ],
  gears: [
    "gear-ratios",
    "Follow the teeth of two meshing gears to see how a slower output gives a winch more lifting power.",
    "Can you make the silver gear turn at 150 rpm?",
  ],
  press: [
    "hydraulic-press",
    "Push one piston and watch the other rise. Find out how a hydraulic press trades distance for force.",
    "Can you raise the wide piston by exactly 10 mm?",
  ],
  field: [
    "magnetic-fields",
    "Move two magnetic poles apart and see how a compass follows the invisible field between them.",
    "Can you bring the two poles within 14 mm of each other?",
  ],
};
for (const lesson of additions)
  episodes[lesson.id] = [lesson.slug, lesson.text, lesson.challenge];
// Alternate topics in the same order as the launch calendar. Future clips append automatically.
const launchOrder =
  "differential jet motor arm pump suspension turbo bearing gas gears brake field geneva wind piston bridge solenoid rack fridge gripper planet joint generator yoke press cam spring belt lens lever".split(
    " ",
  );
const rank = (id) =>
  launchOrder.includes(id) ? launchOrder.indexOf(id) : launchOrder.length;
const clips = lessons
  .filter((l) => episodes[l.id])
  .sort((a, b) => rank(a.id) - rank(b.id));
const permalink = (l) => "/learn/" + episodes[l.id][0] + "/";
const selectedClip = () =>
  clips.findIndex(
    (l) => permalink(l).slice(0, -1) === location.pathname.replace(/\/$/, ""),
  );
const number = (n) => String(n).padStart(2, "0");
const localDay = () => {
  const d = new Date();
  return Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000;
};
function dailyList() {
  const start = localDay() % clips.length;
  return [...clips.slice(start), ...clips.slice(0, start)].slice(0, 3);
}
function saveStats() {
  localStorage.setItem("mechanism-stats", JSON.stringify(stats));
}
// Only enable the optional first-party analytics script on an opted-in deployment.
if (document.documentElement.dataset.analytics === "vercel") {
  window.va =
    window.va ||
    function () {
      (window.vaq = window.vaq || []).push(arguments);
    };
  const insights = document.createElement("script");
  insights.src = "/_vercel/insights/script.js";
  document.head.append(insights);
}
const stats = JSON.parse(localStorage.getItem("mechanism-stats") || "null") || {
  days: [],
  watched: [],
  history: [],
  events: {},
};
function record(action, id) {
  const key = id + "/" + action;
  if (action === "play") {
    if (stats.sessionUntil < Date.now() || !stats.sessionUntil)
      stats.visits = (stats.visits || 0) + 1;
    stats.sessionUntil = Date.now() + 1800000;
    stats.firstDay ??= localDay();
    if (localDay() === stats.firstDay + 7 && !stats.weekReturn) {
      stats.weekReturn = true;
      if (window.va) window.va("event", { name: "return_day_7" });
    }
  }
  stats.events[key] = (stats.events[key] || 0) + 1;
  if (action === "watched" && !stats.watched.includes(id))
    stats.watched.push(id);
  if (["watched", "lesson", "model", "complete"].includes(action)) {
    const day = localDay();
    if (!stats.days.includes(day)) stats.days.push(day);
    stats.history = [
      { id, action, day },
      ...stats.history.filter((x) => x.id !== id),
    ].slice(0, 20);
  }
  saveStats();
  if (window.va) window.va("event", { name: action, data: { lesson: id } });
}
function progressInfo() {
  let day = localDay(),
    streak = 0;
  if (!stats.days.includes(day)) day--;
  while (stats.days.includes(day--)) streak++;
  return `<div class=stats>${[
    [stats.watched.length, "Videos watched"],
    [state.Completed.length, "Lessons completed"],
    [streak, "Day streak"],
  ]
    .map(([n, label]) => `<div><b>${n}</b>${label}</div>`)
    .join("")}</div><p class=sub>Recent activity on this device</p>`;
}
function initFeed() {
  const feed = $("#feed");
  feed.innerHTML = `<div class=player>
 <video playsinline muted preload="metadata"></video>
 <div class=endcard hidden><small>YOUR TURN</small><h2></h2><button class="try" data-act="model">Try the challenge ${icon("arrow")}</button><button data-act="next">Next discovery ↓</button></div>
 <button class=bigplay aria-label=Play data-act=play hidden>${icon("play")}</button>
 <div class=transportBar>
 <button data-act=play aria-label="Play"></button><span id=elapsed>0:00</span>
 <input type=range aria-label="Seek video" min=0 max=30 value=0 step=".1">
 <span>0:30</span><button data-act=sound aria-label="Unmute"></button>
 </div></div>
 <div class=story><div class=eyebrow></div><h1></h1><p class=hook></p>
 <div class=choices><button class=try data-act=model>${icon("cube")} Explore in 3D ${icon("arrow")}</button>
 <button data-act=lesson class=study></button></div>
 <div class=tools><button data-act=save></button><button data-act=share aria-label="Share">${icon("share")}<span>Share</span></button><button class=read data-act=read aria-label="Read explanation">${icon("Library")}<span>Read</span></button></div>
 <div class=turns><button class=round data-act=prev aria-label="Previous video">↑</button><span></span><button class=round data-act=next aria-label="Next video">↓</button></div>
 </div><aside><div class=asidehead><h2>Up next</h2><a href="/#Library">Library ${icon("arrow")}</a></div><div class=queue></div></aside>`;
  const v = $("video"),
    bar = $(".transportBar input"),
    end = $(".endcard"),
    cover = $(".bigplay");
  let idx = -1,
    manual = false,
    played = false,
    muted = true,
    originY,
    ignore = false,
    lastWheel = 0;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  function l() {
    return clips[idx];
  }
  function update() {
    if (idx < 0) return;
    const lesson = l(),
      saved = state.Saved.includes(lesson.id),
      b = $("[data-act=save]");
    b.innerHTML =
      icon("Saved") + "<span>" + (saved ? "Saved" : "Save") + "</span>";
    b.classList.toggle("saved", saved);
    b.setAttribute("aria-pressed", saved);
    b.setAttribute("aria-label", saved ? "Unsave" : "Save");
    const step = Number(localStorage.getItem("session-v1-" + lesson.id));
    $(".study").innerHTML =
      icon("lesson") +
      (step >= 5 ? "Review" : step ? "Resume" : "Start") +
      " lesson <small>· " +
      lesson.minutes +
      " min</small>";
  }
  function playback() {
    const stopped = v.paused || v.ended;
    const b = $(".transportBar [data-act=play]");
    b.innerHTML = icon(stopped ? "play" : "pause");
    b.setAttribute(
      "aria-label",
      v.ended ? "Replay" : stopped ? "Play" : "Pause",
    );
    const sound = $("[data-act=sound]");
    sound.innerHTML = icon(v.muted ? "mute" : "audio");
    sound.setAttribute("aria-label", v.muted ? "Unmute" : "Mute");
    cover.hidden = !stopped || !end.hidden || !v.currentSrc;
  }
  function run() {
    if (
      feed.hidden ||
      modal.open ||
      manual ||
      !end.hidden ||
      document.hidden ||
      idx < 0
    )
      return;
    v.play().catch((err) => {
      if (err.name === "NotAllowedError" && !v.muted) {
        v.muted = muted = true;
        run();
      } else playback();
    });
  }
  function play() {
    if (!v.paused && !v.ended) {
      manual = true;
      v.pause();
    } else {
      if (!end.hidden || v.ended) v.currentTime = 0;
      end.hidden = true;
      manual = false;
      run();
    }
  }
  v.onerror = () => {
    notice("Video unavailable. You can still try the model.");
    cover.hidden = false;
  };
  v.onplay = playback;
  v.onpause = playback;
  v.onloadeddata = playback;
  v.onplaying = () => {
    if (!played) {
      record("play", l().id);
      played = true;
    }
  };
  v.onended = () => {
    end.hidden = false;
    playback();
    if (
      Array.from(
        { length: v.played.length },
        (_, i) => v.played.end(i) - v.played.start(i),
      ).reduce((a, b) => a + b, 0) >=
      v.duration * 0.9
    )
      record("watched", l().id);
  };
  v.ontimeupdate = () => {
    const s = v.currentTime || 0;
    $("#elapsed").textContent = "0:" + number(Math.floor(s));
    bar.value = s;
    bar.style.setProperty("--played", (s / 30) * 100 + "%");
  };
  bar.oninput = () => {
    v.currentTime = +bar.value;
    end.hidden = true;
    playback();
  };
  function select(n, changeUrl = true) {
    idx = (n + clips.length) % clips.length;
    const item = l(),
      [, hook, challenge] = episodes[item.id];
    if (changeUrl) history.replaceState(null, "", permalink(item));
    const canonical = $("link[rel=canonical]");
    if (canonical) canonical.href = permalink(item);
    document.title = item.title + " · Mechanism";
    v.pause();
    manual = reduced;
    played = false;
    end.hidden = true;
    cover.hidden = true;
    v.poster = "/media/" + item.id + ".webp";
    v.muted = muted;
    v.src = "/media/" + item.id + ".mp4";
    v.setAttribute("aria-label", item.title + " · 30 seconds, captioned");
    v.innerHTML = `<track kind="captions" srclang="en" label="English" src="/media/${item.id}.vtt">`;
    $(".endcard h2").textContent = challenge;
    $(".story h1").textContent = item.title;
    $(".hook").textContent = hook;
    $(".eyebrow").innerHTML = icon(item.cat) + item.cat + "<em>•</em> 30 sec";
    $(".turns span").textContent =
      number(idx + 1) + " / " + number(clips.length);
    $(".queue").innerHTML = Array.from(
      { length: clips.length - 1 },
      (_, i) => clips[(idx + 1 + i) % clips.length],
    )
      .map(
        (other) =>
          `<a href="${permalink(other)}" data-watch="${other.id}"><img loading="lazy" src="/${other.cover}.webp" alt=""><div>${other.title}<small>${other.cat} · 30 sec</small></div></a>`,
      )
      .join("");
    update();
    v.ontimeupdate();
    playback();
    run();
  }
  function move(n) {
    select(idx + n);
    if (!reduced)
      v.animate(
        [
          { transform: "translateY(" + n * 24 + "%)", opacity: 0.25 },
          { transform: "translateY(0)", opacity: 1 },
        ],
        { duration: 250, easing: "ease-out" },
      );
  }
  async function share() {
    const item = l(),
      url = location.origin + permalink(item);
    try {
      if (navigator.share)
        await navigator.share({ title: item.title + " · Mechanism", url });
      else {
        await navigator.clipboard.writeText(url);
        notice("Link copied");
      }
      record("share", item.id);
    } catch (e) {
      if (e.name !== "AbortError") prompt("Copy the lesson link", url);
    }
  }
  feed.onclick = (e) => {
    const b = e.target.closest("[data-act]");
    if (!b) return;
    const id = l().id;
    switch (b.dataset.act) {
      case "play":
        play();
        break;
      case "next":
        move(1);
        break;
      case "prev":
        move(-1);
        break;
      case "save":
        toggle("Saved", id);
        if (state.Saved.includes(id)) record("save", id);
        update();
        break;
      case "share":
        share();
        break;
      case "read":
        openReading(l());
        break;
      case "sound":
        muted = v.muted = !v.muted;
        playback();
        if (v.paused && end.hidden) play();
        break;
      case "model":
        location.hash = "model/" + id;
        break;
      case "lesson":
        location.hash = id;
        break;
    }
  };
  v.onclick = () => {
    if (!ignore) play();
  };
  feed.addEventListener(
    "touchstart",
    (e) => {
      ignore = false;
      originY = e.target === bar ? null : e.touches[0].clientY;
    },
    { passive: true },
  );
  feed.addEventListener(
    "touchend",
    (e) => {
      if (originY == null || e.touches.length) return;
      const dy = e.changedTouches[0].clientY - originY;
      if (Math.abs(dy) > 52) {
        ignore = true;
        move(dy < 0 ? 1 : -1);
        setTimeout(() => (ignore = false), 350);
      }
    },
    { passive: true },
  );
  feed.addEventListener(
    "wheel",
    (e) => {
      if (e.ctrlKey || Math.abs(e.deltaY) < 16 || innerHeight < 600) return;
      e.preventDefault();
      if (performance.now() - lastWheel > 650) {
        lastWheel = performance.now();
        move(e.deltaY > 0 ? 1 : -1);
      }
    },
    { passive: false },
  );
  document.addEventListener("keydown", (e) => {
    if (
      feed.hidden ||
      modal.open ||
      e.target.matches("input,button,a") ||
      e.altKey ||
      e.metaKey
    )
      return;
    if (["ArrowUp", "ArrowDown", " "].includes(e.key)) {
      e.preventDefault();
      if (e.key === " ") play();
      else move(e.key === "ArrowUp" ? -1 : 1);
    }
  });
  document.addEventListener("visibilitychange", () =>
    document.hidden ? v.pause() : run(),
  );
  return {
    pause: () => v.pause(),
    replay() {
      manual = false;
      end.hidden = true;
      v.currentTime = 0;
      run();
    },
    show(n) {
      if (n !== idx || idx < 0) select(Math.max(0, n), false);
      else {
        document.title = l().title + " · Mechanism";
        update();
        run();
      }
    },
    get index() {
      return idx;
    },
  };
}
let noteTimer;
function notice(t) {
  const el = $("#toast");
  el.textContent = t;
  el.hidden = false;
  clearTimeout(noteTimer);
  noteTimer = setTimeout(() => (el.hidden = true), 2300);
}
function openReading(l) {
  player.pause();
  modal.className = "reading";
  modal.setAttribute("aria-label", l.title);
  $("#lesson").innerHTML =
    `<footer><strong>${l.cat}</strong><button class=round aria-label=Close onclick="modal.close()">${icon("close")}</button></footer><h2>${l.title}</h2><p>${l.text}</p><h3>Try it yourself</h3><p>${episodes[l.id][2]}</p><button class=try>Explore in 3D ${icon("arrow")}</button>`;
  $("#lesson .try").onclick = () => {
    location.hash = "model/" + l.id;
  };
  modal.showModal();
}

function addChallenge(lesson, slider) {
  const challenges = {
    suspension: [
      50,
      "Doubling sag halves the horizontal pull. Total cable tension falls by less because the vertical load remains.",
    ],
    fridge: [
      100,
      "The cold evaporator takes in heat. Refrigerant leaves as low-pressure vapor.",
    ],
    generator: [
      100,
      "3,600 turns per minute gives 60 revolutions per second and 60 AC cycles per second.",
    ],
    planet: [
      100,
      "The carrier is fixed. The ring now turns opposite the sun at one third of its speed.",
    ],
    jet: [
      0,
      "Both sets of blades stop together in this model. A real rotor coasts down and can keep turning in moving air.",
    ],
    turbo: [
      50,
      "One bar above ambient. More bypass means less exhaust power at the turbine.",
    ],
    bridge: [50, "At the center, each support carries half the 12 kN load."],
    arm: [
      100,
      "The two links form a triangle with a 50 cm base. The wrist is halfway back.",
    ],
    piston: [
      100,
      "The pin circles 40 mm from the shaft center, giving an 80 mm stroke.",
    ],
    belt: [
      100,
      "The 600 rpm driver turns the larger pulley at half speed, or 300 rpm.",
    ],
    differential: [
      -40,
      "The right wheel gains 40 rpm while the left loses 40. Their average stays at 100.",
    ],
    pump: [
      100,
      "At 2,000 rpm, each turn still moves 10 mL. That gives you 20 L/min.",
    ],
    motor: [
      0,
      "At −12 V the current reverses. The motor now runs backwards at full speed.",
    ],
    gears: [
      100,
      "The 12-tooth driver turns at 300 rpm, so the 24-tooth gear turns at 150 rpm.",
    ],
    press: [
      50,
      "40 mm down gives 10 mm up because the wide piston has four times the area.",
    ],
    field: [
      0,
      "The poles are 14 mm apart. The lines bunch together as the field strengthens.",
    ],
  };
  if (lesson.lab) challenges[lesson.id] = [lesson.goal, lesson.why];
  if (!challenges[lesson.id]) return;
  const [goal, why] = challenges[lesson.id];
  const challenge = document.createElement("div");
  challenge.className = "challenge";
  challenge.setAttribute("role", "status");
  challenge.textContent = episodes[lesson.id][2];
  $("#controls").before(challenge);
  function check() {
    if (
      $(".panel").dataset.mode !== "free" ||
      (lesson.id === "turbo"
        ? +slider.value * (100 - Number($(".extra input").value)) !== 5000
        : !(
            labs[lesson.id]?.matches?.(+slider.value, goal) ??
            +slider.value === goal
          )) ||
      challenge.classList.contains("good")
    )
      return;
    challenge.classList.add("good");
    challenge.textContent = "Solved! " + why;
    record("challenge", lesson.id);
  }
  slider.addEventListener("change", check);
  $(".extra input")?.addEventListener("change", check);
  document
    .querySelectorAll(".steer button")
    .forEach((b) => b.addEventListener("click", check));
}
