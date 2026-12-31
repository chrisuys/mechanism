const fs = require("fs"),
  vm = require("vm");
const read = (p) => fs.readFileSync(p, "utf8");
const source = read("index.html");
const { lessons, episodes } = vm.runInNewContext(
  read("lessons.js") +
    "\n" +
    read("library.js") +
    "\n" +
    read("discover.js").split("const clips")[0] +
    "\n;({lessons,episodes})",
);
const site = "https://mechanism-chi.vercel.app";
const urls = [site + "/"];
for (const l of lessons) {
  if (!episodes[l.id]) continue;
  const [slug, desc] = episodes[l.id],
    dir = "learn/" + slug;
  const url = site + "/" + dir + "/";
  urls.push(url);
  const tags = `<title>${l.title} · Mechanism</title>
 <meta name="description" content="${desc}">
 <link rel="canonical" href="${url}">
 <meta property="og:title" content="${l.title} · Mechanism">
 <meta property="og:description" content="${desc}">
 <meta property="og:image" content="${site}/${l.cover}.webp">
 <meta property="og:url" content="${url}">`;
  const html = source
    .replace(/<title>[\s\S]+?<\/title>/, tags)
    .replace(
      '<div id="feed" hidden></div>',
      `<div id="feed"><div class="player"><video controls playsinline preload="none" poster="/media/${l.id}.webp" src="/media/${l.id}.mp4"></video></div><div class="story"><h1>${l.title}</h1><p>${l.text}</p></div></div>`,
    );
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(dir + "/index.html", html);
}
fs.writeFileSync(
  "sitemap.xml",
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
    urls.map((url) => "<url><loc>" + url + "</loc></url>").join("") +
    "</urlset>",
);
