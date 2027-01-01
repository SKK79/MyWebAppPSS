// Campus Operations Views: Staff, Library, Store, Canteen/Khata, Health, Notices, School Setup & Smart Placeholder Generator
window.VIEWS = window.VIEWS || {};

window.VIEWS["staff-directory"] = function () {
  return `
    <div class="card">
      <div class="card-header">
        <div>
          <h2 class="card-title">Staff Directory</h2>
          <p class="card-subtitle">Teaching faculty and administrative staff at Padmodaya Secondary School.</p>
        </div>
        <button class="btn btn-soft" data-route="attendance-staff">Staff Attendance</button>
      </div>
      <div tabindex="0" role="region" aria-label="Staff directory" class="table-wrapper">
        <table class="data-table stack-mobile">
          <thead><tr><th>Name</th><th>Role</th><th>Department</th><th>Phone</th><th>Today</th></tr></thead>
          <tbody>
            ${window.STATE.staff.map(st => `
              <tr>
                <th>${esc(st.name)}</th>
                <td data-label="Role">${esc(st.role)}</td>
                <td data-label="Department">${esc(st.dept)}</td>
                <td data-label="Phone">${esc(st.phone)}</td>
                <td data-label="Today"><span class="badge ${st.status === "Present" ? "badge-success" : st.status === "Leave" ? "badge-info" : st.status === "Late" ? "badge-warning" : "badge-danger"}">${esc(st.status)}</span></td>
              </tr>
            `).join("")}
          </tbody>
        </table>
      </div>
    </div>
  `;
};

window.VIEWS["staff-leave-requests"] = function () {
  return `
    <div class="card">
      <div class="card-header">
        <h2 class="card-title">Leave Requests</h2>
      </div>
      <div class="list-stack">
        ${window.STATE.leaveRequests.map(l => `
          <div class="list-item" style="flex-wrap:wrap">
            <span class="card-icon">${icon("calendar")}</span>
            <div class="list-item-body">
              <p class="list-item-title">${esc(l.staff)} — ${esc(l.type)} (${l.days} day${l.days > 1 ? "s" : ""})</p>
              <p class="list-item-sub">${esc(l.dates)}</p>
            </div>
            ${l.status === "Pending" ? `
              <div style="display:flex;gap:6px">
                <button class="btn btn-sm btn-primary" data-action="decide-leave" data-id="${esc(l.id)}" data-status="Approved">Approve</button>
                <button class="btn btn-sm btn-danger-soft" data-action="decide-leave" data-id="${esc(l.id)}" data-status="Declined">Decline</button>
              </div>
            ` : `<span class="badge ${l.status === "Approved" ? "badge-success" : "badge-danger"}">${esc(l.status)}</span>`}
          </div>
        `).join("")}
      </div>
    </div>
  `;
};

