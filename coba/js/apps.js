/* Daftar aplikasi — disalin dari dashboard utama; daftar & urutan dibaca dari penyimpanan dashboard yang sama. */
(function(){
const USER = "teachdev-sylvya";
const B = `https://${USER}.github.io`;
const DEFAULT_APPS = [
  {icon:"🗓️", img:`${B}/Planner/apple-touch-icon.png`, name:"Planner Devy",     desc:"Planner terpadu wakasek, guru IPA, kuliah S2 & olahraga.", url:`${B}/Planner/`,              color:"lilac"},
  {icon:"🔬", img:`${B}/Planner/teacher-192.png`,   name:"Teacher Dev",      desc:"Absensi, nilai, agenda mengajar, modul ajar & kalender akademik.", url:`${B}/Planner/teacher.html`, color:"blue"},
  {icon:"🏫", img:`${B}/Planner/wakasek-192.png`,   name:"Sistem Kurikulum", desc:"Data siswa, nilai & leger, DUK guru, pembagian tugas, SK.", url:`${B}/Planner/wakasek.html`, color:"pink"},
  {icon:"📊", img:`${B}/Planner/rapor-192.png`,     name:"Pengolahan Nilai Rapor", desc:"Buku nilai guru, impor Excel, KKTP & olah nilai rapor.", url:`${B}/Planner/rapor.html`, color:"peach"},
  {icon:"📖", img:`${B}/Hapalan/icon-192.png`,      name:"Jejak Hijrah Dev", desc:"Hafalan Juz 30, dzikir, ibadah harian & catatan.",         url:`${B}/Hapalan/`,              color:"mint"},
  {icon:"💰", img:`${B}/BukuKas/icon-192.png`,      name:"Buku Kas Devy",    desc:"Pencatatan keuangan harian, aset & zakat mal.",           url:`${B}/BukuKas/`,              color:"peach"},
  {icon:"📝",                                          name:"Cuti Pegawai",     desc:"Pengajuan, pencatatan & rekap cuti pegawai.",             url:`${B}/CutiPegawai/`,          color:"lilac"},
  {icon:"📈",                                          name:"Analisis Nilai Rapor", desc:"Tren nilai rapor lintas tahun, US, kehadiran, uji statistik & Rapor Pendidikan.", url:"https://claude.ai/artifact/SwZNH7DkDDtnZbRCvcbVPj", color:"blue"},
  {icon:"📒",                                          name:"Buku Nilai Guru",  desc:"Nilai, agenda, jadwal, catatan kasus, wali kelas, leger & cetak rapor guru Limata.", url:`${B}/BukuNilai/`, color:"peach"},
  {icon:"🏅", img:`${B}/OSIS/icon-192.png`,         name:"OSIS LIMATA",      desc:"Pelanggaran atribut, keterlambatan, prestasi siswa & program kerja OSIS.", url:`${B}/OSIS/`, color:"blue"},
  {icon:"📚", img:`${B}/toefl/icon-192.png`,        name:"Devy's TOEFL Garden", desc:"Latihan TOEFL ITP: grammar, 50 paket soal, listening, reading, kosakata, simulasi & laporan progres.", url:"https://claude.ai/artifact/F5h3cQpKR5cLb8MypoDwBZ", color:"lilac"},
  {icon:"🎀", img:`${B}/study-partner/icon-192.png`, name:"Devy's Study Partner", desc:"Belajar materi presentasi kuliah S2 bersama dosen pendamping: diskusi, uji pemahaman bernilai & simulasi tanya jawab.", url:"https://claude.ai/artifact/QqCW71PyavYc7s8QgC5XaW", color:"lilac"},
  {icon:"🎓",                                          name:"Ruang Tesis",      desc:"Calon judul, kerangka bab, referensi APA 7, parafrase, bimbingan & target menulis.", url:`${B}/tesis/`, color:"mint"},
  {icon:"📋", img:`${B}/rapor-kelas/logo.png`,    name:"Rapor Kelas",      desc:"Unggah leger, isi & edit rapor, cetak rapor dan kartu remedial (F4).", url:`${B}/rapor-kelas/`, color:"lilac"},
  {icon:"🌿",                                          name:"Devy's Little Sanctuary", desc:"Ruang pribadi: planner harian, keuangan, wellness, ibadah & Little Forest.", url:"https://devys-little-sanctuary.netlify.app/", color:"mint"},
  {icon:"🏫", img:"https://sistemintegrasismpn5tgr-ctrl.github.io/LIMATA/assets/icon-192.png", name:"LIMATA", desc:"Sistem informasi manajemen terintegrasi SMPN 5 Tangerang: laporan wali kelas, OSIS, piket & data sekolah.", url:"https://sistemintegrasismpn5tgr-ctrl.github.io/LIMATA/", color:"blue"},
  {icon:"🎨", img:`${B}/resolusi/icon-192.png`,      name:"Resolusi 2027",    desc:"Rencana per bulan: tabungan umroh, tesis, khatam Qur'an, gym & senam, berat badan, agenda sekolah.", url:`${B}/resolusi/`, color:"pink"},
  {icon:"📑", img:`${B}/rak-jurnal/icon-192.png`,    name:"Rak Jurnal",       desc:"Simpan PDF jurnal & buku, cari rangkuman, tahun, tema, penulis, kutipan & sitasi Mendeley.", url:"https://claude.ai/artifact/Ea3VaC6P5Ft874Le9bXV2v", color:"lilac"},
  {icon:"🗓️", img:`${B}/jadwal-otomatis/icon-192.png`, name:"Penyusun Jadwal Otomatis", desc:"Susun jadwal 30 kelas tanpa bentrok, pembagian tugas guru, unduh Excel & PDF.", url:`${B}/jadwal-otomatis/`, color:"mint"}
];
const KEY = "dashboard-devy-apps-v1";

const KEY_DEL = "dashboard-devy-removed";
const PINDAH = {"https://claude.ai/artifact/Ssu47T4H8MMSCqFK8Qjvrt":`${B}/resolusi/`}; // aplikasi yang pindah alamat
function pindah(l){ const ada=new Set(l.map(a=>a.url)); return l.filter(a=>!(PINDAH[a.url]&&ada.has(PINDAH[a.url]))).map(a=>PINDAH[a.url]?{...a,url:PINDAH[a.url]}:a); }
function load(){
  let list = null, removed = [];
  try{ const s = localStorage.getItem(KEY); if(s) list = JSON.parse(s); }catch(e){}
  try{ removed = JSON.parse(localStorage.getItem(KEY_DEL) || "[]"); }catch(e){}
  if(!list) return DEFAULT_APPS.map(a=>({...a}));
  list = pindah(list); removed = removed.map(u=>PINDAH[u]||u);
  DEFAULT_APPS.forEach(d=>{
    const ex = list.find(a=>a.url===d.url);
    if(ex){ if(d.img && !ex.img) ex.img = d.img; if(ex.name==="TOEFL Ku") ex.name = d.name; }
    else if(!removed.includes(d.url)) list.push({...d});
  });
  return list;
}
window.DPA={load};})();
