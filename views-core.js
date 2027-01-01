// Core Views: Home Dashboard, Fees Hub, Collect Fee, Receipts, Students, Attendance
window.VIEWS = window.VIEWS || {};

window.VIEWS.home = function () {
  const s = window.STATE, H = window.HOME;
  const name = (s.profiles.find(p => p.id === s.activeProfileId) || s.profiles[0]).name.split(" ")[0];
  const hour = new Date().getHours();
  const greet = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
  const total = H.classes.reduce((t, c) => t + c[1], 0);
  const max = Math.max(...H.classes.map(c => c[1]));
  const card = (route, ic, body, extra = "") => `
    <button type="button" class="card hm-row" data-route="${route}">
      <span class="hm-ic">${icon(ic)}</span><span class="hm-grow">${body}</span>${extra}${icon("chevron-right")}
    </button>`;
  const head = (ic, title, route, count) => `
    <div class="card-header">
      <div class="card-title-row"><span class="hm-ic">${icon(ic)}</span><h2 class="card-title">${title}</h2>${count !== undefined ? `<span class="badge badge-emerald">${count}</span>` : ""}</div>
      <button class="btn-link" data-route="${route}">View all</button>
    </div>`;
  const table = (cols, rows) => `
    <div class="table-wrapper" tabindex="0"><table class="data-table">
      <thead><tr>${cols.map(c => `<th>${c}</th>`).join("")}</tr></thead>
      <tbody>${rows.map(r => `<tr>${r.map(c => `<td>${esc(c)}</td>`).join("")}</tr>`).join("")}</tbody>
    </table></div>`;
  const initials = n => esc(n.split(" ").map(x => x[0]).join("").slice(0, 2));

  return `<div class="hm">
    <div class="hm-top">
      <div><h2 class="greeting-title">${greet}, ${esc(name)}</h2><p class="greeting-sub">Poush 16, 2083 BS · 31 Dec 2026</p></div>
      <div class="hm-stats">${[[total, "Students"], [H.classes.length, "Classes"], [H.teachers, "Teachers"]].map(x => `<div><strong>${x[0]}</strong><span>${x[1]}</span></div>`).join("")}</div>
    </div>
    ${s.school.setupDismissed ? "" : `
    <div class="card hm-row" data-route="my-profile">
      <div class="progress-ring" style="--pct:${profilePercent()}"><div class="progress-ring-inner">${profilePercent()}%</div></div>
      <span class="hm-grow"><strong>Finish your profile, ${profilePercent()}%</strong><small>Next: About you. It takes a few minutes.</small></span>
      <button type="button" class="icon-btn" data-action="dismiss-setup" aria-label="Dismiss">${icon("x")}</button>
    </div>`}
    ${card("store-orders", "store", "<strong>2 orders wait for you</strong><small>Approve: 2 RJ45 Jack, Er. Kamal Shrestha</small>")}
    ${card("canteen-today", "utensils", "<small>Canteen, sold today</small><strong class='hm-big'>Rs 1,100</strong><small>15 orders. Rs 690 in the khatas</small>", "<span class='hm-spark'></span>")}
    ${card("my-exam-duties", "users", "<strong>Exam duty: 302</strong><small>Today, 11:00-14:00</small>")}
    <div class="chip-row">
      <button class="action-chip" data-route="attendance-student">${icon("clipboard-check")} Take Attendance</button>
      <button class="action-chip" data-action="open-add-notice">${icon("megaphone")} Add Notice</button>
      <button class="action-chip" data-action="open-add-student">${icon("plus")} Add Student</button>
      <button class="action-chip" data-route="marks-analysis">${icon("bar-chart")} View Results</button>
      <button class="action-chip" data-action="open-search">${icon("search")} Search Student</button>
    </div>
    <section class="card">
      <div class="card-title-row"><span class="hm-ic">${icon("clock")}</span><h2 class="card-title">Today's Class Routine</h2></div>
      <p class="hm-label">Finished Classes</p>
      ${table(["Faculty", "Class", "Period", "Subject", "Extra Period", "Start Time", "End Time"], H.routine.map(r => ["School K-10", r[0], r[1], "Computer Science", "NO", r[2], r[3]]))}
    </section>
    <div class="grid-2"><section class="card">
      ${head("users", "Admission Requests", "students-admissions", s.admissions.filter(a => admRow(a).status === "Pending").length)}
      ${s.admissions.filter(a => admRow(a).status === "Pending").slice(0, 4).map(a => `
        <button type="button" class="hm-item" data-route="students-admissions">
          <span class="avatar-circle">${initials(a.name)}</span>
          <span class="hm-grow"><b>${esc(a.name)}</b><small>${esc(a.targetGrade)}</small></span>${icon("chevron-right")}
        </button>`).join("")}
    </section></div>
    <div class="grid-2">
      <section class="card">
        ${head("megaphone", "Recent Notices", "comm-notices")}
        ${s.notices.slice(0, 4).map(n => `
          <button type="button" class="hm-item" data-action="view-notice" data-id="${esc(n.id)}">
            <span class="avatar-circle is-orange">${initials(n.author || name)}</span>
            <span class="hm-grow"><b>${esc(n.title)}</b><small>${esc(n.author || name)} · ${esc(n.date)}</small></span>
          </button>`).join("")}
      </section>
      <section class="card">
        <h2 class="card-title">Students by class</h2>
        ${H.classes.map(c => `<div class="hm-bar"><span>${c[0]}</span><i><em style="width:${(c[1] / max) * 100}%"></em></i><b>${c[1]}</b></div>`).join("")}
      </section>
    </div>
    <section class="card">
      <h2 class="card-title">Upcoming Exam Routine For School K-10 SECOND TERM EXAM 2083</h2>
      ${table(["Class", "Subject", "Subject Teachers", "Date"], H.exams)}
    </section>
  </div>`;
};

