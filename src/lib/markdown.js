import { tex, escapeHtml } from './math.js';

const CALLOUTS = {
  def: { label: 'Définition', icon: '◈' },
  exam: { label: 'À retenir pour l’examen', icon: '★' },
  methode: { label: 'Méthode pas-à-pas', icon: '⚙' },
  piege: { label: 'Piège classique', icon: '⚠' },
  eco: { label: 'Interprétation économique', icon: '€' },
  note: { label: 'Remarque', icon: 'ℹ' },
};

/** Inline markdown: bold, italic, code, inline KaTeX ($...$). */
export function renderInline(text) {
  const src = String(text ?? '');
  const codes = [];
  const protectedSrc = src.replace(/`([^`]+)`/g, (_, c) => {
    codes.push(escapeHtml(c));
    return `\u0001${codes.length - 1}\u0001`;
  });
  let out = '';
  let last = 0;
  const mathRe = /(?<!\\)\$(?!\s)([^$\n]+?)(?<!\s)\$/g;
  let m;
  while ((m = mathRe.exec(protectedSrc))) {
    out += inlineText(protectedSrc.slice(last, m.index));
    out += tex(m[1].trim(), false);
    last = m.index + m[0].length;
  }
  out += inlineText(protectedSrc.slice(last));
  return out.replace(/\u0001(\d+)\u0001/g, (_, i) => `<code>${codes[Number(i)]}</code>`);
}

function inlineText(seg) {
  if (!seg) return '';
  let s = escapeHtml(seg.replace(/\\\$/g, '$'));
  s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  s = s.replace(/(^|[^*])\*([^*\n]+)\*(?!\*)/g, '$1<em>$2</em>');
  return s;
}

function leadingSpaces(line) {
  const m = line.match(/^(\s*)/);
  return m ? m[1].length : 0;
}

function isBlockStart(line) {
  return (
    /^#{1,4}\s+/.test(line) ||
    /^:::(def|exam|methode|piege|eco|note)\b/.test(line.trim()) ||
    /^```/.test(line.trim()) ||
    /^\s*\$\$/.test(line) ||
    /^\s*\|/.test(line) ||
    /^\s*>\s?/.test(line) ||
    /^\s*([-*]|\d+\.)\s+/.test(line) ||
    /^---+\s*$/.test(line.trim())
  );
}

/** Block-level markdown → HTML string. */
export function renderMarkdown(src) {
  const lines = String(src ?? '').replace(/\r\n/g, '\n').split('\n');
  return parseBlocks(lines);
}

export function parseBlocks(lines) {
  let html = '';
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    if (!trimmed) {
      i++;
      continue;
    }

    // Callout :::type Title ... :::
    const co = trimmed.match(/^:::(def|exam|methode|piege|eco|note)(?:\s+(.*))?$/);
    if (co) {
      const type = co[1];
      const title = (co[2] || '').trim() || CALLOUTS[type].label;
      let j = i + 1;
      let depth = 1;
      const inner = [];
      while (j < lines.length) {
        const t = lines[j].trim();
        if (/^:::(def|exam|methode|piege|eco|note)\b/.test(t)) {
          depth++;
          inner.push(lines[j]);
        } else if (t === ':::') {
          depth--;
          if (depth === 0) break;
          inner.push(lines[j]);
        } else {
          inner.push(lines[j]);
        }
        j++;
      }
      html += `<div class="callout callout-${type}"><div class="callout-title"><span aria-hidden="true">${CALLOUTS[type].icon}</span><span>${renderInline(title)}</span></div><div class="callout-body md">${parseBlocks(inner)}</div></div>`;
      i = j + 1;
      continue;
    }

    // Fenced code block
    if (/^```/.test(trimmed)) {
      const lang = trimmed.slice(3).trim();
      const buf = [];
      let j = i + 1;
      while (j < lines.length && !/^```/.test(lines[j].trim())) {
        buf.push(lines[j]);
        j++;
      }
      html += `<pre><code${lang ? ` data-lang="${escapeHtml(lang)}"` : ''}>${escapeHtml(buf.join('\n'))}</code></pre>`;
      i = j + 1;
      continue;
    }

    // Display math $$ ... $$
    if (trimmed.startsWith('$$')) {
      const rest = trimmed.slice(2);
      if (rest.endsWith('$$') && rest.length > 0) {
        html += `<div class="math-block">${tex(rest.slice(0, -2).trim(), true)}</div>`;
        i++;
        continue;
      }
      const buf = [];
      if (rest.trim()) buf.push(rest);
      let j = i + 1;
      while (j < lines.length && !lines[j].trim().endsWith('$$')) {
        buf.push(lines[j]);
        j++;
      }
      if (j < lines.length) {
        const tail = lines[j].trim();
        const before = tail.slice(0, -2);
        if (before.trim()) buf.push(before);
      }
      html += `<div class="math-block">${tex(buf.join('\n').trim(), true)}</div>`;
      i = j + 1;
      continue;
    }

    // Headings
    const h = line.match(/^(#{1,4})\s+(.*)$/);
    if (h) {
      const lvl = h[1].length;
      html += `<h${lvl}>${renderInline(h[2].trim())}</h${lvl}>`;
      i++;
      continue;
    }

    // Horizontal rule
    if (/^---+\s*$/.test(trimmed)) {
      html += '<hr />';
      i++;
      continue;
    }

    // Table
    if (/^\s*\|/.test(line) && i + 1 < lines.length && /^\s*\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)*\|?\s*$/.test(lines[i + 1])) {
      const splitRow = (l) => {
        let s = l.trim();
        if (s.startsWith('|')) s = s.slice(1);
        if (s.endsWith('|')) s = s.slice(0, -1);
        return s.split('|').map((c) => c.trim());
      };
      const head = splitRow(line);
      const aligns = splitRow(lines[i + 1]).map((c) => {
        if (/^:.*:$/.test(c)) return 'center';
        if (/^.*:$/.test(c)) return 'right';
        return '';
      });
      let j = i + 2;
      let body = '';
      while (j < lines.length && /^\s*\|/.test(lines[j])) {
        const cells = splitRow(lines[j]);
        body += `<tr>${head
          .map((_, k) => `<td${aligns[k] ? ` style="text-align:${aligns[k]}"` : ''}>${renderInline(cells[k] ?? '')}</td>`)
          .join('')}</tr>`;
        j++;
      }
      html += `<div class="table-wrap"><table><thead><tr>${head
        .map((c, k) => `<th${aligns[k] ? ` style="text-align:${aligns[k]}"` : ''}>${renderInline(c)}</th>`)
        .join('')}</tr></thead><tbody>${body}</tbody></table></div>`;
      i = j;
      continue;
    }

    // Blockquote
    if (/^\s*>\s?/.test(line)) {
      const buf = [];
      let j = i;
      while (j < lines.length && /^\s*>\s?/.test(lines[j])) {
        buf.push(lines[j].replace(/^\s*>\s?/, ''));
        j++;
      }
      html += `<blockquote>${parseBlocks(buf)}</blockquote>`;
      i = j;
      continue;
    }

    // Lists
    if (/^\s*([-*]|\d+\.)\s+/.test(line)) {
      const res = parseList(lines, i);
      html += res.html;
      i = res.next;
      continue;
    }

    // Paragraph
    const para = [];
    let j = i;
    while (j < lines.length) {
      const l = lines[j];
      if (!l.trim()) break;
      if (j > i && isBlockStart(l)) break;
      para.push(l.trim());
      j++;
    }
    html += `<p>${renderInline(para.join(' '))}</p>`;
    i = j;
  }
  return html;
}

