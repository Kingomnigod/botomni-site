// This script runs entirely in the visitor's browser. No file is uploaded.
(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  let output = '';
  function detectDelimiter(header) {
    const candidates = [',', '\t', ';', '|'];
    let winner = ',', max = 0;
    for (const delimiter of candidates) { const count = header.split(delimiter).length - 1; if (count > max) { max = count; winner = delimiter; } }
    return winner;
  }
  // Handles quoted commas, doubled quote escapes, CRLF, and embedded newlines.
  function parse(text, delimiter) {
    const rows = []; let row = [], cell = '', quoted = false;
    for (let i = 0; i < text.length; i++) {
      const char = text[i];
      if (quoted) {
        if (char === '"' && text[i + 1] === '"') { cell += '"'; i++; }
        else if (char === '"') quoted = false;
        else cell += char;
      } else if (char === '"') {
        if (cell.length) throw new Error('Unexpected quote inside an unquoted field. Check the source CSV.');
        quoted = true;
      } else if (char === delimiter) { row.push(cell); cell = ''; }
      else if (char === '\n' || char === '\r') {
        if (char === '\r' && text[i + 1] === '\n') i++;
        row.push(cell); rows.push(row); row = []; cell = '';
      } else cell += char;
    }
    if (quoted) throw new Error('An unclosed quote was found. Check the source CSV.');
    if (row.length || cell.length) { row.push(cell); rows.push(row); }
    return rows;
  }
  function encode(rows, delimiter) { return rows.map(row => row.map(value => { const str = String(value); return str.includes(delimiter) || /["\r\n]/.test(str) ? '"' + str.replace(/"/g, '""') + '"' : str; }).join(delimiter)).join('\r\n') + '\r\n'; }
  function clean(raw, options = {}) {
    const source = String(raw).replace(/^\uFEFF/, '');
    if (!source.trim()) throw new Error('Paste some CSV or TSV text to begin.');
    const first = source.split(/\r?\n/, 1)[0];
    const delimiter = detectDelimiter(first);
    let rows = parse(source, delimiter);
    if (rows.length < 2 || rows[0].length < 2) throw new Error('Paste a table with a header, two or more columns, and at least one data row.');
    const width = rows[0].length;
    const malformed = rows.findIndex((row, index) => index > 0 && row.length !== width && row.some(cell => cell.trim()));
    if (malformed >= 0) throw new Error(`Row ${malformed + 1} has ${rows[malformed].length} cells, but the header has ${width}. Fix the source before cleaning.`);
    if (options.trim) rows = rows.map(row => row.map(cell => cell.trim()));
    const header = rows[0]; let data = rows.slice(1); const before = data.length;
    if (options.dropempty) data = data.filter(row => row.some(cell => cell.trim()));
    let duplicates = 0;
    if (options.dedupe) { const seen = new Set(); data = data.filter(row => { const key = JSON.stringify(row); if (seen.has(key)) { duplicates++; return false; } seen.add(key); return true; }); }
    return { csv: encode([header, ...data], delimiter), inputRows: before, outputRows: data.length, duplicates, emptyRemoved: before - data.length - duplicates, delimiter };
  }
  function run() {
    $('tool-error').textContent = ''; $('result').hidden = true;
    try {
      const result = clean($('csv-input').value, { trim: $('trim').checked, dedupe: $('dedupe').checked, dropempty: $('dropempty').checked });
      output = result.csv; $('csv-output').textContent = output; $('row-summary').textContent = `${result.outputRows} data rows ready · ${result.duplicates} duplicates removed`;
      $('warnings').textContent = result.emptyRemoved ? `${result.emptyRemoved} blank rows removed. Review the output before using it.` : 'Review the output before using it; this tool does not interpret the meaning of your columns.';
      $('result').hidden = false;
    } catch (err) { output = ''; $('tool-error').textContent = err.message; }
  }
  if (typeof document !== 'undefined') {
    $('clean').addEventListener('click', run);
    $('sample').addEventListener('click', () => { $('csv-input').value = 'name,email,status\n Ada ,ada@example.com,active\nAda,ada@example.com,active\nLin,lin@example.com,pending'; $('dedupe').checked = true; run(); });
    $('download').addEventListener('click', () => { if (!output) return; const url = URL.createObjectURL(new Blob([output], { type: 'text/csv;charset=utf-8' })); const a = document.createElement('a'); a.href = url; a.download = 'botomni-clean.csv'; a.click(); setTimeout(() => URL.revokeObjectURL(url), 1000); });
  }
  if (typeof module !== 'undefined') module.exports = { parse, encode, clean, detectDelimiter };
})();