// Fees Hub — EXACT 12 cards matching the user's 3 Fees screenshots!
window.VIEWS["accounts-fees"] = function () {
  const s = window.STATE;
  const totalCollected = s.receipts.reduce((sum, r) => sum + r.amount, 0);
  const totalDue = s.students.reduce((sum, st) => sum + st.due, 0);
  const dueStudents = s.students.filter(st => st.due > 0).length;

  const topCards = [
    { icon: "receipt", title: "Receipts", desc: "Payment history, receipt reprint and reversal.", route: "accounts-receipts" },
    { icon: "file-spreadsheet", title: "Old Dues", desc: "Bring in what children owed in the old books.", action: "fee-info", topic: "Old Dues" },
    { icon: "landmark", title: "Bank Statements", desc: "Match money that came to the bank or wallet with children.", action: "fee-info", topic: "Bank Statements" },
    { icon: "qr-code", title: "How Parents Pay", desc: "The school's bank QR and online payment.", action: "show-qr" },
    { icon: "megaphone", title: "Reminders", desc: "Who owes what, with a message ready to copy.", action: "show-reminders" }
  ];

  const manageCards = [
    { icon: "calendar", title: "This Month's Fees", desc: "Bill the whole school at once, and new children's plans.", action: "fee-info", topic: "This Month's Fees" },
    { icon: "heart-handshake", title: "Discounts", desc: "Sibling, staff child and scholarship discounts.", action: "fee-info", topic: "Discounts" },
    { icon: "tag", title: "Fee Heads", desc: "Billable categories mapped to income accounts.", action: "fee-info", topic: "Fee Heads" },
    { icon: "calendar", title: "Fee Plans", desc: "Reusable fee schedules applied to classes.", action: "fee-info", topic: "Fee Plans" },
    { icon: "users", title: "Classes", desc: "Per-class rollups and the billing grid.", action: "fee-info", topic: "Class Billing Grid" },
    { icon: "user", title: "Students", desc: "Per-student schedules, edits and adjustments.", route: "students-directory" },
    { icon: "clock", title: "Late Fees", desc: "Overdue-fee policy and the late-fee & scholarship report.", action: "fee-info", topic: "Late Fees" }
  ];

  const renderCard = c => `
    <button type="button" class="hub-card" ${c.route ? `data-route="${c.route}"` : `data-action="${c.action}" data-topic="${esc(c.topic || "")}"`}>
      <div class="hub-card-top">
        <span class="hub-card-icon">${icon(c.icon)}</span>
        <h3 class="hub-card-title">${esc(c.title)}</h3>
      </div>
      <p class="hub-card-desc">${esc(c.desc)}</p>
    </button>
  `;

  return `
    <div class="kpi-grid">
      <div class="kpi-card">
        <div class="kpi-label">Collected (Sample)</div>
        <div class="kpi-val" style="color:var(--primary)">${formatNPR(totalCollected)}</div>
        <div class="kpi-note">${s.receipts.length} receipts issued</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Pending Dues</div>
        <div class="kpi-val" style="color:var(--danger)">${formatNPR(totalDue)}</div>
        <div class="kpi-note">${dueStudents} students with balance</div>
      </div>
      <div class="kpi-card" style="display:flex;align-items:center;justify-content:space-between;gap:12px">
        <div>
          <div class="kpi-label">Quick Action</div>
          <div class="kpi-note" style="margin-top:4px">Record cash, QR, or bank fee</div>
        </div>
        <button class="btn btn-primary" data-route="accounts-collect">${icon("plus")} Collect Fee</button>
      </div>
    </div>

    <div class="hub-grid">${topCards.map(renderCard).join("")}</div>

    <h2 class="hub-section-label">Manage</h2>
    <div class="hub-grid">${manageCards.map(renderCard).join("")}</div>
  `;
};

