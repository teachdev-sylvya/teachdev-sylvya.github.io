/* Agenda mengajar per guru dan per kelas dari jadwal. Tanggal diisi otomatis, hari tanpa KBM dilewati. Keluaran: PDF (jsPDF + autotable) dan Excel (ExcelJS), kertas F4. */
const AgendaKBM = (() => {
  const HR = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'], BL = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
  /* kalender akademik semester genap 2026/2027 + cuti bersama SKB 3 Menteri; bisa diubah di aplikasi */
  const BAWAAN = { mulai: '2027-01-06', selesai: '2027-05-31', kepsek: '', nip: '', jab: 'Kepala Sekolah', libur: [
    ['Cuti bersama Tahun Baru Imlek', '2027-02-05', '2027-02-05', ''], ['Libur awal Ramadhan', '2027-02-08', '2027-02-10', ''], ['Kokurikuler 2', '2027-02-11', '2027-02-24', ''], ['Pesantren Ramadhan', '2027-02-25', '2027-03-03', ''], ['Libur Nyepi dan Idul Fitri', '2027-03-04', '2027-03-17', ''], ['Cuti bersama dan Jumat Agung', '2027-03-25', '2027-03-26', ''], ['TKA kelas 9', '2027-03-29', '2027-04-01', '9'], ['Asesmen Sumatif Tengah Semester', '2027-04-05', '2027-04-09', ''], ['Kenaikan Isa Almasih', '2027-05-06', '2027-05-06', ''], ['Ujian Sekolah kelas 9', '2027-05-10', '2027-05-14', '9'], ['Idul Adha dan cuti bersama', '2027-05-17', '2027-05-19', ''], ['Hari Raya Waisak', '2027-05-20', '2027-05-20', '']
  ].map(([n, a, b, t]) => ({ n, a, b, t })) };
  const iso = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  const tgl = s => new Date(s + 'T12:00');
  const pjg = s => { const d = tgl(s); return d.getDate() + ' ' + BL[d.getMonth()] + ' ' + d.getFullYear(); };
  const rentang = l => l.a === l.b ? pjg(l.a) : l.a.slice(0, 7) === l.b.slice(0, 7) ? tgl(l.a).getDate() + ' - ' + pjg(l.b) : pjg(l.a).replace(/ \d+$/, '') + ' - ' + pjg(l.b);
  /* cfg: {mulai,selesai,libur}; ambil(tanggal, hari 0-4) -> sesi [{kelas,jam,mapel,guru,ket}]; satu = tingkat kalau agenda kelas; bulan = '' atau 'YYYY-MM' */
  function susun(cfg, ambil, satu, bulan) {
    const B = [], end = tgl(cfg.selesai); let guard = 0;
    for (let d = tgl(cfg.mulai); d <= end && guard++ < 400; d.setDate(d.getDate() + 1)) {
      const s = iso(d), w = d.getDay(); if (w < 1 || w > 5) continue; const ym = s.slice(0, 7); if (bulan && bulan !== ym) continue;
      let b = B[B.length - 1]; if (!b || b.ym !== ym) B.push(b = { ym, nama: BL[d.getMonth()] + ' ' + d.getFullYear(), hari: [], no: 0, kena: new Set });
      const L = (cfg.libur || []).filter(l => l.a <= s && l.b >= s), semua = L.find(l => !l.t || l.t === satu);
      if (semua) { if (!b.kena.has(semua)) { b.kena.add(semua); b.hari.push({ catatan: semua.n, kapan: rentang(semua) }); } continue; }
      const sesi = ambil(s, w - 1); if (!sesi.length) continue;
      b.hari.push({ tgl: s, hari: HR[w], label: HR[w] + ', ' + tgl(s).getDate() + ' ' + BL[d.getMonth()], sesi: sesi.map(x => { const l = L.find(l => l.t === x.kelas[0]); return { ...x, no: ++b.no, isi: l ? l.n : '', mati: !!l }; }) });
    }
    return B;
  }
  /* kosongan: hari, kelas, dan jam terisi, tanggalnya ditulis sendiri; minggu diulang sampai satu halaman terisi */
  function kosongan(ambil) {
    const M = [0, 1, 2, 3, 4].map(d => ambil(d)), n = M.reduce((a, x) => a + x.length, 0); if (!n) return [];
    const b = { ym: '', kosong: 1, nama: 'Kosongan', hari: [], no: 0 };
    for (let w = Math.max(1, Math.floor(27 / n)); w--;) M.forEach((L, d) => { if (L.length) b.hari.push({ hari: HR[d + 1], label: HR[d + 1] + ', ...............', sesi: L.map(x => ({ ...x, no: ++b.no, isi: '' })) }); });
    return [b];
  }
  const TT = '..............................', bulanB = b => b.kosong ? TT : b.nama.toUpperCase(), thB = b => b.kosong ? '20.....' : b.ym.slice(0, 4);
  const KOL = {
    guru: [['NO', 9, x => x.no], ['HARI, TANGGAL', 31], ['KELAS', 15, x => x.kelas], ['JAM KE', 14, x => x.jam], ['MATERI PELAJARAN', 62, x => x.isi], ['SISWA TIDAK HADIR', 34, () => ''], ['KETERANGAN', 24, x => x.ket]],
    kelas: [['HARI, TANGGAL', 30], ['JAM KE', 13, x => x.jam], ['MATA PELAJARAN', 29, x => x.mapel], ['NAMA GURU', 39, x => x.guru], ['MATERI PELAJARAN', 42, x => x.isi], ['TIDAK HADIR', 21, () => ''], ['PARAF GURU', 15, () => '']]
  };
  const ttd = (I) => ({ ki: ['Mengetahui,', I.jab || 'Kepala Sekolah', I.kepsek || '', rapat(I.nip)], ka: [(I.kota || 'Tangerang') + ', ............................ ', I.jenis === 'guru' ? 'Guru Mata Pelajaran' : 'Wali Kelas ' + I.kelas, I.ttd || '', rapat(I.ttdNip)] });
  const rapat = t => String(t || '').replace(/\s+/g, '');
  const baris = h => h.catatan ? 1 : h.sesi.length;

  function pdf(doc, I, B) {
    const KM = 15, LB = 189, W = 215, T = 330, K = KOL[I.jenis], ori = [247, 185, 143]; let awal = !doc;
    if (!doc) doc = new jspdf.jsPDF({ orientation: 'p', unit: 'mm', format: [W, T], compress: true });
    const pas = (t, mm, z, min) => { doc.setFont('helvetica', 'normal'); doc.setFontSize(z); const w = doc.getTextWidth(String(t)); return w <= mm ? z : Math.max(min, z * mm / w); };
    for (const b of B) {
      const n = b.hari.reduce((a, h) => a + baris(h), 0), kop = 12 + 14 + I.info.length * 5.2 + 3, sig = 42, kep = 10, bawah = 10;
      let t = 8.2; const muat = (T - kop - kep - sig - bawah) / n; if (b.kosong) t = Math.max(7, Math.min(11, muat)); else if (muat < t && muat >= 7) t = muat; // sebulan satu halaman kalau masih cukup lega untuk ditulis
      const hal = [[]]; let sisa = T - kop - kep - bawah;
      for (const h of b.hari) { const q = baris(h) * t; if (q > sisa + .01) { hal.push([]); sisa = T - 14 - kep - bawah; } hal[hal.length - 1].push(h); sisa -= q; }
      if (sisa < sig - .01) { const a = hal[hal.length - 1]; if (a.length > 1) hal.push([a.pop()]); else hal.push([]); }
      hal.forEach((H, i) => {
        if (awal) awal = false; else doc.addPage([W, T], 'p');
        let y = 14;
        if (!i) {
          doc.setTextColor(0).setFont('helvetica', 'bold').setFontSize(13); doc.text(I.judul[0], W / 2, 16, { align: 'center' }); doc.text(I.judul[1], W / 2, 22, { align: 'center' });
          doc.setFontSize(10.5); I.info.concat([]).forEach(([a, v], j) => { const yy = 30 + j * 5.2; if (a === 'BULAN') v = bulanB(b); doc.setFont('helvetica', 'bold').setFontSize(10.5).text(a, KM, yy); doc.setFont('helvetica', 'normal').text(':', KM + 42, yy); doc.setFontSize(pas(v, LB - 46, 10.5, 7)); doc.text(String(v), KM + 45, yy); });
          y = kop;
        }
        const body = [];
        for (const h of H) {
          if (h.catatan) { body.push([{ content: h.kapan + ': ' + h.catatan, colSpan: K.length, styles: { fillColor: [235, 238, 240], fontStyle: 'italic', halign: 'center' } }]); continue; }
          h.sesi.forEach((x, j) => { const r = []; K.forEach(([nm, w, f]) => { if (!f) { if (!j) r.push({ content: h.label, rowSpan: h.sesi.length, styles: { valign: 'middle', fontSize: pas(h.label, w - 2, 9.5, 7) } }); } else { const v = String(f(x) ?? ''); r.push({ content: v, styles: { fontSize: pas(v, w - 2, 9.5, 6), halign: /NAMA|MATA|MATERI/.test(nm) ? 'left' : 'center', ...(x.mati ? { fillColor: [235, 238, 240], fontStyle: nm.startsWith('MATERI') ? 'italic' : 'normal' } : {}) } }); } }); body.push(r); });
        }
        if (body.length) doc.autoTable({ startY: y, margin: { left: KM, right: W - KM - LB, top: 10, bottom: 4 }, tableWidth: LB, theme: 'grid', pageBreak: 'avoid', rowPageBreak: 'avoid', head: [K.map(k => k[0])], body, styles: { font: 'helvetica', fontSize: 9.5, textColor: 0, lineColor: [60, 60, 60], lineWidth: .2, cellPadding: { top: 0, bottom: 0, left: 1, right: 1 }, minCellHeight: t, halign: 'center', valign: 'middle', overflow: 'linebreak' }, headStyles: { fillColor: ori, textColor: 0, fontStyle: 'bold', fontSize: 8.5, minCellHeight: kep }, columnStyles: Object.fromEntries(K.map((k, j) => [j, { cellWidth: k[1] }])) });
        if (i === hal.length - 1) {
          const s = ttd(I), y0 = (body.length ? doc.lastAutoTable.finalY : y) + 8; doc.setTextColor(0).setFont('helvetica', 'normal').setFontSize(10.5);
          [[s.ki, KM + 42], [s.ka, KM + LB - 42]].forEach(([q, x], e) => { doc.text(e ? q[0] + thB(b) : q[0], x, y0, { align: 'center' }); doc.text(q[1], x, y0 + 5, { align: 'center' }); const nm = q[2] || '.................................................'; doc.setFontSize(pas(nm, 82, 10.5, 7)); doc.text(nm, x, y0 + 25, { align: 'center' }); doc.setFontSize(10.5); doc.text('NIP. ' + (q[3] || '............................................'), x, y0 + 30, { align: 'center' }); });
        }
      });
    }
    return doc;
  }

  async function xlsx(I, B) {
    const wb = new ExcelJS.Workbook(), K = KOL[I.jenis], n = K.length, g = { style: 'thin', color: { argb: 'FF555555' } }, bd = { top: g, left: g, bottom: g, right: g }, F = (o = {}) => ({ name: 'Calibri', size: 11, ...o }), isi = a => ({ type: 'pattern', pattern: 'solid', fgColor: { argb: a } });
    for (const b of B) {
      const s = wb.addWorksheet(b.nama, { pageSetup: { paperSize: 14, orientation: 'portrait', fitToPage: true, fitToWidth: 1, fitToHeight: 0, horizontalCentered: true, margins: { left: .5, right: .3, top: .4, bottom: .4, header: .2, footer: .2 } } });
      K.forEach((k, i) => s.getColumn(i + 1).width = k[1] * .52 + 1);
      I.judul.forEach((t, i) => { s.mergeCells(i + 1, 1, i + 1, n); const c = s.getCell(i + 1, 1); c.value = t; c.font = F({ bold: true, size: 14 }); c.alignment = { horizontal: 'center' }; });
      let r = 4; for (const [a, v] of I.info) { s.mergeCells(r, 1, r, 2); s.getCell(r, 1).value = a; s.getCell(r, 1).font = F({ bold: true }); s.mergeCells(r, 3, r, n); s.getCell(r, 3).value = ': ' + (a === 'BULAN' ? bulanB(b) : v); s.getCell(r, 3).font = F(); s.getCell(r, 3).alignment = { shrinkToFit: true }; r++; }
      r++; const kp = r; K.forEach((k, i) => { const c = s.getCell(r, i + 1); c.value = k[0]; c.font = F({ bold: true, size: 10 }); c.fill = isi('FFF7B98F'); c.border = bd; c.alignment = { horizontal: 'center', vertical: 'middle', wrapText: true }; }); s.getRow(r).height = 30; s.pageSetup.printTitlesRow = kp + ':' + kp; s.views = [{ state: 'frozen', ySplit: kp }]; r++;
      for (const h of b.hari) {
        if (h.catatan) { for (let i = 1; i <= n; i++) { s.getCell(r, i).border = bd; s.getCell(r, i).fill = isi('FFEBEEF0'); } s.mergeCells(r, 1, r, n); const c = s.getCell(r, 1); c.value = h.kapan + ': ' + h.catatan; c.font = F({ italic: true }); c.alignment = { horizontal: 'center', vertical: 'middle' }; s.getRow(r++).height = 22; continue; }
        const r0 = r; let kt = 0;
        h.sesi.forEach((x, j) => { K.forEach(([nm, w, f], i) => { const c = s.getCell(r, i + 1); c.border = bd; c.font = F(); const mt = nm.startsWith('MATERI') || /HADIR/.test(nm) || nm.startsWith('KET'); c.alignment = { horizontal: /NAMA|MATA|MATERI/.test(nm) ? 'left' : 'center', vertical: 'middle', ...(mt ? { wrapText: true } : { shrinkToFit: true }) }; if (!f) { kt = i + 1; if (!j) c.value = h.label; } else c.value = f(x) || null; if (x.mati && f) c.fill = isi('FFEBEEF0'); }); s.getRow(r++).height = 24; });
        if (r - r0 > 1) s.mergeCells(r0, kt, r - 1, kt); s.getCell(r0, kt).alignment = { horizontal: 'center', vertical: 'middle', wrapText: true };
      }
      r += 1; const q = ttd(I), ka = I.jenis === 'guru' ? 5 : 5; [[q.ki, 1, 4], [q.ka, ka, n]].forEach(([t, a, z], e) => [[0, e ? t[0] + thB(b) : t[0]], [1, t[1]], [5, t[2] || '.................................................'], [6, 'NIP. ' + (t[3] || '........................................')]].forEach(([o, v]) => { s.mergeCells(r + o, a, r + o, z); const c = s.getCell(r + o, a); c.value = v; c.font = F(); c.alignment = { horizontal: 'center', shrinkToFit: true }; }));
    }
    return new Uint8Array(await wb.xlsx.writeBuffer());
  }
  return { BAWAAN, BL, susun, kosongan, pdf, xlsx, rentang, pjg };
})();
if (typeof module !== 'undefined') module.exports = AgendaKBM;
