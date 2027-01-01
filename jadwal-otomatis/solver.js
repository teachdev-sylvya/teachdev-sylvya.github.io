/* Mesin penyusun jadwal (simulated annealing). Dipakai sebagai Web Worker; bisa juga di-require dari Node untuk uji.
   Input P: days[], cls[] (tiap kelas: daftar sesi {m,g,len,at,home}) dengan g = daftar guru yang jamnya harus kosong
   (guru inval dan guru aslinya), at = posisi terkunci atau -1, home = posisi di jadwal lama atau -1. keep = pindahkan sesedikit mungkin,
   nG, nM, gOff[g][t], mOff[m][t] (1 = tidak boleh), maxDay, spread, secs,
   piket[] {g,d,cap,isi} = guru g piket hari d: mengajar paling banyak cap JP hari itu, isi = harus ada jam mengajar; tiap jam minimal satu petugas kosong;
   hadir[] {g,perlu,buka[]} = guru g mengajar minimal 2 JP di sedikitnya `perlu` hari dari hari yang buka; sesi.w = guru yang jamnya dihitung untuk itu */
function solve(P, onProgress) {
  const days = P.days, nD = days.length, start = [], dayOf = [];
  let N = 0;
  days.forEach((n, d) => { start.push(N); for (let i = 0; i < n; i++) dayOf.push(d); N += n; });
  const now = () => Date.now(), rnd = n => (Math.random() * n) | 0;
  const S = []; // semua sesi
  const grid = []; // grid[c][t] = indeks sesi
  const fail = [];

  // 1. Isi awal: tiap kelas dipaskan penuh, sesi terkunci tetap di tempatnya
  P.cls.forEach((list, c) => {
    const ids = list.map(x => S.push({ c, m: x.m, g: x.g, w: x.w || [], len: x.len, at: x.at, home: x.home ?? -1, lock: x.at >= 0 }) - 1);
    const g = new Int32Array(N).fill(-1);
    let total = 0;
    for (const i of ids) { total += S[i].len; if (S[i].lock) for (let k = 0; k < S[i].len; k++) g[S[i].at + k] = i; }
    for (; total < N; total++) ids.push(S.push({ c, m: -1, g: [], w: [], len: 1, at: -1, home: -1, lock: false }) - 1);
    if (P.keep) { // mulai dari jadwal lama bila masih pas
      const h = new Int32Array(N).fill(-1); let ok = true;
      for (const i of ids) if (S[i].m >= 0) { if (S[i].home < 0) { ok = false; break; } for (let k = 0; k < S[i].len; k++) { if (h[S[i].home + k] >= 0) ok = false; h[S[i].home + k] = i; } }
      if (ok) { const f = ids.filter(i => S[i].m < 0); for (let t = 0; t < N; t++) if (h[t] < 0) { S[f[0]].home = t; h[t] = f.shift(); } for (const i of ids) S[i].at = S[i].home; grid.push(h); return; }
    }
    const gaps = [];
    for (let d = 0; d < nD; d++) for (let t = start[d], e = t + days[d]; t < e; t++)
      if (g[t] < 0) { let u = t; while (u < e && g[u] < 0) u++; gaps.push([t, u - t]); t = u - 1; }
    const pool = {};
    for (const i of ids) if (!S[i].lock) (pool[S[i].len] = pool[S[i].len] || []).push(i);
    for (const k in pool) pool[k].sort(() => Math.random() - .5);
    const lens = Object.keys(pool).map(Number).sort((a, b) => b - a), plan = [], dead = new Set();
    const cnt = {}; lens.forEach(l => cnt[l] = pool[l].length);
    gaps.sort((a, b) => a[1] - b[1]);
    const fit = (i, left) => {
      if (left === 0) { i++; if (i >= gaps.length) return true; left = gaps[i][1]; }
      const key = i + ':' + left + ':' + lens.map(l => cnt[l]);
      if (dead.has(key)) return false;
      for (const l of lens) if (l <= left && cnt[l]) {
        cnt[l]--; plan.push(l);
        if (fit(i, left - l)) return true;
        cnt[l]++; plan.pop();
      }
      dead.add(key); return false;
    };
    if (total > N || (gaps.length && !fit(0, gaps[0][1]))) { fail.push(c); grid.push(null); return; }
    let p = 0;
    for (const [t0, n] of gaps) for (let t = t0; t < t0 + n;) {
      const s = pool[plan[p++]].pop();
      S[s].at = t; for (let k = 0; k < S[s].len; k++) g[t++] = s;
    }
    grid.push(g);
  });
  if (fail.length) return { fail };

  // 2. Biaya (l*l membuat beban harian guru rata): H = pelanggaran wajib, W = preferensi
  const nG = P.nG, nM = P.nM, nC = grid.length;
  const occ = new Int16Array(nG * N), load = new Int16Array(nG * nD), md = new Int16Array(nC * nM * nD);
  const wants = new Uint8Array(nG);
  for (let g = 0; g < nG; g++) {
    const n = S.filter(s => s.g.includes(g)).length;
    let open = 0; for (let d = 0; d < nD; d++) { let f = 0; for (let t = start[d]; t < start[d] + days[d]; t++) f += !P.gOff[g][t]; if (f > 1) open++; }
    wants[g] = P.spread && n >= open ? 1 : 0;
  }
  const over = P.maxDay;
  let H = 0, W = 0;
  const pD = new Int8Array(nG).fill(-1), pC = new Int8Array(nG), pI = new Uint8Array(nG), pN = new Int8Array(nD), sib = new Int8Array(N);
  for (const x of P.piket || []) if (x.d >= 0 && days[x.d]) { pD[x.g] = x.d; pC[x.g] = x.cap; pI[x.g] = x.isi ? 1 : 0; pN[x.d]++; }
  const pen = (g, d) => { if (pD[g] !== d) return 0; const l = load[g * nD + d]; return l > pC[g] ? l - pC[g] : l === 0 && pI[g] ? 1 : 0; };
  const sepi = (t, x) => { const d = dayOf[t], f = pN[d] - sib[t]; if (f <= 0) H += x; else if (f === 1 && pN[d] > 2) W += x * .12; };
  for (let g = 0; g < nG; g++) if (pD[g] >= 0) H += pen(g, pD[g]);
  const hN = new Int8Array(nG), hB = new Uint8Array(nG * nD), hL = new Int16Array(nG * nD), hA = new Int8Array(nG);
  for (const x of P.hadir || []) { hN[x.g] = x.perlu; x.buka.forEach((b, d) => hB[x.g * nD + d] = b); H += x.perlu; }
  const kurang = g => hN[g] > hA[g] ? hN[g] - hA[g] : 0;
  const soft = P.keep ? .25 : 1;
  const loadW = (g, d) => { const l = load[g * nD + d]; return soft * ((l > over ? (l - over) * .25 : 0) + l * l * .008 + (wants[g] && l === 0 && days[d] ? .25 : 0)); };
  for (let g = 0; g < nG; g++) for (let d = 0; d < nD; d++) W += loadW(g, d);
  function put(i, t, sg) {
    const s = S[i]; if (s.m < 0) return;
    const d = dayOf[t], gs = s.g, mo = P.mOff[s.m], q = s.c * nM * nD + s.m * nD + d;
    if (sg > 0) { if (md[q]++ > 0) H += 2; } else { if (--md[q] > 0) H -= 2; }
    if (P.keep && s.home >= 0 && t !== s.home) W += sg * .9;
    for (let k = t; k < t + s.len; k++) {
      if (mo[k]) H += sg;
      for (const g of gs) {
        if (P.gOff[g][k]) H += sg;
        const o = g * N + k;
        if (sg > 0) { if (occ[o]++ > 0) H++; else if (pD[g] === d) { sepi(k, -1); sib[k]++; sepi(k, 1); } } else { if (--occ[o] > 0) H--; else if (pD[g] === d) { sepi(k, -1); sib[k]--; sepi(k, 1); } }
      }
    }
    for (const g of gs) { W -= loadW(g, d); H -= pen(g, d); load[g * nD + d] += sg * s.len; W += loadW(g, d); H += pen(g, d); }
    for (const g of s.w) { const q = g * nD + d; if (!hB[q]) continue; const a = hL[q] > 1; hL[q] += sg * s.len; const b = hL[q] > 1; if (a !== b) { H -= kurang(g); hA[g] += b ? 1 : -1; H += kurang(g); } }
  }
  S.forEach((s, i) => put(i, s.at, 1));

  // 3. Langkah: tukar dua ruas sama panjang (antarhari), atau tukar urutan dua ruas bersebelahan (sehari)
  const A = [], B = [];
  const lay = (g, list, t) => { for (const i of list) { S[i].at = t; put(i, t, 1); for (let k = 0; k < S[i].len; k++) g[t++] = i; } };
  function seg(g, t, n, out) { // kumpulkan sesi pas sepanjang n mulai t
    out.length = 0;
    const e = start[dayOf[t]] + days[dayOf[t]];
    while (n > 0) { if (t >= e) return false; const i = g[t]; if (S[i].at !== t || S[i].lock || S[i].len > n) return false; out.push(i); n -= S[i].len; t += S[i].len; }
    return true;
  }
  const bad = i => { const s = S[i]; if (s.m < 0) return false; for (let k = s.at; k < s.at + s.len; k++) if (P.mOff[s.m][k] || s.g.some(g => occ[g * N + k] > 1 || P.gOff[g][k])) return true; const e = dayOf[s.at]; if (s.g.some(g => pD[g] === e && load[g * nD + e] > pC[g]) || s.w.some(g => kurang(g))) return true; return md[s.c * nM * nD + s.m * nD + dayOf[s.at]] > 1; };
  let T = 1;
  function step() {
    let i = rnd(S.length);
    if (H && Math.random() < .5) for (let k = 0; k < 12 && !bad(i); k++) i = rnd(S.length);
    const s = S[i]; if (s.lock) return;
    const g = grid[s.c], d = dayOf[s.at], end = start[d] + days[d];
    const h0 = H, w0 = W;
    let t1, t2, n1, n2;
    if (Math.random() < .35) { // sebelahan
      t1 = s.at; n1 = s.len; t2 = t1 + n1; if (t2 >= end) return;
      n2 = S[g[t2]].len; if (t2 + n2 < end && Math.random() < .3) n2 += S[g[t2 + n2]].len;
      if (!seg(g, t1, n1, A) || !seg(g, t2, n2, B)) return;
      for (const x of A) put(x, S[x].at, -1); for (const x of B) put(x, S[x].at, -1);
      lay(g, B, t1); lay(g, A, t1 + n2);
      if (accept(h0, w0)) return;
      for (const x of A) put(x, S[x].at, -1); for (const x of B) put(x, S[x].at, -1);
      lay(g, A, t1); lay(g, B, t2);
    } else {
      t1 = s.at; n1 = s.len; const z = t1 + n1;
      if (z < end && Math.random() < .35) { n1 += S[g[z]].len; const y = t1 + n1; if (y < end && Math.random() < .4) n1 += S[g[y]].len; }
      t2 = S[g[rnd(N)]].at;
      if (t2 < t1 + n1 && t1 < t2 + n1) return;
      if (!seg(g, t1, n1, A) || !seg(g, t2, n1, B)) return;
      for (const x of A) put(x, S[x].at, -1); for (const x of B) put(x, S[x].at, -1);
      lay(g, B, t1); lay(g, A, t2);
      if (accept(h0, w0)) return;
      for (const x of A) put(x, S[x].at, -1); for (const x of B) put(x, S[x].at, -1);
      lay(g, A, t1); lay(g, B, t2);
    }
  }
  const accept = (h0, w0) => { const dl = H - h0 + W - w0; return dl <= 0 || Math.random() < Math.exp(-dl / T); };

  let bestH = 1e9, bestW = 1e9, best = null;
  const keep = () => { if (H < bestH || (H === bestH && W < bestW - 1e-6)) { bestH = H; bestW = W; best = S.map(s => s.at); return true; } };
  const t0 = now(), limit = P.secs * 1000;
  let cyc = P.keep ? 4000 : 10000, c0 = t0, hot = P.keep ? .3 : 1, zeroAt = 0, last = 0, rounds = 0;
  keep();
  for (;;) {
    for (let k = 0; k < 4000; k++) { step(); if (H < bestH) keep(); }
    keep();
    const n = now(), f = (n - c0) / cyc;
    T = hot * Math.pow(.035 / hot, Math.min(1, f));
    if (n - last > 250) { last = n; onProgress && onProgress({ ms: n - t0, sisa: bestH, round: rounds + 1 }); }
    if (bestH === 0 && !zeroAt) zeroAt = n;
    if (n - t0 > limit) break;
    if (f >= 1) {
      if (bestH === 0 && (!P.keep || rounds > 2)) break;
      rounds++; c0 = n; hot = P.keep ? (bestH && rounds > 1 ? [.45, .7, 1][rounds % 3] : .3) : rounds % 5 ? .4 : 1; cyc = rounds % 5 ? 5000 : 10000;
    }
  }
  return { sisa: bestH, pref: bestW, ms: now() - t0, at: best, pindah: S.filter((s, i) => s.m >= 0 && s.home >= 0 && best[i] !== s.home).length, sesi: S.map(s => ({ c: s.c, m: s.m, len: s.len })) };
}
if (typeof module !== 'undefined') module.exports = solve;
else self.onmessage = e => { try { self.postMessage({ hasil: solve(e.data, p => self.postMessage({ p })) }); } catch (x) { self.postMessage({ galat: String(x && x.message || x) }); } };
