/* Penampil berkas xlsx di browser: membaca isi, menghitung rumus, lalu menggambar lembarnya sebagai tabel.
   Hanya rumus yang dipakai berkas format sekolah yang didukung; lihat FN. */
(function (G) {
  const ki = s => { let n = 0; for (const c of s) n = n * 26 + c.charCodeAt(0) - 64; return n; };
  const kol = n => { let s = ''; while (n) { s = String.fromCharCode(65 + (n - 1) % 26) + s; n = (n - 1) / 26 | 0; } return s; };
  const buka = s => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&#(x?)([0-9a-f]+);/gi, (u, x, n) => String.fromCodePoint(parseInt(n, x ? 16 : 10))).replace(/_x000D_/g, '').replace(/&amp;/g, '&');
  const esc = s => String(s).replace(/[&<>"]/g, c => '&#' + c.charCodeAt(0) + ';');
  const at = s => { const o = {}; for (const m of s.matchAll(/([\w:]+)="([^"]*)"/g)) o[m[1]] = buka(m[2]); return o; };
  const teks = x => buka((x.replace(/<rPh[\s\S]*?<\/rPh>/g, '').match(/<t(?: [^>]*)?>[\s\S]*?<\/t>/g) || []).map(t => t.replace(/<[^>]*>/g, '')).join(''));
  class Galat { constructor(k) { this.k = k; } }
  const E = k => { throw new Galat(k); };
  const HARI = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'], BLN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
  const keTgl = n => new Date(Math.round((n - 25569) * 864e5)), dariTgl = (y, m, d) => Math.round(Date.UTC(y, m - 1, d) / 864e5) + 25569;
  function tgl(n, f) {
    const d = keTgl(n); let bs = /AM\/PM/i.test(f);
    return f.replace(/\[[^\]]*\]/g, '').replace(/"([^"]*)"|\\(.)|(d+|m+|y+)|;.*$/gi, (u, q, b, t) => {
      if (q !== undefined) return q; if (b) return b; if (!t) return '';
      const k = t.toLowerCase(), h = HARI[d.getUTCDay()], b2 = BLN[d.getUTCMonth()], n2 = d.getUTCMonth() + 1, h2 = d.getUTCDate();
      return { d: h2, dd: String(h2).padStart(2, '0'), ddd: h.slice(0, 3), dddd: h, m: n2, mm: String(n2).padStart(2, '0'), mmm: b2.slice(0, 3), mmmm: b2, y: d.getUTCFullYear() % 100, yy: String(d.getUTCFullYear()).slice(2) }[k] ?? d.getUTCFullYear();
    });
  }

  /* ---- rumus: urai jadi pohon, lalu hitung ---- */
  function urai(s) {
    const T = []; let m; const re = /\s*(?:("(?:[^"]|"")*")|((?:'(?:[^']|'')+'|[A-Za-z_][\w.]*)!)?(\$?[A-Z]{1,3}\$?\d+(?::\$?[A-Z]{1,3}\$?\d+)?)(?![\w(])|(\d+\.?\d*(?:E[+-]?\d+)?)|([A-Za-z_][\w.]*)(\()?|(<>|<=|>=|[-+*\/^&=<>(),%{}:;])|(#[A-Z\/0]+[!?]?))/gy;
    re.lastIndex = 0; let p = 0;
    while (p < s.length) { re.lastIndex = p; m = re.exec(s); if (!m) { if (/^\s*$/.test(s.slice(p))) break; throw Error('rumus: ' + s.slice(p, p + 30)); } p = re.lastIndex;
      if (m[1]) T.push(['s', m[1].slice(1, -1).replace(/""/g, '"')]); else if (m[3]) { const [a, b] = m[3].split(':').map(x => { const q = /(\$?)([A-Z]+)(\$?)(\d+)/.exec(x); return { c: ki(q[2]), r: +q[4], ac: !!q[1], ar: !!q[3] }; }); T.push(['r', { sh: m[2] && m[2].slice(0, -1).replace(/^'|'$/g, '').replace(/''/g, "'"), a, b }]); }
      else if (m[4]) T.push(['n', +m[4]]); else if (m[5]) T.push([m[6] ? 'f' : 'i', m[5].toUpperCase().replace(/^_XLFN\./, ''), m[5]]); else if (m[7]) T.push(['o', m[7]]); else T.push(['e', m[8]]); }
    let i = 0; const op = x => T[i] && T[i][0] === 'o' && T[i][1] === x;
    const LV = [['=', '<>', '<', '>', '<=', '>='], ['&'], ['+', '-'], ['*', '/'], ['^']];
    const bin = l => { if (l === 5) return un(); let a = bin(l + 1); while (T[i] && T[i][0] === 'o' && LV[l].includes(T[i][1])) { const o = T[i++][1]; a = ['b', o, a, bin(l + 1)]; } return a; };
    const un = () => { if (op('-')) { i++; return ['b', '-', ['n', 0], un()]; } if (op('+')) { i++; return un(); } let a = at1(); while (op('%')) { i++; a = ['b', '/', a, ['n', 100]]; } return a; };
    const at1 = () => { const t = T[i++]; if (!t) throw Error('rumus putus'); if (t[0] === 'f') { const A = []; if (op(')')) i++; else for (;;) { A.push(op(',') || op(')') ? ['z'] : bin(0)); if (op(',')) { i++; continue; } if (op(')')) { i++; break; } throw Error('kurung'); } return ['f', t[1], A]; } if (t[0] === 'o' && t[1] === '(') { const a = bin(0); i++; return a; } return t; };
    const a = bin(0); if (i < T.length) throw Error('sisa rumus'); return a;
  }
  const isR = x => x && x.c1 !== undefined;

  async function bacaBuku(zip) {
    const ambil = async f => { const x = zip.file(f); return x ? x.async('string') : ''; };
    const rel = async f => { const o = {}, x = await ambil(f.replace(/([^/]+)$/, '_rels/$1.rels')); for (const m of x.match(/<Relationship [^>]*>/g) || []) { const a = at(m); o[a.Id] = a.Target.startsWith('/') ? a.Target.slice(1) : new URL(a.Target, 'http://x/' + f).pathname.slice(1); } return o; };
    const wb = await ambil('xl/workbook.xml'), wr = await rel('xl/workbook.xml');
    const SS = ((await ambil('xl/sharedStrings.xml')).match(/<si>[\s\S]*?<\/si>|<si\/>/g) || []).map(teks);
    const B = { L: (wb.match(/<sheet [^>]*>/g) || []).map((x, i) => { const a = at(x); return { i, nama: a.name, file: wr[a['r:id']], hidden: !!a.state && a.state !== 'visible' }; }), N: {}, AR: {} };
    for (const m of wb.matchAll(/<definedName ([^>]*)>([^<]*)<\/definedName>/g)) { const a = at(m[1]); if (a.name === '_xlnm.Print_Area') B.AR[a.localSheetId] = buka(m[2]); else if (!a.name.startsWith('_') && !a.name.startsWith('Z_')) B.N[(a.localSheetId ?? '') + '|' + a.name.toUpperCase()] = buka(m[2]); }
    /* gaya */
    const st = await ambil('xl/styles.xml'), th = await ambil('xl/theme/theme1.xml'), TC = ((/<a:clrScheme[\s\S]*?<\/a:clrScheme>/.exec(th) || [''])[0].match(/(?:lastClr|srgbClr val)="([0-9A-Fa-f]{6})"/g) || []).map(x => x.match(/"(\w+)"/)[1]);
    const IX = '000000 FFFFFF FF0000 00FF00 0000FF FFFF00 FF00FF 00FFFF 000000 FFFFFF FF0000 00FF00 0000FF FFFF00 FF00FF 00FFFF 800000 008000 000080 808000 800080 008080 C0C0C0 808080 9999FF 993366 FFFFCC CCFFFF 660066 FF8080 0066CC CCCCFF 000080 FF00FF FFFF00 00FFFF 800080 800000 008080 0000FF 00CCFF CCFFFF CCFFCC FFFF99 99CCFF FF99CC CC99FF FFCC99 3366FF 33CCCC 99CC00 FFCC00 FF9900 FF6600 666699 969696 003366 339966 003300 333300 993300 993366 333399 333333'.split(' ');
    const warna = t => { if (!t) return ''; const a = at(t); let h = a.rgb ? a.rgb.slice(-6) : a.theme !== undefined ? TC[[1, 0, 3, 2, 4, 5, 6, 7, 8, 9, 10, 11][+a.theme]] : a.indexed !== undefined ? (+a.indexed === 64 ? '000000' : +a.indexed === 65 ? 'FFFFFF' : IX[+a.indexed]) : ''; if (!h) return ''; const n = +a.tint || 0; if (n) h = [0, 2, 4].map(i => { const v = parseInt(h.slice(i, i + 2), 16); return Math.round(n < 0 ? v * (1 + n) : v + (255 - v) * n).toString(16).padStart(2, '0'); }).join(''); return '#' + h; };
    const bag = (x, t) => (new RegExp(`<${t}(?: [^>]*)?>[\\s\\S]*?</${t}>`).exec(x) || [''])[0], anak = (x, t) => (x.match(new RegExp(`<${t}(?: [^>]*)?/>|<${t}(?: [^>]*)?>[\\s\\S]*?</${t}>`, 'g')) || []);
    const fFont = x => ({ b: /<b(?: val="1")?\/>/.test(x), i: /<i\/>/.test(x), u: /<u(?: [^>]*)?\/>/.test(x), z: +(/<sz val="([\d.]+)"/.exec(x) || [])[1] || 0, n: (/<(?:name|rFont) val="([^"]+)"/.exec(x) || [])[1], c: warna((/<color [^>]*>/.exec(x) || [])[0]) });
    const fFill = (x, dx) => { const p = (/patternType="(\w+)"/.exec(x) || [])[1]; if (/<gradientFill/.test(x)) return warna((/<color [^>]*>/.exec(x) || [])[0]); if (p === 'none' || (!p && !dx)) return ''; const fg = warna((/<fgColor [^>]*>/.exec(x) || [])[0]), bg = warna((/<bgColor [^>]*>/.exec(x) || [])[0]); return dx ? bg || fg : p === 'gray125' ? '' : fg; };
    const fBor = x => ['left', 'right', 'top', 'bottom'].map(s => { const m = new RegExp(`<${s} [^>]*style="(\\w+)"[^>]*?(?:/>|>([\\s\\S]*?)</${s}>)`).exec(x); return m ? ({ thin: '1px solid ', hair: '1px dotted ', medium: '2px solid ', thick: '3px solid ', double: '3px double ', dotted: '1px dotted ', dashed: '1px dashed ' }[m[1]] || '1px solid ') + (warna((/<color [^>]*>/.exec(m[2] || '') || [])[0]) || '#000') : ''; });
    const fonts = anak(bag(st, 'fonts'), 'font').map(fFont), fills = anak(bag(st, 'fills'), 'fill').map(x => fFill(x)), bors = anak(bag(st, 'borders'), 'border').map(fBor), NF = {}; for (const m of st.match(/<numFmt [^>]*>/g) || []) { const a = at(m); NF[a.numFmtId] = a.formatCode; }
    Object.assign(NF, { 1: '0', 2: '0.00', 3: '#,##0', 4: '#,##0.00', 9: '0%', 10: '0.00%', 14: 'dd/mm/yyyy', 15: 'd-mmm-yy', 16: 'd-mmm', 17: 'mmm-yy', 49: '@' });
    const XF = anak(bag(st, 'cellXfs'), 'xf').map(x => { const a = at(x.match(/<xf [^>]*>/)[0]), l = at((/<alignment [^>]*>/.exec(x) || [''])[0]); return { f: fonts[+a.fontId || 0] || {}, bg: fills[+a.fillId || 0] || '', b: bors[+a.borderId || 0] || [], nf: NF[a.numFmtId] || '', h: l.horizontal, v: l.vertical, w: l.wrapText === '1' || l.wrapText === 'true', sh: l.shrinkToFit === '1', rot: +l.textRotation || 0, ind: +l.indent || 0 }; });
    const DX = anak(bag(st, 'dxfs'), 'dxf').map(x => ({ f: /<font/.test(x) ? fFont(bag(x, 'font')) : null, bg: /<fill/.test(x) ? fFill(bag(x, 'fill'), 1) : '', b: /<border/.test(x) ? fBor(bag(x, 'border')) : null }));

    async function muatL(l) {
      if (l.sel) return l; const x = l.xml = await ambil(l.file); l.sel = new Map(); l.sh = {}; l.brs = {}; l.maks = [1, 1];
      for (const m of x.matchAll(/<row ([^>]*?)(?:\/>|>([\s\S]*?)<\/row>)/g)) {
        const a = at(m[1]), r = +a.r; if (a.ht || a.hidden) l.brs[r] = { t: +a.ht || 0, h: a.hidden === '1' || a.hidden === 'true' }; if (!m[2]) continue;
        for (const q of m[2].matchAll(/<c r="([A-Z]+)(\d+)"([^>\/]*)(?:\/>|>([\s\S]*?)<\/c>)/g)) {
          const c = ki(q[1]), t = (/ t="(\w+)"/.exec(q[3]) || [])[1], s = +(/ s="(\d+)"/.exec(q[3]) || [])[1] || 0, o = { s }, z = q[4] || '';
          if (z) { const f = /<f([^>]*?)(?:\/>|>([\s\S]*?)<\/f>)/.exec(z), v = /<v>([\s\S]*?)<\/v>/.exec(z);
            if (f) { const fa = at(f[1]); if (fa.t === 'shared') { if (f[2]) l.sh[fa.si] = { f: buka(f[2]), r, c }; o.si = fa.si; } o.f = f[2] ? buka(f[2]) : null; }
            else if (t === 's') o.v = SS[+v[1]]; else if (t === 'inlineStr') o.v = teks(z); else if (v) o.v = t === 'b' ? v[1] === '1' : t === 'str' ? buka(v[1]) : t === 'e' ? new Galat(v[1]) : +v[1]; }
          l.sel.set(r * 1000 + c, o); if (o.f !== undefined || (o.v !== undefined && o.v !== '')) { l.maks[0] = Math.max(l.maks[0], r); l.maks[1] = Math.max(l.maks[1], c); }
        }
      }
      l.kol = []; for (const m of x.match(/<col [^>]*>/g) || []) { const a = at(m); l.kol.push({ a: +a.min, b: +a.max, w: +a.width, h: a.hidden === '1' || a.hidden === 'true', s: +a.style || 0 }); }
      const sf = at((/<sheetFormatPr [^>]*>/.exec(x) || [''])[0]); l.dw = +sf.defaultColWidth || 8.43; l.dh = +sf.defaultRowHeight || 15; l.nol = !/<sheetView [^>]*showZeros="0"/.test(x);
      l.gab = (x.match(/<mergeCell [^>]*>/g) || []).map(m => { const [p, q] = at(m).ref.split(':').map(y => /([A-Z]+)(\d+)/.exec(y)); return { c1: ki(p[1]), r1: +p[2], c2: ki(q[1]), r2: +q[2] }; });
      l.cf = []; for (const m of x.matchAll(/<conditionalFormatting [^>]*sqref="([^"]+)"[^>]*>([\s\S]*?)<\/conditionalFormatting>/g)) { const A = m[1].split(' ').map(y => { const p = y.split(':').map(z => /([A-Z]+)(\d+)/.exec(z)), q = p[1] || p[0]; return p[0] && { c1: ki(p[0][1]), r1: +p[0][2], c2: ki(q[1]), r2: +q[2] }; }).filter(Boolean); for (const k of anak(m[2], 'cfRule')) { const a = at(k.match(/<cfRule [^>]*>/)[0]); if (a.type !== 'expression' && a.type !== 'cellIs' || a.dxfId === undefined) continue; try { l.cf.push({ A, p: +a.priority, op: a.type === 'cellIs' ? a.operator : '', F: anak(k, 'formula').map(f => urai(buka(f.replace(/<[^>]*>/g, '')))), d: DX[+a.dxfId] }); } catch { } } } l.cf.sort((a, b) => a.p - b.p);
      return l;
    }
    B.muat = async () => { for (const l of B.L) await muatL(l); };
    const cari = n => B.L.find(l => l.nama === n) || E('#REF!');
    /* nilai sel */
    const AST = new Map(), ast = f => { let a = AST.get(f); if (!a) { a = urai(f); AST.set(f, a); } return a; };
    function sel(l, r, c) {
      const o = l.sel.get(r * 1000 + c); if (!o) return null; if (o.f === undefined) { if (o.v instanceof Galat) throw o.v; return o.v === undefined ? null : o.v; }
      if (o.h !== undefined) { if (o.h instanceof Galat) throw o.h; return o.h; } if (o.jl) E('#CIRC!'); o.jl = 1;
      try { let dr = 0, dc = 0, f = o.f; if (o.si !== undefined && o.f === null) { const m = l.sh[o.si]; f = m.f; dr = r - m.r; dc = c - m.c; } let v = isi1(hit(ast(f), { l, dr, dc })); if (v === null) v = 0; o.h = v; return v; } catch (e) { o.h = e instanceof Galat ? e : new Galat('#ERR!'); if (!(e instanceof Galat)) { o.h.x = e.message; } throw o.h; } finally { o.jl = 0; }
    }
    const isi1 = x => isR(x) ? sel(x.l, x.r1, x.c1) : x;
    const coba = (l, r, c) => { try { return sel(l, r, c); } catch (e) { if (e instanceof Galat) return e; throw e; } };
    const ang = x => { x = isi1(x); if (x === null) return 0; if (typeof x === 'number') return x; if (x === true) return 1; if (x === false) return 0; let s = x.trim().replace(',', '.'), bg = 1; if (s.endsWith('%')) { s = s.slice(0, -1); bg = 100; } if (s === '' || isNaN(s)) E('#VALUE!'); return s / bg; };
    const str = x => { x = isi1(x); return x === null ? '' : x === true ? 'TRUE' : x === false ? 'FALSE' : typeof x === 'number' ? String(+x.toPrecision(15)).replace('.', ',') : x; };
    const ben = x => { x = isi1(x); return typeof x === 'string' ? (x.toUpperCase() === 'TRUE' ? true : x.toUpperCase() === 'FALSE' ? false : E('#VALUE!')) : !!x; };
    const pk = x => typeof x === 'number' ? 0 : typeof x === 'string' ? 1 : 2;
    const banding = (a, b) => { if (a === null) a = b === null || typeof b === 'number' ? 0 : typeof b === 'string' ? '' : false; if (b === null) b = typeof a === 'number' ? 0 : typeof a === 'string' ? '' : false; if (pk(a) !== pk(b)) return pk(a) - pk(b); if (typeof a === 'string') { a = a.toLowerCase(); b = b.toLowerCase(); } return a < b ? -1 : a > b ? 1 : 0; };
    const sm = (a, b) => b !== null && pk(a) === pk(b) && banding(a, b) === 0;
    function letak(v, n, ambilV, persis) { if (v === null) v = 0; if (persis) { for (let i = 0; i < n; i++) { const x = ambilV(i); if (!(x instanceof Galat) && sm(v, x)) return i; } return -1; } let p = -1; for (let i = 0; i < n; i++) { const x = ambilV(i); if (x === null || x instanceof Galat || pk(x) !== pk(v)) continue; if (banding(x, v) <= 0) p = i; else break; } return p; }
    const tiap = (A, f) => { for (const x of A) if (isR(x)) { const R = Math.min(x.r2, x.l.maks[0]), C = Math.min(x.c2, x.l.maks[1]); for (let r = x.r1; r <= R; r++) for (let c = x.c1; c <= C; c++) f(sel(x.l, r, c), 1); } else f(x, 0); };
    const angka = A => { const o = []; tiap(A, (v, r) => { if (typeof v === 'number') o.push(v); else if (!r && v !== null) o.push(ang(v)); }); return o; };
    const FN = {
      SUM: A => angka(A).reduce((a, b) => a + b, 0), MAX: A => { const x = angka(A); return x.length ? Math.max(...x) : 0; }, MIN: A => { const x = angka(A); return x.length ? Math.min(...x) : 0; },
      COUNTA: A => { let n = 0; for (const x of A) for (let r = x.r1; r <= Math.min(x.r2, x.l.maks[0]); r++) for (let c = x.c1; c <= x.c2; c++) if (coba(x.l, r, c) !== null) n++; return n; }, COUNT: A => angka(A).length,
      COUNTIF: ([x, k]) => { k = isi1(k); let op = '=', v = k; if (typeof k === 'string') { const m = /^(<>|<=|>=|=|<|>)?(.*)$/.exec(k); op = m[1] || '='; v = m[2] !== '' && !isNaN(m[2]) ? +m[2] : m[2]; } let n = 0; for (let r = x.r1; r <= Math.min(x.r2, x.l.maks[0]); r++) for (let c = x.c1; c <= x.c2; c++) { const y = coba(x.l, r, c); if (y instanceof Galat) continue; if (op === '=' ? (v === '' ? y === null || y === '' : sm(v, y)) : op === '<>' ? !(sm(v, y) || v === '' && y === null) : y !== null && pk(y) === pk(v) && ({ '<': d => d < 0, '>': d => d > 0, '<=': d => d <= 0, '>=': d => d >= 0 })[op](banding(y, v))) n++; } return n; },
      LARGE: ([x, k]) => { const a = angka([x]).sort((a, b) => b - a); k = ang(k); return a[k - 1] ?? E('#NUM!'); }, SMALL: ([x, k]) => { const a = angka([x]).sort((a, b) => a - b); k = ang(k); return a[k - 1] ?? E('#NUM!'); },
      VLOOKUP: ([v, x, k, e]) => { v = isi1(v); k = ang(k); if (k < 1 || k > x.c2 - x.c1 + 1) E('#REF!'); const p = letak(v, Math.min(x.r2, x.l.maks[0]) - x.r1 + 1, i => coba(x.l, x.r1 + i, x.c1), e !== undefined && e !== 'Z' && !ben(e)); return p < 0 ? E('#N/A') : sel(x.l, x.r1 + p, x.c1 + k - 1); },
      HLOOKUP: ([v, x, k, e]) => { v = isi1(v); k = ang(k); if (k < 1 || k > x.r2 - x.r1 + 1) E('#REF!'); const p = letak(v, x.c2 - x.c1 + 1, i => coba(x.l, x.r1, x.c1 + i), e !== undefined && !ben(e)); return p < 0 ? E('#N/A') : sel(x.l, x.r1 + k - 1, x.c1 + p); },
      MATCH: ([v, x, t]) => { v = isi1(v); const br = x.r1 === x.r2, n = br ? x.c2 - x.c1 + 1 : Math.min(x.r2, x.l.maks[0]) - x.r1 + 1, p = letak(v, n, i => br ? coba(x.l, x.r1, x.c1 + i) : coba(x.l, x.r1 + i, x.c1), t !== undefined && ang(t) === 0); return p < 0 ? E('#N/A') : p + 1; },
      INDEX: ([x, r, c]) => { r = ang(r); if (c === undefined && x.r1 === x.r2) { c = r; r = 1; } c = c === undefined ? 1 : ang(c); const R = x.r1 + r - 1, C = x.c1 + c - 1; if (r < 1 || c < 1 || R > x.r2 || C > x.c2) E('#REF!'); return { l: x.l, r1: R, r2: R, c1: C, c2: C }; },
      VALUE: ([x]) => ang(isi1(x) === '' ? E('#VALUE!') : x), N: ([x]) => { x = isi1(x); return typeof x === 'number' ? x : x === true ? 1 : 0; }, UPPER: ([x]) => str(x).toUpperCase(), LOWER: ([x]) => str(x).toLowerCase(), LEFT: ([x, n]) => str(x).slice(0, n === undefined ? 1 : ang(n)), RIGHT: ([x, n]) => str(x).slice(-(n === undefined ? 1 : ang(n))), TRIM: ([x]) => str(x).trim().replace(/ +/g, ' '), LEN: ([x]) => str(x).length, MID: ([x, a, n]) => str(x).substr(ang(a) - 1, ang(n)),
      SUBSTITUTE: ([x, a, b]) => str(x).split(str(a)).join(str(b)), DATE: ([y, m, d]) => dariTgl(ang(y), ang(m), ang(d)), TEXT: ([x, f]) => typeof (x = isi1(x)) === 'string' && isNaN(x.replace(',', '.')) ? x : /[dmy]/i.test(str(f)) ? tgl(ang(x), str(f)) : format(ang(x), str(f)), OR: A => { let y = false; tiap(A, v => { if (v !== null && v !== '' && (typeof v !== 'string') && v) y = true; }); return y; }, AND: A => { let y = true; tiap(A, v => { if (v !== null && typeof v !== 'string' && !v) y = false; }); return y; }, NOT: ([x]) => !ben(x), FALSE: () => false, TRUE: () => true, ISBLANK: ([x]) => isi1(x) === null, ISNUMBER: ([x]) => typeof isi1(x) === 'number', ROUND: ([x, n]) => +ang(x).toFixed(ang(n)), INT: ([x]) => Math.floor(ang(x)), ABS: ([x]) => Math.abs(ang(x)), MOD: ([a, b]) => { a = ang(a); b = ang(b); return a - b * Math.floor(a / b); }, WEEKDAY: ([x]) => keTgl(ang(x)).getUTCDay() + 1
    };
    function hit(a, k) {
      switch (a[0]) {
        case 'n': case 's': return a[1]; case 'e': return E(a[1]); case 'z': return null;
        case 'r': { const { sh, a: p, b: q } = a[1], l = sh ? cari(sh) : k.l, g = x => [x.r + (x.ar ? 0 : k.dr), x.c + (x.ac ? 0 : k.dc)], [r1, c1] = g(p), [r2, c2] = q ? g(q) : [r1, c1]; return { l, r1: Math.min(r1, r2), r2: Math.max(r1, r2), c1: Math.min(c1, c2), c2: Math.max(c1, c2) }; }
        case 'i': { if (a[1] === 'TRUE') return true; if (a[1] === 'FALSE') return false; const n = B.N[k.l.i + '|' + a[1]] ?? B.N['|' + a[1]]; if (n === undefined) E('#NAME?'); return hit(ast(n), { l: k.l, dr: 0, dc: 0 }); }
        case 'b': { const o = a[1], x = hit(a[2], k), y = hit(a[3], k); if (o === '&') return str(x) + str(y); if ('+-*/^'.includes(o)) { const p = ang(x), q = ang(y); return o === '+' ? p + q : o === '-' ? p - q : o === '*' ? p * q : o === '^' ? p ** q : q === 0 ? E('#DIV/0!') : p / q; } const d = banding(isi1(x), isi1(y)); return o === '=' ? d === 0 : o === '<>' ? d !== 0 : o === '<' ? d < 0 : o === '>' ? d > 0 : o === '<=' ? d <= 0 : d >= 0; }
        case 'f': { const n = a[1], A = a[2]; if (n === 'IF') return ben(hit(A[0], k)) ? (A[1] ? hit(A[1], k) : true) : (A[2] ? hit(A[2], k) : false); if (n === 'IFERROR' || n === 'ISERROR') { try { const v = isi1(hit(A[0], k)); return n === 'ISERROR' ? false : v === null ? 0 : v; } catch (e) { if (!(e instanceof Galat)) throw e; return n === 'ISERROR' ? true : hit(A[1], k); } } if (n === 'CHOOSE') { const i = ang(hit(A[0], k)) | 0; return A[i] && i > 0 ? hit(A[i], k) : E('#VALUE!'); } const f = FN[n]; if (!f) throw Error('fungsi ' + n); return f(A.map(x => hit(x, k))); }
      } throw Error('simpul ' + a[0]);
    }
    /* tampilan angka */
    function format(v, f) {
      if (typeof v === 'string') { const s = f.split(';'), t = s[3] || (/@/.test(f) ? s[s.length - 1] : ''); return /@/.test(t) ? t.replace(/\[[^\]]*\]|_.|\*./g, '').replace(/"([^"]*)"|\\(.)|@/g, (u, q, b) => q ?? b ?? v) : v; }
      if (typeof v === 'boolean') return v ? 'TRUE' : 'FALSE'; if (!f || f === 'General') return String(+v.toPrecision(10)).replace('.', ',');
      if (/[dmy]/i.test(f.replace(/"[^"]*"|\[[^\]]*\]|\\./g, ''))) return tgl(v, f);
      const S = f.split(';'); let s = v < 0 && S[1] !== undefined ? S[1] : v === 0 && S[2] !== undefined ? S[2] : S[0]; const ng = v < 0 && S[1] === undefined; let x = Math.abs(v); s = s.replace(/\[[^\]]*\]|_.|\*./g, ''); if (/%/.test(s)) x *= 100;
      let done = false; return (ng ? '-' : '') + s.replace(/"([^"]*)"|\\(.)|General|[#0?][#0?,.]*/g, (u, q, b) => { if (q !== undefined) return q; if (b) return b; if (done) return ''; done = true; if (u === 'General') return String(+x.toPrecision(10)).replace('.', ','); const d = (u.split('.')[1] || '').length; let t = x.toFixed(d); if (/,/.test(u)) t = t.replace(/\B(?=(\d{3})+(?!\d))/, m => m).replace(/^\d+/, m => m.replace(/\B(?=(\d{3})+(?!\d))/g, ' ')); t = t.replace('.', ',').replace(/ /g, '.'); if (/^#+$/.test(u) && x === 0) t = ''; return t; });
    }
    B.sel = (n, a) => { const m = /([A-Z]+)(\d+)/.exec(a); return coba(cari(n), +m[2], ki(m[1])); };
    B.pasang = (n, a, v) => { const m = /([A-Z]+)(\d+)/.exec(a), l = cari(n), k = +m[2] * 1000 + ki(m[1]), o = l.sel.get(k) || { s: 0 }; l.sel.set(k, { s: o.s, v }); for (const x of B.L) if (x.sel) for (const y of x.sel.values()) y.h = undefined; };

    /* tulis hasil hitungan ke berkas, supaya tampil juga di aplikasi yang tidak menghitung rumus */
    B.tulisNilai = z => { for (const l of B.L) { if (!l.xml.includes('<f')) continue; z.file(l.file, l.xml.replace(/<c r="([A-Z]+)(\d+)"([^>\/]*)>([\s\S]*?)<\/c>/g, (u, c, r, a, isi) => { if (!isi.includes('<f')) return u; const v = coba(l, +r, ki(c)), f = /<f[^>]*\/>|<f[\s\S]*?<\/f>/.exec(isi)[0]; a = a.replace(/ t="\w+"/, ''); if (v instanceof Galat) return v.k === '#ERR!' || v.k === '#CIRC!' ? `<c r="${c}${r}"${a}>${f}</c>` : `<c r="${c}${r}"${a} t="e">${f}<v>${v.k}</v></c>`; if (typeof v === 'string') return `<c r="${c}${r}"${a} t="str">${f}<v>${esc(v).replace(/&#(\d+);/g, (q, n) => ({ 38: '&amp;', 60: '&lt;', 62: '&gt;', 34: '&quot;' }[n]))}</v></c>`; if (typeof v === 'boolean') return `<c r="${c}${r}"${a} t="b">${f}<v>${+v}</v></c>`; return `<c r="${c}${r}"${a}>${f}<v>${v}</v></c>`; })); } };
    B.uji = () => { const o = {}; for (const l of B.L) for (const [k, y] of l.sel) if (y.f !== undefined) { const v = coba(l, k / 1000 | 0, k % 1000); o[l.nama + '!' + kol(k % 1000) + (k / 1000 | 0)] = v instanceof Galat ? v.k + (v.x ? ' ' + v.x : '') : v; } return o; };

    /* gambar satu lembar jadi HTML */
    B.gambar = async nama => {
      const l = cari(nama); let A = { c1: 1, r1: 1, c2: Math.min(l.maks[1], 60), r2: Math.min(l.maks[0], 150) }; const pa = B.AR[l.i] && /\$?([A-Z]+)\$?(\d+):\$?([A-Z]+)\$?(\d+)/.exec(B.AR[l.i].split(',')[0]); if (pa) A = { c1: ki(pa[1]), r1: +pa[2], c2: ki(pa[3]), r2: +pa[4] };
      const W = {}, X = { [A.c1]: 0 }, H = {}, Y = { [A.r1]: 0 }, ks = {}; for (let c = A.c1; c <= A.c2; c++) { const k = l.kol.find(k => c >= k.a && c <= k.b); W[c] = k && k.h ? 0 : Math.round((k && k.w || l.dw) * 7 + 5); if (k) ks[c] = k.s; X[c + 1] = X[c] + W[c]; } for (let r = A.r1; r <= A.r2; r++) { const b = l.brs[r]; H[r] = b && b.h ? 0 : Math.round((b && b.t || l.dh) * 4 / 3); Y[r + 1] = Y[r] + H[r]; }
      const tutup = new Map(), awal = new Map(); for (const g of l.gab) { const r1 = Math.max(g.r1, A.r1), c1 = Math.max(g.c1, A.c1), r2 = Math.min(g.r2, A.r2), c2 = Math.min(g.c2, A.c2); if (r1 > r2 || c1 > c2) continue; awal.set(r1 * 1000 + c1, { ...g, r2, c2, r1, c1, o: g }); for (let r = r1; r <= r2; r++) for (let c = c1; c <= c2; c++) if (r !== r1 || c !== c1) tutup.set(r * 1000 + c, 1); }
      const cv = typeof document !== 'undefined' ? document.createElement('canvas').getContext('2d') : null, D = [];
      /* sel digambar sebagai kotak berposisi, jadi sel tersembunyi dan gabungan tidak merusak susunan */
      for (let r = A.r1; r <= A.r2; r++) for (let c = A.c1; c <= A.c2; c++) {
        const k = r * 1000 + c; if (tutup.has(k)) continue; const g = awal.get(k), o = l.sel.get(g ? g.o.r1 * 1000 + g.o.c1 : k), w = X[(g ? g.c2 : c) + 1] - X[c], t = Y[(g ? g.r2 : r) + 1] - Y[r]; if (!w || !t) continue;
        const s = XF[o ? o.s : ks[c] || 0] || XF[0]; let F = s.f, bg = s.bg, bd = s.b.slice(); if (g) { const q = l.sel.get(g.r2 * 1000 + g.c2); if (q) { const e = XF[q.s]; bd[1] = bd[1] || e.b[1]; bd[3] = bd[3] || e.b[3]; } }
        for (const f of l.cf) { const a = f.A.find(a => r >= a.r1 && r <= a.r2 && c >= a.c1 && c <= a.c2); if (!a) continue; try { const kk = { l, dr: r - f.A[0].r1, dc: c - f.A[0].c1 }; let ya; if (f.op) { const v = sel(l, r, c), y = isi1(hit(f.F[0], kk)), d = banding(v, y); ya = { equal: d === 0, notEqual: d !== 0, lessThan: d < 0, greaterThan: d > 0, lessThanOrEqual: d <= 0, greaterThanOrEqual: d >= 0, between: f.F[1] && d >= 0 && banding(v, isi1(hit(f.F[1], kk))) <= 0 }[f.op]; } else ya = ben(hit(f.F[0], kk)); if (ya && f.d) { if (f.d.bg) bg = f.d.bg; if (f.d.f) F = { ...F, c: f.d.f.c || F.c, b: f.d.f.b || F.b }; if (f.d.b) f.d.b.forEach((x, i) => { if (x) bd[i] = x; }); break; } } catch { } }
        let v = o ? coba(l, g ? g.o.r1 : r, g ? g.o.c1 : c) : null, num = typeof v === 'number', tx = v === null || v instanceof Galat && v.k === '#ERR!' ? '' : v instanceof Galat ? v.k : num && v === 0 && !l.nol ? '' : format(v, s.nf);
        if (!tx && !bg && !bd.some(Boolean)) continue;
        let z = F.z || 11, rt = s.rot === 90 || s.rot === 180 || s.rot === 255 || (s.rot > 45 && s.rot < 181); const px = z * 4 / 3, hz = s.h && s.h !== 'general' && s.h !== 'fill' ? s.h : num ? 'right' : typeof v === 'boolean' || v instanceof Galat ? 'center' : 'left'; let luber = '', fz = px;
        if (tx && cv) { cv.font = `${F.b ? 700 : 400} ${px}px "${F.n || 'Calibri'}",serif`; const lb = Math.max(...tx.split('\n').map(y => cv.measureText(y).width)), ru = (rt ? t : w) - 4; if (s.sh && lb > ru) fz = Math.max(5, px * ru / lb); else if (!s.w && !rt && lb > ru) { const b = l.sel.get(r * 1000 + (g ? g.c2 : c) + 1), bv = b && (b.f !== undefined ? coba(l, r, (g ? g.c2 : c) + 1) : b.v); if (!num && (bv === undefined || bv === null || bv === '') && hz !== 'right') luber = 'overflow:visible;z-index:1;'; } }
        D.push(`<div style="left:${X[c]}px;top:${Y[r]}px;width:${w + 1}px;height:${t + 1}px;${bg ? 'background:' + bg + ';' : ''}${bd.map((x, i) => x ? 'border-' + ['left', 'right', 'top', 'bottom'][i] + ':' + x + ';' : '').join('')}${luber}${tx ? `align-items:${{ top: 'flex-start', center: 'center' }[s.v] || 'flex-end'};justify-content:${hz === 'right' ? 'flex-end' : /center/.test(hz) ? 'center' : 'flex-start'};text-align:${hz === 'right' ? 'right' : /center/.test(hz) ? 'center' : 'left'};` : ''}">${tx ? `<span style="font:${F.i ? 'italic ' : ''}${F.b ? 700 : 400} ${fz.toFixed(1)}px/1.15 '${esc(F.n || 'Calibri')}',serif;${F.c && F.c !== '#000000' ? 'color:' + F.c + ';' : ''}${F.u ? 'text-decoration:underline;' : ''}white-space:${s.w ? 'pre-wrap' : 'pre'};${s.ind ? 'padding-left:' + s.ind * 9 + 'px;' : ''}${rt ? 'writing-mode:vertical-rl;' + (s.rot === 90 || s.rot < 91 ? 'transform:rotate(180deg);' : '') : ''}">${esc(tx)}</span>` : ''}</div>`);
      }
      /* gambar (logo) */
      const dr = /<drawing r:id="([^"]+)"/.exec(l.xml); let grafik = 0;
      if (dr) { const f = (await rel(l.file))[dr[1]], x = f ? await ambil(f) : '', R = f ? await rel(f) : {}; grafik = (x.match(/<c:chart /g) || []).length; for (const m of x.match(/<xdr:(?:twoCellAnchor|oneCellAnchor)[\s\S]*?<\/xdr:(?:twoCellAnchor|oneCellAnchor)>/g) || []) { const im = /<xdr:pic>/.test(m) && /r:embed="([^"]+)"/.exec(m), fl = im && R[im[1]]; if (!fl || !/\.(png|jpe?g|gif)$/i.test(fl)) continue; const tk = q => { const y = (new RegExp(`<xdr:${q}>([\\s\\S]*?)</xdr:${q}>`).exec(m) || [])[1]; if (!y) return null; const n = z => +(new RegExp(`<xdr:${z}>(-?\\d+)<`).exec(y) || [])[1]; return { x: n('col') + 1 in X ? X[n('col') + 1] + n('colOff') / 9525 : NaN, y: n('row') + 1 in Y ? Y[n('row') + 1] + n('rowOff') / 9525 : NaN }; }; const p = tk('from'), q = tk('to'), ex = /<(?:xdr|a):ext cx="(\d+)" cy="(\d+)"/.exec(m); if (!p || isNaN(p.x) || isNaN(p.y)) continue; const lw = q && !isNaN(q.x) ? q.x - p.x : ex ? ex[1] / 9525 : 80, lt = q && !isNaN(q.y) ? q.y - p.y : ex ? ex[2] / 9525 : 80; if (lw < 4 || lt < 4) continue; const d = await zip.file(fl).async('base64'); D.push(`<img alt="" style="left:${p.x}px;top:${p.y}px;width:${lw}px;height:${lt}px" src="data:image/${/png$/i.test(fl) ? 'png' : 'jpeg'};base64,${d}">`); } }
      return { html: D.join(''), w: X[A.c2 + 1] + 2, h: Y[A.r2 + 1] + 2, grafik };
    };
    await B.muat(); return B;
  }
  G.LihatXlsx = { bacaBuku };
})(typeof window === 'undefined' ? module.exports : window);
