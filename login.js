// One login page for every user type
(() => {
  const { supabaseUrl: url, supabaseKey: key } = window.SCHOOL_CONFIG;
  const live = !!(url && key);
  const ROLES = { admin: "Admin", teacher: "Teacher", staff: "Staff", student: "Student", parent: "Parent", pta: "PTA Member", smc: "SMC Member", canteen: "Canteen Member" };
  const FULL = ["admin"]; // only these open the management screens
  const shell = document.querySelector(".app-shell");
  const box = document.body.appendChild(document.createElement("main"));
  box.id = "login";
  const show = html => { document.body.classList.add("signed-out"); shell.hidden = true; box.hidden = false; box.innerHTML = `<div class="lg-box"><img src="assets/school-logo.jpg" alt="" /><h1>School App</h1>${html}</div>`; };
  const out = () => { sessionStorage.removeItem("school_user"); location.reload(); };

  function enter(user) {
    if (FULL.includes(user.role)) {
      document.body.classList.remove("signed-out"); box.hidden = true; shell.hidden = false;
      const b = document.body.appendChild(document.createElement("button"));
      b.className = "lg-out"; b.textContent = "Sign out"; b.onclick = out;
      return;
    }
    show(`<h2>${ROLES[user.role] || "Account not approved"}</h2><p id="lg-name"></p>
      <p>${ROLES[user.role] ? "Your own page is being built. It will show only what belongs to you." : "Ask the school office to give your account a role."}</p><button id="lg-exit">Sign out</button>`);
    box.querySelector("#lg-name").textContent = user.name;
    box.querySelector("#lg-exit").onclick = out;
  }

  async function signIn(email, password) {
    const res = await fetch(`${url}/auth/v1/token?grant_type=password`, { method: "POST", headers: { apikey: key, "Content-Type": "application/json" }, body: JSON.stringify({ email, password }) });
    if (!res.ok) throw new Error("Wrong email or password");
    const data = await res.json();
    const p = await fetch(`${url}/rest/v1/profiles?id=eq.${data.user.id}&select=full_name,role`, { headers: { apikey: key, Authorization: `Bearer ${data.access_token}` } });
    if (!p.ok) throw new Error("Could not read your account");
    const [row] = await p.json();
    return { name: row?.full_name || email, role: row?.role || "pending" };
  }

  function page() {
    show(live ? `<form id="lg-form"><label>Email<input name="email" type="email" required autocomplete="username" /></label>
        <label>Password<input name="password" type="password" required autocomplete="current-password" /></label>
        <p id="lg-error" role="alert"></p><button>Sign in</button></form>`
      : `<p><strong>DEMO</strong> · no password is checked. Choose who to preview.</p><div class="lg-roles">${Object.entries(ROLES).map(([k, v]) => `<button data-demo="${k}">${v}</button>`).join("")}</div>`);
    box.querySelectorAll("[data-demo]").forEach(b => b.onclick = () => save({ name: `Demo ${ROLES[b.dataset.demo]}`, role: b.dataset.demo }));
    box.querySelector("#lg-form")?.addEventListener("submit", async e => {
      e.preventDefault(); e.stopPropagation();
      const f = new FormData(e.target);
      try { save(await signIn(f.get("email"), f.get("password"))); }
      catch (err) { box.querySelector("#lg-error").textContent = err.message === "Failed to fetch" ? "No internet connection" : err.message; }
    });
  }
  function save(user) { sessionStorage.setItem("school_user", JSON.stringify(user)); enter(user); }

  const saved = sessionStorage.getItem("school_user");
  saved ? enter(JSON.parse(saved)) : page();
  if ("serviceWorker" in navigator && location.protocol.startsWith("http")) navigator.serviceWorker.register("sw.js");
})();
