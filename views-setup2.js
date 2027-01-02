// School Information, Load from Excel, Change History, EMIS (sample data only)
(() => {
const isSuper = () => STATE.activeProfileId === "principal";
const who = () => STATE.profiles.find(p => p.id === STATE.activeProfileId)?.name || "Unknown";
const ui = { tab: "all", q: "", type: "students", exam: "", person: "", part: "", time: "Any time", year: "2083", rows: null, file: "", emis: "students", fill: null, missing: true };
const btn = (label, call, cls = "", extra = "") => `<button type="button" class="sd-btn ${cls}" onclick="SX.${call}" ${extra}>${label}</button>`;
const card = (title, body) => `<section class="sf-card su-card">${title ? `<h3>${title}</h3>` : ""}${body}</section>`;
const page = (title, about, body) => `<div class="sd-page"><div class="su-form"><h2>${title}</h2><p class="sd-muted">${about}</p>${body}</div></div>`;
const locked = t => page(t, "Only the Super Admin can use this page.", "");
const table = (heads, rows) => `<div class="ra-scroll"><table class="ra-table"><thead><tr>${heads.map(h => `<th>${h}</th>`).join("")}</tr></thead><tbody>${rows.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join("")}</tr>`).join("") || `<tr><td colspan="${heads.length}">Nothing yet.</td></tr>`}</tbody></table></div>`;

// ---- change history: every save is compared with the one before ----
const snap = () => Object.fromEntries(Object.entries(STATE).filter(([k]) => k !== "history").map(([k, v]) => [k, JSON.stringify(v)]));
let last = snap();
const baseSave = window.saveState;
const title = k => k.replace(/([A-Z])/g, " $1").toLowerCase();
window.saveState = state => {
  const now = snap();
  for (const k in now) {
    if (now[k] === last[k]) continue;
    const a = JSON.parse(last[k] || "null"), b = JSON.parse(now[k]);
    let detail = "";
    if (Array.isArray(a) && Array.isArray(b)) {
      const d = b.length - a.length;
      detail = d > 0 ? `${d} added` : d < 0 ? `${-d} removed` : `${b.filter((x, i) => JSON.stringify(x) !== JSON.stringify(a[i])).length} changed`;
    }
    STATE.history = [{ at: new Date().toISOString(), who: who(), part: title(k), detail }, ...(STATE.history || [])].slice(0, 300);
  }
  last = now;
  baseSave(state);
};

// ---- school information ----
const GROUPS = [["Name and contact", "name:School name,nameNe:Name in Nepali,motto:Motto,phone:Phone,email:Email,website:Website,established:Year established (BS),type:Type of school"], ["Place", "address:Address,ward:Municipality and ward,district:District,province:Province"], ["Numbers and codes", "pan:PAN number,emisCode:EMIS code,examCode:Exam code of the school,appCode:School code in this app"], ["Names and colour on papers", "head:Head teacher or principal,coordinator:Exam coordinator,colour:Colour of marksheets"]].map(([t, f]) => [t, f.split(",").map(x => x.split(":"))]);
const OPTIONS = { type: ["Community (public)", "Institutional (private)"], province: "Koshi Madhesh Bagmati Gandaki Lumbini Karnali Sudurpashchim".split(" "), colour: ["Green", "Blue", "Maroon", "Purple", "Black"] };
const SAMPLE = { nameNe: "पद्मोदय माध्यमिक विद्यालय", motto: "Sample motto", website: "www.example.edu.np", established: "2003", district: "Kathmandu", province: "Bagmati", pan: "000000000", examCode: "0000", appCode: "10001", head: "Sample Principal", coordinator: "Sample Coordinator" };
const school = () => ({ ...SAMPLE, ...STATE.school });
const pic = (key, label) => { const src = STATE.school[key] || (key === "logo" ? "assets/school-logo.jpg" : ""); return `<div><b>${label}</b><div class="sx-pic">${src ? `<img src="${esc(src)}" alt="${label}" />` : "No banner"}</div><input type="file" accept="image/*" aria-label="Change ${label}" onchange="SX.picture('${key}',this.files[0])" />${STATE.school[key] ? btn("Remove", `picture('${key}')`) : ""}</div>`; };
window.VIEWS["setup-info"] = () => {
  if (!isSuper()) return locked("School Information");
  const s = school(), keys = GROUPS.flatMap(g => g[1]), gaps = keys.filter(([k]) => !s[k]);
  return page("School Information", "What marksheets, admit cards, receipts and reports carry about your school.",
    card("", `<div class="ad-grid">${pic("logo", "Logo")}${pic("banner", "Banner for marksheets")}</div>`) +
    `<form onsubmit="SX.school(event)">${GROUPS.map(([t, fields]) => card(t, `<div class="ad-grid">${fields.map(([k, label]) => `<label class="ad-field"><span>${label}</span>${OPTIONS[k] ? `<select class="sd-btn" name="${k}">${OPTIONS[k].map(o => `<option ${s[k] === o ? "selected" : ""}>${o}</option>`).join("")}</select>` : `<input class="sd-btn" name="${k}" value="${esc(s[k] || "")}" ${k === "name" ? "required" : ""} />`}</label>`).join("")}</div>`)).join("")}<section class="sf-card su-foot"><button class="sd-btn is-on">Save</button></section></form>` +
    card("On your papers", `<div class="sx-paper" style="border-color:${s.colour || "Green"}"><b>${esc(s.nameNe || "")}</b><h2>${esc(s.name)}</h2>${esc(s.address)}<br>Phone: ${esc(s.phone)} · ${esc(s.email)}<br>Estd. ${esc(s.established)} BS · EMIS: ${esc(s.emisCode)} · PAN: ${esc(s.pan)}</div>`) +
    card(gaps.length ? `${gaps.length} still missing` : "Nothing is missing", `<progress max="${keys.length}" value="${keys.length - gaps.length}"></progress><p class="sd-muted">${gaps.map(g => g[1]).join(", ")}</p>`));
};

// ---- load from Excel or CSV ----
// key: [English, Nepali, headings, where it is saved]
const TYPES = {
  students: ["Students", "विद्यार्थी", "name,grade,section,roll,gender,guardian,phone", "students"],
  guardians: ["Guardians", "अभिभावक", "name,student,relation,phone", "guardians"],
  staff: ["Staff", "कर्मचारी", "name,role,mobile", "staffList"],
  marks: ["Past marks", "पुराना अङ्क", "name,grade,section,roll,subject,marks", "pastMarks"],
  emisStudents: ["Students from EMIS", "आइमिसबाट विद्यार्थी", "name,emisid,grade,section,gender,guardian,phone", "students"],
  emisTeachers: ["Teachers from EMIS", "आइमिसबाट शिक्षक", "name,emisid,mobile", "staffList"]
};
const EXAMS = ["First Terminal", "Second Terminal", "Third Terminal", "Pre-board", "Annual"];
const csv = text => {
  const out = [[""]]; let q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i], r = out[out.length - 1];
    if (q) { if (c !== '"') r[r.length - 1] += c; else if (text[i + 1] === '"') { r[r.length - 1] += c; i++; } else q = false; }
    else if (c === '"') q = true; else if (c === ",") r.push(""); else if (c === "\n") out.push([""]); else if (c !== "\r") r[r.length - 1] += c;
  }
  return out.filter(r => r.some(x => x.trim()));
};
window.VIEWS["setup-excel"] = () => {
  if (!isSuper()) return locked("Load from Excel");
  const t = ui.type, cols = TYPES[t][2].split(",");
  const choose = (label, call, list, cur, first) => `<label class="ad-field"><span>${label}</span><select class="sd-btn" onchange="SX.${call}(this.value)">${first ? `<option value="">${first}</option>` : ""}${list.map(o => `<option ${o === cur ? "selected" : ""}>${o}</option>`).join("")}</select></label>`;
  return page('Load from Excel <small class="sd-muted">एक्सेलबाट राख्नुहोस्</small>', "Use an Excel (.xlsx) or CSV file. The first row must hold the headings shown below.",
    card("", `<div class="sx-types">${Object.entries(TYPES).map(([k, v]) => btn(`${v[0]}<br>${v[1]}`, `type('${k}')`, t === k ? "is-on" : "")).join("")}</div>
    <div class="ad-grid">${choose("School year", "year", SD_SESSIONS, ui.year)}${t === "marks" ? choose("Exam", "exam", EXAMS, ui.exam, "Choose the exam") : ""}</div>
    <label class="sx-drop" ondragover="event.preventDefault()" ondrop="event.preventDefault();SX.file(event.dataTransfer.files[0])"><b>Choose your file, or drop it here</b><small class="sd-muted">Excel or CSV. Headings: ${cols.join(", ")}. Nothing is saved until you say so.</small><input type="file" accept=".xlsx,.csv" onchange="SX.file(this.files[0])" /></label>`) +
    (ui.rows ? card(`${ui.rows.length} rows ready from ${esc(ui.file)}`, table(cols, ui.rows.slice(0, 5).map(r => cols.map(c => esc(r[c] || "")))) + `<p class="ra-actions">${btn("Save these", "load()", "is-on")}${btn("Cancel", "cancel()")}</p>`) : "") +
    card("Loaded before", table(["File", "When", "Added", ""], (STATE.loads || []).map((l, i) => [esc(l.file), `${esc(l.date)}, ${esc(l.who)}`, `${l.ids.length} ${(l.label || l.key).toLowerCase()}`, btn("Undo", `undo(${i})`)]))));
};

// ---- change history ----
const PARTS = ["Students", "Student Attendance", "Student Behavior", "Student Discipline (send home, suspend)", "Teachers", "Staff Profiles (see all, correct, approve changes)", "Classes & Routine", "Online Classes", "Subjects", "Homework", "Exams", "Results & Ledger", "Accounts & Fees", "Accounting", "Payroll", "Notices", "Admissions", "Leave", "Library", "School Store", "Labs", "Canteen", "Free Midday Meals", "School Orders", "School Website", "School Committee", "Jobs and Applications", "Events", "Visitors", "Settings", "Plan and Add-ons", "Users", "Access Control", "Health Records", "Private Health Notes", "Monthly Health Report"];
// saved data name -> part of the app
const AREA = [[/marks|result/, "Results & Ledger"], [/attendance/, "Student Attendance"], [/staff profiles/, PARTS[5]], [/staff|emis staff/, "Teachers"], [/student|guardian/, "Students"], [/class|routine|facult|academic/, "Classes & Routine"], [/subject/, "Subjects"], [/homework/, "Homework"], [/exam/, "Exams"], [/receipt|fee/, "Accounts & Fees"], [/notice/, "Notices"], [/admission/, "Admissions"], [/leave/, "Leave"], [/book/, "Library"], [/store/, "School Store"], [/canteen/, "Canteen"], [/health/, "Health Records"], [/addons/, "Plan and Add-ons"], [/passwords|profiles/, "Users"], [/roles|role perms/, "Access Control"]];
const partOf = h => AREA.find(([r]) => r.test(h.part))?.[1] || "Settings";
const TIMES = { "Any time": Infinity, Today: 0, "Last 7 days": 7, "Last 30 days": 30 };
const bsDay = d => { const N = window.NepaliDate?.default || window.NepaliDate; try { return new N(d).format("D MMMM YYYY"); } catch { return d.toLocaleDateString("en-GB"); } };
const history = () => {
  const midnight = new Date().setHours(0, 0, 0, 0);
  const list = (STATE.history || []).filter(h => (ui.tab === "all" || h.part.includes("marks")) && (!ui.person || h.who === ui.person) && (!ui.part || partOf(h) === ui.part) &&
    new Date(h.at) >= midnight - TIMES[ui.time] * 864e5 && `${h.who} ${partOf(h)} ${h.part} ${h.detail}`.toLowerCase().includes(ui.q.toLowerCase()));
  let day = "";
  return `<table class="ra-table sx-log"><tbody>${list.map(h => {
    const d = new Date(h.at), label = bsDay(d), head = label === day ? "" : `<tr><th colspan="3">${d >= midnight ? "Today " : ""}${label}</th></tr>`;
    day = label;
    return `${head}<tr><td>${d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })}</td><td><b>${esc(h.who)}</b></td><td>${partOf(h)}: ${esc(h.part)} <small class="sd-muted">${esc(h.detail)}</small></td></tr>`;
  }).join("") || `<tr><td>Nothing matches yet.</td></tr>`}</tbody></table>`;
};
window.VIEWS["setup-history"] = () => {
  if (!isSuper()) return locked("Change History");
  const people = [...new Set([...sfList().map(p => p.name), ...(STATE.history || []).map(h => h.who)])].sort();
  const pick = (label, key, list, first) => `<select class="sd-btn" aria-label="${label}" onchange="SX.filter('${key}',this.value)">${first ? `<option value="">${first}</option>` : ""}${list.map(o => `<option ${ui[key] === o ? "selected" : ""}>${esc(o)}</option>`).join("")}</select>`;
  return page("Change History", "Who changed what in this browser, from now on. It is a working log, not a tamper-proof record.",
    `<div class="sf-tabs">${[["all", "Everything"], ["marks", "Marks"]].map(([k, l]) => `<button type="button" class="${ui.tab === k ? "is-on" : ""}" onclick="SX.tab('${k}')">${l}</button>`).join("")}</div>
    <div class="sx-filters"><input class="sd-btn" type="search" aria-label="Search history" placeholder="🔍 Student, person or what was done" value="${esc(ui.q)}" oninput="SX.find(this.value)" />${pick("Person", "person", people, "Everyone")}${pick("Part", "part", PARTS, "All parts")}${pick("Time", "time", Object.keys(TIMES))}</div>` +
    card("", `<div class="ra-scroll" id="sx-log">${history()}</div>`));
};

// ---- EMIS preparation ----
const NEED = [["dob", "Date of birth"], ["gender", "Gender"], ["guardian", "Guardian's name"], ["phone", "Guardian contact number"], ["nameNe", "Name in Nepali"], ["admission", "Admission date"]];
const STAFF = "emisId:EMIS staff id,regNo:EMIS registration number,gender:Gender,dob:Date of birth (BS),tongue:Mother tongue,level:Teacher level,rank:Rank,appointType:Appointment type,appointDate:Appointment date (BS),scale:Starting salary scale,grades:General grades,allowance:Dearness allowance,provident:Provident fund,insurance:Insurance fund".split(",").map(x => x.split(":"));
const emis = () => STATE.emisStaff || {};
window.VIEWS["setup-emis"] = () => {
  if (!isSuper()) return locked("EMIS preparation");
  let body;
  if (ui.emis === "students") {
    const st = STATE.students, grades = [...SD_CLASSES, ...new Set(st.map(s => s.grade).filter(g => !SD_CLASSES.includes(g)))];
    body = card("Classes of this session", table(["Class", "Students", "Records ready"], grades.map(g => { const a = st.filter(s => s.grade === g); return [esc(g), a.length, a.filter(s => NEED.every(([k]) => s[k])).length]; }))) +
      card("What is missing most", table(["EMIS field", "Students without it"], NEED.map(([k, l]) => [l, st.filter(s => !s[k]).length]).sort((a, b) => b[1] - a[1])));
  } else {
    const all = sfList(), linked = all.filter(p => emis()[p.id]?.emisId).length, p = all.find(x => x.id === ui.fill);
    body = p ? card(`${esc(p.name)} <small>${esc(p.role)}</small>`, `<form onsubmit="SX.fill(event)"><div class="ad-grid">${STAFF.map(([k, l]) => `<label class="ad-field"><span>${l}</span><input class="sd-btn" name="${k}" value="${esc(emis()[p.id]?.[k] || "")}" ${k === "emisId" ? 'inputmode="numeric" pattern="[0-9]*"' : ""} /></label>`).join("")}</div><p class="sd-muted">Citizenship, national ID and PAN numbers are left out until there is a secure login.</p><div class="su-foot">${btn("Close", "open(null)")}<button class="sd-btn is-on">Save</button></div></form>`)
      : card("Teachers and staff", `<p>People <b>${all.length}</b> · Linked to EMIS <b>${linked}</b> · Something missing <b>${all.length - linked}</b></p><label><input type="checkbox" ${ui.missing ? "checked" : ""} onchange="SX.only(this.checked)" /> Only with something missing</label>` +
        table(["Name", "Role", "EMIS link", ""], all.filter(x => !ui.missing || !emis()[x.id]?.emisId).map(x => [esc(x.name), esc(x.role), emis()[x.id]?.emisId ? "Linked" : "Not linked", btn("Fill in", `open('${esc(x.id)}')`)])));
  }
  return page("EMIS preparation", "See what is ready and fill in what EMIS asks for.", `<p class="sx-warn">This app does not send anything to EMIS and never asks for your EMIS password.</p><div class="ra-actions">${btn("Student records", "emis('students')", ui.emis === "students" ? "is-on" : "")}${btn("Teachers and staff", "emis('staff')", ui.emis === "staff" ? "is-on" : "")}</div>${body}`);
};

let here = "";
document.addEventListener("click", e => { const r = e.target.closest("[data-route]")?.dataset.route; if (r?.startsWith("setup-")) { here = r; Object.assign(ui, { q: "", rows: null, fill: null }); } }, true);
const draw = () => { document.getElementById("main-content").innerHTML = VIEWS[here](); };
const set = o => { Object.assign(ui, o); draw(); };
const save = () => { window.saveState(STATE); draw(); };
window.SX = {
  tab: tab => set({ tab }), find: q => { ui.q = q; document.getElementById("sx-log").innerHTML = history(); }, filter: (key, value) => set({ [key]: value }), exam: exam => set({ exam }), type: type => set({ type, rows: null }), year: year => set({ year }), cancel: () => set({ rows: null }),
  emis: v => set({ emis: v, fill: null }), open: fill => set({ fill }), only: missing => set({ missing }),
  school: e => { e.preventDefault(); e.stopPropagation(); if (!isSuper()) return; Object.assign(STATE.school, Object.fromEntries(new FormData(e.target))); save(); alert("Saved."); },
  picture: (key, file) => {
    if (!isSuper()) return;
    if (!file) { delete STATE.school[key]; return save(); }
    if (file.size > 500000) return alert("Choose a picture smaller than 500 KB.");
    const r = new FileReader(); r.onload = () => { STATE.school[key] = r.result; save(); }; r.readAsDataURL(file);
  },
  file: async f => {
    if (!f) return;
    let grid;
    try {
      if (/\.xlsx$/i.test(f.name)) grid = await readXlsxFile(f);
      else if (/\.csv$/i.test(f.name)) grid = csv((await f.text()).replace(/^\uFEFF/, ""));
      else return alert("Choose an .xlsx or .csv file.");
    } catch { return alert("This file could not be read."); }
    const [head = [], ...body] = grid;
    const keys = head.map(h => String(h ?? "").trim().toLowerCase().replace(/\s+/g, ""));
    const rows = body.map(r => Object.fromEntries(keys.map((k, i) => [k, String(r[i] ?? "").trim()]))).filter(r => r.name);
    if (!rows.length) return alert("No rows with a name were found. Check the headings.");
    set({ rows, file: f.name });
  },
  load: () => {
    if (!isSuper() || !ui.rows) return;
    const t = ui.type, [label, , heads, key] = TYPES[t], stamp = Date.now();
    if (t === "marks" && !ui.exam) return alert("Choose the exam first.");
    const added = ui.rows.map((r, i) => {
      const x = Object.fromEntries(heads.split(",").map(c => [c, r[c] || ""])), id = `${key === "staffList" ? "S-X" : "X"}${stamp}-${i}`;
      if (x.emisid !== undefined) { x.emisId = x.emisid; delete x.emisid; }
      if (key === "students") return { ...x, id, section: x.section || "A", session: ui.year, due: 0, status: "Active", scholarship: "None" };
      if (key === "staffList") return { ...x, id, role: t === "emisTeachers" || !x.role ? (t === "emisTeachers" ? "teacher" : "Staff") : /super\s*admin/i.test(x.role) ? "Staff" : x.role };
      return { ...x, id, year: ui.year, ...(t === "marks" ? { exam: ui.exam } : {}) };
    });
    STATE[key] = [...(key === "staffList" ? sfList() : STATE[key] || []), ...added];
    if (t === "emisTeachers") STATE.emisStaff = { ...emis(), ...Object.fromEntries(added.map(x => [x.id, { emisId: x.emisId }])) };
    STATE.loads = [{ file: ui.file, key, label, ids: added.map(x => x.id), who: who(), date: new Date().toLocaleDateString("en-GB") }, ...(STATE.loads || [])];
    ui.rows = null; save();
  },
  undo: i => {
    const l = STATE.loads?.[i];
    if (!isSuper() || !l || !confirm(`Remove the records loaded from ${l.file}?`)) return;
    STATE[l.key] = (STATE[l.key] || []).filter(x => !l.ids.includes(x.id));
    l.ids.forEach(id => delete STATE.emisStaff?.[id]);
    STATE.loads = STATE.loads.filter((_, n) => n !== i); save();
  },
  fill: e => { e.preventDefault(); e.stopPropagation(); if (!isSuper()) return; STATE.emisStaff = { ...emis(), [ui.fill]: Object.fromEntries(new FormData(e.target)) }; ui.fill = null; save(); }
};
})();
