// ============================================================
// app.js — Upload page logic (index.html)
// ============================================================

let selectedFile = null;

const dropzone = document.getElementById("dropzone");
const fileInput = document.getElementById("fileInput");
const fileChip = document.getElementById("fileChip");
const fileName = document.getElementById("fileName");
const removeFile = document.getElementById("removeFile");
const generateBtn = document.getElementById("generateBtn");

const passwordToggle = document.getElementById("passwordToggle");
const passwordInputWrap = document.getElementById("passwordInputWrap");
const passwordValue = document.getElementById("passwordValue");

const limitToggle = document.getElementById("limitToggle");
const limitInputWrap = document.getElementById("limitInputWrap");
const limitValue = document.getElementById("limitValue");

dropzone.addEventListener("click", () => fileInput.click());
dropzone.addEventListener("dragover", (e) => { e.preventDefault(); dropzone.classList.add("dragover"); });
dropzone.addEventListener("dragleave", () => dropzone.classList.remove("dragover"));
dropzone.addEventListener("drop", (e) => {
  e.preventDefault();
  dropzone.classList.remove("dragover");
  if (e.dataTransfer.files.length) handleFile(e.dataTransfer.files[0]);
});
fileInput.addEventListener("change", (e) => {
  if (e.target.files.length) handleFile(e.target.files[0]);
});
removeFile.addEventListener("click", () => {
  selectedFile = null;
  fileChip.classList.remove("show");
  fileInput.value = "";
  generateBtn.disabled = true;
});

function handleFile(file) {
  const okType =
    file.type === "application/pdf" ||
    file.type === "text/plain" ||
    file.name.endsWith(".txt") ||
    file.name.endsWith(".pdf");
  if (!okType) { alert("Sirf PDF ya .txt file allowed hai."); return; }
  if (file.size > 8 * 1024 * 1024) { alert("File 8MB se choti honi chahiye."); return; }
  selectedFile = file;
  fileName.textContent = file.name;
  fileChip.classList.add("show");
  generateBtn.disabled = false;
}

passwordToggle.addEventListener("change", () => {
  passwordInputWrap.classList.toggle("show", passwordToggle.checked);
});
limitToggle.addEventListener("change", () => {
  limitInputWrap.classList.toggle("show", limitToggle.checked);
});

function readFileAsDataURL(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

function generateId() {
  return Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 9);
}

generateBtn.addEventListener("click", async () => {
  if (!selectedFile) return;

  if (passwordToggle.checked) {
    const pw = passwordValue.value.trim();
    if (!/^\d{1,10}$/.test(pw)) { alert("Password sirf 1 se 10 digits ka hona chahiye."); return; }
  }
  if (limitToggle.checked) {
    const lim = parseInt(limitValue.value, 10);
    if (!lim || lim < 1) { alert("Open limit valid number honi chahiye (kam se kam 1)."); return; }
  }

  generateBtn.disabled = true;
  generateBtn.textContent = "Uploading...";

  try {
    const dataUrl = await readFileAsDataURL(selectedFile);
    const id = generateId();

    const record = {
      id,
      name: selectedFile.name,
      type: selectedFile.type || (selectedFile.name.endsWith(".pdf") ? "application/pdf" : "text/plain"),
      data: dataUrl,
      password: passwordToggle.checked ? passwordValue.value.trim() : null,
      view_limit: limitToggle.checked ? parseInt(limitValue.value, 10) : null,
      views: 0
    };

    const { error } = await sb.from("files").insert(record);
    if (error) throw error;

    const link = location.origin + location.pathname.replace(/index\.html$/, "") + "view.html?id=" + encodeURIComponent(id);
    document.getElementById("generatedLink").value = link;

    const tagsWrap = document.getElementById("tagsWrap");
    tagsWrap.innerHTML = "";
    if (record.password) tagsWrap.innerHTML += `<span class="tag">🔒 Password Protected</span>`;
    if (record.view_limit) tagsWrap.innerHTML += `<span class="tag">👁 Max ${record.view_limit} views</span>`;

    document.getElementById("result").classList.add("show");
  } catch (err) {
    console.error(err);
    alert("Upload mein masla hua. Console check karein ya Supabase keys verify karein.");
  } finally {
    generateBtn.disabled = false;
    generateBtn.textContent = "Unique Link Generate Karein";
  }
});

document.getElementById("copyBtn").addEventListener("click", () => {
  const linkInput = document.getElementById("generatedLink");
  linkInput.select();
  navigator.clipboard.writeText(linkInput.value).then(() => {
    const btn = document.getElementById("copyBtn");
    const old = btn.textContent;
    btn.textContent = "Copied!";
    setTimeout(() => (btn.textContent = old), 1500);
  }).catch(() => {});
});
