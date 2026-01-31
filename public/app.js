const out = document.getElementById("out");
const dot = document.getElementById("statusDot");

function setDot(ok) {
  if (!dot) return;
  dot.style.background = ok ? "rgba(70, 255, 175, .55)" : "rgba(255, 90, 125, .55)";
  dot.style.borderColor = ok ? "rgba(70, 255, 175, .65)" : "rgba(255, 90, 125, .65)";
}

function show(result) {
  if (!out) return;
  out.textContent = JSON.stringify(result, null, 2);
  setDot(result && result.status >= 200 && result.status < 300);
}

async function api(path, method, body) {
  const res = await fetch(path, {
    method,
    headers: body ? { "Content-Type": "application/json" } : undefined,
    body: body ? JSON.stringify(body) : undefined,
    credentials: "include"
  });
  const data = await res.json().catch(() => ({}));
  return { status: res.status, data };
}

function goProfile() {
  window.location.href = "./profile.html";
}

function goLogin() {
  window.location.href = "./login.html";
}

async function loadProfile() {
  const result = await api("/api/auth/profile", "GET");
  show(result);

  if (result.status === 200 && result.data && result.data.user) {
    const u = result.data.user;
    const elName = document.getElementById("p_name");
    const elEmail = document.getElementById("p_email");
    const elId = document.getElementById("p_id");
    const elCreated = document.getElementById("p_created");

    if (elName) elName.textContent = u.name ?? "—";
    if (elEmail) elEmail.textContent = u.email ?? "—";
    if (elId) elId.textContent = u._id ?? u.id ?? "—";
    if (elCreated) elCreated.textContent = u.createdAt ? new Date(u.createdAt).toLocaleString() : "—";
    return;
  }

  if (window.location.pathname.endsWith("/profile.html") || window.location.pathname.endsWith("profile.html")) {
    goLogin();
  }
}

const loginForm = document.getElementById("loginForm");
if (loginForm) {
  loginForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const body = {
      email: document.getElementById("l_email").value,
      password: document.getElementById("l_password").value
    };
    const result = await api("/api/auth/login", "POST", body);
    show(result);
    if (result.status === 200) goProfile();
  });
}

const registerForm = document.getElementById("registerForm");
if (registerForm) {
  registerForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const body = {
      name: document.getElementById("r_name").value,
      email: document.getElementById("r_email").value,
      password: document.getElementById("r_password").value
    };
    const result = await api("/api/auth/register", "POST", body);
    show(result);
    if (result.status === 201) {
      const loginResult = await api("/api/auth/login", "POST", {
        email: body.email,
        password: body.password
      });
      show(loginResult);
      if (loginResult.status === 200) goProfile();
    }
  });
}

const btnLogout = document.getElementById("btnLogout");
if (btnLogout) {
  btnLogout.addEventListener("click", async () => {
    const result = await api("/api/auth/logout", "POST");
    show(result);
    if (result.status === 200) goLogin();
  });
}

const btnRefresh = document.getElementById("btnRefresh");
if (btnRefresh) {
  btnRefresh.addEventListener("click", async () => {
    await loadProfile();
  });
}

if (window.location.pathname.endsWith("/profile.html") || window.location.pathname.endsWith("profile.html")) {
  loadProfile();
}