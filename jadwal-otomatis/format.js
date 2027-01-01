/* Mengisi berkas "Format Jadwal Gabungan" sekolah (xlsx) dengan data aplikasi.
   Lembar SUSUN, DESIGN, dan Jadwal Manual diisi; lembar lain terisi sendiri lewat rumus di dalam berkas.
   D: {jadwal:{kelas:[[hari 0-4, jam 0-8, kode]]}, tugas:[{kode,nama,jp:{kelas:n},mapel:{7,8,9},teks}], semester, tahun} */
(function (G) {
  const esc = s => String(s).replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
  const kol = n => { let s = ''; while (n) { s = String.fromCharCode(65 + (n - 1) % 26) + s; n = (n - 1) / 26 | 0; } return s; };
  const ki = s => [...s].reduce((a, c) => a * 26 + c.charCodeAt(0) - 64, 0);
  /* ganti isi sel tanpa menyentuh gayanya; nilai null = kosongkan, {f} = rumus */
  function isi(xml, peta) {
    const sisa = new Set(Object.keys(peta));
    xml = xml.replace(/<c r="([A-Z]+\d+)"([^>\/]*)(?:\/>|>([\s\S]*?)<\/c>)/g, (u, r, a) => {
      if (!(r in peta)) return u;
      sisa.delete(r); const v = peta[r]; a = a.replace(/\s+t="[^"]*"/, '');
      if (v === null || v === undefined || v === '') return `<c r="${r}"${a}/>`;
      if (typeof v === 'number') return `<c r="${r}"${a}><v>${v}</v></c>`;
      if (v.f) return `<c r="${r}"${a}><f>${esc(v.f)}</f></c>`;
      return `<c r="${r}"${a} t="inlineStr"><is><t xml:space="preserve">${esc(v)}</t></is></c>`;
    });
    return { xml, sisa: [...sisa].filter(r => peta[r] !== null && peta[r] !== '') };
  }
  const BLOK = [['B', 5, 9], ['AV', 5, 9], ['B', 20, 9], ['AV', 20, 9], ['B', 35, 5]];
  const geser = k => ({ 7: 0, 8: 15, 9: 30 }[k[0]] + k.charCodeAt(1) - 65); // letak kelas dalam blok
  const sama = s => String(s || '').toLowerCase().replace(/[^a-z]/g, '');

  async function daftar(zip) {
    const w = await zip.file('xl/workbook.xml').async('string'), r = await zip.file('xl/_rels/workbook.xml.rels').async('string'), t = {};
    for (const x of r.match(/<Relationship [^>]*>/g)) t[/ Id="([^"]+)"/.exec(x)[1]] = / Target="([^"]+)"/.exec(x)[1].replace(/^\//, '').replace(/^(?!xl\/)/, 'xl/');
    return { w, L: w.match(/<sheet [^>]*>/g).map((x, i) => ({ i, tag: x, nama: / name="([^"]+)"/.exec(x)[1].replace(/&amp;/g, '&'), file: t[/ r:id="([^"]+)"/.exec(x)[1]] })) };
  }
  async function cocok(zip) { try { const n = (await daftar(zip)).L.map(x => x.nama); return ['DESIGN', 'SUSUN', 'RG', 'Jdw-Kelas', 'Jadwal Manual'].every(x => n.includes(x)); } catch { return false; } }

  async function isiFormat(zip, D, pilih, param) {
    const { w, L } = await daftar(zip), F = n => L.find(x => x.nama === n), baca = n => zip.file(F(n).file).async('string'), tulis = (n, x) => zip.file(F(n).file, x), kurang = [];
    const ss = await zip.file('xl/sharedStrings.xml').async('string'), kata = ss.match(/<si>[\s\S]*?<\/si>|<si\/>/g).map(x => (x.replace(/<rPh[\s\S]*?<\/rPh>/g, '').match(/<t[^>]*>([\s\S]*?)<\/t>/g) || []).map(t => t.replace(/<[^>]*>/g, '')).join('').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&apos;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, '&'));
    const nilai = (xml, r) => { const m = new RegExp(`<c r="${r}"([^>/]*)>([\\s\\S]*?)</c>`).exec(xml); if (!m) return ''; const v = /<v>([\s\S]*?)<\/v>/.exec(m[2]); return v ? (/t="s"/.test(m[1]) ? kata[+v[1]] : v[1]) : (/<t[^>]*>([\s\S]*?)<\/t>/.exec(m[2]) || [])[1] || ''; };
    const pasang = async (n, p) => { const r = isi(await baca(n), p); tulis(n, r.xml); r.sisa.forEach(x => kurang.push(n + '!' + x)); };

    // SUSUN: kode guru tiap kelas, hari, jam
    let p = {};
    BLOK.forEach(([c, r, n]) => { for (const g of [0, 15, 30]) for (let i = 0; i < 10; i++) for (let j = 0; j < n; j++) p[kol(ki(c) + g + i) + (r + j)] = null; });
    for (const k in D.jadwal) for (const [d, j, kode] of D.jadwal[k]) p[kol(ki(BLOK[d][0]) + geser(k)) + (BLOK[d][1] + j)] = +kode || String(kode);
    await pasang('SUSUN', p);

    // DESIGN: nama, mapel per tingkat, JP per kelas
    const dx = await baca('DESIGN'); p = {};
    for (let r = 6; r <= 62; r++) {
      const g = D.tugas.find(g => +g.kode === r - 5);
      for (const t of [7, 8, 9]) for (let i = 0; i < 10; i++) { const k = t + String.fromCharCode(65 + i); p[kol(7 + geser(k)) + r] = g && g.jp[k] || null; }
      if (!g) continue;
      if (sama(nilai(dx, 'C' + r)) !== sama(g.nama)) p['C' + r] = g.nama.replace(/^[^,]*/, x => x.split(' ').map(y => /\.$/.test(y) && y.length < 5 ? y : y.toUpperCase()).join(' '));
      for (const t of [7, 8, 9]) if (g.mapel[t] && nilai(dx, 'DEF'[t - 7] + r).trim() !== g.mapel[t]) p['DEF'[t - 7] + r] = g.mapel[t];
    }
    await pasang('DESIGN', p);

    // Jadwal Manual: betulkan rujukan Senin kelas VII jam 1-3, perbarui keterangan mapel
    const mx = await baca('Jadwal Manual'); p = {};
    if (/<c r="C10"[^>]*><f>SUSUN!B6<\/f>/.test(mx)) for (let j = 0; j < 3; j++) for (let i = 0; i < 10; i++) p[kol(3 + i) + (10 + j)] = { f: `SUSUN!${kol(2 + i)}${5 + j}` };
    for (let r = 9; r <= 64; r++) { const n = +nilai(mx, 'AM' + r) || (r === 64 ? 56 : 0), g = D.tugas.find(g => +g.kode === n); if (!g) continue; if (r === 64 && !nilai(mx, 'AM64')) { p.AM64 = 56; p.AN64 = g.nama.replace(/^[^,]*/, x => x.toUpperCase()); } p['AO' + r] = g.teks; }
    // guru piket dari aplikasi: kolom PIKET di Jadwal Manual dan daftar hadir
    if (D.piket && D.piket.some(x => x.length)) {
      const nx = await baca('DESIGN'), q = {}, u = {};
      const nm = k => nilai(nx, 'C' + (+k + 5)) || (D.tugas.find(g => g.kode === k) || { nama: '' }).nama.toUpperCase();
      [9, 21, 33, 45, 57].forEach((r, d) => { for (let i = 0; i < 6; i++) { const k = (D.piket[d] || [])[i], n = k ? nm(k) : null; q[kol(33 + i) + r] = n; u[kol(28 + d) + (3 + i)] = n; } });
      await pasang('Jadwal Manual', q); if (F('DH-HARIAN')) await pasang('DH-HARIAN', u);
    }
    // nama dan NIP kepala sekolah untuk semua tanda tangan (lembar lain mengambil dari Data); NIP selalu angka berderet
    const rapat = t => String(t || '').replace(/\s+/g, '');
    if (F('Data')) { const x = await baca('Data'), q = {}; if (D.kepsek && D.kepsek.nama) q.D6 = D.kepsek.nama; const n7 = rapat((D.kepsek && D.kepsek.nip) || nilai(x, 'D7')), n12 = rapat(nilai(x, 'D12')); if (n7) q.D7 = n7; if (n12) q.D12 = n12; await pasang('Data', q); }
    // nama penanda tangan tidak dicetak tebal
    {
      let st = await zip.file('xl/styles.xml').async('string'); const mF = /<fonts([^>]*)>([\s\S]*?)<\/fonts>/.exec(st), mX = /<cellXfs([^>]*)>([\s\S]*?)<\/cellXfs>/.exec(st);
      const fo = mF[2].match(/<font>[\s\S]*?<\/font>|<font\/>/g), xf = mX[2].match(/<xf [^>]*?\/>|<xf [^>]*?[^\/]>[\s\S]*?<\/xf>/g), nF = fo.length, nX = xf.length, peta = {};
      const tipis = i => { if (i in peta) return peta[i]; const x = xf[i], f = +(/ fontId="(\d+)"/.exec(x) || [0, 0])[1]; if (!/<b(\s[^>]*)?\/>/.test(fo[f])) return peta[i] = i; fo.push(fo[f].replace(/<b(\s[^>]*)?\/>/g, '')); xf.push(x.replace(/ fontId="\d+"/, ` fontId="${fo.length - 1}"`)); return peta[i] = xf.length - 1; };
      for (const [l, C] of [['JNAL1', ['F88', 'F89', 'H88', 'H89']], ['JNAL2', ['C91', 'C92', 'F91', 'F92']], ['HDR1', ['S85', 'S86', 'AQ85', 'AQ86']], ['HDR2', ['AE92', 'AE93']], ['R-HD', ['Z58', 'Z59']], ['GRAFIK', ['I62', 'I63', 'S62', 'S63']], ['DH-HARIAN', ['L78', 'L79']]]) if (F(l)) {
        let x = await baca(l); for (const c of C) x = x.replace(new RegExp(`(<c r="${c}"[^>]* s=")(\\d+)"`), (u, a, i) => a + tipis(+i) + '"'); tulis(l, x);
      }
      if (xf.length > nX) { st = st.replace(mF[0], () => `<fonts${mF[1].replace(/ count="\d+"/, ` count="${fo.length}"`)}>${fo.join('')}</fonts>`).replace(mX[0], () => `<cellXfs${mX[1].replace(/ count="\d+"/, ` count="${xf.length}"`)}>${xf.join('')}</cellXfs>`); zip.file('xl/styles.xml', st); }
    }
    // NIP guru: daftar kecil di Data kolom Y:Z, dipakai tanda tangan jurnal guru, jurnal kelas, dan kartu absen
    const pn = D.tugas.filter(g => g.nip && +g.kode > 0);
    if (F('Data') && pn.length) {
      const q = { Y2: 'NAMA GURU', Z2: 'NIP' }; pn.forEach((g, i) => { q['Y' + (i + 3)] = { f: 'DESIGN!$C$' + (+g.kode + 5) }; q['Z' + (i + 3)] = rapat(g.nip); }); await pasang('Data', q);
      for (const [l, c, n] of [['JNAL2', 'F92', 'F91'], ['HDR2', 'AE93', 'AE92']]) if (F(l)) await pasang(l, { [c]: { f: `"NIP. "&IFERROR(VLOOKUP(${n},Data!$Y$3:$Z$${pn.length + 2},2,FALSE),"...........................")` } });
    }
    // wali kelas di jurnal kelas (Data kolom V:X)
    if (F('Data') && F('JNAL1') && D.wali && D.wali.length) {
      const q = { V2: 'KELAS', W2: 'WALI KELAS', X2: 'NIP' }, T = `Data!$V$3:$X$${D.wali.length + 2}`; D.wali.forEach((w, i) => { q['V' + (i + 3)] = w.kelas; q['W' + (i + 3)] = w.nama; q['X' + (i + 3)] = rapat(w.nip) || '...........................'; });
      await pasang('Data', q); await pasang('JNAL1', { H88: { f: `IFERROR(VLOOKUP($J$7,${T},2,FALSE),"....................................")` }, H89: { f: `"NIP. "&IFERROR(VLOOKUP($J$7,${T},3,FALSE),"...........................")` } });
    }
    // tahun di sampul daftar hadir mengikuti semester
    const thn = (D.tahun || '').split('-')[D.semester === 2 ? 1 : 0];
    if (thn && F('Cover DH')) { const cx = await baca('Cover DH'), q = {}; for (const r of ['F35', 'F55']) { const t = nilai(cx, r); if (/20\d\d/.test(t) && !t.includes(thn)) q[r] = t.trim().length === 4 ? +thn : t.replace(/20\d\d/, thn); } await pasang('Cover DH', q); }
    // daftar hadir yang masih berhenti di guru ke-55: teruskan sampai guru ke-56
    if (D.tugas.some(g => +g.kode === 56)) {
      const hx = F('DH-HARIAN') ? await baca('DH-HARIAN') : '';
      if (+nilai(hx, 'B62') === 55 && !nilai(hx, 'B63')) {
        const q = { B63: 56, Q63: 56, W63: 56, N63: ' ', C63: { f: 'IFERROR(VLOOKUP($B63,REKAP,2,FALSE),"")' } };
        const cr = t => `INDEX(DESIGN!$${t}$6:$${t}$141,MATCH($B63,DESIGN!$B$6:$B$141,0))`;
        q.D63 = { f: `IFERROR(IF(${cr('D')}<>"",${cr('D')},IF(${cr('E')}<>"",${cr('E')},${cr('F')})),"")` };
        for (const k of 'EFGHIJKLM') q[k + 63] = { f: `IFERROR(VLOOKUP($B63,REKAP,$AB$11+${k}$7,FALSE),"")` };
        await pasang('DH-HARIAN', q);
      }
      const ix = F('Harian') ? await baca('Harian') : '', q = {};
      for (let r = 8; r <= 63; r++) for (const k of 'QS') if (+nilai(ix, 'B' + r) === r - 7 && !nilai(ix, k + r)) q[k + r] = r - 7;
      if (ix) await pasang('Harian', q);
    }
    // semua JP di Jadwal Manual 40 menit: betulkan jam 7-9 yang masih tertulis 35 menit
    const jam40 = { '12.50-13.25': '12.50 - 13.30', '13.25-14.00': '13.30 - 14.10', '14.00-14.35': '14.10 - 14.50' };
    for (let r = 9; r <= 66; r++) { const t = jam40[nilai(mx, 'B' + r).replace(/[\s\u00a0]/g, '').replace(/[–:]/g, x => x === ':' ? '.' : '-')]; if (t) p['B' + r] = t; }
    await pasang('Jadwal Manual', p);

    if (D.semester || D.tahun) await pasang('Data', { ...(D.semester ? { D8: D.semester } : {}), ...(D.tahun ? { D9: D.tahun } : {}) });
    for (const n in param || {}) if (F(n)) await pasang(n, param[n]);

    // buku kerja: hitung ulang saat dibuka, tampilkan hanya lembar yang dipilih
    let wb = w.replace(/<calcPr[^>]*\/>/, '').replace(/(<\/definedNames>|<\/sheets>(?![\s\S]*<\/definedNames>))/, '$1<calcPr calcId="191029" fullCalcOnLoad="1"/>');
    if (pilih && pilih.length) {
      const aktif = L.find(x => x.nama === pilih[0]).i;
      for (const x of L) { const t = x.tag.replace(/ state="[^"]*"/, ''); wb = wb.replace(x.tag, pilih.includes(x.nama) ? t : t.replace(' r:id=', ' state="hidden" r:id=')); }
      wb = wb.replace(/ activeTab="\d+"/, '').replace(/ firstSheet="\d+"/, '').replace('<workbookView ', `<workbookView firstSheet="${aktif}" activeTab="${aktif}" `);
      for (const x of L) { let s = await zip.file(x.file).async('string'); const ya = x.i === aktif; if (/ tabSelected="1"/.test(s) !== ya) { s = s.replace(/ tabSelected="1"/g, ''); if (ya) s = s.replace(/<sheetView /, '<sheetView tabSelected="1" '); zip.file(x.file, s); } }
    }
    // buang hasil hitungan lama supaya tidak ada angka basi; Excel menghitung ulang saat dibuka
    for (const x of L) { const s = await zip.file(x.file).async('string'); if (s.includes('<f')) zip.file(x.file, s.replace(/(<f(?: [^>]*)?\/>|<\/f>)<v>[^<]*<\/v>/g, '$1')); }
    // daftar urutan hitung lama dibuang; Excel membuatnya lagi
    if (zip.file('xl/calcChain.xml')) {
      zip.remove('xl/calcChain.xml');
      for (const [f, re] of [['[Content_Types].xml', /<Override [^>]*calcChain[^>]*\/>/], ['xl/_rels/workbook.xml.rels', /<Relationship [^>]*calcChain[^>]*\/>/]]) zip.file(f, (await zip.file(f).async('string')).replace(re, ''));
    }
    zip.file('xl/workbook.xml', wb);
    return kurang;
  }
  G.FormatJadwal = { isiFormat, cocok };
})(typeof window === 'undefined' ? module.exports : window);
