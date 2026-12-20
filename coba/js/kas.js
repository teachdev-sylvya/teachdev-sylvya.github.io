/* =====================================================================
   Devy's Planner — baris "Buku Kas" (grafik bulan ini, total aset, catat harian).
   Memakai data yang SAMA dengan aplikasi Buku Kas Devy (/BukuKas/):
   - localStorage "bukukas-devy"     : data (satu origin teachdev-sylvya.github.io)
   - localStorage "bukukas-devy-gh"  : token & id gist sinkron (dipakai bersama)
   - gist file "bukukas-devy.json"   : data antarperangkat (updatedAt terbaru menang)
   Setiap catatan baru: ambil data terbaru dari gist dulu, tambahkan transaksi,
   lalu simpan ke perangkat dan kirim ke gist, jadi tidak menimpa catatan lain.
   ===================================================================== */
(function(){
"use strict";
const LS="bukukas-devy",GKEY=LS+"-gh",GFILE="bukukas-devy.json";
const $=s=>document.querySelector(s);
const esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const pad=n=>String(n).padStart(2,"0");
const ymd=d=>d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate());
const today=()=>ymd(new Date());
const uid0=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const rp=n=>"Rp"+Math.round(n).toLocaleString("id-ID");
const rpS=n=>{const a=Math.abs(n),s=n<0?"−":"";if(a>=1e9)return s+"Rp"+(a/1e9).toLocaleString("id-ID",{maximumFractionDigits:2})+" M";if(a>=1e6)return s+"Rp"+(a/1e6).toLocaleString("id-ID",{maximumFractionDigits:1})+" jt";if(a>=1e3)return s+"Rp"+Math.round(a/1e3)+" rb";return s+"Rp"+a};
const BULAN=["Januari","Februari","Maret","April","Mei","Juni","Juli","Agustus","September","Oktober","November","Desember"];

/* kategori sama dengan Buku Kas Devy (nama + kata kunci) */
const KAT={out:[["Makan & minum","makan minum sarapan resto gofood grabfood shopeefood bakso nasi"],["Jajan","jajan snack cemilan camilan boba es krim kopi"],["Tabungan","nabung tabungan celengan"],["Listrik","listrik pln token"],["Air","pdam palyja aetra tagihan air bayar air"],["Gas","gas lpg elpiji pgn"],["Belanja rumah","beras sayur pasar belanja minyak sabun indomaret alfamart galon telur ikan ayam daging"],["Tol","tol etoll e-toll gerbang jalan tol"],["Transportasi","bensin bbm pertalite pertamax parkir ojek gojek krl busway servis motor mobil"],["Tagihan lain","iuran ipl bpjs wifi indihome sampah tagihan"],["Pulsa & internet","pulsa kuota data"],["Pendidikan & kuliah","spp kuliah ukt buku fotokopi print makalah sekolah les seminar"],["Kesehatan","obat dokter klinik apotek vitamin rumah sakit"],["Anak","anak susu popok mainan saku"],["Nafkah orang tua","ortu orang tua mertua ibu bapak mama papa umi abi"],["Sedekah & infaq","sedekah infaq infak wakaf donasi masjid kajian"],["Zakat","zakat"],["Olahraga","gym zumba trainer pt"],["Cicilan & hutang","cicilan kredit angsuran paylater kpr hutang"],["Biaya admin bank","admin biaya transfer bulanan materai"],["Pajak bank","pajak pph"],["Tip","tip tips tipping"],["Liburan & wisata","liburan wisata rekreasi tiket masuk tour oleh-oleh"],["Hotel & penginapan","hotel penginapan villa homestay airbnb traveloka tiket.com menginap resort"],["Pakaian & pribadi","baju gamis jilbab kerudung khimar skincare salon sepatu tas"],["Lainnya",""]],
 in:[["Gaji Devy","gaji devy","Devy"],["Sertifikasi Devy","sertifikasi tpg","Devy"],["Insentif Devy","insentif tpp tukin tunjangan","Devy"],["Lainnya Devy","honor narasumber mentor pengawas panitia lembur devy","Devy"],["Gaji Pak Akbar","gaji akbar suami","Pak Akbar"],["Bonus Pak Akbar","bonus akbar suami","Pak Akbar"],["Hadiah / pemberian","hadiah thr kado dikasih pemberian","Lainnya"],["Usaha / jualan","jualan penjualan usaha order laba","Lainnya"],["Bunga bank","bunga giro","Lainnya"],["Investasi / bagi hasil","bagi hasil dividen investasi emas","Lainnya"],["Lainnya","","Lainnya"]]};
const AKD=[["tunai","Tunai (cash)","kas"],["bjb","BJB","bank"],["mandiri","Mandiri","bank"],["bca","BCA","bank"],["ovo","OVO","ewallet"],["shopeepay","ShopeePay","ewallet"],["gopay","GoPay","ewallet"],["isaku","i.saku","ewallet"],["emoney","E-money","ewallet"]].map(([id,nm,j])=>({id,nm,j,awal:0,tgl:"",z:true}));
const AM={kas:"Tunai",bank:"Transfer bank",ewallet:"E-wallet"};
const JN={dompet:"Rekening & dompet",emas:"Emas / logam mulia",perhiasan:"Perhiasan emas",haji:"Tabungan haji",invest:"Deposito / investasi",piutang:"Piutang",properti:"Rumah / tanah",kendaraan:"Kendaraan",lain:"Lainnya"};

/* ---------- data ---------- */
const norm=v=>{const o={tx:{},aset:[],bud:[],akun:JSON.parse(JSON.stringify(AKD)),set:{emas:2500000,haul:true},updatedAt:0};if(!v||typeof v!=="object")return o;
  Object.keys(v).forEach(k=>{if(!(k in o))o[k]=v[k]});           /* simpan kolom lain apa adanya */
  if(Array.isArray(v.bud))o.bud=v.bud;if(Array.isArray(v.akun))o.akun=v.akun;
  if(v.tx&&typeof v.tx==="object")Object.entries(v.tx).forEach(([m,a])=>{if(/^\d{4}-\d{2}$/.test(m)&&Array.isArray(a)&&a.length)o.tx[m]=a});
  if(Array.isArray(v.aset))o.aset=v.aset;o.set={...o.set,...(v.set||{})};o.updatedAt=+v.updatedAt||0;return o};
let K=null,gh={token:"",id:""},status="",busy=false;
const readLocal=()=>{try{const s=localStorage.getItem(LS);return s?norm(JSON.parse(s)):null}catch(e){return null}};
const writeLocal=()=>{try{localStorage.setItem(LS,JSON.stringify(K));return true}catch(e){return false}};
const loadGh=()=>{try{gh={token:"",id:"",...JSON.parse(localStorage.getItem(GKEY)||"{}")}}catch(e){}};
const synced=()=>!!(gh.token&&gh.id);
async function api(path,opt){const r=await fetch("https://api.github.com"+path,{headers:{Authorization:"Bearer "+gh.token,Accept:"application/vnd.github+json","Content-Type":"application/json"},cache:"no-store",...(opt||{})});
  if(!r.ok){const e=new Error("http "+r.status);e.status=r.status;throw e}return r.json()}
async function readGist(){const g=await api("/gists/"+gh.id);const f=g.files&&g.files[GFILE];if(!f)return null;
  const t=f.truncated?await (await fetch(f.raw_url)).text():f.content;try{return norm(JSON.parse(t))}catch(e){return null}}
/* ambil versi terbaru (perangkat vs akun) */
async function fresh(){loadGh();const loc=readLocal();noData=!loc&&!synced();K=loc||K||norm(null);
  if(synced()&&navigator.onLine){try{const r=await readGist();if(r&&r.updatedAt>(K.updatedAt||0)){K=r;writeLocal()}status=""}
    catch(e){status=e.status===401?"Token GitHub Buku Kas tidak berlaku lagi. Sambungkan ulang di aplikasi Buku Kas.":"Belum tersinkron (offline). Catatan tetap tersimpan di perangkat ini."}}
  return K}
async function commit(fn){ /* ubah data dengan aman: ambil terbaru → ubah → simpan → kirim */
  await fresh();fn(K);K.updatedAt=Date.now();writeLocal();
  if(synced()&&navigator.onLine){try{await api("/gists/"+gh.id,{method:"PATCH",body:JSON.stringify({files:{[GFILE]:{content:JSON.stringify(K)}}})});status=""}
    catch(e){status="Tersimpan di perangkat, tetapi belum terkirim ke akun. Akan ikut terkirim saat Buku Kas dibuka."}}
  draw()}

/* ---------- hitungan (sama dengan Buku Kas) ---------- */
const allTx=()=>Object.values(K.tx).flat();
function saldo(id){const a=K.akun.find(x=>x.id===id);if(!a)return 0;let s=+a.awal||0;const f=a.tgl||"";
  allTx().forEach(t=>{if(t.d<f||t.x)return;if(t.a===id)s+=t.t==="in"?t.n:-t.n;if(t.t==="tf"&&t.b===id)s+=t.n});return s}
const totSaldo=()=>K.akun.reduce((s,a)=>s+saldo(a.id),0);
const isG=a=>a.j==="emas"||a.j==="perhiasan";
const aVal=a=>{if(isG(a)&&(+a.g>0)&&(K.set.emas>0))return (+a.g)*(a.j==="perhiasan"?(+a.kr||24)/24:1)*K.set.emas;return +a.n||0};
const allAset=()=>[...K.aset,...allTx().filter(t=>t.t==="inv").map(t=>({nm:t.c,j:t.j||"invest",g:t.g,kr:t.kr,n:t.n}))];

/* ---------- tampilan ---------- */
let view=null,fT="out",fK="",fKman=false,fA="",undoTx=null;
const mKey=()=>view.y+"-"+pad(view.m+1);
function drawGraf(){const el=$("#sKasG");if(!el)return;
  if(!view){const n=new Date();view={y:n.getFullYear(),m:n.getMonth()}}
  const mk=mKey(),L=(K.tx[mk]||[]).filter(t=>t.t==="in"||t.t==="out");
  const tin=L.filter(t=>t.t==="in").reduce((s,t)=>s+t.n,0),tout=L.filter(t=>t.t==="out").reduce((s,t)=>s+t.n,0);
  const top=Object.entries(L.filter(t=>t.t==="out").reduce((o,t)=>(o[t.k||"Lainnya"]=(o[t.k||"Lainnya"]||0)+t.n,o),{})).sort((a,b)=>b[1]-a[1]).slice(0,3);
  el.innerHTML=`<h2>📈 Keuangan Bulan Ini<span class="sp"></span></h2>
   <div class="calnav kasnav"><button data-knav="-1" aria-label="Bulan sebelumnya">‹</button><b>${BULAN[view.m]} ${view.y}</b><button data-knav="1" aria-label="Bulan berikutnya">›</button></div>
   <div class="kstat"><div class="in"><span>Masuk</span><b>${rpS(tin)}</b></div><div class="out"><span>Keluar</span><b>${rpS(tout)}</b></div><div class="${tin-tout<0?"neg":""}"><span>Selisih</span><b>${rpS(tin-tout)}</b></div></div>
   <button class="kgraf" id="kGraf" data-krinci aria-label="Diagram donat pemasukan dan pengeluaran ${BULAN[view.m]}, ketuk untuk rincian"></button>
   <div class="klegend"><span><i style="background:#3f9a62"></i>Pemasukan</span><span><i style="background:#d9577a"></i>Pengeluaran</span><span class="mut">ketuk donat untuk rincian</span></div>`;
  plot(L);}
/* donat: pemasukan vs pengeluaran, tengah = selisih */
function plot(L){const box=$("#kGraf");if(!box)return;const W=box.clientWidth||260,H=box.clientHeight||170;
  const tin=L.filter(t=>t.t==="in").reduce((s,t)=>s+t.n,0),tout=L.filter(t=>t.t==="out").reduce((s,t)=>s+t.n,0),tot=tin+tout;
  const D=Math.max(120,Math.min(W,H)-14),sw=Math.max(16,Math.min(34,D*.12)),R=D/2-sw/2-2,cx=W/2,cy=H/2,C=2*Math.PI*R;
  const fin=tot?C*tin/tot:0;const sel=tin-tout;
  box.innerHTML=`<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" aria-hidden="true">
    <circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="#f2ecfa" stroke-width="${sw}"/>
    ${tot?`<circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="#d9577a" stroke-width="${sw}" stroke-dasharray="${C} 0" transform="rotate(-90 ${cx} ${cy})"/>
    <circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="#3f9a62" stroke-width="${sw}" stroke-dasharray="${fin} ${C}" transform="rotate(-90 ${cx} ${cy})"/>`:""}
    <text x="${cx}" y="${cy-8}" text-anchor="middle" font-family="Nunito" font-weight="800" font-size="12" fill="#857a9c">${tot?"Selisih":"Belum ada catatan"}</text>
    ${tot?`<text x="${cx}" y="${cy+16}" text-anchor="middle" font-family="Fredoka" font-weight="600" font-size="${Math.max(16,Math.min(24,R/3.2))}" fill="${sel<0?"#d9577a":"#3f9a62"}">${esc(rpS(sel))}</text>
    ${R>=80?"":"<!--"}<text x="${cx}" y="${cy+34}" text-anchor="middle" font-family="Nunito" font-weight="800" font-size="11" fill="#857a9c">${Math.round(tout/Math.max(1,tin)*100)}% dari pemasukan terpakai</text>${R>=80?"":"-->"}`:""}</svg>`}
/* rincian per kategori (popup) */
function openRinci(){const mk=mKey(),L=(K.tx[mk]||[]).filter(t=>t.t==="in"||t.t==="out");
  const grp=t=>{const o={};L.filter(x=>x.t===t).forEach(x=>{const k=x.k||"Lainnya";(o[k]||=[]).push(x)});return Object.entries(o).map(([k,a])=>[k,a.reduce((s,x)=>s+x.n,0),a.sort((p,q)=>q.d.localeCompare(p.d))]).sort((p,q)=>q[1]-p[1])};
  const sec=(t,ttl,col)=>{const G=grp(t),T=G.reduce((s,x)=>s+x[1],0);
    return `<div class="sec-h" style="color:${col}">${ttl} · ${rp(T)}</div>`+(G.map(([k,v,a])=>`<details class="krc"><summary><span class="nm">${esc(k)}</span><span class="v">${rp(v)} <em>${T?Math.round(v/T*100):0}%</em></span><span class="tr"><i style="width:${G[0][1]?v/G[0][1]*100:0}%;background:${col}"></i></span></summary>
      ${a.map(x=>`<div class="krt"><span>${esc(x.d.slice(8))}/${esc(x.d.slice(5,7))}</span><span class="c">${esc(x.c||x.k)}<small>${esc((K.akun.find(z=>z.id===x.a)||{}).nm||"")}</small></span><b>${rp(x.n)}</b></div>`).join("")}</details>`).join("")||`<div class="empty">Belum ada.</div>`)};
  const bg=document.createElement("div");bg.className="bg";document.body.appendChild(bg);
  bg.innerHTML=`<div class="sheet"><h2>📈 Rincian ${BULAN[view.m]} ${view.y}</h2><div class="results">${sec("in","Pemasukan","#3f9a62")}${sec("out","Pengeluaran","#d9577a")}</div>
    <div class="empty" style="font-size:12px">Ketuk kategori untuk melihat daftar transaksinya. Ubah atau hapus transaksi lewat Buku Kas.</div>
    <div class="acts"><a class="btn l" href="../BukuKas/#laporan" style="text-decoration:none">Buka laporan Buku Kas ↗</a><span class="sp"></span><button type="button" class="btn l" data-krx>Tutup</button></div></div>`;
  bg.addEventListener("click",e=>{if(e.target===bg||e.target.closest("[data-krx]"))bg.remove()})}
function drawAset(){const el=$("#sKasA");if(!el)return;
  const AA=allAset(),as=AA.filter(a=>a.j!=="hutang"),hu=K.aset.filter(a=>a.j==="hutang");
  const TD=totSaldo(),TA=as.reduce((s,a)=>s+aVal(a),0)+TD,TH=hu.reduce((s,a)=>s+aVal(a),0);
  const g={};if(TD)g.dompet=TD;as.forEach(a=>g[a.j]=(g[a.j]||0)+aVal(a));const arr=Object.entries(g).filter(x=>x[1]>0).sort((a,b)=>b[1]-a[1]);
  const top=arr.slice(0,5),rest=arr.slice(5).reduce((s,x)=>s+x[1],0);if(rest)top.push(["lain",rest]);
  const wal=K.akun.map(a=>[a.nm,saldo(a.id)]).filter(x=>x[1]).sort((a,b)=>b[1]-a[1]).slice(0,4);
  el.innerHTML=`<h2>💎 Total Aset<span class="sp"></span><a class="mini lk" href="../BukuKas/#aset">Buka Buku Kas ↗</a></h2>
   <div class="kbig"><b>${rp(TA)}</b><span>Kekayaan bersih <strong>${rp(TA-TH)}</strong>${TH?` · hutang ${rpS(TH)}`:""}</span></div>
   <div class="kbars">${top.map(([j,v])=>`<div class="bar"><div class="lb"><span>${esc(JN[j]||"Lainnya")}</span><span>${rpS(v)} · ${TA?Math.round(v/TA*100):0}%</span></div><div class="tr"><i style="width:${top[0][1]?v/top[0][1]*100:0}%;background:${j==="emas"||j==="perhiasan"?"#d99a12":j==="dompet"?"#7b4bc4":"#3d8fd6"}"></i></div></div>`).join("")||`<div class="empty">Belum ada aset tercatat.</div>`}</div>
   ${wal.length?`<div class="sec-h">Saldo dompet terbesar</div><div class="kwal">${wal.map(([n,v])=>`<span><em>${esc(n)}</em><b class="${v<0?"neg":""}">${rpS(v)}</b></span>`).join("")}</div>`:""}
   <div class="empty kfoot">Harga emas ${rp(K.set.emas||0)}/gram · ubah di Buku Kas</div>`}
const guess=(t,c)=>{c=c.toLowerCase();if(!c.trim())return "";let best="",sc=0;KAT[t].forEach(([n,kw])=>{let s=0;(kw||"").split(" ").filter(Boolean).forEach(w=>{if(c.includes(w))s+=w.length});if(s>sc){sc=s;best=n}});return best};
function catOpts(){if(fT==="out")return KAT.out.map(([n])=>`<option ${n===fK?"selected":""}>${esc(n)}</option>`).join("");
  const gr={};KAT.in.forEach(([n,,g])=>(gr[g]||=[]).push(n));return Object.entries(gr).map(([g,a])=>`<optgroup label="${esc(g)}">${a.map(n=>`<option ${n===fK?"selected":""}>${esc(n)}</option>`).join("")}</optgroup>`).join("")}
let noData=false;
function drawCatat(){const el=$("#sKasC");if(!el)return;
  if(!fK)fK=fT==="out"?"Makan & minum":"Gaji Devy";if(!fA)fA=(fT==="out"&&K.set.lastA)||K.akun[0]&&K.akun[0].id||"";
  const ds=today(),L=(K.tx[ds.slice(0,7)]||[]).filter(t=>t.d===ds&&(t.t==="in"||t.t==="out")&&!t.ln).slice().reverse();
  const keep=document.activeElement&&el.contains(document.activeElement)?document.activeElement.id:"";
  const vals={kN:$("#kN")&&$("#kN").value,kC:$("#kC")&&$("#kC").value,kD:$("#kD")&&$("#kD").value};
  el.innerHTML=`<h2>✍️ Catat Hari Ini<span class="sp"></span><span class="tag">${synced()?"☁ tersinkron Buku Kas":"tersimpan di perangkat"}</span></h2>
   <form id="kForm" autocomplete="off">
    <div class="seg kseg"><button type="button" data-kt="out" class="${fT==="out"?"on":""}">− Pengeluaran</button><button type="button" data-kt="in" class="${fT==="in"?"on":""}">＋ Pemasukan</button></div>
    <div class="f2"><label class="f">Nominal (Rp)<input id="kN" inputmode="numeric" placeholder="0" required></label>
     <label class="f">Tanggal<input id="kD" type="date" value="${ds}"></label></div>
    <label class="f">Catatan<input id="kC" placeholder="${fT==="out"?"mis. makan siang, token listrik":"mis. gaji, honor narasumber"}" maxlength="120"></label>
    <div class="f2"><label class="f">Kategori<select id="kK">${catOpts()}</select></label>
     <label class="f">${fT==="out"?"Sumber dana":"Masuk ke"}<select id="kA">${K.akun.map(a=>`<option value="${esc(a.id)}" ${a.id===fA?"selected":""}>${esc(a.nm)}</option>`).join("")}</select></label></div>
    <button class="btn kgo" ${busy?"disabled":""}>${busy?"Menyimpan…":"Simpan "+(fT==="out"?"pengeluaran":"pemasukan")}</button>
   </form>
   ${status?`<div class="kwarn">${esc(status)}</div>`:""}
   ${!synced()?`<details class="kcon" ${noData?"open":""}><summary>☁ Sambungkan ke data Buku Kas di akun GitHub</summary>
     <p>${noData?"Data Buku Kas belum ada di perangkat ini. ":""}Tempel token GitHub yang sama dengan di Buku Kas (izin <i>gist</i>), atau buka Buku Kas sekali di perangkat ini lalu sambungkan di menu Atur.</p>
     <div class="krow"><input id="kTok" type="password" placeholder="ghp_… / github_pat_…" autocomplete="off"><button type="button" class="btn" id="kTokOk">Sambungkan</button></div></details>`:""}
   <div class="sec-h">Tercatat hari ini (${L.length})</div>
   <div class="scr kl">${L.map(t=>`<div class="it" style="cursor:default"><span class="kamt ${t.t}">${t.t==="in"?"+":"−"}${rpS(t.n)}</span><div class="bd"><div class="tt">${esc(t.c||t.k)}</div><div class="mt"><span class="chip">${esc(t.k)}</span><span class="chip" style="background:#f3f0fa;color:#857a9c">${esc((K.akun.find(a=>a.id===t.a)||{}).nm||"—")}</span></div></div><button class="x" data-kdel="${esc(t.id)}" aria-label="Hapus">✕</button></div>`).join("")||`<div class="empty">Belum ada catatan hari ini.</div>`}</div>`;
  if(vals.kN!=null){$("#kN").value=vals.kN||"";$("#kC").value=vals.kC||"";if(vals.kD)$("#kD").value=vals.kD}
  if(keep&&$("#"+keep))$("#"+keep).focus()}
function draw(){if(!K)return;drawGraf();drawAset();drawCatat()}
function toast(msg,undo){let t=$(".toast");if(t)t.remove();t=document.createElement("div");t.className="toast";
  t.innerHTML=`<span>${esc(msg)}</span>`+(undo?`<button>Urungkan</button>`:"");document.body.appendChild(t);
  if(undo)t.querySelector("button").onclick=()=>{t.remove();undo()};setTimeout(()=>t.remove(),undo?7000:3500)}
const num=s=>+String(s||"").replace(/[^\d]/g,"")||0;

/* ---------- aksi ---------- */
document.addEventListener("click",async e=>{const t=e.target;
  if(t.closest("[data-krinci]")){openRinci();return}
  const kn=t.closest("[data-knav]");if(kn){view.m+=+kn.dataset.knav;if(view.m<0){view.m=11;view.y--}if(view.m>11){view.m=0;view.y++}drawGraf();return}
  const kt=t.closest("[data-kt]");if(kt){fT=kt.dataset.kt;fK="";fKman=false;fA=fT==="in"?(K.akun.find(a=>a.j==="bank")||K.akun[0]).id:(K.set.lastA||fA);drawCatat();return}
  const kd=t.closest("[data-kdel]");if(kd&&!busy){const id=kd.dataset.kdel;let gone=[];busy=true;
    await commit(D=>{Object.keys(D.tx).forEach(m=>{gone.push(...D.tx[m].filter(x=>x.id===id||x.ln===id));D.tx[m]=D.tx[m].filter(x=>x.id!==id&&x.ln!==id);if(!D.tx[m].length)delete D.tx[m]})});busy=false;draw();
    toast("Catatan dihapus",async()=>{busy=true;await commit(D=>gone.forEach(x=>{if(!allTxOf(D).some(y=>y.id===x.id))(D.tx[x.d.slice(0,7)]||=[]).push(x)}));busy=false;draw()});return}
});
document.addEventListener("click",async e=>{if(e.target.id!=="kTokOk")return;const tok=($("#kTok").value||"").trim();if(!tok)return;
  const prev=gh;gh={token:tok,id:""};e.target.disabled=true;e.target.textContent="Mencari…";
  try{await api("/user");let found=null;for(let p=1;p<=5&&!found;p++){const l=await api("/gists?per_page=100&page="+p);found=l.find(g=>g.files&&g.files[GFILE]);if(l.length<100)break}
    if(!found){gh=prev;toast("Data Buku Kas belum ada di akun ini. Sambungkan dulu dari aplikasi Buku Kas.");e.target.disabled=false;e.target.textContent="Sambungkan";return}
    gh.id=found.id;try{localStorage.setItem(GKEY,JSON.stringify(gh))}catch(x){}
    const r=await readGist();const loc=readLocal();if(r&&(!loc||r.updatedAt>=(loc.updatedAt||0))){K=r;writeLocal()}
    await fresh();draw();toast("Tersambung ✓ Data Buku Kas dimuat")}
  catch(x){gh=prev;toast(x.status===401?"Token tidak berlaku. Cek lagi tokennya.":"Gagal tersambung. Cek internet.");e.target.disabled=false;e.target.textContent="Sambungkan"}});
const allTxOf=D=>Object.values(D.tx).flat();
document.addEventListener("input",e=>{
  if(e.target.id==="kN"){const v=num(e.target.value);e.target.value=v?v.toLocaleString("id-ID"):""}
  if(e.target.id==="kC"&&!fKman){const g=guess(fT,e.target.value);if(g){fK=g;const s=$("#kK");if(s)s.value=g}}});
document.addEventListener("change",e=>{if(e.target.id==="kK"){fK=e.target.value;fKman=true}if(e.target.id==="kA")fA=e.target.value});
document.addEventListener("submit",async e=>{if(e.target.id!=="kForm")return;e.preventDefault();if(busy)return;
  const n=num($("#kN").value);if(!n){$("#kN").focus();return}
  if(noData){toast("Sambungkan dulu ke data Buku Kas supaya catatan tidak terpisah.");const c=$(".kcon");if(c)c.open=true;return}
  const d=$("#kD").value||today(),c=$("#kC").value.trim().slice(0,120),a=$("#kA").value,k=$("#kK").value,id=uid0();
  busy=true;drawCatat();
  await commit(D=>{const ak=D.akun.find(x=>x.id===a);const tx={id,d,t:fT,n,k,m:ak?AM[ak.j]||"":"",a,c,dari:"Devy's Planner"};
    if(d<today())tx.x=true;(D.tx[d.slice(0,7)]||=[]).push(tx);if(fT==="out")D.set.lastA=a});
  busy=false;const kind=fT==="out"?"Pengeluaran":"Pemasukan";fK="";fKman=false;
  $("#kN").value="";$("#kC").value="";draw();
  toast(kind+" "+rp(n)+" tersimpan"+(d<today()?" (catatan lampau, saldo tidak berubah)":""),async()=>{busy=true;await commit(D=>{Object.keys(D.tx).forEach(m=>{D.tx[m]=D.tx[m].filter(x=>x.id!==id);if(!D.tx[m].length)delete D.tx[m]})});busy=false;draw()});
});

/* grafik mengikuti lebar kartu */
let ro=null;
async function boot(){await fresh();draw();
  const g=$("#sKasG");if(g&&!ro){ro=new ResizeObserver(()=>{if(K&&view)plot((K.tx[mKey()]||[]).filter(t=>t.t==="in"||t.t==="out"))});ro.observe(g)}}
boot();
/* data terbaru saat kembali ke halaman (mis. setelah mencatat di Buku Kas) */
document.addEventListener("visibilitychange",async()=>{if(document.visibilityState==="visible"&&!busy){await fresh();draw()}});
window.addEventListener("storage",e=>{if(e.key===LS&&!busy){K=readLocal()||K;draw()}});
window.__kasRedraw=()=>{if(K)draw()};
})();