window.VIEWS["library-books"] = window.VIEWS["library-desk"] = function () {
  return `
    <div class="card">
      <div class="card-header">
        <div>
          <h2 class="card-title">Library Books &amp; Desk</h2>
          <p class="card-subtitle">Issue or return copies with one tap.</p>
        </div>
      </div>
      <div tabindex="0" role="region" aria-label="Library books" class="table-wrapper">
        <table class="data-table stack-mobile">
          <thead><tr><th>Title</th><th>Author</th><th>Shelf</th><th>Available</th><th class="no-print">Desk Action</th></tr></thead>
          <tbody>
            ${window.STATE.books.map(b => `
              <tr>
                <th>${esc(b.title)}</th>
                <td data-label="Author">${esc(b.author)}</td>
                <td data-label="Shelf">${esc(b.shelf)}</td>
                <td data-label="Available"><span class="badge ${b.available < 5 ? "badge-warning" : "badge-emerald"}">${b.available} / ${b.copies}</span></td>
                <td data-label="Desk Action" class="no-print">
                  <div style="display:flex;gap:6px;justify-content:flex-end">
                    <button class="btn btn-sm btn-soft" data-action="book-move" data-id="${esc(b.id)}" data-delta="-1">Issue</button>
                    <button class="btn btn-sm btn-secondary" data-action="book-move" data-id="${esc(b.id)}" data-delta="1">Return</button>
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

window.VIEWS["canteen-today"] = window.VIEWS["canteen-menu"] = function () {
  const totalSold = window.STATE.canteenMenu.reduce((sum, x) => sum + x.todaySold, 0);
  const estSales = window.STATE.canteenMenu.reduce((sum, x) => sum + (x.todaySold * x.price), 0);
  return `
    <div class="kpi-grid">
      <div class="kpi-card"><div class="kpi-label">Items Served Today</div><div class="kpi-val">${totalSold}</div></div>
      <div class="kpi-card"><div class="kpi-label">Estimated Sales</div><div class="kpi-val" style="color:var(--primary)">${formatNPR(estSales)}</div></div>
      <div class="kpi-card"><div class="kpi-label">Midday Meal Program</div><div class="kpi-val" style="font-size:1.1rem;color:var(--success)">Active (Nursery–5)</div></div>
    </div>
    <div class="card">
      <div class="card-header"><h2 class="card-title">Today's Canteen Menu &amp; Stock</h2></div>
      <div tabindex="0" role="region" aria-label="Canteen menu" class="table-wrapper">
        <table class="data-table stack-mobile">
          <thead><tr><th>Item</th><th>Price</th><th>Sold Today</th><th>Stock</th></tr></thead>
          <tbody>
            ${window.STATE.canteenMenu.map(item => `
              <tr>
                <th>${esc(item.item)}</th>
                <td data-label="Price">${formatNPR(item.price)}</td>
                <td data-label="Sold Today">${item.todaySold}</td>
                <td data-label="Stock"><span class="badge ${item.stock === "Available" ? "badge-success" : "badge-warning"}">${esc(item.stock)}</span></td>
              </tr>
            `).join("")}
          </tbody>
        </table>
      </div>
    </div>
  `;
};

window.VIEWS["health-medicines"] = function () {
  return `
    <div class="card">
      <div class="card-header">
        <div>
          <h2 class="card-title">Medicines &amp; Sanitary Pads Inventory</h2>
          <p class="card-subtitle">Managed by School Nurse Mina Neupane · Free pads available for students.</p>
        </div>
      </div>
      <div tabindex="0" role="region" aria-label="Health inventory" class="table-wrapper">
        <table class="data-table stack-mobile">
          <thead><tr><th>Supply Item</th><th>In Stock</th><th>Reorder Level</th><th>Status</th></tr></thead>
          <tbody>
            ${window.STATE.healthStock.map(h => `
              <tr>
                <th>${esc(h.item)}</th>
                <td data-label="In Stock"><strong>${h.qty}</strong></td>
                <td data-label="Reorder Level">${h.reorder}</td>
                <td data-label="Status"><span class="badge ${h.status === "Good" ? "badge-success" : "badge-warning"}">${esc(h.status)}</span></td>
              </tr>
            `).join("")}
          </tbody>
        </table>
      </div>
    </div>
  `;
};

window.VIEWS["store-items"] = function () {
  return `
    <div class="card">
      <div class="card-header"><h2 class="card-title">School Store Inventory</h2></div>
      <div class="hub-grid">
        ${window.STATE.storeItems.map(it => `
          <div class="kpi-card">
            <div class="kpi-label">${it.stock} in stock</div>
            <h3 style="margin:6px 0 4px;font-size:1rem">${esc(it.item)}</h3>
            <div style="font-weight:800;color:var(--primary)">${formatNPR(it.price)}</div>
          </div>
        `).join("")}
      </div>
    </div>
  `;
};

window.VIEWS["comm-notices"] = function () {
  return `
    <div class="card">
      <div class="card-header">
        <div>
          <h2 class="card-title">Notice Board</h2>
          <p class="card-subtitle">Publish announcements for students, teachers, and parents.</p>
        </div>
        <button class="btn btn-primary" data-action="open-add-notice">${icon("plus")} Post Notice</button>
      </div>
      <div class="list-stack">
        ${window.STATE.notices.map(n => `
          <article class="list-item" style="align-items:flex-start">
            <span class="avatar-circle is-orange">${icon("megaphone")}</span>
            <div class="list-item-body">
              <p class="list-item-title">${esc(n.title)}</p>
              <p class="list-item-sub">${esc(n.audience)} · ${esc(n.date)}</p>
              <p style="margin:6px 0 0;font-size:0.88rem;color:var(--text-secondary)">${esc(n.body)}</p>
            </div>
          </article>
        `).join("")}
      </div>
    </div>
  `;
};

window.VIEWS["setup-info"] = function () {
  const sc = window.STATE.school;
  return `
    <div class="card">
      <div class="card-header">
        <div>
          <h2 class="card-title">School Information</h2>
          <p class="card-subtitle">Update your school's profile shown on receipts, admit cards, and grade sheets.</p>
        </div>
      </div>
      <form id="school-info-form">
        <div class="form-grid">
          <label class="field form-span-2"><span class="field-label">School Name</span><input class="input" name="name" value="${esc(sc.name)}" required /></label>
          <label class="field form-span-2"><span class="field-label">Address</span><input class="input" name="address" value="${esc(sc.address)}" /></label>
          <label class="field"><span class="field-label">Phone</span><input class="input" name="phone" value="${esc(sc.phone)}" /></label>
          <label class="field"><span class="field-label">Email</span><input class="input" name="email" value="${esc(sc.email)}" /></label>
          <label class="field"><span class="field-label">Academic Year</span><input class="input" name="academicYear" value="${esc(sc.academicYear)}" /></label>
          <label class="field"><span class="field-label">EMIS School Code</span><input class="input" name="emisCode" value="${esc(sc.emisCode)}" /></label>
        </div>
        <div class="form-actions">
          <button type="button" class="btn btn-danger-soft" data-action="reset-demo">Reset Demo Data</button>
          <button type="submit" class="btn btn-primary">${icon("check")} Save School Details</button>
        </div>
      </form>
    </div>
  `;
};

window.VIEWS["setup-emis"] = function () {
  const sc = window.STATE.school;
  return `
    <div class="card">
      <div class="card-header">
        <h2 class="card-title">EMIS Integration (Nepal CEHRD)</h2>
        <span class="badge badge-emerald">Code: ${esc(sc.emisCode)}</span>
      </div>
      <p class="card-subtitle" style="margin-bottom:14px">Export the student list (with scholarships) as a CSV file for EMIS entry.</p>
      <div class="info-banner" style="margin-bottom:16px">${icon("info")} Local v1 Preview: This page is ready to connect to Excel/EMIS exports in Version 2.</div>
      <button class="btn btn-primary" data-action="export-students-csv">${icon("file-spreadsheet")} Export Sample Students (CSV)</button>
    </div>
  `;
};

// Clean, informative view builder for any remaining module routes so every single one of the 15 menus works!
window.renderModuleOverview = function (routeId) {
  const meta = window.ROUTE_META[routeId] || { title: "Module", group: "School Portal" };
  return `
    <div class="card">
      <div class="card-header">
        <div class="card-title-row">
          <span class="card-icon">${icon("info")}</span>
          <div>
            <h2 class="card-title">${esc(meta.title)}</h2>
            <p class="card-subtitle">${esc(meta.group)} · Padmodaya Secondary School</p>
          </div>
        </div>
        <span class="badge badge-emerald">Ready for Version 2</span>
      </div>
      <p style="margin:0 0 14px;color:var(--text-secondary)">
        This module is already wired into your school menu and ready to be customized. In Version 1, we built full working screens for <strong>Home</strong>, <strong>Students</strong>, <strong>Admissions</strong>, <strong>Attendance</strong>, <strong>Fees &amp; Receipts</strong>, <strong>Class &amp; Exam Routines</strong>, <strong>Mark Entry &amp; Grade Sheets</strong>, <strong>Staff</strong>, <strong>Library</strong>, <strong>Canteen</strong>, <strong>Health</strong>, <strong>Notices</strong>, and <strong>School Setup</strong>.
      </p>
      <div class="toolbar-group">
        <button class="btn btn-primary" data-route="home">Back to Home</button>
        <button class="btn btn-secondary" data-action="open-chat">Suggest What Goes Here</button>
      </div>
    </div>
  `;
};

// My Work → My Leave
window.BS_MONTHS = ["Baishakh", "Jestha", "Ashadh", "Shrawan", "Bhadra", "Ashwin", "Kartik", "Mangsir", "Poush", "Magh", "Falgun", "Chaitra"];
window.LEAVE_UI = { page: 1, size: 5, key: "date", dir: -1 };

window.VIEWS["my-leave"] = function () {
  const list = window.STATE.myLeave, ui = window.LEAVE_UI;
  const dateNum = t => { const [d, m, y] = t.split(" "); return y * 10000 + BS_MONTHS.indexOf(m) * 100 + Number(d); };
  const val = l => ui.key === "date" ? dateNum(l.date) : l[ui.key];
  const sorted = [...list].sort((a, b) => (val(a) > val(b) ? 1 : val(a) < val(b) ? -1 : 0) * ui.dir);
  const pages = Math.max(1, Math.ceil(sorted.length / ui.size));
  ui.page = Math.min(Math.max(ui.page, 1), pages);
  const start = (ui.page - 1) * ui.size;
  const shown = sorted.slice(start, start + ui.size);
  const approved = list.filter(l => l.status === "Approved");
  const counts = {};
  approved.forEach(l => { const k = l.type.split(" (")[0]; counts[k] = (counts[k] || 0) + 1; });
  const pageBtn = (n, label, off) => `<button type="button" class="ml-page ${n === ui.page ? "is-on" : ""}" data-action="leave-page" data-page="${n}" ${off ? "disabled" : ""}>${label}</button>`;
  const cols = [["type", "Leave Type"], ["date", "Start Date"], ["days", "Leave Days"], ["reason", "Reason"], ["status", "Status"]];

  return `
    <div class="ml-top">
      <div><h2 class="greeting-title">Apply For Leave Application</h2>
      <p class="greeting-sub">Your leave requests, and how many approved requests you have of each type.</p></div>
      <button class="btn btn-primary" data-action="open-apply-leave">${icon("plus")} Apply Now</button>
    </div>
    <div class="ml-grid">
      <section class="card">
        <h3 class="card-title">All Types of Leave Count</h3>
        ${Object.entries(counts).map(([k, n]) => `<div class="ml-count"><span>${esc(k)}</span><span>${n}</span></div>`).join("")}
        <div class="ml-count"><strong>Total Leave Count</strong><strong>${approved.length}</strong></div>
      </section>
      <section class="card">
        <h3 class="card-title" style="margin-bottom:12px">Your Leave Requests</h3>
        <div class="table-wrapper" tabindex="0"><table class="data-table">
          <thead><tr>${cols.map(([k, t]) => `<th><button type="button" class="ml-sort" data-action="leave-sort" data-key="${k}">${t} ${ui.key === k ? (ui.dir > 0 ? "▲" : "▼") : "↕"}</button></th>`).join("")}</tr></thead>
          <tbody>${shown.map(l => `<tr>
            <td>${esc(l.type)}</td><td>${esc(l.date)}</td><td>${l.days}</td><td>${esc(l.reason)}</td>
            <td><span class="badge ${l.status === "Approved" ? "badge-success" : l.status === "Declined" ? "badge-danger" : "badge-warning"}">● ${esc(l.status)}</span></td>
          </tr>`).join("")}</tbody>
        </table></div>
        <div class="ml-foot">
          <span>Showing ${list.length ? start + 1 : 0} to ${start + shown.length} of ${list.length} requests</span>
          <span class="ml-pages">
            <label>Rows per page <select id="leave-size" class="select input-inline">${[5, 10, 25].map(n => `<option ${n === ui.size ? "selected" : ""}>${n}</option>`).join("")}</select></label>
            ${pageBtn(ui.page - 1, "‹", ui.page === 1)}
            ${Array.from({ length: pages }, (_, i) => pageBtn(i + 1, i + 1)).join("")}
            ${pageBtn(ui.page + 1, "›", ui.page === pages)}
          </span>
        </div>
      </section>
    </div>`;
};

// My Work → My Exam Duties (days are in Poush 2083; 16 Poush = 31 Dec 2026)
window.EXAM_DUTIES = [
  { day: 16, room: "302", help: "Sudarshan Simkhada", items: ["2|Mathematics|1", "3|Mathematics|2", "4|Mathematics|1", "6B|Mathematics|1", "7B|Mathematics|14", "8A|Mathematics|1", "9A|Mathematics|14", "10A|Mathematics|3", "LKG|Mathematics|2"] },
  { day: 19, room: "301", help: "INU PAHADI", items: ["9A|Social Studies|2"] },
  { day: 20, room: "Room 2", help: "Ramchandra Pokharel", items: ["6B|Health, Physical and Creative Arts|1", "9A|Optional-I Economics|14", "9A|Optional-I Mathematics|14"] },
  { day: 22, room: "305", help: "Upendra Bohara", items: ["8|Optional Mathematics|14", "8|Social Studies & Human Value Edu.|14", "9|Optional-II Computer Science|1"] }
];

window.VIEWS["my-exam-duties"] = function () {
  const now = new Date();
  const today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  const list = window.EXAM_DUTIES.map(d => {
    const date = Date.UTC(2026, 11, 31 + d.day - 16);
    return { ...d, left: Math.round((date - today) / 86400000), weekday: new Date(date).toLocaleDateString("en-US", { weekday: "long", timeZone: "UTC" }) };
  });
  const card = d => `
    <article class="card ed-card ${d.left === 0 ? "is-today" : ""}">
      <div class="ed-top">
        <div><p class="ed-muted">${d.weekday}, ${d.day} Poush 2083</p><h3 class="ed-room">${esc(d.room)}</h3></div>
        <div style="text-align:right"><strong>11:00-14:00</strong><div class="ed-green">${d.left === 0 ? "Today" : d.left === 1 ? "Tomorrow" : d.left > 1 ? `In ${d.left} days` : "Done"}</div></div>
      </div>
      <div class="ed-chips">${d.items.map(i => { const [c, s, n] = i.split("|"); return `<span class="ed-chip"><b>${c}</b> ${esc(s)}, ${n}</span>`; }).join("")}</div>
      <p>Need a break or help? <button type="button" class="ed-help" data-action="ed-help" data-name="${esc(d.help)}">📞 ${esc(d.help)}</button></p>
      <p class="ed-muted">SECOND TERM EXAM</p>
    </article>`;
  const done = list.filter(d => d.left < 0);
  return `
    <div class="ed-wrap">
      <h2 class="card-title">My exam duties <span class="ed-muted" lang="ne">मेरो परीक्षा ड्युटी</span></h2>
      ${list.filter(d => d.left >= 0).map(card).join("") || `<p class="ed-muted">No upcoming duties.</p>`}
      <details><summary>Done in the last 30 days (${done.length + 1})</summary>
        <div class="ed-wrap">${done.map(card).join("")}<p class="ed-muted">1 earlier duty: details not added yet.</p></div>
      </details>
    </div>`;
};

// My Work → My Library Books
window.findBooks = function (q) {
  q = q.trim().toLowerCase();
  if (!q) return "";
  const hits = window.STATE.books.filter(b => (b.title + " " + b.author).toLowerCase().includes(q));
  return hits.map(b => `<div class="lb-row"><span><b>${esc(b.title)}</b><br><small>${esc(b.author)} · Shelf ${esc(b.shelf)}</small></span>
    <span class="badge ${b.available ? "badge-success" : "badge-warning"}">${b.available} of ${b.copies} available</span></div>`).join("")
    || `<p class="lb-muted">No book found.</p>`;
};

window.VIEWS["my-library-books"] = function () {
  const asked = window.STATE.bookRequests || [];
  return `
    <div class="lb-wrap">
      <div><h2 class="greeting-title">My Library Books</h2><p class="lb-muted">Your books from the school library.</p></div>
      <section class="card"><h3 class="card-title">With you now</h3><p class="lb-muted">You have no library book.</p></section>
      <section class="card"><h3 class="card-title">Find a book</h3>
        <input id="book-search" class="input lb-search" type="search" placeholder="🔍 Name or author" aria-label="Find a book" />
        <div id="book-results"></div>
      </section>
      <section class="card">
        <div class="lb-row"><h3 class="card-title">Books you asked for</h3><button class="btn btn-secondary" data-action="open-ask-book">Ask for a book</button></div>
        ${asked.map(r => `<div class="lb-row"><span><b>${esc(r.title)}</b>${r.author ? `<br><small>${esc(r.author)}</small>` : ""}</span><span class="badge badge-warning">Asked</span></div>`).join("")
          || `<p class="lb-muted">Tell the library which book it should buy.</p>`}
      </section>
    </div>`;
};

// My Work → My Canteen
window.CANTEEN_UI = { tab: "Order", day: 0, time: "As soon as possible", table: false };

window.VIEWS["my-canteen"] = function () {
  const ui = window.CANTEEN_UI;
  const pill = (k, v, label, on, off) => `<button type="button" class="ct-pill ${on ? "is-on" : ""}" data-action="ct" data-k="${k}" data-v="${v}" aria-pressed="${on}" ${off ? "disabled" : ""}>${label}</button>`;
  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(); d.setDate(d.getDate() + i);
    const label = i === 0 ? "Today" : i === 1 ? "Tomorrow" : d.toLocaleDateString("en-US", { weekday: "long" });
    return pill("day", i, label, ui.day === i, i > 0 && (d.getDay() === 0 || d.getDay() === 6));
  }).join("");
  const empty = t => `<section class="card ct-empty">${t}</section>`;
  const body = ui.tab === "Order" ? `
      <div class="ct-row">${days}</div>
      <div class="ct-row">${pill("table", "", "🪑 I sit at a table", ui.table)}
        ${["As soon as possible", "Tiffin 1:56 AM", "Lunch 6:12 AM"].map(t => pill("time", t, t, ui.time === t)).join("")}</div>
      ${empty("There is no menu for this day yet.")}`
    : empty(ui.tab === "Meal plans" ? "No meal plans added yet." : "Nothing is written in your khata yet.");
  return `
    <div class="ct-wrap">
      <section class="ct-hero">
        <div>Khata: To pay now</div>
        <div class="ct-amount">Rs 0</div>
        <div>Eat now, pay the canteen later.</div>
        <div class="ct-btns">
          <button type="button" class="ct-btn is-light" data-action="ct-qr">${icon("qr-code")} Show my QR</button>
          <button type="button" class="ct-btn" data-action="ct-scan">${icon("qr-code")} Scan table QR</button>
        </div>
        <div>The canteen scans it, sees who it is and writes the food in the khata.</div>
      </section>
      <div class="ct-row">${["Order", "Meal plans", "Khata"].map(t => pill("tab", t, t, ui.tab === t)).join("")}</div>
      ${body}
    </div>`;
};

