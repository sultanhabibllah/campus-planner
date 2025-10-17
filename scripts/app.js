// scripts/app.js
import { validateTitle, validateDate, validateDuration, validateTag } from "./validators.js";
import { upsertRecord, setRecords, getSettings, updateSettings } from "./state.js";
import { renderTable, renderStats, wireDashboard, setSearchRegex, setSort } from "./ui.js";
import { compileRegex } from "./search.js";

const yearEl = document.getElementById('year');
if (yearEl) yearEl.textContent = new Date().getFullYear();

const statusEl = document.getElementById('status');
if (statusEl) statusEl.textContent = 'App loaded.';

const form = document.getElementById('recordForm');
const idEl = document.getElementById('recId');
const titleEl = document.getElementById('title');
const dueEl = document.getElementById('dueDate');
const durEl = document.getElementById('duration');
const tagEl = document.getElementById('tag');

const errTitle = document.getElementById('err-title');
const errDate = document.getElementById('err-date');
const errDur = document.getElementById('err-duration');
const errTag = document.getElementById('err-tag');

const searchForm = document.getElementById('searchForm');
const patternEl = document.getElementById('pattern');
const flagsEl = document.getElementById('flags');
const caseiEl = document.getElementById('casei');
const clearBtn = document.getElementById('clearSearch');

const sortByEl = document.getElementById('sortBy');
const sortDirBtn = document.getElementById('sortDir');

const unitBaseEl = document.getElementById('unitBase');
const minutesPerHourEl = document.getElementById('convMinutesPerHour');

const exportBtn = document.getElementById('exportBtn');
const importBtn = document.getElementById('importBtn');
const importFile = document.getElementById('importFile');

function showError(el, msgEl, msg) {
  msgEl.textContent = msg;
  el.setAttribute('aria-invalid', msg ? 'true' : 'false');
}

function validateAll() {
  const e1 = validateTitle(titleEl.value.trim());
  showError(titleEl, errTitle, e1);

  const e2 = validateDate(dueEl.value.trim());
  showError(dueEl, errDate, e2);

  const e3 = validateDuration(durEl.value.trim());
  showError(durEl, errDur, e3);

  const e4 = validateTag(tagEl.value.trim());
  showError(tagEl, errTag, e4);

  const hasError = Boolean(e1 || e2 || e3 || e4);
  if (statusEl) statusEl.textContent = hasError ? "Please fix the highlighted fields." : "All fields look valid.";
  return !hasError;
}

titleEl.addEventListener('input', () => showError(titleEl, errTitle, validateTitle(titleEl.value.trim())));
dueEl.addEventListener('input', () => showError(dueEl, errDate, validateDate(dueEl.value.trim())));
durEl.addEventListener('input', () => showError(durEl, errDur, validateDuration(durEl.value.trim())));
tagEl.addEventListener('input', () => showError(tagEl, errTag, validateTag(tagEl.value.trim())));

form.addEventListener('submit', (e) => {
  e.preventDefault();
  if (!validateAll()) {
    if (statusEl) statusEl.textContent = "Please correct the errors before saving.";
    return;
  }
  const now = new Date().toISOString();
  const payload = {
    id: idEl.value || `rec_${Date.now()}`,
    title: titleEl.value.trim(),
    dueDate: dueEl.value.trim(),
    duration: Number(durEl.value.trim()), // always stored in minutes
    tag: tagEl.value.trim(),
    createdAt: idEl.value ? undefined : now,
    updatedAt: now
  };
  upsertRecord(payload);
  renderTable();
  renderStats();
  form.reset();
  idEl.value = "";
  [errTitle, errDate, errDur, errTag].forEach(el => el.textContent = "");
  [titleEl, dueEl, durEl, tagEl].forEach(el => el.removeAttribute('aria-invalid'));
  if (statusEl) statusEl.textContent = "Record saved.";
});

document.getElementById('resetBtn').addEventListener('click', () => {
  form.reset();
  idEl.value = "";
  [errTitle, errDate, errDur, errTag].forEach(el => el.textContent = "");
  [titleEl, dueEl, durEl, tagEl].forEach(el => el.removeAttribute('aria-invalid'));
  if (statusEl) statusEl.textContent = "Form cleared.";
});

// Search
searchForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const baseFlags = (flagsEl.value || "").replace(/[^gimsuy]/g, "");
  const flags = caseiEl.checked ? (baseFlags.includes("i") ? baseFlags : baseFlags + "i") : baseFlags.replace(/i/g, "");
  const re = compileRegex(patternEl.value, flags);
  if (!re && patternEl.value) {
    if (statusEl) statusEl.textContent = "Invalid regex pattern.";
    setSearchRegex(null);
  } else {
    setSearchRegex(re);
    if (statusEl) statusEl.textContent = re ? "Search applied." : "Search cleared.";
  }
  renderTable();
});

