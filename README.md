# Campus Life Planner (Vanilla HTML/CSS/JS)

A responsive, accessible, and keyboard-friendly app for planning tasks/events with durations and tags. I built it using semantic HTML, mobile-first CSS, and modular JavaScript with localStorage persistence. No frameworks.

## Features
- Add/edit/delete records (title, due date, duration in minutes, tag)
- Regex validation on form fields (including an advanced back-reference)
- Sort by date/title/duration (asc/desc)
- Live regex search with safe compilation and accessible `<mark>` highlighting
- Dashboard stats: total records, total duration (minutes/hours), top tag
- 7-day mini trend chart (CSS/JS only, no libraries)
- Weekly target (cap) with ARIA live announcements
- Settings: display unit (minutes/hours) and minutes-per-hour conversion
- Import/Export JSON with validation; full persistence via localStorage
- Keyboard-first UX: skip link, focus styles, roles, and live regions

## Project Structure
index.html
tests.html
styles/
main.css
scripts/
app.js
state.js
storage.js
ui.js
validators.js
search.js
assets


## Getting Started
1. Open the project in VS Code.
2. Use the “Live Server” extension and open `index.html` (or open directly in a browser).
3. Add records in **Add/Edit**; view them in **Records**; adjust **Settings** and **Dashboard**.

## Data Model
Each record is stored in `localStorage` under `campus:records`:
```json
{
  "id": "rec_1699999999999",
  "title": "Study: Algorithms Chapter 3",
  "dueDate": "2025-10-25",
  "duration": 90,
  "tag": "study-session",
  "createdAt": "2025-10-17T00:00:00.000Z",
  "updatedAt": "2025-10-17T00:00:00.000Z"
}

Settings are stored under campus:settings:
{ "unitBase": "minutes", "minutesPerHour": 60, "capMinutes": 0 }

Regex Catalog
- Title: ^\S(?:.*\S)?$ — no leading or trailing spaces
- Date: ^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$ — YYYY-MM-DD
- Duration: ^(0|[1-9]\d*)(\.\d{1,2})?$ — integer or decimal (2dp); must be > 0
- Tag: ^[A-Za-z]+(?:[ -][A-Za-z]+)*$ — letters, spaces, hyphens
- Advanced (duplicate word): \b(\w+)\s+\1\b — back-reference to catch repeated words
- Search examples:
    Times: \b\d{2}:\d{2}\b
    Tags: study|exam
    With flags UI: toggle i g m u s

Keyboard Map
- Tab / Shift+Tab: move through interactive elements
- Enter on buttons/links: activate
- Skip to content: first link focuses main
- Records table is reachable; actions are operable via keyboard
-Live regions announce validation status, save/delete, and target status

Accessibility Notes
- Semantic landmarks: header, nav, main, section, footer
- Labels connected to inputs; visible focus styles are provided
- role="status" (polite) for routine updates; role="alert" (assertive) on target exceed
- Color contrast chosen for readability; focus outline always visible
- prefers-reduced-motion honored for animations/transitions

Import/Export
- Export: Downloads a JSON file containing { version, exportedAt, records, settings }
- Import: Validates structure, cleans values, then replaces current data and settings

Tests
Open tests.html in the browser. It runs simple assertions for:
- Validators (title/date/duration/tag)
- Advanced duplicate-word regex
- Safe regex compiler with invalid patterns

Deployment (GitHub Pages)
I deployed this Campus Life Planner using GitHub Pages so it can be accessed instantly in the browser without any setup.

Steps I followed
- I committed and pushed all project files to my GitHub repository: https://github.com/sultanhabibllah/campus-planner
- Then I went to Settings → Pages in the repository.
- Under Branch, I selected main and set the folder to /root, then clicked Save.
- After a few minutes, GitHub automatically built and hosted the app.
- The live link is now available here: https://sultanhabibllah.github.io/campus-planner/

Notes
- No external libraries or frameworks.
- Data persists in the browser (localStorage). Clear site data to reset.

---

## 🎥 Demo Video

You can watch my full walkthrough and feature demo here:(https://youtu.be/dsPjIUo7EVE)