// My Work → My Store Things. Edit this list to match your school store.
window.STORE_CATALOG = ["Apron", "Attendance register", "Badminton racket", "Ball pen", "Beaker", "Broom", "Bucket", "Carrom board", "CCTV camera", "Chalk box", "Chart paper", "Computer mouse", "Duster", "Eraser", "Extension cord", "File folder", "Football", "Glue stick", "Globe", "HDMI cable", "Ink bottle", "Jug", "Keyboard", "LAN cable", "Marker pen", "Microscope", "Notebook", "Overhead projector", "Paper ream", "Pen drive", "Question paper envelope", "Ruler", "RJ45 jack", "Scissors", "Stapler", "Test tube", "UPS battery", "Volleyball", "Whiteboard", "Xylophone", "Yarn", "Zip tie"].sort((a, b) => a.localeCompare(b));

// One letter shows the list from that letter to Z; more letters search the names
window.storeOptions = function (q) {
  const text = q.trim(), low = text.toLowerCase();
  const hits = window.STORE_CATALOG.filter(n => !low || (low.length === 1 ? n[0].toLowerCase() >= low : n.toLowerCase().includes(low)));
  const opt = (name, label) => `<button type="button" class="st-opt" data-action="store-ask" data-name="${esc(name)}">${label}</button>`;
  return hits.map(n => opt(n, `<b>+</b> ${esc(n)}`)).join("") + (text ? opt(text, `✏️ Ask for “${esc(text)}”`) : "");
};

window.VIEWS["my-store-things"] = function () {
  const asked = window.STATE.storeRequests || [];
  return `
    <div class="st-wrap">
      <h2 class="greeting-title">My Store Things</h2>
      <section class="card">
        <h3 class="card-title">Ask for something</h3>
        <input id="store-input" class="input st-input" placeholder="Type a letter or name" autocomplete="off" aria-label="Ask for something" />
        <div id="store-options" class="st-list" hidden></div>
        ${asked.map((n, i) => `<div class="st-asked"><span>${esc(n)}</span><span><span class="badge badge-warning">Asked</span> <button type="button" class="btn btn-sm btn-danger-soft" data-action="store-remove" data-i="${i}">Remove</button></span></div>`).join("")}
      </section>
      <section class="card st-empty">
        <h3 class="card-title">What I have</h3>
        <div class="st-ic">${icon("store")}</div>
        <strong>You have nothing from the store or a lab</strong>
      </section>
    </div>`;
};

// My Work → My Orders
window.ORDER_UI = { tab: "Open", q: "" };

window.orderList = function () {
  const ui = window.ORDER_UI, q = ui.q.trim().toLowerCase();
  const all = (window.STATE.myOrders || []).filter(o => o.done === (ui.tab === "Finished"));
  const hits = all.filter(o => `${o.item} ${o.type} ${o.note}`.toLowerCase().includes(q));
  if (!hits.length) return `<section class="card st-empty"><div class="st-ic">${icon("store")}</div>
    <strong>${q ? "No order found" : `No ${ui.tab.toLowerCase()} orders`}</strong>
    <span class="lb-muted">Ask for anything the school has to buy: goods, a repair, transport.</span></section>`;
  return `<section class="card">${hits.map(o => `<div class="st-asked">
    <span><b>${esc(o.item)}</b> × ${o.qty}<br><small>${esc(o.type)} · ${esc(o.date)}${o.note ? " · " + esc(o.note) : ""}</small></span>
    <span>${o.done ? `<span class="badge badge-success">Finished</span>` : `<span class="badge badge-warning">Open</span>
      <button type="button" class="btn btn-sm btn-soft" data-action="order-done" data-id="${o.id}">Mark finished</button>`}</span></div>`).join("")}</section>`;
};

window.VIEWS["my-orders"] = function () {
  const ui = window.ORDER_UI;
  return `
    <div class="mo-wrap">
      <div class="ml-top"><h2 class="greeting-title">My Orders</h2>
        <button class="btn btn-primary" data-action="open-ask-buy">${icon("plus")} Ask to buy</button></div>
      <div class="mo-bar">
        ${["Open", "Finished"].map(t => `<button type="button" class="ct-pill ${ui.tab === t ? "is-on" : ""}" data-action="order-tab" data-tab="${t}" aria-pressed="${ui.tab === t}">${t}</button>`).join("")}
        <input id="order-search" class="input mo-search" type="search" placeholder="Find an order" aria-label="Find an order" value="${esc(ui.q)}" />
      </div>
      <div id="order-list">${window.orderList()}</div>
    </div>`;
};

// My Work → My Pay
window.VIEWS["my-pay"] = function () {
  const asked = window.STATE.payQuestions || [];
  const kpi = (label, val) => `<div class="kpi-card"><div class="kpi-label">${label}</div><div class="kpi-val">${val}</div></div>`;
  return `
    <div class="mo-wrap">
      <h2 class="greeting-title">My pay <span class="ed-muted" lang="ne">मेरो तलब</span></h2>
      <p class="lb-muted" style="margin-bottom:16px">Only you and the pay office should see this.</p>
      <div class="kpi-grid">${kpi("Last net pay", "—")}${kpi("Approved payslips", 0)}${kpi("Current month", "Poush 2083")}</div>
      <section class="card st-empty" style="padding-bottom:32px">
        <div class="st-ic">${icon("banknote")}</div>
        <strong>No payslip yet</strong>
        <span class="lb-muted">Your payslip shows here when the school has approved the pay of a month.</span>
        <button class="btn btn-secondary" data-action="pay-sample">View sample payslip</button>
      </section>
      <section class="card" style="margin-top:16px">
        <div class="lb-row"><h3 class="card-title">Questions for the pay office</h3><button class="btn btn-primary" data-action="open-pay-question">Ask a question</button></div>
        ${asked.map(q => `<div class="st-asked"><span>${esc(q)}</span><span class="badge badge-warning">Saved, not sent</span></div>`).join("")
          || `<p class="lb-muted">No questions yet.</p>`}
      </section>
    </div>`;
};

// My Work → My Profile ("*" = locked until the app has a secure login)
window.PROFILE_SECTIONS = [
  ["About you", "users", ["Date of birth", "Gender", "Blood group", "Marital status", "Name in Nepali"]],
  ["Numbers", "file", ["*Citizenship number", "*National identity (NID) number", "*PAN"]],
  ["Address", "home", ["Permanent address", "Current address", "Second phone"]],
  ["Emergency", "info", ["Contact name", "Relation", "Phone"]],
  ["Job", "briefcase", ["Job", "Joined this school on", "Working time", "Kind of post"]],
  ["Bank", "banknote", ["Bank", "Branch", "*Account number", "Name on the account"]]
];
window.PROFILE_TAB = "mine";
window.me = () => window.STATE.profiles.find(p => p.id === window.STATE.activeProfileId) || window.STATE.profiles[0];
window.profileValue = f => (window.STATE.myProfile || {})[f] ?? (f === "Name on the account" ? me().name : "");
window.profilePercent = function () {
  const all = PROFILE_SECTIONS.flatMap(s => s[2]).filter(f => f[0] !== "*");
  return Math.round(all.filter(f => profileValue(f)).length / all.length * 100);
};

window.VIEWS["my-profile"] = function () {
  const u = me(), pct = profilePercent(), dark = window.STATE.darkLook;
  const tab = (id, label) => `<button type="button" class="pf-tab ${PROFILE_TAB === id ? "is-on" : ""}" data-action="pf-tab" data-tab="${id}">${label}</button>`;
  const row = (action, label, cls = "") => `<button type="button" class="pf-line ${cls}" data-action="${action}">${label}<span>›</span></button>`;
  const tabs = `<div class="pf-tabs">${tab("mine", "My Profile")}${tab("web", "Me on the Website")}</div>`;
  if (PROFILE_TAB === "web") return `<div class="mo-wrap">${tabs}<section class="card ct-empty">Nothing is set up for the website yet.</section></div>`;
  return `
    <div class="mo-wrap">${tabs}
      <section class="card pf-head">
        <label class="pf-photo" title="Change photo">
          ${window.STATE.myPhoto ? `<img src="${window.STATE.myPhoto}" alt="My photo" />` : `<span class="avatar-circle">${esc(u.name.split(" ").map(x => x[0]).join("").slice(0, 2))}</span>`}
          <span class="pf-cam">📷</span><input type="file" id="pf-photo-input" accept="image/*" aria-label="Change photo" />
        </label>
        <div class="pf-grow"><h2 class="greeting-title">${esc(u.name)}</h2>
          <p class="lb-muted">admin · ${esc(window.STATE.school.name)}</p>
          <p class="lb-muted">${esc(u.phone || "9766388756")} · ${esc(u.email)}</p></div>
        <div class="pf-finish">
          <div class="progress-ring" style="--pct:${pct}"><div class="progress-ring-inner">${pct}%</div></div>
          <div><strong>Finish your profile</strong><br><button class="btn btn-primary" data-action="pf-continue">Continue</button></div>
        </div>
      </section>
      <div class="pf-grid">${PROFILE_SECTIONS.map(([title, ic, fields], i) => `
        <section class="card">
          <div class="lb-row"><div class="card-title-row"><span class="hm-ic">${icon(ic)}</span><h3 class="card-title">${title}</h3></div>
            ${fields.some(f => f[0] !== "*") ? `<button class="btn-link" data-action="pf-edit" data-i="${i}">Edit</button>` : "<small>🔒 Locked</small>"}</div>
          ${fields.map(f => `<div class="pf-field"><span>${f.replace("*", "")}</span><b>${f[0] === "*" ? "Not filled in 🔒" : esc(profileValue(f) || "Not filled in")}</b></div>`).join("")}
        </section>`).join("")}
      </div>
      <section class="card">
        <h3 class="card-title">Account</h3><p class="lb-muted">Your photo, name, phone and email can be changed any time.</p>
        ${row("pf-account", "⚙️ Name, phone and email")}
        <button type="button" class="pf-line" data-action="pf-dark" role="switch" aria-checked="${!!dark}">🌙 Dark look<span>${dark ? "On" : "Off"}</span></button>
        ${row("pf-soon", "🫆 Sign in with fingerprint or face")}
        ${row("pf-soon", "✅ Profile changes of the staff")}
        ${row("pf-soon", "↪ Sign out", "is-red")}
      </section>
    </div>`;
};

