// ============================================================
// LocalStorage backend for GROWTH (replaces Firebase)
// The original Firebase project (growth-f0a95) requires authentication
// or the test mode has expired. To make the site work immediately
// without configuring a new Google Cloud project, this file has been
// rewritten to use the browser's localStorage while keeping the same
// asynchronous API.
// ============================================================

const delay = (ms) => new Promise(res => setTimeout(res, ms));

const getDb = (key) => {
  try { return JSON.parse(localStorage.getItem(`growth_db_${key}`)) || []; }
  catch { return []; }
};
const setDb = (key, val) => localStorage.setItem(`growth_db_${key}`, JSON.stringify(val));

const slug = (s) => (s || "").trim().toLowerCase().replace(/\s+/g, "_");

/* ---------------- Visitors (start-page name) ---------------- */
export async function saveVisitorName(name) {
  await delay(300);
  const id = slug(name) || `guest_${Date.now()}`;
  const users = getDb("users");
  const existing = users.find(u => u.id === id);
  if (existing) {
    existing.lastSeen = new Date().toISOString();
  } else {
    users.push({ id, name: name.trim(), lastSeen: new Date().toISOString() });
  }
  setDb("users", users);
  return id;
}

/* ---------------- Feedback ("Other" platform requests) -------- */
export async function submitFeedback(message, name) {
  await delay(300);
  const feedback = getDb("feedback");
  feedback.push({
    id: Date.now().toString(),
    message: message.trim(),
    name: name || "Anonymous",
    createdAt: new Date().toISOString(),
  });
  setDb("feedback", feedback);
}

export async function fetchFeedback(max = 50) {
  await delay(300);
  return getDb("feedback").sort((a,b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, max);
}

/* ---------------- Free trial eligibility ---------------------- */
export async function checkFreeTrialEligible(platform, handle) {
  await delay(300);
  const id = `${slug(platform)}__${slug(handle)}`;
  const trials = getDb("trial_usage");
  return !trials.find(t => t.id === id);
}

export async function markFreeTrialUsed(platform, handle, securityPassword = "") {
  await delay(300);
  const id = `${slug(platform)}__${slug(handle)}`;
  const trials = getDb("trial_usage");
  trials.push({
    id, platform, handle: handle.trim(),
    securityPassword: securityPassword || "",
    usedAt: new Date().toISOString()
  });
  setDb("trial_usage", trials);
}

/* ---------------- Orders / payments ---------------------------- */
export async function createOrder({ visitorName, platform, handle, pkg, screenshot, securityPassword = "" }) {
  await delay(400);
  const orders = getDb("orders");
  const id = Date.now().toString();
  orders.push({
    id,
    visitorName: visitorName || "Guest",
    platform, handle: handle.trim(),
    securityPassword: securityPassword || "",
    packageName: pkg.name, amount: pkg.amount, followers: pkg.followers,
    screenshot: screenshot || null,
    status: "pending",
    createdAt: new Date().toISOString(),
  });
  setDb("orders", orders);
  return id;
}

export async function confirmOrder(orderId) {
  await delay(400);
  const orders = getDb("orders");
  const order = orders.find(o => o.id === orderId);
  if (order) {
    order.status = "paid";
    order.paidAt = new Date().toISOString();
    setDb("orders", orders);
  }
}

export async function fetchOrders(max = 100) {
  await delay(300);
  return getDb("orders").sort((a,b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, max);
}

export async function fetchTrialUsage(max = 100) {
  await delay(300);
  return getDb("trial_usage").sort((a,b) => new Date(b.usedAt) - new Date(a.usedAt)).slice(0, max);
}

/* ---------------- Admin ------------------------------- */
export async function adminLogin(username, password) {
  await delay(300);
  const admins = getDb("admins");
  const admin = admins.find(a => a.id === slug(username));
  if (!admin) return false;
  return admin.password === password;
}

export async function ensureSeedAdmin() {
  const admins = getDb("admins");
  if (!admins.find(a => a.id === "admin")) {
    admins.push({ id: "admin", password: "admin123", createdAt: new Date().toISOString() });
    setDb("admins", admins);
  }
}
