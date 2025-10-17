// scripts/storage.js
const KEY = "campus:records";
const KEY_SETTINGS = "campus:settings";

export function loadRecords() {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveRecords(records) {
  localStorage.setItem(KEY, JSON.stringify(records));
}

export function loadSettings() {
  try {
    const raw = localStorage.getItem(KEY_SETTINGS);
    return raw
      ? JSON.parse(raw)
      : { unitBase: "minutes", minutesPerHour: 60, capMinutes: 0 };
  } catch {
    return { unitBase: "minutes", minutesPerHour: 60, capMinutes: 0 };
  }
}

export function saveSettings(settings) {
  localStorage.setItem(KEY_SETTINGS, JSON.stringify(settings));
}