// My Work → Help
window.HELP_UI = { open: null };
window.helpList = () => window.STATE.helpQuestions || [{
  id: "H-1", text: "Test question after the update. Please ignore.", topic: "How do I …?",
  by: "Test Principal", when: "30 Dec 2026 (15 Poush 2083), 11:10 AM", status: "Closed", replies: []
}];

window.VIEWS["my-help"] = function () {
  const list = helpList(), q = list.find(x => x.id === HELP_UI.open);
  const badge = x => `<span class="badge ${x.status === "Closed" ? "" : "badge-warning"}">${x.status}</span>`;
  return `
    <div class="ml-top">
      <div><h2 class="greeting-title">Help</h2><p class="greeting-sub">Ask the people who run this app. The answer comes here.</p></div>
      <button class="btn btn-primary" data-action="help-ask">${icon("plus")} Ask</button>
    </div>
    <div class="ml-grid">
      <div class="hp-list">${list.map(x => `
        <button type="button" class="card hp-item ${x.id === HELP_UI.open ? "is-on" : ""}" data-action="help-open" data-id="${x.id}" aria-pressed="${x.id === HELP_UI.open}">
          <span class="lb-row"><b>${esc(x.text)}</b>${badge(x)}</span>
          <small>${esc(x.topic)} · ${esc(x.by)} · ${esc(x.when)}</small>
        </button>`).join("")}
      </div>
      ${q ? `<section class="card">
        <div class="lb-row"><h3 class="card-title">${esc(q.topic)}</h3>${badge(q)}</div>
        <p class="hp-text">${esc(q.text)}</p><p class="lb-muted">${esc(q.by)} · ${esc(q.when)}</p>
        ${q.replies.map(r => `<p class="hp-reply">${esc(r)}</p>`).join("")}
        ${q.status === "Closed" ? `<p class="lb-muted">This question is closed.</p>` : `
          <form id="help-reply-form">
            <label class="field"><span class="field-label">Add more detail</span><textarea class="textarea" name="reply" rows="3" required></textarea></label>
            <div class="form-actions"><button type="button" class="btn btn-secondary" data-action="help-close">Close question</button><button type="submit" class="btn btn-primary">Add</button></div>
          </form>`}
      </section>` : `<section class="card st-empty" style="padding-bottom:40px"><div class="st-ic">${icon("info")}</div><strong>Choose a question</strong></section>`}
    </div>`;
};

// Student panel (opens from the directory)
window.STUDENT_FIELDS = [["father", "Father"], ["mother", "Mother"], ["guardian", "Guardian"], ["phone", "Guardian phone"], ["dob", "Date of birth"], ["gender", "Gender"], ["studentPhone", "Student phone"], ["email", "Email"], ["permanent", "Permanent address"], ["current", "Current address"]];

window.studentPanel = function (st) {
  const S = window.STATE, list = (window.SD_LIST || []).includes(st.id) ? window.SD_LIST : [st.id], i = list.indexOf(st.id);
  const days = Object.keys(S.attendance || {}).sort().reverse().filter(d => S.attendance[d][st.id]).map(d => S.attendance[d][st.id]);
  const pct = days.length ? Math.round(days.filter(x => x !== "Absent").length / days.length * 100) + "%" : "No record";
  const gpa = overallResult(S.marks[st.id]).gpa;
  const fees = S.receipts.filter(r => r.studentId === st.id || r.student === st.name || r.studentName === st.name);
  const digits = (st.phone || "").replace(/[^0-9+]/g, "");
  const call = t => digits ? `<a class="sp-call" href="tel:${digits}">📞 ${t || esc(st.phone)}</a>` : `<span class="sd-muted">No phone</span>`;
  const cls = `Class ${esc(st.grade.replace("Grade ", ""))}${st.section ? " " + esc(st.section) : ""} · Roll ${st.roll || "—"}`;
  const cell = (label, value, extra = "") => `<div><small>${label}</small><div>${esc(value && value !== "—" ? value : "Not recorded")}</div>${extra}</div>`;
  const section = (title, body, note = "") => `<section class="sp-sec"><h4>${title}<span>${note}</span></h4>${body}</section>`;
  const nav = (j, label) => `<button type="button" class="sd-btn" data-action="view-student" data-id="${j < 0 || j >= list.length ? "" : esc(list[j])}" ${j < 0 || j >= list.length ? "disabled" : ""}>${label}</button>`;
  const act = (a, label) => `<button type="button" class="sd-btn" data-action="${a}" data-id="${esc(st.id)}">${label}</button>`;

  return `
    <div class="sp-head"><span class="sp-av">${esc(st.name.split(" ").map(x => x[0]).join("").slice(0, 2))}</span>
      <div><div>${cls} <span class="badge badge-success">● ${esc(st.status)}</span></div>
      <div class="sd-muted">Reg ${esc(st.id)} ${act("sp-copy", "⧉")}</div></div></div>
    <div class="sp-row">
      ${digits ? `<a class="sd-btn" href="tel:${digits}">📞 Call guardian</a>` : `<button type="button" class="sd-btn" disabled>📞 Call guardian</button>`}
      <button type="button" class="sd-btn" data-route="accounts-collect" data-pay="${esc(st.id)}" data-dialog-close>💵 Collect fee</button>
      ${act("sp-idcard", "🪪 ID card")}
      <details class="sd-menu"><summary class="sd-btn" aria-label="More">⋮</summary><div>
        ${act("sp-edit", "Edit details")}${act("sp-status", st.status === "Disabled" ? "Enable" : "Disable")}${act("sp-past", st.status === "Past" ? "Restore" : "Move to past students")}</div></details>
    </div>
    <div class="sp-kpis">${[["Attendance", pct], ["Fee due", formatNPR(st.due)], ["Last exam GPA", gpa === "—" ? "No result" : gpa], ["Behaviour notes", (st.behaviour || []).length]].map(k => `<div><small>${k[0]}</small><b>${k[1]}</b></div>`).join("")}</div>
    ${section("GUARDIANS", `<div class="sp-two">${cell("Father", st.father)}${cell("Mother", st.mother)}${cell("Guardian", st.guardian, call())}</div>`)}
    ${section("DETAILS", `<div class="sp-two">${cell("Date of birth", st.dob)}${cell("Gender", st.gender)}${cell("Student phone", st.studentPhone)}${cell("Email", st.email)}${cell("Permanent address", st.permanent)}${cell("Current address", st.current)}${cell("Faculty", /Grade 1[12]/.test(st.grade) ? "+2" : "School K-10")}${cell("Session", "Session 2083")}</div>`)}
    ${section("RECENT ATTENDANCE", days.length ? days.slice(0, 20).map(x => `<i class="sp-dot ${x === "Absent" ? "is-no" : x === "Present" ? "" : "is-late"}" title="${esc(x)}"></i>`).join("") : `<p class="sd-muted">No attendance marked yet.</p>`, days.length ? `Last ${Math.min(days.length, 20)} marked days, newest first` : "")}
    ${section("FEES", fees.map(r => `<div class="sp-line"><span>${esc(r.no)} · ${esc(r.date)}</span><span>${formatNPR(r.amount)}</span></div>`).join("") || `<p class="sd-muted">No receipts yet.</p>`)}
    ${section("ENROLLMENT HISTORY", `<div class="sp-line"><span>Session 2083</span><span>${cls}</span></div>`)}
    <div class="sp-foot">${nav(i - 1, "← Previous")}${nav(i + 1, "Next →")}<span class="sd-muted">${i + 1} of ${list.length}</span>
      <button type="button" class="sd-btn is-on" data-action="sp-full" data-id="${esc(st.id)}">Open full profile ⤢</button></div>`;
};

// Full student profile (shown inside Student Directory)
window.SD_PROFILE = null;
window.SD_TAB = "Overview";

