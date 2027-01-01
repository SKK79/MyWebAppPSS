// Staff > Profile Changes: list, one profile, and the 7-step form
(() => {
// repair data saved by v3_7 / v3_8, which overwrote the account list
if (STATE.profiles && !Array.isArray(STATE.profiles)) {
  const old = Object.entries(STATE.profiles), num = ([k]) => /^\d+$/.test(k);
  STATE.staffProfiles = Object.fromEntries(old.filter(e => !num(e)));
  STATE.profiles = old.filter(num).map(e => e[1]);
  saveState(STATE);
}
const R = "staff-profile-changes", M = "Baisakh Jestha Ashadh Shrawan Bhadra Ashwin Kartik Mangsir Poush Magh Falgun Chaitra".split(" ");
const EM = "January February March April May June July August September October November December".split(" ");
const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
// [title, fields]; each field is [key, label, options]
const STEPS = [
  ["About you", [["dob", "Date of birth", "date"], ["gender", "Gender", ["Female", "Male", "Other"]], ["blood", "Blood group", "A+ A- B+ B- AB+ AB- O+ O-".split(" ")], ["marital", "Marital status", ["Single", "Married", "Other"]], ["nepali", "Name in Nepali"]]],
  ["Identity", [["citizen", "Citizenship number"], ["nid", "National identity (NID) number"], ["pan", "PAN"]]],
  ["Address", [["permanent", "Permanent address"], ["temporary", "Temporary address"], ["phone2", "Second phone"]]],
  ["Emergency", [["ename", "Name"], ["erel", "Relation to you"], ["ephone", "Phone"]]],
  ["Job", [["job", "Job"], ["joined", "Joined this school on"], ["time", "Working time", ["Full time", "Part time"]], ["post", "Kind of post", ["Permanent", "Temporary", "Contract"]]]],
  ["Bank", [["bank", "Bank"], ["branch", "Branch"], ["account", "Account number"], ["holder", "Name on the account"]]]
];
const ALL = STEPS.flatMap(s => s[1]), SECRET = ["citizen", "nid", "pan", "account"], temp = {};
const ui = { id: null, step: null, q: "" };
const person = () => sfList().find(p => p.id === ui.id);
const saved = id => (STATE.staffProfiles || {})[id] || {};
const data = p => ({ job: p.role, holder: p.name, ...saved(p.id), ...temp[p.id] });
const dob = (d, c) => d[c + "y"] && d[c + "m"] && d[c + "d"] ? `${d[c + "d"]} ${d[c + "m"]} ${d[c + "y"]} ${c.toUpperCase()}` : "";
const val = (d, k) => k === "dob" ? dob(d, "bs") || dob(d, "ad") : d[k] || "";
const pct = p => Math.round(ALL.filter(f => val(data(p), f[0])).length / ALL.length * 100);
const put = (id, values) => { STATE.staffProfiles = { ...STATE.staffProfiles, [id]: { ...saved(id), ...values } }; saveState(STATE); };
const av = p => p.photo ? `<img class="pc-av" src="${p.photo}" alt="" />` : `<span class="pc-av">${sfInitials(p.name)}</span>`;
const btn = (label, call, cls = "", extra = "") => `<button type="button" class="sd-btn ${cls}" onclick="PC.${call}" ${extra}>${label}</button>`;
const wrap = html => `<div class="sd-page"><div class="sm-wrap">${html}</div></div>`;

const rows = () => sfList().filter(p => `${p.name} ${p.role}`.toLowerCase().includes(ui.q.toLowerCase()))
  .sort((a, b) => a.name.localeCompare(b.name)).map(p => `<button type="button" class="pc-row" onclick="PC.open('${esc(p.id)}')">${av(p)}<span class="pc-name">${esc(p.name)}<small class="sd-muted">${esc(p.role)}</small></span><span>${saved(p.id).verified ? "✅ Verified" : pct(p) + "%"}</span><span>›</span></button>`).join("") || `<p class="sd-muted">No one matches that search.</p>`;

const list = () => wrap(`<h2>Profile changes</h2><p class="sd-muted">A staff member's profile is locked once it is sent in. Here you decide the changes they ask for.</p>
  <h3>Waiting for an answer</h3><section class="sf-card pc-empty"><span>📥</span><b>Nothing is waiting</b><p class="sd-muted">When somebody asks to change their locked profile, the request comes here.</p></section>
  <div class="pc-bar"><div><h3>All staff</h3><p class="sd-muted">${sfList().filter(p => saved(p.id).verified).length} of ${sfList().length} profiles are complete and verified.</p></div><input class="sd-btn" type="search" aria-label="Search a name or job" placeholder="Search a name or job" value="${esc(ui.q)}" oninput="PC.search(this.value)" /></div>
  <section class="sf-card" id="pc-list">${rows()}</section>`);

const profile = p => {
  const d = data(p), s = saved(p.id), n = pct(p);
  const status = s.verified ? "Verified" : s.sent ? "Sent in, waiting to be verified" : "Not sent in yet";
  return wrap(`${btn("← Profile changes", "open(null)", "sf-back")}
  <section class="sf-card pc-top">${av(p)}<div class="pc-name"><h2>${esc(p.name)}</h2>${esc(p.role)} · ${esc(STATE.school.name)}<br><span class="sd-muted">${esc(p.mobile)}${d.phone2 ? " · " + esc(d.phone2) : ""}</span></div><div class="sf-ring" style="--p:${n}"><span>${n}%</span></div><span>${status}</span></section>
  <section class="sf-card pc-bar"><span>${status}.${s.sent ? "" : " You can fill it in for the person."}</span>${s.sent && !s.verified ? btn("Verify", "verify()", "is-on") : btn(s.sent ? "✏️ Edit" : "✏️ Fill it in", "edit(0)")}</section>
  <div class="pc-grid">${STEPS.map(([title, fields], i) => `<section class="sf-card"><h3><span>${title}</span>${btn("Change", `edit(${i})`)}</h3>${fields.map(([k, label]) => `<div class="pc-line"><span class="sd-muted">${label}</span>${val(d, k) ? `<b>${esc(val(d, k))}</b>` : `<span class="sd-muted">Not filled in</span>`}</div>`).join("")}</section>`).join("")}</div>`);
};

const select = (name, first, opts, cur) => `<select class="sd-btn" name="${name}" aria-label="${first}"><option value="">${first}</option>${opts.map(o => `<option ${String(o) === cur ? "selected" : ""}>${o}</option>`).join("")}</select>`;
const input = ([k, label, o], d) => {
  const req = k === "dob" || k === "gender" ? `<em class="pc-req">*</em>` : ` <small>(not a must)</small>`;
  let c;
  if (o === "date") c = [["bs", range(2000, 2070).reverse(), M, 32], ["ad", range(1943, 2013).reverse(), EM, 31]].map(([t, y, m, n]) => `<div class="pc-date"><span>${t.toUpperCase()}</span>${select(t + "y", "Year", y, d[t + "y"])}${select(t + "m", "Month", m, d[t + "m"])}${select(t + "d", "Day", range(1, n), d[t + "d"])}</div>`).join("");
  else if (k === "blood") c = select(k, "Choose", o, d[k]);
  else if (o) c = `<div class="pc-seg">${o.map(x => `<label><input type="radio" name="${k}" value="${x}" ${d[k] === x ? "checked" : ""}/><span>${x}</span></label>`).join("")}</div>`;
  else c = `<input class="sd-btn" name="${k}" aria-label="${label}" value="${esc(d[k] || "")}" />`;
  return `<div class="pc-field"><b>${label}</b>${req}${c}</div>`;
};
const wizard = p => {
  const i = ui.step, d = data(p), last = i === STEPS.length, titles = [...STEPS.map(s => s[0]), "Check and send"];
  return wrap(`<h2>Profile of ${esc(p.name)}</h2>
  <section class="sf-card"><div class="pc-bar"><span>Step ${i + 1} of 7</span><b>${pct(p)}% filled in</b></div><progress max="100" value="${pct(p)}"></progress><div class="sf-tabs">${titles.map((t, n) => `<button type="button" class="${n === i ? "is-on" : ""}" onclick="PC.edit(${n})">${t}</button>`).join("")}</div></section>
  <form id="pc-form" class="sf-card" onsubmit="return false"><h3>${titles[i]}</h3><p class="sd-muted">${last ? "Check what is filled in, then send it in." : `Fill in or correct this for ${esc(p.name)}.`}</p>
  ${last ? ALL.map(([k, label]) => `<div class="pc-line"><span class="sd-muted">${label}</span><span>${esc(val(d, k) || "Not filled in")}</span></div>`).join("") : STEPS[i][1].map(f => input(f, d)).join("")}
  ${i === 1 || i === 5 ? `<p class="sd-muted">ID and account numbers are not saved until there is a secure login. They disappear when you reload.</p>` : ""}</form>
  <section class="sf-card pc-bar"><span class="sd-muted">Each step is saved when you press Next.</span><span class="pc-seg">${btn("Close", "close()")}${btn(last ? "Send in" : "Next", "next()", "is-on")}</span></section>`);
};

window.VIEWS[R] = () => { const p = person(); return !p ? list() : ui.step === null ? profile(p) : wizard(p); };
const draw = () => { document.getElementById("main-content").innerHTML = VIEWS[R](); window.scrollTo(0, 0); };
window.PC = {
  open: id => { ui.id = id; ui.step = null; draw(); },
  edit: i => { ui.step = i; draw(); },
  close: () => { ui.step = null; draw(); },
  search: q => { ui.q = q; document.getElementById("pc-list").innerHTML = rows(); },
  verify: () => { put(ui.id, { verified: true }); draw(); },
  next: () => {
    const p = person(), v = Object.fromEntries(new FormData(document.getElementById("pc-form")));
    if (ui.step === STEPS.length) {
      if (!val(data(p), "dob") || !data(p).gender) { alert("Date of birth and gender are needed before sending."); return PC.edit(0); }
      put(p.id, { sent: true, verified: false }); return PC.close();
    }
    if (ui.step === 0 && (!(dob(v, "bs") || dob(v, "ad")) || !v.gender)) return alert("Please fill in date of birth and gender.");
    SECRET.forEach(k => { if (k in v) { temp[p.id] = { ...temp[p.id], [k]: v[k] }; delete v[k]; } });
    put(p.id, { ...v, verified: false }); PC.edit(ui.step + 1);
  }
};
document.addEventListener("click", e => { if (e.target.closest(".sidebar [data-route]")) Object.assign(ui, { id: null, step: null, q: "" }); }, true);
})();