window.VIEWS["accounts-collect"] = function () {
  const s = window.STATE;
  return `
    <div class="grid-2">
      <section class="card">
        <div class="card-header">
          <div>
            <h2 class="card-title">Collect Student Fee</h2>
            <p class="card-subtitle">Payments are saved locally and immediately generate a printable receipt.</p>
          </div>
        </div>
        <form id="collect-fee-form">
          <div class="form-grid">
            <label class="field form-span-2">
              <span class="field-label">Select Student</span>
              <select class="select" name="studentId" required>
                ${s.students.map(st => `<option value="${esc(st.id)}" ${st.id === window.UI_FILTERS.feeStudent ? "selected" : ""}>${esc(st.name)} (${esc(st.grade)} ${esc(st.section)}) — Due: ${formatNPR(st.due)}</option>`).join("")}
              </select>
            </label>
            <label class="field">
              <span class="field-label">Amount (Rs.)</span>
              <input class="input" type="number" name="amount" min="1" step="1" placeholder="e.g. 3500" required />
            </label>
            <label class="field">
              <span class="field-label">Payment Method</span>
              <select class="select" name="mode">
                <option>Fonepay QR</option>
                <option>Cash</option>
                <option>eSewa</option>
                <option>Khalti</option>
                <option>Bank Transfer</option>
              </select>
            </label>
            <label class="field form-span-2">
              <span class="field-label">Fee Description / Month</span>
              <input class="input" type="text" name="note" value="Poush 2083 Monthly Tuition Fee" />
            </label>
          </div>
          <div class="form-actions">
            <button type="button" class="btn btn-secondary" data-route="accounts-fees">Back to Fees</button>
            <button type="submit" class="btn btn-primary">${icon("check")} Save &amp; Issue Receipt</button>
          </div>
        </form>
      </section>

      <section class="card">
        <div class="card-header">
          <h2 class="card-title">Students With Pending Dues</h2>
          <button class="btn-link" data-action="show-reminders">Copy Reminders</button>
        </div>
        <div class="list-stack">
          ${s.students.filter(st => st.due > 0).map(st => `
            <div class="list-item">
              <span class="avatar-circle is-soft">${esc(st.name.split(" ").map(x => x[0]).join("").slice(0, 2))}</span>
              <div class="list-item-body">
                <p class="list-item-title">${esc(st.name)}</p>
                <p class="list-item-sub">${esc(st.grade)} ${esc(st.section)} · Guardian: ${esc(st.guardian)}</p>
              </div>
              <span class="badge badge-danger">${formatNPR(st.due)}</span>
            </div>
          `).join("") || `<p class="card-subtitle">All sample students are fully paid!</p>`}
        </div>
      </section>
    </div>
  `;
};

