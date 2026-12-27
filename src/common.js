export const siteName = 'ocegik.warera.tools'
export { $, put, val, fmt, int, esc, tbl, num, fs, check, btn, res, valid }
const $ = (id) => document.getElementById(id),
  put = (id, t) => ($(id).innerHTML = t),
  val = (k) => Number($(k).value) || 0
const fmt = (v, d = 2) => v.toLocaleString('en-US', { maximumFractionDigits: d, minimumFractionDigits: d }),
  int = (v) => fmt(v, 0)
const esc = (s) =>
  String(s).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;')
const tbl = (cols, rows) =>
  '<div class="scroll"><table><thead><tr>' +
  cols.map((x) => '<th>' + x + '</th>').join('') +
  '</tr></thead><tbody>' +
  rows.map((row) => '<tr>' + row.map((x) => '<td>' + x + '</td>').join('') + '</tr>').join('') +
  '</tbody></table></div>'
const num = (id, v, min = 0, max = 1e10, step = 'any', label = id) =>
  '<input type="number" aria-label="' +
  label +
  '" id="' +
  id +
  '" step="' +
  step +
  '" min="' +
  min +
  '" max="' +
  max +
  '" required value="' +
  v +
  '">'
const fs = (arr) =>
  '<div class="fields">' +
  arr
    .map(
      ([id, l, v, a, b, s]) =>
        '<label>' +
        l +
        (Array.isArray(v)
          ? '<select id="' +
            id +
            '">' +
            v
              .map(
                (x, i) => '<option value="' + i + '" ' + (i === a ? 'selected' : '') + '>' + x + '</option>'
              )
              .join('') +
            '</select>'
          : num(id, v, a, b, s, l)) +
        '</label>'
    )
    .join('') +
  '</div>'
const check = (k, l, c = false) =>
  '<label><input id="' + k + '" type="checkbox" ' + (c ? 'checked' : '') + '> ' + l + '</label><br>'
const btn = (id, title) => '<button id="' + id + '">' + title + '</button>',
  res = (t) => '<div class="result">' + t + '</div>'
const valid = (id) => !$(id).querySelector(':invalid')
