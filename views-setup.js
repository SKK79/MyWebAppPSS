// School Setup: Academic Years, Plan and Add-ons, Classes & Faculties (sample data only)
(() => {
const FAC = ["School K-10", "Management (+2)", "Science (+2)", "Education (+2)", "Humanities (+2)", "Law (+2)"];
const ADDONS = `AI Assistant|Questions about the school's own data, answered inside the app.
Health Room|The nurse's visits, medicines, class health work and the monthly report.
Payroll|Salary sheets, payslips, tax and the bank list for every teacher type.
Papers and Grids|Question papers, specification grids and marking from photos.
Messages to Parents|Absence, fee and result messages in the app, by SMS and WhatsApp. SMS is bought apart.
Local Government|The class 8 exam together with the municipality.
Groups and Chat|Class groups and one-to-one chat between staff and families, with photos and files.
School Store and Labs|Stock of everything: receiving, giving out, labs, requests and stock checks.
School Website|A website for the school at its own address, filled from the app, with admission and jobs.
Canteen|Menu, orders from the app, the counter, tables and the daily accounts.
Free Midday Meals|The register of children fed each day, costs, money received and the monthly report.`.split("\n").map(l => l.split("|"));

// sample records, added only the first time
if (!STATE.faculties) STATE.faculties = FAC.map((name, i) => ({ id: i + 1, name, active: true }));
if (!STATE.academicYears) STATE.academicYears = FAC.flatMap((faculty, i) => [["2083/84", "2026-08-04", "2027-08-03"], ["2082/83", "2025-06-30", "2026-06-30"]].map(([name, start, end], n) => ({ id: 100 - n * 10 - i, name, faculty, start, end })));
if (!STATE.setupClasses) {
  const k10 = ["X", "IX", "VIII", "VII", "VI", "V", "IV", "III", "II", "I", "UKG", "LKG"].flatMap((r, i) => ["A", "B"].map(section => ({ name: `${r}-${section}`, cls: r.endsWith("KG") ? r : String(10 - i), section, faculty: FAC[0] })));
  const plus2 = FAC.slice(1).flatMap(faculty => ["11", "12"].map(cls => ({ name: `${faculty.split(" ")[0]}-${cls}`, cls, section: "A", faculty })));
  STATE.setupClasses = [...k10, ...plus2].map((c, i) => ({ ...c, room: String(101 + i), teacher: `Sample Teacher ${i + 1}`, order: i + 1, active: true }));
}
saveState(STATE);

const ui = { q: "", fac: "All", inactive: false, tab: "classes", form: null, edit: null, by: null, dir: 1 };
const isSuper = () => STATE.activeProfileId === "principal";
const bs = ad => {
  const N = window.NepaliDate?.default || window.NepaliDate;
  try { return ad && N ? new N(new Date(ad + "T12:00")).format("D MMMM YYYY") + " BS" : ""; } catch { return ""; }
};
const btn = (label, call, cls = "") => `<button type="button" class="sd-btn ${cls}" onclick="SU.${call}">${label}</button>`;
const wrap = h => `<div class="sd-page"><div class="ra-wrap">${h}</div></div>`;
const head = (title, text, label) => `<div class="ra-bar"><div><h2>${title}</h2><p class="sd-muted">${text}</p></div>${isSuper() ? btn("＋ " + label, "open(true)", "is-on") : ""}</div>`;
const pick = (list, cur, first) => (first ? `<option value="${first[0]}">${first[1]}</option>` : "") + list.map(x => `<option ${x === cur ? "selected" : ""}>${esc(x)}</option>`).join("");
const facNames = () => STATE.faculties.map(f => f.name);

// kind -> [records, [column title, key, cell]]
const TABLES = {
  years: () => [STATE.academicYears.filter(y => ui.fac === "All" || y.faculty === ui.fac), [["Academic year", "name"], ["Faculty", "faculty"], ["Start date", "start", y => `${bs(y.start)} <small class="sd-muted">${y.start} AD</small>`], ["End date", "end", y => `${bs(y.end)} <small class="sd-muted">${y.end} AD</small>`], ["Id", "id"], ...(isSuper() ? [["Actions", "", y => icons("academicYears", y)]] : [])]],
  classes: () => [STATE.setupClasses, [["Name", "name", c => `<b>${esc(c.name)}</b> ${status(c, "setupClasses", "Active", "Inactive")}`], ["Class", "cls"], ["Section", "section"], ["Room", "room"], ["Faculty", "faculty"], ["Class teacher", "teacher"], ["Order", "order"], ...(isSuper() ? [["Actions", "", c => icons("setupClasses", c)]] : [])]],
  faculties: () => [STATE.faculties, [["Name", "name"], ["Active", "active", f => status(f, "faculties", "Yes", "No")], ["Id", "id"], ...(isSuper() ? [["Actions", "", f => icons("faculties", f)]] : [])]]
};
const icons = (key, x) => {
  const i = STATE[key].indexOf(x), name = esc(key === "academicYears" ? `${x.name} ${x.faculty}` : x.name);
  return `<button type="button" class="sd-btn" title="Edit" aria-label="Edit ${name}" onclick="SU.edit(${i})">✏️</button> <button type="button" class="sd-btn sm-stop" title="Delete" aria-label="Delete ${name}" onclick="SU.remove('${key}',${i})">🗑️</button>`;
};
const status = (x, key, yes, no) => `<button type="button" class="ra-tag" onclick="SU.toggle('${key}',${STATE[key].indexOf(x)})">● ${x.active ? yes : no}</button>`;
const table = kind => {
  const [all, cols] = TABLES[kind]();
  const list = all.filter(x => (ui.inactive || x.active !== false) && Object.values(x).join(" ").toLowerCase().includes(ui.q.toLowerCase()));
  if (ui.by) list.sort((a, b) => ui.dir * String(a[ui.by]).localeCompare(String(b[ui.by]), undefined, { numeric: true }));
  return `<p class="sd-muted">${list.length} ${kind === "years" ? "academic years" : kind}</p><table class="ra-table"><thead><tr>${cols.map(([t, k]) => !k ? `<th>${t}</th>` : `<th><button type="button" class="ra-name" onclick="SU.sort('${k}')">${t} ${ui.by === k ? (ui.dir > 0 ? "▲" : "▼") : "↕"}</button></th>`).join("")}</tr></thead><tbody>${list.map(x => `<tr>${cols.map(([, k, cell]) => `<td>${cell ? cell(x) : esc(x[k])}</td>`).join("")}</tr>`).join("")}</tbody></table>`;
};
const listing = (kind, noun, extra) => `<div class="ra-bar"><input class="sd-btn ra-search" style="flex:1" type="search" aria-label="Search ${noun}" placeholder="🔍 Search ${noun}" value="${esc(ui.q)}" oninput="SU.search('${kind}',this.value)" />${extra}</div><div class="sf-card ra-scroll" id="su-table">${table(kind)}</div>`;

const field = (label, control, note = "") => `<label class="ad-field"><span>${label} *</span>${control}${note}</label>`;
const text = (name, type = "text", more = "") => `<input class="sd-btn" name="${name}" type="${type}" required ${more} />`;
const select = (name, list, first) => `<select class="sd-btn" name="${name}" required>${pick(list, "", ["", first])}</select>`;
const date = (name, label) => (ui.edit === null ? field : input)(label + " (AD)", text(name, "date", `onchange="this.nextElementSibling.textContent=SU.bs(this.value)||'No BS date for this day'"`), `<small class="sd-muted">Pick the English (AD) date. The BS date shows here.</small>`);
const box = (title, body) => `<section class="sf-card su-card"><h3>${title}</h3>${body}</section>`;
const input = (label, control, note = "", req = false) => `<label class="ad-field"><span>${label}${req ? ' <em class="pc-req">*</em>' : ""}</span>${control}${note ? `<small class="sd-muted">${note}</small>` : ""}</label>`;
const active = what => `<label class="su-active"><input type="checkbox" name="active" checked /><span><b>Active</b><small class="sd-muted">An inactive ${what} is hidden everywhere except the ${what} list.</small></span></label>`;
const FORMS = {
  years: ["Academic years", "Add academic year", "Create a session for one faculty and set when it starts and ends.", () => box("Academic year", `<div class="ad-grid">${(ui.edit === null ? field("Faculty", select("faculty", facNames(), "Select faculty")) : input("Faculty", `<select class="sd-btn" name="faculty" disabled>${pick(facNames(), "")}</select>`, "Cannot be changed after the academic year is created.")) + input("Academic year name", text("name"), "", true) + date("start", "Start date") + date("end", "End date")}</div>`)],
  classes: ["Classes", "Add class", "Set the class, its teacher, room and place in the lists.", () => {
    const lock = ui.edit === null ? "" : "disabled", why = lock ? "Cannot be changed after the class is created." : "";
    return box("Class", input("Class name", text("name"), "", true) + `<div class="ad-grid">${
      input("Class", `<select class="sd-btn" name="cls" required ${lock}>${pick(["LKG", "UKG", ..."1 2 3 4 5 6 7 8 9 10 11 12".split(" ")], "", ["", "Select class"])}</select>`, why) +
      input("Section", `<input class="sd-btn" name="section" maxlength="3" />`, "At most 3 characters.") +
      input("Faculty", `<select class="sd-btn" name="faculty" required ${lock}>${pick(facNames(), "", ["", "Select faculty"])}</select>`, why) +
      input("Class teacher", `<select class="sd-btn" name="teacher">${pick(sfList().map(p => p.name), "", ["", "No class teacher"])}</select>`)}</div>`) +
      box("Room and order", `<div class="ad-grid">${input("Room name", `<input class="sd-btn" name="room" />`) + input("Display order", `<input class="sd-btn" name="order" type="number" min="0" />`, "Position in class lists. Left empty it is saved as 0.")}</div>${active("class")}`);
  }],
  faculties: ["Faculties", "Add faculty", "Rename this faculty or switch it on or off.", () => box("Faculty", input("Faculty name", text("name"), "", true) + active("faculty"))]
};
const form = kind => {
  const [back, title, about, body] = FORMS[kind], editing = ui.edit !== null;
  return wrap(`<div class="su-form">${btn("← " + back, "open(false)", "sf-back")}<h2>${editing ? title.replace("Add", "Edit") + (kind === "years" ? " " + esc(STATE.academicYears[ui.edit].name) : "") : title}</h2><p class="sd-muted">${kind === "faculties" && !editing ? "Name the new faculty." : kind === "years" && editing ? "Change the name or the start and end dates of this session." : about}</p><form onsubmit="SU.save(event,'${kind}')">${body()}<section class="sf-card su-foot">${btn("Close", "open(false)")}<button class="sd-btn is-on">Save</button></section></form></div>`);
};

window.VIEWS["setup-years"] = () => ui.form === "years" ? form("years") : wrap(head("Academic years", "The sessions of each faculty, with the dates they start and end.", "Add academic year") +
  listing("years", "academic years", `<select class="sd-btn" aria-label="Faculty" onchange="SU.faculty(this.value)">${pick(facNames(), ui.fac, ["All", "🏛 All faculties"])}</select>`));
window.VIEWS["setup-classes"] = () => {
  const t = ui.tab;
  if (ui.form === t) return form(t);
  return wrap(`<div class="sf-tabs">${["classes", "faculties"].map(k => `<button type="button" class="${k === t ? "is-on" : ""}" onclick="SU.tab('${k}')">${k === "classes" ? "Classes" : "Faculties"}</button>`).join("")}</div>` +
    (t === "classes" ? head("Classes", "Each class and section, with its room and class teacher.", "Add class") : head("Faculties", "The levels or streams of the institute. Classes and academic years belong to a faculty.", "Add faculty")) +
    listing(t, t, btn(ui.inactive ? "Hide inactive" : "Show inactive", "inactive()")));
};
window.VIEWS["setup-plans"] = () => wrap(`<h2>Plan and Add-ons</h2><p class="sd-muted">What your school pays for the app, and the extra parts you can add. Sample figures only.</p>
  <section class="sf-card ra-bar"><div><small class="sd-muted">Your plan</small><h3>My School Basic (sample)</h3>Paid by the year. This term ends on 2084-09-11 BS.</div><div><small class="sd-muted">Your next bill</small><h2>Rs 10,000 <small>a year</small></h2></div></section>
  <div class="pc-grid">${ADDONS.map(([name, about], i) => { const on = STATE.addons?.[name] !== false; return `<section class="sf-card sm-2fa"><div><b>${name}</b><small class="sd-muted">${about}</small>${on ? "On" : "Off"}. Not on your bill.</div><input type="checkbox" role="switch" aria-label="${name}" ${on ? "checked" : ""} ${isSuper() ? "" : "disabled"} onchange="SU.addon(${i},this.checked)" /></section>`; }).join("")}</div>`);

const KEYS = { years: "academicYears", classes: "setupClasses", faculties: "faculties" };
const draw = () => {
  document.getElementById("main-content").innerHTML = VIEWS[here]();
  if (ui.form && ui.edit !== null) for (const [name, value] of Object.entries(STATE[KEYS[ui.form]][ui.edit])) {
    const el = document.querySelector(`#main-content form [name="${name}"]`);
    if (!el) continue;
    if (el.tagName === "SELECT" && ![...el.options].some(o => o.value === String(value))) el.add(new Option(value));
    if (el.type === "checkbox") el.checked = value !== false;
    else el.value = value;
    if (el.type === "date") el.nextElementSibling.textContent = bs(value) || "No BS date for this day";
  }
};
let here = "setup-years";
document.addEventListener("click", e => {
  const route = e.target.closest("[data-route]")?.dataset.route;
  if (route?.startsWith("setup-")) { here = route; Object.assign(ui, { q: "", form: null, edit: null, by: null, fac: "All" }); }
}, true);
window.SU = {
  bs,
  edit: i => { if (!isSuper()) return; ui.edit = i; ui.form = here === "setup-years" ? "years" : ui.tab; draw(); },
  remove: (key, i) => {
    const x = STATE[key][i];
    if (!isSuper() || !x) return;
    if (key === "faculties" && [...STATE.setupClasses, ...STATE.academicYears].some(r => r.faculty === x.name)) return alert(`${x.name} still has classes or academic years. Move or delete those first, or make the faculty inactive.`);
    if (!confirm(`Delete ${x.name}${key === "academicYears" ? " for " + x.faculty : ""}? This cannot be undone.`)) return;
    STATE[key] = STATE[key].filter((_, n) => n !== i); saveState(STATE); draw();
  },
  open: on => { ui.edit = null; ui.form = on ? (here === "setup-years" ? "years" : ui.tab) : null; draw(); },
  tab: t => { Object.assign(ui, { tab: t, q: "", by: null }); draw(); },
  faculty: f => { ui.fac = f; draw(); },
  inactive: () => { ui.inactive = !ui.inactive; draw(); },
  sort: k => { ui.dir = ui.by === k ? -ui.dir : 1; ui.by = k; draw(); },
  search: (kind, q) => { ui.q = q; document.getElementById("su-table").innerHTML = table(kind); },
  toggle: (key, i) => { if (!isSuper()) return; STATE[key][i].active = !STATE[key][i].active; saveState(STATE); draw(); },
  addon: (i, on) => { if (!isSuper()) return; STATE.addons = { ...STATE.addons, [ADDONS[i][0]]: on }; saveState(STATE); draw(); },
  save: (e, kind) => {
    e.preventDefault(); e.stopPropagation();
    if (!isSuper()) return;
    const v = Object.fromEntries(new FormData(e.target)), key = KEYS[kind], old = ui.edit === null ? null : STATE[key][ui.edit];
    if (kind === "faculties" && STATE.faculties.some(f => f !== old && f.name.toLowerCase() === v.name.trim().toLowerCase())) return alert("That faculty already exists.");
    if (kind !== "years") v.active = "active" in v;
    if (kind === "classes") v.order = Number(v.order || 0);
    if (old) {
      // a renamed faculty keeps its classes and academic years
      if (kind === "faculties") [...STATE.setupClasses, ...STATE.academicYears].forEach(r => { if (r.faculty === old.name) r.faculty = v.name; });
      STATE[key][ui.edit] = { ...old, ...v };
      saveState(STATE); ui.form = ui.edit = null; return draw();
    }
    if (kind === "years" && v.end <= v.start) return alert("The end date must be after the start date.");
    const next = Math.max(0, ...STATE[key].map(x => x.id || x.order || 0)) + 1;
    STATE[key] = [...STATE[key], { ...v, ...(kind === "classes" ? {} : { id: next }) }];
    saveState(STATE); ui.form = null; draw();
  }
};
})();
