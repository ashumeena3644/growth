/* Shared UI helpers used across pages */

export function toast(msg, type = "ok", ms = 3200) {
  let el = document.getElementById("toast");
  if (!el) {
    el = document.createElement("div");
    el.id = "toast";
    document.body.appendChild(el);
  }
  el.textContent = msg;
  el.className = `show ${type}`;
  clearTimeout(window.__toastTimer);
  window.__toastTimer = setTimeout(() => { el.className = ""; }, ms);
}

export function dismissIntro() {
  const overlay = document.getElementById("intro-overlay");
  if (!overlay) return;
  setTimeout(() => overlay.classList.add("hide"), 1500);
}

export function setLoading(btn, loading, labelDefault, labelLoading = "Please wait…") {
  if (loading) {
    btn.dataset.label = btn.dataset.label || labelDefault || btn.textContent;
    btn.disabled = true;
    btn.innerHTML = `<span class="spinner"></span> ${labelLoading}`;
  } else {
    btn.disabled = false;
    btn.innerHTML = btn.dataset.label || labelDefault;
  }
}

/* Draws a smooth sparkline into a canvas given an array of numbers */
export function drawSparkline(canvas, values, color) {
  const ctx = canvas.getContext("2d");
  const dpr = window.devicePixelRatio || 1;
  const w = canvas.clientWidth, h = canvas.clientHeight;
  canvas.width = w * dpr; canvas.height = h * dpr;
  ctx.scale(dpr, dpr);

  const max = Math.max(...values), min = Math.min(...values);
  const pad = 4;
  const stepX = (w - pad * 2) / (values.length - 1);
  const norm = (v) => h - pad - ((v - min) / (max - min || 1)) * (h - pad * 2);

  ctx.beginPath();
  values.forEach((v, i) => {
    const x = pad + i * stepX, y = norm(v);
    if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  });
  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  ctx.stroke();

  // soft fill under line
  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, color + "33");
  grad.addColorStop(1, color + "00");
  ctx.lineTo(pad + (values.length - 1) * stepX, h);
  ctx.lineTo(pad, h);
  ctx.closePath();
  ctx.fillStyle = grad;
  ctx.fill();
}

/* Draws the bigger "Analysis Overview" chart with gridlines + axis labels */
export function drawLineChart(canvas, values, xLabels, color = "#9d7bff") {
  const ctx = canvas.getContext("2d");
  const dpr = window.devicePixelRatio || 1;
  const w = canvas.clientWidth, h = canvas.clientHeight;
  canvas.width = w * dpr; canvas.height = h * dpr;
  ctx.setTransform(1,0,0,1,0,0);
  ctx.scale(dpr, dpr);

  const padL = 38, padR = 10, padT = 14, padB = 26;
  const plotW = w - padL - padR, plotH = h - padT - padB;
  const max = Math.ceil(Math.max(...values) / 2000) * 2000 || 1000;

  ctx.clearRect(0,0,w,h);
  ctx.font = "11px Inter, sans-serif";
  ctx.fillStyle = "rgba(183,172,214,0.8)";
  ctx.textAlign = "right";
  const ySteps = 7;
  for (let i = 0; i <= ySteps; i++) {
    const val = Math.round((max / ySteps) * i);
    const y = padT + plotH - (val / max) * plotH;
    ctx.strokeStyle = "rgba(255,255,255,0.06)";
    ctx.beginPath(); ctx.moveTo(padL, y); ctx.lineTo(w - padR, y); ctx.stroke();
    ctx.fillText(val >= 1000 ? (val/1000) + "K" : val, padL - 8, y + 3);
  }

  const stepX = plotW / (values.length - 1);
  const pts = values.map((v, i) => ({
    x: padL + i * stepX,
    y: padT + plotH - (v / max) * plotH
  }));

  // glow fill
  const grad = ctx.createLinearGradient(0, padT, 0, padT + plotH);
  grad.addColorStop(0, color + "3d");
  grad.addColorStop(1, color + "00");
  ctx.beginPath();
  pts.forEach((p, i) => i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y));
  ctx.lineTo(pts[pts.length-1].x, padT + plotH);
  ctx.lineTo(pts[0].x, padT + plotH);
  ctx.closePath();
  ctx.fillStyle = grad;
  ctx.fill();

  // line
  ctx.beginPath();
  pts.forEach((p, i) => i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y));
  ctx.strokeStyle = color;
  ctx.lineWidth = 2.4;
  ctx.lineJoin = "round";
  ctx.stroke();

  // dots
  ctx.fillStyle = "#fff";
  pts.forEach((p, i) => {
    if (i % Math.ceil(values.length / 12) === 0 || i === pts.length - 1) {
      ctx.beginPath(); ctx.arc(p.x, p.y, 3, 0, Math.PI*2); ctx.fill();
    }
  });

  // x labels
  ctx.fillStyle = "rgba(183,172,214,0.8)";
  ctx.textAlign = "center";
  const xLabelStep = Math.ceil(xLabels.length / 6);
  xLabels.forEach((lab, i) => {
    if (i % xLabelStep === 0) ctx.fillText(lab, padL + i * stepX, h - 6);
  });
}

export function session(key, value) {
  if (value === undefined) {
    try { return JSON.parse(sessionStorage.getItem(`growth:${key}`)); }
    catch { return null; }
  }
  sessionStorage.setItem(`growth:${key}`, JSON.stringify(value));
}

export function requireVisitor(redirectTo = "index.html") {
  const name = session("visitorName");
  if (!name) window.location.href = redirectTo;
  return name;
}

export function fmtTime(ts) {
  if (!ts) return "—";
  const d = ts.toDate ? ts.toDate() : new Date(ts);
  return d.toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });
}

export function escapeHtml(str) {
  return (str || "").replace(/[&<>"']/g, (c) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[c]));
}
