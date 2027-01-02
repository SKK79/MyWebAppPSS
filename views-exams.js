// Exams > Exam Dashboard and Exam Setup
(() => {
  const DASH = "exams-dashboard", SETUP = "exams-setup";
  const MONTHS = ["Baishakh", "Jestha", "Ashadh", "Shrawan", "Bhadra", "Ashwin", "Kartik", "Mangsir", "Poush", "Magh", "Falgun", "Chaitra"];
  const TODAY = "16 Poush 2083";
  const FAC = ["School K-10", "Science (+2)", "Management (+2)", "Humanities (+2)", "Education (+2)", "Law (+2)"];
  const MODS = ["Exam Model Old", "For Class EDC to 3", "For Class 4 to 8", "For Class 9 to 12"];
  const ui = { fac: "School K-10", year: "2083", q: "", list: false, tab: "terms", quick: false, key: "no", dir: 1, mod: MODS[0], draft: null };
  const num = d => { const [day, m, y] = d.split(" "); return y * 10000 + MONTHS.indexOf(m) * 100 + Number(day); };
  const data = () => STATE.exams || {
    terms: [
      { id: "T1", fac: "School K-10", year: "2083", no: 1, name: "FIRST TERMINAL EXAMINATION", weight: 100, start: "21 Shrawan 2083", end: "29 Shrawan 2083", result: "4 Bhadra 2083", time: "01:10", entry: "Enabled", type: "Internal Exam" },
      { id: "T2", fac: "School K-10", year: "2083", no: 2, name: "SECOND TERM EXAM", weight: 100, start: "13 Poush 2083", end: "23 Poush 2083", result: "6 Magh 2083", time: "07:30", entry: "Enabled", type: "Internal Exam" }
    ], results: [], classes: {}
  };
  const store = d => { STATE.exams = d; saveState(STATE); };
  const go = route => { const b = document.body.appendChild(document.createElement("button")); b.dataset.route = route; b.click(); b.remove(); };
  const draw = () => { const y = scrollY; go(ui.route); scrollTo(0, y); };
  const terms = () => data().terms.filter(t => t.fac === ui.fac && t.year === ui.year);
  const status = t => num(TODAY) < num(t.start) ? "Upcoming" : num(TODAY) <= num(t.end) ? "In progress" : num(TODAY) < num(t.result) ? "Grading" : "Published";
  const btn = (a, label, cls = "", extra = "") => `<button type="button" class="sd-btn ${cls}" data-ex="${a}" ${extra}>${label}</button>`;
  const pick = (name, list, now, label) => `<select class="sd-btn sd-sel" data-exsel="${name}" aria-label="${label}">${list.map(x => `<option value="${x}" ${x === now ? "selected" : ""}>${name === "year" && ui.route === DASH ? `${x}/${String(+x + 1).slice(2)}` : x}</option>`).join("")}</select>`;
  const filters = extra => `${pick("fac", FAC, ui.fac, "Faculty")}${pick("year", ["2082", "2083", "2084"], ui.year, "Session")}${extra || ""}`;
  const head = (title, text, action) => `<div class="ad-head"><div><h2>${title}</h2><p class="sd-muted">${text}</p></div>${action || ""}</div>`;
  const empty = (title, text, action) => `<div class="ex-empty"><b>${title}</b><p class="sd-muted">${text}</p>${action}</div>`;
  const table = (cols, rows) => `<div class="table-wrapper" tabindex="0"><table class="data-table ar-table"><thead><tr>${cols.map(c => `<th>${c}</th>`).join("")}</tr></thead><tbody>${rows}</tbody></table></div>`;

  const cards = () => {
    const list = terms().filter(t => `${t.no} ${t.name}`.toLowerCase().includes(ui.q.toLowerCase()));
    if (!list.length) return `<section class="sf-card">${empty("No terminal exams yet", "Create a terminal exam for this faculty and session to get started.", btn("add-term", "+ New Term", "is-on"))}</section>`;
    return `<div class="${ui.list ? "" : "st-grid"}">${list.map(t => `<section class="sf-card"><h3><span>${t.no}. ${esc(t.name)}</span></h3><p class="sd-muted">${t.start} to ${t.end}<br>Result: ${t.result}</p><span class="ar-badge is-Approved">${status(t)}</span></section>`).join("")}</div>`;
  };

  VIEWS[DASH] = () => {
    ui.route = DASH;
    const all = terms(), count = s => all.filter(t => status(t) === s).length;
    return `<div class="sd-page">${head("Exam Dashboard", "Every terminal exam for a faculty and session. Pick one to run it end to end.", btn("add-term", "+ New Term", "is-on"))}
      <div class="sf-card"><div class="sd-bar">${filters(`<input class="sd-btn ar-search" id="ex-q" placeholder="Filter by exam name or number…" aria-label="Filter exams" value="${esc(ui.q)}" />${btn("grid", "⊞", ui.list ? "" : "is-on", 'aria-label="Grid view"')}${btn("list", "☰", ui.list ? "is-on" : "", 'aria-label="List view"')}`)}</div>
        <div class="sd-bar"><b>Manage</b>${btn("tab", "Terminals", "", 'data-tab="terms"')}${btn("tab", "Result Modules", "", 'data-tab="results"')}${btn("tab", "Class Modules", "", 'data-tab="classes"')}${btn("units", "Theme / Units")}</div></div>
      <div class="ex-kpis">${[["Terminals", all.length], ["In progress", count("In progress")], ["Grading", count("Grading")], ["Published", count("Published")]].map(k => `<div class="sf-card"><small>${k[0]}</small><b>${k[1]}</b></div>`).join("")}</div>
      <div id="ex-cards">${cards()}</div></div>`;
  };

  function termsTab() {
    const list = terms().sort((a, b) => {
      const v = t => ["start", "end", "result"].includes(ui.key) ? num(t[ui.key]) : t[ui.key];
      return (v(a) > v(b) ? 1 : v(a) < v(b) ? -1 : 0) * ui.dir;
    });
    const sort = (k, t) => `<button type="button" class="ml-sort" data-ex="sort" data-key="${k}">${t} ↕</button>`;
    const cell = (t, k) => ui.quick ? `<input class="sd-btn ex-in" data-exq="${k}" data-id="${t.id}" value="${esc(t[k])}" aria-label="${k}" />` : esc(t[k]);
    return `${head("Exam Term List", "Terminal exams of an academic session: weightage, dates, result time and mark entry.", btn("add-term", "+ Add Term Exam", "is-on"))}
      <div class="sf-card ar-bar">${filters()}<span class="sd-right">${btn("quick", ui.quick ? "Done" : "✏️ Quick Edit", ui.quick ? "is-on" : "")}</span></div>
      <section class="sf-card">${list.length ? table([sort("no", "Number"), sort("name", "Name"), sort("weight", "Final Weightage"), sort("start", "Start Date"), sort("end", "End Date"), sort("result", "Result Date"), "Result Time", "Mark Entry", "Exam Type"],
        list.map(t => `<tr><td>${t.no}</td><td>${cell(t, "name")}</td><td>${cell(t, "weight")} %</td><td>${cell(t, "start")}</td><td>${cell(t, "end")}</td><td>${cell(t, "result")}</td><td>${cell(t, "time")}</td><td>${btn("entry", t.entry, "", `data-id="${t.id}"`)}</td><td><span class="ar-badge is-Approved">${t.type}</span></td></tr>`).join(""))
        : empty("No term exam yet", "Add the first one for this faculty and session.", "")}</section>`;
  }

  function resultsTab() {
    const list = data().results.filter(r => r.fac === ui.fac && r.year === ui.year && r.mod === ui.mod);
    const add = btn("add-result", "📋 Add Result Module", "is-on");
    return `${head("Manage Result Module", "Result modules of an exam module, with their evaluation schema, grade sheet and mark entry switch.", add)}
      <div class="sf-card ar-bar">${filters(pick("mod", MODS, ui.mod, "Exam module"))}</div>
      <section class="sf-card"><p class="sd-muted">${list.length} result modules</p>${table(["Name", "Publish date", "Main evaluation schema", "Grade sheet", "Mark entry"], list.map(r => `<tr><td>${esc(r.name)}</td><td>${esc(r.date)}</td><td>${esc(r.schema)}</td><td>${esc(r.sheet)}</td><td>${esc(r.entry)}</td></tr>`).join(""))}
        ${list.length ? "" : empty("No result module yet", "This faculty, session and exam module has no result module.", add)}</section>`;
  }

  function classesTab() {
    const plus = ui.fac !== "School K-10";
    const list = plus ? ["12", "11"] : ["10", "9", "8", "7", "6", "5", "4", "3", "2", "1", "UKG", "LKG"];
    const key = c => `${ui.fac}|${ui.year}|${c}`;
    const start = c => plus || ["10", "9", "8"].includes(c) ? MODS[3] : ["7", "6"].includes(c) ? MODS[2] : MODS[1];
    const now = c => ui.draft?.[key(c)] || data().classes[key(c)] || start(c);
    return `${head("Session Wise Class Exam Module", "Choose the active exam module of each class.")}
      <div class="sf-card ar-bar">${filters()}</div>
      <section class="sf-card">${table(["SN", "Class", "Active module"], list.map((c, i) => `<tr><td>${i + 1}</td><td><b>${c}</b></td><td><div class="ex-radios" role="radiogroup" aria-label="Module for class ${c}">${MODS.map(m => `<label class="${now(c) === m ? "is-on" : ""}"><input type="radio" name="m${c}" data-exmod="${key(c)}" value="${m}" ${now(c) === m ? "checked" : ""} /> ${m}</label>`).join("")}</div></td></tr>`).join(""))}</section>
      <div class="sf-card sm-row"><span>${ui.draft ? "You have unsaved changes." : "All classes are saved."}</span>${btn("save-classes", "💾 Save", "is-on")}</div>`;
  }

  VIEWS[SETUP] = () => {
    ui.route = SETUP;
    return `<div class="sd-page"><div class="sf-tabs ar-tabs">${[["terms", "📁 Exam Terms"], ["results", "✅ Result Setup"], ["classes", "▦ Class Modules"]].map(([k, t]) => `<button type="button" class="${ui.tab === k ? "is-on" : ""}" data-ex="tab" data-tab="${k}">${t}</button>`).join("")}</div>
      ${ui.tab === "terms" ? termsTab() : ui.tab === "results" ? resultsTab() : classesTab()}</div>`;
  };

  const dlg = document.body.appendChild(document.createElement("dialog"));
  dlg.className = "ex-dialog";
  const datePattern = `\\d{1,2} (${MONTHS.join("|")}) 20\\d\\d`;
  const input = (name, label, value = "", extra = "required") => `<label>${label}<input name="${name}" value="${value}" ${extra} /></label>`;
  const dateInput = (name, label) => input(name, `${label} (e.g. ${TODAY})`, "", `required pattern="${datePattern}"`);
  const select = (name, label, list) => `<label>${label}<select name="${name}">${list.map(x => `<option>${x}</option>`).join("")}</select></label>`;
  const open = (title, kind, body) => {
    dlg.innerHTML = `<form data-kind="${kind}"><h3>${title}</h3><p>${esc(ui.fac)} · ${ui.year}</p>${body}<p class="ex-error" role="alert"></p><div><button type="button" data-ex="close">Cancel</button><button type="submit">Save</button></div></form>`;
    dlg.showModal();
  };

  document.addEventListener("click", e => {
    const b = e.target.closest("[data-ex]");
    if (!b) return;
    const a = b.dataset.ex;
    if (a === "close") return dlg.close();
    if (a === "add-term") return open("Add Term Exam", "term", input("no", "Number", terms().length + 1, 'type="number" min="1" required') + input("name", "Name") + input("weight", "Final weightage (%)", 100, 'type="number" min="0" max="100" required') + dateInput("start", "Start date") + dateInput("end", "End date") + dateInput("result", "Result date") + input("time", "Result time", "10:00", 'type="time" required') + select("entry", "Mark entry", ["Enabled", "Disabled"]) + select("type", "Exam type", ["Internal Exam", "Board Exam"]));
    if (a === "add-result") return open("Add Result Module", "result", input("name", "Name") + dateInput("date", "Publish date") + input("schema", "Main evaluation schema") + select("sheet", "Grade sheet", ["Standard", "Detailed"]) + select("entry", "Mark entry", ["Enabled", "Disabled"]));
    if (a === "units") return alert("Theme / Units is not built yet. Send its screenshot.");
    if (a === "tab") { ui.tab = b.dataset.tab; return ui.route === SETUP ? draw() : go(SETUP); }
    if (a === "grid" || a === "list") ui.list = a === "list";
    if (a === "quick") ui.quick = !ui.quick;
    if (a === "sort") { ui.dir = ui.key === b.dataset.key ? -ui.dir : 1; ui.key = b.dataset.key; }
    if (a === "entry") { const d = data(), t = d.terms.find(x => x.id === b.dataset.id); t.entry = t.entry === "Enabled" ? "Disabled" : "Enabled"; store(d); }
    if (a === "save-classes" && ui.draft) { const d = data(); Object.assign(d.classes, ui.draft); ui.draft = null; store(d); }
    draw();
  });

  document.addEventListener("submit", e => {
    if (!dlg.contains(e.target)) return;
    e.preventDefault();
    e.stopPropagation();
    const row = Object.fromEntries([...new FormData(e.target)].map(([k, v]) => [k, v.trim()]));
    if (row.start && (num(row.end) < num(row.start) || num(row.result) < num(row.end))) { dlg.querySelector(".ex-error").textContent = "Dates must be in order: start, end, result."; return; }
    const d = data(), kind = e.target.dataset.kind;
    if (kind === "term") d.terms.push({ ...row, no: +row.no, weight: +row.weight, id: `T${Date.now()}`, fac: ui.fac, year: ui.year });
    else d.results.push({ ...row, fac: ui.fac, year: ui.year, mod: ui.mod });
    store(d);
    dlg.close();
    draw();
  }, true);

  document.addEventListener("change", e => {
    const el = e.target, ds = el.dataset;
    if (ds.exsel) { ui[ds.exsel] = el.value; ui.draft = null; draw(); }
    if (ds.exmod) { ui.draft = { ...ui.draft, [ds.exmod]: el.value }; draw(); }
    if (ds.exq) {
      const d = data(), t = d.terms.find(x => x.id === ds.id), k = ds.exq, v = el.value.trim(), next = { ...t, [k]: v };
      const date = new RegExp(`^${datePattern}$`);
      const ok = ["start", "end", "result"].includes(k) ? date.test(v) && num(next.start) <= num(next.end) && num(next.end) <= num(next.result)
        : k === "weight" ? /^\d{1,3}$/.test(v) && +v <= 100 : k === "time" ? /^\d{2}:\d{2}$/.test(v) : v !== "";
      if (!ok) { el.value = t[k]; alert("That value is not valid."); return; }
      t[k] = k === "weight" ? +v : v;
      store(d);
    }
  });
  document.addEventListener("input", e => {
    if (e.target.id !== "ex-q") return;
    ui.q = e.target.value;
    document.getElementById("ex-cards").innerHTML = cards();
  });
})();