window.VIEWS["accounts-receipts"] = function () {
  const s = window.STATE;
  return `
    <div class="card">
      <div class="card-header">
        <div>
          <h2 class="card-title">Fee Receipts History</h2>
          <p class="card-subtitle">Reprint receipts or reverse mistaken entries.</p>
        </div>
        <button class="btn btn-primary" data-route="accounts-collect">${icon("plus")} Collect Fee</button>
      </div>
      <div tabindex="0" role="region" aria-label="Fee receipts" class="table-wrapper">
        <table class="data-table stack-mobile">
          <thead><tr><th>Receipt No.</th><th>Student</th><th>Class</th><th>Mode</th><th>Date</th><th>Amount</th><th class="no-print">Actions</th></tr></thead>
          <tbody>
            ${s.receipts.map(r => `
              <tr>
                <th>${esc(r.no)}</th>
                <td data-label="Student">${esc(r.studentName)}</td>
                <td data-label="Class">${esc(r.grade)}</td>
                <td data-label="Mode"><span class="badge badge-emerald">${esc(r.mode)}</span></td>
                <td data-label="Date">${esc(r.date)}</td>
                <td data-label="Amount" style="font-weight:800;color:var(--primary)">${formatNPR(r.amount)}</td>
                <td data-label="Actions" class="no-print">
                  <div style="display:flex;gap:6px;justify-content:flex-end">
                    <button class="btn btn-sm btn-soft" data-action="print-receipt" data-no="${esc(r.no)}">${icon("printer")} Receipt</button>
                    <button class="btn btn-sm btn-danger-soft" data-action="reverse-receipt" data-no="${esc(r.no)}">Reverse</button>
                  </div>
                </td>
              </tr>
            `).join("")}
          </tbody>
        </table>
      </div>
    </div>
  `;
};

window.SD_CLASSES = ["LKG", "UKG", ...Array.from({ length: 10 }, (_, i) => `Grade ${i + 1}`)];
window.SD_SECTIONS = ["A", "B", "C", "D", "E", "F", "G"];
window.SD_SESSIONS = Array.from({ length: 26 }, (_, i) => String(2070 + i));
window.SD_UI = { year: "2083", section: "All", issue: "", key: "name", dir: 1, page: 1, size: 50, quick: false, school: "k10", session: true, status: "Any", grid: false, hide: [] };