clearBtn.addEventListener('click', () => {
  patternEl.value = "";
  if (!flagsEl.value) flagsEl.value = "i";
  caseiEl.checked = true;
  setSearchRegex(null);
  renderTable();
  if (statusEl) statusEl.textContent = "Search cleared.";
});

// Sort
sortByEl.addEventListener('change', () => {
  setSort(sortByEl.value, sortDirBtn.getAttribute("aria-pressed") !== "true");
  renderTable();
});

sortDirBtn.addEventListener('click', () => {
  const pressed = sortDirBtn.getAttribute("aria-pressed") === "true";
  const next = !pressed;
  sortDirBtn.setAttribute("aria-pressed", String(next));
  sortDirBtn.textContent = next ? "Desc" : "Asc";
  setSort(sortByEl.value, !next);
  renderTable();
});

// Settings: units and conversion
(function initSettingsUI(){
  const s = getSettings();
  if (unitBaseEl) unitBaseEl.value = s.unitBase || "minutes";
  if (minutesPerHourEl) minutesPerHourEl.value = s.minutesPerHour || 60;
})();

if (unitBaseEl) unitBaseEl.addEventListener('change', () => {
  updateSettings({ unitBase: unitBaseEl.value });
  renderTable();
  renderStats();
  if (statusEl) statusEl.textContent = "Display unit updated.";
});

if (minutesPerHourEl) minutesPerHourEl.addEventListener('input', () => {
  const v = Number(minutesPerHourEl.value || 60);
  updateSettings({ minutesPerHour: v > 0 ? v : 60 });
  renderTable();
  renderStats();
});

// Export
exportBtn.addEventListener('click', () => {
  const payload = {
    version: 1,
    exportedAt: new Date().toISOString(),
    records: JSON.parse(localStorage.getItem("campus:records") || "[]"),
    settings: JSON.parse(localStorage.getItem("campus:settings") || "{}")
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `campus-planner-export-${Date.now()}.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
  if (statusEl) statusEl.textContent = "Export completed.";
});

// Import
importBtn.addEventListener('click', async () => {
  if (!importFile.files || importFile.files.length === 0) {
    if (statusEl) statusEl.textContent = "Select a JSON file first.";
    return;
  }
  const file = importFile.files[0];
  try {
    const text = await file.text();
    const data = JSON.parse(text);
    const { ok, errors, records, settings } = validateImport(data);
    if (!ok) {
      if (statusEl) statusEl.textContent = `Import failed: ${errors.join("; ")}`;
      return;
    }
    setRecords(records);
    if (settings) updateSettings(settings);
    renderTable();
    renderStats();
    if (statusEl) statusEl.textContent = "Import completed.";
  } catch {
    if (statusEl) statusEl.textContent = "Import failed: invalid file.";
  } finally {
    importFile.value = "";
  }
});

function validateImport(data) {
  const errors = [];
  if (!data || typeof data !== "object") {
    errors.push("File must be a JSON object");
    return { ok: false, errors };
  }
  if (!Array.isArray(data.records)) {
    errors.push("Missing 'records' array");
  }
  if (data.settings && typeof data.settings !== "object") {
    errors.push("'settings' must be an object when present");
  }
  if (errors.length) return { ok: false, errors };

  const recs = [];
  for (const r of data.records) {
    if (!r || typeof r !== "object") continue;
    const id = String(r.id || `rec_${Date.now()}_${Math.random().toString(36).slice(2)}`);
    const title = String(r.title || "").trim();
    const dueDate = String(r.dueDate || "");
    const duration = Number(r.duration || 0);
    const tag = r.tag ? String(r.tag) : "";
    const createdAt = r.createdAt ? String(r.createdAt) : new Date().toISOString();
    const updatedAt = r.updatedAt ? String(r.updatedAt) : new Date().toISOString();
    if (!title || !dueDate || !(duration >= 0)) continue;
    recs.push({ id, title, dueDate, duration, tag, createdAt, updatedAt });
  }

  const s = data.settings || {};
  const cleanedSettings = {
    unitBase: s.unitBase === "hours" ? "hours" : "minutes",
    minutesPerHour: Number(s.minutesPerHour) > 0 ? Number(s.minutesPerHour) : 60,
    capMinutes: Number(s.capMinutes || 0)
  };

  return { ok: true, errors: [], records: recs, settings: cleanedSettings };
}

// initial UI
wireDashboard();
renderTable();
renderStats();
