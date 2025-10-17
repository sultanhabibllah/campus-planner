// scripts/ui.js
import {
  getRecords, deleteRecord, totals,
  getSettings, updateSettings, last7DaysTrend
} from "./state.js";
import { highlight } from "./search.js";

const statusEl = document.getElementById('status');
const alertEl = document.getElementById('alert');

const bodyEl = document.getElementById('recordsBody');
const statTotal = document.getElementById('stat-total');
const statMins = document.getElementById('stat-mins');
const statTop = document.getElementById('stat-top');
const statTrend = document.getElementById('stat-trend');

const capInput = document.getElementById('cap');
const applyCapBtn = document.getElementById('applyCap');

let currentRegex = null;
let sortBy = "date";
let sortAsc = true;

export function setSearchRegex(re) { currentRegex = re; }
export function setSort(by, asc) { sortBy = by; sortAsc = asc; }

function fmtDate(s) { return s || "—"; }

function fmtUpdated(s) {
  if (!s) return "—";
  try { return new Date(s).toLocaleString(); } catch { return s; }
}

function unitLabel() {
  const s = getSettings();
  return s.unitBase === "hours" ? "hours" : "min";
}

function toDisplayDuration(minutes) {
  const s = getSettings();
  if (s.unitBase === "hours") {
    return (Number(minutes) / s.minutesPerHour).toFixed(2);
  }
  return String(Number(minutes));
}

function sortRecords(list) {
  const arr = list.slice();
  const dir = sortAsc ? 1 : -1;
  if (sortBy === "title") {
    arr.sort((a, b) => (String(a.title||"").localeCompare(String(b.title||""))) * dir);
  } else if (sortBy === "duration") {
    arr.sort((a, b) => ((Number(a.duration||0) - Number(b.duration||0)) * dir));
  } else {
    arr.sort((a, b) => {
      const da = new Date(a.dueDate || "1970-01-01").getTime();
      const db = new Date(b.dueDate || "1970-01-01").getTime();
      return (da - db) * dir;
    });
  }
  return arr;
}

function passesRegex(r) {
  if (!currentRegex) return true;
  const hay = [ r.title||"", r.dueDate||"", String(r.duration??""), r.tag||"" ].join(" ");
  return currentRegex.test(hay);
}

export function renderTable() {
  const raw = getRecords();
  const filtered = raw.filter(passesRegex);
  const list = sortRecords(filtered);

  bodyEl.innerHTML = "";
  if (list.length === 0) {
    const tr = document.createElement('tr');
    const td = document.createElement('td');
    td.colSpan = 6;
    td.textContent = "No matching records.";
    tr.appendChild(td);
    bodyEl.appendChild(tr);
  } else {
    for (const r of list) {
      const tr = document.createElement('tr');

      const tdTitle = document.createElement('td');
      tdTitle.innerHTML = highlight(r.title || "", currentRegex);
      tr.appendChild(tdTitle);

      const tdDate = document.createElement('td');
      tdDate.innerHTML = highlight(fmtDate(r.dueDate), currentRegex);
      tr.appendChild(tdDate);

      const tdDur = document.createElement('td');
      tdDur.innerHTML = highlight(`${toDisplayDuration(r.duration ?? 0)} ${unitLabel()}`, currentRegex);
      tr.appendChild(tdDur);

      const tdTag = document.createElement('td');
      tdTag.innerHTML = highlight(r.tag || "", currentRegex);
      tr.appendChild(tdTag);

      const tdUpd = document.createElement('td');
      tdUpd.textContent = fmtUpdated(r.updatedAt);
      tr.appendChild(tdUpd);

      const tdAct = document.createElement('td');
      const editBtn = document.createElement('button');
      editBtn.type = "button";
      editBtn.textContent = "Edit";
      editBtn.addEventListener('click', () => {
        const form = document.getElementById('recordForm');
        document.getElementById('recId').value = r.id;
        document.getElementById('title').value = r.title || "";
        document.getElementById('dueDate').value = r.dueDate || "";
        document.getElementById('duration').value = r.duration ?? "";
        document.getElementById('tag').value = r.tag || "";
        form.scrollIntoView({ behavior: "smooth", block: "center" });
        if (statusEl) statusEl.textContent = "Record loaded for editing.";
      });

      const delBtn = document.createElement('button');
      delBtn.type = "button";
      delBtn.textContent = "Delete";
      delBtn.addEventListener('click', () => {
        const ok = confirm("Delete this record?");
        if (!ok) return;
        deleteRecord(r.id);
        renderTable();
        renderStats();
        if (statusEl) statusEl.textContent = "Record deleted.";
      });

      tdAct.appendChild(editBtn);
      tdAct.appendChild(delBtn);
      tr.appendChild(tdAct);

      bodyEl.appendChild(tr);
    }
  }
}

function renderTrendChart() {
  const data = last7DaysTrend(); // [{date,label,minutes}]
  const max = Math.max(1, ...data.map(d => d.minutes));
  const ariaSummary = data.map(d => `${d.label} ${d.minutes} minutes`).join(", ");
  const bars = data.map(d => {
    const h = Math.round((d.minutes / max) * 100);
    return `
      <div class="bar-wrap" role="listitem" aria-label="${d.label}: ${d.minutes} minutes">
        <div class="bar" style="height:${h}%;" title="${d.label}: ${d.minutes} min"></div>
        <div class="bar-label">${d.label}</div>
      </div>`;
  }).join("");

  statTrend.innerHTML = `
    <div class="mini-chart" role="list" aria-label="Last 7 days activity: ${ariaSummary}">
      ${bars}
    </div>
  `;
}

export function renderStats() {
  const { minutes, total, topTag } = totals();
  const s = getSettings();
  const unit = unitLabel();
  const totalDisplay = s.unitBase === "hours"
    ? (minutes / s.minutesPerHour).toFixed(2)
    : String(minutes);

  if (statTotal) statTotal.textContent = String(total);
  if (statMins) statMins.textContent = `${totalDisplay} ${unit}`;
  if (statTop) statTop.textContent = topTag;

  const cap = s.capMinutes || 0;
  if (cap && minutes > cap) {
    if (alertEl) alertEl.textContent = `Target exceeded by ${minutes - cap} minutes.`;
  } else {
    if (alertEl) alertEl.textContent = "";
    if (statusEl && cap) statusEl.textContent = `Remaining before target: ${Math.max(0, cap - minutes)} minutes.`;
  }

  if (capInput) capInput.value = cap;
  renderTrendChart();
}

function applyCap() {
  const n = Number(capInput.value || 0);
  updateSettings({ capMinutes: n });
  renderStats();
  if (statusEl) statusEl.textContent = "Weekly target updated.";
}

export function wireDashboard() {
  if (applyCapBtn) applyCapBtn.addEventListener('click', applyCap);
}