window.studentProfile = function (st) {
  const S = window.STATE, id = esc(st.id), tab = window.SD_TAB;
  const days = Object.keys(S.attendance || {}).sort().reverse().filter(d => S.attendance[d][st.id]).map(d => [d, S.attendance[d][st.id]]);
  const n = v => days.filter(d => d[1] === v).length;
  const pct = days.length ? Math.round((days.length - n("Absent")) / days.length * 100) : 0;
  const marks = S.marks[st.id] || {}, res = overallResult(marks);
  const fees = S.receipts.filter(r => r.studentId === st.id || r.student === st.name || r.studentName === st.name);
  const digits = (st.phone || "").replace(/[^0-9+]/g, "");
  const cls = `Class ${esc(st.grade.replace("Grade ", ""))}${st.section ? " " + esc(st.section) : ""}`;
  const btn = (a, label, on, extra = "") => `<button type="button" class="sd-btn ${on ? "is-on" : ""}" data-action="${a}" data-id="${id}" ${extra}>${label}</button>`;
  const collect = `<button type="button" class="sd-btn is-on" data-route="accounts-collect" data-pay="${id}" data-dialog-close>💵 Collect fee</button>`;
  const card = (title, body, link = "") => `<section class="sf-card"><h3>${title}<span>${link}</span></h3>${body}</section>`;
  const go = (t, label) => `<button type="button" class="btn-link" data-action="sf-tab" data-id="${id}" data-tab="${t}">${label}</button>`;
  const val = v => v && v !== "—" ? `<b>${esc(v)}</b>` : `<span class="sd-muted">Not recorded</span>`;
  const cells = list => `<div class="sp-two">${list.map(c => `<div><small>${c[0]}</small><div>${val(c[1])}</div></div>`).join("")}</div>`;
  const input = (k, label) => `<div><small>${label}</small><input class="sd-btn sf-input" data-sf="${k}" data-id="${id}" value="${esc(st[k] || "")}" aria-label="${label}" /></div>`;
  const lines = (list, empty) => list.join("") || `<p class="sd-muted">${empty}</p>`;
  const line = (a, b) => `<div class="sp-line"><span>${a}</span><span>${b}</span></div>`;

  const parts = (st.dob || "").trim().split(/\s+/), month = BS_MONTHS.indexOf(parts[1]);
  const age = month < 0 || !+parts[2] ? "" : `${2083 - parts[2] - (month > 8 || (month === 8 && +parts[0] > 16) ? 1 : 0)} years`;

  const attendance = card("Attendance", days.length ? `<div class="sf-att"><div class="sf-ring" style="--p:${pct}"><span>${pct}%</span></div>
    <div><b>${days.length - n("Absent")} of ${days.length} days present</b><br><span class="sd-muted">${n("Absent")} absent · ${n("Half Day")} half day · ${n("Late")} late</span></div></div>` : `<p class="sd-muted">No attendance marked yet.</p>`, go("Attendance", "View attendance"));
  const exam = card("Latest exam result", line("Latest marks", `<b class="sp-call">${res.gpa === "—" ? "No GPA" : res.gpa}</b>`), go("Exams and results", "View results"));
  const feeCard = card("Fee summary", line("Fee due", `<b>${formatNPR(st.due)}</b>`) + lines(fees.slice(0, 3).map(r => line(esc(r.no), formatNPR(r.amount))), "No receipts for this student.") + collect, go("Fees", "View fees"));

  const views = {
    "Overview": `<div class="sf-grid"><div>
      ${card("Personal details", cells([["Full name", st.name], ["Date of birth", st.dob], ["Age", age], ["Gender", st.gender], ["Religion 🔒", ""], ["Caste 🔒", ""], ["Email", st.email], ["Mobile", st.studentPhone]]))}
      ${card("Identity and enrolment", `<div class="sp-two"><div><small>Registration number</small><div><b>${id}</b></div></div>${input("neb", "NEB registration")}${input("roll", "Roll number")}${input("section", "Section")}${input("symbol", "Symbol number")}${input("emis", "EMIS number")}</div><p class="sd-muted">These boxes save when you press Enter or leave the box.</p>`)}
      ${card("Family and contact", [["father", "Father"], ["mother", "Mother"], ["guardian", "Guardian"]].map(([k, label]) => `<div class="sf-person"><div><b>${esc(st[k] || "Not recorded")}</b><br><small>${label}</small><br>${k === "guardian" && digits ? `<a class="sp-call" href="tel:${digits}">${esc(st.phone)}</a>` : `<span class="sd-muted">No phone recorded</span>`}</div>
        ${k === "guardian" && digits ? `<span><a class="sd-btn" href="tel:${digits}" aria-label="Call">📞</a> <a class="sd-btn" href="sms:${digits}" aria-label="Message">💬</a></span>` : ""}</div>`).join(""))}
      ${card("Address", cells([["Permanent address", st.permanent], ["Current address", st.current]]))}
      </div><div>${attendance}${exam}${feeCard}${card("Previous classes", `<p class="sd-muted">No earlier classes on record.</p>`)}</div></div>`,
    "Attendance": attendance + card("Marked days", lines(days.map(d => line(esc(d[0]), esc(d[1]))), "No attendance marked yet.")),
    "Exams and results": card("Marks", lines(SUBJECTS.filter(x => marks[x] !== undefined).map(x => line(x, marks[x])), "No marks entered.") + line("<b>Result</b>", `<b>${res.grade}${res.gpa === "—" ? "" : " · GPA " + res.gpa}</b>`)),
    "Fees": feeCard + card("All receipts", lines(fees.map(r => line(`${esc(r.no)} · ${esc(r.date)}`, formatNPR(r.amount))), "No receipts yet.")),
    "Behaviour": card("Behaviour notes", lines((st.behaviour || []).map(x => line(esc(x), "")), "No notes yet.") + btn("sf-note", "+ Add note")),
    "History": card("Enrolment history", line("Session 2083", `${cls} · Roll ${st.roll || "—"}`))
  };

  return `<div class="sd-page">
    <button type="button" class="sd-btn sf-back" data-action="sf-back" data-id="${id}">← Back to students</button>
    <header class="sf-head"><span class="sp-av">${esc(st.name.split(" ").map(x => x[0]).join("").slice(0, 2))}</span>
      <div class="sf-grow"><h2>${esc(st.name)} <span class="badge badge-success">● ${esc(st.status)}</span></h2>
        <div class="sd-muted">${cls} · Roll ${st.roll || "—"} · Session 2083 · ${/Grade 1[12]/.test(st.grade) ? "+2" : "School K-10"}</div>${btn("sp-copy", `Reg ${id} ⧉`)}</div>
      <div class="sp-row">${btn("sp-edit", "✏️ Edit")}${collect}${btn("sp-idcard", "🪪 Print ID card")}
        <details class="sd-menu"><summary class="sd-btn" aria-label="More">⋯</summary><div>${btn("sp-status", st.status === "Disabled" ? "Enable" : "Disable")}${btn("sp-past", st.status === "Past" ? "Restore" : "Move to past students")}</div></details></div>
      <nav class="sf-tabs">${Object.keys(views).map(t => `<button type="button" class="${t === tab ? "is-on" : ""}" data-action="sf-tab" data-id="${id}" data-tab="${t}">${t}</button>`).join("")}</nav>
    </header>
    <div class="sf-banner"><span>ℹ️ <b>Data quality:</b> ${[!st.photo && "No photo", !digits && "No guardian phone", !st.roll && "No roll", !st.dob && "No date of birth"].filter(Boolean).join(", ") || "Looks good"}</span>${btn("sp-edit", "Fix in editor")}</div>
    ${card("Discipline", lines(discList().filter(r => r.studentId === st.id).map(r => line(esc(discText(r)), esc(r.status))).concat((st.discipline || []).map(x => line(esc(x), ""))), "No action recorded."), btn("sf-discipline", "⚖️ Send home or suspend"))}
    ${views[tab]}
  </div>`;
};

// Students → Admissions: five-step form on top of the request list
window.ADM = { open: false, step: 0, data: {} };
const ADM_GROUPS = {
  "School K-10": ["LKG", "UKG", ...Array.from({ length: 10 }, (_, i) => `Grade ${i + 1}`)],
  ...Object.fromEntries(["Science", "Management", "Humanities", "Education", "Law"].map(g => [`${g} (+2)`, [`Grade 11 ${g}`, `Grade 12 ${g}`]]))
};
const ADM_STEPS = [
  ["Class", "Group and class", "Choose the admission group first, then the class you are applying for."],
  ["Student", "Student details", "About the child who is applying."],
  ["Father", "Father", "Leave empty if not known."],
  ["Mother", "Mother", "Leave empty if not known."],
  ["Guardian and files", "Guardian and files", "Who the school should contact."]
];
const ADM_FIELDS = [
  [],
  [["name", "Full name", true], ["dob", "Date of birth (B.S.)"], ["gender", "Gender", true, ["Male", "Female", "Other"]], ["studentPhone", "Student phone"], ["email", "Email"], ["permanent", "Permanent address"], ["current", "Current address"]],
  [["father", "Father's name"], ["fatherPhone", "Father's phone"], ["fatherJob", "Father's job"]],
  [["mother", "Mother's name"], ["motherPhone", "Mother's phone"], ["motherJob", "Mother's job"]],
  [["guardian", "Guardian's name", true], ["relation", "Relation to student"], ["phone", "Guardian's phone", true]]
];

window.VIEWS["students-admissions"] = function () {
  const { open, step, data } = window.ADM;
  if (!open) return admRequests();
  const star = req => req ? `<i class="ad-star">*</i>` : "";
  const select = (name, label, options, placeholder) => `<label class="ad-field"><span>${label}${star(true)}</span>
    <select class="sd-btn" name="${name}" required><option value="">${placeholder}</option>${options.map(o => `<option ${data[name] === o ? "selected" : ""}>${o}</option>`).join("")}</select></label>`;
  const field = ([name, label, req, options]) => options ? select(name, label, options, "Select") : `<label class="ad-field"><span>${label}${star(req)}</span>
    <input class="sd-btn" name="${name}" type="${name === "email" ? "email" : "text"}" value="${esc(data[name] || "")}" ${req ? 'required pattern=".*\\S.*"' : ""} ${/phone/i.test(name) ? 'pattern="[0-9+\\- ]{7,15}"' : ""} /></label>`;
  const body = step === 0
    ? select("group", "Admission group", Object.keys(ADM_GROUPS), "Select Admission Group") + (ADM_GROUPS[data.group] ? select("targetGrade", "Class", ADM_GROUPS[data.group], "Select Class") : "")
    : ADM_FIELDS[step].map(field).join("") + (step === 4 ? ["Photo", "Birth certificate"].map(x => `<label class="ad-field"><span>${x}</span><input class="sd-btn" type="file" data-file="${x}" accept="image/*,.pdf" />
        <small class="sd-muted">${esc((data.files || {})[x] || "Only the file name is noted; the file is not saved.")}</small></label>`).join("") : "");
  return `<div class="sd-page"><div class="ad-wrap">
    <button type="button" class="sd-btn sf-back" data-action="adm-close">← Back to admissions</button>
    <div class="ad-inner">
      <div class="ad-head"><div><h2>Admission form</h2><p class="sd-muted">Fill in an application on behalf of a family. It is added to the request list.</p></div>
        <button type="button" class="sd-btn" data-action="adm-close">☰ Request list</button></div>
      <ol class="sf-card ad-steps">${ADM_STEPS.map((s, i) => `<li class="${i === step ? "is-on" : ""}" ${i === step ? 'aria-current="step"' : ""}><b>${i < step ? "✓" : i + 1}</b>${s[0]}</li>`).join("")}</ol>
      <form id="adm-form" class="sf-card">
        <h3><span>🎓 ${ADM_STEPS[step][1]}</span></h3><p class="sd-muted">${ADM_STEPS[step][2]}</p>
        <div class="ad-grid">${body}</div>
        ${step || data.targetGrade ? `<div class="ad-nav">${step ? `<button type="button" class="sd-btn" data-action="adm-prev">← Back</button>` : ""}
          <button type="submit" class="sd-btn is-on">${step === 4 ? "Submit application" : "Next →"}</button></div>` : ""}
      </form>
    </div></div></div>`;
};

