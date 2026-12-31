// Run from the project root after generating the library pages and video files.
const fs = require("node:fs");
const assert = require("node:assert/strict");
const vm = require("node:vm");
const read = (file) => fs.readFileSync(file, "utf8");
const catalog = ["lessons", "library", "labs", "sessions"].map((file) =>
  read(file + ".js"),
);
catalog.push(read("discover.js").split("const permalink")[0]);
const { lessons, additions, clips, episodes, labs, sessions } =
  vm.runInNewContext(
    catalog.join("\n") +
      "\n;({lessons,additions,clips,episodes,labs,sessions})",
  );
const unique = (values) => assert.equal(new Set(values).size, lessons.length);
unique(lessons.map((l) => l.id));
unique(lessons.map((l) => l.cover));
unique(clips.map((l) => episodes[l.id][0]));
const sitemap = read("sitemap.xml");
for (const l of lessons) {
  const { id } = l;
  const [slug] = episodes[id];
  const path = "learn/" + slug + "/";
  assert(sitemap.includes("/" + path + "<"), slug);
  const page = read(path + "index.html");
  assert(page.includes("/media/" + id + ".mp4"), id);
  assert(page.includes('src="/library.js"'), id);
  for (const file of [
    l.cover + ".webp",
    ...["mp4", "webp", "vtt"].map((ext) => "media/" + id + "." + ext),
  ]) {
    assert(fs.statSync(file).size > 0, file);
  }
  assert.equal(sessions[id].length, 5, id);
}
for (const l of additions) {
  const lab = labs[l.id],
    steps = sessions[l.id];
  for (let i = 0; i <= 100; i += lab.step || 1) {
    const values = lab.meters(i);
    assert.equal(values.length, 3, l.id);
    assert(!/NaN|Infinity|undefined/.test(values.join()), l.id);
  }
  for (const i of [0, 3, 4]) {
    const q = steps[i];
    assert(q.choices[q.answer] && q.why && (!i || q.hint), l.id);
  }
  assert.notEqual(steps[1].target, lab.start, l.id);
  assert.notEqual(steps[1].target, steps[2].target, l.id);
  assert(
    [1, 2].some((i) => steps[i].target === l.goal),
    l.id,
  );
  for (const i of [1, 2]) assert(lab.presets[steps[i].target / 50], l.id);
}
console.log(lessons.length + " lessons validated");