window.VIEWS["students-directory"] = function () {
  const person = window.STATE.students.find(s => s.id === window.SD_PROFILE);
  if (person) return window.studentProfile(person);
  const all = window.STATE.students, ui = window.SD_UI, f = window.UI_FILTERS;
  const grade = f.studentGrade || "All", q = (f.studentQuery || "").trim().toLowerCase();
  const slot = s => `${s.grade}|${s.section}|${s.roll}`, seen = {};
  all.forEach(s => { if (s.roll) seen[slot(s)] = (seen[slot(s)] || 0) + 1; });
  const issues = {
    phone: ["No guardian phone", s => !/\d{7}/.test(s.phone || "")],
    roll: ["No roll", s => !s.roll],
    photo: ["No photo", s => !s.photo],
    dup: ["Duplicate roll", s => s.roll && seen[slot(s)] > 1]
  };
  const inSession = s => !ui.session || (s.session || "2083") === ui.year;
  const list = all.filter(s => inSession(s) && (ui.school === "All" || !/Grade 1[12]/.test(s.grade))
    && (ui.status === "Any" || s.status === ui.status)
    && (grade === "All" || s.grade === grade)
    && (ui.section === "All" || s.section === ui.section)
    && (!ui.issue || issues[ui.issue][1](s))
    && `${s.name} ${s.id} ${s.roll} ${s.guardian} ${s.phone}`.toLowerCase().includes(q))
    .sort((a, b) => String(a[ui.key]).localeCompare(String(b[ui.key]), undefined, { numeric: true }) * ui.dir);
  window.SD_LIST = list.map(s => s.id);
  const pages = Math.max(1, Math.ceil(list.length / ui.size));
  ui.page = Math.min(ui.page, pages);
  const start = (ui.page - 1) * ui.size, shown = list.slice(start, start + ui.size);
  const opts = (values, sel, label) => `<option value="All">${label}</option>` + [...new Set(values)].map(v => `<option ${v === sel ? "selected" : ""}>${esc(v)}</option>`).join("");
  const count = g => all.filter(s => s.gender === g).length;
  const head = (k, t) => `<th><button type="button" class="ml-sort" data-action="sd-sort" data-key="${k}">${t} ${ui.key === k ? (ui.dir > 0 ? "▲" : "▼") : "↕"}</button></th>`;
  const edit = (s, k) => ui.quick ? `<input class="input sd-edit" data-sd="${k}" data-id="${esc(s.id)}" value="${esc(s[k] || "")}" aria-label="${k} of ${esc(s.name)}" />` : esc(s[k] || "—");
  const page = (n, t, off) => `<button type="button" class="ml-page ${t === n && n === ui.page ? "is-on" : ""}" data-action="sd-page" data-page="${n}" ${off ? "disabled" : ""}>${t}</button>`;

  const n = st => all.filter(s => s.status === st).length;
  const btn = (act, label, on, extra = "") => `<button type="button" class="sd-btn ${on ? "is-on" : ""}" data-action="${act}" ${extra}>${label}</button>`;
  const sel = (id, label, options, off) => `<select id="${id}" class="sd-btn ${off ? "" : "sd-sel"}" aria-label="${label}" ${off ? "disabled" : ""}>${options}</select>`;
  const pick = (value, now, text) => `<option value="${value}" ${value === now ? "selected" : ""}>${text}</option>`;
  const stats = [["In this session", all.filter(inSession).length], ["Boys", count("Male")], ["Girls", count("Female")], ["Gender not recorded", all.length - count("Male") - count("Female")],
    ["New this session", all.filter(s => Number(s.id.split("-")[1]) > 1300).length], ["Disabled accounts", n("Disabled")]];
  const warn = Object.entries(issues).map(([k, [t, test]]) => btn("sd-issue", `${t} <b>${all.filter(test).length}</b>`, ui.issue === k, `data-issue="${k}" aria-pressed="${ui.issue === k}"`)).join("");

  return `
    <div class="sd-page">
    <div class="sd-top"><h2>Students</h2>
      <div class="sd-stats">${stats.map((x, i) => `<span class="${i ? "" : "is-on"}">${x[0]} <b>${x[1]}</b></span>`).join("")}</div>
      <details class="sd-menu"><summary class="sd-btn">⬆ Import ▾</summary><div>
        <label class="sd-btn sd-file">CSV file<input type="file" id="sd-import" accept=".csv" aria-label="Import CSV" /></label>
        ${btn("sd-template", "Get template")}</div></details>
      ${btn("export-students-csv", "⬇ Export")}
      ${btn("open-add-student", "👤+ Add student", true)}
    </div>
    <section class="sd-panel">
      <div class="sd-bar">
        <input id="student-search-input" class="sd-btn sd-search" type="search" placeholder="🔍 Search name, roll, reg. ID or phone    /" aria-label="Search students" value="${esc(f.studentQuery || "")}" />
        ${sel("sd-school", "Faculty", pick("k10", ui.school, "🎓 School K-10") + pick("All", ui.school, "🎓 All faculties"))}
        ${sel("sd-session", "Session", pick("All", ui.session ? ui.year : "All", "📅 All sessions") + SD_SESSIONS.map(y => pick(y, ui.session ? ui.year : "All", `📅 Session ${y}`)).join(""))}
        ${sel("sd-chosen", "Chosen session", "<option>👥 Chosen session</option>", true)}
        <select id="student-grade-filter" class="sd-btn" aria-label="Class">${opts(ui.school === "k10" ? SD_CLASSES : [...SD_CLASSES, ...all.map(s => s.grade)], grade, "📘 All classes")}</select>
        <select id="sd-section" class="sd-btn" aria-label="Section">${opts(SD_SECTIONS, ui.section, "▦ All sections")}</select>
      </div>
      <div class="sd-bar">
        <select id="sd-status" class="sd-btn" aria-label="Status">${pick("Any", ui.status, "⚪ Any status") + ["Active", "Disabled", "Past"].map(x => pick(x, ui.status, x)).join("")}</select>
        <span class="sd-right">${btn("sd-views", "🔖 Views")}${btn("sd-list", "☰", !ui.grid, 'aria-label="List view"')}${btn("sd-grid", "⊞", ui.grid, 'aria-label="Grid view"')}</span>
      </div>
      <div class="sd-bar">
        ${btn("sd-past", "🕘 Past students", ui.status === "Past")}${btn("sd-disabled", `🚫 Disabled ${n("Disabled")}`, ui.status === "Disabled")}
        <span class="sd-warns"><b>⚠ Needs attention</b>${warn}</span>
        ${ui.school === "k10" ? btn("sd-untag", "School K-10 ✕", false, 'data-tag="school"') : ""}
        ${ui.session ? btn("sd-untag", `Session ${ui.year} ✕`, false, 'data-tag="session"') : ""}
      </div>
      <div class="sd-bar">${btn("sd-clear", "Clear all")}
        <span class="sd-right"><span>${list.length} students</span>
        ${btn("sd-quick", `✏️ Quick edit <i class="sd-switch ${ui.quick ? "is-on" : ""}"></i>`, false, `role="switch" aria-checked="${ui.quick}"`)}
        ${btn("sd-columns", "▥ Columns")}</span></div>
    </section>
    <section class="card ${ui.grid ? "sd-grid" : ""} ${ui.hide.map(i => "sd-hide" + i).join(" ")}">
      <div class="table-wrapper" tabindex="0"><table class="data-table">
        <thead><tr>${head("name", "Student")}${head("grade", "Class")}${head("roll", "Roll")}${head("gender", "Gender")}<th>Guardian</th><th>Status</th></tr></thead>
        <tbody>${shown.map(s => `<tr>
          <td><button type="button" class="btn-link" data-action="view-student" data-id="${esc(s.id)}">${esc(s.name)}</button><br><small>${esc(s.id)}</small></td>
          <td>${esc(s.grade)} ${esc(s.section)}</td><td>${edit(s, "roll")}</td><td>${esc(s.gender || "—")}</td>
          <td>${esc(s.guardian)} ${issues.phone[1](s) && !ui.quick ? `<span class="badge badge-warning">No phone</span>` : edit(s, "phone")}</td>
          <td><span class="badge badge-success">● ${esc(s.status)}</span></td></tr>`).join("") || `<tr><td colspan="6">No students found.</td></tr>`}</tbody>
      </table></div>
      <div class="ml-foot"><span>Showing ${list.length ? start + 1 : 0} to ${start + shown.length} of ${list.length} students</span>
        <span class="ml-pages"><label>Rows per page <select id="sd-size" class="select input-inline">${[10, 25, 50].map(n => `<option ${n === ui.size ? "selected" : ""}>${n}</option>`).join("")}</select></label>
        ${page(ui.page - 1, "‹", ui.page === 1)}${Array.from({ length: pages }, (_, i) => page(i + 1, i + 1)).join("")}${page(ui.page + 1, "›", ui.page === pages)}</span></div>
    </section></div>`;
};

