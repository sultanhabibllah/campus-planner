// scripts/search.js
export function compileRegex(input, flags = "i") {
  const f = flags || "";
  try {
    return input ? new RegExp(input, f) : null;
  } catch {
    return null;
  }
}

function escapeHTML(s) {
  return s.replace(/[&<>"']/g, c => ({ "&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#39;" }[c]));
}

export function highlight(text, re) {
  if (!re || !text) return escapeHTML(String(text));
  const parts = String(text).split(re);
  if (parts.length === 1) return escapeHTML(String(text));
  const matches = String(text).match(re) || [];
  let out = "";
  for (let i = 0; i < parts.length; i++) {
    out += escapeHTML(parts[i]);
    if (i < matches.length) out += `<mark>${escapeHTML(matches[i])}</mark>`;
  }
  return out;
}
