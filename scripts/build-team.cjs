"use strict";
/** Render a consistent text-only team in Korean and English. No portrait assets. */
const fs = require("node:fs");
const path = require("node:path");
const assert = require("node:assert/strict");
const root = path.resolve(__dirname, "..");
const publicRoot = path.join(root, "public");
const team = JSON.parse(fs.readFileSync(path.join(root, "content/team.json"), "utf8"));
const esc = value => String(value).replace(/[&<>"']/g, c => ({"&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;"}[c]));
const files = ["index.html", "people/index.html", "en/index.html", "en/people/index.html"];
assert.equal(team.length, 4, "Exactly four approved team members are expected");
for (const item of team) {
  assert(/^[a-z][a-z0-9-]*$/.test(item.id), "Invalid member id");
  assert(item.name && item.role.length === 2 && item.intro.length === 2 && item.focus.length === 2, "Missing bilingual content");
  assert(Array.isArray(item.bio) && item.bio.every(x => x.length === 2), "Missing bilingual biography");
  assert(!Object.hasOwn(item, "photo"), "Member photographs are excluded by request");
}
for (const rel of files) {
  const file = path.join(publicRoot, rel);
  const lang = rel.startsWith("en/") ? 1 : 0;
  const full = rel.endsWith("people/index.html");
  const heading = full ? "h2" : "h3";
  const cards = team.map((person, index) => {
    const bio = full ? `<ul class="person-bio">${person.bio.map(x => `<li>${esc(x[lang])}</li>`).join("")}</ul>` : "";
    return `<article class="person${full ? " person-full" : ""}" id="${esc(person.id)}">` +
      `<div class="person-top"><span class="person-number">${String(index+1).padStart(2,"0")}</span><span class="tiny-label">${esc(person.discipline)}</span></div>` +
      `<div class="person-identity"><${heading}>${esc(person.name)}</${heading}><p class="person-role">${esc(person.role[lang])}</p></div>` +
      `<p class="person-description">${esc(person.intro[lang])}</p>${bio}<p class="person-focus">${esc(person.focus[lang])}</p></article>`;
  }).join("\n");
  const replacement = `<!-- ROBUD_TEAM_START -->\n<div class="people-grid${full ? " full" : ""}">${cards}</div>\n<!-- ROBUD_TEAM_END -->`;
  const source = fs.readFileSync(file, "utf8");
  const marker = /<!-- ROBUD_TEAM_START -->[\s\S]*?<!-- ROBUD_TEAM_END -->/g;
  assert.equal((source.match(marker) || []).length, 1, `Missing or duplicate team marker: ${rel}`);
  fs.writeFileSync(file, source.replace(marker, replacement));
}
console.log("Rendered four text-only team profiles on KO/EN home and People pages.");
