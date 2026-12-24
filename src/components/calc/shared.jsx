import { fmtNum } from '../../lib/lp.js';

export const MAX_VARS = 8;
export const MAX_CONS = 8;

export const OP_LABEL = { '<=': '≤', '>=': '≥', '=': '=' };

/** Convertit une valeur numérique (ou déjà texte) en chaîne éditable. */
export function toStr(v) {
  if (typeof v === 'number') return Number.isFinite(v) ? String(v) : '0';
  return String(v ?? '');
}

/** Somme de termes pour un affichage lisible (HTML monospace). */
export function polyStr(terms) {
  let out = '';
  let first = true;
  for (const { coef, name } of terms) {
    if (!Number.isFinite(coef) || Math.abs(coef) < 1e-9) continue;
    const neg = coef < 0;
    const abs = Math.abs(coef);
    const mag = name && Math.abs(abs - 1) < 1e-9 ? '' : fmtNum(abs).replace('−', '-');
    const piece = `${mag}${name || ''}`;
    if (first) out += `${neg ? '−' : ''}${piece}`;
    else out += `${neg ? ' − ' : ' + '}${piece}`;
    first = false;
  }
  return out || '0';
}

/** Somme de termes au format LaTeX (pour KaTeX). */
export function texSum(coeffs, prefix) {
  let out = '';
  let first = true;
  coeffs.forEach((coef, j) => {
    if (!Number.isFinite(coef) || Math.abs(coef) < 1e-9) return;
    const neg = coef < 0;
    const abs = Math.abs(coef);
    const mag = Math.abs(abs - 1) < 1e-9 ? '' : texCoef(abs);
    const piece = `${mag}${prefix}_{${j + 1}}`;
    if (first) out += `${neg ? '-' : ''}${piece}`;
    else out += `${neg ? ' - ' : ' + '}${piece}`;
    first = false;
  });
  return out || '0';
}

export function texCoef(v) {
  if (Math.abs(v - Math.round(v)) < 1e-8) return String(Math.round(v)).replace('-', '-');
  // Décomposition en fraction simple si possible
  let h1 = 1, h0 = 0, k1 = 0, k0 = 1, b = v;
  for (let i = 0; i < 16; i++) {
    const a = Math.floor(b);
    const h2 = a * h1 + h0;
    const k2 = a * k1 + k0;
    h0 = h1; h1 = h2; k0 = k1; k1 = k2;
    if (k1 > 10000) break;
    if (Math.abs(v - h1 / k1) < 1e-9) break;
    const frac = b - a;
    if (frac < 1e-12) break;
    b = 1 / frac;
  }
  if (k1 <= 10000 && k1 !== 1 && Math.abs(v - h1 / k1) < 1e-7) return `\\frac{${h1}}{${k1}}`;
  return String(Math.round(v * 10000) / 10000);
}

export function texNumber(v) {
  if (Math.abs(v - Math.round(v)) < 1e-8) return String(Math.round(v));
  return texCoef(v);
}
