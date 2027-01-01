// Staff > Roles & Access
(() => {
const R = "staff-roles";
// name | description | grants shown before you edit the ticks
const STD = `Accountant|Full finance ownership — fees, invoices and the GL.|30
Administrator|Seeded role: Administrator|101
Canteen Manager|Only the canteens given to them: menu, counter, orders, top-ups, stock and costs. Paying money out of a wallet or correcting it stays with somebody else.|7
Class Teacher|Teacher + owns a section's student data and promotion.|36
Discipline Incharge|Conduct of the whole school: sends students home, suspends, and decides the requests of class teachers.|19
Exam Coordinator|Owns the examination lifecycle end-to-end.|21
Gate Keeper|Gate/entry duty — identify students, log late entry.|7
Incharge|Section/discipline supervisor over academics & conduct.|39
Nurse|Children's health records and the monthly health report. No marks, fees or logins.|15
Peon / Helper|Support/errand staff — read-only awareness, apply own leave.|5
Plus 2 Coordinator|Full academic oversight for the +2 stream (scope by convention).|52
Principal|Full access across the institute.|108
School Coordinator|Whole-school academic coordination + staff/leave approvals.|58
Sub Accountant|Finance data-entry assistant — no delete/void authority.|13
teacher|Teaches assigned classes — attendance, homework, marks, behavior.|33
Vice Principal|Near-principal — full academics + read-only finance oversight.|84
Staff|Seeded role: Staff|5`.split("\n").map(l => { const [name, text, grants] = l.split("|"); return { name, text, grants: +grants, system: name !== "Staff" }; });
const A = ["View", "Create", "Edit", "Delete"];
// resource:allowed actions (V C E D)
const RES = {
  Students: "Students:VCED,All Students (whole school):V,Student Attendance:VCED,Student Behavior:VCED,Student Discipline (send home, suspend):VCE,Decide Discipline for the Whole School:E,Admissions:VCED",
  Staff: "Teachers:VCED,Staff Profiles (see all, correct, approve changes):VE,Leave:VCED,Jobs and Applications:VE",
  "Teaching and exams": "Classes and Routine:VCED,Homework:VCED,Exams:VCED,Results and Ledger:VCE",
  Accounts: "Fees:VCED,Receipts:VCD,Payroll:VCE",
  "Campus and setup": "Library:VCED,Canteen:VCED,Health:VCE,Notices:VCED,School Setup:VE"
};
const parse = s => s.split(/,(?=[^,]+:)/).map(x => x.split(":"));
const ui = { q: "", by: "name", dir: 1, view: "list", role: null };
const roles = () => [...STD, ...(STATE.customRoles || [])].map(r => {
  const p = (STATE.rolePerms || {})[r.name];
  return { ...r, perms: p || [], grants: p ? p.length : r.grants || 0, users: sfList().filter(s => s.role === r.name && !s.stopped).length };
});
const btn = (label, call, cls = "", extra = "") => `<button type="button" class="sd-btn ${cls}" onclick="RA.${call}" ${extra}>${label}</button>`;
const wrap = h => `<div class="sd-page"><div class="ra-wrap">${h}</div></div>`;
const rows = () => roles().filter(r => `${r.name} ${r.text}`.toLowerCase().includes(ui.q.toLowerCase()))
  .sort((a, b) => !a.system - !b.system || ui.dir * (ui.by === "name" ? a.name.localeCompare(b.name) : a[ui.by] - b[ui.by]))
  .map(r => `<tr><td><button type="button" class="ra-name" data-name="${esc(r.name)}" onclick="RA.open(this.dataset.name)">${esc(r.name)}</button> ${r.system ? `<i class="ra-tag">System</i>` : ""}</td><td class="ra-desc" title="${esc(r.text)}">${esc(r.text)}</td><td>${r.users}</td><td>${r.grants}</td></tr>`).join("") || `<tr><td colspan="4">No role matches that search.</td></tr>`;
const th = (k, label) => `<th><button type="button" class="ra-name" onclick="RA.sort('${k}')">${label} ${ui.by === k ? (ui.dir > 0 ? "▲" : "▼") : "↕"}</button></th>`;
const list = () => wrap(`<div class="ra-bar"><div><h2>Roles &amp; Access</h2><p class="sd-muted">Each role is a set of permissions. Give a role to a user from their page in Staff Directory.</p></div><div class="ra-actions">${btn("✨ Add standard roles", "standard()")}${btn("🪪 Class access", "show('classes')")}${btn("＋ Add role", "open()", "is-on")}</div></div>
  <input class="sd-btn ra-search" type="search" aria-label="Search roles" placeholder="🔍 Search roles" value="${esc(ui.q)}" oninput="RA.search(this.value)" />
  <div class="sf-card ra-scroll"><table class="ra-table"><thead><tr>${th("name", "Name")}<th>Description</th>${th("users", "Users")}${th("grants", "Grants")}</tr></thead><tbody id="ra-rows">${rows()}</tbody></table></div>`);
const classes = () => wrap(`${btn("← Roles", "show('list')", "sf-back")}<h2>Class access</h2><p class="sd-muted">The classes set for each staff member. Change them in Staff Directory.</p><div class="sf-card">${sfList().map(s => `<div class="pc-line"><span>${esc(s.name)} <small class="sd-muted">${esc(s.role)}</small></span><b>${esc(s.classes || "None")}</b></div>`).join("")}</div>`);
const box = (attrs, label) => `<input type="checkbox" ${attrs} aria-label="${label}" />`;
const form = () => {
  const r = ui.role;
  return wrap(`${btn("← Roles", "show('list')", "sf-back")}<h2>${r ? "Edit role" : "Add role"}</h2><p class="sd-muted">Name the role, then tick what its users may view, add, change and delete.</p>
  <form id="ra-form" onsubmit="return false" oninput="RA.count()" onchange="RA.tick(event)">
  <section class="sf-card"><h3>Role</h3><div class="ad-grid"><label class="ad-field"><span>Name *</span><input class="sd-btn" name="rname" value="${esc(r?.name || "")}" ${r ? "readonly" : ""} /></label><label class="ad-field"><span>Description</span><input class="sd-btn" name="rtext" value="${esc(r?.text || "")}" ${r?.system ? "readonly" : ""} /></label></div></section>
  <section class="sf-card"><h3><span>Permissions</span><small id="ra-count">0 granted</small></h3><div class="ra-scroll ra-perms"><table class="ra-table"><thead><tr><th>Resource</th>${A.map(a => `<th>${a}<br>${box(`data-allcol="${a}"`, "All " + a)}</th>`).join("")}<th>All</th></tr></thead><tbody>
  ${Object.entries(RES).map(([group, s]) => `<tr><th colspan="6" class="sd-muted">${group}</th></tr>` + parse(s).map(([name, acts]) => `<tr><td>${name}</td>${A.map(a => `<td>${acts.includes(a[0]) ? box(`data-a="${a}" value="${name}:${a}" ${r?.perms.includes(`${name}:${a}`) ? "checked" : ""}`, `${a} ${name}`) : "—"}</td>`).join("")}<td>${box("data-allrow", "All for " + name)}</td></tr>`).join("")).join("")}</tbody></table></div></section></form>
  <section class="sf-card ra-bar"><span class="sd-muted">Ticks are saved, but do not restrict anyone until the app has logins.</span><span class="ra-actions">${btn("Cancel", "show('list')")}${btn(r ? "Save role" : "Create role", "save()", "is-on", 'id="ra-save" disabled')}</span></section>`);
};
window.VIEWS[R] = () => ui.view === "form" ? form() : ui.view === "classes" ? classes() : list();
const $ = s => document.querySelector(s), all = s => [...document.querySelectorAll("#ra-form " + s)];
const draw = () => { $("#main-content").innerHTML = VIEWS[R](); window.scrollTo(0, 0); if (ui.view === "form") sync(); };
// keep the column and row "All" boxes and the counter in step with the ticks
const sync = () => {
  const full = boxes => boxes.length > 0 && boxes.every(b => b.checked);
  all("[data-allcol]").forEach(c => c.checked = full(all(`[data-a="${c.dataset.allcol}"]`)));
  all("[data-allrow]").forEach(c => c.checked = full([...c.closest("tr").querySelectorAll("[data-a]")]));
  $("#ra-count").textContent = all("[data-a]:checked").length + " granted";
};
window.RA = {
  show: v => { ui.view = v; draw(); },
  open: name => { ui.role = roles().find(r => r.name === name) || null; ui.view = "form"; draw(); },
  search: q => { ui.q = q; $("#ra-rows").innerHTML = rows(); },
  sort: k => { ui.dir = ui.by === k ? -ui.dir : 1; ui.by = k; draw(); },
  standard: () => alert("All the standard roles are already in the list."),
  count: () => { $("#ra-save").disabled = !$("#ra-form").rname.value.trim(); },
  tick: e => {
    const t = e.target, set = boxes => boxes.forEach(b => b.checked = t.checked);
    if (t.dataset.allcol) set(all(`[data-a="${t.dataset.allcol}"]`));
    if (t.dataset.allrow !== undefined) set([...t.closest("tr").querySelectorAll("[data-a]")]);
    sync(); RA.count();
  },
  save: () => {
    const f = $("#ra-form"), name = f.rname.value.trim(), text = f.rtext.value.trim();
    if (!ui.role && /super\s*admin/i.test(name)) return alert("There is only one Super Admin.");
    if (!ui.role && roles().some(r => r.name.toLowerCase() === name.toLowerCase())) return alert("A role with this name already exists.");
    if (!ui.role) STATE.customRoles = [...(STATE.customRoles || []), { name, text }];
    else if (!ui.role.system) STATE.customRoles = (STATE.customRoles || []).map(r => r.name === name ? { name, text } : r);
    STATE.rolePerms = { ...STATE.rolePerms, [name]: all("[data-a]:checked").map(b => b.value) };
    saveState(STATE); RA.show("list");
  }
};
document.addEventListener("click", e => { if (e.target.closest(".sidebar [data-route]")) Object.assign(ui, { view: "list", q: "" }); }, true);
})();
