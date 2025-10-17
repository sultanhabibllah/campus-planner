// scripts/state.js
import { loadRecords, saveRecords, loadSettings, saveSettings } from "./storage.js";

let records = loadRecords();
let settings = loadSettings();

export function getRecords() {
  return records.slice();
}

export function setRecords(list) {
  records = list.slice();
  saveRecords(records);
}

export function upsertRecord(rec) {
  const idx = records.findIndex(r => r.id === rec.id);
  if (idx === -1) {
    records.push(rec);
  } else {
    records[idx] = rec;
  }
  saveRecords(records);
}

export function deleteRecord(id) {
  records = records.filter(r => r.id !== id);
  saveRecords(records);
}

export function getSettings() {
  return { ...settings };
}

export function updateSettings(patch) {
  settings = { ...settings, ...patch };
  // hard guard: sane minutesPerHour
  if (!settings.minutesPerHour || settings.minutesPerHour <= 0) {
    settings.minutesPerHour = 60;
  }
  saveSettings(settings);
}

export function totals() {
  const total = records.length;
  const minutes = records.reduce((acc, r) => acc + Number(r.duration || 0), 0);
  const tagCounts = {};
  for (const r of records) {
    const t = (r.tag || "").trim().toLowerCase();
    if (!t) continue;
    tagCounts[t] = (tagCounts[t] || 0) + 1;
  }
  let topTag = "—";
  let max = 0;
  for (const [tag, count] of Object.entries(tagCounts)) {
    if (count > max) { max = count; topTag = tag; }
  }
  return { total, minutes, topTag };
}

/**
 * Last 7 days (today included) buckets with total minutes per dueDate.
 * Output: [{ date: 'YYYY-MM-DD', label: 'Mon', minutes: 90 }, ...]
 */
export function last7DaysTrend() {
  const today = new Date();
  const map = new Map();
  for (let i = 6; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const ds = d.toISOString().slice(0, 10);
    map.set(ds, 0);
  }

  for (const r of records) {
    if (!r.dueDate) continue;
    const ds = r.dueDate;
    if (map.has(ds)) {
      map.set(ds, map.get(ds) + Number(r.duration || 0));
    }
  }

  const weekdays = ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];
  const out = [];
  for (const [ds, mins] of map.entries()) {
    const d = new Date(ds + "T00:00:00");
    out.push({ date: ds, label: weekdays[d.getDay()], minutes: mins });
  }
  return out;
}