// Admission requests list
window.AR = { tab: "req", q: "", status: "All", key: "", dir: 1, page: 1, size: 8, hide: [] };
window.admRow = function (a) {
  const d = a.details || {}, g = a.targetGrade || "";
  const plus = g.match(/^Grade (1[12]) (.+)$/);
  return { id: a.id, name: a.name, gender: d.gender || "—", dob: d.dob || "—", contact: a.phone || "—", father: d.father || "—", mother: d.mother || "—",
    faculty: plus ? (plus[2] === "Mgmt" ? "Management" : plus[2]) : "School K-10", cls: g.replace("Grade ", ""), applied: a.date || "—",
    status: ["Approved", "Declined"].includes(a.status) ? a.status : "Pending" };
};
const AR_COLS = [["name", "Applicant", true], ["gender", "Gender", true], ["dob", "Date of birth"], ["contact", "Contact"], ["father", "Father"], ["mother", "Mother"], ["faculty", "Faculty"], ["cls", "Class"], ["applied", "Applied", true], ["status", "Status", true]];
window.admTable = function () {
  const ui = window.AR, q = ui.q.trim().toLowerCase();
  const list = window.STATE.admissions.map(admRow).filter(r => (ui.status === "All" || r.status === ui.status)
    && `${r.name} ${r.cls} ${r.faculty} ${r.contact}`.toLowerCase().includes(q));
  if (ui.key) list.sort((a, b) => a[ui.key].localeCompare(b[ui.key], undefined, { numeric: true }) * ui.dir);
  const pages = Math.max(1, Math.ceil(list.length / ui.size));
  ui.page = Math.min(ui.page, pages);
  const start = (ui.page - 1) * ui.size, shown = list.slice(start, start + ui.size);
  const page = (n, t, off) => `<button type="button" class="ml-page ${t === n && n === ui.page ? "is-on" : ""}" data-action="ar-page" data-page="${n}" ${off ? "disabled" : ""}>${t}</button>`;
  const initials = n => esc(n.split(" ").map(x => x[0]).join("").slice(0, 2));
  return `<div class="${ui.hide.map(i => "sd-hide" + i).join(" ")}"><div class="table-wrapper" tabindex="0"><table class="data-table ar-table">
    <thead><tr>${AR_COLS.map(([k, t, sort]) => `<th>${sort ? `<button type="button" class="ml-sort" data-action="ar-sort" data-key="${k}">${t} ${ui.key === k ? (ui.dir > 0 ? "▲" : "▼") : "↕"}</button>` : t}</th>`).join("")}</tr></thead>
    <tbody>${shown.map(r => `<tr>${AR_COLS.map(([k]) => k === "name"
      ? `<td><button type="button" class="ar-name" data-action="ar-open" data-id="${esc(r.id)}"><span class="ar-av">${initials(r.name)}</span>${esc(r.name)}</button></td>`
      : k === "status" ? `<td><span class="ar-badge is-${r.status}">● ${r.status}</span></td>` : `<td>${esc(r[k])}</td>`).join("")}</tr>`).join("") || `<tr><td colspan="10">No requests found.</td></tr>`}</tbody>
  </table></div>
  <div class="ml-foot"><span>Showing ${list.length ? start + 1 : 0} to ${start + shown.length} of ${list.length} requests</span>
    <span class="ml-pages"><label>Rows per page <select id="ar-size" class="sd-btn">${[8, 25, 50].map(n => `<option ${n === ui.size ? "selected" : ""}>${n}</option>`).join("")}</select></label>
    ${page(ui.page - 1, "‹", ui.page === 1)}${Array.from({ length: pages }, (_, i) => page(i + 1, i + 1)).join("")}${page(ui.page + 1, "›", ui.page === pages)}</span></div></div>`;
};
window.admRequests = function () {
  const ui = window.AR, link = "https://aicup.online/admissionform/1";
  const tab = (id, t) => `<button type="button" class="${ui.tab === id ? "is-on" : ""}" data-action="ar-tab" data-tab="${id}">${t}</button>`;
  const head = `<div class="sf-tabs ar-tabs">${tab("req", "👤 Admission Requests")}${tab("mail", "✉️ Admission Email")}</div>`;
  if (ui.tab === "mail") return `<div class="sd-page">${head}<form id="ar-mail-form" class="sf-card"><h3><span>Admission email</span></h3>
    <p class="sd-muted">Write the message for new families. It is saved here, but this app cannot send email yet.</p>
    <textarea class="sd-btn ar-mail" name="text" rows="8" aria-label="Email message">${esc(window.STATE.admMail || "")}</textarea>
    <div class="ad-nav"><button type="submit" class="sd-btn is-on">Save</button></div></form></div>`;
  return `<div class="sd-page">${head}
    <div class="ad-head"><div><h2>Admission Requests</h2><p class="sd-muted">Applications sent in from the admission form. Open one to approve or reject it.</p></div>
      <button type="button" class="sd-btn is-on" data-action="adm-open">📝 Admission form</button></div>
    <section class="sf-card"><p><b>Your school's form for new families.</b> Send this link or put it on your website. It opens your form at once, with no school to choose.</p>
      <div class="ar-link"><code>${link}</code><button type="button" class="sd-btn" data-action="ar-copy" data-link="${link}">⧉ Copy</button></div></section>
    <div class="sf-card ar-bar"><input id="ar-search" class="sd-btn ar-search" type="search" placeholder="🔍 Search name, class, faculty or phone" aria-label="Search requests" value="${esc(ui.q)}" />
      <select id="ar-status" class="sd-btn" aria-label="Status"><option value="All">🏳 All status</option>${["Pending", "Approved", "Declined"].map(x => `<option ${ui.status === x ? "selected" : ""}>${x}</option>`).join("")}</select></div>
    <section class="sf-card"><div class="ad-top"><button type="button" class="sd-btn" data-action="ar-columns">▥ Columns</button></div><div id="ar-list">${admTable()}</div></section></div>`;
};

// Students → Behaviour
window.BEH_ROUTE = "students-behaviour";
window.BH = { school: "k10", cls: "", q: "", id: null };
window.behList = function () {
  const ui = window.BH, q = ui.q.trim().toLowerCase();
  return window.STATE.students.filter(s => `${s.grade} ${s.section}` === ui.cls && s.status === "Active" && s.name.toLowerCase().includes(q)).sort((a, b) => a.roll - b.roll);
};
const behEmpty = (ic, title, text) => `<div class="bh-empty"><span>${ic}</span><b>${title}</b><p class="sd-muted">${text}</p></div>`;
window.behRows = function () {
  const ui = window.BH, list = ui.cls ? behList() : [];
  return `<table class="data-table"><thead><tr><th>S/N</th><th>Student name</th><th>Roll</th><th>Logs</th></tr></thead><tbody>${list.map((s, i) => `
    <tr class="${s.id === ui.id ? "is-on" : ""}"><td>${i + 1}</td><td><button type="button" class="btn-link" data-action="bh-pick" data-id="${esc(s.id)}" aria-pressed="${s.id === ui.id}">${esc(s.name)}</button></td><td>${s.roll || "—"}</td><td>${(s.behaviour || []).length}</td></tr>`).join("")}</tbody></table>
    ${!ui.cls ? behEmpty("📘", "Select a class", "Choose a class above to see its students.") : list.length ? "" : behEmpty("📘", "No students found", "Try another name or class.")}`;
};
window.VIEWS[window.BEH_ROUTE] = function () {
  const ui = window.BH, inSchool = s => (ui.school === "k10") !== /Grade 1[12]/.test(s.grade);
  const classes = [...new Set(window.STATE.students.filter(inSchool).map(s => `${s.grade} ${s.section}`))].sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
  const st = window.STATE.students.find(s => s.id === ui.id);
  const opt = (v, now, t) => `<option value="${esc(v)}" ${v === now ? "selected" : ""}>${esc(t)}</option>`;
  return `<div class="sd-page">
    <div class="ad-head"><div><h2>Behaviour log</h2><p class="sd-muted">Pick a class and a student, then record praise, concerns and incidents with the action taken.</p></div>
      <button type="button" class="sd-btn is-on" data-action="bh-add" ${st ? "" : "disabled"}>+ Add log</button></div>
    <div class="sf-card ar-bar">
      <input id="bh-search" class="sd-btn ar-search" type="search" placeholder="🔍 Filter by student name" aria-label="Filter by student name" value="${esc(ui.q)}" />
      <select id="bh-school" class="sd-btn sd-sel" aria-label="School">${opt("k10", ui.school, "🏛 School K-10")}${opt("plus", ui.school, "🏛 +2")}</select>
      <select class="sd-btn sd-sel" aria-label="Session"><option>📅 2083</option></select>
      <select id="bh-cls" class="sd-btn" aria-label="Class">${opt("", ui.cls, "📘 Select class")}${classes.map(c => opt(c, ui.cls, c)).join("")}</select>
    </div>
    <div class="bh-grid">
      <section class="sf-card bh-list" id="bh-list">${behRows()}</section>
      <section class="sf-card">${st ? `<h3><span>${esc(st.name)}</span><small>${esc(st.grade)} ${esc(st.section)} · Roll ${st.roll || "—"}</small></h3>
        ${(st.behaviour || []).map((x, i) => `<div class="sf-person"><span>${esc(x)}</span><button type="button" class="sd-btn" data-action="bh-del" data-i="${i}" aria-label="Delete log">🗑</button></div>`).join("") || `<p class="sd-muted">No logs yet. Press “Add log”.</p>`}`
        : behEmpty("🔎", "No student selected", "Select a student from the list to view and add behaviour logs.")}</section>
    </div></div>`;
};

// Students → Discipline
window.discList = () => window.STATE.discipline || [{ id: "DC-1", studentId: "PSS-0701", type: "Sent home", date: "15 Poush 2083", reason: "Uniform or rules", note: "Sample record", days: 1, by: "Sample Teacher", status: "Cancelled" }];
window.discStudent = id => window.STATE.students.find(s => s.id === id) || { name: "Removed student", grade: "", section: "" };
window.discText = r => `${r.type} · ${r.date} · ${r.reason}${r.type === "Suspended" ? ` · ${r.days} day(s)` : ""} · by ${r.by}`;
window.VIEWS["students-discipline"] = function () {
  const all = discList(), open = all.filter(r => r.status === "Active" || r.status === "Waiting"), past = all.filter(r => !open.includes(r));
  const row = r => {
    const s = discStudent(r.studentId);
    return `<button type="button" class="sf-card dc-row" data-action="dc-open" data-id="${esc(r.id)}">
      <span class="ar-av">${esc(s.name.split(" ").map(x => x[0]).join("").slice(0, 2))}</span>
      <span class="hm-grow"><b>${esc(s.name)} <small>${esc(s.grade.replace("Grade ", ""))}-${esc(s.section)}</small></b><span class="sd-muted">${esc(discText(r))}</span></span>
      <span class="dc-tag">🏠 ${esc(r.type)}: ${r.status.toLowerCase()}</span><span>›</span></button>`;
  };
  return `<div class="sd-page"><div class="dc-wrap">
    <div class="ad-head"><div><h2>Discipline</h2><p class="sd-muted">Students who are sent home or suspended, and the requests that wait for a decision.</p></div>
      <button type="button" class="sd-btn is-on" data-action="dc-new">⚖️ Send home or suspend</button></div>
    <h3>Now and coming</h3>
    ${open.map(row).join("") || `<section class="sf-card">${behEmpty("✅", "Nobody is sent home or suspended", "When a student is sent home or suspended, it shows here.")}</section>`}
    <h3>History</h3>
    ${past.map(row).join("") || `<p class="sd-muted">No history yet.</p>`}
  </div></div>`;
};

