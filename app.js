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
        return `<article><a href="#${l.id}"><img src="${l.cover}.webp" alt=""><div class=meta><span>${icon(l.cat) + l.cat}</span> · ${icon("time")} ${l.minutes} min ${state.Completed.includes(l.id) ? icon("Completed") : ""}</div><h2>${l.title + icon("arrow")}</h2></a><button aria-label="Save ${l.title}" aria-pressed="${saved}" class="round ${saved ? "saved" : ""}" onclick="toggle('Saved','${l.id}')">${icon("Saved")}</button></article>`;
      })
      .join("") ||
    "<p>No lessons here yet. Try another filter or explore all lessons.</p>";
}
query.oninput = render;
function route() {
  const l = lessons.find((l) => "#" + l.id === location.hash);
  if (!l) {
    modal.close();
    category = "All";
    query.value = "";
    render();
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