function parseList(lines, start) {
  const first = lines[start].match(/^(\s*)([-*]|\d+\.)\s+(.*)$/);
  if (!first) return { html: '', next: start + 1 };
  const baseIndent = first[1].length;
  const ordered = /\d/.test(first[2]);
  const tag = ordered ? 'ol' : 'ul';
  let html = `<${tag}>`;
  let i = start;

  while (i < lines.length) {
    const m = lines[i].match(/^(\s*)([-*]|\d+\.)\s+(.*)$/);
    if (!m) break;
    const ind = m[1].length;
    const isOrd = /\d/.test(m[2]);
    if (ind !== baseIndent || isOrd !== ordered) break;

    let text = m[3];
    const sub = [];
    i++;
    while (i < lines.length) {
      const l = lines[i];
      if (!l.trim()) {
        // keep blank only if followed by indented continuation
        let k = i + 1;
        while (k < lines.length && !lines[k].trim()) k++;
        if (k < lines.length && leadingSpaces(lines[k]) > baseIndent) {
          sub.push('');
          i++;
          continue;
        }
        break;
      }
      const indent = leadingSpaces(l);
      if (indent > baseIndent) {
        sub.push(l.slice(Math.min(indent, baseIndent + 2)));
        i++;
      } else {
        break;
      }
    }

    let itemHtml = renderInline(text);
    if (sub.length) {
      // drop leading/trailing blank lines
      while (sub.length && !sub[0].trim()) sub.shift();
      while (sub.length && !sub[sub.length - 1].trim()) sub.pop();
      if (sub.length) {
        if (/^\s*([-*]|\d+\.)\s+/.test(sub[0])) itemHtml += parseList(sub, 0).html;
        else itemHtml += parseBlocks(sub);
      }
    }
    html += `<li>${itemHtml}</li>`;

    // Blank lines between items of the same list?
    if (i < lines.length && !lines[i].trim()) {
      let k = i;
      while (k < lines.length && !lines[k].trim()) k++;
      const nm = k < lines.length ? lines[k].match(/^(\s*)([-*]|\d+\.)\s+/) : null;
      if (nm && nm[1].length === baseIndent && /\d/.test(nm[2]) === ordered) {
        i = k;
        continue;
      }
      break;
    }
  }
  html += `</${tag}>`;
  return { html, next: i };
}

/** Plain text extraction for search snippets. */
export function stripMarkdown(src) {
  return String(src ?? '')
    .replace(/^:::(def|exam|methode|piege|eco|note).*$/gm, ' ')
    .replace(/^:::\s*$/gm, ' ')
    .replace(/^\$\$[\s\S]*?\$\$$/gm, ' ')
    .replace(/\$\$?([^$\n]+?)\$\$?/g, ' $1 ')
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/^\s*>\s?/gm, '')
    .replace(/^\s*([-*]|\d+\.)\s+/gm, '')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/\*([^*]+)\*/g, '$1')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/\|/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}