// Students → Student Logins
window.LG_ROUTE = "students-logins";
window.LG_FACULTY = { "School K-10": null, Science: /Sci/, Management: /Mgmt|Management/, Humanities: /Humanities/, Education: /Education/, Law: /Law/ };
window.lgClasses = f => f === "School K-10" ? ["LKG", "UKG", ...Array.from({ length: 10 }, (_, i) => `Grade ${i + 1}`)] : ["Grade 11", "Grade 12"];
window.lgInClass = function (s) {
  const ui = window.LG, stream = LG_FACULTY[ui.school];
  const inClass = stream ? s.grade.startsWith(ui.cls + " ") && stream.test(s.grade) : s.grade === ui.cls;
  return inClass && (ui.sec === "All" || s.section === ui.sec) && String(s.session || "2083") === ui.year && s.status === "Active";
};
window.LG = { school: "School K-10", year: "2083", sec: "All", cls: "Grade 10", q: "", key: "roll", dir: 1, sel: [] };
window.lgList = function () {
  const ui = window.LG, q = ui.q.trim().toLowerCase();
  const val = s => ui.key === "username" ? s.id : String(s[ui.key] || "");
  return window.STATE.students.filter(s => lgInClass(s) && `${s.name} ${s.roll} ${s.symbol || ""} ${s.id}`.toLowerCase().includes(q))
    .sort((a, b) => val(a).localeCompare(val(b), undefined, { numeric: true }) * ui.dir);
};
window.lgTable = function () {
  const ui = window.LG, list = lgList(), total = window.STATE.students.filter(lgInClass).length;
  const head = (k, t) => `<th><button type="button" class="ml-sort" data-action="lg-sort" data-key="${k}">${t} ${ui.key === k ? (ui.dir > 0 ? "▲" : "▼") : "↕"}</button></th>`;
  const act = (a, t) => `<button type="button" class="sd-btn" data-action="${a}" ${ui.sel.length ? "" : "disabled"}>${t}</button>`;
  return `<div class="lg-bar"><span>${list.length} of ${total} students · Session ${ui.year}</span><span class="sd-right no-print">${act("lg-off", "Switch off")}${act("lg-on", "Switch on")}${act("lg-reset", "Reset password")}</span></div>
  <div class="table-wrapper" tabindex="0"><table class="data-table"><thead><tr><th>SN</th>${head("name", "Name")}${head("roll", "Roll")}${head("symbol", "Symbol")}${head("username", "Username")}<th>Account</th></tr></thead>
  <tbody>${list.map((s, i) => `<tr><td>${i + 1}</td><td><span class="lg-name"><span class="ar-av">${esc(s.name.split(" ").map(x => x[0]).join("").slice(0, 2))}</span><b>${esc(s.name)}</b></span></td><td>${s.roll || "—"}</td><td>${esc(s.symbol || "—")}</td><td>${esc(s.id)}</td>
    <td><input type="checkbox" class="no-print" data-lg="${esc(s.id)}" ${ui.sel.includes(s.id) ? "checked" : ""} aria-label="Select ${esc(s.name)}" /> <span class="ar-badge ${s.loginOff ? "is-Declined" : "is-Approved"}">● ${s.loginOff ? "Off" : "Active"}</span>
      <button type="button" class="lg-reset no-print" data-action="lg-reset" data-id="${esc(s.id)}" aria-label="Reset password of ${esc(s.name)}">🔑 Reset</button>
      ${s.pwReset ? `<small class="lg-asked">Reset requested</small>` : ""}</td></tr>`).join("") || `<tr><td colspan="6">No students found.</td></tr>`}</tbody></table></div>`;
};
window.VIEWS[window.LG_ROUTE] = function () {
  const ui = window.LG;
  const opt = (v, now, t) => `<option value="${esc(v)}" ${v === now ? "selected" : ""}>${esc(t)}</option>`;
  const years = Array.from({ length: 26 }, (_, i) => String(2070 + i));
  return `<div class="sd-page"><div class="dc-wrap lg-wrap">
    <div class="ad-head"><div><h2>Student Logins</h2><p class="sd-muted">Look up a student's username, reset a password, or switch an account off. Print the page for a class list.</p></div>
      <button type="button" class="sd-btn no-print" data-action="lg-print">🖨️ Print</button></div>
    <div class="sf-card ar-bar no-print">
      <input id="lg-search" class="sd-btn ar-search" type="search" placeholder="🔍 Search name, roll, symbol or username" aria-label="Search students" value="${esc(ui.q)}" />
      <select id="lg-school" class="sd-btn sd-sel" aria-label="Faculty">${Object.keys(LG_FACULTY).map(f => opt(f, ui.school, "🏛 " + f)).join("")}</select>
      <select id="lg-year" class="sd-btn sd-sel" aria-label="Session year">${years.map(y => opt(y, ui.year, "📅 " + y)).join("")}</select>
      <select id="lg-cls" class="sd-btn sd-sel" aria-label="Class">${lgClasses(ui.school).map(c => opt(c, ui.cls, "📘 " + c.replace("Grade ", "Class "))).join("")}</select>
      <select id="lg-sec" class="sd-btn sd-sel" aria-label="Section">${["All", "A", "B", "C"].map(x => opt(x, ui.sec, x === "All" ? "▦ All sections" : "▦ Section " + x)).join("")}</select>
    </div>
    <section class="sf-card" id="lg-list">${lgTable()}</section>
  </div></div>`;
};

// Staff → Staff Directory
window.SF_ROUTE = "staff-directory";
window.SF = { q: "", group: "All" };
window.SF_ROLES = { "Class Teacher": "Teaches", Accountant: "Office and support", Nurse: "Office and support", Administrator: "Leads the school", Principal: "Leads the school", "Vice Principal": "Leads the school", Teacher: "Other roles", Staff: "Other roles", "Canteen Manager": "Other roles" };
const SF_GROUPS = ["Teaches", "Office and support", "Leads the school", "Other roles"];
window.sfList = () => window.STATE.staffList || [
  { id: "S-0", name: "Sunil Kumar Kharel", mobile: "9766388756", role: "Administrator", classes: "Class VI - A", you: true },
  ...[["Sample Teacher One", "Class Teacher", "Class I"], ["Sample Teacher Two", "Class Teacher", "Class VI - B"], ["Sample Teacher Three", "Class Teacher", ""], ["Sample Accountant", "Accountant", ""], ["Sample Nurse", "Nurse", ""], ["Sample Principal", "Principal", ""], ["Sample Vice Principal", "Vice Principal", ""], ["Sample Teacher Four", "Teacher", "Class VII - A"], ["Sample Teacher Five", "Teacher", "Class Science-11 A, Class Science-12 A"], ["Sample Helper", "Staff", ""], ["Sample Canteen Manager", "Canteen Manager", ""]]
    .map(([name, role, classes], i) => ({ id: `S-${i + 1}`, name, role, classes, mobile: `98000001${String(i).padStart(2, "0")}` }))
];
const sfInitials = n => esc(n.split(" ").map(x => x[0]).join("").slice(0, 2));
window.sfCards = function () {
  const q = window.SF.q.trim().toLowerCase();
  const list = sfList().filter(p => `${p.name} ${p.mobile} ${p.classes}`.toLowerCase().includes(q)).sort((a, b) => a.name.localeCompare(b.name));
  const html = SF_GROUPS.filter(g => window.SF.group === "All" || window.SF.group === g).map(g => {
    const people = list.filter(p => SF_ROLES[p.role] === g);
    return people.length ? `<h3>${g} <span class="sd-muted">${people.length}</span></h3><div class="st-grid">${people.map(p => `
      <button type="button" class="sf-card st-card" data-action="stf-open" data-id="${esc(p.id)}"><span class="sp-av">${sfInitials(p.name)}</span>
        <span class="hm-grow"><b>${esc(p.name)}${p.you ? ` <span class="sd-muted">(you)</span>` : ""}</b><span class="sd-muted">${esc(p.mobile)}</span>
        <span class="st-tags"><i class="${g === "Leads the school" ? "is-lead" : ""}">${esc(p.role)}</i>${(p.classes || "").split(",").map(c => c.trim()).filter(Boolean).map(c => `<i class="is-class">${esc(c)}</i>`).join("")}</span></span><span>›</span></button>`).join("")}</div>` : "";
  }).join("");
  return html || `<p class="sd-muted">No staff found.</p>`;
};
window.VIEWS[window.SF_ROUTE] = function () {
  const ui = window.SF, all = sfList();
  const chip = (g, n) => `<button type="button" class="sd-btn st-chip ${ui.group === g ? "is-on" : ""}" data-action="stf-group" data-group="${g}" aria-pressed="${ui.group === g}">${g}${n === undefined ? "" : " " + n}</button>`;
  return `<div class="sd-page"><div class="lg-wrap st-wide">
    <div class="ad-head"><div><h2>Staff</h2><p class="sd-muted">${all.length} people on the staff list</p></div><button type="button" class="sd-btn is-on" data-action="stf-add">👤+ Add staff</button></div>
    <div class="sd-bar"><input id="stf-search" class="sd-btn st-search" type="search" placeholder="🔍 Name, mobile or class" aria-label="Search staff" value="${esc(ui.q)}" />
      ${chip("All")}${SF_GROUPS.map(g => chip(g, all.filter(p => SF_ROLES[p.role] === g).length)).join("")}</div>
    <div id="stf-list">${sfCards()}</div></div></div>`;
};