window.VIEWS["students-admissions"] = function () {
  const s = window.STATE;
  return `
    <div class="card">
      <div class="card-header">
        <div>
          <h2 class="card-title">Admission Inquiries</h2>
          <p class="card-subtitle">Approve an inquiry to enroll the student directly into the Student Directory.</p>
        </div>
        <button class="btn btn-primary" data-action="open-add-inquiry">${icon("plus")} New Inquiry</button>
      </div>
      <div tabindex="0" role="region" aria-label="Admission inquiries" class="table-wrapper">
        <table class="data-table stack-mobile">
          <thead><tr><th>Applicant</th><th>Applying For</th><th>Guardian</th><th>Status</th><th>Date</th><th class="no-print">Action</th></tr></thead>
          <tbody>
            ${s.admissions.map(a => `
              <tr>
                <th>${esc(a.name)}</th>
                <td data-label="Applying For">${esc(a.targetGrade)}</td>
                <td data-label="Guardian">${esc(a.guardian)} (${esc(a.phone)})</td>
                <td data-label="Status"><span class="badge ${a.status === "Documents Ready" ? "badge-success" : "badge-warning"}">${esc(a.status)}</span></td>
                <td data-label="Date">${esc(a.date)}</td>
                <td data-label="Action" class="no-print">
                  <button class="btn btn-sm btn-primary" data-action="enroll-inquiry" data-id="${esc(a.id)}">Enroll</button>
                </td>
              </tr>
            `).join("") || `<tr><td colspan="6" style="text-align:center;color:var(--text-muted)">No pending inquiries right now.</td></tr>`}
          </tbody>
        </table>
      </div>
    </div>
  `;
};

