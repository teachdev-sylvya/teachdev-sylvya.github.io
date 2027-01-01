/* =====================================================================
   Devy's Planner (versi uji coba) — dashboard + planner ringan.
   Data disimpan di kotak data yang sama dengan Planner Devy (terenkripsi):
   - planner/<id>        : agenda & tugas (sama persis dengan Planner Devy)
   - dp_target/<id>      : target bulanan
   - dp_habit/<id>       : kebiasaan harian
   Integrasi:
   - td_app/kalender     : kalender Teacher Dev (agenda IPA ikut masuk)
   - wk_agenda/<id>      : Kalender Akademik Sistem Kurikulum (agenda Wakasek ikut masuk)
   ===================================================================== */
(async function(){
"use strict";
const db = await window.claude.use("db");

/* ---------------- konstanta ---------------- */
const CATS={
  wakasek:{n:"Wakasek",c:"var(--c-wakasek)",hex:"#9b6bd8"},
  ipa:{n:"Guru IPA",c:"var(--c-ipa)",hex:"#3f9a62"},
  s2:{n:"Kuliah S2",c:"var(--c-s2)",hex:"#3d8fd6"},
  sport:{n:"Sport",c:"var(--c-sport)",hex:"#e2803f"},
  religi:{n:"Ibadah",c:"var(--c-religi)",hex:"#c9940f"},
  pribadi:{n:"Pribadi",c:"var(--c-pribadi)",hex:"#d94a82"}
};
const normCat=c=>c==="gym"||c==="zumba"?"sport":(CATS[c]?c:"pribadi");
const catOf=it=>CATS[normCat(it.cat)];
const QUADS=[
  {id:1,t:"Penting & Mendesak",s:"Kerjakan sekarang",b:"var(--pinkL)",d:"var(--pink)",x:"var(--pinkD)"},
  {id:2,t:"Penting, Tidak Mendesak",s:"Jadwalkan",b:"var(--mintL)",d:"var(--mint)",x:"var(--mintD)"},
  {id:3,t:"Mendesak, Tidak Penting",s:"Delegasikan",b:"var(--peachL)",d:"var(--peach)",x:"var(--peachD)"},
  {id:4,t:"Tidak Penting & Tidak Mendesak",s:"Kurangi",b:"var(--lilacL)",d:"var(--lilac)",x:"var(--lilacD)"}];
const MK=[["mp","Manajemen Pendidikan"],["mpk","Manajemen Pengembangan Kurikulum"],["fst","Filsafat Sains & Teknologi"],["aik","Filsafat Kemuhammadiyahan"],["epp","Evaluasi Program Pendidikan"],["msdm","MSDM Pendidikan"]];
const HARI=["Minggu","Senin","Selasa","Rabu","Kamis","Jumat","Sabtu"],HR=["Min","Sen","Sel","Rab","Kam","Jum","Sab"];
const BULAN=["Januari","Februari","Maret","April","Mei","Juni","Juli","Agustus","September","Oktober","November","Desember"];
const BLN_H=["Muharram","Safar","Rabiulawal","Rabiulakhir","Jumadilawal","Jumadilakhir","Rajab","Syakban","Ramadan","Syawal","Zulkaidah","Zulhijah"];

/* ---------------- alat bantu ---------------- */
const $=s=>document.querySelector(s);
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const pad=n=>String(n).padStart(2,"0");
const ymd=d=>d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate());
const parseD=s=>{const [y,m,d]=String(s).split("-").map(Number);return new Date(y,m-1,d)};
const addDays=(d,n)=>{const x=new Date(d);x.setDate(x.getDate()+n);return x};
const today=()=>ymd(new Date());
const fmtShort=s=>{const d=parseD(s);return HR[d.getDay()]+" "+d.getDate()+" "+BULAN[d.getMonth()].slice(0,3)};
const fmtLong=s=>{const d=parseD(s);return HARI[d.getDay()]+", "+d.getDate()+" "+BULAN[d.getMonth()]+" "+d.getFullYear()};
const uid=()=>"i"+Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const clone=x=>x==null?x:JSON.parse(JSON.stringify(x));
const weekStart=d=>{const x=new Date(d);x.setDate(x.getDate()-((x.getDay()+6)%7));x.setHours(0,0,0,0);return x};
function occursOn(it,ds){
  if(it.kind==="tugas")return it.mulai&&it.mulai<it.date?(ds>=it.mulai&&ds<=it.date):it.date===ds;
  if(!it.date)return false;const r=it.repeat||"none";
  if(r==="none")return it.date===ds;
  if(ds<it.date||(it.until&&ds>it.until))return false;
  if(normCat(it.cat)==="ipa"&&typeof dayInfo==="function"&&dayInfo(ds).noTeach)return false; // jadwal mengajar rutin libur
  if(r==="daily")return true;
  return (it.days||[]).includes(parseD(ds).getDay());
}
const byTime=(a,b)=>(a.start||"99").localeCompare(b.start||"99")||String(a.title||"").localeCompare(String(b.title||""),"id");
const qOf=it=>it.q||(it.prio==="tinggi"?1:2);

/* ---------------- data ---------------- */
let items=[],targets=[],habits=[],wkAg=[],tdEv=[],kal=null,sems=[];
const MKL=()=>[...MK,...sems.flatMap(x=>(x.mk||[]).map(m=>[m.k,m.nm]))];
const KAL_DEF={kuliah:[5,6],ranges:[
  {id:"r1",nama:"Libur semester ganjil",mulai:"2026-12-21",sampai:"2026-12-31",jenis:"sekolah"},
  {id:"r2",nama:"Cuti Ibu Devy",mulai:"2026-12-28",sampai:"2026-12-31",jenis:"cuti"}]};
const RJ={kuliah:{n:"Libur kuliah S2",i:"🎓"},sekolah:{n:"Libur sekolah (guru tetap masuk)",i:"📚"},cuti:{n:"Cuti saya",i:"🏖️"},libur:{n:"Libur penuh",i:"🔴"},penting:{n:"Hari penting / acara",i:"🟢"}};
/* aturan warna kalender */
function dayInfo(ds){
  const d=parseD(ds),dow=d.getDay(),K=kal||KAL_DEF;
  const h=window.DPL?DPL.hariKhusus(d.getFullYear())[pad(d.getMonth()+1)+"-"+pad(d.getDate())]:null;
  const R=(K.ranges||[]).filter(r=>r.mulai<=ds&&(r.sampai||r.mulai)>=ds);
  const nas=!!h&&(h.jenis==="libur"||h.jenis==="cuti"),wk=dow===0||dow===6;
  const cuti=R.some(r=>r.jenis==="cuti"),lpen=R.some(r=>r.jenis==="libur"),sek=R.some(r=>r.jenis==="sekolah"),pent=R.some(r=>r.jenis==="penting");
  const peringatan=!!h&&h.jenis==="peringatan";
  const lkul=R.some(r=>r.jenis==="kuliah");
  const kul=(K.kuliah||[]).includes(dow)&&!nas&&!lkul;
  const cls=[];const hb=(peringatan||pent)&&!nas;
  if(nas||lpen||wk)cls.push("bg-red");else if(cuti)cls.push("bg-cuti");else if(hb)cls.push("bg-hb");else if(sek)cls.push("bg-sek");
  if(sek||cuti)cls.push("ul-sek");if(hb&&(nas||wk))cls.push("hbs");if(kul)cls.push("kul");
  const lb=[];if(h)lb.push((nas?"🔴 ":"🟢 ")+h.nama.join(", ")+(h.jenis==="cuti"?"":""));
  R.forEach(r=>lb.push(RJ[r.jenis].i+" "+r.nama+(r.jenis==="sekolah"?" (guru tetap masuk)":"")));
  if(wk&&!nas)lb.push("Akhir pekan · libur sekolah");if(kul)lb.push("🎓 Hari kuliah S2");
  const noTeach=nas||lpen||sek||cuti;
  if(noTeach&&!wk&&items.some(it=>it.kind==="agenda"&&(it.repeat||"none")!=="none"&&normCat(it.cat)==="ipa"))lb.push("🔕 Jadwal mengajar rutin libur hari ini");
  return {cls,lb,libur:nas||wk||lpen||cuti,noTeach};
}
let ready={p:0,t:0,h:0};
const S={tab:"hari",sel:today(),view:null,tMonth:today().slice(0,7)};
try{Object.assign(S,JSON.parse(localStorage.getItem("dp-ui")||"{}"),{sel:today()})}catch(e){}
const saveUI=()=>{try{localStorage.setItem("dp-ui",JSON.stringify({tab:S.tab}))}catch(e){}};
const rows=snap=>snap.docs.map(d=>({id:d.id,...d.data()}));

/* tulis + catat untuk undo */
let TX=null;const UNDO=[];
async function w(path,data){
  const ref=db.doc(path);
  if(TX&&!TX.has(path)){const s=await ref.get();TX.set(path,s.exists?s.data():null)}
  if(data==null)await ref.delete();else await ref.set(clone(data));
}
async function tx(label,fn){
  TX=new Map();try{await fn()}finally{const m=TX;TX=null;if(m.size){UNDO.push({label,m});if(UNDO.length>40)UNDO.shift();updUndo();toast(label,true)}}
}
async function undo(){
  const u=UNDO.pop();if(!u)return;updUndo();
  for(const [p,d] of u.m){if(d==null)await db.doc(p).delete();else await db.doc(p).set(d)}
  toast("Dibatalkan: "+u.label);
}
function updUndo(){const b=$("#undoBtn");if(b){b.disabled=!UNDO.length;b.title=UNDO.length?"Urungkan: "+UNDO[UNDO.length-1].label:"Tidak ada yang bisa diurungkan"}}

/* ---------------- integrasi Teacher Dev & Kurikulum ---------------- */
const mirId=id=>"dp-"+id;
async function syncMirrors(it,old){
  // Teacher Dev (td_app/kalender, satu dokumen berisi daftar)
  const wantTd=!!(it&&it.toTd&&(it.repeat||"none")==="none"), hadTd=!!(old&&old.toTd);
  if(wantTd||hadTd){
    const s=await db.doc("td_app/kalender").get();const cur=s.exists?(s.data().items||[]):[];
    const id=mirId((it||old).id);let list=cur.filter(x=>x.id!==id);
    if(wantTd)list.push({id,judul:it.title,mulai:it.mulai||it.date,selesai:it.mulai?it.date:it.endDate&&it.endDate!==it.date?it.endDate:"",jenis:"kegiatan",ket:[it.start?("Pukul "+it.start+(it.end?"–"+it.end:"")):"",it.notes||""].filter(Boolean).join(" · "),dari:"Devy's Planner"});
    if(JSON.stringify(list)!==JSON.stringify(cur))await w("td_app/kalender",Object.assign({},s.exists?s.data():{},{items:list}));
  }
  // Sistem Kurikulum (wk_agenda/<id>)
  const wantWk=!!(it&&it.toWk&&(it.repeat||"none")==="none"), hadWk=!!(old&&old.toWk);
  if(wantWk)await w("wk_agenda/"+mirId(it.id),{id:mirId(it.id),kegiatan:it.title,mulai:it.mulai||it.date,selesai:it.mulai?it.date:it.endDate&&it.endDate!==it.date?it.endDate:"",jenis:/rapat|koordinasi/i.test(it.title)?"Rapat/Koordinasi":/supervisi/i.test(it.title)?"Supervisi":/asesmen|ujian|asts|asas|asat/i.test(it.title)?"Asesmen":"Lainnya",sasaran:"",pj:"",ket:[it.start?("Pukul "+it.start+(it.end?"–"+it.end:"")):"",it.notes||""].filter(Boolean).join(" · "),dari:"Devy's Planner",diubah:Date.now()});
  else if(hadWk)await w("wk_agenda/"+mirId(old.id),null);
}
async function saveItem(it,old,label){
  await tx(label,async()=>{const {id,...body}=it;await w("planner/"+id,body);await syncMirrors(it,old)});
}
async function delItem(it){
  await tx("hapus "+it.title,async()=>{await w("planner/"+it.id,null);await syncMirrors(null,it)});
}
async function toggleDone(id,v){
  const it=items.find(x=>x.id===id);if(!it)return;
  const nw={...it,done:v,doneAt:v?today():""};if(it.luaran&&it.luaran.length)nw.luaran=it.luaran.map(x=>({...x,d:v}));
  await saveItem(nw,it,(v?"selesai: ":"belum selesai: ")+it.title);
}

/* ---------------- tampilan dasar ---------------- */
document.body.dataset.tab=S.tab;
$("#app").innerHTML=`
<header class="hero">
  <img class="flL" src="img/flL.jpg" alt=""><img class="flR" src="img/flR.jpg" alt="">
  <div class="hl"><img class="htitle" src="img/title.jpg" alt="Devy's Planner"><div class="greet" id="greet"></div><div class="hijri" id="hijri"></div></div>
  <img class="hchar" src="img/char.jpg" alt="">
  <div class="hr"><div class="clock" id="clock"></div><div class="hdate" id="hdate"></div>
    <div class="htools"><button class="ib" id="srchBtn" title="Cari">🔍</button><button class="ib" id="undoBtn" disabled title="Urungkan">↶</button><button class="ib" id="notifBtn" title="Notifikasi pengingat">🔔</button></div>
    <button class="addbig" id="addBig">＋ Tambah</button></div>
</header>
<div class="search" id="srchBox" hidden><input id="q" type="search" placeholder="Cari agenda, tugas, target…" autocomplete="off"></div>
<nav class="tabs" id="tabs">
  <button data-tab="hari">${'<img class="hi" src="img/i_hari.png" alt="">'}<span>Hari Ini</span></button><button data-tab="akad">${'<img class="hi" src="img/i_akad.png" alt="">'}<span>Akademik</span></button>
  <button data-tab="ibadah">${'<img class="hi" src="img/i_ibadah.png" alt="">'}<span>Ibadah</span></button><button data-tab="habit">${'<img class="hi" src="img/i_habit.png" alt="">'}<span>Kebiasaan</span></button>
  <button data-tab="kas">${'<img class="hi" src="img/i_kas.png" alt="">'}<span>Keuangan</span></button><button data-tab="apps">${'<img class="hi" src="img/i_apps.png" alt="">'}<span>Aplikasi</span></button></nav>
<main class="grid">
  <section class="card t-hari s-hari" id="sHari"></section>
  <section class="card t-hari s-kal" id="sKal"></section>
  <section class="card t-hari s-prio" id="sPrio"></section>
  <section class="card t-hari s-fokus" id="sFokus"><h2>${'<img class="hi" src="img/i_tomat.png" alt="">'}<span class="ht">Waktu Fokus</span></h2><div class="pomo" id="pomo"></div></section>
  <section class="card t-hari t-ibadah s-ibadah" id="sIbadah"></section>
  <section class="card t-hari s-tw" id="sTW"></section>
  <section class="card t-akad s-kul" id="sKul"></section>
  <section class="card t-akad s-kantong" id="sKantong"></section>
  <section class="card t-akad s-todo" id="sTodo"></section>
  <section class="card t-akad s-rekap" id="sRekap"></section>
  <section class="card t-akad s-target" id="sTarget"></section>
  <section class="card t-habit s-habit" id="sHabit"></section>
  <section class="card t-kas s-kas" id="sKasG"></section>
  <section class="card t-kas s-kas" id="sKasA"></section>
  <section class="card t-kas s-kas" id="sKasC"></section>
  <section class="card t-apps s-apps" id="sApps"></section>
</main>
<img class="flB" src="img/flB.jpg" alt="">`;
const setTab=t=>{S.tab=t;document.body.dataset.tab=t;saveUI();document.querySelectorAll("#tabs button").forEach(b=>b.classList.toggle("on",b.dataset.tab===t));window.scrollTo(0,0);if(ready.p&&typeof renderIbadah==="function")renderIbadah();if(window.__kasResize)window.__kasResize()};
setTab(["hari","akad","ibadah","habit","kas","apps"].includes(S.tab)?S.tab:"hari");
$("#addBig").onclick=()=>openForm(null,{kind:"agenda",date:today()});
$("#srchBtn").onclick=()=>{const b=$("#srchBox");b.hidden=!b.hidden;if(!b.hidden)$("#q").focus();else{$("#q").value="";search()}};
$("#tabs").onclick=e=>{const b=e.target.closest("[data-tab]");if(b)setTab(b.dataset.tab)};
$("#undoBtn").onclick=undo;

function tick(){const n=new Date();$("#clock").textContent=pad(n.getHours())+"."+pad(n.getMinutes());$("#hdate").textContent=`${HARI[n.getDay()]}, ${n.getDate()} ${BULAN[n.getMonth()]} ${n.getFullYear()}`;
  const h=n.getHours();const sal=h<11?"Selamat pagi":h<15?"Selamat siang":h<18?"Selamat sore":"Selamat malam";
  const hj=window.DPL&&DPL.hijri(n);if(window.dpSky)dpSky.gambar();else $("#greet").textContent=`${sal}, Ibu Devy!`;$("#hijri").textContent=hj?`${hj.d} ${BLN_H[hj.m-1]} ${hj.y} H`:""}
tick();setInterval(tick,15000);

let toastT=null;
function toast(msg,canUndo){let t=$(".toast");if(t)t.remove();t=document.createElement("div");t.className="toast";
  t.innerHTML=`<span>${esc(msg)}${canUndo?" ✓":""}</span>`+(canUndo?`<button>Urungkan</button>`:"");document.body.appendChild(t);
  if(canUndo)t.querySelector("button").onclick=()=>{t.remove();undo()};clearTimeout(toastT);toastT=setTimeout(()=>t.remove(),canUndo?6000:3500)}

/* ---------------- baris item ---------------- */
function itRow(it,o={}){
  const c=catOf(it);const late=it.kind==="tugas"&&!it.done&&!!it.date&&it.date<today();
  const tm=it.kind==="agenda"?(it.start?it.start+(it.end?"<br>"+it.end:""):"Seharian"):(it.start||"");
  const ck=o.cek?`<input type="checkbox" class="ck" data-cek="${esc(o.cek.k)}" data-cekd="${o.cek.ds}" ${o.cek.on?"checked":""} aria-label="Tandai selesai: ${esc(it.title)}">`
    :it.kind==="tugas"?`<input type="checkbox" class="ck" data-done="${esc(it.id)}" ${it.done?"checked":""}>`:`<span class="dot" style="background:${c.c}"></span>`;
  const chips=[`<span class="chip" style="background:color-mix(in srgb,${c.hex} 14%,#fff);color:${c.hex}">${c.n}</span>`];
  const td0=today(),run=it.kind==="tugas"&&it.mulai&&it.mulai<=td0&&it.date>td0;
  const when=it.kind==="tugas"&&it.mulai?fmtShort(it.mulai)+" – "+fmtShort(it.date):fmtShort(it.date);
  if(o.drag&&it.date)chips.unshift(`<span class="chip ${late?"late":it.date===td0||run?"today":""}">${late?"lewat · ":it.date===td0?(it.mulai?"berakhir hari ini · ":"hari ini · "):run?"berjalan · ":""}${when}</span>`);
  else if(o.date&&it.date)chips.push(`<span class="chip ${late?"late":it.date===td0||run?"today":""}">${late?"lewat · ":run?"berjalan · ":""}${when}</span>`);
  else if(late)chips.push(`<span class="chip late">lewat · ${when}</span>`);
  else if(it.kind==="tugas"&&it.mulai)chips.push(`<span class="chip ${run?"today":""}">${run?"berjalan · ":""}${when}</span>`);
  if(it.repeat&&it.repeat!=="none")chips.push(`<span class="chip">🔁 rutin</span>`);
  if(it.batal)chips.unshift(`<span class="chip late">🚫 diliburkan${it.alasan?" · "+esc(it.alasan):""}</span>`);
  if(it.pindahDari&&!it.batal)chips.unshift(`<span class="chip today">🔁 pindahan dari ${fmtShort(it.pindahDari)}</span>`);
  if(it.pengganti&&!it.pindahDari)chips.unshift(`<span class="chip today">➕ pertemuan pengganti</span>`);
  if(it.toTd)chips.push(`<span class="chip sch">🔬 Teacher Dev</span>`);if(it.toWk)chips.push(`<span class="chip sch">🏫 Kurikulum</span>`);
  return `<div class="it ${it.done||it.batal||(o.cek&&o.cek.on)?"done":""}" data-id="${esc(it.id)}" ${o.drag?'draggable="true"':""}>${ck}${o.noTime||(it.kind==="tugas"&&!it.start)?"":`<span class="tm">${tm}</span>`}
    <div class="bd"><div class="tt">${esc(it.title)}</div><div class="mt">${chips.join("")}${it.notes&&!o.drag?" "+esc(it.notes).slice(0,130):""}</div></div></div>`;
}
const schRow=e=>`<div class="it sch"><span class="dot" style="background:#5aa4e0"></span><div class="bd"><div class="tt">${esc(e.t)}</div><div class="mt"><span class="chip sch">${e.src}</span>${e.end&&e.end!==e.start?"s.d. "+fmtShort(e.end):""}</div></div></div>`;
function schoolOn(ds){const out=[];
  wkAg.forEach(a=>{if(String(a.id).startsWith("dp-"))return;const e=a.selesai||a.mulai;if(a.mulai&&a.mulai<=ds&&e>=ds)out.push({t:a.kegiatan,start:a.mulai,end:a.selesai,src:"🏫 Kalender Akademik"})});
  tdEv.forEach(a=>{if(String(a.id).startsWith("dp-"))return;const e=a.selesai||a.mulai;if(a.mulai&&a.mulai<=ds&&e>=ds)out.push({t:a.judul,start:a.mulai,end:a.selesai,src:"🔬 Teacher Dev"})});
  const seen=new Set();return out.filter(x=>{const k=x.t.toLowerCase();if(seen.has(k))return false;seen.add(k);return true})}

/* ---------------- HARI INI ---------------- */
function renderHari(){
  const ds=today(),isTd=true;   // Agenda kiri selalu hari ini
  const ag=items.filter(i=>i.kind==="agenda"&&occursOn(i,ds)).sort(byTime);
  const tg=items.filter(i=>i.kind==="tugas"&&!i.done&&!!i.date&&(i.date<=ds||(!!i.mulai&&i.mulai<=ds))).sort((a,b)=>(a.done-b.done)||a.date.localeCompare(b.date)||byTime(a,b));
  const sch=schoolOn(ds);const inf={nama:dayInfo(ds).lb};
  const hb=habits.slice().sort((a,b)=>(a.order||0)-(b.order||0));
  $("#sHari").innerHTML=`<h2><img class="hi" src="img/i_sun.png" alt=""><span class="ht">${isTd?"Agenda Hari Ini":"Agenda · "+fmtShort(ds)+(ds<td?" (lalu)":"")}</span><span class="sp"></span>${isTd?"":`<button class="mini" data-prio-today>Hari ini</button>`}<button class="mini" data-obat title="Daftar obat">💊</button><button class="mini" data-add="agenda" data-date="${ds}">＋</button></h2>
   <div class="scr">${inf&&inf.nama.length?`<div class="dayinfo">${inf.nama.map(esc).join("<br>")}</div>`:""}
   <div class="tl">${ag.length?ag.map(i=>itRow(i)).join(""):`<div class="empty">${isTd?"Tidak ada agenda hari ini.":"Tidak ada agenda pada tanggal ini."}</div>`}</div>
   ${sch.length?`<div class="sec-h">Kalender sekolah</div>`+sch.map(schRow).join(""):""}
   ${obatHari(ds)}${sehatHari(ds)}</div>`;
  renderPomo();
  renderPrio();
  renderIbadah();renderTW();
}
/* Prioritas = checklist semua kegiatan pada tanggal yang dipilih di kalender (bawaan: hari ini):
   agenda/jadwal, tugas, dan kalender sekolah — semuanya bisa dicentang */
let cek={};   // {tanggal: {kunci: true}}
const cekOn=(ds,k)=>!!(cek[ds]&&cek[ds][k]);
async function toggleCek(ds,k,v){const cur={...(cek[ds]||{})};if(v)cur[k]=true;else delete cur[k];
  await tx(v?"centang kegiatan":"batal centang",()=>w("dp_cek/"+ds,{done:cur,updatedAt:new Date().toISOString()}))}
function renderPrio(){const el=$("#sPrio");if(!el)return;
  const td=today(),ds=S.sel||td,isTd=ds===td;
  const T=items.filter(i=>i.kind==="tugas");
  const byQ=(a,b)=>qOf(a)-qOf(b)||(a.date||"9").localeCompare(b.date||"9")||byTime(a,b);
  const ag=items.filter(i=>i.kind==="agenda"&&occursOn(i,ds)).sort(byTime);
  const tg=T.filter(i=>!i.done&&i.date&&(i.date===ds||(i.mulai&&i.mulai<=ds&&i.date>=ds)||(isTd&&i.date<ds))).sort(byQ);
  const q1=isTd?T.filter(i=>!i.done&&qOf(i)===1&&!tg.includes(i)).sort((a,b)=>(a.date||"9").localeCompare(b.date||"9")).slice(0,3):[];
  const doneT=T.filter(i=>i.done&&(i.doneAt===ds||(!i.doneAt&&i.date===ds)));
  const sch=schoolOn(ds).map(e=>({...e,k:"s:"+e.t.toLowerCase().slice(0,60)}));
  const agDone=ag.filter(i=>cekOn(ds,"a:"+i.id)).length, schDone=sch.filter(e=>cekOn(ds,e.k)).length;
  const total=ag.length+tg.length+q1.length+doneT.length+sch.length, sudah=agDone+doneT.length+schDone;
  const inf=dayInfo(ds).lb;
  const judul=isTd?"Prioritas Hari Ini":"Prioritas · "+fmtShort(ds)+(ds<td?" (lalu)":"");
  const schCek=e=>{const on=cekOn(ds,e.k);return `<div class="it sch ${on?"done":""}"><input type="checkbox" class="ck" data-cek="${esc(e.k)}" data-cekd="${ds}" ${on?"checked":""} aria-label="Tandai selesai: ${esc(e.t)}"><div class="bd"><div class="tt">${esc(e.t)}</div><div class="mt"><span class="chip sch">${e.src}</span>${e.end&&e.end!==e.start?"s.d. "+fmtShort(e.end):""}</div></div></div>`};
  el.innerHTML=`<h2><img class="hi" src="img/i_target.png" alt=""><span class="ht">${judul}</span><span class="sp"></span>${total?`<span class="prio-n">${sudah}/${total}</span>`:""}${isTd?`<button class="mini" data-gotab="akad">4 kuadran ›</button>`:`<button class="mini" data-prio-today>Hari ini</button>`}</h2>
   ${isTd?"":`<div class="prio-tgl">📅 ${fmtLong(ds)}</div>`}
   <div class="scr prio">${inf.length?`<div class="dayinfo">${inf.map(esc).join("<br>")}</div>`:""}
     ${ag.length?`<div class="sec-h">Jadwal & agenda</div>`+ag.map(i=>itRow(i,{cek:{k:"a:"+i.id,ds,on:cekOn(ds,"a:"+i.id)}})).join(""):""}
     ${tg.length||q1.length||doneT.length?`<div class="sec-h">Tugas</div>`+[...tg,...q1].map(i=>itRow(i,{date:true,noTime:true})).join("")+doneT.map(i=>itRow(i,{noTime:true})).join(""):""}
     ${sch.length?`<div class="sec-h">Kalender sekolah</div>`+sch.map(schCek).join(""):""}
     ${!total?`<div class="empty">${isTd?"Tidak ada kegiatan hari ini 🌸":"Tidak ada kegiatan pada tanggal ini 🌸"}</div>`:""}</div>
   <button class="addline" data-add="tugas" data-q="1" data-date="${ds}">＋ Tambah tugas${isTd?"":" untuk "+fmtShort(ds)}</button>`;
}

/* ---------------- KALENDER ---------------- */
function renderKal(){
  const now=new Date();if(!S.view)S.view={y:now.getFullYear(),m:now.getMonth()};
  const {y,m}=S.view;const first=new Date(y,m,1);const st=addDays(first,-((first.getDay()+6)%7));const td=today();
  let h=["Sen","Sel","Rab","Kam","Jum","Sab","Min"].map((x,i)=>`<div class="h ${i>4?"red":""}">${x}</div>`).join("");
  for(let i=0;i<42;i++){const d=addDays(st,i);const ds=ymd(d);if(i>=35&&d.getMonth()!==m)break;
    const inf=dayInfo(ds);
    const its=items.filter(it=>occursOn(it,ds)&&!(it.kind==="tugas"&&it.done));const cats=[...new Set(its.map(it=>catOf(it).hex))].slice(0,4);
    const sc=schoolOn(ds).length;
    h+=`<div class="d ${d.getMonth()!==m?"out":""} ${inf.cls.join(" ")} ${ds===td?"today":""} ${ds===S.sel?"sel":""}" data-day="${ds}" title="${esc(inf.lb.join(" · "))}"><span class="num">${d.getDate()}</span>
      <span class="dots">${cats.map(c=>`<i style="background:${c}"></i>`).join("")}${sc?`<i style="background:#5aa4e0"></i>`:""}</span></div>`}
  const ds=S.sel;const its=items.filter(it=>occursOn(it,ds)&&!(it.kind==="tugas"&&it.done)).sort((a,b)=>(a.kind==="tugas")-(b.kind==="tugas")||byTime(a,b));
  const inf={nama:dayInfo(ds).lb};const sch=schoolOn(ds);
  $("#sKal").innerHTML=`<h2><span class="ht">Kalender</span><span class="sp"></span><button class="mini" data-kalset>⚙️ Atur libur & cuti</button></h2>
   <div class="calnav"><button data-cnav="-1">‹</button><b>${BULAN[m]} ${y}</b><button data-cnav="0">Hari ini</button><button data-cnav="1">›</button></div>
   <div class="cal">${h}</div>
   <details class="lgd"><summary>Keterangan warna</summary><div class="legend lg2"><span><i class="sw bg-red"></i>Libur / cuti bersama / Sabtu–Minggu</span><span><i class="sw bg-sek"></i>Libur sekolah (tetap masuk)</span><span><i class="sw bg-cuti"></i>Cuti saya</span><span><i class="sw bg-hb"></i>Hari besar / peringatan</span><span><i class="sw kul"></i>Hari kuliah</span></div>
   <div class="legend">${Object.values(CATS).map(c=>`<span><i class="dot" style="background:${c.hex};margin:0"></i>${c.n}</span>`).join("")}<span><i class="dot" style="background:#5aa4e0;margin:0"></i>Sekolah</span></div></details>
   <div class="sec-h" style="display:flex;align-items:center;gap:6px">${fmtLong(ds)}<span style="flex:1"></span><button class="mini" style="border:2px solid var(--line);background:#fff;border-radius:99px;padding:2px 9px;font:800 12px Nunito" data-add="agenda" data-date="${ds}">＋ Tambah</button></div>
   <div class="scr">${inf&&inf.nama.length?`<div class="dayinfo">${inf.nama.map(esc).join("<br>")}</div>`:""}
   ${its.map(i=>itRow(i)).join("")}${sch.map(schRow).join("")}${!its.length&&!sch.length?`<div class="empty">Belum ada apa-apa. Ketuk ＋ Tambah.</div>`:""}</div>`;
}

/* ---------------- TO-DO 4 KUADRAN ---------------- */
function renderTodo(){
  const open=items.filter(i=>i.kind==="tugas"&&!i.done);
  const ws=ymd(weekStart(new Date()));const doneW=items.filter(i=>i.kind==="tugas"&&i.done&&(i.doneAt||i.date)>=ws).length;
  $("#sTodo").innerHTML=`<h2><img class="hi" src="img/i_habit.png" alt=""><span class="ht">To-Do 4 Kuadran</span> <span class="tag">${open.length} belum</span><span class="sp"></span><button class="mini" data-arsip>🗃️ Arsip</button><button class="mini" data-add="tugas">＋ Tugas</button></h2>
   <div class="quads">${QUADS.map(q=>{const td0=today();const rk=i=>!i.date?3:i.date<td0?0:i.date===td0?1:2;
     const L=open.filter(i=>qOf(i)===q.id).sort((a,b)=>rk(a)-rk(b)||(a.date||"9").localeCompare(b.date||"9")||byTime(a,b));
     return `<div class="quad" data-q="${q.id}" style="--qb:${q.b};--qd:${q.d};--qt:${q.x}"><h3>${q.t}<span class="qn">${L.length}</span></h3><div class="qs">${q.s}</div>
       <div class="ql">${L.map(i=>itRow(i,{date:true,noTime:true,drag:true})).join("")||`<div class="empty" style="padding:14px 4px">Belum ada tugas ✿</div>`}</div>
       ${L.length>3?`<div class="qmore">⇣ geser untuk ${L.length-3} lainnya</div>`:""}<button class="qadd" data-add="tugas" data-q="${q.id}">＋ tambah</button></div>`}).join("")}</div>
   <div class="empty" style="margin-top:6px">✓ ${doneW} tugas selesai minggu ini · <button class="lnk" data-arsip>lihat arsip tugas</button> · seret kartu ke kuadran lain untuk memindah</div>`;
}

/* ---------------- REKAP MINGGU INI ---------------- */
function renderRekap(){
  const ws=weekStart(new Date()),we=addDays(ws,6),a=ymd(ws),b=ymd(we);
  const T=items.filter(i=>i.kind==="tugas"&&i.date>=a&&i.date<=b);const dn=T.filter(i=>i.done).length;
  const pct=T.length?Math.round(dn/T.length*100):0;
  let agN=0;for(let i=0;i<7;i++){const ds=ymd(addDays(ws,i));agN+=items.filter(it=>it.kind==="agenda"&&occursOn(it,ds)).length}
  let hTot=0,hOn=0;const tdn=today();for(let i=0;i<7;i++){const ds=ymd(addDays(ws,i));if(ds>tdn)break;habits.forEach(h=>{hTot++;if(h.log&&h.log[ds])hOn++})}
  const lateL=items.filter(i=>i.kind==="tugas"&&!i.done&&!!i.date&&i.date<tdn).sort((a,b)=>a.date.localeCompare(b.date));const late=lateL.length;
  const openW=T.filter(i=>!i.done).sort((a,b)=>a.date.localeCompare(b.date));
  const per=Object.entries(CATS).map(([k,c])=>{const t=T.filter(i=>normCat(i.cat)===k);return {c,t:t.length,d:t.filter(i=>i.done).length}}).filter(x=>x.t);
  $("#sRekap").innerHTML=`<h2><img class="hi" src="img/i_flag.png" alt=""><span class="ht">Rekap Minggu Ini</span> <span class="tag">${fmtShort(a)} – ${fmtShort(b)}</span></h2>
   <div class="rk"><button class="ring" style="--p:${pct}" data-rekap title="Lihat tugas selesai & belum selesai">${pct}%<small>rincian</small></button><div class="bars">
   ${per.length?per.map(x=>`<div class="bar"><div class="lb"><span style="color:${x.c.hex}">${x.c.n}</span><span>${x.d}/${x.t}</span></div><div class="tr"><i style="width:${Math.round(x.d/x.t*100)}%;background:${x.c.hex}"></i></div></div>`).join(""):`<div class="empty">Belum ada tugas bertenggat minggu ini.</div>`}</div></div>
   <div class="stats"><div class="stat"><b>${dn}/${T.length}</b><span>tugas selesai</span></div><div class="stat"><b>${agN}</b><span>agenda</span></div><div class="stat"><b>${hTot?Math.round(hOn/hTot*100)+"%":"–"}</b><span>kebiasaan</span></div></div>
   <div class="scr"><div class="rkp">
     <button data-rekap="done"><b>${dn}</b><span>selesai</span></button>
     <button data-rekap="open" class="${openW.length?"o":""}"><b>${openW.length}</b><span>belum selesai</span></button>
     <button data-rekap="late" class="${lateL.filter(i=>i.date<a).length?"l":""}"><b>${lateL.filter(i=>i.date<a).length}</b><span>lewat tenggat</span></button></div>
     <div class="empty" style="margin-top:6px">${openW.length?"Masih ada tugas minggu ini yang belum selesai.":T.length?"Semua tugas minggu ini sudah selesai 🎉":"Belum ada tugas bertenggat minggu ini."}</div></div>
   <div class="empty" style="font-size:12px">Ketuk donat untuk melihat tugas yang selesai dan yang belum.</div>`;
}
/* ---------------- RINCIAN REKAP (popup dari donat) ---------------- */
let rekapDraw=null;
function openRekap(focus){
  const bg=document.createElement("div");bg.className="bg";document.body.appendChild(bg);
  rekapDraw=()=>{const ws=weekStart(new Date()),a=ymd(ws),b=ymd(addDays(ws,6)),tdn=today();
    const T=items.filter(i=>i.kind==="tugas"&&i.date>=a&&i.date<=b);
    const D=T.filter(i=>i.done).sort((x,y)=>(y.doneAt||y.date).localeCompare(x.doneAt||x.date));
    const O=T.filter(i=>!i.done).sort((x,y)=>x.date.localeCompare(y.date)||byTime(x,y));
    const Lt=items.filter(i=>i.kind==="tugas"&&!i.done&&!!i.date&&i.date<a).sort((x,y)=>x.date.localeCompare(y.date));
    const sec=(id,t,L,em,cls)=>`<div class="sec-h ${cls||""}" id="rk-${id}">${t} (${L.length})</div>`+(L.map(i=>itRow(i,{date:true,noTime:true})).join("")||`<div class="empty">${em}</div>`);
    bg.innerHTML=`<div class="sheet"><h2>📊 Tugas minggu ini <span style="font:800 13px Nunito;color:var(--muted)">${fmtShort(a)} – ${fmtShort(b)}</span></h2>
      <div class="results">${sec("open","⏳ Belum selesai",O,"Tidak ada. Semua beres 🎉")}${Lt.length?sec("late","⚠️ Lewat tenggat dari minggu sebelumnya",Lt,"","late"):""}${sec("done","✅ Sudah selesai",D,"Belum ada tugas yang selesai minggu ini.")}</div>
      <div class="empty" style="font-size:12px">Centang atau hapus centang untuk mengubah status. Ketuk tugas untuk ganti tanggal atau hapus.</div>
      <div class="acts"><span class="sp"></span><button type="button" class="btn l" data-rkx>Tutup</button></div></div>`};
  rekapDraw();
  if(focus){const el=bg.querySelector("#rk-"+focus);if(el)el.scrollIntoView({block:"start"})}
  bg.addEventListener("click",e=>{if(e.target===bg||e.target.closest("[data-rkx]")){bg.remove();rekapDraw=null}});
}

/* ---------------- TARGET BULAN ---------------- */
function renderTarget(){
  const mo=S.tMonth;const [y,m]=mo.split("-").map(Number);
  const L=targets.filter(t=>t.month===mo).sort((a,b)=>(a.done-b.done)||(a.createdAt||"").localeCompare(b.createdAt||""));
  const dn=L.filter(t=>t.done).length,pct=L.length?Math.round(dn/L.length*100):0;
  $("#sTarget").innerHTML=`<h2><img class="hi" src="img/i_target.png" alt=""><span class="ht">Target Bulan Ini</span></h2>
   <div class="calnav"><button data-tnav="-1">‹</button><b>${BULAN[m-1]} ${y}</b><button data-tnav="1">›</button></div>
   <div style="display:flex;justify-content:space-between;font:800 12.5px Nunito;color:var(--muted)"><span>${dn} dari ${L.length} tercapai</span><span>${pct}%</span></div>
   <div class="prog"><i style="width:${pct}%"></i></div>
   <div class="scr">${L.map(t=>`<div class="it ${t.done?"done":""}" style="cursor:default"><input type="checkbox" class="ck" data-tdone="${esc(t.id)}" ${t.done?"checked":""}>
     <div class="bd"><div class="tt" data-tedit="${esc(t.id)}" style="cursor:text">${esc(t.title)}</div>${t.cat?`<div class="mt"><span class="chip" style="color:${CATS[t.cat].hex}">${CATS[t.cat].n}</span></div>`:""}</div>
     <button class="x" data-tdel="${esc(t.id)}" title="Hapus">✕</button></div>`).join("")||`<div class="empty">Belum ada target. Tulis di bawah, misalnya "Selesaikan Bab 1 tesis".</div>`}</div>
   <form class="row-add" id="tAdd"><input id="tIn" placeholder="Target baru…"><select id="tCat" style="border:2px solid var(--line);border-radius:12px;background:#fff;padding:0 6px"><option value="">–</option>${Object.entries(CATS).map(([k,c])=>`<option value="${k}">${c.n}</option>`).join("")}</select><button>＋</button></form>`;
}

/* ---------------- KEBIASAAN ---------------- */
function streak(h){let n=0;let d=new Date();if(!(h.log&&h.log[ymd(d)]))d=addDays(d,-1);while(h.log&&h.log[ymd(d)]){n++;d=addDays(d,-1)}return n}
function renderHabit(){
  const ws=weekStart(new Date());const days=[...Array(7)].map((_,i)=>ymd(addDays(ws,i)));const td=today();
  const L=habits.filter(h=>!isIbadah(h)).sort((a,b)=>(a.order||0)-(b.order||0));
  $("#sHabit").innerHTML=`<h2><img class="hi" src="img/i_habit.png" alt=""><span class="ht">Kebiasaan</span> <span class="tag">minggu ini</span></h2>
   <div class="scr">${L.map(h=>`<div class="hb"><div class="nm" data-hedit="${esc(h.id)}">${esc(h.emoji||"⭐")} ${esc(h.name)}<small>🔥 ${streak(h)} hari berturut-turut</small></div>
     <div class="hd">${days.map((ds,i)=>`<button class="${h.log&&h.log[ds]?"on":""} ${ds===td?"td":""}" data-htog="${esc(h.id)}" data-d="${ds}" ${ds>td?"disabled style='opacity:.35'":""} title="${fmtShort(ds)}">${HR[(i+1)%7].slice(0,2)}</button>`).join("")}</div>
     <button class="x" data-hdel="${esc(h.id)}" title="Hapus">✕</button></div>`).join("")||`<div class="empty">Belum ada kebiasaan. Contoh: 💧 Minum 8 gelas, 📖 Baca buku 15 menit, 🚶 Jalan kaki.</div>`}</div>
   <form class="row-add" id="hAdd"><input id="hEm" placeholder="🙂" style="flex:0 0 52px;text-align:center"><input id="hIn" placeholder="Kebiasaan baru…"><button>＋</button></form>
   <div class="empty" style="font-size:12px">Ibadah harian (dzikir, tilawah, sholat sunnah) ada di tab <button class="lnk" data-gotab="ibadah">Ibadah</button>.</div>`;
}

/* ---------------- IBADAH ---------------- */
const IB_RX=/dzikir|zikir|tilawah|qur.?an|ngaji|mengaji|sholat|shalat|salat|tahajud|dhuha|duha|rawatib|witir|puasa|murojaah|muraja|hafalan|sedekah|infaq|kajian|tahsin|doa|istighfar|almatsurat|al-ma.?tsurat/i;
const isIbadah=h=>h.jenis?h.jenis==="ibadah":IB_RX.test(h.name||"");
const IB_SARAN=[["📿","Dzikir pagi"],["📖","Tilawah"],["🌙","Dzikir petang"],["☀️","Sholat Dhuha"],["🤲","Sholat Tahajud"],["🕋","Murojaah hafalan"]];
function renderIbadah(){const ds=today();const L=habits.filter(isIbadah).sort((a,b)=>(a.order||0)-(b.order||0));
  const ag=items.filter(i=>normCat(i.cat)==="religi"&&occursOn(i,ds)&&!(i.kind==="tugas"&&i.done)).sort(byTime);
  const ws=weekStart(new Date());const days=[...Array(7)].map((_,i)=>ymd(addDays(ws,i)));const full=S.tab==="ibadah";
  const sar=IB_SARAN.filter(([e,n])=>!L.some(h=>h.name.toLowerCase()===n.toLowerCase()));
  $("#sIbadah").innerHTML=`<h2><img class="hi" src="img/i_quran.png" alt=""><span class="ht">Ibadah</span><span class="sp"></span><a class="mini" href="../Hapalan/" title="Jejak Hijrah Dev">Jejak Hijrah ↗</a></h2>
   <div class="scr">${L.map(h=>{const on=h.log&&h.log[ds];return `<div class="ibr ${on?"on":""}"><input type="checkbox" class="ck" data-htog="${esc(h.id)}" data-d="${ds}" ${on?"checked":""}><span class="nm">${esc(h.name)}</span>${full?`<span class="hd">${days.map((d,i)=>`<button class="${h.log&&h.log[d]?"on":""} ${d===ds?"td":""}" data-htog="${esc(h.id)}" data-d="${d}" ${d>ds?"disabled style='opacity:.35'":""} title="${fmtShort(d)}">${HR[(i+1)%7].slice(0,2)}</button>`).join("")}</span><button class="x" data-hdel="${esc(h.id)}" title="Hapus">✕</button>`:`<small>🔥 ${streak(h)}</small>`}</div>`}).join("")}
   ${ag.length?`<div class="sec-h">Agenda ibadah hari ini</div>`+ag.map(i=>itRow(i)).join(""):""}
   ${!L.length?`<div class="empty">Belum ada daftar ibadah harian. Ketuk saran di bawah untuk menambah.</div>`:""}
   ${sar.length&&(full||!L.length)?`<div class="hchips" style="margin-top:6px">${sar.map(([e,n])=>`<button class="hchip" data-ibadd="${esc(n)}" data-em="${e}">＋ ${esc(n)}</button>`).join("")}</div>`:""}</div>
   ${full?`<form class="row-add" id="ibAdd"><input id="ibIn" placeholder="Ibadah lain… (mis. Sedekah subuh)"><button>＋</button></form>`:""}`}
function renderTW(){const ws=weekStart(new Date()),a=ymd(ws),b=ymd(addDays(ws,6));
  const T=items.filter(i=>i.kind==="tugas"&&i.date>=a&&i.date<=b);const dn=T.filter(i=>i.done).length;const pct=T.length?Math.round(dn/T.length*100):0;
  const mo=today().slice(0,7);const TM=targets.filter(t=>t.month===mo);const tdn=TM.filter(t=>t.done).length;
  $("#sTW").innerHTML=`<h2><img class="hi" src="img/i_flag.png" alt=""><span class="ht">Target Mingguan</span><span class="sp"></span><button class="mini" data-gotab="akad">rincian ›</button></h2>
   <div class="twb"><div class="prog"><i style="width:${pct}%"></i></div><b>${dn} dari ${T.length} selesai</b></div>
   <div class="twb sm"><div class="prog y"><i style="width:${TM.length?Math.round(tdn/TM.length*100):0}%"></i></div><span>Target bulan ini: ${tdn} dari ${TM.length} tercapai</span></div>`}

/* ---------------- APLIKASI ---------------- */
function renderApps(){
  const L=(window.DPA?DPA.load():[]).filter(a=>!/\/coba\/?$/.test(a.url||""));
  $("#sApps").innerHTML=`<h2><img class="hi" src="img/i_apps.png" alt=""><span class="ht">Aplikasi Ku</span><span class="sp"></span><a class="mini" href="../lama/" style="font:800 12.5px Nunito;color:var(--lilacD)">Dashboard lama ↗</a></h2>
   <div class="apps">${L.map(a=>`<a class="app" href="${esc(a.url)}" data-app="${esc(a.url)}"><span class="ic">${a.img?`<img src="${esc(a.img)}" alt="" loading="lazy">`:esc(a.icon||"🔗")}</span><span>${esc(a.name)}</span></a>`).join("")}</div>`;
}

/* ---------------- PINDAH APLIKASI (tanpa keluar) ---------------- */
const AV={el:null,frames:new Map(),cur:null};
const appList=()=>(window.DPA?DPA.load():[]).filter(a=>a.url&&!/\/coba\/?$/.test(a.url));
const sameOrigin=u=>{try{return new URL(u,location.href).origin===location.origin}catch(e){return false}};
function appIc(a){return a.img?`<img src="${esc(a.img)}" alt="">`:`<span>${esc(a.icon||"🔗")}</span>`}
function openApp(url,push=true){
  const L=appList();const a=L.find(x=>x.url===url)||{name:url,url};
  if(!sameOrigin(url)){window.open(url,"_blank","noopener");return}
  if(!AV.el){AV.el=document.createElement("div");AV.el.className="appv";AV.el.innerHTML=`<div class="appv-bar"><button class="appv-home" data-avhome title="Kembali ke Devy's Planner"><img src="icon-192.png?v=2" alt=""><span>Planner</span></button><div class="appv-list" id="avList"></div><button class="appv-x" data-avnew title="Buka di tab baru">↗</button></div><div class="appv-body" id="avBody"></div>`;document.body.appendChild(AV.el)}
  $("#avList").innerHTML=L.map(x=>`<button class="${x.url===url?"on":""}" data-avgo="${esc(x.url)}" title="${esc(x.name)}">${appIc(x)}<span>${esc(x.name)}</span></button>`).join("");
  let f=AV.frames.get(url);
  if(!f){f=document.createElement("iframe");f.src=url;f.setAttribute("allow","clipboard-read; clipboard-write; fullscreen; microphone; camera");$("#avBody").appendChild(f);AV.frames.set(url,f);
    if(AV.frames.size>5){const [k,v]=AV.frames.entries().next().value;if(k!==url){v.remove();AV.frames.delete(k)}}}
  AV.frames.forEach((v,k)=>v.style.display=k===url?"block":"none");
  AV.cur=url;AV.el.style.display="flex";document.body.classList.add("appv-on");
  const on=$("#avList .on");if(on)on.scrollIntoView({block:"nearest",inline:"center"});
  if(push){try{history.pushState({app:url},"","#app")}catch(e){}}
}
function closeApp(back=true){if(!AV.el||AV.el.style.display==="none")return;AV.el.style.display="none";document.body.classList.remove("appv-on");AV.cur=null;if(back&&history.state&&history.state.app){try{history.back()}catch(e){}}}
window.go=window.go||(o=>closeApp()); /* tombol "beranda" Teacher Dev & Kurikulum */
window.addEventListener("popstate",e=>{if(e.state&&e.state.app)openApp(e.state.app,false);else closeApp(false)});
document.addEventListener("click",e=>{const t=e.target;
  const ap=t.closest&&t.closest("a[data-app]");if(ap&&!e.ctrlKey&&!e.metaKey){e.preventDefault();openApp(ap.dataset.app);return}
  const go=t.closest&&t.closest("[data-avgo]");if(go){openApp(go.dataset.avgo,false);try{history.replaceState({app:go.dataset.avgo},"","#app")}catch(x){}return}
  if(t.closest&&t.closest("[data-avhome]")){closeApp();return}
  if(t.closest&&t.closest("[data-avnew]")){if(AV.cur)window.open(AV.cur,"_blank","noopener");return}
},true);

/* ---------------- POMODORO ---------------- */
const P={mode:"fokus",left:25*60,run:false,end:0,n:0};
try{Object.assign(P,JSON.parse(localStorage.getItem("dp-pomo")||"{}"))}catch(e){}
const savePomo=()=>{try{localStorage.setItem("dp-pomo",JSON.stringify(P))}catch(e){}};
function pomoLeft(){return P.run?Math.max(0,Math.round((P.end-Date.now())/1000)):P.left}
function renderPomo(){const el=$("#pomo");if(!el)return;const l=pomoLeft();
  el.innerHTML=`<span style="font-size:22px">🍅</span><span class="t">${pad(Math.floor(l/60))}:${pad(l%60)}</span><span class="m">${P.mode==="fokus"?"Fokus 25 menit":"Istirahat 5 menit"}<br>${P.n} sesi hari ini</span>
   <button data-pomo="go">${P.run?"⏸":"▶"}</button><button data-pomo="reset" title="Ulang">↺</button>`}
setInterval(()=>{if(!P.run)return;const l=pomoLeft();if(l<=0){P.run=false;if(P.mode==="fokus"){P.n++;P.mode="rehat";P.left=5*60;notify("🍅 Sesi fokus selesai","Waktunya istirahat 5 menit.")}else{P.mode="fokus";P.left=25*60;notify("🍅 Istirahat selesai","Yuk lanjut fokus lagi.")}savePomo()}renderPomo()},1000);

/* ---------------- render semua ---------------- */
if(!window.__kasLoaded){window.__kasLoaded=1;const ks=document.createElement("script");ks.src="js/kas.js?v="+(window.PDV_V||1);document.body.appendChild(ks)}
function renderAll(){if(!ready.p)return;renderKuliah();renderKantong();renderHari();renderKal();renderTodo();renderRekap();renderTarget();renderHabit();updUndo();if(arsipDraw)arsipDraw();if(rekapDraw)rekapDraw()}
let rT=null;const soon=()=>{clearTimeout(rT);rT=setTimeout(()=>{const a=document.activeElement;if(a&&a.matches(".row-add input"))return soon();renderAll();if($("#q").value)search()},60)};

/* ---------------- FORM agenda/tugas ---------------- */
function openForm(it,def={}){
  if(it&&!def.raw&&it.kind==="agenda"&&it.mk&&it.dari==="jadwal kuliah"&&!/-ujian-/.test(it.id))return openPertemuan(it);
  const old=it?clone(it):null;
  let o=it?clone(it):{id:uid(),kind:def.kind||"agenda",title:def.title||"",cat:def.cat||"pribadi",date:def.date||today(),start:"",end:"",repeat:"none",days:[],until:"",remind:0,notes:"",q:def.q||2,prio:"",done:false,mk:def.mk||""};
  o.cat=normCat(o.cat);if(o.kind==="tugas"&&!o.q)o.q=qOf(o);
  if(!it){o.toTd=o.cat==="ipa";o.toWk=o.cat==="wakasek"}
  const bg=document.createElement("div");bg.className="bg";document.body.appendChild(bg);
  const close=()=>bg.remove();
  const draw=()=>{
    const rep=o.kind==="agenda"&&o.repeat!=="none";
    bg.innerHTML=`<div class="sheet"><h2>${it?"Ubah":"Tambah"} ${o.kind==="tugas"?"tugas":"agenda"}</h2>
    <label class="f">Judul<input id="fT" value="${esc(o.title)}" placeholder="mis. Rapat MGMP IPA"></label>
    <div class="f">Jenis<div class="seg" id="fK"><button type="button" data-v="agenda" class="${o.kind==="agenda"?"on":""}">📅 Agenda (ada jam/acara)</button><button type="button" data-v="tugas" class="${o.kind==="tugas"?"on":""}">✅ Tugas (dicentang)</button></div></div>
    <div class="f">Kategori<div class="seg cat" id="fC">${Object.entries(CATS).map(([k,c])=>`<button type="button" data-v="${k}" class="${o.cat===k?"on":""}" style="--cc:${c.hex}">${c.n}</button>`).join("")}</div></div>
    ${o.cat==="s2"&&o.kind==="tugas"?`<label class="f">Mata kuliah<select id="fMk"><option value="">–</option>${MKL().map(([k,n])=>`<option value="${k}" ${o.mk===k?"selected":""}>${n}</option>`).join("")}</select></label>`:""}
    ${o.kind==="tugas"?`<div class="f2"><label class="f">Mulai<input type="date" id="fTS" value="${esc(o.mulai||o.date)}"></label><label class="f">Selesai <small style="display:inline;font-weight:700">(kalau lebih dari sehari)</small><input type="date" id="fTE" value="${esc(o.mulai?o.date:"")}"></label></div>`:""}
    <div class="f2">${o.kind==="tugas"?"":`<label class="f">Tanggal<input type="date" id="fD" value="${esc(o.date)}"></label>`}
      ${o.kind==="agenda"?`<label class="f">Ulangi<select id="fR"><option value="none" ${o.repeat==="none"?"selected":""}>Tidak</option><option value="daily" ${o.repeat==="daily"?"selected":""}>Setiap hari</option><option value="weekly" ${o.repeat==="weekly"?"selected":""}>Setiap minggu</option></select></label>`:`<label class="f">Jam (opsional)<input type="time" id="fS" value="${esc(o.start||"")}"></label>`}</div>
    ${o.kind==="agenda"?`<div class="f2"><label class="f">Mulai<input type="time" id="fS" value="${esc(o.start||"")}"></label><label class="f">Selesai<input type="time" id="fE" value="${esc(o.end||"")}"></label></div>`:""}
    ${o.kind==="agenda"&&o.repeat==="none"?`<label class="f">Sampai tanggal (kalau lebih dari sehari)<input type="date" id="fED" value="${esc(o.endDate||"")}"></label>`:""}
    ${o.kind==="agenda"&&o.repeat==="weekly"?`<div class="f">Hari<div class="seg" id="fDays">${[1,2,3,4,5,6,0].map(d=>`<button type="button" data-v="${d}" class="${(o.days||[]).includes(d)?"on":""}">${HR[d]}</button>`).join("")}</div></div>`:""}
    ${rep?`<label class="f">Berulang sampai (opsional)<input type="date" id="fU" value="${esc(o.until||"")}"></label>`:""}
    ${o.kind==="tugas"?`<div class="f">Kuadran<div class="seg q" id="fQ">${QUADS.map(q=>`<button type="button" data-v="${q.id}" class="${qOf(o)===q.id?"on":""}" style="--qd:${q.d};--qt:${q.x}">${q.t}</button>`).join("")}</div></div>`:""}
    <label class="f">Pengingat<select id="fRm">${[[0,"Tidak ada"],[10,"10 menit sebelum"],[30,"30 menit sebelum"],[60,"1 jam sebelum"],[1440,"1 hari sebelum"]].map(([v,l])=>`<option value="${v}" ${+o.remind===v?"selected":""}>${l}</option>`).join("")}</select></label>
    <label class="f">Catatan<textarea id="fN" rows="2">${esc(o.notes||"")}</textarea></label>
    <div class="integ"><b style="font:800 12.5px Nunito;color:var(--lilacD)">Otomatis masuk juga ke:</b>
      <label style="opacity:.75"><input type="checkbox" checked disabled> 🗓️ Planner Devy <small style="display:inline">(selalu)</small></label>
      <label><input type="checkbox" id="iTd" ${o.toTd?"checked":""} ${rep?"disabled":""}> 🔬 Kalender Teacher Dev</label>
      <label><input type="checkbox" id="iWk" ${o.toWk?"checked":""} ${rep?"disabled":""}> 🏫 Kalender Akademik (Sistem Kurikulum)</label>
      <small>${rep?"Agenda berulang hanya masuk ke Planner Devy.":"Kategori IPA otomatis dicentang Teacher Dev, kategori Wakasek otomatis dicentang Kurikulum."}</small></div>
    <div class="acts">${it?`<button type="button" class="btn r" id="fDel">🗑 Hapus</button>`:""}<span class="sp"></span><button type="button" class="btn l" id="fX">Batal</button><button type="button" class="btn" id="fOk">Simpan</button></div></div>`;
    const t=bg.querySelector("#fT");if(!it&&!o.title)setTimeout(()=>t.focus(),50);
  };
  const read=()=>{const g=id=>bg.querySelector(id);
    if(g("#fT"))o.title=g("#fT").value;if(g("#fD"))o.date=g("#fD").value;
    if(g("#fTS")){const a=g("#fTS").value,b=g("#fTE").value;if(b&&a&&b>a){o.mulai=a;o.date=b}else{o.mulai="";o.date=a||b}}if(g("#fS"))o.start=g("#fS").value;if(g("#fE"))o.end=g("#fE").value;
    if(g("#fR"))o.repeat=g("#fR").value;if(g("#fU"))o.until=g("#fU").value;if(g("#fED"))o.endDate=g("#fED").value;if(g("#fMk"))o.mk=g("#fMk").value;
    if(g("#fRm"))o.remind=+g("#fRm").value;if(g("#fN"))o.notes=g("#fN").value;if(g("#iTd"))o.toTd=g("#iTd").checked;if(g("#iWk"))o.toWk=g("#iWk").checked};
  draw();
  bg.addEventListener("change",e=>{if(e.target.id==="fR"){read();if(o.repeat==="weekly"&&!(o.days||[]).length)o.days=[parseD(o.date).getDay()];draw()}});
  bg.addEventListener("click",async e=>{
    if(e.target===bg){close();return}
    const b=e.target.closest("button");if(!b)return;
    if(b.closest("#fK")){read();o.kind=b.dataset.v;if(o.kind==="tugas"&&!o.q)o.q=2;draw();return}
    if(b.closest("#fC")){read();const was=o.cat;o.cat=b.dataset.v;if(!it){if(o.cat==="ipa")o.toTd=true;else if(was==="ipa")o.toTd=false;if(o.cat==="wakasek")o.toWk=true;else if(was==="wakasek")o.toWk=false}draw();return}
    if(b.closest("#fQ")){read();o.q=+b.dataset.v;o.prio=o.q===1?"tinggi":"";draw();return}
    if(b.closest("#fDays")){read();const d=+b.dataset.v;o.days=(o.days||[]).includes(d)?o.days.filter(x=>x!==d):[...(o.days||[]),d];draw();return}
    if(b.id==="fX"){close();return}
    if(b.id==="fDel"){close();await delItem(old);return}
    if(b.id==="fOk"){read();o.title=o.title.trim();if(!o.title){bg.querySelector("#fT").focus();return}if(!o.date){const f=bg.querySelector("#fD")||bg.querySelector("#fTS");if(f)f.focus();return}
      if(o.kind==="agenda"){delete o.q;delete o.mulai;if(o.repeat!=="weekly")o.days=[];if(o.repeat==="none")o.until="";else{o.toTd=false;o.toWk=false;o.endDate=""}if(o.endDate&&o.endDate<=o.date)o.endDate=""}
      else{o.end="";o.repeat="none";o.days=[];o.until="";o.endDate="";o.prio=qOf(o)===1?"tinggi":(o.prio==="tinggi"?"":o.prio||"");o.done=!!o.done}
      const now=new Date().toISOString();o.updatedAt=now;o.createdAt=o.createdAt||now;
      close();await saveItem(o,old,(it?"ubah ":"tambah ")+o.title);return}
  });
}

/* ---------------- ARSIP TUGAS ---------------- */
let arsipDraw=null;
function openArsip(){
  const bg=document.createElement("div");bg.className="bg";document.body.appendChild(bg);let q="";
  bg.innerHTML=`<div class="sheet"><h2>🗃️ Arsip tugas selesai</h2>
    <input type="search" id="aQ" class="aq" placeholder="Cari tugas yang sudah selesai…" autocomplete="off">
    <div class="results" id="aL"></div>
    <div class="empty" style="font-size:12px">Urut dari tanggal selesai terbaru. Hapus centang untuk mengembalikan tugas ke To-Do.</div>
    <div class="acts"><span class="sp"></span><button type="button" class="btn l" id="aX">Tutup</button></div></div>`;
  arsipDraw=()=>{const L=items.filter(i=>i.kind==="tugas"&&i.done&&(!q||String(i.title).toLowerCase().includes(q)||catOf(i).n.toLowerCase().includes(q)))
      .sort((a,b)=>(b.doneAt||b.date||"").localeCompare(a.doneAt||a.date||"")||byTime(a,b));
    let h="",last=null;
    for(const i of L){const d=i.doneAt||i.date||"";if(d!==last){h+=`<div class="sec-h">${d?"Selesai "+fmtLong(d):"Tanpa tanggal"}</div>`;last=d}h+=itRow(i,{date:true,noTime:true})}
    bg.querySelector("#aL").innerHTML=h||`<div class="empty">${q?"Tidak ditemukan.":"Belum ada tugas yang selesai."}</div>`};
  arsipDraw();
  bg.querySelector("#aQ").addEventListener("input",e=>{q=e.target.value.trim().toLowerCase();arsipDraw()});
  bg.addEventListener("click",e=>{if(e.target===bg||e.target.id==="aX"){bg.remove();arsipDraw=null}});
}

/* ---------------- ATUR LIBUR & CUTI ---------------- */
function openKal(){
  const bg=document.createElement("div");bg.className="bg";document.body.appendChild(bg);
  const draw=()=>{const K=kal||KAL_DEF;const L=(K.ranges||[]).slice().sort((a,b)=>a.mulai.localeCompare(b.mulai));
    bg.innerHTML=`<div class="sheet"><h2>⚙️ Atur libur & cuti</h2>
    <div class="f">Hari kuliah<div class="seg" id="kK">${[1,2,3,4,5,6,0].map(d=>`<button type="button" data-v="${d}" class="${(K.kuliah||[]).includes(d)?"on":""}">${HR[d]}</button>`).join("")}</div></div>
    <div class="sec-h">Libur sekolah, cuti & acara</div>
    ${L.map(r=>`<div class="it" style="cursor:default"><span class="tm">${RJ[r.jenis].i}</span><div class="bd"><div class="tt">${esc(r.nama)}</div><div class="mt">${fmtShort(r.mulai)}${r.sampai&&r.sampai!==r.mulai?" – "+fmtShort(r.sampai)+" "+r.sampai.slice(0,4):" "+r.mulai.slice(0,4)} · ${RJ[r.jenis].n}</div></div><button class="x" data-rdel="${esc(r.id)}">✕</button></div>`).join("")||`<div class="empty">Belum ada.</div>`}
    <div class="integ" style="border-style:solid"><b style="font:800 12.5px Nunito;color:var(--lilacD)">＋ Tambah</b>
      <label class="f">Nama<input id="rN" placeholder="mis. Libur semester genap"></label>
      <div class="f2"><label class="f">Mulai<input type="date" id="rA"></label><label class="f">Sampai<input type="date" id="rB"></label></div>
      <label class="f">Jenis<select id="rJ">${Object.entries(RJ).map(([k,v])=>`<option value="${k}">${v.i} ${v.n}</option>`).join("")}</select></label>
      <button type="button" class="btn" id="rOk">Simpan</button></div>
    <div class="empty" style="font-size:12px">Libur nasional, cuti bersama (SKB 3 Menteri), dan hari besar keagamaan sudah otomatis.</div>
    <div class="acts"><span class="sp"></span><button type="button" class="btn l" id="kX">Tutup</button></div></div>`};
  draw();
  const save=async(nk,label)=>{await tx(label,()=>w("dp_kal/aturan",nk));kal=nk;draw();renderAll()};
  bg.addEventListener("click",async e=>{if(e.target===bg||e.target.id==="kX"){bg.remove();return}
    const K=clone(kal||KAL_DEF);
    const kb=e.target.closest("#kK button");if(kb){const d=+kb.dataset.v;K.kuliah=(K.kuliah||[]).includes(d)?K.kuliah.filter(x=>x!==d):[...(K.kuliah||[]),d];await save(K,"ubah hari kuliah");return}
    const rd=e.target.closest("[data-rdel]");if(rd){const r=K.ranges.find(x=>x.id===rd.dataset.rdel);K.ranges=K.ranges.filter(x=>x.id!==rd.dataset.rdel);await save(K,"hapus "+(r?r.nama:""));return}
    if(e.target.id==="rOk"){const n=bg.querySelector("#rN").value.trim();let a=bg.querySelector("#rA").value,b=bg.querySelector("#rB").value||a;if(!n||!a)return;if(b<a)[a,b]=[b,a];
      K.ranges=[...(K.ranges||[]),{id:uid(),nama:n,mulai:a,sampai:b,jenis:bg.querySelector("#rJ").value}];await save(K,"tambah "+n)}});
}

/* ---------------- CARI ---------------- */
let sBg=null;
function search(){
  const q=$("#q").value.trim().toLowerCase();if(!q){if(sBg){sBg.remove();sBg=null}return}
  const hit=s=>String(s||"").toLowerCase().includes(q);
  const I=items.filter(i=>hit(i.title)||hit(i.notes)||hit(catOf(i).n)).sort((a,b)=>(b.date||"").localeCompare(a.date||"")).slice(0,40);
  const T=targets.filter(t=>hit(t.title));
  const SC=[...wkAg.filter(a=>!String(a.id).startsWith("dp-")&&hit(a.kegiatan)).map(a=>({t:a.kegiatan,start:a.mulai,end:a.selesai,src:"🏫 Kalender Akademik"})),...tdEv.filter(a=>!String(a.id).startsWith("dp-")&&hit(a.judul)).map(a=>({t:a.judul,start:a.mulai,end:a.selesai,src:"🔬 Teacher Dev"}))];
  if(!sBg){sBg=document.createElement("div");sBg.className="bg";sBg.style.alignItems="flex-start";sBg.style.paddingTop="80px";document.body.appendChild(sBg);
    sBg.addEventListener("click",e=>{if(e.target===sBg){$("#q").value="";search()}})}
  sBg.innerHTML=`<div class="sheet"><h2>🔍 “${esc(q)}”</h2><div class="results">
    ${I.length?`<div class="sec-h">Agenda & tugas (${I.length})</div>`+I.map(i=>itRow(i,{date:true})).join(""):""}
    ${SC.length?`<div class="sec-h">Kalender sekolah</div>`+SC.map(e=>`<div class="it sch"><span class="tm">${fmtShort(e.start)}</span><div class="bd"><div class="tt">${esc(e.t)}</div><div class="mt"><span class="chip sch">${e.src}</span></div></div></div>`).join(""):""}
    ${T.length?`<div class="sec-h">Target</div>`+T.map(t=>`<div class="it" style="cursor:default"><span class="tm">${esc(t.month)}</span><div class="bd"><div class="tt">${t.done?"✓ ":""}${esc(t.title)}</div></div></div>`).join(""):""}
    ${!I.length&&!T.length&&!SC.length?`<div class="empty">Tidak ditemukan.</div>`:""}</div>
    <div class="acts"><span class="sp"></span><button class="btn l" data-sclose>Tutup</button></div></div>`;
}
$("#q").addEventListener("input",search);
$("#q").addEventListener("keydown",e=>{if(e.key==="Escape"){e.target.value="";search()}});

/* ---------------- event global ---------------- */
if($("#quick"))$("#quick").onsubmit=e=>{e.preventDefault();const t=$("#qi").value.trim();$("#qi").value="";
  let kind="agenda";if(/^(tugas|todo|to-do|kerjakan|buat|kirim|siapkan|selesaikan)\b/i.test(t))kind="tugas";
  let cat="pribadi";if(/\b(ipa|9h|9i|9j|kelas 9|mengajar|lkpd|modul|siswa)\b/i.test(t))cat="ipa";else if(/\b(rapat|kurikulum|wakasek|mgmp|guru|asesmen|asts|asas|sk|supervisi|jadwal pelajaran)\b/i.test(t))cat="wakasek";
  else if(/\b(kuliah|s2|tesis|makalah|dosen|uhamka|presentasi)\b/i.test(t))cat="s2";else if(/\b(gym|zumba|pt|olahraga|lari|senam)\b/i.test(t))cat="sport";
  else if(/\b(tahsin|kajian|ngaji|puasa|hafalan|murojaah)\b/i.test(t))cat="religi";
  const mkm=t.match(/\b(mpk|mp|fst|aik|epp|msdm)\b/i);const mk=mkm?mkm[1].toLowerCase():"";if(mk)cat="s2";
  openForm(null,{title:t,kind,cat,mk,date:S.tab==="kal"?S.sel:today()})};

document.addEventListener("click",async e=>{
  const t=e.target;
  if(t.closest("[data-sclose]")){$("#q").value="";search();return}
  if(t.closest("[data-kalset]")){openKal();return}
  if(t.closest("[data-s2new]")){openS2(null);return}
  if(t.closest("[data-semnew]")){openSem(null);return}
  {const se=t.closest("[data-semedit]");if(se){openSem(se.dataset.semedit);return}}
  const s2e=t.closest("[data-s2edit]");if(s2e){const it=items.find(x=>x.id===s2e.dataset.s2edit);if(it)openS2(it);return}
  const s2m=t.closest("[data-s2mk]");if(s2m){S2F.mk=s2m.dataset.s2mk;renderKantong();return}
  const lu=t.closest("[data-luar]");if(lu){const it=items.find(x=>x.id===lu.dataset.luar);if(!it)return;const j=+lu.dataset.j;const L=(it.luaran||[]).map((x,k)=>k===j?{...x,d:!x.d}:x);const done=L.every(x=>x.d);
    await saveItem({...it,luaran:L,done,doneAt:done?(it.doneAt||today()):""},it,(L[j].d?"✓ ":"batal ")+L[j].n+" · "+it.title);return}
  const gt=t.closest("[data-gotab]");if(gt){setTab(gt.dataset.gotab);renderIbadah();return}
  const ia=t.closest("[data-ibadd]");if(ia){const id=uid();await tx("tambah ibadah "+ia.dataset.ibadd,()=>w("dp_habit/"+id,{name:ia.dataset.ibadd,emoji:ia.dataset.em||"🤲",jenis:"ibadah",log:{},order:Date.now(),createdAt:new Date().toISOString()}));return}
  if(t.closest("[data-arsip]")){openArsip();return}
  if(t.closest("[data-obat]")){openObat();return}
  {const sh=t.closest("[data-sehat]");if(sh){openSehat(sh.dataset.sehat||null);return}}
  {const ot=t.closest("[data-otog]");if(ot){await obatTog(ot.dataset.otog,ot.dataset.slot,ot.dataset.d);return}
   const op=t.closest("[data-operlu]");if(op){await obatPerlu(op.dataset.operlu,op.dataset.d);return}}
  {const rk=t.closest("[data-rekap]");if(rk){openRekap(rk.dataset.rekap);return}}
  if(t.matches("[data-cek]")){e.stopPropagation();await toggleCek(t.dataset.cekd,t.dataset.cek,t.checked);return}
  if(t.matches("[data-done]")){e.stopPropagation();await toggleDone(t.dataset.done,t.checked);return}
  const ad=t.closest("[data-add]");if(ad){openForm(null,{cat:ad.dataset.cat||undefined,kind:ad.dataset.add,date:ad.dataset.date||(ad.dataset.add==="tugas"?today():S.sel),q:+ad.dataset.q||2});return}
  const day=t.closest("[data-day]");if(day){S.sel=day.dataset.day;const d=parseD(S.sel);S.view={y:d.getFullYear(),m:d.getMonth()};renderKal();renderPrio();return}
  if(t.closest("[data-prio-today]")){const d=new Date();S.sel=today();S.view={y:d.getFullYear(),m:d.getMonth()};renderKal();renderPrio();return}
  const cn=t.closest("[data-cnav]");if(cn){const n=+cn.dataset.cnav;if(!n){const d=new Date();S.view={y:d.getFullYear(),m:d.getMonth()};S.sel=today()}else{let {y,m}=S.view;m+=n;if(m<0){m=11;y--}if(m>11){m=0;y++}S.view={y,m}}renderKal();renderPrio();return}
  const tn=t.closest("[data-tnav]");if(tn){const [y,m]=S.tMonth.split("-").map(Number);const d=new Date(y,m-1+(+tn.dataset.tnav),1);S.tMonth=d.getFullYear()+"-"+pad(d.getMonth()+1);renderTarget();return}
  if(t.matches("[data-tdone]")){const x=targets.find(z=>z.id===t.dataset.tdone);if(x)await tx((t.checked?"tercapai: ":"belum: ")+x.title,()=>w("dp_target/"+x.id,{...strip(x),done:t.checked}));return}
  const tdl=t.closest("[data-tdel]");if(tdl){const x=targets.find(z=>z.id===tdl.dataset.tdel);if(x)await tx("hapus target "+x.title,()=>w("dp_target/"+x.id,null));return}
  const te=t.closest("[data-tedit]");if(te){const x=targets.find(z=>z.id===te.dataset.tedit);if(!x)return;const v=prompt("Ubah target:",x.title);if(v&&v.trim()&&v.trim()!==x.title)await tx("ubah target",()=>w("dp_target/"+x.id,{...strip(x),title:v.trim()}));return}
  const ht=t.closest("[data-htog]");if(ht&&!ht.disabled){const h=habits.find(z=>z.id===ht.dataset.htog);if(!h)return;const ds=ht.dataset.d;const log={...(h.log||{})};if(log[ds])delete log[ds];else log[ds]=1;
    await tx((log[ds]?"✓ ":"batal ")+h.name,()=>w("dp_habit/"+h.id,{...strip(h),log}));return}
  const hd=t.closest("[data-hdel]");if(hd){const h=habits.find(z=>z.id===hd.dataset.hdel);if(h)await tx("hapus kebiasaan "+h.name,()=>w("dp_habit/"+h.id,null));return}
  const he=t.closest("[data-hedit]");if(he){const h=habits.find(z=>z.id===he.dataset.hedit);if(!h)return;const v=prompt("Ubah nama kebiasaan:",h.name);if(v&&v.trim()&&v.trim()!==h.name)await tx("ubah kebiasaan",()=>w("dp_habit/"+h.id,{...strip(h),name:v.trim()}));return}
  const pm=t.closest("[data-pomo]");if(pm){if(pm.dataset.pomo==="go"){if(P.run){P.left=pomoLeft();P.run=false}else{P.run=true;P.end=Date.now()+P.left*1000}}else{P.run=false;P.left=P.mode==="fokus"?25*60:5*60}savePomo();renderPomo();return}
  const row=t.closest(".it[data-id]");if(row&&!t.closest("input")){const it=items.find(x=>x.id===row.dataset.id);if(it){if(sBg){$("#q").value="";search()}openForm(it)}}
});
const strip=x=>{const {id,...b}=x;return b};
document.addEventListener("change",e=>{if(e.target.id==="s2st"){S2F.st=e.target.value;renderKantong()}});
document.addEventListener("submit",async e=>{
  if(e.target.id==="tAdd"){e.preventDefault();const v=$("#tIn").value.trim();if(!v)return;const cat=$("#tCat").value;const id=uid();
    await tx("tambah target "+v,()=>w("dp_target/"+id,{title:v,month:S.tMonth,cat,done:false,createdAt:new Date().toISOString()}));setTimeout(()=>{const i=$("#tIn");if(i)i.focus()},120)}
  if(e.target.id==="ibAdd"){e.preventDefault();const v=$("#ibIn").value.trim();if(!v)return;const id=uid();await tx("tambah ibadah "+v,()=>w("dp_habit/"+id,{name:v,emoji:"🤲",jenis:"ibadah",log:{},order:Date.now(),createdAt:new Date().toISOString()}))}
  if(e.target.id==="hAdd"){e.preventDefault();const v=$("#hIn").value.trim();if(!v)return;const em=$("#hEm").value.trim()||"⭐";const id=uid();
    await tx("tambah kebiasaan "+v,()=>w("dp_habit/"+id,{name:v,emoji:em,jenis:"umum",log:{},order:Date.now(),createdAt:new Date().toISOString()}))}
});
/* seret antar kuadran */
let dragId=null;
document.addEventListener("dragstart",e=>{const r=e.target.closest&&e.target.closest(".it[data-id]");if(r){dragId=r.dataset.id;e.dataTransfer.effectAllowed="move"}});
document.addEventListener("dragover",e=>{const q=e.target.closest&&e.target.closest(".quad");if(q&&dragId){e.preventDefault();document.querySelectorAll(".quad.over").forEach(x=>x!==q&&x.classList.remove("over"));q.classList.add("over")}});
document.addEventListener("dragleave",e=>{const q=e.target.closest&&e.target.closest(".quad");if(q&&!q.contains(e.relatedTarget))q.classList.remove("over")});
document.addEventListener("drop",async e=>{const q=e.target.closest&&e.target.closest(".quad");if(!q||!dragId)return;e.preventDefault();q.classList.remove("over");
  const it=items.find(x=>x.id===dragId);dragId=null;const nq=+q.dataset.q;if(!it||qOf(it)===nq)return;
  await saveItem({...it,q:nq,prio:nq===1?"tinggi":(it.prio==="tinggi"?"":it.prio||"")},it,"pindah ke "+QUADS[nq-1].t)});

/* ---------------- pengingat & notifikasi ---------------- */
function notify(title,body){toast(title+" — "+body);
  if("Notification" in window&&Notification.permission==="granted"){
    navigator.serviceWorker&&navigator.serviceWorker.getRegistration?navigator.serviceWorker.getRegistration().then(r=>{if(r)r.showNotification(title,{body,icon:"icon-192.png",badge:"favicon.png"});else new Notification(title,{body,icon:"icon-192.png"})}).catch(()=>{}):new Notification(title,{body})}}
const updNotif=()=>{const b=$("#notifBtn");if(!("Notification" in window)){b.style.display="none";return}b.style.opacity=Notification.permission==="granted"?1:.55;b.title=Notification.permission==="granted"?"Notifikasi aktif (selama aplikasi terbuka)":"Aktifkan notifikasi pengingat"};
$("#notifBtn").onclick=async()=>{if(!("Notification" in window))return;if(Notification.permission==="granted"){toast("Notifikasi sudah aktif. Pengingat muncul selama Devy's Planner terbuka (boleh di latar belakang).");return}
  const r=await Notification.requestPermission();updNotif();toast(r==="granted"?"Notifikasi aktif 🔔":"Notifikasi tidak diizinkan di browser ini.")};
updNotif();
const shown=new Set(JSON.parse(sessionStorage.getItem("dp-shown")||"[]"));
function checkRem(){const now=new Date();
  for(let k=0;k<2;k++){const ds=ymd(addDays(now,k));
    for(const it of items){const rm=it.batal?0:(+it.remind||0);if(!rm||!(it.kind==="tugas"?it.date===ds:occursOn(it,ds))||(it.kind==="tugas"&&it.done))continue;
      const [h,m]=(it.start||(it.kind==="tugas"?"23:59":"07:00")).split(":").map(Number);const at=parseD(ds);at.setHours(h,m,0,0);
      const key=it.id+"|"+ds;if(shown.has(key))continue;
      if(now>=new Date(at-rm*60000)&&now<at){shown.add(key);sessionStorage.setItem("dp-shown",JSON.stringify([...shown]));
        notify((it.kind==="tugas"?"⏰ Tenggat: ":"📅 ")+it.title,(it.start?"Pukul "+it.start+" · ":"")+fmtShort(ds))}}}}
setInterval(checkRem,30000);

/* ---------------- salin to-do dari dashboard lama (sekali) ---------------- */
async function migrateOld(){
  if(localStorage.getItem("dp-migr-todo-v1"))return;
  let old=[];try{old=JSON.parse(localStorage.getItem("dashboard-devy-todo-v1")||"[]")}catch(e){}
  if(!Array.isArray(old)||!old.length){localStorage.setItem("dp-migr-todo-v1","0");return}
  let n=0;const now=new Date().toISOString();
  for(const t of old){if(!t||!t.text)continue;const id="dt-"+t.id;const ex=await db.doc("planner/"+id).get();if(ex.exists)continue;
    await db.doc("planner/"+id).set({kind:"tugas",title:String(t.text),cat:"pribadi",date:t.due||t.doneAt||today(),start:"",remind:0,
      notes:t.start&&t.start!==t.due?"Mulai "+fmtShort(t.start):"",q:+t.q||2,prio:+t.q===1?"tinggi":"",done:!!t.done,doneAt:t.doneAt||"",dari:"dashboard lama",createdAt:now,updatedAt:now});n++}
  localStorage.setItem("dp-migr-todo-v1",String(n));
  if(n)setTimeout(()=>toast(`${n} to-do dari dashboard lama sudah disalin ke sini (dashboard lama tetap utuh).`),1500);
}

/* ---------------- OBAT (daftar & checklist minum) ----------------
   dp_obat/<id>      : {nama,dosis,slot:[pagi|siang|malam],makan:sebelum|sesudah|"",jenis:harian|mingguan|perlu,hari,maks,catatan,aktif,order}
   dp_obatlog/<tgl>  : {"<id>|<slot>":1, "<id>|perlu":jumlah}
   dp_obatset/aturan : {jam:{pagi,siang,malam},ingat:bool,seeded:1}                                  */
let obat=[],obatLog={},obatSet=null,obatReady={o:0,s:0};
const SLOT=[["pagi","Pagi","🌅"],["siang","Siang","☀️"],["malam","Malam","🌙"]];
const OBAT_AWAL=[
  ["S-omovell","40 mg",["pagi","malam"],"sebelum","perlu",null,2,"2x sehari sebelum makan, kalau sakit saja"],
  ["Xigduo XR","10 mg/1000 mg",["siang"],"sesudah","harian",null,0,"1x1 setelah makan, biasanya siang"],
  ["Enzyplex FR","",["pagi","malam"],"sesudah","harian",null,0,"2x1 setelah makan"],
  ["Interlac chew tablet","",["pagi","malam"],"sesudah","harian",null,0,"2x1 setelah makan"],
  ["Tensivask","10 mg",["pagi"],"","harian",null,0,"1x1"],
  ["Q-ten Com","",["pagi"],"","harian",null,0,"1x1"],
  ["FG Troches","",["pagi","siang","malam"],"","harian",null,0,"3x1"],
  ["Rhinos","",["pagi","malam"],"","harian",null,0,"2x1"],
  ["Memucil","600 mg",["pagi","malam"],"","harian",null,0,"2x1"],
  ["Ozempic","",["pagi"],"","mingguan",6,0,"1 minggu 1x, hari Sabtu"]];
const obatSetDef=()=>({jam:{pagi:"07:00",siang:"12:30",malam:"19:00"},ingat:false});
async function obatSeed(){if(!obatReady.o||!obatReady.s||obatSet&&obatSet.seeded)return;
  const now=Date.now();
  if(!obat.length)for(const [i,[nama,dosis,slot,makan,jenis,hari,maks,catatan]] of OBAT_AWAL.entries())await db.doc("dp_obat/o"+(now+i).toString(36)).set({nama,dosis,slot,makan,jenis,hari,maks,catatan,aktif:true,order:i});
  await db.doc("dp_obatset/aturan").set({...obatSetDef(),...(obatSet||{}),seeded:1})}
const oAktif=()=>obat.filter(o=>o.aktif!==false).sort((a,b)=>(a.order||0)-(b.order||0));
const dueOn=(o,ds)=>o.jenis==="perlu"?false:o.jenis==="mingguan"?parseD(ds).getDay()===+o.hari:true;
const oName=o=>o.nama+(o.dosis?" "+o.dosis:"");
function obatHari(ds){if(!obatReady.o)return "";const L=oAktif();if(!L.length)return "";
  const lg=obatLog[ds]||{},jam=(obatSet||obatSetDef()).jam;
  const rowsS=SLOT.map(([k,n,ic])=>{const M=L.filter(o=>dueOn(o,ds)&&(o.slot||[]).includes(k));if(!M.length)return "";
    const done=M.filter(o=>lg[o.id+"|"+k]).length;
    return `<div class="orow"><span class="ol">${ic} ${n}<small>${esc(jam[k]||"")} · ${done}/${M.length}</small></span><span class="hchips">${M.map(o=>`<button class="hchip ${lg[o.id+"|"+k]?"on":""}" data-otog="${esc(o.id)}" data-slot="${k}" data-d="${ds}" title="${esc(o.catatan||"")}">${lg[o.id+"|"+k]?"✓ ":""}${esc(o.nama)}${o.makan?`<i>${o.makan==="sebelum"?"sblm":"ssdh"} makan</i>`:""}</button>`).join("")}</span></div>`}).join("");
  const P=L.filter(o=>o.jenis==="perlu");
  const tot=L.reduce((s,o)=>s+SLOT.filter(([k])=>dueOn(o,ds)&&(o.slot||[]).includes(k)).length,0),dn=Object.keys(lg).filter(k=>!k.endsWith("|perlu")&&lg[k]).length;
  return `<div class="sec-h" style="display:flex;align-items:center;gap:6px">💊 Obat hari ini <span style="flex:1"></span><span class="tag" style="font:800 11px Nunito;background:var(--mintL);color:var(--mintD);padding:2px 8px;border-radius:99px">${Math.min(dn,tot)}/${tot}</span></div>
    <div class="obat">${rowsS}${P.length?`<div class="orow"><span class="ol">🩹 Bila perlu</span><span class="hchips">${P.map(o=>{const n=+lg[o.id+"|perlu"]||0;return `<button class="hchip ${n?"on":""}" data-operlu="${esc(o.id)}" data-d="${ds}" title="Ketuk untuk menambah, maksimal ${o.maks||1}x sehari">${esc(o.nama)} ${n}/${o.maks||1}</button>`}).join("")}</span></div>`:""}</div>`}
async function obatTog(id,slot,ds){const cur={...(obatLog[ds]||{})},k=id+"|"+slot,o=obat.find(x=>x.id===id);if(!o)return;
  if(cur[k])delete cur[k];else cur[k]=1;await tx((cur[k]?"✓ minum ":"batal ")+o.nama,()=>w("dp_obatlog/"+ds,cur))}
async function obatPerlu(id,ds){const cur={...(obatLog[ds]||{})},k=id+"|perlu",o=obat.find(x=>x.id===id);if(!o)return;
  const n=((+cur[k]||0)+1)%((o.maks||1)+1);if(n)cur[k]=n;else delete cur[k];await tx(o.nama+" "+n+"/"+(o.maks||1),()=>w("dp_obatlog/"+ds,cur))}
let obatDraw=null;
function openObat(){const bg=document.createElement("div");bg.className="bg";document.body.appendChild(bg);let edit=null;
  const draw=()=>{const L=obat.slice().sort((a,b)=>(a.order||0)-(b.order||0)),st=obatSet||obatSetDef();
    const days=[...Array(7)].map((_,i)=>ymd(addDays(new Date(),-i)));
    const pct=ds=>{const lg=obatLog[ds]||{};const tot=oAktif().reduce((s,o)=>s+SLOT.filter(([k])=>dueOn(o,ds)&&(o.slot||[]).includes(k)).length,0);const dn=Object.keys(lg).filter(k=>!k.endsWith("|perlu")).length;return tot?Math.min(100,Math.round(dn/tot*100)):null};
    const f=edit;
    bg.innerHTML=`<div class="sheet"><h2>💊 Daftar obat</h2>
      ${f?`<div class="integ" style="border-style:solid"><b style="font:800 12.5px Nunito;color:var(--lilacD)">${f.id?"Ubah obat":"Tambah obat"}</b>
        <div class="f2"><label class="f">Nama obat<input id="oN" value="${esc(f.nama||"")}"></label><label class="f">Dosis<input id="oD" value="${esc(f.dosis||"")}" placeholder="mis. 10 mg"></label></div>
        <div class="f">Jenis<div class="seg" id="oJ">${[["harian","Setiap hari"],["mingguan","Seminggu sekali"],["perlu","Bila perlu"]].map(([k,n])=>`<button type="button" data-v="${k}" class="${f.jenis===k?"on":""}">${n}</button>`).join("")}</div></div>
        ${f.jenis==="mingguan"?`<div class="f">Hari<div class="seg" id="oH">${[1,2,3,4,5,6,0].map(d=>`<button type="button" data-v="${d}" class="${+f.hari===d?"on":""}">${HR[d]}</button>`).join("")}</div></div>`:""}
        ${f.jenis==="perlu"?`<label class="f">Maksimal per hari<input id="oM" type="number" min="1" max="6" value="${esc(f.maks||1)}"></label>`:`<div class="f">Waktu minum<div class="seg" id="oS">${SLOT.map(([k,n,ic])=>`<button type="button" data-v="${k}" class="${(f.slot||[]).includes(k)?"on":""}">${ic} ${n}</button>`).join("")}</div></div>`}
        <div class="f">Aturan makan<div class="seg" id="oK">${[["","–"],["sebelum","Sebelum makan"],["sesudah","Sesudah makan"]].map(([k,n])=>`<button type="button" data-v="${k}" class="${(f.makan||"")===k?"on":""}">${n}</button>`).join("")}</div></div>
        <label class="f">Catatan<input id="oC" value="${esc(f.catatan||"")}"></label>
        <label style="display:flex;gap:6px;align-items:center;font:800 13px Nunito"><input type="checkbox" id="oA" ${f.aktif!==false?"checked":""}> Masih diminum</label>
        <div class="acts" style="margin-top:8px"><span class="sp"></span><button type="button" class="btn l" data-oc>Batal</button><button type="button" class="btn" data-ook>Simpan</button></div></div>`
      :`<div style="display:flex;justify-content:flex-end"><button type="button" class="btn" data-onew>＋ Tambah obat</button></div>`}
      <div class="results">${L.map(o=>`<div class="it" style="cursor:default;${o.aktif===false?"opacity:.5":""}"><span class="tm">💊</span><div class="bd"><div class="tt">${esc(oName(o))}</div>
        <div class="mt"><span class="chip">${o.jenis==="perlu"?"bila perlu, maks "+(o.maks||1)+"x":o.jenis==="mingguan"?"tiap "+HARI[+o.hari]:(o.slot||[]).map(s=>SLOT.find(x=>x[0]===s)[1]).join(", ")}</span>${o.makan?`<span class="chip" style="background:#fff5dc;color:#a46a00">${o.makan} makan</span>`:""}${o.aktif===false?`<span class="chip">tidak diminum</span>`:""} ${esc(o.catatan||"")}</div></div>
        <button class="x" data-oedit="${esc(o.id)}" title="Ubah">✎</button><button class="x" data-odel="${esc(o.id)}" title="Hapus">✕</button></div>`).join("")||`<div class="empty">Belum ada obat.</div>`}
      <div class="sec-h">Jam minum & pengingat</div>
      <div class="f2" style="grid-template-columns:repeat(3,1fr)">${SLOT.map(([k,n,ic])=>`<label class="f">${ic} ${n}<input type="time" data-ojam="${k}" value="${esc(st.jam[k]||"")}"></label>`).join("")}</div>
      <label style="display:flex;gap:6px;align-items:center;font:800 13px Nunito"><input type="checkbox" id="oI" ${st.ingat?"checked":""}> Ingatkan di jam minum (selama Devy's Planner terbuka, aktifkan juga 🔔)</label>
      <div class="sec-h">Riwayat 7 hari</div>
      <div class="ohist">${days.map(ds=>{const p=pct(ds);return `<div><span>${HR[parseD(ds).getDay()]}<br>${parseD(ds).getDate()}</span><i style="--p:${p==null?0:p}"></i><b>${p==null?"–":p+"%"}</b></div>`}).join("")}</div></div>
      <div class="empty" style="font-size:12px">Daftar ini catatan pribadi untuk membantu mengingat. Ikuti tetap anjuran dokter untuk dosis dan jadwalnya.</div>
      <div class="acts"><span class="sp"></span><button type="button" class="btn l" data-ox>Tutup</button></div></div>`};
  obatDraw=draw;draw();
  const rd=()=>{if(!edit)return;const g=s=>bg.querySelector(s);if(g("#oN"))edit.nama=g("#oN").value;if(g("#oD"))edit.dosis=g("#oD").value;if(g("#oC"))edit.catatan=g("#oC").value;if(g("#oM"))edit.maks=Math.max(1,+g("#oM").value||1);if(g("#oA"))edit.aktif=g("#oA").checked};
  bg.addEventListener("change",async e=>{const t=e.target;
    if(t.dataset.ojam){const st={...obatSetDef(),...(obatSet||{})};st.jam={...st.jam,[t.dataset.ojam]:t.value};await tx("ubah jam minum obat",()=>w("dp_obatset/aturan",st))}
    if(t.id==="oI"){const st={...obatSetDef(),...(obatSet||{}),ingat:t.checked};await tx(t.checked?"pengingat obat aktif":"pengingat obat mati",()=>w("dp_obatset/aturan",st))}});
  bg.addEventListener("click",async e=>{const t=e.target;if(t===bg||t.closest("[data-ox]")){bg.remove();obatDraw=null;return}
    const b=t.closest("button");if(!b)return;
    if(b.dataset.onew!=null){edit={nama:"",dosis:"",slot:["pagi"],makan:"",jenis:"harian",hari:6,maks:1,catatan:"",aktif:true};draw();return}
    if(b.dataset.oedit){edit=clone(obat.find(o=>o.id===b.dataset.oedit));draw();return}
    if(b.dataset.oc!=null){edit=null;draw();return}
    if(b.closest("#oJ")){rd();edit.jenis=b.dataset.v;draw();return}
    if(b.closest("#oH")){rd();edit.hari=+b.dataset.v;draw();return}
    if(b.closest("#oS")){rd();const k=b.dataset.v;edit.slot=(edit.slot||[]).includes(k)?edit.slot.filter(x=>x!==k):[...(edit.slot||[]),k];draw();return}
    if(b.closest("#oK")){rd();edit.makan=b.dataset.v;draw();return}
    if(b.dataset.ook!=null){rd();edit.nama=(edit.nama||"").trim();if(!edit.nama){bg.querySelector("#oN").focus();return}
      if(edit.jenis!=="perlu"&&!(edit.slot||[]).length){toast("Pilih waktu minumnya dulu");return}
      const id=edit.id||"o"+Date.now().toString(36);const data=strip({...edit,id});if(data.order==null)data.order=Date.now();
      await tx((edit.id?"ubah obat ":"tambah obat ")+edit.nama,()=>w("dp_obat/"+id,data));edit=null;draw();return}
    if(b.dataset.odel){const o=obat.find(x=>x.id===b.dataset.odel);if(o)await tx("hapus obat "+o.nama,()=>w("dp_obat/"+o.id,null));return}});
}
function checkObat(){const st=obatSet;if(!st||!st.ingat||!obatReady.o)return;const now=new Date(),ds=ymd(now),lg=obatLog[ds]||{};
  for(const [k,n] of SLOT){const j=st.jam&&st.jam[k];if(!j)continue;const [h,m]=j.split(":").map(Number);const at=parseD(ds);at.setHours(h,m,0,0);
    const key="obat|"+k+"|"+ds;if(shown.has(key)||now<at||now-at>2*3600000)continue;
    const M=oAktif().filter(o=>dueOn(o,ds)&&(o.slot||[]).includes(k)&&!lg[o.id+"|"+k]);if(!M.length)continue;
    shown.add(key);sessionStorage.setItem("dp-shown",JSON.stringify([...shown]));notify("💊 Waktunya obat "+n.toLowerCase(),M.map(o=>o.nama+(o.makan?" ("+o.makan+" makan)":"")).join(", "))}}
setInterval(checkObat,30000);
db.collection("dp_obat").onSnapshot(s=>{obat=rows(s);obatReady.o=1;obatSeed();soon();if(obatDraw)obatDraw()});
db.collection("dp_obatlog").onSnapshot(s=>{obatLog={};s.docs.forEach(d=>obatLog[d.id]=d.data());soon();if(obatDraw)obatDraw()});
db.doc("dp_obatset/aturan").onSnapshot(s=>{obatSet=s.exists?s.data():null;obatReady.s=1;obatSeed();if(typeof sehatSeed==="function")sehatSeed();if(obatDraw)obatDraw();soon()});

/* ---------------- CATATAN KESEHATAN ----------------
   dp_sehat/<id> : {judul,mulai,sembuh,catatan:[{id,d,gejala,tangan,kondisi,suhu}],createdAt}  */
let sehat=[],sehatReady=0;
const KOND={baik:["😊","Membaik","#3f9a62"],sama:["😐","Masih sama","#a46a00"],buruk:["🤒","Memburuk","#c0303f"]};
const hariKe=(a,b)=>Math.round((parseD(b)-parseD(a))/864e5)+1;
async function sehatSeed(){if(!sehatReady||!obatReady.s||sehat.length||(obatSet&&obatSet.sehatSeed))return;
  const ds="2026-12-20";
  await db.doc("dp_sehat/s"+Date.now().toString(36)).set({judul:"Flu",mulai:ds,sembuh:"",createdAt:new Date().toISOString(),
    catatan:[{id:"c1",d:ds,gejala:"Gejala flu mulai muncul. Belakang telinga mulai terasa sakit. Badan meriang, tetapi tidak demam.",tangan:"",kondisi:"",suhu:""}]});
  await db.doc("dp_obatset/aturan").set({...obatSetDef(),...(obatSet||{}),seeded:1,sehatSeed:1})}
function sehatHari(ds){if(!sehatReady)return "";const A=sehat.filter(s=>!s.sembuh&&s.mulai<=ds);
  return `<div class="sec-h" style="display:flex;align-items:center;gap:6px">🩺 Kesehatan <span style="flex:1"></span><button class="lnk" data-sehat style="font:800 12px Nunito;text-transform:none;letter-spacing:0">catatan kesehatan</button></div>
   ${A.length?`<div class="hchips">${A.map(s=>{const n=(s.catatan||[]).filter(c=>c.d===ds).length;return `<button class="hchip" data-sehat="${esc(s.id)}" style="border-color:#f3c4ca">${esc(s.judul)} · hari ke-${hariKe(s.mulai,ds)}${n?" · ✓ dicatat":" · ＋ catat"}</button>`}).join("")}</div>`
   :`<div class="empty" style="padding:2px 4px;text-align:left">Sehat-sehat 🌿 Ada keluhan? Ketuk catatan kesehatan.</div>`}`}
let sehatDraw=null;
function openSehat(focusId){const bg=document.createElement("div");bg.className="bg";document.body.appendChild(bg);
  let open=focusId||null,form=null,newK=null; /* form: {sid,c} catatan yang sedang ditulis */
  const obatOn=ds=>{const lg=obatLog[ds]||{};const n=[];Object.keys(lg).forEach(k=>{const [id,sl]=k.split("|");const o=obat.find(x=>x.id===id);if(o&&lg[k])n.push(o.nama+(sl==="perlu"?" ("+lg[k]+"x)":""))});return [...new Set(n)]};
  const draw=()=>{const L=sehat.slice().sort((a,b)=>(!!a.sembuh-!!b.sembuh)||b.mulai.localeCompare(a.mulai));const td=today();
    const card=s=>{const C=(s.catatan||[]).slice().sort((a,b)=>b.d.localeCompare(a.d));const ex=open===s.id;const end=s.sembuh||td;
      return `<div class="sk ${s.sembuh?"done":""}"><button class="skh" data-sopen="${esc(s.id)}"><b>${esc(s.judul)}</b><span>${fmtShort(s.mulai)}${s.sembuh?" – "+fmtShort(s.sembuh)+" · "+hariKe(s.mulai,s.sembuh)+" hari":" · hari ke-"+hariKe(s.mulai,td)} · ${C.length} catatan</span><i>${ex?"▴":"▾"}</i></button>
       ${ex?`<div class="skb">
        ${form&&form.sid===s.id?`<div class="integ" style="border-style:solid">
          <div class="f2"><label class="f">Tanggal<input type="date" id="cD" value="${esc(form.c.d)}"></label><label class="f">Suhu (opsional)<input id="cS" inputmode="decimal" placeholder="mis. 37,5" value="${esc(form.c.suhu||"")}"></label></div>
          <label class="f">Gejala / yang dirasakan<textarea id="cG" rows="3" placeholder="mis. pilek, pusing, nyeri belakang telinga">${esc(form.c.gejala||"")}</textarea></label>
          <label class="f">Penanganan<textarea id="cT" rows="2" placeholder="mis. minum obat, istirahat, ke dokter, kompres">${esc(form.c.tangan||"")}</textarea></label>
          <div class="f">Kondisi dibanding kemarin<div class="seg" id="cK">${Object.entries(KOND).map(([k,[e,n]])=>`<button type="button" data-v="${k}" class="${form.c.kondisi===k?"on":""}">${e} ${n}</button>`).join("")}</div></div>
          <div class="acts" style="margin-top:8px">${form.c.id&&(s.catatan||[]).some(c=>c.id===form.c.id)?`<button type="button" class="btn r" data-cdel>🗑 Hapus</button>`:""}<span class="sp"></span><button type="button" class="btn l" data-cx>Batal</button><button type="button" class="btn" data-cok>Simpan</button></div></div>`
        :`<div style="display:flex;gap:6px;flex-wrap:wrap"><button type="button" class="btn" data-cnew="${esc(s.id)}">＋ Catatan ${s.sembuh?"":"hari ini"}</button>${s.sembuh?`<button type="button" class="btn l" data-sbuka="${esc(s.id)}">Belum sembuh</button>`:`<button type="button" class="btn l" data-ssembuh="${esc(s.id)}">✓ Sudah sembuh</button>`}<span style="flex:1"></span><button type="button" class="btn r" data-shapus="${esc(s.id)}">Hapus keluhan</button></div>`}
        <div class="stl">${C.map(c=>{const ob=obatOn(c.d);return `<div class="sc" data-cedit="${esc(s.id)}|${esc(c.id)}"><div class="sd">${fmtShort(c.d)}<small>hari ke-${hariKe(s.mulai,c.d)}</small></div><div class="sx">
          ${c.kondisi?`<span class="chip" style="background:#fff;color:${KOND[c.kondisi][2]};border:1.5px solid currentColor">${KOND[c.kondisi][0]} ${KOND[c.kondisi][1]}</span>`:""}${c.suhu?`<span class="chip">🌡️ ${esc(c.suhu)}°C</span>`:""}
          ${c.gejala?`<p><b>Gejala:</b> ${esc(c.gejala)}</p>`:""}${c.tangan?`<p><b>Penanganan:</b> ${esc(c.tangan)}</p>`:""}
          ${ob.length?`<p class="ob">💊 Obat tercentang hari itu: ${ob.map(esc).join(", ")}</p>`:""}</div></div>`}).join("")||`<div class="empty">Belum ada catatan.</div>`}</div></div>`:""}</div>`};
    bg.innerHTML=`<div class="sheet"><h2>🩺 Catatan kesehatan</h2>
      ${newK?`<div class="integ" style="border-style:solid"><b style="font:800 12.5px Nunito;color:var(--lilacD)">Keluhan baru</b>
        <div class="f2"><label class="f">Nama keluhan<input id="kJ" placeholder="mis. Flu, Sakit gigi" value="${esc(newK.judul)}"></label><label class="f">Mulai terasa<input type="date" id="kM" value="${esc(newK.mulai)}"></label></div>
        <div class="acts" style="margin-top:6px"><span class="sp"></span><button type="button" class="btn l" data-kx>Batal</button><button type="button" class="btn" data-kok>Simpan</button></div></div>`
      :`<div style="display:flex;justify-content:flex-end"><button type="button" class="btn" data-knew>＋ Keluhan baru</button></div>`}
      <div class="results">${L.filter(s=>!s.sembuh).length?`<div class="sec-h">Sedang dirasakan</div>`+L.filter(s=>!s.sembuh).map(card).join(""):""}
        ${L.filter(s=>s.sembuh).length?`<div class="sec-h">Riwayat (sudah sembuh)</div>`+L.filter(s=>s.sembuh).map(card).join(""):""}
        ${!L.length?`<div class="empty">Belum ada catatan. Ketuk ＋ Keluhan baru saat mulai merasa tidak enak badan.</div>`:""}</div>
      <div class="empty" style="font-size:12px">Ketuk catatan untuk mengubahnya. Obat yang dicentang di checklist hari itu ikut tampil otomatis.</div>
      <div class="acts"><span class="sp"></span><button type="button" class="btn l" data-sx>Tutup</button></div></div>`};
  sehatDraw=draw;draw();
  const rd=()=>{if(!form)return;const g=s=>bg.querySelector(s);if(g("#cD"))form.c.d=g("#cD").value||today();form.c.suhu=g("#cS").value.trim();form.c.gejala=g("#cG").value.trim();form.c.tangan=g("#cT").value.trim()};
  const save=(s,lab)=>tx(lab,()=>w("dp_sehat/"+s.id,strip(s)));
  bg.addEventListener("click",async e=>{const t=e.target;if(t===bg||t.closest("[data-sx]")){bg.remove();sehatDraw=null;return}
    const sc=t.closest("[data-cedit]");if(sc&&!form){const [sid,cid]=sc.dataset.cedit.split("|");const s=sehat.find(x=>x.id===sid);const c=s&&(s.catatan||[]).find(x=>x.id===cid);if(c){form={sid,c:clone(c)};draw()}return}
    const b=t.closest("button");if(!b)return;
    if(b.dataset.sopen){open=open===b.dataset.sopen?null:b.dataset.sopen;form=null;draw();return}
    if(b.dataset.knew!=null){newK={judul:"",mulai:today()};draw();setTimeout(()=>{const i=bg.querySelector("#kJ");if(i)i.focus()},50);return}
    if(b.dataset.kx!=null){newK=null;draw();return}
    if(b.dataset.kok!=null){const j=bg.querySelector("#kJ").value.trim(),m=bg.querySelector("#kM").value||today();if(!j){bg.querySelector("#kJ").focus();return}
      const id="s"+Date.now().toString(36);open=id;newK=null;form={sid:id,c:{id:"c"+Date.now().toString(36),d:today()<m?m:today(),gejala:"",tangan:"",kondisi:"",suhu:""}};
      await tx("keluhan baru "+j,()=>w("dp_sehat/"+id,{judul:j,mulai:m,sembuh:"",catatan:[],createdAt:new Date().toISOString()}));draw();return}
    if(b.dataset.cnew){const s=sehat.find(x=>x.id===b.dataset.cnew);if(!s)return;const ex=(s.catatan||[]).find(c=>c.d===today());form={sid:s.id,c:ex?clone(ex):{id:"c"+Date.now().toString(36),d:s.sembuh||today(),gejala:"",tangan:"",kondisi:"",suhu:""}};draw();return}
    if(b.closest("#cK")){rd();form.c.kondisi=form.c.kondisi===b.dataset.v?"":b.dataset.v;draw();return}
    if(b.dataset.cx!=null){form=null;draw();return}
    if(b.dataset.cok!=null){rd();if(!form.c.gejala&&!form.c.tangan&&!form.c.kondisi&&!form.c.suhu){toast("Tulis gejala atau penanganannya dulu");return}
      const s=clone(sehat.find(x=>x.id===form.sid));const C=(s.catatan||[]).filter(c=>c.id!==form.c.id);C.push(form.c);s.catatan=C;form=null;await save(s,"catatan kesehatan "+s.judul);draw();return}
    if(b.dataset.cdel!=null){const s=clone(sehat.find(x=>x.id===form.sid));s.catatan=(s.catatan||[]).filter(c=>c.id!==form.c.id);form=null;await save(s,"hapus catatan "+s.judul);draw();return}
    if(b.dataset.ssembuh){const s=clone(sehat.find(x=>x.id===b.dataset.ssembuh));s.sembuh=today();await save(s,s.judul+" sembuh 🌿");draw();return}
    if(b.dataset.sbuka){const s=clone(sehat.find(x=>x.id===b.dataset.sbuka));s.sembuh="";await save(s,s.judul+" belum sembuh");draw();return}
    if(b.dataset.shapus){const s=sehat.find(x=>x.id===b.dataset.shapus);if(s){open=null;await tx("hapus keluhan "+s.judul,()=>w("dp_sehat/"+s.id,null))}draw();return}});
}
db.collection("dp_sehat").onSnapshot(s=>{sehat=rows(s);sehatReady=1;sehatSeed();soon();if(sehatDraw)sehatDraw()});

/* ---------------- jadwal kuliah S2 semester II (gasal 2026/2027) — dimasukkan sekali ---------------- */
const KUL2={
  jumat:{dates:[["2026-09-25",1],["2026-10-02",1],["2026-10-09",1],["2026-10-16",1],["2026-10-23",0],["2026-10-30",0],["2026-11-06",0],["2026-11-20",1],["2026-11-27",1],["2026-12-04",1],["2026-12-11",1],["2026-12-18",0],["2026-12-25",0],["2027-01-01",1]],
    mk:[["mp","Manajemen Pendidikan","Dr. Ir. Hamid Al Jufri, M.M., M.Kom.","13:30","16:00",2],["mpk","Manajemen Pengembangan Kurikulum","Dr. Hj. Ihsana El Khuluqo, M.Pd.","16:00","18:30",3]]},
  sabtu:{dates:[["2026-09-26",0],["2026-10-03",0],["2026-10-10",0],["2026-10-17",0],["2026-10-24",1],["2026-10-31",1],["2026-11-07",0],["2026-11-21",1],["2026-11-28",0],["2026-12-05",0],["2026-12-12",0],["2026-12-19",0],["2026-12-26",1],["2027-01-02",1]],
    mk:[["fst","Filsafat Sains dan Teknologi","Dr. Musringudin, M.Pd.","09:00","10:40",2],["aik","Filsafat Kemuhammadiyahan","LPP AIK","11:00","12:40",2],["epp","Evaluasi Program Pendidikan","Dr. H. Dwi Priyono, M.Ed. & Dr. Rismita, M.Pd.","13:00","15:30",3],["msdm","Manajemen Sumber Daya Manusia Pendidikan","Dr. H. Moh. Suryadi Syarief, M.M.","16:00","18:30",3]]},
  ujian:[["2026-11-13","ETS (Ujian Tengah Semester) — kuliah Jumat"],["2026-11-14","ETS (Ujian Tengah Semester) — kuliah Sabtu"],["2027-01-08","EAS (Ujian Akhir Semester) — kuliah Jumat"],["2027-01-09","EAS (Ujian Akhir Semester) — kuliah Sabtu"]]};
async function seedKuliah2(){
  const mk=await db.doc("dp_seed/kuliah-2026-gasal").get();if(mk.exists)return;
  const now=new Date().toISOString();let n=0;
  await tx("jadwal kuliah semester II",async()=>{
    for(const hari of ["jumat","sabtu"]){const H=KUL2[hari];
      for(const [d,daring] of H.dates)for(const [k,nm,dos,a,b,sks] of H.mk){const id="k2-"+k+"-"+d;const ex=await db.doc("planner/"+id).get();if(ex.exists)continue;
        const merah=d==="2026-12-25"||d==="2027-01-01";
        await w("planner/"+id,{kind:"agenda",title:(daring?"💻 ":"🏫 ")+nm,cat:"s2",mk:k,date:d,start:a,end:b,repeat:"none",days:[],until:"",remind:d>=today()?60:0,
          notes:(daring?"Daring (online)":"Luring · Kampus Buncit, Ruang SB")+" · "+dos+" · "+sks+" SKS"+(merah?" · tanggal merah, pastikan lagi ke kelas":""),dari:"jadwal kuliah",createdAt:now,updatedAt:now});n++}}
    for(const [d,t] of KUL2.ujian){const id="k2-ujian-"+d;const ex=await db.doc("planner/"+id).get();if(ex.exists)continue;
      await w("planner/"+id,{kind:"agenda",title:"📝 "+t,cat:"s2",date:d,start:"",end:"",repeat:"none",days:[],until:"",remind:0,notes:"Jadwal ujian diumumkan bersama oleh kampus",dari:"jadwal kuliah",createdAt:now,updatedAt:now});n++}
    await w("dp_seed/kuliah-2026-gasal",{n,at:now});
  });
  if(n)setTimeout(()=>toast(n+" jadwal kuliah semester II sudah masuk kalender",true),800);
}
/* ---------------- JADWAL KULIAH (tab Akademik) ---------------- */
/* daftar semester: semester II bawaan + semester yang diinput sendiri (dp_kuliah) */
const SEM_BAWAAN={id:"2026-gasal",nama:"Semester II · Gasal 2026/2027",bawaan:true,mulai:"2026-09-25",akhir:"2027-01-09",
  mk:[...KUL2.jumat.mk.map(m=>({k:m[0],hari:5,nm:m[1],dos:m[2],a:m[3],b:m[4],sks:m[5]})),...KUL2.sabtu.mk.map(m=>({k:m[0],hari:6,nm:m[1],dos:m[2],a:m[3],b:m[4],sks:m[5]}))]};
const semItems=sm=>items.filter(i=>i.kind==="agenda"&&(sm.bawaan?(!i.sem&&normCat(i.cat)==="s2"&&(i.dari==="jadwal kuliah"||String(i.id).startsWith("k2-"))):i.sem===sm.id));
function semList(){const L=[SEM_BAWAAN,...sems.map(x=>{const I=items.filter(i=>i.sem===x.id).map(i=>i.date).sort();return {...x,akhir:I.length?I[I.length-1]:x.mulai}})];
  return L.sort((a,b)=>a.mulai.localeCompare(b.mulai))}
function semAktif(){const L=semList(),td=today();if(S.sem){const f=L.find(x=>x.id===S.sem);if(f)return f}
  return L.find(x=>x.akhir>=td)||L[L.length-1]}
function renderKuliah(){const el=$("#sKul");if(!el)return;const td=today();
  const SL=semList(),SM=semAktif();
  const K=semItems(SM).sort((a,b)=>a.date.localeCompare(b.date)||byTime(a,b));
  const next=K.filter(i=>i.date>=td);
  const grp={};next.slice(0,40).forEach(i=>{(grp[i.date]=grp[i.date]||[]).push(i)});const days=Object.keys(grp).slice(0,4);
  const rowsMk=SM.mk.slice().sort((a,b)=>((a.hari+6)%7)-((b.hari+6)%7)||a.a.localeCompare(b.a));
  const mkRow=(m,first)=>{const all=K.filter(i=>i.mk===m.k&&!/-ujian-/.test(i.id)&&!i.batal),sel=all.filter(i=>i.date<td).length;
    return `<tr><td class="kh">${first?HARI[m.hari]:""}</td><td class="kj">${m.a.replace(":",".")}–${m.b.replace(":",".")}</td><td><b>${esc(m.nm)}</b><small>${esc(m.dos||"")}</small></td><td class="ks">${esc(m.sks||"")}</td><td class="kp"><div class="prog"><i style="width:${all.length?Math.round(sel/all.length*100):0}%"></i></div><small>${sel}/${all.length} pertemuan</small></td></tr>`};
  const libKul=((kal||KAL_DEF).ranges||[]).filter(r=>r.jenis==="kuliah"&&(r.sampai||r.mulai)>=td).sort((a,b)=>a.mulai.localeCompare(b.mulai))[0];
  const U=next.filter(i=>/-ujian-/.test(i.id));
  const banner=U.length?(()=>{const lagi=Math.round((parseD(U[0].date)-parseD(td))/864e5),nama=/EAS/.test(U[0].title)?"EAS · Ujian Akhir Semester":"ETS · Ujian Tengah Semester";const same=U.filter(i=>/EAS/.test(i.title)===/EAS/.test(U[0].title));
      return `<div class="kujian"><div class="ku-ic">📝</div><div class="ku-tx"><b>${nama}</b><span>${same.slice(0,2).map(i=>fmtLong(i.date)).join(" & ")}</span></div><div class="ku-d">${lagi<=0?"Hari ini":lagi+"<small>hari lagi</small>"}</div></div>`})():"";
  const libBanner=libKul&&!next.length?`<div class="kujian kl"><div class="ku-ic">🎓</div><div class="ku-tx"><b>${esc(libKul.nama)}</b><span>${fmtLong(libKul.mulai)} – ${fmtLong(libKul.sampai||libKul.mulai)}</span></div></div>`:"";
  el.innerHTML=`<h2><img class="hi" src="img/i_akad.png" alt=""><span class="ht">Jadwal Kuliah S2</span> ${SL.length>1?`<select class="semsel" id="semSel" aria-label="Pilih semester">${SL.map(x=>`<option value="${esc(x.id)}" ${x.id===SM.id?"selected":""}>${esc(x.nama)}</option>`).join("")}</select>`:`<span class="tag">${esc(SM.nama)}</span>`}<span class="sp"></span>
     ${SM.bawaan?"":`<button class="mini" data-semedit="${esc(SM.id)}">✏️ Ubah jadwal</button>`}<button class="mini" data-semnew>🗓️ Input jadwal semester</button><button class="mini" data-add="agenda" data-cat="s2">＋ Agenda kuliah</button></h2>
   <div class="kgrid"><div class="kt"><table class="ktab"><thead><tr><th>Hari</th><th>Waktu</th><th>Mata kuliah & dosen</th><th>SKS</th><th>Kemajuan</th></tr></thead><tbody>
     ${rowsMk.map((m,i)=>mkRow(m,!i||rowsMk[i-1].hari!==m.hari)).join("")||`<tr><td colspan="5" class="empty">Belum ada mata kuliah.</td></tr>`}</tbody></table>
     <div class="empty" style="text-align:left;font-size:12px">🏫 luring${SM.tempat?" = "+esc(SM.tempat):SM.bawaan?" = Kampus Buncit, Ruang SB":""} · 💻 daring${SM.bawaan?" · Program Studi Magister Administrasi Pendidikan, Kelas 2A Angkatan 55":""}</div></div>
   <div class="kn"><div class="kn-in">${banner}${libBanner}<div class="sec-h">Pertemuan berikutnya</div>${days.length?days.map(d=>`<div class="kday ${d===td?"td":""}"><div class="kd">${d===td?"Hari ini · ":""}${fmtLong(d)}</div>${grp[d].map(i=>itRow(i)).join("")}</div>`).join(""):`<div class="empty">Tidak ada jadwal kuliah lagi semester ini 🎓${libKul?"":"<br>Ketuk 🗓️ Input jadwal semester untuk semester berikutnya."}</div>`}</div></div></div>`;
  const ss=el.querySelector("#semSel");if(ss)ss.onchange=()=>{S.sem=ss.value;renderKuliah()};
}

/* ---------------- PERTEMUAN KULIAH: liburkan / pindah hari ---------------- */
function penggantiOtomatis(it){
  const lain=items.filter(x=>x.mk===it.mk&&x.kind==="agenda"&&!x.batal&&x.id!==it.id).map(x=>x.date).sort();
  const ujian=items.filter(x=>/-ujian-/.test(x.id)&&(x.sem||"")===(it.sem||"")).map(x=>x.date);
  let d=addDays(parseD(lain.length?lain[lain.length-1]:it.date),7),g=0;
  while(g++<20&&(kulLibur(ymd(d),{ets:ujian,eas:[]})||items.some(x=>x.mk===it.mk&&x.date===ymd(d)&&!x.batal)))d=addDays(d,7);
  const eas=items.filter(x=>/-ujian-/.test(x.id)&&/EAS/.test(x.title)&&(x.sem||"")===(it.sem||"")).map(x=>x.date).sort()[0];
  return eas&&ymd(d)>=eas?"":ymd(d)}   // pengganti tidak boleh melewati EAS
function openPertemuan(it){
  const bg=document.createElement("div");bg.className="bg";document.body.appendChild(bg);
  let mode=it.batal?"libur":"";
  const asal=it.pindahDari||it.date, daring=/^💻/.test(it.title);
  const draw=()=>{bg.innerHTML=`<div class="sheet"><h2>🎓 Pertemuan kuliah</h2>
    <div class="pt-card"><b>${esc(it.title.replace(/^(🏫|💻)\s*/,""))}</b><span>${fmtLong(it.date)} · ${esc(it.start||"")}${it.end?"–"+esc(it.end):""}</span>
      ${it.batal?`<span class="chip late">🚫 diliburkan</span>`:it.pindahDari?`<span class="chip today">🔁 dipindah dari ${fmtLong(it.pindahDari)}</span>`:""}</div>
    <div class="f">Apa yang terjadi dengan pertemuan ini?<div class="seg" id="pM">
      <button type="button" data-v="libur" class="${mode==="libur"?"on":""}">🚫 Diliburkan</button>
      <button type="button" data-v="pindah" class="${mode==="pindah"?"on":""}">🔁 Pindah / ganti hari</button>
      <button type="button" data-v="cara" class="${mode==="cara"?"on":""}">${daring?"🏫 Jadi luring":"💻 Jadi daring"}</button></div></div>
    ${mode==="libur"?`<div class="f2"><label class="f">Tanggal pengganti (kosongkan kalau belum ada)<input type="date" id="pGd" value="${it.batal?"":esc(penggantiOtomatis(it))}"></label>
        <div class="f"><span>&nbsp;</span><div class="empty" style="text-align:left;font-size:11.5px;padding:4px 0">${penggantiOtomatis(it)?"Usulan: pekan setelah pertemuan terakhir.":"Tidak ada pekan kosong sebelum EAS — isi sendiri kalau dosen sudah menentukan."}</div></div></div>
      <label class="f">Keterangan (opsional)<input id="pK" placeholder="mis. dosen berhalangan" value="${esc(it.alasan||"")}"></label>`:""}
    ${mode==="pindah"?`<div class="f2"><label class="f">Tanggal baru<input type="date" id="pD" value="${esc(it.date)}"></label><label class="f">Keterangan (opsional)<input id="pK" placeholder="mis. kuliah pengganti" value="${esc(it.alasan||"")}"></label></div>
      <div class="f2"><label class="f">Mulai<input type="time" id="pA" value="${esc(it.start||"")}"></label><label class="f">Selesai<input type="time" id="pB" value="${esc(it.end||"")}"></label></div>`:""}
    <div class="acts">${it.batal||it.pindahDari?`<button type="button" class="btn l" id="pR">↩ Kembalikan ke jadwal semula</button>`:""}<button type="button" class="btn l" id="pE">✏️ Ubah detail</button><span class="sp"></span>
      <button type="button" class="btn l" id="pX">Tutup</button>${mode?`<button type="button" class="btn" id="pOk">Simpan</button>`:""}</div></div>`};
  draw();
  bg.addEventListener("click",async e=>{if(e.target===bg){bg.remove();return}const b=e.target.closest("button");if(!b)return;
    const mm=b.closest("#pM");if(mm){mode=b.dataset.v;draw();return}
    if(b.id==="pX"){bg.remove();return}
    if(b.id==="pE"){bg.remove();openForm(it,{raw:true});return}
    const nm=it.title.replace(/^(🏫|💻)\s*/,""),now=new Date().toISOString();
    if(b.id==="pR"){bg.remove();
      const back={...it,date:it.pindahDari||it.date,start:it.startAsal||it.start,end:it.endAsal||it.end,batal:false,remind:it.remindAsal??it.remind,updatedAt:now};
      ["pindahDari","startAsal","endAsal","remindAsal","alasan","penggantiId"].forEach(k=>delete back[k]);
      await tx("kembalikan jadwal "+nm,async()=>{await w("planner/"+it.id,{...back,id:undefined});if(it.penggantiId)await w("planner/"+it.penggantiId,null)});return}
    if(b.id!=="pOk")return;
    const ket=(bg.querySelector("#pK")||{}).value||"";
    if(mode==="libur"){const gd=bg.querySelector("#pGd").value;bg.remove();
      const pid=gd?"kp-"+uid():"";
      await tx("liburkan "+nm+" "+fmtShort(it.date),async()=>{
        await w("planner/"+it.id,{...it,id:undefined,batal:true,alasan:ket,remindAsal:it.remindAsal??it.remind,remind:0,penggantiId:pid||it.penggantiId||"",updatedAt:now});
        if(pid){const d=gd;await w("planner/"+pid,{...it,id:undefined,date:d,batal:false,pengganti:true,penggantiId:"",remind:60,remindAsal:undefined,alasan:"",
          notes:"Pengganti pertemuan "+fmtShort(it.date)+(it.notes?" · "+it.notes:""),createdAt:now,updatedAt:now})}});
      return}
    if(mode==="pindah"){const d=bg.querySelector("#pD").value,a=bg.querySelector("#pA").value,z=bg.querySelector("#pB").value;if(!d)return;bg.remove();
      await tx("pindahkan "+nm+" ke "+fmtShort(d),()=>w("planner/"+it.id,{...it,id:undefined,date:d,start:a,end:z,batal:false,alasan:ket,
        pindahDari:it.pindahDari||(d!==it.date?it.date:""),startAsal:it.startAsal||it.start,endAsal:it.endAsal||it.end,remind:d>=today()?(it.remindAsal??(it.remind||60)):0,updatedAt:now}));return}
    if(mode==="cara"){bg.remove();const jd=daring?"🏫 "+nm:"💻 "+nm,nt=(it.notes||"").replace(/^(Daring \(online\)|Luring[^·]*)/,daring?"Luring":"Daring (online)");
      await tx((daring?"jadikan luring ":"jadikan daring ")+nm+" "+fmtShort(it.date),()=>w("planner/"+it.id,{...it,id:undefined,title:jd,notes:nt,updatedAt:now}));return}
  });
}

/* ---------------- INPUT JADWAL SEMESTER ---------------- */
function kulLibur(ds,sm){const d=parseD(ds),h=window.DPL?DPL.hariKhusus(d.getFullYear())[pad(d.getMonth()+1)+"-"+pad(d.getDate())]:null;
  if(h&&(h.jenis==="libur"||h.jenis==="cuti"))return true;
  if(((kal||KAL_DEF).ranges||[]).some(r=>(r.jenis==="kuliah"||r.jenis==="libur")&&r.mulai<=ds&&(r.sampai||r.mulai)>=ds))return true;
  return [...(sm.ets||[]),...(sm.eas||[])].includes(ds)}
function rencana(sm){const out=[],now=new Date().toISOString(),td=today();
  for(const m of sm.mk){let d=parseD(sm.mulai);while(d.getDay()!==+m.hari)d=addDays(d,1);let n=0,guard=0;
    while(n<sm.n&&guard++<80){const ds=ymd(d);if(!(sm.skip&&kulLibur(ds,sm))){n++;const daring=m.mode==="daring";
      out.push(["planner/ks-"+sm.id+"-"+m.k+"-"+ds,{kind:"agenda",title:(daring?"💻 ":"🏫 ")+m.nm,cat:"s2",mk:m.k,sem:sm.id,date:ds,start:m.a,end:m.b,repeat:"none",days:[],until:"",remind:ds>=td?60:0,
        notes:[daring?"Daring (online)":"Luring"+(sm.tempat?" · "+sm.tempat:""),m.dos,m.sks?m.sks+" SKS":"","pertemuan "+n].filter(Boolean).join(" · "),dari:"jadwal kuliah",createdAt:now,updatedAt:now}])}
      d=addDays(d,7)}}
  for(const [arr,nm] of [[sm.ets,"ETS (Ujian Tengah Semester)"],[sm.eas,"EAS (Ujian Akhir Semester)"]])(arr||[]).filter(Boolean).forEach(ds=>
    out.push(["planner/ks-"+sm.id+"-ujian-"+ds,{kind:"agenda",title:"📝 "+nm,cat:"s2",sem:sm.id,date:ds,start:"",end:"",repeat:"none",days:[],until:"",remind:ds>=td?1440:0,notes:sm.nama,dari:"jadwal kuliah",createdAt:now,updatedAt:now}]));
  return out}
function openSem(semId){
  const old=semId?sems.find(x=>x.id===semId):null;
  const o=old?clone(old):{id:"s"+Date.now().toString(36),nama:"Semester III · Genap 2026/2027",mulai:"2027-03-05",n:14,skip:true,tempat:"Kampus Buncit",ets:["",""],eas:["",""],
    mk:[{k:"",hari:5,nm:"",dos:"",a:"13:30",b:"16:00",sks:2,mode:"luring"}]};
  o.ets=[...(o.ets||[]),"",""].slice(0,2);o.eas=[...(o.eas||[]),"",""].slice(0,2);
  const bg=document.createElement("div");bg.className="bg";document.body.appendChild(bg);
  const g=x=>bg.querySelector(x);
  const read=()=>{o.nama=g("#jN").value.trim();o.mulai=g("#jM").value;o.n=Math.max(1,Math.min(30,+g("#jC").value||14));o.skip=g("#jS").checked;o.tempat=g("#jT").value.trim();
    o.ets=[g("#jE1").value,g("#jE2").value];o.eas=[g("#jA1").value,g("#jA2").value];
    bg.querySelectorAll(".jmk").forEach((r,i)=>{const m=o.mk[i];m.hari=+r.querySelector(".mH").value;m.nm=r.querySelector(".mN").value.trim();m.dos=r.querySelector(".mD").value.trim();
      m.a=r.querySelector(".mA").value;m.b=r.querySelector(".mB").value;m.sks=r.querySelector(".mS").value;m.mode=r.querySelector(".mM").value})};
  const draw=()=>{bg.innerHTML=`<div class="sheet sem-sheet"><h2>🗓️ ${old?"Ubah":"Input"} jadwal kuliah</h2>
    <label class="f">Nama semester<input id="jN" value="${esc(o.nama)}" placeholder="mis. Semester III · Genap 2026/2027"></label>
    <div class="f2"><label class="f">Kuliah mulai<input type="date" id="jM" value="${esc(o.mulai)}"></label><label class="f">Jumlah pertemuan / mata kuliah<input type="number" id="jC" min="1" max="30" value="${o.n}"></label></div>
    <label class="f">Tempat kuliah luring<input id="jT" value="${esc(o.tempat||"")}" placeholder="mis. Kampus Buncit, Ruang SB"></label>
    <label class="chk"><input type="checkbox" id="jS" ${o.skip?"checked":""}> Lewati tanggal merah, libur kuliah, dan hari ujian (pertemuan bergeser ke pekan berikutnya)</label>
    <div class="sec-h">Mata kuliah</div>
    ${o.mk.map((m,i)=>`<div class="jmk"><div class="jmk-h"><b>${i+1}</b><button type="button" class="x" data-mdel="${i}" aria-label="Hapus mata kuliah ${i+1}">✕</button></div>
      <label class="f">Nama mata kuliah<input class="mN" value="${esc(m.nm)}" placeholder="mis. Metodologi Penelitian"></label>
      <label class="f">Dosen<input class="mD" value="${esc(m.dos)}" placeholder="Nama dosen"></label>
      <div class="f4"><label class="f">Hari<select class="mH">${[1,2,3,4,5,6,0].map(d=>`<option value="${d}" ${+m.hari===d?"selected":""}>${HARI[d]}</option>`).join("")}</select></label>
        <label class="f">Mulai<input type="time" class="mA" value="${esc(m.a)}"></label><label class="f">Selesai<input type="time" class="mB" value="${esc(m.b)}"></label>
        <label class="f">SKS<input type="number" class="mS" min="1" max="6" value="${esc(m.sks)}"></label></div>
      <label class="f">Cara kuliah<select class="mM"><option value="luring" ${m.mode!=="daring"?"selected":""}>🏫 Luring (tatap muka)</option><option value="daring" ${m.mode==="daring"?"selected":""}>💻 Daring (online)</option></select></label></div>`).join("")}
    <button type="button" class="addline" id="mAdd">＋ Tambah mata kuliah</button>
    <div class="sec-h">Ujian (boleh dikosongkan dulu)</div>
    <div class="f2"><label class="f">ETS hari ke-1<input type="date" id="jE1" value="${esc(o.ets[0])}"></label><label class="f">ETS hari ke-2<input type="date" id="jE2" value="${esc(o.ets[1])}"></label></div>
    <div class="f2"><label class="f">EAS hari ke-1<input type="date" id="jA1" value="${esc(o.eas[0])}"></label><label class="f">EAS hari ke-2<input type="date" id="jA2" value="${esc(o.eas[1])}"></label></div>
    <div class="empty" id="jInfo" style="font-size:12px;text-align:left"></div>
    <div class="acts">${old?`<button type="button" class="btn r" id="jDel">🗑 Hapus semester</button>`:""}<span class="sp"></span><button type="button" class="btn l" id="jX">Batal</button><button type="button" class="btn" id="jOk">Simpan & buat jadwal</button></div></div>`;
    info()};
  const info=()=>{try{read();const ok=o.mk.filter(m=>m.nm);if(!o.mulai||!ok.length){g("#jInfo").textContent="Isi tanggal mulai dan minimal 1 mata kuliah.";return}
    const P=rencana({...o,mk:ok}),mt=P.filter(p=>!/-ujian-/.test(p[0])).map(p=>p[1].date).sort();
    g("#jInfo").innerHTML=`Akan dibuat <b>${mt.length} pertemuan</b> (${fmtShort(mt[0])} ${mt[0].slice(0,4)} – ${fmtShort(mt[mt.length-1])} ${mt[mt.length-1].slice(0,4)})${P.length>mt.length?" + "+(P.length-mt.length)+" hari ujian":""} di kalender & agenda.`}catch(e){}};
  draw();
  bg.addEventListener("input",info);bg.addEventListener("change",info);
  bg.addEventListener("click",async e=>{if(e.target===bg){bg.remove();return}const b=e.target.closest("button");if(!b)return;
    if(b.id==="jX"){bg.remove();return}
    if(b.id==="mAdd"){read();const L=o.mk[o.mk.length-1]||{};o.mk.push({k:"",hari:L.hari??5,nm:"",dos:"",a:L.b||"13:30",b:"",sks:2,mode:L.mode||"luring"});draw();bg.querySelectorAll(".mN")[o.mk.length-1].focus();return}
    if(b.dataset.mdel!=null){read();o.mk.splice(+b.dataset.mdel,1);if(!o.mk.length)o.mk.push({k:"",hari:5,nm:"",dos:"",a:"",b:"",sks:2,mode:"luring"});draw();return}
    if(b.id==="jDel"){bg.remove();await tx("hapus jadwal "+old.nama,async()=>{for(const i of items.filter(x=>x.sem===old.id))await w("planner/"+i.id,null);await w("dp_kuliah/"+old.id,null)});S.sem=null;return}
    if(b.id==="jOk"){read();if(!o.nama){g("#jN").focus();return}if(!o.mulai){g("#jM").focus();return}
      o.mk=o.mk.filter(m=>m.nm);if(!o.mk.length){draw();return}
      for(const m of o.mk){if(!m.k)m.k=o.id+"-"+uid().slice(-5);if(!m.b)m.b=m.a}
      o.ets=o.ets.filter(Boolean);o.eas=o.eas.filter(Boolean);
      const P=rencana(o);bg.remove();
      await tx((old?"ubah":"buat")+" jadwal "+o.nama,async()=>{
        const keep=new Set(P.map(p=>p[0].slice(8)));
        for(const i of items.filter(x=>x.sem===o.id&&!keep.has(x.id)))await w("planner/"+i.id,null);
        for(const [p,d] of P){const ex=items.find(x=>"planner/"+x.id===p);await w(p,ex?{...ex,...d,id:undefined,createdAt:ex.createdAt||d.createdAt}:d)}
        await w("dp_kuliah/"+o.id,{...o,updatedAt:new Date().toISOString(),createdAt:o.createdAt||new Date().toISOString()})});
      S.sem=o.id;renderKuliah();toast(P.length+" jadwal "+o.nama+" masuk kalender",true)}});
}
/* libur kuliah setelah EAS semester II — dimasukkan sekali */
async function seedLiburKuliah(){const f=await db.doc("dp_seed/libur-kuliah-2627").get();if(f.exists)return;
  const s0=await db.doc("dp_kal/aturan").get();const K=s0.exists?s0.data():clone(KAL_DEF);
  if(!(K.ranges||[]).some(r=>r.id==="lk-s2-2627"))K.ranges=[...(K.ranges||[]),{id:"lk-s2-2627",nama:"Libur semester kuliah S2",mulai:"2027-01-10",sampai:"2027-02-28",jenis:"kuliah"}];
  await db.doc("dp_kal/aturan").set(K);await db.doc("dp_seed/libur-kuliah-2627").set({at:new Date().toISOString()});kal=K;soon()}

/* ---------------- KANTONG TUGAS KULIAH (tab Akademik) ---------------- */
const LUAR_OPS=["Makalah","PPT","Kartu baca","Presentasi","Submit jurnal"];
const MKN=k=>(MKL().find(x=>x[0]===k)||[,""])[1];
const JNS={individu:"👤 Individu",kelompok:"👥 Kelompok",akhir:"🎓 Tugas akhir"};
const S2F={mk:"all",st:"jalan"};
const progT=i=>{const L=i.luaran||[];if(!L.length)return i.done?100:0;return Math.round(L.filter(x=>x.d).length/L.length*100)};
function renderKantong(){const el=$("#sKantong");if(!el)return;const td=today();
  const all=items.filter(i=>i.kind==="tugas"&&normCat(i.cat)==="s2");
  const L=all.filter(i=>(S2F.mk==="all"||i.mk===S2F.mk)&&(S2F.st==="semua"||(S2F.st==="jalan"?!i.done:i.done))).sort((a,b)=>(a.done-b.done)||(a.date||"9").localeCompare(b.date||"9"));
  const cnt=k=>all.filter(i=>!i.done&&(k==="all"||i.mk===k)).length;
  const card=i=>{const p=progT(i),late=!i.done&&i.date&&i.date<td,ang=(i.anggota||"").split(/\n|,|;/).map(x=>x.trim()).filter(Boolean);
    return `<div class="kt-c ${i.done?"done":""}"><div class="kt-h"><div class="kt-t" data-s2edit="${esc(i.id)}">${esc(i.title)}</div><span class="chip ${late?"late":i.date===td?"today":""}">${late?"lewat · ":i.date===td?"hari ini · ":""}${i.date?fmtShort(i.date):"tanpa tenggat"}</span></div>
      <div class="kt-m">${i.mk?`<span class="chip" style="background:#e2ebf8;color:#2f6fa7">${esc(MKN(i.mk)||i.mk)}</span>`:""}<span class="chip">${JNS[i.jenis]||JNS.individu}</span></div>
      ${ang.length?`<div class="kt-a">👥 ${ang.map(a=>`<span>${esc(a)}</span>`).join("")}</div>`:""}
      <div class="kt-l">${(i.luaran||[]).map((x,j)=>`<button class="${x.d?"on":""}" data-luar="${esc(i.id)}" data-j="${j}">${x.d?"✓ ":""}${esc(x.n)}</button>`).join("")||`<span class="empty" style="padding:0">Belum ada luaran — ketuk judul untuk menambah</span>`}</div>
      <div class="kt-p"><div class="prog"><i style="width:${p}%"></i></div><b>${p}%</b></div></div>`};
  el.innerHTML=`<h2><img class="hi" src="img/i_target.png" alt=""><span class="ht">Kantong Tugas Kuliah</span> <span class="tag">${cnt("all")} berjalan</span><span class="sp"></span><button class="mini" data-s2new>＋ Tugas kuliah</button></h2>
   <div class="kt-f"><button class="${S2F.mk==="all"?"on":""}" data-s2mk="all">Semua <b>${cnt("all")}</b></button>${MKL().map(([k,n])=>`<button class="${S2F.mk===k?"on":""}" data-s2mk="${k}">${esc(n)} <b>${cnt(k)}</b></button>`).join("")}
     <span class="sp"></span><select id="s2st"><option value="jalan" ${S2F.st==="jalan"?"selected":""}>Sedang berjalan</option><option value="selesai" ${S2F.st==="selesai"?"selected":""}>Sudah selesai</option><option value="semua" ${S2F.st==="semua"?"selected":""}>Semua</option></select></div>
   <div class="kt-g">${L.map(card).join("")||`<div class="empty">Belum ada tugas kuliah${S2F.mk!=="all"?" untuk mata kuliah ini":""}. Ketuk ＋ Tugas kuliah.</div>`}</div>`}
function openS2(it){const old=it?clone(it):null;
  const o=it?clone(it):{id:uid(),kind:"tugas",cat:"s2",title:"",mk:S2F.mk!=="all"?S2F.mk:"",jenis:"individu",anggota:"",luaran:[],date:today(),start:"",remind:1440,notes:"",q:2,prio:"",done:false};
  let sel=(o.luaran||[]).map(x=>x.n);
  const bg=document.createElement("div");bg.className="bg";document.body.appendChild(bg);
  const draw=()=>{const extra=sel.filter(n=>!LUAR_OPS.includes(n));
    bg.innerHTML=`<div class="sheet"><h2>${it?"Ubah":"Tambah"} tugas kuliah</h2>
    <label class="f">Judul tugas<input id="sT" value="${esc(o.title)}" placeholder="mis. Makalah Pengembangan Kurikulum Merdeka"></label>
    <label class="f">Mata kuliah<select id="sMk"><option value="">–</option>${MKL().map(([k,n])=>`<option value="${k}" ${o.mk===k?"selected":""}>${n}</option>`).join("")}</select></label>
    <div class="f">Jenis<div class="seg" id="sJ">${Object.entries(JNS).map(([k,n])=>`<button type="button" data-v="${k}" class="${o.jenis===k?"on":""}">${n}</button>`).join("")}</div></div>
    ${o.jenis==="kelompok"?`<label class="f">Anggota kelompok (satu nama per baris)<textarea id="sA" rows="3" placeholder="Devy Sylvya&#10;Monalisa">${esc(o.anggota||"")}</textarea></label>`:""}
    <div class="f">Yang harus dibuat / dikumpulkan<div class="seg" id="sL">${[...LUAR_OPS,...extra].map(n=>`<button type="button" data-v="${esc(n)}" class="${sel.includes(n)?"on":""}">${esc(n)}</button>`).join("")}</div>
      <div class="row-add" style="margin-top:6px"><input id="sLx" placeholder="Lainnya… (mis. Video, Poster)"><button type="button" id="sLadd">＋</button></div></div>
    <div class="f2"><label class="f">Tenggat<input type="date" id="sD" value="${esc(o.date||"")}"></label><label class="f">Jam (opsional)<input type="time" id="sH" value="${esc(o.start||"")}"></label></div>
    <label class="f">Pengingat<select id="sR">${[[0,"Tidak ada"],[60,"1 jam sebelum"],[1440,"1 hari sebelum"],[4320,"3 hari sebelum"]].map(([v,l])=>`<option value="${v}" ${+o.remind===v?"selected":""}>${l}</option>`).join("")}</select></label>
    <label class="f">Catatan<textarea id="sN" rows="2">${esc(o.notes||"")}</textarea></label>
    <div class="acts">${it?`<button type="button" class="btn r" id="sDel">🗑 Hapus</button>`:""}<span class="sp"></span><button type="button" class="btn l" id="sX">Batal</button><button type="button" class="btn" id="sOk">Simpan</button></div></div>`};
  const read=()=>{const g=x=>bg.querySelector(x);o.title=g("#sT").value;o.mk=g("#sMk").value;if(g("#sA"))o.anggota=g("#sA").value;o.date=g("#sD").value;o.start=g("#sH").value;o.remind=+g("#sR").value;o.notes=g("#sN").value};
  draw();
  bg.addEventListener("click",async e=>{if(e.target===bg){bg.remove();return}const b=e.target.closest("button");if(!b)return;
    if(b.closest("#sJ")){read();o.jenis=b.dataset.v;draw();return}
    if(b.closest("#sL")){read();const n=b.dataset.v;sel=sel.includes(n)?sel.filter(x=>x!==n):[...sel,n];draw();return}
    if(b.id==="sLadd"){read();const v=bg.querySelector("#sLx").value.trim();if(v&&!sel.includes(v))sel.push(v);draw();return}
    if(b.id==="sX"){bg.remove();return}
    if(b.id==="sDel"){bg.remove();await delItem(old);return}
    if(b.id==="sOk"){read();o.title=o.title.trim();if(!o.title){bg.querySelector("#sT").focus();return}
      const prev=o.luaran||[];o.luaran=sel.map(n=>({n,d:!!(prev.find(x=>x.n===n)||{}).d}));if(o.jenis!=="kelompok")o.anggota="";
      o.done=o.luaran.length?o.luaran.every(x=>x.d):!!o.done;o.doneAt=o.done?(o.doneAt||today()):"";o.q=o.q||2;
      const now=new Date().toISOString();o.updatedAt=now;o.createdAt=o.createdAt||now;bg.remove();await saveItem(o,old,(it?"ubah ":"tambah ")+o.title)}});
  bg.addEventListener("keydown",e=>{if(e.target.id==="sLx"&&e.key==="Enter"){e.preventDefault();bg.querySelector("#sLadd").click()}});
}

/* ---------------- dengarkan data ---------------- */
db.collection("planner").onSnapshot(s=>{items=rows(s).filter(i=>i&&i.title&&(i.kind==="tugas"||i.kind==="agenda"));const first=!ready.p;ready.p=1;
  if(first){setTimeout(()=>seedKuliah2().catch(e=>console.warn("kuliah",e)),8000);setTimeout(()=>seedLiburKuliah().catch(e=>console.warn("libur kuliah",e)),9000);renderApps();migrateOld();checkRem()}soon()});
db.collection("dp_kuliah").onSnapshot(s=>{sems=rows(s);soon()});
db.collection("dp_cek").onSnapshot(s=>{cek={};s.docs.forEach(d=>cek[d.id]=(d.data()||{}).done||{});soon()});
db.collection("dp_target").onSnapshot(s=>{targets=rows(s);ready.t=1;soon()});
db.collection("dp_habit").onSnapshot(s=>{habits=rows(s);ready.h=1;soon()});
db.doc("dp_kal/aturan").onSnapshot(async s=>{if(s.exists){kal=s.data();soon()}else if(!kal){kal=clone(KAL_DEF);await db.doc("dp_kal/aturan").set(kal);}});
db.collection("wk_agenda").onSnapshot(s=>{wkAg=rows(s);soon()});
db.doc("td_app/kalender").onSnapshot(s=>{tdEv=s.exists?((s.data()||{}).items||[]):[];soon()});
setInterval(()=>{if(S._d!==today()){S._d=today();soon()}},60000);S._d=today();
window.__dp={items:()=>items,openForm,undo};
})();