// Staff member page (shown inside Staff Directory)
window.SF_PERSON = null;
window.SF_DRAFT = null;
const SF_CARDS = [
  ["TEACHES", ["📖|Teacher|Attendance, homework and marks of their own classes.", "👥|Class Teacher|A teacher who also looks after one class.", "📋|Exam Coordinator|Runs exams and results for the whole school.", "🧑‍💼|Incharge|Looks after classes, conduct and leave."]],
  ["OFFICE AND SUPPORT", ["💵|Accountant|Fees, receipts and accounts.", "🧾|Sub Accountant|Enters fees and receipts. Cannot delete.", "🩺|Nurse|Finds any student and writes health notes.", "🚪|Gate Keeper|Finds any student and marks late arrival.", "🛠️|Peon / Helper|Notices and their own leave."]],
  ["LEADS THE SCHOOL", ["🛡️|Administrator|Opens and changes everything.", "🏛️|Principal|Opens and changes everything. Gets leave requests.", "🤝|Vice Principal|All of teaching, and can look at fees.", "🔗|School Coordinator|All of teaching for the whole school.", "🎓|Plus 2 Coordinator|All of teaching for +2."]],
  ["MADE BY YOUR SCHOOL", ["🍽️|Canteen Manager|Only the canteens given to them: menu, counter, orders, top-ups, stock and costs. Paying money out of a wallet or correcting it stays with somebody else.", "⚖️|Discipline Incharge|Conduct of the whole school: sends students home, suspends, and decides the requests of class teachers.", "🔬|Lab Assistant|Only the labs given to them: what is there, practicals, lending, receiving and counting. Taking things off the list for good stays with an admin.", "🪪|Staff|Seeded role: Staff", "📦|Store Keeper|The school store: receiving, giving out, counting and labels. Taking things off the list for good stays with an admin.", "🪪|teacher|Teaches assigned classes — attendance, homework, marks, behavior."]]
];
["Exam Coordinator", "Incharge"].forEach(r => { SF_ROLES[r] = "Teaches"; });
["Sub Accountant", "Gate Keeper", "Peon / Helper"].forEach(r => { SF_ROLES[r] = "Office and support"; });
["School Coordinator", "Plus 2 Coordinator"].forEach(r => { SF_ROLES[r] = "Leads the school"; });
["Discipline Incharge", "Lab Assistant", "Store Keeper", "teacher"].forEach(r => { SF_ROLES[r] = "Other roles"; });
const SF_CLASSES = ["X-A", "X-B", "IX-A", "IX-B", "IX-C", "VIII-A", "VIII-B", "VII-A", "VII-B", "VI-A", "VI-B", "V", "IV", "III", "II", "I", "ECD 2", "ECD 1", "Management-12A", "Management-12B", "Management-11A", "Management-11B", "Science-12 A", "Science-12 B", "Science-11 A", "Science-11 B", "Education-XII", "Education-XI", "Humanities-XII", "Humanities-XI", "Law-XI", "Law-XII"];
const SF_FACULTIES = ["School K-10", "Management (+2)", "Science (+2)", "Education (+2)", "Humanities (+2)", "Law (+2)"];
window.sfClassLabel = c => {
  const f = ["Management", "Science", "Education", "Humanities", "Law"].find(x => c.startsWith(x));
  return `${c} · ${f ? f + " (+2)" : "School K-10"}`;
};
window.sfNewPass = () => {
  const [a, b] = crypto.getRandomValues(new Uint32Array(2));
  return ["saral", "tara", "nadi", "phul", "kitab", "himal"][a % 6] + (10000 + b % 90000);
};
window.staffPage = function (p) {
  const plain = c => c.replace(/^Class /, "").replace(/ - /g, "-");
  if (!window.SF_DRAFT || window.SF_DRAFT.id !== p.id) {
    window.SF_DRAFT = { id: p.id, role: p.role, classOf: (p.classes || "").split(",").map(c => plain(c.trim())).filter(Boolean), changed: false };
  }
  const d = window.SF_DRAFT, id = esc(p.id);
  const about = SF_CARDS.flatMap(g => g[1]).map(c => c.split("|")).find(c => c[1] === d.role);
  const opens = d.role === "Class Teacher" ? "Opens Admissions, Analytics, Classes & Routine, Online Classes, Events, Exams, Homework, Leave, Library, Notices, Results & Ledger, Students, Student Attendance, Student Behavior, Student Discipline (send home, suspend), Subjects." : about ? about[2] : "";
  const btn = (a, label, cls = "", extra = "") => `<button type="button" class="sd-btn ${cls}" data-action="${a}" data-id="${id}" ${extra}>${label}</button>`;
  const field = (k, label, extra = "") => `<label class="ad-field"><span>${label}</span><input class="sd-btn" name="${k}" value="${esc(p[k] || "")}" ${extra} /></label>`;
  const row = (title, text, control) => `<section class="sf-card sm-row"><div><h3>${title}</h3><p class="sd-muted">${text}</p></div>${control}</section>`;
  const faculties = p.faculties || ["School K-10"];

  return `<div class="sd-page"><div class="sm-wrap">
    ${btn("stf-back", "← Staff", "sf-back")}
    <div class="sm-head"><label class="pf-photo" title="Change photo">${p.photo ? `<img src="${p.photo}" alt="Photo of ${esc(p.name)}" />` : `<span class="avatar-circle">${sfInitials(p.name)}</span>`}
        <span class="pf-cam">📷</span><input type="file" id="sm-photo" data-id="${id}" accept="image/*" aria-label="Change photo" /></label>
      <div><h2>${esc(p.name)}</h2><span class="st-tags"><i>${esc(p.role)}</i>${p.stopped ? `<i class="is-stop">Account stopped</i>` : ""}</span>
        <div><a class="sp-call" href="tel:${esc((p.mobile || "").replace(/[^0-9+]/g, ""))}">${esc(p.mobile)}</a></div></div></div>
    <section class="sf-card"><h3><span>Role: ${esc(d.role)}</span></h3><p class="sd-muted">${opens}</p>
      ${SF_CARDS.map(([title, cards]) => `<h4 class="sd-muted">${title}</h4><div class="sm-roles">${cards.map(c => { const [ic, name, text] = c.split("|"); return `<button type="button" class="sm-role ${d.role === name ? "is-on" : ""}" data-action="stf-role" data-id="${id}" data-role="${name}" aria-pressed="${d.role === name}"><span>${ic}</span><span><b>${name}</b><small>${text}</small></span></button>`; }).join("")}</div>`).join("")}
      ${d.role === "Class Teacher" ? `<h4 class="sd-muted">CLASS TEACHER OF</h4><div class="sm-chips">${SF_CLASSES.map(c => btn("stf-class", sfClassLabel(c), d.classOf.includes(c) ? "is-on" : "", `data-class="${c}" aria-pressed="${d.classOf.includes(c)}"`)).join("")}</div>` : ""}
      <p class="sm-note"><b>${esc(d.role)}:</b> ${opens}</p>
      <p class="sd-muted">Roles are saved as labels. They do not restrict anyone yet.</p>
      <div class="sp-row">${btn("stf-save", "Save role", "is-on", d.changed ? "" : "disabled")}${btn("stf-cancel", "Cancel")}</div>
      <button type="button" class="btn-link" data-action="stf-soon">Change access for this person only</button></section>
    <form id="sm-form" data-id="${id}" class="sf-card" oninput="this.querySelector('[type=submit]').disabled=false"><h3><span>Details</span></h3><div class="ad-grid">
      ${field("name", "Full name", 'required pattern=".*\\S.*"')}${field("mobile", "Mobile number", 'required pattern="[0-9+\\- ]{7,15}"')}${field("email", "Email", 'type="email"')}${field("address", "Address")}</div>
      <h4 class="sd-muted">FACULTY</h4><div class="sm-chips">${SF_FACULTIES.map(f => `<label class="sm-fac"><input type="checkbox" name="faculties" value="${f}" ${faculties.includes(f) ? "checked" : ""} /><span>${f}</span></label>`).join("")}</div>
      <div class="sm-2fa"><div>Ask for a code by email when signing in<small class="sd-muted">Needs an email address. Works once secure login is set up.</small></div><input type="checkbox" role="switch" aria-label="Ask for a code by email" disabled /></div>
      <button type="submit" class="sd-btn is-on" disabled>Save details</button></form>
    ${row("App home", `The screens the staff app opens first. It does not change what ${esc(p.name)} may open.`, `<select id="sm-home" class="sd-btn" data-id="${id}" aria-label="App home">${["Automatic", "Admin", "Principal or head teacher", "Coordinator", "Teacher", "Class teacher", "Accountant", "Exam coordinator", "Nurse", "Gate keeper", "Librarian", "Front desk", "Bell keeper", "Helper"].map(x => `<option value="${x}" ${x === (p.home || "Automatic") ? "selected" : ""}>${x === "Automatic" ? `Automatic (${esc(p.role.charAt(0) + p.role.slice(1).toLowerCase())})` : x}</option>`).join("")}</select>`)}
    <section class="sf-card"><h3>Password</h3><p class="sd-muted">Forgotten? Set a new one and give it to them.</p>
      <label class="ad-field" for="sm-pass"><span>Password</span></label>
      <div class="sm-pass"><input class="sd-btn" id="sm-pass" autocomplete="off" value="${sfNewPass()}" /><button type="button" class="sd-btn" onclick="document.getElementById('sm-pass').value=sfNewPass()">↻ New</button></div>
      <small class="sd-muted">Keep this one, or type your own. ${STATE.passwords?.[p.id] ? "A password was saved on " + STATE.passwords[p.id].at + "." : "No password saved yet."} Nobody signs in with it until logins are added.</small>
      <div class="sp-row">${`<button type="button" class="sd-btn is-on" onclick="SA.setPassword('${id}')">Save password</button>`}<button type="button" class="sd-btn" onclick="document.getElementById('sm-pass').value=sfNewPass()">Cancel</button></div></section>
    ${p.you ? "" : row("Delete user", "Removes this person for good. To keep their records, stop the account instead.", `<button type="button" class="sd-btn sm-stop" onclick="SA.deleteUser('${id}')">Delete user</button>`)}
    ${p.you ? "" : row("Left the school?", p.stopped ? "This account is marked as stopped. Saved records stay." : "Stop the account. They are signed out, and everything they saved stays. (Preview only: there is no sign-in yet.)", p.stopped ? btn("stf-restore", "Restore account") : btn("stf-stop", "Hold to stop account", "sm-stop"))}
  </div></div>`;
};
const sfDirectory = window.VIEWS[window.SF_ROUTE];
window.VIEWS[window.SF_ROUTE] = function () {
  const p = sfList().find(x => x.id === window.SF_PERSON);
  return p ? staffPage(p) : sfDirectory();
};
window.sfUpdate = (id, data) => { window.STATE.staffList = sfList().map(x => x.id === id ? { ...x, ...data } : x); };
