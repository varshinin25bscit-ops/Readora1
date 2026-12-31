const USERS_KEY = "readora_users_v1";
const SESSION_KEY = "readora_session_v1";

function loadUsers() {
  try {
    return JSON.parse(localStorage.getItem(USERS_KEY) || "[]");
  } catch {
    return [];
  }
}

function saveUsers(users) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
  if (typeof ReadoraDB !== "undefined") {
    ReadoraDB.saveUsers(users).catch(() => {});
  }
}

function getSessionEmail() {
  return localStorage.getItem(SESSION_KEY) || sessionStorage.getItem(SESSION_KEY);
}

function setSessionEmail(email, remember) {
  localStorage.removeItem(SESSION_KEY);
  sessionStorage.removeItem(SESSION_KEY);
  if (remember) localStorage.setItem(SESSION_KEY, email);
  else sessionStorage.setItem(SESSION_KEY, email);
}

function clearSession() {
  localStorage.removeItem(SESSION_KEY);
  sessionStorage.removeItem(SESSION_KEY);
}

function generateSalt() {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}

async function hashPassword(password, salt) {
  const encoder = new TextEncoder();
  const data = encoder.encode(`${salt}:${password}`);
  const digest = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("");
}

function evaluatePasswordStrength(pw) {
  let score = 0;
  if (pw.length >= 8) score++;
  if (/[A-Z]/.test(pw)) score++;
  if (/[0-9]/.test(pw)) score++;
  if (/[^A-Za-z0-9]/.test(pw)) score++;
  return score;
}

function showAlert(id, msg, type = "error") {
  const el = document.getElementById(id);
  el.textContent = msg;
  el.className = `alert ${type}`;
}

function clearAlert(id) {
  const el = document.getElementById(id);
  el.className = "alert hidden";
}

function switchTab(mode) {
  clearAlert("authAlert");
  const isLogin = mode === "login";
  document.getElementById("tabLogin").classList.toggle("active", isLogin);
  document.getElementById("tabRegister").classList.toggle("active", !isLogin);
  document.getElementById("loginForm").classList.toggle("hidden", !isLogin);
  document.getElementById("registerForm").classList.toggle("hidden", isLogin);
}

function renderView() {
  const email = getSessionEmail();
  const users = loadUsers();
  const currentUser = email ? users.find((u) => u.email === email) : null;

  const authSec = document.getElementById("authSection");
  const profSec = document.getElementById("profileSection");

  if (!currentUser) {
    authSec.classList.remove("hidden");
    profSec.classList.add("hidden");
    return;
  }

  authSec.classList.add("hidden");
  profSec.classList.remove("hidden");
  document.getElementById("profileAvatar").textContent = (currentUser.name || "R").charAt(0).toUpperCase();
  document.getElementById("profileHeading").textContent = currentUser.name;
  document.getElementById("profileEmailText").textContent = currentUser.email;
  document.getElementById("profName").value = currentUser.name;
  document.getElementById("profGoal").value = currentUser.dailyGoal || 2;
  document.getElementById("profTheme").value = currentUser.theme || "light";
  document.getElementById("profBio").value = currentUser.bio || "";
}

/* Events */
document.getElementById("tabLogin").addEventListener("click", () => switchTab("login"));
document.getElementById("tabRegister").addEventListener("click", () => switchTab("register"));

document.getElementById("regPassword").addEventListener("input", (e) => {
  const score = evaluatePasswordStrength(e.target.value);
  const fill = document.getElementById("strengthFill");
  const text = document.getElementById("strengthText");
  const widths = ["0%", "25%", "50%", "75%", "100%"];
  const colors = ["transparent", "#e03131", "#f08c00", "#3b5bdb", "#0ca678"];
  const labels = ["Use 8+ chars with uppercase, numbers, and symbols.", "Weak password", "Fair password", "Good password", "Strong password"];
  fill.style.width = widths[score];
  fill.style.background = colors[score];
  text.textContent = labels[score];
});

document.getElementById("registerForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  clearAlert("authAlert");
  const name = document.getElementById("regName").value.trim();
  const email = document.getElementById("regEmail").value.trim().toLowerCase();
  const password = document.getElementById("regPassword").value;
  const confirm = document.getElementById("regConfirm").value;

  if (!name || !email || !password) return showAlert("authAlert", "Please fill out all required fields.");
  if (password.length < 8) return showAlert("authAlert", "Password must be at least 8 characters.");
  if (password !== confirm) return showAlert("authAlert", "Passwords do not match.");

  const users = loadUsers();
  if (users.some((u) => u.email === email)) {
    return showAlert("authAlert", "An account with this email already exists.");
  }

  const salt = generateSalt();
  const hash = await hashPassword(password, salt);
  users.push({
    name,
    email,
    salt,
    hash,
    dailyGoal: 2,
    theme: "light",
    bio: "",
    createdAt: new Date().toISOString()
  });
  saveUsers(users);
  setSessionEmail(email, true);
  e.target.reset();
  renderView();
});

document.getElementById("loginForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  clearAlert("authAlert");
  const email = document.getElementById("loginEmail").value.trim().toLowerCase();
  const password = document.getElementById("loginPassword").value;
  const remember = document.getElementById("rememberMe").checked;

  const users = loadUsers();
  const user = users.find((u) => u.email === email);
  if (!user) return showAlert("authAlert", "Invalid email or password.");

  const hash = await hashPassword(password, user.salt);
  if (hash !== user.hash) return showAlert("authAlert", "Invalid email or password.");

  setSessionEmail(email, remember);
  e.target.reset();
  renderView();
});

document.getElementById("logoutBtn").addEventListener("click", () => {
  clearSession();
  renderView();
  showAlert("authAlert", "You have been logged out safely.", "success");
});

document.getElementById("profileForm").addEventListener("submit", (e) => {
  e.preventDefault();
  clearAlert("profileAlert");
  const email = getSessionEmail();
  const users = loadUsers();
  const user = users.find((u) => u.email === email);
  if (!user) return;

  user.name = document.getElementById("profName").value.trim() || user.name;
  user.dailyGoal = Math.max(1, Math.min(20, Number(document.getElementById("profGoal").value) || 2));
  user.theme = document.getElementById("profTheme").value;
  user.bio = document.getElementById("profBio").value.trim();

  saveUsers(users);
  renderView();
  showAlert("profileAlert", "Profile updated successfully.", "success");
});

document.getElementById("passwordForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  clearAlert("profileAlert");
  const curr = document.getElementById("currPassword").value;
  const next = document.getElementById("newPassword").value;
  const conf = document.getElementById("confirmNewPassword").value;

  if (next.length < 8) return showAlert("profileAlert", "New password must be at least 8 characters.");
  if (next !== conf) return showAlert("profileAlert", "New passwords do not match.");

  const email = getSessionEmail();
  const users = loadUsers();
  const user = users.find((u) => u.email === email);
  if (!user) return;

  const currHash = await hashPassword(curr, user.salt);
  if (currHash !== user.hash) return showAlert("profileAlert", "Current password is incorrect.");

  user.salt = generateSalt();
  user.hash = await hashPassword(next, user.salt);
  saveUsers(users);
  e.target.reset();
  showAlert("profileAlert", "Password updated successfully.", "success");
});

document.getElementById("deleteAccountBtn").addEventListener("click", () => {
  const email = getSessionEmail();
  const users = loadUsers().filter((u) => u.email !== email);
  saveUsers(users);
  clearSession();
  renderView();
  showAlert("authAlert", "Your account has been deleted.", "success");
});

renderView();