window.VIEWS["attendance-student"] = function () {
  const s = window.STATE;
  const dateKey = "2083-09-16";
  const att = s.attendance[dateKey] || {};
  const counts = { Present: 0, Absent: 0, Late: 0, Leave: 0 };
  s.students.forEach(st => { const v = att[st.id] || "Present"; counts[v] = (counts[v] || 0) + 1; });

  return `
    <div class="kpi-grid">
      <div class="kpi-card"><div class="kpi-label">Present</div><div class="kpi-val" style="color:var(--success)">${counts.Present}</div></div>
      <div class="kpi-card"><div class="kpi-label">Absent</div><div class="kpi-val" style="color:var(--danger)">${counts.Absent}</div></div>
      <div class="kpi-card"><div class="kpi-label">Late</div><div class="kpi-val" style="color:var(--warning)">${counts.Late}</div></div>
      <div class="kpi-card"><div class="kpi-label">On Leave</div><div class="kpi-val" style="color:var(--info)">${counts.Leave}</div></div>
    </div>

    <div class="card">
      <div class="card-header">
        <div>
          <h2 class="card-title">Daily Student Attendance — Poush 16, 2083</h2>
          <p class="card-subtitle">Tap P / A / L / Lv to mark each student. Changes save automatically.</p>
        </div>
        <div class="toolbar-group">
          <button class="btn btn-soft" data-action="mark-all-present">${icon("check")} Mark All Present</button>
          <button class="btn btn-primary" data-action="save-attendance-toast">Save Register</button>
        </div>
      </div>
      <div tabindex="0" role="region" aria-label="Student attendance register" class="table-wrapper">
        <table class="data-table stack-mobile">
          <thead><tr><th>Student</th><th>Class</th><th>Roll</th><th>Status</th></tr></thead>
          <tbody>
            ${s.students.map(st => {
              const cur = att[st.id] || "Present";
              return `
                <tr>
                  <th>${esc(st.name)}</th>
                  <td data-label="Class">${esc(st.grade)} ${esc(st.section)}</td>
                  <td data-label="Roll">${st.roll}</td>
                  <td data-label="Status">
                    <div class="att-toggle-group" role="group" aria-label="Attendance for ${esc(st.name)}">
                      ${["Present", "Absent", "Late", "Leave"].map(mode => {
                        const short = mode === "Leave" ? "Lv" : mode[0];
                        const cls = cur === mode ? `is-${mode.toLowerCase()}` : "";
                        return `<button type="button" class="att-pill ${cls}" data-action="set-student-att" data-id="${esc(st.id)}" data-status="${mode}" title="${mode}">${short}</button>`;
                      }).join("")}
                    </div>
                  </td>
                </tr>
              `;
            }).join("")}
          </tbody>
        </table>
      </div>
    </div>
  `;
};

window.VIEWS["attendance-staff"] = function () {
  const s = window.STATE;
  return `
    <div class="card">
      <div class="card-header">
        <div>
          <h2 class="card-title">Staff Attendance — Poush 16, 2083</h2>
          <p class="card-subtitle">Update teacher and staff daily status. Reflects live on the Home dashboard.</p>
        </div>
      </div>
      <div tabindex="0" role="region" aria-label="Staff attendance" class="table-wrapper">
        <table class="data-table stack-mobile">
          <thead><tr><th>Staff Member</th><th>Role</th><th>Department</th><th>Status</th></tr></thead>
          <tbody>
            ${s.staff.map(st => `
              <tr>
                <th>${esc(st.name)}</th>
                <td data-label="Role">${esc(st.role)}</td>
                <td data-label="Department">${esc(st.dept)}</td>
                <td data-label="Status">
                  <div class="att-toggle-group">
                    ${["Present", "Absent", "Late", "Leave"].map(mode => {
                      const short = mode === "Leave" ? "Lv" : mode[0];
                      const cls = st.status === mode ? `is-${mode.toLowerCase()}` : "";
                      return `<button type="button" class="att-pill ${cls}" data-action="set-staff-att" data-id="${esc(st.id)}" data-status="${mode}" title="${mode}">${short}</button>`;
                    }).join("")}
                  </div>
                </td>
              </tr>
            `).join("")}
          </tbody>
        </table>
      </div>
    </div>
  `;
};

window.VIEWS["attendance-late"] = function () {
  const att = window.STATE.attendance["2083-09-16"] || {};
  const lateStudents = window.STATE.students.filter(st => att[st.id] === "Late");
  return `
    <div class="card">
      <div class="card-header">
        <div>
          <h2 class="card-title">Late Arrivals Today</h2>
          <p class="card-subtitle">Students marked as Late (L) in today's attendance register.</p>
        </div>
        <button class="btn btn-soft" data-route="attendance-student">Open Attendance</button>
      </div>
      ${lateStudents.length ? `
        <div class="list-stack">
          ${lateStudents.map(st => `
            <div class="list-item">
              <span class="avatar-circle is-orange">${icon("clock")}</span>
              <div class="list-item-body">
                <p class="list-item-title">${esc(st.name)}</p>
                <p class="list-item-sub">${esc(st.grade)} ${esc(st.section)} · Guardian: ${esc(st.phone)}</p>
              </div>
              <span class="badge badge-warning">Late</span>
            </div>
          `).join("")}
        </div>` : `<div class="info-banner">${icon("check")} No late arrivals recorded today.</div>`}
    </div>
  `;
};
