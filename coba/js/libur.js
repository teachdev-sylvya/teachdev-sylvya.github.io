/* Hari libur & peringatan — disalin dari dashboard utama (index.html). Libur manual dibaca dari penyimpanan dashboard yang sama. */
(function(){const pad = n => String(n).padStart(2,"0");
const LIBUR_RESMI = {
  2026:{
    "01-01":"Tahun Baru 2026 Masehi","01-16":"Isra Mikraj Nabi Muhammad SAW","02-17":"Tahun Baru Imlek 2577 Kongzili",
    "03-19":"Hari Suci Nyepi (Tahun Baru Saka 1948)","03-21":"Idulfitri 1447 H","03-22":"Idulfitri 1447 H",
    "04-03":"Wafat Yesus Kristus","04-05":"Kebangkitan Yesus Kristus (Paskah)","05-01":"Hari Buruh Internasional",
    "05-14":"Kenaikan Yesus Kristus","05-27":"Iduladha 1447 H","05-31":"Hari Raya Waisak 2570 BE","06-01":"Hari Lahir Pancasila",
    "06-16":"Tahun Baru Islam 1448 H","08-17":"Proklamasi Kemerdekaan RI","08-25":"Maulid Nabi Muhammad SAW","12-25":"Kelahiran Yesus Kristus (Natal)"
  },
  2027:{
    "01-01":"Tahun Baru 2027 Masehi","01-05":"Isra Mikraj Nabi Muhammad SAW","02-06":"Tahun Baru Imlek 2578 Kongzili",
    "03-08":"Hari Suci Nyepi (Tahun Baru Saka 1949)","03-10":"Idulfitri 1448 H","03-11":"Idulfitri 1448 H",
    "03-26":"Wafat Yesus Kristus","03-28":"Kebangkitan Yesus Kristus (Paskah)","05-01":"Hari Buruh Internasional",
    "05-06":"Kenaikan Yesus Kristus","05-17":"Iduladha 1448 H","05-20":"Hari Raya Waisak 2571 BE","06-01":"Hari Lahir Pancasila",
    "06-06":"Tahun Baru Islam 1449 H","08-15":"Maulid Nabi Muhammad SAW","08-17":"Proklamasi Kemerdekaan RI",
    "12-25":"Kelahiran Yesus Kristus (Natal)","12-26":"Isra Mikraj Nabi Muhammad SAW"
  }
};
const CUTI_RESMI = {
  2026:{"02-16":"Cuti bersama Imlek","03-18":"Cuti bersama Nyepi","03-20":"Cuti bersama Idulfitri","03-23":"Cuti bersama Idulfitri",
        "03-24":"Cuti bersama Idulfitri","05-15":"Cuti bersama Kenaikan Yesus Kristus","05-28":"Cuti bersama Iduladha","12-24":"Cuti bersama Natal"},
  2027:{"02-05":"Cuti bersama Imlek","03-09":"Cuti bersama Idulfitri","03-12":"Cuti bersama Idulfitri","03-15":"Cuti bersama Idulfitri",
        "03-25":"Cuti bersama Wafat Yesus Kristus","05-18":"Cuti bersama Iduladha","05-19":"Cuti bersama Waisak","12-24":"Cuti bersama Natal"}
};
// Hari peringatan nasional (bukan hari libur)
const PERINGATAN = {
  "01-03":"Hari Amal Bakti Kemenag","01-25":"Hari Gizi Nasional","02-09":"Hari Pers Nasional","02-21":"Hari Peduli Sampah Nasional",
  "02-28":"HUT Kota Tangerang","03-09":"Hari Musik Nasional","03-22":"Hari Air Sedunia","04-21":"Hari Kartini","04-22":"Hari Bumi",
  "05-02":"Hari Pendidikan Nasional","05-17":"Hari Buku Nasional","05-20":"Hari Kebangkitan Nasional","06-05":"Hari Lingkungan Hidup Sedunia",
  "06-29":"Hari Keluarga Nasional","07-23":"Hari Anak Nasional","08-14":"Hari Pramuka","09-08":"Hari Aksara Internasional",
  "09-09":"Hari Olahraga Nasional","10-01":"Hari Kesaktian Pancasila","10-02":"Hari Batik Nasional","10-04":"HUT Provinsi Banten",
  "10-05":"HUT TNI","10-22":"Hari Santri Nasional","10-28":"Hari Sumpah Pemuda","11-10":"Hari Pahlawan","11-12":"Hari Kesehatan Nasional",
  "11-25":"Hari Guru Nasional","12-01":"Hari AIDS Sedunia","12-03":"Hari Disabilitas Internasional","12-09":"Hari Antikorupsi Sedunia",
  "12-19":"Hari Bela Negara","12-22":"Hari Ibu"
};
function paskah(y){ const a=y%19,b=Math.floor(y/100),c=y%100,d=Math.floor(b/4),e=b%4,f=Math.floor((b+8)/25),g=Math.floor((b-f+1)/3),h=(19*a+b-d-g+15)%30,i=Math.floor(c/4),k=c%4,l=(32+2*e+2*i-h-k)%7,m=Math.floor((a+11*h+22*l)/451),mo=Math.floor((h+l-7*m+114)/31),da=((h+l-7*m+114)%31)+1; return new Date(y,mo-1,da); }
const _hijriFmt = (()=>{ try{ return new Intl.DateTimeFormat("en-u-ca-islamic-umalqura",{day:"numeric",month:"numeric",year:"numeric"}); }catch(e){ return null; } })();
function hijri(d){ if(!_hijriFmt) return null; const p={}; _hijriFmt.formatToParts(d).forEach(x=>p[x.type]=x.value); return {d:+p.day, m:+p.month, y:parseInt(p.year)}; }
const _hariCache = {};
function hariKhusus(y){
  if(_hariCache[y]) return _hariCache[y];
  const H = {}; // key "MM-DD" -> {jenis:'libur'|'cuti'|'peringatan', nama:[...]}
  const tambah=(k,jenis,nama)=>{ const o = H[k] || (H[k]={jenis, nama:[]}); const rank={libur:3,cuti:2,peringatan:1}; if(rank[jenis]>rank[o.jenis]) o.jenis=jenis; if(!o.nama.includes(nama)) o.nama.push(nama); };
  const md = d=>`${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
  const resmi = !!LIBUR_RESMI[y];
  if(resmi){
    Object.entries(LIBUR_RESMI[y]).forEach(([k,n])=>tambah(k,"libur",n));
    Object.entries(CUTI_RESMI[y]||{}).forEach(([k,n])=>tambah(k,"cuti",n));
  } else {
    // tahun lain: perkiraan (belum ada SKB)
    [["01-01",`Tahun Baru ${y} Masehi`],["05-01","Hari Buruh Internasional"],["06-01","Hari Lahir Pancasila"],["08-17","Proklamasi Kemerdekaan RI"],["12-25","Kelahiran Yesus Kristus (Natal)"]].forEach(([k,n])=>tambah(k,"libur",n));
    const P = paskah(y), geser=(n)=>{ const d=new Date(P); d.setDate(d.getDate()+n); return d; };
    tambah(md(geser(-2)),"libur","Wafat Yesus Kristus"); tambah(md(P),"libur","Paskah"); tambah(md(geser(39)),"libur","Kenaikan Yesus Kristus");
  }
  // Hari besar keagamaan bukan libur & (untuk tahun tanpa SKB) libur Islam perkiraan
  const P = paskah(y), geser=(n)=>{ const d=new Date(P); d.setDate(d.getDate()+n); return d; };
  tambah(md(geser(-46)),"peringatan","Rabu Abu"); tambah(md(geser(-3)),"peringatan","Kamis Putih"); tambah(md(geser(49)),"peringatan","Hari Raya Pentakosta");
  for(let d=new Date(y,0,1); d.getFullYear()===y; d.setDate(d.getDate()+1)){
    const h = hijri(d); if(!h) break; const k = md(d);
    if(h.m===9 && h.d===1) tambah(k,"peringatan",`Awal Ramadan ${h.y} H (perkiraan)`);
    if(h.m===12 && h.d===9) tambah(k,"peringatan",`Hari Arafah ${h.y} H (perkiraan)`);
    if(h.m===1 && h.d===10) tambah(k,"peringatan",`Hari Asyura ${h.y} H (perkiraan)`);
    if(h.m===8 && h.d===15) tambah(k,"peringatan",`Nisfu Syakban ${h.y} H (perkiraan)`);
    if(h.m===9 && h.d===17) tambah(k,"peringatan",`Nuzulul Qur'an ${h.y} H (perkiraan)`);
    if(h.m===12 && h.d===8) tambah(k,"peringatan",`Hari Tarwiyah ${h.y} H (perkiraan)`);
    if(!resmi){
      if(h.m===7 && h.d===27) tambah(k,"libur",`Isra Mikraj ${h.y} H (perkiraan)`);
      if(h.m===10 && (h.d===1||h.d===2)) tambah(k,"libur",`Idulfitri ${h.y} H (perkiraan)`);
      if(h.m===12 && h.d===10) tambah(k,"libur",`Iduladha ${h.y} H (perkiraan)`);
      if(h.m===1 && h.d===1) tambah(k,"libur",`Tahun Baru Islam ${h.y} H (perkiraan)`);
      if(h.m===3 && h.d===12) tambah(k,"libur",`Maulid Nabi Muhammad SAW (perkiraan)`);
    }
  }
  Object.entries(PERINGATAN).forEach(([k,n])=>tambah(k,"peringatan",n));
  return _hariCache[y] = H;
}
/* ===== Libur & acara manual (libur sekolah, libur penuh, hari penting) ===== */
const LKEY = "dashboard-devy-libur-v1";
const JENIS_MANUAL = {
  sekolah:{label:"Libur sekolah (tidak mengajar, tetap kerja)", pendek:"Libur sekolah", ikon:"📚"},
  libur:  {label:"Libur penuh (tidak kerja)", pendek:"Libur", ikon:"🔴"},
  penting:{label:"Hari penting / acara", pendek:"Hari penting", ikon:"🟢"}
};
let liburManual = null;
try{ liburManual = JSON.parse(localStorage.getItem(LKEY) || "null"); }catch(e){}
if(!Array.isArray(liburManual)) liburManual = [{id:"lm-sem1-2627", nama:"Libur semester ganjil", mulai:"2026-12-19", sampai:"2027-01-03", jenis:"sekolah"}];
function saveLibur(){ try{ localStorage.setItem(LKEY, JSON.stringify(liburManual)); }catch(e){} if(window.syncTouch) syncTouch(); }
const manualPada = key => liburManual.filter(l => l.mulai <= key && (l.sampai || l.mulai) >= key);

function infoHari(key){
  const [y,m,d] = key.split("-").map(Number), dow = new Date(y,m-1,d).getDay();
  const h = hariKhusus(y)[`${pad(m)}-${pad(d)}`];
  const akhirPekan = dow===0 || dow===6;
  let jenis = h ? h.jenis : null;
  const man = manualPada(key);
  const manLibur = man.some(l=>l.jenis==="libur"), manPenting = man.some(l=>l.jenis==="penting");
  const sekolah = man.some(l=>l.jenis==="sekolah");
  const merah = akhirPekan || jenis==="libur" || jenis==="cuti" || manLibur;
  const hijau = !merah && (jenis==="peringatan" || manPenting);
  const nama = [...(h ? h.nama : []), ...man.map(l=>`${JENIS_MANUAL[l.jenis].ikon} ${l.nama}`)];
  return {merah, hijau, sekolah, kuning: sekolah && !merah && !hijau, akhirPekan, jenis, nama, manual:man};
}
window.DPL={infoHari,hijri,hariKhusus,liburManual:()=>liburManual};})();
