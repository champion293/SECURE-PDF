// ============================================================
// view.js — Viewer page logic (view.html)
// ============================================================

const app = document.getElementById("app");

function getIdFromQuery() {
  const params = new URLSearchParams(location.search);
  return params.get("id");
}

function escapeHtml(str) {
  const div = document.createElement("div");
  div.textContent = str;
  return div.innerHTML;
}

async function loadRecord(id) {
  const { data, error } = await sb.from("files").select("*").eq("id", id).single();
  if (error || !data) return null;
  return data;
}

async function incrementViews(record) {
  const { error } = await sb
    .from("files")
    .update({ views: record.views + 1 })
    .eq("id", record.id);
  if (error) console.error(error);
}

async function init() {
  const id = getIdFromQuery();

  if (!id) {
    app.innerHTML = `
      <div class="glass-card center-text">
        <h2>Link Invalid</h2>
        <p class="subtitle">File ID nahi mila. Link check karein.</p>
      </div>`;
    return;
  }

  app.innerHTML = `
    <div class="glass-card center-text">
      <div class="spinner"></div>
      <p class="subtitle">File load ho rahi hai...</p>
    </div>`;

  let record;
  try {
    record = await loadRecord(id);
  } catch (err) {
    console.error(err);
    record = null;
  }

  if (!record) {
    app.innerHTML = `
      <div class="glass-card center-text">
        <h2>Link Invalid</h2>
        <p class="subtitle">Ye file mojood nahi hai ya delete ho chuki hai.</p>
      </div>`;
    return;
  }

  if (record.view_limit && record.views >= record.view_limit) {
    app.innerHTML = `
      <div class="glass-card center-text">
        <h2>Limit Khatam</h2>
        <div class="error-box">Is link ki open-limit (${record.view_limit}) khatam ho chuki hai.</div>
      </div>`;
    return;
  }

  if (record.password) {
    renderPasswordGate(record);
    return;
  }

  await grantAccess(record);
}

function renderPasswordGate(record) {
  app.innerHTML = `
    <div class="glass-card center-text">
      <svg class="lock-icon" viewBox="0 0 24 24" fill="none" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
        <rect x="3" y="11" width="18" height="10" rx="2"/>
        <path d="M7 11V7a5 5 0 0110 0v4"/>
      </svg>
      <h2>Password Protected File</h2>
      <p class="subtitle">Is file ko dekhne ke liye password enter karein</p>
      <div class="option-input show" style="max-width:100%;">
        <input type="password" id="viewerPassword" maxlength="10" placeholder="Password enter karein" inputmode="numeric" />
      </div>
      <button class="btn" id="unlockBtn">Unlock</button>
      <div id="pwError"></div>
    </div>`;

  document.getElementById("unlockBtn").addEventListener("click", async () => {
    const entered = document.getElementById("viewerPassword").value.trim();
    if (entered === record.password) {
      await grantAccess(record);
    } else {
      document.getElementById("pwError").innerHTML =
        `<div class="error-box">Ghalat password. Dobara koshish karein.</div>`;
    }
  });

  document.getElementById("viewerPassword").addEventListener("keydown", (e) => {
    if (e.key === "Enter") document.getElementById("unlockBtn").click();
  });
}

async function grantAccess(record) {
  await incrementViews(record);
  const newViews = record.views + 1;

  const isPdf = record.type === "application/pdf" || record.name.toLowerCase().endsWith(".pdf");

  let bodyHtml = "";
  if (isPdf) {
    bodyHtml = `<iframe class="viewer-frame" src="${record.data}"></iframe>`;
  } else {
    let text = "";
    try {
      const base64 = record.data.split(",")[1];
      text = decodeURIComponent(escape(atob(base64)));
    } catch (e) {
      text = "(Text preview available nahi ho saka, download button use karein)";
    }
    bodyHtml = `<div class="text-view">${escapeHtml(text)}</div>`;
  }

  const remaining = record.view_limit ? Math.max(record.view_limit - newViews, 0) : null;

  app.innerHTML = `
    <div class="glass-card">
      <h2>${escapeHtml(record.name)}</h2>
      <p class="subtitle">File neeche dekh sakte hain, ya download kar lein.</p>
      ${bodyHtml}
      <a href="${record.data}" download="${escapeHtml(record.name)}">
        <button class="btn">⬇ Download</button>
      </a>
      ${remaining !== null ? `<p class="footnote">Bache huay views: <b>${remaining}</b> / ${record.view_limit}</p>` : ""}
    </div>`;
}

init();
