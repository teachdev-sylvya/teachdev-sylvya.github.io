/* Resolusi 2027: dimuat store.js setelah kunci dibuka */
{
const $=s=>document.querySelector(s),esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const BL=['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'];
const HR=['Senin','Selasa','Rabu','Kamis','Jumat','Sabtu','Ahad'];
const CAT={umroh:'Umroh',tesis:'Tesis',ibadah:'Ibadah',sehat:'Sehat',kerja:'Sekolah'};
const VIEW=[['beranda','Beranda','#f0a48e'],['bulanan','Bulanan','var(--kerja)'],['umroh','Umroh','var(--umroh)'],['tesis','Tesis','var(--tesis)'],['quran',"Qur'an",'var(--ibadah)'],['sehat','Sehat','var(--sehat)']];
const WARNA=['#f4b8a6','#f0c79a','#f1d694','#d5d692','#bdcd93','#a9c7a2','#b3cbd2','#b9bfe3','#c6b7e4','#dab6d8','#efb0b0','#dcc3a0'];
/* tema, kesibukan, libur, tugas [kategori, isi] */
const PLAN=[
{t:'Pondasi dulu',s:'EAS 8–9 Januari dan pergantian pengurus Kosmeta.',l:'1 Tahun Baru · 5 Isra Mikraj',k:[
['umroh','Buka rekening atau pos khusus umroh, terpisah dari uang harian'],['umroh','Pasang transfer otomatis di hari gajian'],
['tesis','Tuntaskan EAS 8–9 Januari'],['tesis','Setelah EAS: tulis 3 calon judul tesis dari masalah nyata di sekolah'],
['ibadah','Pemanasan tilawah: naik bertahap sampai setengah juz per hari'],['ibadah','Lunasi utang puasa Ramadhan lalu kalau masih ada'],
['sehat','Timbang berat awal dan catat di menu Sehat'],['sehat','Konsultasi dokter: target berat dan persiapan puasa'],['sehat','Sepakati jadwal PT 2x dan senam 2x per minggu'],
['kerja','Rampungkan jadwal dan pembagian tugas semester genap']]},
{t:'Bulan Al-Qur’an',s:'Ramadhan mulai 8 Februari dan kuliah masih libur.',l:'5 cuti bersama · 6 Imlek',k:[
['ibadah','Mulai khatam 8 Februari, ikuti hitungan di menu Qur’an'],['ibadah','Siapkan sedekah dan zakat fitrah'],
['tesis','Pilih 1 judul, konsultasi ringan ke calon pembimbing atau prodi'],['tesis','Baca 2 jurnal per minggu, langsung masukkan ke bank referensi'],
['umroh','Kunci anggaran buka bersama dan belanja Lebaran sejak awal'],
['sehat','Pindah latihan ke sore jelang buka atau setelah tarawih, intensitas ringan'],
['kerja','Atur jadwal kegiatan sekolah selama Ramadhan']]},
{t:'Khatam, lalu mulai lagi',s:'Idul Fitri 10–11 Maret dan kuliah semester III mulai. Ada libur panjang 25–28 Maret, jadi rampungkan persiapan sebelum itu.',l:'8 Nyepi · 9 cuti bersama · 10–11 Idul Fitri · 12 & 15 cuti bersama · 25 cuti bersama · 26 Wafat Yesus Kristus · 28 Paskah',k:[
['ibadah','Khatam 30 juz sebelum Lebaran'],['ibadah','Puasa Syawal 6 hari, sesuaikan kondisi badan'],
['tesis','Daftar semester III dan ajukan judul serta pembimbing'],['tesis','Tulis latar belakang dan rumusan masalah'],
['umroh','Sisihkan THR sebelum dipakai belanja'],['umroh','Siapkan UKT dari pos terpisah, jangan dari tabungan umroh'],
['sehat','Kembali ke ritme 2x gym dan 2x senam setelah Lebaran']]},
{t:'Kebut Bab 1',s:'Tulis Bab 1 di sela asesmen sekolah, terutama setelah ASTS genap selesai.',l:'Tidak ada libur nasional',k:[
['tesis','Bab 1 selesai dan disetujui pembimbing'],['tesis','Kerangka Bab 2 dan minimal 25 referensi terkumpul'],
['umroh','Bandingkan 3 travel berizin PPIU: harga Ramadhan, hotel, jadwal'],
['ibadah','Jaga tilawah harian 1 juz atau semampunya, plus tahsin Ahad'],
['sehat','Evaluasi 3 bulan bareng PT: berat, lingkar perut, tenaga']]},
{t:'Siap seminar proposal',s:'Kejar Bab 2–3 sebelum Ujian Sekolah atau saat libur Idul Adha.',l:'1 Hari Buruh · 6 Kenaikan Yesus Kristus · 17 Idul Adha · 18–19 cuti bersama · 20 Waisak',k:[
['tesis','Bab 2 dan Bab 3 selesai'],['tesis','Daftar seminar proposal'],
['ibadah','Puasa Arafah dan qurban'],['umroh','Pisahkan dana qurban dari tabungan umroh'],
['sehat','Tetap latihan di minggu ujian, boleh versi singkat di rumah']]},
{t:'Seminar proposal',s:'Usahakan seminar proposal setelah pembagian rapor, saat sekolah mulai libur.',l:'1 Hari Lahir Pancasila · 6 Tahun Baru Islam',k:[
['tesis','Seminar proposal'],['tesis','Revisi proposal dan urus izin penelitian'],
['umroh','Kalau gaji ke-13 cair, masukkan sebagian ke tabungan'],['umroh','Cek tengah tahun: bandingkan tabungan dengan rencana'],
['sehat','Cek tengah tahun: bandingkan berat dengan rencana'],
['ibadah','Muharram: evaluasi hafalan dan tilawah']]},
{t:'Instrumen dan data',s:'Libur sekolah adalah waktu terbaik untuk instrumen tesis. Setelah itu tahun ajaran baru: MPLS, jadwal, pembagian tugas.',l:'Tidak ada libur nasional',k:[
['tesis','Instrumen divalidasi ahli dan pembimbing'],['tesis','Mulai ambil data setelah sekolah masuk'],
['umroh','Booking dan bayar DP umroh Ramadhan 2028'],['umroh','Cek paspor: masih berlaku minimal 6 bulan dari tanggal berangkat'],
['sehat','Susun ulang hari gym dan senam mengikuti jadwal baru'],
['ibadah','Pilih target hafalan semester dua'],
['kerja','SK pembagian tugas dan jadwal tahun ajaran baru']]},
{t:'Data terkumpul',s:'Awal semester ganjil dan kegiatan kemerdekaan.',l:'15 Maulid Nabi · 17 Kemerdekaan RI',k:[
['tesis','Pengumpulan data selesai'],['tesis','Rapikan transkrip, tabulasi, dan dokumentasi'],
['umroh','Cek sisa tabungan, bagi ulang bila ada bulan yang bolong'],
['ibadah','Tilawah dan murajaah tetap jalan di sela olah data'],
['sehat','Kontrol dokter dan evaluasi program berat badan'],
['kerja','Supervisi dan administrasi kurikulum awal semester']]},
{t:'Olah data, Bab 4',s:'Semester IV mulai dan pembayaran UKT.',l:'Tidak ada libur nasional',k:[
['tesis','Daftar semester IV'],['tesis','Analisis data selesai dan draf Bab 4 masuk ke pembimbing'],
['umroh','UKT dari pos terpisah, setoran umroh bulan ini memang lebih ringan'],
['ibadah','Jaga tilawah harian'],['sehat','Tidur cukup selama masa menulis, latihan tetap 4x'],
['kerja','ASTS ganjil (cek kalender sekolah)']]},
{t:'Draf lengkap',s:'Fokus menulis. Tahan dulu proyek aplikasi baru.',l:'Tidak ada libur nasional',k:[
['tesis','Bab 5, abstrak, dan daftar pustaka selesai'],['tesis','Draf penuh Bab 1–5 masuk ke pembimbing'],
['tesis','Cek syarat sidang: kemiripan naskah, artikel, TOEFL, administrasi'],
['umroh','Lengkapi dokumen umroh'],
['ibadah','Mulai pelajari manasik umroh'],['sehat','Berat mendekati target akhir tahun'],
['kerja','Delegasikan sebagian tugas panitia']]},
{t:'Persetujuan sidang',s:'Mulai persiapan asesmen akhir semester ganjil.',l:'Tidak ada libur nasional',k:[
['tesis','Revisi final dan persetujuan pembimbing'],['tesis','Daftar sidang tesis'],
['umroh','Cek tabungan dan tanyakan batas pelunasan ke travel'],
['ibadah','Lancarkan doa dan tata cara umroh'],['sehat','Latihan jalan kaki lebih jauh untuk persiapan thawaf dan sa’i'],
['kerja','Siapkan asesmen akhir semester lebih awal']]},
{t:'Sidang dan syukur',s:'Usahakan sidang di awal bulan.',l:'24 cuti bersama · 25 Natal · 26 Isra Mikraj 1449 H',k:[
['tesis','Sidang tesis'],['tesis','Revisi pascasidang dan daftar wisuda periode terdekat'],
['umroh','Siapkan pelunasan umroh, cek syarat vaksin dan visa dari travel'],
['ibadah','Pemanasan tilawah: Ramadhan 2028 diperkirakan mulai 28 Januari'],
['sehat','Timbang akhir tahun dan rayakan hasilnya'],
['kerja','Rapor semester ganjil'],]}];
const DEF={
 setelan:()=>({target:0,awal:0,sampai:12,turun:0,berat:null,jeda:6}),
 nabung:()=>({t:Array(13).fill(0)}),
 tabungan:()=>({items:[]}),timbang:()=>({items:[]}),latihan:()=>({d:{}}),quran:()=>({j:[]}),
 pola:()=>({g:[0,2],s:[3,6],t:[1,4,6]})};
PLAN.forEach((p,i)=>DEF['bulan'+(i+1)]=()=>({k:p.k.map(([c,t],n)=>({id:'d'+i+'-'+n,c,t,x:false})),c:''}));
/* agenda sekolah: persiapan per bulan dan tanggal penting */
const SEK=[
['Bentuk panitia TKA dan cocokkan data murid kelas IX di Dapodik','Daftarkan peserta TKA mulai 6 Januari','Cek lab komputer, jaringan, dan listrik cadangan untuk TKA','Susun jadwal pendalaman Matematika dan Bahasa Indonesia kelas IX'],
['Simulasi TKA 1–4 Februari, catat semua kendala','Tuntaskan pendaftaran TKA paling lambat 4 Februari (tanggal 5–7 libur)','Gladi bersih TKA 15–18 Februari, atur supaya tidak bentrok Kokurikuler 2','Bagikan kisi-kisi dan tugas penyusunan soal ASTS genap'],
['Soal ASTS genap terkumpul dan ditelaah sebelum 24 Maret','Kartu peserta, proktor, dan pengawas TKA siap 24 Maret','Laksanakan TKA 29 Maret – 1 April','Bagikan kisi-kisi dan tugas penyusunan soal US'],
['Laksanakan ASTS genap 5–9 April','Nilai ASTS genap terkumpul 16 April','Data murid untuk TKA susulan 19–22 April','SK panitia US terbit, soal US ditelaah sampai 23 April','Materi kelas IX tuntas dan nilai rapor semester 1–5 lengkap'],
['Kartu, jadwal, dan pengawas US siap 5 Mei','Laksanakan US 10–15 Mei','Cek hasil TKA mulai 14 Mei','Koreksi US dan olah nilai kelas IX sampai 28 Mei','Soal ASAT kelas VII–VIII terkumpul dan ditelaah 25 Mei'],
['Laksanakan ASAT 2–9 Juni','Rapat dan pengumuman kelulusan 7 Juni','Nilai rapor terkumpul 14 Juni, leger dicek 16 Juni','Bagi rapor 18 Juni','Siapkan draf pembagian tugas tahun ajaran baru sebelum libur'],
[],[],[],[],[],[]];
const DROP=new Set(['Siapkan ASTS genap (cek kalender sekolah)', 'Persiapan akhir kelas IX', 'Kawal ujian akhir dan nilai rapor kelas IX', 'Olah nilai rapor semester genap']);
const AG=[['Masuk semester genap','2027-01-06','',1],['Pendaftaran TKA','2027-01-06','2027-02-07',2],['Simulasi TKA','2027-02-01','2027-02-04',2],['Kokurikuler 2','2027-02-11','2027-02-24',1],['Gladi bersih TKA','2027-02-15','2027-02-18',2],['Pesantren Ramadhan','2027-02-25','2027-03-03',1],['Libur Idul Fitri','2027-03-04','2027-03-17',1],['TKA kelas IX','2027-03-29','2027-04-01',2],['ASTS genap','2027-04-05','2027-04-09',1],['TKA susulan','2027-04-19','2027-04-22',2],['Ujian Sekolah (US) kelas IX','2027-05-10','2027-05-15',1],['Pengumuman hasil TKA','2027-05-14','',2],['ASAT','2027-06-02','2027-06-09',1],['Pengumuman kelulusan','2027-06-07','',1],['Pembagian rapor','2027-06-18','',1],['Libur akhir tahun pelajaran','2027-06-19','2027-07-10',1],['Masuk tahun ajaran baru','2027-07-12','',0],['ASTS ganjil','2027-09-13','2027-09-18',0],['ASAS','2027-12-06','2027-12-11',0],['Pembagian rapor ganjil','2027-12-17','',0]];
const SRC=['Perkiraan','Kalender SMPN 5','Jadwal Kemendikdasmen'];
DEF.agenda=()=>({items:AG.map(([n,a,b,s],i)=>({id:'a'+i,n,a,b,s}))});
const sekT=i=>SEK[i].map((t,n)=>({id:'s'+i+'-'+n,c:'kerja',t,x:false}));
PLAN.forEach((p,i)=>{const k='bulan'+(i+1),old=DEF[k];DEF[k]=()=>{const b=old();b.k.push(...sekT(i));b.v=2;return b}});
/* catatan lama dilengkapi persiapan sekolah tanpa mengubah isian */
const lengkap=(k,b)=>{if(!k.startsWith('bulan')||b.v)return b;const i=+k.slice(5)-1;return{...b,v:2,k:[...b.k.filter(t=>t.x||!DROP.has(t.t)),...sekT(i).filter(t=>!b.k.some(x=>x.id===t.id))]}};
const TURUN=[1,.5,.5,1,1,1,1,1,1,1,.5,.5];

/* data */
let D={},ready=false,mode='',coll=null,undo=[],dirty=new Set,busy=false,fail=false;
const LS='resolusi2027';

const get=k=>D[k]?lengkap(k,D[k]):DEF[k]();
const cache=()=>{};
const stat=()=>$('#stat').textContent=!ready?(mode||'Memuat catatan…'):fail?'Belum tersimpan, mencoba lagi…':dirty.size?'Menyimpan…':mode==='lokal'?'Tersimpan di perangkat ini saja':'Tersimpan otomatis';
async function pump(){
 if(busy||!coll)return;busy=true;
 while(dirty.size){const k=[...dirty][0],v=D[k],j=JSON.stringify(v);
  try{v===undefined?await coll.doc(k).delete():await coll.doc(k).set(JSON.parse(j));fail=false;if(JSON.stringify(D[k])===j)dirty.delete(k)}
  catch(e){fail=true;stat();setTimeout(pump,5000);break}}
 busy=false;stat()}
function change(o,msg){ // o:{kunci:nilai baru}
 if(!ready){toast('Sebentar, catatan masih dimuat');render();return false}
 const b={};for(const k in o){b[k]=D[k];D[k]=o[k];dirty.add(k)}
 undo.push(b);if(undo.length>60)undo.shift();after();if(msg)toast(msg,1);return true}
function back(){const b=undo.pop();if(!b)return;for(const k in b){if(b[k]===undefined)delete D[k];else D[k]=b[k];dirty.add(k)}after();toast('Dibatalkan')}
function after(){cache();if(!coll)dirty.clear();stat();render();pump()}
let tt;function toast(m,u){const t=$('#toast');t.hidden=false;t.firstChild.textContent=m;t.lastChild.hidden=!u;clearTimeout(tt);tt=setTimeout(()=>t.hidden=true,5000)}
$('#undo').onclick=back;$('#toast button').onclick=back;

/* bunga: tahap mengikuti persentase */
const TH=[[0,'Benih'],[1,'Tunas'],[30,'Tanaman kecil'],[65,'Hampir mekar'],[100,'Mekar']],lalu={};
/* gambar tanaman dari koleksi benih Devy: satu berkas berisi 5 tahap berjajar */
const NAMA={tulip:'Tulip',daisy:'Daisy',peony:'Peony',lily:'Lily',liar:'Bunga liar',semak:'Semak bunga',bercahaya:'Glowing Flower',ajaib:'Enchanted Tree',maple:'Maple',willow:'Willow',cemara:'Cemara',sakura:'Sakura',emas:'Golden Seed',oak:'Oak',moonlily:'Moon Lily',matahari:'Sunflower',lavender:'Lavender'};
const TBL=['tulip','daisy','peony','lily','liar','semak','bercahaya','ajaib','maple','willow','cemara','sakura'],TT=['emas','oak','moonlily','matahari','lavender'],TK={umroh:'emas',tesis:'oak',quran:'moonlily',sehat:'lavender'};
const tahap=p=>TH.reduce((a,t,i)=>p>=t[0]?i:a,0);
function tanam(id,p,t,n){const i=tahap(p),naik=id in lalu&&p>lalu[id]+.01;lalu[id]=p;
 return `<span class="bed tan ${naik?'tumbuh':''}" style="--t:${t}px"><i role="img" aria-label="${NAMA[n]}, ${TH[i][1]}" style="background-image:url(tanaman/${n}.webp);background-position:${i*25}% 0"></i></span>`}
const kepala=(id,p,h,t='')=>`<div class="kep"><div><h2>${h}</h2>${t}</div>${tanam(id+'-besar',p,150,TK[id])}</div>`;
for(const n in NAMA)new Image().src='tanaman/'+n+'.webp';
/* cadangan: menyalin dan memasang seluruh isian */
const cadangan=()=>JSON.stringify({app:'resolusi2027',v:1,data:Object.fromEntries(Object.keys(DEF).map(k=>[k,get(k)]))});
function pasang(t){let o;try{o=JSON.parse(t.trim())}catch{}if(o?.app!=='resolusi2027'||!o.data||typeof o.data!=='object')return toast('Teksnya belum lengkap. Salin ulang dari versi lama');
 const n={};for(const k of Object.keys(DEF))if(o.data[k]&&typeof o.data[k]==='object'&&!Array.isArray(o.data[k]))n[k]=o.data[k];if(!Object.keys(n).length)return toast('Tidak ada isian di teks itu');
 if(change(n,'Isian berhasil dipasang')){draft.tempel='';render()}}
async function salinC(){const t=cadangan();try{await navigator.clipboard.writeText(t);toast('Isian disalin')}catch{const a=$('#salinan');a.hidden=false;a.value=t;a.focus();a.select();toast('Pilih semua teks di kotak, lalu salin')}}
/* bantuan */
const now=()=>new Date,iso=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const pd=s=>{const[a,b,c]=s.split('-').map(Number);return new Date(a,b-1,c)};
const curM=()=>{const d=now();return d.getFullYear()<2027?0:d.getFullYear()>2027?11:d.getMonth()};
const days=(a,b)=>Math.round((b-a)/864e5),day0=()=>{const d=now();return new Date(d.getFullYear(),d.getMonth(),d.getDate())};
const rp=n=>(n<0?'-':'')+'Rp'+Math.abs(Math.round(n)).toLocaleString('id-ID'),jt=n=>'Rp'+(n/1e6).toLocaleString('id-ID',{maximumFractionDigits:1})+' jt';
const num=s=>+String(s).replace(/\D/g,'')||0,kg=s=>{const n=parseFloat(String(s).replace(',','.'));return n>20&&n<300?Math.round(n*10)/10:null};
const dec=n=>n.toLocaleString('id-ID',{maximumFractionDigits:1}),tgl=s=>{const d=pd(s);return d.getDate()+' '+BL[d.getMonth()]+(d.getFullYear()!==2027?' '+d.getFullYear():'')};
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const bulan=i=>get('bulan'+(i+1)),pct=(a,b)=>b?Math.max(0,Math.min(100,a/b*100)):0;
const saved=()=>get('setelan').awal+get('tabungan').items.reduce((a,x)=>a+x.n,0);
/* tabungan memakai 13 bulan: Januari 2027 sampai Januari 2028 */
const BU=[...BL,'Januari 2028'],bu3=m=>m>11?'Jan 28':BL[m].slice(0,3),blnU=d=>Math.max(0,Math.min(12,(d.getFullYear()-2027)*12+d.getMonth())),curU=()=>blnU(now());
const jum=(i,q)=>get('tabungan').items.reduce((a,x)=>a+((i<0||blnU(pd(x.d))===i)&&q(x)?x.n:0),0);
const savedIn=i=>jum(i,x=>!x.x),lebihIn=i=>jum(i,x=>x.x),lebih=()=>jum(-1,x=>x.x);
const NT=()=>Array.from({length:13},(_,m)=>get('nabung').t[m]||0),sampai=s=>s.sampai??12;
const sorted=()=>[...get('timbang').items].sort((a,b)=>a.d<b.d?-1:a.d>b.d?1:0);
const lost=()=>{const s=get('setelan'),l=sorted().at(-1);return s.berat&&l?s.berat-l.kg:0};
const allT=c=>PLAN.flatMap((_,i)=>bulan(i).k.filter(t=>t.c===c));
const monday=o=>{const d=day0();d.setDate(d.getDate()-(d.getDay()+6)%7+o*7);return d};
const weekN=(o,k)=>{let n=0;for(let i=0;i<7;i++){const d=monday(o);d.setDate(d.getDate()+i);if(get('latihan').d[iso(d)]?.[k])n++}return n};

const ags=()=>[...get('agenda').items].sort((x,y)=>x.a<y.a?-1:x.a>y.a?1:0),akhir=x=>x.b||x.a;
const rent=x=>{if(!x.b||x.b===x.a)return tgl(x.a);const p=pd(x.a),q=pd(x.b);return p.getMonth()===q.getMonth()&&p.getFullYear()===q.getFullYear()?p.getDate()+'–'+tgl(x.b):tgl(x.a)+' – '+tgl(x.b)};
const kapan=x=>{const t=day0(),n=days(t,pd(x.a));return n>1?n+' hari lagi':n===1?'Besok':days(t,pd(akhir(x)))>=0?'Berlangsung':'Selesai'};
let ea='';
const agRow=(x,ed)=>ea===x.id&&ed?`<div class="form agf"><label style="grid-column:1/-1">Nama agenda<input id="an" value="${esc(x.n)}" data-s="ag" data-k="n" data-id="${esc(x.id)}"></label><label>Mulai<input type="date" id="aa" value="${esc(x.a)}" data-s="ag" data-k="a" data-id="${esc(x.id)}"></label><label>Selesai<input type="date" id="ab" value="${esc(x.b)}" data-s="ag" data-k="b" data-id="${esc(x.id)}"></label><button class="btn" data-a="ubahA" data-id="">Selesai mengubah</button><button class="ghost" data-a="hapusA" data-id="${esc(x.id)}">Hapus agenda</button></div>`
:`<div class="log ag ${kapan(x)==='Selesai'?'lewat':''}"><div><b>${esc(x.n)}</b><br><span class="small">${rent(x)}${ed?' · '+(SRC[x.s]||'Catatan sendiri'):''}</span></div><b class="kp">${kapan(x)}</b>${ed?`<button class="x" data-a="ubahA" data-id="${esc(x.id)}" aria-label="Ubah ${esc(x.n)}">Ubah</button>`:''}</div>`;
/* tampilan */
let view='beranda',bln=curM(),wk=0,draft={};
const f=(id,extra='')=>`id="${id}" value="${esc(draft[id]??'')}" data-draft ${extra}`;
const bar=(p,c)=>`<div class="bar" style="--c:${c};--p:${p}%"><i></i></div>`;
const task=(t,i)=>`<div class="task ${t.x?'done':''}" style="--c:var(--${t.c})"><button class="ck" role="checkbox" aria-checked="${!!t.x}" aria-label="${esc(t.t)}" id="c-${esc(t.id)}" data-a="cek" data-i="${i}" data-id="${esc(t.id)}"><i></i></button><div class="ed" role="textbox" aria-label="Ubah isi rencana" contenteditable="true" data-i="${i}" data-id="${esc(t.id)}">${esc(t.t)}</div><div class="act">${i<11?`<button data-a="geser" data-i="${i}" data-id="${esc(t.id)}" aria-label="Geser ke ${BL[i+1]}">Geser</button>`:''}<button data-a="hapusT" data-i="${i}" data-id="${esc(t.id)}" aria-label="Hapus rencana">Hapus</button></div></div>`;
const minggu=()=>{const m=monday(wk),e=new Date(m);e.setDate(e.getDate()+6);
 return `<div class="head"><div><h2>${wk===0?'Latihan minggu ini':'Latihan mingguan'}</h2><p class="small">${tgl(iso(m))} – ${tgl(iso(e))} · gym ${weekN(wk,'g')}/2 · senam ${weekN(wk,'s')}/2</p></div><div class="pills"><button class="ghost" data-a="wk" data-n="-1">Lalu</button><button class="ghost" data-a="wk" data-n="1">Depan</button></div></div><div class="week">${HR.map((h,i)=>{const d=new Date(m);d.setDate(d.getDate()+i);const k=iso(d),v=get('latihan').d[k]||{},p=get('pola'),r=[p.g.includes(i)&&'gym',p.s.includes(i)&&'senam'].filter(Boolean).join(' & ');
 return `<div class="day"><div><b>${h}</b> <span class="small">${d.getDate()}/${d.getMonth()+1}${r?' · rencana '+r:''}</span></div><div class="pills"><button class="pill" style="--c:var(--sehat)" aria-pressed="${!!v.g}" data-a="lat" data-d="${k}" data-k="g" aria-label="Gym ${h}">Gym</button><button class="pill" style="--c:var(--umroh)" aria-pressed="${!!v.s}" data-a="lat" data-d="${k}" data-k="s" aria-label="Senam ${h}">Senam</button></div></div>`}).join('')}</div>`};
const V={
sekolah(){const A=ags();return `<section><div class="head"><h2>Agenda sekolah 2027</h2><button class="ghost" data-a="ke" data-v="beranda">Kembali</button></div>
 ${(u=>u?`<div class="note" style="--c:var(--kerja)">Tanggal US di pedoman Dinas Pendidikan 3–10 Mei. Di sini tercatat ${rent(u)}. Ubah kalau ada edaran baru.</div>`:'')(A.find(x=>x.id==='a10'))}
 <div class="cols" style="gap:4px 44px">${BL.map((b,i)=>{const t=A.filter(x=>pd(x.a).getMonth()===i&&pd(x.a).getFullYear()===2027);return t.length?`<div><div class="cat" style="--c:${WARNA[i]}">${b}</div>${t.map(x=>agRow(x,1)).join('')}</div>`:''}).join('')}${(t=>t.length?`<div><div class="cat" style="--c:var(--kerja)">Di luar 2027</div>${t.map(x=>agRow(x,1)).join('')}</div>`:'')(A.filter(x=>pd(x.a).getFullYear()!==2027))}</div>
 <h3 style="margin-top:26px">Tambah agenda</h3><form class="form" data-f="agenda"><label style="grid-column:1/-1">Nama agenda<input ${f('nan','placeholder="misalnya rapat dinas"')}></label><label>Mulai<input type="date" ${f('naa')}></label><label>Selesai (boleh kosong)<input type="date" ${f('nab')}></label><button class="btn">Tambah agenda</button></form></section>`},
beranda(){const s=get('setelan'),T=allT('tesis'),td=T.filter(t=>t.x).length,q=get('quran').j.length,w=Math.min(2,weekN(0,'g'))+Math.min(2,weekN(0,'s')),L=lost(),i=curM(),b=bulan(i),o=b.k.filter(t=>!t.x);
 const g=[['umroh','Tabungan umroh',s.target?jt(saved())+' dari '+jt(s.target):'isi target',pct(saved(),s.target),'umroh'],['tesis','Sidang tesis',td+' dari '+T.length+' langkah',pct(td,T.length),'tesis'],['quran',"Khatam Qur'an",q+' dari 30 juz',q/.3,'ibadah'],['sehat','Gym dan senam',w+' dari 4 sesi minggu ini',w*25,'sehat'],['sehat','Berat badan',!s.berat?'isi berat awal':!s.turun?'isi target':(L<0?'naik ':'turun ')+dec(Math.abs(L))+' dari '+dec(s.turun)+' kg',pct(L,s.turun),'sehat']];
 return `${Object.keys(D).length?'':`<section id="pindah" class="note" style="--c:var(--sehat);margin:14px 0 0"><h3>Pindahkan isian</h3><p style="margin:6px 0">Di Resolusi 2027 versi Claude tekan <b>Salin isian</b>, lalu tempel di sini.</p><textarea ${f('tempel').replace(/ value="[^"]*"/,'')} rows="3" style="width:100%;border-radius:12px;border:1.5px solid #cfc59b;padding:10px;font:inherit" placeholder="Tempel di sini">${esc(draft.tempel||'')}</textarea><button class="btn" style="margin-top:8px" data-a="pasangC">Pindahkan</button></section>`}<section><div class="head"><h2>Taman target</h2></div><div class="taman">${g.map((x,n)=>`<button class="bg" data-a="ke" data-v="${x[0]}">${tanam('t'+n,x[3],138,TT[n])}<b>${x[1]}</b><span class="k">${x[2]}</span><span class="k">${NAMA[TT[n]]} · ${TH[tahap(x[3])][1]}</span></button>`).join('')}</div></section><div class="cols">
 <section><div class="head"><h2>Berikutnya di ${BL[i]}</h2><button class="ghost" data-a="buka" data-i="${i}">Lihat semua</button></div>${o.slice(0,5).map(t=>task(t,i)).join('')||'<p class="note" style="--c:var(--ibadah)">Semua rencana bulan ini sudah selesai. Alhamdulillah!</p>'}</section><section><div class="head"><h2>Agenda sekolah terdekat</h2><button class="ghost" data-a="ke" data-v="sekolah">Semua agenda</button></div>${ags().filter(x=>days(day0(),pd(akhir(x)))>=0).slice(0,4).map(x=>agRow(x)).join('')||'<p class="small">Tidak ada agenda mendatang.</p>'}</section></div><section>${minggu()}</section>${Object.keys(D).length?`<details><summary class="ghost" style="display:inline-block">Cadangan isian</summary><p class="small" style="margin:10px 0">Isian sudah tersimpan terenkripsi. Kalau perlu, salin cadangannya ke tempat aman, atau pasang cadangan lama.</p><button class="ghost" data-a="salinC">Salin cadangan</button><textarea id="salinan" hidden readonly rows="4" style="width:100%;margin-top:10px"></textarea><textarea id="tempel" data-draft rows="3" style="width:100%;margin-top:10px;border-radius:12px;border:1.5px solid #cfc59b;padding:10px;font:inherit" placeholder="Tempel cadangan di sini">${esc(draft.tempel||'')}</textarea><button class="ghost" data-a="pasangC">Pasang cadangan</button></details>`:''}`},
bulanan(){const i=bln,p=PLAN[i],b=bulan(i),s=get('setelan'),cum=TURUN.slice(0,i+1).reduce((a,x)=>a+x,0)*s.turun/10,d=b.k.filter(t=>t.x).length;
 return `<section><div class="head"><div><h2>${BL[i]}: ${p.t}</h2><p class="small">${d} dari ${b.k.length} selesai</p></div><div class="pills">${i?`<button class="ghost" data-a="buka" data-i="${i-1}">${BL[i-1].slice(0,3)}</button>`:''}${i<11?`<button class="ghost" data-a="buka" data-i="${i+1}">${BL[i+1].slice(0,3)}</button>`:''}</div></div>
 <div class="note" style="--c:${WARNA[i]}">${p.s}${(t=>t.length?`<br><b>Di sekolah:</b> ${t.map(x=>esc(x.n)+' '+rent(x)).join(', ')}.`:'')(ags().filter(x=>x.a.slice(0,7)==='2027-'+String(i+1).padStart(2,'0')))}</div>
 <div class="facts"><div style="--c:var(--umroh)">Target nabung<b>${jt(NT()[i])}</b><span class="small">masuk ${jt(savedIn(i))}${lebihIn(i)?' + lebih '+jt(lebihIn(i)):''}</span></div><div style="--c:var(--sehat)">Berat akhir bulan<b>${s.berat?dec(s.berat-cum)+' kg':'−'+dec(cum)+' kg'}</b><span class="small">${s.berat?'turun '+dec(cum)+' kg dari awal':'dari berat awal'}</span></div><div style="--c:var(--sehat)">Olahraga<b>4 sesi</b><span class="small">per minggu</span></div><div style="--c:var(--kerja)">Tanggal libur<span class="small" style="display:block">${p.l}</span></div></div>
 ${(t=>t.length?`<div class="head" style="margin:20px 0 4px"><h3>Tanggal penting sekolah</h3><button class="ghost" data-a="ke" data-v="sekolah">Ubah tanggal</button></div>${t.map(x=>agRow(x)).join('')}`:'')(ags().filter(x=>{const m=n=>'2027-'+String(n).padStart(2,'0');return x.a.slice(0,7)<=m(i+1)&&akhir(x).slice(0,7)>=m(i+1)}))}
 ${Object.keys(CAT).map(c=>{const t=b.k.filter(x=>x.c===c);return t.length?`<div class="cat" style="--c:var(--${c})">${CAT[c]}</div>${t.map(x=>task(x,i)).join('')}`:''}).join('')}
 <form class="add" data-f="tugas"><select id="ncat" aria-label="Kategori" data-draft>${Object.entries(CAT).map(([k,v])=>`<option value="${k}" ${draft.ncat===k?'selected':''}>${v}</option>`).join('')}</select><input ${f('ntask','placeholder="Tambah rencana" aria-label="Rencana baru"')}><button class="btn">Tambah</button></form>
 <p class="small">Sentuh tulisan rencana untuk mengubahnya. Kalau tanggal agenda berubah, sesuaikan juga tulisan persiapannya.</p>
 <button class="ghost" style="margin-top:12px" data-a="reset">Kembalikan rencana awal ${BL[i]}</button></section>`},
umroh(){const s=get('setelan'),n=NT(),lb=lebih(),sv=saved(),sisa=Math.max(0,s.target-sv),tot=n.reduce((a,x)=>a+x,0),i=curU(),L=[...get('tabungan').items].sort((a,b)=>a.d<b.d?1:-1),st=pct(sv,s.target),plan=s.awal+tot+lb;
 return `<section>${kepala('umroh',st,!s.target?'Isi target tabungan dulu':sisa?jt(sisa)+' lagi menuju Tanah Suci':'Tabungan umroh sudah genap',`<p style="margin-top:6px">Terkumpul <b>${rp(sv)}</b> dari ${rp(s.target)}</p>`)}${bar(st,'var(--umroh)')}
 <div class="note" style="--c:var(--umroh)">Ramadhan 2028 diperkirakan mulai <b>28 Januari 2028</b>. Pembagian tabungan bisa sampai Januari 2028. Kalau berangkat di awal tahun, tanyakan batas pelunasan ke travel, karena biasanya jatuh sebelum keberangkatan.</div>
 <form class="form" data-f="nabung"><label>Jumlah setoran<input ${f('nrp','inputmode="numeric" placeholder="Rp" data-money')}></label><label>Tanggal (kosong = hari ini)<input type="date" ${f('ntgl')}></label><label>Catatan<input ${f('ncat2','placeholder="gaji, THR, bonus"')}></label><label>Masuk sebagai<select id="njenis" data-draft><option value="">Setoran bulanan</option><option value="1" ${draft.njenis?'selected':''}>Dana lebih</option></select></label><button class="btn">Catat setoran</button></form><p class="small" style="margin-top:8px">Dana lebih bisa ditambahkan kapan saja. Jumlahnya masuk ke total tabungan, tanpa mengurangi setoran bulan itu.</p></section>
 <div class="cols"><section><div class="head"><h3>Target per bulan</h3></div>${n.map((x,m)=>`<div class="row"><b>${bu3(m)}</b><div>${bar(pct(savedIn(m),x),'var(--umroh)')}<span class="small">masuk ${jt(savedIn(m))}${lebihIn(m)?' · dana lebih '+jt(lebihIn(m)):''}</span></div><input id="t${m}" inputmode="numeric" data-money data-s="t" data-m="${m}" aria-label="Target ${BU[m]}" value="${x.toLocaleString('id-ID')}"></div>`).join('')}
 <p class="small" style="margin:10px 0">Total rencana ${jt(plan)}${plan<s.target?', masih kurang '+jt(s.target-plan):plan>s.target?', lebih '+jt(plan-s.target):', pas dengan target'}.${lb?' Sudah termasuk dana lebih '+jt(lb)+'. Tekan Bagi ulang kalau target bulan berikutnya mau diringankan.':''}</p>
 <label class="fld">Menabung sampai akhir<select id="akhir" data-s="akhir">${BU.map((b,m)=>m>=i?`<option value="${m}" ${sampai(s)===m?'selected':''}>${b}</option>`:'').join('')}</select></label>
 <button class="ghost" style="margin-top:10px" data-a="bagi">Bagi ulang sisa ke bulan tersisa</button></section>
 <section><h3>Riwayat setoran</h3>${L.map(x=>`<div class="log"><div><b>${tgl(x.d)}</b><br><span class="small">${[x.x?'Dana lebih':'',esc(x.c)].filter(Boolean).join(' · ')}</span></div><b>${rp(x.n)}</b><button class="x" data-a="hapusN" data-id="${esc(x.id)}">Hapus</button></div>`).join('')||'<p class="small" style="margin-top:8px">Belum ada setoran. Catat setoran pertama di atas.</p>'}
 <div class="form" style="margin-top:22px"><label>Target total<input id="starget" inputmode="numeric" data-money data-s="target" value="${s.target?s.target.toLocaleString('id-ID'):''}"></label><label>Saldo yang sudah ada<input id="sawal" inputmode="numeric" data-money data-s="awal" value="${s.awal.toLocaleString('id-ID')}"></label></div></section></div>`},
tesis(){const T=allT('tesis'),d=T.filter(t=>t.x).length,h=days(day0(),new Date(2027,11,31));
 return `<section>${kepala('tesis',pct(d,T.length),d===T.length?'Tesis tuntas':'Sidang paling lambat Desember',`<p style="margin-top:6px"><b>${Math.max(0,h)} hari</b> lagi sampai 31 Desember 2027 · ${d} dari ${T.length} langkah selesai</p>`)}${bar(pct(d,T.length),'var(--tesis)')}
 <div class="note" style="--c:var(--tesis)">Jatah aman: 3 kali seminggu, 60–90 menit. Jadwal seminar, sidang, dan wisuda resmi ikut prodi; geser langkahnya kalau berubah.</div>
 <div class="cols" style="gap:4px 44px">${PLAN.map((_,i)=>{const t=bulan(i).k.filter(x=>x.c==='tesis');return t.length?`<div><div class="cat" style="--c:var(--tesis)">${BL[i]}</div>${t.map(x=>task(x,i)).join('')}</div>`:''}).join('')}</div></section>`},
quran(){const s=get('setelan'),j=get('quran').j,a=new Date(2027,1,8),e=new Date(2027,2,8),t=day0(),rem=t<a?29:Math.max(0,days(t,e)+1),act=Math.max(0,rem-s.jeda),left=30-j.length,hal=Math.round(left*604/30),per=act?Math.ceil(hal/act):0;
 return `<section>${kepala('quran',j.length/.3,left?j.length+' juz selesai, '+left+' lagi':'Khatam, alhamdulillah',`<p style="margin-top:6px">${t<a?days(t,a)+' hari menuju 1 Ramadhan 1448 H (8 Februari 2027)':rem?rem+' hari Ramadhan tersisa':'Ramadhan 1448 H sudah lewat, lanjutkan semampunya'}</p>`)}
 ${left&&act?`<div class="facts"><div style="--c:var(--ibadah)">Per hari<b>${per} halaman</b><span class="small">selama ${act} hari baca</span></div><div style="--c:var(--ibadah)">Setiap habis shalat<b>${Math.ceil(per/5)} halaman</b><span class="small">5 waktu</span></div></div>`:left&&rem?'<p class="note" style="--c:var(--ibadah)">Hari jeda melebihi sisa Ramadhan. Kurangi jumlah hari jedanya.</p>':''}
 <div class="juz">${Array.from({length:30},(_,i)=>`<button id="j${i+1}" data-a="juz" data-n="${i+1}" aria-label="Juz ${i+1}" aria-pressed="${j.includes(i+1)}">${i+1}</button>`).join('')}</div>
 <b>Cadangan hari jeda yang masih tersisa</b><p class="small">Untuk haid, sakit, atau hari yang padat. Kurangi setelah terpakai.</p><div class="step" style="margin-top:8px"><button data-a="jeda" data-n="-1" aria-label="Kurangi hari jeda">−</button><b>${s.jeda} hari</b><button data-a="jeda" data-n="1" aria-label="Tambah hari jeda">+</button></div>
 <p class="small" style="margin-top:14px">Memakai kalender Muhammadiyah: 8 Februari – 8 Maret 2027 (29 hari). Hitungan mushaf 604 halaman.</p></section>`},
sehat(){const s=get('setelan'),L=sorted(),l=L.at(-1),p=get('pola'),x=lost();
 return `<section>${kepala('sehat',pct(x,s.turun),s.berat?(l?(x>0?'Sudah turun '+dec(x)+' kg':x<0?'Naik '+dec(-x)+' kg dari awal':'Masih di berat awal'):s.turun?'Target '+dec(s.berat-s.turun)+' kg di akhir tahun':'Isi target turunnya'):'Mulai dari berat awal',`<p style="margin-top:6px">${s.berat?'Sekitar 1 kg per bulan, lebih ringan saat Ramadhan dan akhir tahun.':'Isi berat awal supaya target tiap bulan dan grafiknya terhitung.'}</p>`)}
 <div class="form"><label>Berat awal (kg)<input id="sberat" inputmode="decimal" data-s="berat" value="${s.berat?dec(s.berat):''}" placeholder="kg"></label><label>Ingin turun (kg)<input id="sturun" inputmode="decimal" data-s="turun" value="${s.turun?dec(s.turun):''}"></label></div>
 ${s.berat?'<svg id="chart" role="img" aria-label="Grafik rencana dan catatan berat badan"></svg><p class="small">Garis putus-putus: rencana. Garis salem: hasil timbang.</p>':''}
 <form class="form" data-f="timbang"><label>Hasil timbang (kg)<input ${f('nkg','inputmode="decimal" placeholder="kg"')}></label><label>Tanggal (kosong = hari ini)<input type="date" ${f('nkt')}></label><button class="btn">Catat berat</button></form>
 ${[...L].reverse().map(y=>`<div class="log"><b>${tgl(y.d)}</b><b>${dec(y.kg)} kg</b><button class="x" data-a="hapusK" data-id="${esc(y.id)}">Hapus</button></div>`).join('')}
 <div class="note" style="--c:var(--sehat)"><b>Cek dengan dokter dulu.</b> Bahas target berat, pola makan, dan rencana puasa, terutama sebelum Ramadhan. Kalau ada obat rutin, jangan mengubahnya sendiri. Kalau pusing, gemetar, atau sangat lemas saat latihan atau puasa, berhenti dan cari bantuan medis bila tidak membaik.</div></section>
 <section>${minggu()}</section>
 <section><h2>Pola mingguan</h2><p class="small" style="margin:6px 0 10px">Ini usulan awal. Sentuh untuk menyesuaikan dengan jadwal PT dan kelas senam.</p>${HR.map((h,i)=>`<div class="day"><div><b>${h}</b><br><span class="small">${['Hari kerja tanpa jam mengajar','Mengajar','Mengajar','Mengajar','Kuliah sore bila ada','Kuliah bila ada','Tahsin 05.00'][i]}</span></div><div class="pills">${[['g','Gym','sehat'],['s','Senam','umroh'],['t','Tesis','tesis']].map(([k,n,c])=>`<button class="pill" style="--c:var(--${c})" aria-pressed="${p[k].includes(i)}" data-a="pola" data-k="${k}" data-n="${i}">${n}</button>`).join('')}</div></div>`).join('')}</section>`}
};
function chart(){const v=$('#chart');if(!v)return;const s=get('setelan'),W=v.clientWidth,H=240,L=38,R=12,T=16,B=28,pts=sorted().map(x=>[Math.max(0,Math.min(12,(pd(x.d)-new Date(2027,0,1))/864e5/365*12)),x.kg]);
 let c=s.berat;const plan=[[0,c],...TURUN.map((t,i)=>[i+1,c-=t*s.turun/10])],ys=[...plan,...pts].map(p=>p[1]),lo=Math.floor(Math.min(...ys)-1),hi=Math.ceil(Math.max(...ys)+1),X=m=>L+m/12*(W-L-R),Y=k=>T+(hi-k)/(hi-lo)*(H-T-B),P=a=>a.map(p=>X(p[0]).toFixed(1)+','+Y(p[1]).toFixed(1)).join(' ');
 const st=Math.max(1,Math.ceil((hi-lo)/4));let g='';for(let k=lo;k<=hi;k+=st)g+=`<line x1="${L}" x2="${W-R}" y1="${Y(k)}" y2="${Y(k)}" stroke="#ebe2c8"/><text x="${L-7}" y="${Y(k)+4}" text-anchor="end">${k}</text>`;
 v.innerHTML=g+BL.map((b,i)=>W>560||i%2===0?`<text x="${X(i+.5)}" y="${H-7}" text-anchor="middle">${b.slice(0,3)}</text>`:'').join('')+`<polyline points="${P(plan)}" fill="none" stroke="#8f7dbb" stroke-width="2.5" stroke-dasharray="6 6"/>`+(pts.length?`<polyline points="${P(pts)}" fill="none" stroke="#e58b74" stroke-width="5" stroke-linejoin="round" stroke-linecap="round" opacity=".75"/>`+pts.map(p=>`<circle cx="${X(p[0])}" cy="${Y(p[1])}" r="6" fill="#b9553c"/>`).join(''):'')}
function render(){
 const h=days(day0(),new Date(2027,0,1)),e=document.activeElement,id=e?.id;
 $('#sub').textContent=h>0?h+' hari lagi 2027 dimulai. Setiap rencana yang dijalankan membuat bunganya tumbuh.':'Setiap rencana yang dijalankan membuat bunganya tumbuh.';
 $('#pal').innerHTML=BL.map((b,i)=>{const k=bulan(i).k,d=k.filter(t=>t.x).length;const p=pct(d,k.length);return `<button class="pot ${view==='bulanan'&&bln===i?'on':''}" data-a="buka" data-i="${i}" aria-label="${b}, ${NAMA[TBL[i]]}, ${d} dari ${k.length} selesai, ${TH[tahap(p)][1]}">${tanam('b'+i,p,100,TBL[i])}<b>${b.slice(0,3)}</b><small>${d}/${k.length}</small></button>`}).join('');
 $('#hero').className=view==='beranda'?'hero':'hero lain';$('#pal').hidden=view!=='beranda'&&view!=='bulanan';$('#sub').hidden=view!=='beranda';
 $('#nav').innerHTML=VIEW.map(([k,n,c])=>`<button data-a="ke" data-v="${k}" style="--c:${c}" ${view===k?'aria-current="page"':''}><i></i>${n}</button>`).join('');
 $('#undo').disabled=!undo.length;$('#undo').style.opacity=undo.length?1:.55;
 $('#main').innerHTML=V[view]();$('#atas').replaceChildren(...[$('#pindah')].filter(x=>x&&$('#main').contains(x)));chart();
 if(id&&$('#main').querySelector('#'+CSS.escape(id)))document.getElementById(id).focus({preventScroll:true})}
function go(v,top=true){view=v;try{history.replaceState(null,'','#'+v)}catch{}render();if(top)$('#main').scrollIntoView()}
const mapT=(i,fn)=>{const b=structuredClone(get('bulan'+(i+1)));b.k=fn(b.k);return{['bulan'+(i+1)]:b}};
const set=o=>change({setelan:{...get('setelan'),...o}});
function bagiT(s){const i=curU(),z=Math.max(i,sampai(s)),n=z-i+1,t=NT();let r=Math.max(0,s.target-saved());const each=Math.ceil(r/n/1e5)*1e5;
 for(let m=0;m<13;m++){if(m<i)t[m]=savedIn(m);else if(m>z)t[m]=0;else{const x=Math.min(r,each);t[m]=savedIn(m)+x;r-=x}}return t}
const A={
 salinC,pasangC(){pasang($('#tempel').value)},
 ubahA(d){ea=d.id;render()},
 hapusA(d){ea='';change({agenda:{items:get('agenda').items.filter(x=>x.id!==d.id)}},'Agenda dihapus')},
 ke:d=>go(d.v),buka:d=>{bln=+d.i;go('bulanan')},wk:d=>{wk+=+d.n;render()},
 cek:d=>change(mapT(+d.i,k=>k.map(t=>t.id===d.id?{...t,x:!t.x}:t))),
 hapusT:d=>change(mapT(+d.i,k=>k.filter(t=>t.id!==d.id)),'Rencana dihapus'),
 geser(d){const i=+d.i,t=bulan(i).k.find(t=>t.id===d.id);change({...mapT(i,k=>k.filter(x=>x.id!==d.id)),...mapT(i+1,k=>[...k,t])},'Digeser ke '+BL[i+1])},
 reset(){const all=PLAN.flatMap((_,i)=>i===bln?[]:bulan(i).k.map(t=>t.id)),n=DEF['bulan'+(bln+1)]();n.k=n.k.filter(t=>!all.includes(t.id));change({['bulan'+(bln+1)]:n},'Rencana awal dikembalikan')},
 lat(d){const l=structuredClone(get('latihan')),v=l.d[d.d]||{};v[d.k]=!v[d.k];l.d[d.d]=v;change({latihan:l})},
 pola(d){const p=structuredClone(get('pola')),n=+d.n;p[d.k]=p[d.k].includes(n)?p[d.k].filter(x=>x!==n):[...p[d.k],n];change({pola:p})},
 juz(d){const n=+d.n,j=get('quran').j;change({quran:{j:j.includes(n)?j.filter(x=>x!==n):[...j,n]}})},
 jeda:d=>set({jeda:Math.max(0,Math.min(28,get('setelan').jeda+ +d.n))}),
 hapusN:d=>change({tabungan:{items:get('tabungan').items.filter(x=>x.id!==d.id)}},'Setoran dihapus'),
 hapusK:d=>change({timbang:{items:get('timbang').items.filter(x=>x.id!==d.id)}},'Catatan berat dihapus'),
 bagi(){const s=get('setelan');if(!s.target)return toast('Isi target total dulu');change({nabung:{t:bagiT(s)}},'Sisa dibagi ke bulan yang tersisa')}
};
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b)A[b.dataset.a](b.dataset)});
document.addEventListener('input',e=>{const t=e.target;if(t.dataset.money!==undefined){const n=num(t.value);t.value=n?n.toLocaleString('id-ID'):''}if(t.dataset.draft!==undefined)draft[t.id]=t.value});
document.addEventListener('change',e=>{const t=e.target,k=t.dataset.s;if(!k)return;
 if(k==='ag'){const it=get('agenda').items,x={...it.find(y=>y.id===t.dataset.id)};x[t.dataset.k]=t.value.trim();if(!x.n||!x.a||x.b&&x.b<x.a){toast(x.b&&x.b<x.a?'Tanggal selesai lebih awal dari mulai':'Nama dan tanggal mulai harus diisi');return render()}x.s=3;change({agenda:{items:it.map(y=>y.id===x.id?x:y)}})}
 else if(k==='t'){const a=NT();a[+t.dataset.m]=num(t.value);change({nabung:{t:a}})}
 else if(k==='akhir')set({sampai:+t.value});
 else if(k==='berat'){const v=kg(t.value);if(v||!t.value.trim())set({berat:v});else{toast('Isi berat antara 20 dan 300 kg');render()}}
 else if(k==='turun'){const v=parseFloat(t.value.replace(',','.'));if(v>0&&v<=10)set({turun:v});else{toast('Isi 0,1 sampai 10 kg. Lebih dari itu, putuskan bersama dokter');render()}}
 else{const v=num(t.value);if(k==='target'&&!v){toast('Target belum diisi');render()}else if(k==='target'&&!get('nabung').t.some(x=>x)){const S={...get('setelan'),target:v};change({setelan:S,nabung:{t:bagiT(S)}},'Target dibagi rata per bulan')}else set({[k]:v})}});
document.addEventListener('submit',e=>{e.preventDefault();const k=e.target.dataset.f,D0=draft;
 if(k==='tugas'){const t=$('#ntask').value.trim(),c=$('#ncat').value;if(t&&change(mapT(bln,x=>[...x,{id:uid(),c,t,x:false}]),'Rencana ditambahkan')){draft.ntask='';render()}}
 if(k==='agenda'){const n=$('#nan').value.trim(),a=$('#naa').value,b=$('#nab').value;if(!n||!a)return toast('Isi nama dan tanggal mulai');if(b&&b<a)return toast('Tanggal selesai lebih awal dari mulai');if(change({agenda:{items:[...get('agenda').items,{id:uid(),n,a,b,s:3}]}},'Agenda ditambahkan')){draft={};render()}}
 if(k==='nabung'){const n=num($('#nrp').value);if(!n)return toast('Isi jumlah setoran dulu');if(change({tabungan:{items:[...get('tabungan').items,{id:uid(),d:$('#ntgl').value||iso(now()),n,c:$('#ncat2').value.trim(),...($('#njenis').value?{x:1}:{})}]}},$('#njenis').value?'Dana lebih ditambahkan':'Setoran dicatat')){draft={};render()}}
 if(k==='timbang'){const v=kg($('#nkg').value);if(!v)return toast('Isi berat antara 20 dan 300 kg');if(change({timbang:{items:[...get('timbang').items,{id:uid(),d:$('#nkt').value||iso(now()),kg:v}]}},'Berat dicatat')){draft={};render()}}});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.isContentEditable){e.preventDefault();e.target.blur()}});
let late=false;
document.addEventListener('focusout',e=>{const t=e.target;if(t.isContentEditable){const v=t.innerText.replace(/\s+/g,' ').trim(),i=+t.dataset.i,o=bulan(i).k.find(x=>x.id===t.dataset.id);
  if(o&&v&&v!==o.t){// tunda agar sentuhan pada tombol lain tetap terbaca
   setTimeout(()=>change(mapT(i,k=>k.map(x=>x.id===o.id?{...x,t:v}:x))),180)}else if(o&&!v)t.textContent=o.t}
 if(late)setTimeout(()=>{if(!typing()){late=false;render()}},220)});
const typing=()=>{const a=document.activeElement;return a&&(a.isContentEditable||/^(INPUT|SELECT|TEXTAREA)$/.test(a.tagName))};
let lw=innerWidth;addEventListener('resize',()=>{if(innerWidth!==lw){lw=innerWidth;chart()}});
addEventListener('hashchange',()=>{const v=location.hash.slice(1);if(V[v]&&v!==view){view=v;render()}});
async function connect(){
 const local=()=>{ready=true;mode='lokal';stat();render()};
 if(!window.claude?.use)return local();
 let first=false;setTimeout(()=>{if(!first&&!ready){mode='Belum tersambung, coba buka ulang';stat()}},12000);
 try{const[db]=await Promise.all([claude.use('db')]);if(!db)return local();
  coll=db.collection('resolusi');
  coll.onSnapshot(s=>{if(s.metadata?.fromCache&&!first)return;const N={};s.docs.forEach(d=>N[d.id]=structuredClone(d.data()));dirty.forEach(k=>{if(D[k]===undefined)delete N[k];else N[k]=D[k]});
   const same=JSON.stringify(N)===JSON.stringify(D);D=N;first=ready=true;mode='';cache();stat();if(!same){if(typing())late=true;else render()}},
   ()=>{mode='Belum tersambung, coba buka ulang';ready=false;stat()});
 }catch{mode='Belum tersambung, coba buka ulang';stat()}}
function start(h={}){if(h.draft)draft=h.draft;if(h.bln>=0)bln=h.bln;const v=h.view||location.hash.slice(1);if(V[v])view=v;render();connect()}
window.claude?.hot?.snapshot?.(()=>({view,bln,draft}));
if(window.claude?.hot?.ready)claude.hot.ready(d=>start(d||{}));else start(window.claude?.hot?.data||{});
}
