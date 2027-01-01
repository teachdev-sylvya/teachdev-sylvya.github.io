/* Penyusun Jadwal Otomatis: dimuat store.js setelah kunci dibuka */
{
const $=i=>document.getElementById(i),h=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'),J=x=>JSON.parse(JSON.stringify(x));
const HR=['Senin','Selasa','Rabu','Kamis','Jumat'],TG=[7,8,9];
const WR=['#ffd9a8','#bfe3ff','#ffc4d6','#c7efc9','#e0ccff','#fff0a6','#b9f0ea','#ffcabf','#d3dcff','#f6c9f3','#dff0b0','#e6dccf','#c9e6e0','#f2d5dd'];
const POLA={6:['3+3','2+2+2'],5:['3+2'],4:['2+2','3+1'],3:['3','2+1'],2:['2','1+1'],1:['1'],7:['3+2+2'],8:['3+3+2','2+2+2+2'],9:['3+3+3']};
const kosong=()=>'0'.repeat(45);
function awal(){
 const L=[['PAI','Pendidikan Agama Islam',3,3,3],['PP','Pendidikan Pancasila',3,3,3],['BIN','Bahasa Indonesia',6,6,6],['MTK','Matematika',5,5,5],['IPA','Ilmu Pengetahuan Alam',5,5,5],['IPS','Ilmu Pengetahuan Sosial',4,4,4],['BIG','Bahasa Inggris',4,4,4],['PJOK','PJOK',3,3,3],['TIK','Informatika',3,3,3],['SB','Seni Budaya',3,3,3],['KKA','Koding & Kecerdasan Artifisial',2,0,0],['BK','Bimbingan Konseling',0,2,2]];
 return{v:1,sekolah:'SMP Negeri 5 Tangerang',periode:'Semester Genap 2026/2027',hari:[9,9,9,9,5],nk:[10,10,10],mapel:L.map((x,i)=>({id:x[0],kode:x[0],nama:x[1],jp:x.slice(2),warna:WR[i],off:x[0]==='PJOK'?'000000111'.repeat(4)+'000000000':kosong()})),guru:[],tugas:{},pola:{},maks:8,sebar:true,jadwal:{},inval:[]}}
const [KU,KV]=window.JDW_KOL||['app','versi'];
let S=awal(),ready=false,db=null,dl=null,U=[],R=[],versi=[];
let ui={ps:'',mode:'inval',tab:'jadwal',v:'induk',d:0,k:'7A',g:'',sel:null,q:'',dtk:60};
let run=null,hasil=null;

/* ---- data turunan ---- */
const kelas=()=>TG.flatMap((t,i)=>Array.from({length:S.nk[i]},(_,n)=>t+String.fromCharCode(65+n)));
const M=id=>S.mapel.find(m=>m.id===id),G=id=>S.guru.find(g=>g.id===id);
const ga=(k,m)=>{const g=S.tugas[k]?.[m];return g&&G(g)?g:null}; // guru asli
/* Guru inval: pemilik kelas tidak diubah. Selama belum selesai, jam guru asli dan inval sama-sama dijaga */
const isoHari=(t=new Date)=>t.getFullYear()+'-'+String(t.getMonth()+1).padStart(2,'0')+'-'+String(t.getDate()).padStart(2,'0');
const usai=r=>!!r.tutup||!!(r.selesai&&r.selesai<isoHari());
const iv=()=>S.inval.filter(r=>!usai(r)&&G(r.guru));
const inv=(k,m)=>{for(const r of iv()){const g=r.ganti[k+'|'+m];if(g&&G(g)&&ga(k,m)===r.guru)return g}return null};
const gt=(k,m)=>(ui.mode!=='asli'&&inv(k,m))||ga(k,m);
const gts=(k,m)=>[...new Set([ga(k,m),inv(k,m)])].filter(Boolean);
const tglI=t=>t?new Date(t+'T00:00').toLocaleDateString('id-ID',{day:'numeric',month:'short',year:'numeric'}):'belum diisi';
const jpm=(m,k)=>+m.jp[k[0]-7]||0;
const pola=n=>(S.pola[n]||POLA[n]?.[0]||'3+'.repeat(n/3|0)+(n%3||'')).split('+').map(Number).filter(Boolean);
const butuh=k=>S.mapel.flatMap(m=>jpm(m,k)?pola(jpm(m,k)).map(len=>({m:m.id,len})):[]);
const total=()=>S.hari.reduce((a,b)=>a+b,0);
const baca=k=>{const a=(S.jadwal[k]||'').split('|');return S.hari.map((_,d)=>(a[d]||'').split(' ').filter(Boolean).map(x=>{const lock=x.endsWith('!'),[m,l]=x.replace('!','').split(':');return{m,len:+l,lock}}))};
const tulis=w=>w.map(d=>d.map(x=>x.m+':'+x.len+(x.lock?'!':'')).join(' ')).join('|');
const posisi=w=>w.flatMap((l,d)=>{let j=0;return l.map((x,i)=>{const r={...x,d,i,j};j+=x.len;return r})});
const bebanG=(f=gt)=>{const b={};for(const k of kelas())for(const m of S.mapel){const g=f(k,m.id),n=jpm(m,k);if(g&&n)b[g]=(b[g]||0)+n}return b};
const ringkas=a=>{const o=[];for(const t of TG){const x=a.filter(k=>+k[0]===t).map(k=>k.charCodeAt(1));for(let i=0;i<x.length;i++){let j=i;while(x[j+1]===x[j]+1)j++;const c=n=>String.fromCharCode(n);o.push(t+c(x[i])+(j>i?(j>i+1?'–':', '+t)+c(x[j]):''));i=j}}return o.join(', ')};
const tugasG=(g,f=gt)=>S.mapel.map(m=>{const a=kelas().filter(k=>jpm(m,k)&&f(k,m.id)===g);return a.length?m.kode+' '+ringkas(a):''}).filter(Boolean).join(' · ');
const ada=()=>kelas().some(k=>S.jadwal[k]);
function okupasi(){const o={};for(const k of kelas())for(const x of posisi(baca(k))){for(const g of gts(k,x.m))for(let j=x.j;j<x.j+x.len;j++)(o[g+x.d+'.'+j]=o[g+x.d+'.'+j]||[]).push(k)}return o}
function salahSesi(k,x,o,w){ // daftar masalah satu sesi
 const r=[],m=M(x.m);if(!m)return r;let a=0;const A=ga(k,x.m),I=inv(k,x.m);
 for(let j=x.j;j<x.j+x.len;j++)if(m.off[x.d*9+j]==='1')a=1;if(a)r.push(m.kode+' tidak boleh di jam ini');
 for(const g of gts(k,x.m)){const gg=G(g),c=new Set,ket=I?(g===I?' (selama inval)':' (saat sudah masuk lagi)'):'';let b=0;
 for(let j=x.j;j<x.j+x.len;j++){for(const z of o[g+x.d+'.'+j]||[])if(z!==k)c.add(z);if(gg.off[x.d*9+j]==='1')b=1}
 if(c.size)r.push(gg.nama+' bentrok dengan '+[...c].join(', ')+ket);if(b)r.push(gg.nama+' tidak bisa di jam ini'+ket)}
 if(w[x.d].filter(y=>y.m===x.m).length>1)r.push(m.kode+' dua kali sehari');return r}
function periksa(){
 const o=okupasi(),r=[];
 for(const k of kelas()){const w=baca(k),n={};if(!S.jadwal[k]){r.push({k,t:'Kelas '+k+' belum ada jadwalnya'});continue}
  for(const x of posisi(w))for(const t of salahSesi(k,x,o,w))r.push({k,t:`${k} ${HR[x.d]} jam ${x.j+1}: ${t}`});
  const a=butuh(k).map(x=>x.m+x.len).sort().join(),b=w.flat().filter(x=>x.m!=='-').map(x=>x.m+x.len).sort().join();
  if(a!==b||w.some((l,d)=>l.reduce((s,x)=>s+x.len,0)!==S.hari[d]))r.push({k,t:`Kelas ${k}: JP mapel sudah berubah, perlu disusun ulang`})}
 return r}
/* aturan: setiap guru mengajar setiap hari, minimal 2 JP. Kecuali guru BK, guru yang cuti, yang jadwalnya dikunci, dan yang dipilih sendiri */
function aturanH(){const Q={},cuti=new Set(iv().map(r=>r.guru)),bbs=S.bebasH||[];if(!S.sebar)return Q;
 for(const g of S.guru)Q[g.id]={asli:0,inval:0,bk:1,m:new Set};
 for(const k of kelas()){for(const y of butuh(k)){const a=ga(k,y.m),i=inv(k,y.m),bk=/^bk$|bimbingan/i.test(M(y.m).kode)||/bimbingan/i.test(M(y.m).nama);if(Q[a]){Q[a].asli++;if(!bk)Q[a].bk=0;Q[a].m.add(y.m)}if(i&&Q[i]){Q[i].inval++;if(!bk)Q[i].bk=0;Q[i].m.add(y.m)}}}
 const kc={};for(const k of kelas())for(const y of posisi(baca(k)))if(y.lock)for(const g of gts(k,y.m))kc[g]=(kc[g]||0)+1;
 for(const g of S.guru){const q=Q[g.id],n=q.asli+q.inval;q.buka=S.hari.map((h,d)=>{let c=0,mx=0;for(let j=0;j<h;j++){c=g.off[d*9+j]==='1'||[...q.m].every(m=>M(m).off[d*9+j]==='1')?0:c+1;mx=Math.max(mx,c)}return mx>1?1:0});const b=q.buka.reduce((a,c)=>a+c,0);
  q.sebab=!n?'belum ada tugas':cuti.has(g.id)?'sedang cuti':q.bk?'guru BK':bbs.includes(g.id)?'dikecualikan':kc[g.id]>=n?'jadwalnya dikunci':'';
  q.ikut=q.asli<b; /* jam inval baru dihitung kalau jam aslinya sendiri tidak cukup */
  q.perlu=q.sebab?0:Math.min(b,q.ikut?n:q.asli);q.sesi=q.ikut?n:q.asli;q.b=b}
 return Q}
function periksaH(){if(!S.sebar||!ada())return[];const Q=aturanH(),l={};for(const k of kelas())for(const y of posisi(baca(k)))for(const g of new Set([ga(k,y.m),inv(k,y.m)]))if(Q[g]&&(g===ga(k,y.m)||Q[g].ikut))(l[g]=l[g]||[0,0,0,0,0])[y.d]+=y.len;
 return S.guru.flatMap(g=>{const q=Q[g.id];if(!q.perlu)return[];const e=HR.map((_,d)=>d).filter(d=>q.buka[d]&&(l[g.id]?.[d]||0)<2);return q.b-e.length<q.perlu?[`${g.nama.split(',')[0]} belum mengajar hari ${e.map(d=>HR[d]).join(', ')}${q.perlu<q.b?` (pertemuannya cukup untuk ${q.perlu} hari)`:''}`]:[]})}
function siap(){ // sebelum menyusun
 const no=[],hati=[],n=total();
 TG.forEach((t,i)=>{if(!S.nk[i])return;const s=S.mapel.reduce((a,m)=>a+(+m.jp[i]||0),0);if(s>n)no.push(`Kelas ${t}: total ${s} JP, melebihi ${n} JP per minggu`);else if(s<n)hati.push(`Kelas ${t}: total ${s} JP, ${n-s} jam akan kosong`)});
 const b={};for(const k of kelas())for(const m of S.mapel)for(const g of gts(k,m.id))b[g]=(b[g]||0)+jpm(m,k);for(const g of S.guru){let f=0;S.hari.forEach((n,d)=>{for(let j=0;j<n;j++)f+=g.off[d*9+j]!=='1'});if((b[g.id]||0)>f)no.push(`${g.nama}: ${b[g.id]} JP, tetapi jam yang tersedia hanya ${f}`)}
 for(const m of S.mapel){const a=kelas().filter(k=>jpm(m,k)&&!ga(k,m.id));if(a.length)hati.push(`${m.kode} belum ada gurunya: ${ringkas(a)}`)}
 return{no,hati}}

/* ---- simpan, urungkan ---- */
let tm,dirty=false,sibuk=false;
const stat=t=>{$('sub').textContent=S.sekolah+' · '+S.periode+(t?' · '+t:'')};
function simpan(){dirty=true;stat('menyimpan…');clearTimeout(tm);tm=setTimeout(kirim,500);if(!db)try{localStorage.setItem('jadwal30',JSON.stringify(S))}catch{}}
async function kirim(){if(sibuk)return;if(!db){stat('hanya tersimpan di perangkat ini');return}sibuk=true;dirty=false;try{await db.doc(KU+'/utama').set(J(S));stat(dirty?'menyimpan…':'tersimpan')}catch(e){dirty=true;stat('BELUM tersimpan');toast('Belum tersimpan ke server. Periksa internet, lalu ubah sesuatu untuk mencoba lagi.')}sibuk=false;if(dirty&&db){clearTimeout(tm);tm=setTimeout(kirim,4000)}}
function ubah(f){if(!ready)return toast('Tunggu sebentar, data masih dimuat.');const a=JSON.stringify(S);f();if(JSON.stringify(S)===a)return;U.push(a);if(U.length>60)U.shift();R=[];ubahan++;simpan();gambar()}
function balik(a,b){if(!a.length)return;b.push(JSON.stringify(S));S=JSON.parse(a.pop());ui.sel=null;simpan();gambar();if($('dlg').open)$('dlg').close()}
let ubahan=0;
async function simpanKini(){document.activeElement?.blur?.();if(!ubahan)return;ubahan=0;if(db){clearTimeout(tm);if(dirty)await kirim();if(dirty)return;if(window.JDW_KOL)await new Promise(y=>setTimeout(y,1300))}toast('Perubahan terakhir sudah disimpan.')}
let tt;function toast(t){const e=$('toast');e.textContent=t;e.hidden=false;clearTimeout(tt);tt=setTimeout(()=>e.hidden=true,4200)}

/* ---- geser: ke kanan urutan bertambah, ke kiri berkurang ---- */
const GS=(id,sel)=>`<div class="gs"><button data-a="gs" data-id="${id}" data-v="-1" aria-label="Sebelumnya">‹</button>${sel}<button data-a="gs" data-id="${id}" data-v="1" aria-label="Berikutnya">›</button></div>`;
function geser(id,a){const e=$(id);if(!e)return;const i=e.selectedIndex+a;if(i<0||i>=e.options.length)return toast(a>0?'Ini sudah yang terakhir.':'Ini sudah yang pertama.');e.selectedIndex=i;e.dispatchEvent(new Event('change',{bubbles:true}));const z=id==='fps'?$('pra'):/^l/.test(id)?null:$('gsz');if(z&&!matchMedia('(prefers-reduced-motion:reduce)').matches)z.animate([{transform:`translateX(${-36*a}px)`,opacity:.35},{transform:'none',opacity:1}],{duration:170,easing:'ease-out'})}
const zonaG=t=>t.closest('#pra')?'fps':t.closest('#lb')?($('lp')?'lp':$('ll')?'ll':''):t.closest('#gsz')?{induk:'fd',kelas:'fk',guru:'fg'}[ui.v]:'';
let gsA=null;
document.addEventListener('touchstart',e=>{gsA=null;if(e.touches.length!==1)return;const t=e.target,id=t.closest&&zonaG(t);if(!id)return;let q=t;while(q&&q!==document.body&&!(q.scrollWidth>q.clientWidth+4&&/auto|scroll/.test(getComputedStyle(q).overflowX)))q=q.parentElement;if(q===document.body)q=null;gsA={id,x:e.touches[0].clientX,y:e.touches[0].clientY,w:Date.now(),kiri:!q||q.scrollLeft<=2,kanan:!q||q.scrollLeft>=q.scrollWidth-q.clientWidth-2}},{passive:true});
document.addEventListener('touchmove',e=>{if(e.touches.length>1)gsA=null},{passive:true});
document.addEventListener('touchend',e=>{const g=gsA;gsA=null;if(!g)return;const c=e.changedTouches[0],x=c.clientX-g.x,y=c.clientY-g.y;if(Math.abs(x)<55||Math.abs(x)<1.7*Math.abs(y)||Date.now()-g.w>900||!(x>0?g.kiri:g.kanan))return;geser(g.id,x>0?1:-1)},{passive:true});

/* ---- tampilan ---- */
const TAB={jadwal:'Jadwal',susun:'Susun',mapel:'Mapel',guru:'Guru',piket:'Piket',unduh:'Unduh'};
let navL='';
function gambar(){
 const nv=Object.entries(TAB).map(([k,v])=>`<button data-a="tab" data-v="${k}" class="${ui.tab===k?'on':''}">${v}</button>`).join('');if(nv!==navL)$('nav').innerHTML=navL=nv;
 document.body.classList.toggle('depan',ui.tab==='jadwal');$('bu').disabled=!U.length;$('br').disabled=!R.length;if(ui.tab!=='jadwal'||ui.v!=='kelas')ui.sel=null;
 const sx=document.querySelector('.scroll')?.scrollLeft||0;
 let isi={jadwal:vJadwal,susun:vSusun,mapel:vMapel,guru:vGuru,piket:vPiket,unduh:vUnduh}[ui.tab]();$('mj').hidden=ui.tab==='jadwal';if(ui.tab!=='jadwal'){const jd=isi.match(/^<h2>(.*?)<\/h2>/);if(jd)isi=isi.slice(jd[0].length);$('mt').textContent=jd?jd[1]:{susun:'Susun jadwal',guru:'Guru dan tugas'}[ui.tab]}
 $('app').innerHTML=isi;
 const q=document.querySelector('.scroll');if(q)q.scrollLeft=sx;gBar()}
const opt=(a,v)=>a.map(([x,t])=>`<option value="${h(x)}" ${String(x)===String(v)?'selected':''}>${h(t)}</option>`).join('');
const sesi=(k,x,o,w,isi,cls='',aksi='pilih')=>{const m=M(x.m);if(!m)return`<div class="s e ${cls}" ${cls?`role="button" data-a="${aksi}" data-k="${k}" data-d="${x.d}" data-i="${x.i}"`:''}></div>`;const s=salahSesi(k,x,o,w);
 return`<button class="s ${s.length?'bad':''} ${x.lock?'lk':''} ${cls}" style="background:${m.warna}" data-a="${aksi}" data-k="${k}" data-d="${x.d}" data-i="${x.i}" title="${h(m.nama+' · '+(G(gt(k,x.m))?.nama||'belum ada guru')+(s.length?' · '+s.join('; '):''))}">${isi}</button>`};
function vJadwal(){
 const seg=`<div class="seg">${[['induk','Induk'],['kelas','Kelas'],['guru','Guru']].map(([a,t])=>`<button data-a="v" data-v="${a}" class="${ui.v===a?'on':''}">${t}</button>`).join('')}</div>`;
 if(ready&&!S.guru.length)return`<div class="card a"><h2>Data masih kosong</h2><p>Punya file cadangan? Muat di sini, semua guru, tugas, dan jadwal langsung terisi.</p>${tombolMuat()}<p style="margin-top:14px">Atau isi sendiri mulai dari menu Guru.</p></div>`;
 if(!ada())return seg+`<div class="stat no" style="background:var(--lil2)">Jadwal belum disusun.</div><button class="p" data-a="tab" data-v="susun">Buka menu Susun</button>`;
 const r=[...periksa(),...periksaH().map(t=>({t}))],st=r.length?`<div class="stat no">${r.length} hal perlu diperbaiki<ul>${r.slice(0,6).map(x=>`<li>${h(x.t)}</li>`).join('')}</ul>${r.length>6?`<p class="mut">dan ${r.length-6} lainnya</p>`:''}</div>`:`<div class="stat ok">Tidak ada bentrok. ${kelas().length} kelas, ${(kelas().length*total()).toLocaleString('id-ID')} jam sudah terisi sesuai aturan.</div>`;
 return`<div class="tb">${seg}${ui.v==='induk'?GS('fd',`<select id="fd" data-c="d" aria-label="Hari">${opt([...HR.map((x,i)=>[i,x]),[9,'Semua hari']],ui.d)}</select>`):ui.v==='kelas'?GS('fk',`<select id="fk" data-c="k" aria-label="Kelas">${opt(kelas().map(k=>[k,'Kelas '+k]),ui.k)}</select>`):GS('fg',`<select id="fg" data-c="g" aria-label="Guru">${opt(S.guru.map(g=>[g.id,g.kode+'. '+g.nama]),ui.g)}</select>`)}</div>`+pita()+'<div id="gsz">'+({induk:tInduk,kelas:tKelas,guru:tGuru}[ui.v]())+`</div><p class="mut">Geser tabel ke kanan untuk ${ {induk:'hari',kelas:'kelas',guru:'guru'}[ui.v]} berikutnya, ke kiri untuk sebelumnya.</p>`+(ui.v==='induk'?'':'<div class="row" style="margin-top:10px"><button data-a="kirimT">Bagikan jadwal ini</button></div>')+st}
const pita=()=>{const L=iv();if(!L.length)return'';return`<div class="stat pita"><div class="seg" style="margin-bottom:8px"><button data-a="md" data-v="inval" class="${ui.mode!=='asli'?'on':''}">Selama inval</button><button data-a="md" data-v="asli" class="${ui.mode==='asli'?'on':''}">Setelah masuk lagi</button></div>${L.map(r=>`${h(G(r.guru).nama)}: ${Object.keys(r.ganti).length} kelas diinval, ${tglI(r.mulai)} sampai ${tglI(r.selesai)}`).join('<br>')}</div>`};
function tInduk(){
 const D=+ui.d===9?[0,1,2,3,4]:[+ui.d],o=okupasi(),n=D.reduce((a,d)=>a+S.hari[d],0);
 return`<div class="scroll"><table class="ind" style="min-width:${46+n*33}px"><colgroup><col style="width:40px">${'<col>'.repeat(n)}</colgroup><thead>${D.length>1?`<tr><th class="name"></th>${D.map(d=>`<th class="hd" colspan="${S.hari[d]}">${HR[d]}</th>`).join('')}</tr>`:''}<tr><th class="name"></th>${D.map(d=>Array.from({length:S.hari[d]},(_,j)=>`<th>${j+1}</th>`).join('')).join('')}</tr></thead><tbody>${kelas().map(k=>{const w=baca(k),p=posisi(w);return`<tr><th class="name">${k}</th>${D.map(d=>p.filter(x=>x.d===d).map(x=>`<td colspan="${x.len}" style="padding:0">${sesi(k,x,o,w,`${h(M(x.m)?.kode)}<small>${h(G(gt(k,x.m))?.kode||'?')}</small>`,'','buka')}</td>`).join('')).join('')}</tr>`}).join('')}</tbody></table></div><p class="mut">Angka di bawah mapel adalah kode guru. Ketuk satu kotak untuk memindahkan atau mengunci.</p>`}
const kepala=`<thead><tr><th></th>${HR.map(x=>`<th>${x}</th>`).join('')}</tr></thead>`;
function kotak(cari){const mx=Math.max(...S.hari);return`<table class="big">${kepala}<tbody>${Array.from({length:mx},(_,j)=>`<tr><td>${j+1}</td>${S.hari.map((n,d)=>j>=n?'<td></td>':cari(d,j)).join('')}</tr>`).join('')}</tbody></table>`}
function tKelas(){
 const k=ui.k,w=baca(k),p=posisi(w),o=okupasi(),s=ui.sel;
 return kotak((d,j)=>{const x=p.find(x=>x.d===d&&x.j===j);if(!x)return p.some(x=>x.d===d&&x.j<j&&x.j+x.len>j)?'':'<td class="e"></td>';
  let c='',a='pilih';if(s){if(s.d===d&&s.i===x.i)c='sel';else{const t=coba(k,s,x);c=!t?'no':t.salah?'ris':'yes';a='tukar'}}
  return`<td rowspan="${x.len}">${sesi(k,x,o,w,`${h(M(x.m)?.kode)}<small>${h((G(gt(k,x.m))?.nama||'belum ada guru').split(',')[0])}</small>`,c,a)}</td>`})}
function tGuru(){
 if(!G(ui.g))ui.g=S.guru[0]?.id;const g=G(ui.g);if(!g)return'<p>Belum ada guru.</p>';const o=okupasi(),p=[],W={};
 for(const k of kelas()){const w=W[k]=baca(k);for(const x of posisi(w))if(gt(k,x.m)===g.id)p.push({...x,k})}
 return kotak((d,j)=>{const a=p.filter(x=>x.d===d&&x.j<=j&&x.j+x.len>j);if(!a.length)return`<td class="${g.off[d*9+j]==='1'?'off':'e'}"></td>`;
  return`<td>${a.map(x=>sesi(x.k,x,o,W[x.k],`${x.k}<small>${h(M(x.m).kode)}</small>`,'','buka')).join('')}</td>`})+`<p class="mut">${HR.map((x,d)=>x+' '+p.filter(y=>y.d===d).reduce((a,y)=>a+y.len,0)).join(' · ')} · total ${p.reduce((a,x)=>a+x.len,0)} JP. Kotak bergaris = guru tidak bisa mengajar.</p>`}
/* coba tukar: hari sama = tukar urutan; beda hari = ruas sama panjang */
function coba(k,s,x){
 const w=baca(k),a=w[s.d]?.[s.i],b=w[x.d]?.[x.i];if(!a||!b||a.lock||b.lock)return null;const n=J(w);
 if(s.d===x.d){n[s.d][s.i]=b;n[s.d][x.i]=a;const lo=Math.min(s.i,x.i),hi=Math.max(s.i,x.i);if(a.len!==b.len&&w[s.d].slice(lo+1,hi).some(z=>z.lock))return null}
 else{const amb=(l,i,t)=>{let q=[],z=0;while(z<t&&i<l.length&&!l[i].lock){z+=l[i].len;q.push(l[i++])}return z===t?q:null};
  const len=Math.max(a.len,b.len),A=amb(w[s.d],s.i,len),B=amb(w[x.d],x.i,len);if(!A||!B)return null;n[s.d].splice(s.i,A.length,...B);n[x.d].splice(x.i,B.length,...A)}
 const hit=v=>{const lama=S.jadwal[k];S.jadwal[k]=tulis(v);const o=okupasi(),r=posisi(v).reduce((t,y)=>t+salahSesi(k,y,o,v).length,0);S.jadwal[k]=lama;return r};
 return{n,salah:hit(n)>hit(w)}}
function gBar(){const s=ui.sel,x=s&&posisi(baca(ui.k)).find(x=>x.d===s.d&&x.i===s.i),m=x&&M(x.m);$('bar').hidden=!m;if(!m)return;
 $('bar').innerHTML=`<div class="w"><div><b>${h(m.nama)}</b>, ${HR[x.d]} jam ${x.j+1}${x.len>1?'–'+(x.j+x.len):''}<br><span style="font-size:14px">${x.lock?'Terkunci: tidak ikut berubah saat disusun ulang.':'Ketuk kotak berbingkai hijau untuk bertukar tempat. Merah putus-putus berarti bentrok.'}</span></div><div class="row"><button data-a="kunci">${x.lock?'Buka kunci':'Kunci'}</button><button data-a="batal">Selesai</button></div></div>`}

function ketH(){if(!S.sebar)return'';const Q=aturanH(),p={};for(const g of S.guru){const q=Q[g.id];if(q.sebab&&q.sebab!=='belum ada tugas')(p[q.sebab]=p[q.sebab]||[]).push(g.nama.split(',')[0]);else if(q.perlu&&q.perlu<q.b)(p['pertemuannya kurang dari '+q.b+' hari']=p['pertemuannya kurang dari '+q.b+' hari']||[]).push(`${g.nama.split(',')[0]} (${q.perlu} hari)`);else if(q.perlu&&q.b<S.hari.filter(x=>x).length)(p['ada hari yang dilarang']=p['ada hari yang dilarang']||[]).push(g.nama.split(',')[0])}
 return`<details style="margin:2px 0 8px"><summary style="font-weight:800;min-height:44px;padding-top:10px;cursor:pointer">Pengecualian</summary>${Object.entries(p).map(([a,l])=>`<p class="mut" style="margin:4px 0"><b>${h(a[0].toUpperCase()+a.slice(1))}:</b> ${h(l.join(', '))}</p>`).join('')}<button data-a="hb" style="margin-top:6px">Tambah pengecualian</button></details>`}
function vSusun(){const ph=periksaH(),{no,hati}=siap(),nb=ada()?periksa().length+pMasalah().length+ph.length:0,pq=pDulu()?PK().hari.flat().length:0,lk=kelas().reduce((a,k)=>a+baca(k).flat().filter(x=>x.lock).length,0);
 return`<div class="g2"><section class="card a"><h2>Susun otomatis</h2><p>${kelas().length} kelas, ${S.guru.length} guru, ${total()} JP per kelas setiap minggu.${lk?` ${lk} pertemuan yang dikunci tetap di tempatnya.`:''}${pq?` Jadwal menyesuaikan ${pq} guru piket.`:''}</p>
 ${no.length?`<div class="stat no">Perbaiki dulu<ul>${no.map(x=>`<li>${h(x)}</li>`).join('')}</ul></div>`:''}${hati.length?`<div class="stat" style="background:var(--peach)">Perhatian<ul>${hati.map(x=>`<li>${h(x)}</li>`).join('')}</ul></div>`:''}
 ${run?`<div class="prog"><i id="pi"></i></div><p id="pt">Menyusun…</p><button class="x" data-a="stop">Hentikan</button>`:`${ada()&&nb?`<div class="stat" style="background:#fff">Ada ${nb} hal yang belum sesuai aturan. Tidak perlu membongkar semuanya.${ph.length?`<ul>${ph.slice(0,6).map(t=>`<li>${h(t)}</li>`).join('')}</ul>`:''}</div><button class="p go" data-a="rapi" ${no.length?'disabled':''}>Rapikan yang belum sesuai saja</button>`:''}<button class="${ada()&&nb?'':'p'} go" data-a="susun" ${no.length?'disabled':''}>${ada()?'Susun ulang dari awal':'Susun jadwal'}</button>`}
 ${hasil&&!run?`<div class="stat ${hasil.ok?'ok':'no'}">${h(hasil.t)}</div>`:''}
 <label class="f">Batas waktu mencari<select id="fdt" data-c="dtk">${opt([[30,'30 detik'],[60,'1 menit'],[180,'3 menit']],ui.dtk)}</select></label>
 <label class="f">JP guru per hari, diusahakan paling banyak<select id="fmx" data-c="maks">${opt([5,6,7,8,9].map(x=>[x,x+' JP']),S.maks)}</select></label>
 <label class="ck"><input type="checkbox" id="fsb" data-c="sebar" ${S.sebar?'checked':''}>Setiap guru mengajar setiap hari, minimal 2 JP</label>${ketH()}</section>
 <div style="display:grid;gap:16px;align-content:start"><section class="card b"><h3>Pembagian pertemuan</h3>${[6,5,4,3,2].map(n=>`<div class="li"><b>${n} JP per minggu</b><select id="po${n}" data-c="pola" data-n="${n}" ${POLA[n].length<2?'disabled':''}>${opt(POLA[n].map(x=>[x,x+' JP']),pola(n).join('+'))}</select></div>`).join('')}<p class="mut">Pertemuan mapel yang sama selalu di hari berbeda.</p></section>
 <section class="card c"><h3>Versi tersimpan</h3><div class="row" style="margin-top:10px"><input id="nv" placeholder="Nama versi" style="flex:1" aria-label="Nama versi"><button data-a="vs" ${ada()?'':'disabled'}>Simpan</button></div>
 ${versi.map(v=>`<div class="li"><div><b>${h(v.nama)}</b><div class="mut">${h(v.waktu)}</div></div><div class="row" style="flex:none"><button data-a="vp" data-v="${h(v.id)}">Pakai</button><button class="x" data-a="vh" data-v="${h(v.id)}">Hapus</button></div></div>`).join('')||'<p class="mut">Simpan versi sebelum menyusun ulang supaya bisa dibandingkan.</p>'}</section>
 <section class="card"><h3>Jam dan kelas</h3><div class="row" style="flex-wrap:nowrap">${HR.map((x,d)=>`<label class="f" style="flex:1">${x.slice(0,3)}<input type="number" min="0" max="9" id="hr${d}" data-c="hari" data-n="${d}" value="${S.hari[d]}" style="padding:6px"></label>`).join('')}</div><div class="row" style="flex-wrap:nowrap">${TG.map((t,i)=>`<label class="f" style="flex:1">Kelas ${t}<input type="number" min="0" max="15" id="nk${i}" data-c="nk" data-n="${i}" value="${S.nk[i]}"></label>`).join('')}</div>
 <label class="f">Nama sekolah<input id="fsk" data-c="sekolah" value="${h(S.sekolah)}"></label><label class="f">Periode<input id="fpr" data-c="periode" value="${h(S.periode)}"></label></section></div></div>`}
function vMapel(){const n=total();return`<h2>Mapel dan JP</h2><p class="mut">Angka adalah JP per minggu untuk kelas 7, 8, dan 9.</p><div class="mp mph mut"><b>Kode</b><b>Nama</b><b>Kelas 7</b><b>Kelas 8</b><b>Kelas 9</b><b>Larangan jam</b><span></span></div>
 ${S.mapel.map(m=>{const c=[...m.off].filter((x,i)=>x==='1'&&i%9<S.hari[i/9|0]).length;return`<div class="mp"><input class="kd" id="mk${h(m.id)}" data-c="mk" data-id="${h(m.id)}" value="${h(m.kode)}" style="background:${m.warna};font-weight:800" aria-label="Kode"><input class="nm" id="mn${h(m.id)}" data-c="mn" data-id="${h(m.id)}" value="${h(m.nama)}" aria-label="Nama mapel">${[0,1,2].map(i=>`<input class="j j${i+1}" type="number" min="0" max="9" id="mj${i}${h(m.id)}" data-c="mj" data-n="${i}" data-id="${h(m.id)}" value="${+m.jp[i]||0}" aria-label="JP kelas ${i+7}">`).join('')}<button class="r" data-a="mo" data-id="${h(m.id)}">${c?c+' jam':'Atur jam'}</button><button class="x" data-a="mh" data-id="${h(m.id)}" aria-label="Hapus ${h(m.kode)}">✕</button></div>`}).join('')}
 <div class="stat ${TG.every((_,i)=>S.mapel.reduce((a,m)=>a+(+m.jp[i]||0),0)===n)?'ok':'no'}">Total JP: ${TG.map((t,i)=>`kelas ${t} = ${S.mapel.reduce((a,m)=>a+(+m.jp[i]||0),0)}`).join(', ')}. Jam yang tersedia: ${n}.</div><button data-a="mt">Tambah mapel</button>`}
function vGuru(){return`<div class="tb"><input id="fq" data-q placeholder="Cari nama atau mapel" value="${h(ui.q)}" style="flex:1" aria-label="Cari guru"><button data-a="gb">Tambah guru</button></div>${kInval()}<div class="gl" id="gl">${lGuru()}</div>`}
function kInval(){return`<section class="card b" style="margin-bottom:16px"><h3>Guru inval (cuti panjang)</h3><p class="mut">Kelas tetap milik guru asli. Setelah tanggal selesai, kelasnya otomatis kembali dan jadwalnya tidak berubah.</p>${S.inval.map(r=>{const g=G(r.guru);if(!g)return'';const u=usai(r),n=[...new Set(Object.values(r.ganti))].map(x=>G(x)?.nama.split(',')[0]).filter(Boolean);return`<div class="li"><div><b>${h(g.nama)}</b><div class="mut">${tglI(r.mulai)} sampai ${tglI(r.selesai)}${u?' · selesai':''}<br>${h(n.join(', ')||'belum ada pengganti')}</div></div><button data-a="iu" data-id="${h(r.id)}" style="flex:none">Atur</button></div>`}).join('')}<button class="p" data-a="ib" style="margin-top:10px" ${S.guru.length?'':'disabled'}>Atur inval baru</button></section>`}
function lGuru(){const b=bebanG(),q=ui.q.toLowerCase();return S.guru.map(g=>({g,t:tugasG(g.id)})).filter(({g,t})=>(g.kode+' '+g.nama+' '+t).toLowerCase().includes(q)).map(({g,t})=>{const c=[...g.off].filter((x,i)=>x==='1'&&i%9<S.hari[i/9|0]).length;return`<button class="gb" data-a="gu" data-id="${h(g.id)}"><b>${h(g.kode)}</b><span>${h(g.nama)}<br><span class="mut">${h(t||(iv().some(r=>r.guru===g.id)?'sedang cuti':'belum ada tugas'))}${c?` · ${c} jam dilarang`:''}</span></span><b>${b[g.id]||0} JP</b></button>`}).join('')||'<p>Tidak ada yang cocok.</p>'}
function vUnduh(){return`<h2>Unduh jadwal</h2><p class="mut">Semua ukuran F4. Untuk mencetak, buka file PDF-nya lalu pilih Cetak. Untuk dibagikan lewat WhatsApp, pakai gambar.</p>${pita()}${dl?'':'<div class="stat no">Unduhan belum tersedia di tampilan ini. Buka aplikasinya di browser sambil masuk ke akun Claude.</div>'}<div class="gl" style="gap:14px;margin-top:14px">${[['xlsx','Excel lengkap','Jadwal induk, jadwal per kelas, jadwal per guru, dan daftar kode guru.','a'],['induk','PDF jadwal induk','Semua kelas dalam satu halaman mendatar, ditambah daftar kode guru.','b']].map(x=>`<section class="card ${x[3]}"><h3>${x[1]}</h3><p>${x[2]}</p><div class="row"><button data-a="lht" data-v="${x[0]}" ${ada()?'':'disabled'}>Lihat dulu</button><button class="p" data-a="un" data-v="${x[0]}" ${ada()&&dl?'':'disabled'}>Unduh</button></div></section>`).join('')}</div>${vTema()}${vFormat()}
 <h2 style="margin-top:28px">Cadangan data</h2><p class="mut">Satu file berisi guru, tugas, larangan jam, jadwal, versi, dan berkas format sekolah. Bisa dipakai untuk memindahkan data ke tempat lain.</p><div class="row" style="margin-top:10px"><button data-a="cad" ${dl?'':'disabled'}>Unduh cadangan</button>${tombolMuat()}</div>`}
const tombolMuat=()=>`<label class="muat">Muat cadangan<input type="file" id="fcad" accept=".json,application/json"></label>`;

/* ---- guru piket ---- */
const PK=()=>{const p=S.piket||{},sd=new Set;return{hari:HR.map((_,d)=>String(p.hari?.[d]||'').split(',').filter(g=>G(g)&&!sd.has(g)&&sd.add(g))),n:p.n||5,dulu:p.dulu!==false,maks:p.maks??6,jumat:p.jumat??2,jp:p.jp||30,bebas:(p.bebas||[]).filter(G)}};
const ubahP=f=>ubah(()=>{const p=PK();f(p);S.piket={...p,hari:p.hari.map(l=>l.join(','))}});
const jadG=()=>{const o=okupasi(),b={},n=bebanG((k,m)=>gt(k,m)),t={},l={},mp={};for(const k of kelas())for(const y of butuh(k))for(const g of gts(k,y.m)){l[g]=Math.min(l[g]||9,y.len);mp[g]=y.m}for(const g of S.guru){t[g.id]=n[g.id]||0;l[g.id]=l[g.id]||0;b[g.id]=S.hari.map((n,d)=>Array.from({length:n},(_,j)=>!!o[g.id+d+'.'+j]))}return{o,b,t,l,mp}};
/* jam mengajar satu guru: kotak per jam berisi kelasnya, dan JP per hari dalam seminggu */
const jamS=(x,id,d)=>`<span class="js">${x.b[id][d].map((y,j)=>`<span class="${y?'m':''}"><small>${j+1}</small>${y?h([...new Set(x.o[id+d+'.'+j])].join('/')):'–'}</span>`).join('')}</span>`;
const jamM=(x,id,d)=>`<span class="mg">Seminggu ${x.t[id]} JP: ${x.b[id].map((a,e)=>{const t=HR[e].slice(0,3)+' '+a.filter(Boolean).length;return e===d?`<strong>${t}</strong>`:t}).join(' · ')}</span>`;
/* ketat = periksa jadwal yang sudah jadi; kalau piket disusun duluan, yang dilihat baru kemungkinannya */
function alasanP(g,d,p,x,ketat=!p.dulu){if(p.bebas.includes(g.id))return'tidak dipasang piket';if(iv().some(r=>r.guru===g.id))return'sedang cuti';if(x.t[g.id]>=p.jp)return`mengajar ${x.t[g.id]} JP seminggu`;if(d==null)return'';const btas=d===4?p.jumat:p.maks;
 if(!ketat){const buka=e=>[...g.off.slice(e*9,e*9+S.hari[e])].filter(c=>c==='0').length,t=x.t[g.id];if(!t)return'';if(!buka(d))return'tidak masuk hari ini';if(x.l[g.id]>btas&&t>10)return`pertemuannya ${x.l[g.id]} JP, batas hari ini ${btas}`;return S.hari.reduce((a,_,e)=>a+Math.min(e===d?btas:8,buka(e)),0)<t?'jam mengajarnya tidak muat di hari lain':''}
 const a=x.b[g.id][d].filter(Boolean).length,c=btas;if([...g.off.slice(d*9,d*9+S.hari[d])].every(c=>c==='1')&&x.t[g.id]&&!a)return'tidak masuk hari ini';if(!a&&x.t[g.id]>10)return'tidak ada jam mengajar hari ini';return a>c?`mengajar ${a} JP hari ini, batasnya ${c}`:''}
function susunP(){const p=PK(),x=jadG(),L=S.guru.filter(g=>!alasanP(g,null,p,x)).sort((a,b)=>(+b.kode||0)-(+a.kode||0)),N=5*p.n,rk={};L.forEach((g,i)=>rk[g.id]=i);
 const bisa=HR.map((_,d)=>new Set(L.filter(g=>!alasanP(g,d,p,x)).map(g=>g.id))),lama={};p.hari.forEach((l,d)=>l.forEach(g=>lama[g]=d));
 const nilaiH=(l,d)=>{let c=0,bk=0;const fr=Array(S.hari[d]).fill(0);const mm={};for(const g of l){if(!g){c+=5000;continue}if(p.dulu){fr.fill(9);const q=x.mp[g];c+=40*(mm[q]||0);mm[q]=(mm[q]||0)+1;if(d<4)c+=Math.max(0,x.t[g]-24)*2;if(ada())c+=6*Math.max(0,x.b[g][d].filter(Boolean).length-(d===4?p.jumat:p.maks))}else x.b[g][d].forEach((y,j)=>{if(y)c+=3;else fr[j]++});c+=rk[g]*6+Math.max(0,rk[g]-N+1)*6;if(x.t[g]<=10)bk++;if(lama[g]===d)c-=12}for(const f of fr)c+=f===0?400:f===1?40:0;return c+bk*bk*6};
 let best=null,bc=1e9;for(let ul=0;ul<4;ul++){const h=HR.map(()=>Array(p.n).fill(null)),di={};let v=h.map(nilaiH),c=v.reduce((a,b)=>a+b);
  for(let i=0,I=45000;i<I;i++){const T=120*Math.pow(.008,i/I),d=Math.random()*5|0,a=Math.random()*p.n|0,g=L[Math.random()*L.length|0]?.id;if(!g||!bisa[d].has(g)||di[g]===d)continue;const y=h[d][a],e=di[g];let b=-1,z=null;if(e!=null){b=h[e].indexOf(g);z=y&&bisa[e].has(y)?y:null}
   h[d][a]=g;if(e!=null)h[e][b]=z;const nd=nilaiH(h[d],d),ne=e!=null?nilaiH(h[e],e):0,dl=nd-v[d]+(e!=null?ne-v[e]:0);
   if(dl<=0||Math.random()<Math.exp(-dl/T)){v[d]=nd;if(e!=null)v[e]=ne;c+=dl;if(y&&z!==y)delete di[y];else if(y)di[y]=e;di[g]=d;if(c<bc){bc=c;best=h.map(l=>[...l])}}else{h[d][a]=y;if(e!=null)h[e][b]=g}}}
 return(best||p.hari).map(l=>l.filter(Boolean).sort((a,b)=>rk[b]-rk[a]))}
function cekP(p,x){const r=[],di={};p.hari.forEach((l,d)=>{l.forEach(id=>{const q=p.dulu?alasanP(G(id),d,p,x,false):'',a=q?q+'. Ganti petugasnya':alasanP(G(id),d,p,x,ada());if(a)r.push(`${HR[d]}: ${G(id).nama.split(',')[0]} ${a}`);if(di[id]!=null)r.push(`${G(id).nama.split(',')[0]} piket dua kali, ${HR[di[id]]} dan ${HR[d]}`);di[id]=d});if(l.length<p.n)r.push(`${HR[d]}: baru ${l.length} dari ${p.n} petugas`);const k=Array.from({length:S.hari[d]},(_,j)=>j).filter(j=>l.every(g=>x.b[g][d][j])).map(j=>j+1);if(ada()&&l.length&&k.length)r.push(`${HR[d]} jam ${k.join(', ')}: semua petugas sedang mengajar`)});return r}
const jamF=(x,id,d)=>{const a=x.b[id][d].map((y,j)=>y?0:j+1).filter(Boolean);return a.length===S.hari[d]?'kosong sehari penuh':a.length?'kosong jam '+a.join(', '):'tidak ada jam kosong'};
const pDulu=()=>PK().dulu&&PK().hari.some(l=>l.length);
const pMasalah=()=>{const p=PK();return pDulu()&&ada()?cekP(p,jadG()).filter(t=>!/ petugas$/.test(t)):[]};
function vPiket(){const p=PK(),x=jadG(),isi=p.hari.some(l=>l.length),jd=ada(),seg=`<div class="seg" style="margin:10px 0 6px"><button data-a="pu" data-v="1" class="${p.dulu?'on':''}">Piket dulu</button><button data-a="pu" data-v="" class="${p.dulu?'':'on'}">Jadwal dulu</button></div><p class="mut">${p.dulu?'Piket disusun lebih dulu, lalu jadwal mengajar menyesuaikan jam kosong petugas.':'Jadwal mengajar disusun lebih dulu, lalu piket dipilih dari guru yang jamnya kosong.'}</p>`;
 if(!p.dulu&&!jd)return'<h2>Guru piket</h2>'+seg+'<p>Susun jadwal mengajarnya dulu di menu Susun.</p>';
 const r=isi?cekP(p,x):[],kr=r.filter(t=>/ petugas$/.test(t)),sl=p.dulu&&jd?r.filter(t=>!/ petugas$/.test(t)):[],sdh=new Set(p.hari.flat()),sisa=S.guru.filter(g=>!sdh.has(g.id)&&!alasanP(g,null,p,x)),no=S.guru.filter(g=>alasanP(g,null,p,x));
 const daf=a=>`<ul>${a.slice(0,8).map(t=>`<li>${h(t)}</li>`).join('')}</ul>${a.length>8?`<p class="mut">dan ${a.length-8} lainnya</p>`:''}`;
 return`<h2>Guru piket</h2>${seg}<p class="mut">Setiap guru hanya bisa dipasang di satu hari. Guru dengan nomor DUK besar didahulukan.</p>${pita()}<div class="row" style="margin-top:12px"><button class="${isi&&p.dulu&&(sl.length||!jd)?'':'p'}" data-a="ps">${isi?'Susun ulang piket':'Susun piket otomatis'}</button>${isi?'<button data-a="pw">Salin untuk WhatsApp</button>':''}</div>
 ${!isi?'':p.dulu?(kr.length?`<div class="stat no">Petugas belum lengkap${daf(kr)}</div>`:'')+(!jd?`<div class="stat" style="background:var(--peach)">Piket sudah terisi. Sekarang susun jadwal mengajarnya.<div style="margin-top:10px"><button class="p" data-a="pj">Susun jadwal mengajar</button></div></div>`:sl.length?`<div class="stat no">Jadwal mengajar belum mengikuti piket ini, ada ${sl.length} hal${daf(sl)}<div style="margin-top:10px"><button class="p" data-a="pj">Sesuaikan jadwal dengan piket</button></div></div>`:kr.length?'':'<div class="stat ok">Jadwal mengajar sudah mengikuti piket. Di setiap jam ada petugas yang tidak mengajar.</div>'):r.length?`<div class="stat no">${r.length} hal perlu diperiksa${daf(r)}</div>`:'<div class="stat ok">Piket sudah sesuai aturan. Di setiap jam ada petugas yang tidak mengajar.</div>'}
 <div class="pk">${p.hari.map((l,d)=>`<section class="card ${'abcab'[d]}"><h3>${HR[d]}</h3>${l.map((id,i)=>{const g=G(id),a=x.b[id][d].filter(Boolean).length;return`<button class="gb ${alasanP(g,d,p,x,jd)?'bad':''}" data-a="pg" data-d="${d}" data-n="${i}"><b>${h(g.kode)}</b><span>${h(g.nama)}<br><span class="mut">${jd?jamF(x,id,d):x.t[id]+' JP seminggu'}</span></span><b>${jd?a+' JP':''}</b>${jd?jamS(x,id,d):''}</button>`}).join('')}${l.length<6?`<button data-a="pg" data-d="${d}" data-n="${l.length}" style="margin-top:8px">Tambah petugas</button>`:''}${jd&&l.length?`<div class="lip" aria-label="Jumlah petugas yang tidak mengajar tiap jam">${Array.from({length:S.hari[d]},(_,j)=>{const f=l.filter(g=>!x.b[g][d][j]).length;return`<span class="${f?'':'n'}"><small>jam ${j+1}</small>${f}</span>`}).join('')}</div><p class="mut" style="margin:4px 0 0">Jumlah petugas yang tidak mengajar di tiap jam.</p>`:''}</section>`).join('')}</div>
 <h2 style="margin-top:28px">Aturan piket</h2><div class="pk"><section class="card c"><label class="f">Petugas per hari<select id="pn" data-c="pn">${opt([1,2,3,4,5,6].map(n=>[n,n+' orang']),p.n)}</select></label><label class="f">Batas mengajar di hari piket, Senin sampai Kamis<select id="pm" data-c="pm">${opt([2,3,4,5,6,7,8,9].map(n=>[n,n+' JP']),p.maks)}</select></label><label class="f">Batas mengajar di hari piket, Jumat<select id="pj" data-c="pj">${opt([0,1,2,3,4,5].map(n=>[n,n+' JP, kosong '+(5-n)+' jam']),p.jumat)}</select></label><label class="f">Tidak piket kalau mengajar mulai dari<select id="pt" data-c="pt">${opt([24,25,26,27,28,29,30,31,99].map(n=>[n,n===99?'tidak dibatasi':n+' JP seminggu']),p.jp)}</select></label></section>
 <section class="card b"><h3>Tidak dipasang piket</h3><p class="mut">${h(no.map(g=>g.nama.split(',')[0]+(p.bebas.includes(g.id)?'':' ('+alasanP(g,null,p,x)+')')).join(', ')||'Belum ada.')}</p><button data-a="pb">Atur daftar ini</button>${isi?`<h3 style="margin-top:18px">Belum kebagian, bisa jadi cadangan</h3><p class="mut">${h(sisa.map(g=>g.nama.split(',')[0]).join(', ')||'Tidak ada.')}</p>`:''}</section></div>`}
function dPiket(){const p=PK(),x=jadG(),jd=ada();
 if(dg.t==='pb')return`<h2>Tidak dipasang piket</h2><p class="mut">Ketuk nama guru yang dibebaskan dari piket.</p>${S.guru.map(g=>`<button class="gb" style="margin-top:6px" data-a="pbt" data-id="${h(g.id)}"><b>${h(g.kode)}</b><span>${h(g.nama)}</span><b>${p.bebas.includes(g.id)?'bebas piket':''}</b></button>`).join('')}`;
 const d=dg.d,kini=p.hari[d][dg.n],L=S.guru.filter(g=>!p.hari[d].includes(g.id)).map(g=>({g,a:alasanP(g,d,p,x),e:p.hari.findIndex(l=>l.includes(g.id))})).sort((a,b)=>(a.e>=0)-(b.e>=0)||!!a.a-!!b.a||(+b.g.kode||0)-(+a.g.kode||0));
 return`<h2>${kini?'Ganti '+h(G(kini).nama):'Tambah petugas '+HR[d]}</h2><p class="mut">Piket hari ${HR[d]}. Guru yang sudah piket di hari lain tidak bisa dipilih. Kalau mau memindahkannya, keluarkan dulu dari hari itu.</p>${jd?`<p class="mut" style="margin-top:6px">Kotak oranye = sedang mengajar di kelas itu. Kotak hijau = kosong.</p>${(()=>{const l=p.hari[d].filter((_,i)=>i!==dg.n);return l.length?`<div style="margin:10px 0"><b>Petugas lain yang kosong di tiap jam</b><div class="lip" style="margin-top:4px">${Array.from({length:S.hari[d]},(_,j)=>{const f=l.filter(g=>!x.b[g][d][j]).length;return`<span class="${f?'':'n'}"><small>jam ${j+1}</small>${f}</span>`}).join('')}</div></div>`:''})()}`:''}${kini?'<button class="x" data-a="px">Keluarkan dari piket</button>':''}${L.map(({g,a,e})=>`<button class="gb" style="margin-top:6px${a&&e<0?';opacity:.65':''}" data-a="pp" data-id="${h(g.id)}" ${e>=0?'disabled':''}><b>${h(g.kode)}</b><span>${h(g.nama)}<br><span class="mut">${h(e>=0?'sudah piket hari '+HR[e]:a||(jd?(q=>q?q+'. Jadwalnya akan disesuaikan':jamF(x,g.id,d))(alasanP(g,d,p,x,true)):x.t[g.id]+' JP seminggu'))}</span></span><b>${jd?x.b[g.id][d].filter(Boolean).length+' JP':''}</b>${jd?jamS(x,g.id,d)+jamM(x,g.id,d):''}</button>`).join('')}`}

/* ---- dialog ---- */
let dg=null;
const grid=off=>`<div><table class="gr"><tr><th style="width:26px"></th>${HR.map((x,d)=>`<th><button data-a="od" data-n="${d}">${x}</button></th>`).join('')}</tr>${Array.from({length:Math.max(...S.hari)},(_,j)=>`<tr><th>${j+1}</th>${S.hari.map((n,d)=>j<n?`<td><button data-a="oj" data-n="${d*9+j}" class="${off[d*9+j]==='1'?'o':''}" aria-label="${HR[d]} jam ${j+1}">${off[d*9+j]==='1'?'✕':'✓'}</button></td>`:'<td></td>').join('')}</tr>`).join('')}</table><p class="mut">Ketuk jam untuk melarang (✕) atau membolehkan (✓). Ketuk nama hari untuk sehari penuh.</p></div>`;
function gDlg(){const e=$('dlg'),y=e.scrollTop;if(!dg)return;let t;
 if(dg.t==='m'){const m=M(dg.id);if(!m)return e.close();t=`<h2>Larangan jam ${h(m.kode)}</h2>${grid(m.off)}`}
 else if(dg.t==='g'){const g=G(dg.id);if(!g)return e.close();if(!M(dg.m))dg.m=S.mapel.find(m=>kelas().some(k=>ga(k,m.id)===g.id))?.id||S.mapel[0].id;const m=M(dg.m);
  t=`<h2>${h(g.nama)}</h2><p><b>${bebanG(ga)[g.id]||0} JP</b> ${h(tugasG(g.id,ga))}</p>${kelas().some(k=>S.mapel.some(m=>inv(k,m.id)===g.id))?`<p class="mut">Ditambah inval: ${h(tugasG(g.id,inv))}</p>`:''}<div class="row" style="flex-wrap:nowrap"><label class="f" style="flex:0 0 76px">Kode<input id="gk" data-c="gk" value="${h(g.kode)}"></label><label class="f" style="flex:1">Nama<input id="gn" data-c="gn" value="${h(g.nama)}"></label></div>
  <h3 style="margin-top:18px">Kelas yang diajar</h3><label class="f">Mapel<select id="gm" data-c="gm">${opt(S.mapel.map(m=>[m.id,m.kode+' '+m.nama]),dg.m)}</select></label><div class="kc">${kelas().filter(k=>jpm(m,k)).map(k=>{const x=ga(k,m.id);return`<button data-a="gt" data-k="${k}" class="${x===g.id?'on':x?'tk':''}">${k}<small>${x===g.id?'✓':x?'guru '+h(G(x).kode):'kosong'}</small></button>`}).join('')}</div><p class="mut">Mengetuk kelas milik guru lain akan memindahkannya ke guru ini.</p>
  <h3 style="margin:18px 0 8px">Jam yang bisa diajar</h3>${grid(g.off)}<button class="x" data-a="gh">Hapus guru</button>`}
 else if(dg.t==='i'){const r=S.inval.find(x=>x.id===dg.id);if(!r)return e.close();t=dInval(r)}
 else if(dg.t[0]==='p')t=dPiket();
 else if(dg.t==='hb'){const Q=aturanH();t=`<h2>Pengecualian mengajar setiap hari</h2><p class="mut">Ketuk nama guru yang boleh tidak mengajar di sebagian hari.</p>${S.guru.map(g=>`<button class="gb" style="margin-top:6px" data-a="hbt" data-id="${h(g.id)}"><b>${h(g.kode)}</b><span>${h(g.nama)}</span><b>${h(Q[g.id]?.sebab||'')}</b></button>`).join('')}`}
 const jd=t.match(/^<h2>(.*?)<\/h2>/);$('dt').innerHTML=jd?jd[1]:'';if(jd)t=t.slice(jd[0].length);$('dis').innerHTML=t+`<div class="row" style="justify-content:flex-end;margin-top:14px"><button class="p" data-a="tutup">Selesai</button></div>`;if(!e.open)e.showModal();e.scrollTop=y}
/* calon pengganti untuk satu kelas: hitung jam yang bertabrakan tanpa memindahkan jadwal */
function calon(r,keys,o,b){const P=keys.flatMap(x=>{const[k,m]=x.split('|');return posisi(baca(k)).filter(y=>y.m===m).map(y=>({...y,k}))}),mp=new Set(keys.map(x=>x.split('|')[1]));
 const serumpun=g=>kelas().some(k=>[...mp].some(m=>S.tugas[k]?.[m]===g));
 return S.guru.filter(g=>g.id!==r.guru).map(g=>{let n=0;P.forEach((y,i)=>{for(let j=y.j;j<y.j+y.len;j++){if(g.off[y.d*9+j]==='1'||(o[g.id+y.d+'.'+j]||[]).some(z=>z!==y.k)||P.some((q,l)=>l!==i&&q.d===y.d&&j>=q.j&&j<q.j+q.len))n++}});return{g,n,s:serumpun(g.id),b:b[g.id]||0}}).sort((x,y)=>y.s-x.s||!!x.n-!!y.n||x.b-y.b)}
const oGuru=(L,v,a)=>{const f=x=>`<option value="${h(x.g.id)}" ${x.g.id===v?'selected':''}>${h(x.g.nama.split(',')[0])} (${x.b} JP${x.n?', bentrok '+x.n+' jam':''})</option>`,A=L.filter(x=>x.s),B=L.filter(x=>!x.s&&!x.n),C=L.filter(x=>!x.s&&x.n);return`<option value="">${a}</option>`+[['Guru mapel yang sama',A],['Guru lain yang jamnya kosong',B],['Guru lain yang bentrok',C]].map(([t,l])=>l.length?`<optgroup label="${t}">${l.map(f).join('')}</optgroup>`:'').join('')};
function dInval(r){const o=okupasi(),b={};for(const k of kelas())for(const m of S.mapel){const g=inv(k,m.id)||ga(k,m.id);if(g)b[g]=(b[g]||0)+jpm(m,k)}
 const K=kelas().flatMap(k=>S.mapel.filter(m=>jpm(m,k)&&ga(k,m.id)===r.guru).map(m=>k+'|'+m.id)),u=usai(r),bt=periksa().length;if(!M(dg.m))dg.m=S.mapel[0].id;const mm=M(dg.m);
 return`<h2>Guru inval</h2><label class="f">Guru yang cuti<select id="ig" data-c="ig">${opt(S.guru.map(g=>[g.id,g.nama]),r.guru)}</select></label><div class="row" style="flex-wrap:nowrap"><label class="f" style="flex:1">Mulai<input type="date" id="im" data-c="im" value="${h(r.mulai)}"></label><label class="f" style="flex:1">Selesai<input type="date" id="is" data-c="is" value="${h(r.selesai)}"></label></div>
 <h3 style="margin:18px 0 6px">Pengganti per kelas</h3>${K.length?`${K.length>1?`<label class="f">Semua kelas ke satu guru<select id="ia" data-c="ia">${oGuru(calon(r,K,o,b),'','Pilih guru')}</select></label>`:''}${K.map((x,i)=>{const[k,m]=x.split('|');return`<div class="iv"><b>${k} ${h(M(m).kode)}</b><select id="ix${i}" data-c="ix" data-n="${h(x)}" aria-label="Pengganti ${k}">${oGuru(calon(r,[x],o,b),r.ganti[x],'Belum ada pengganti')}</select><button class="x" data-a="il" data-k="${h(x)}" aria-label="Keluarkan ${k}">✕</button></div>`}).join('')}`:'<p class="mut">Guru ini belum punya kelas. Ambil kelas aslinya di bawah.</p>'}
 <div class="row" style="margin-top:8px"><button data-a="ig">Tambah guru dari luar</button></div>
 <details style="margin-top:14px" ${dg.b||!K.length?'open':''} id="idt"><summary style="font-weight:800;min-height:44px;cursor:pointer">Kelasnya sudah terlanjur dialihkan?</summary><p class="mut">Ketuk kelas asli milik guru yang cuti. Guru yang sekarang memegangnya otomatis jadi inval.</p><label class="f">Mapel<select id="ip" data-c="gm">${opt(S.mapel.map(m=>[m.id,m.kode+' '+m.nama]),dg.m)}</select></label><div class="kc">${kelas().filter(k=>jpm(mm,k)).map(k=>{const x=ga(k,mm.id),i=inv(k,mm.id);return`<button data-a="ic" data-k="${k}" class="${x===r.guru?'on':'tk'}">${k}<small>${x===r.guru?'✓':'guru '+h(G(x)?.kode||'-')}</small></button>`}).join('')}</div></details>
 <div class="stat ${bt?'no':'ok'}">${bt?`Masih ada ${bt} hal yang bentrok, baik selama inval maupun saat guru masuk lagi. Buka menu Susun, lalu ketuk Rapikan yang belum sesuai saja.`:'Aman: tidak bentrok selama inval, dan tidak bentrok saat guru masuk lagi.'}</div>
 <div class="row">${u?`<button data-a="io">Aktifkan lagi</button>`:`<button data-a="it">Guru sudah masuk lagi</button>`}<button class="x" data-a="ih">Hapus inval</button></div>`}
const obj=()=>dg.t==='m'?M(dg.id):G(dg.id);

/* ---- menyusun ---- */
async function susun(keep){
 const QH=aturanH(),hadir=S.guru.flatMap((g,i)=>QH[g.id]?.perlu?[{g:i,perlu:QH[g.id].perlu,buka:QH[g.id].buka}]:[]);
 const K=kelas(),mi=Object.fromEntries(S.mapel.map((m,i)=>[m.id,i])),pos0=Object.fromEntries(K.map(k=>[k,posisi(baca(k))])),gi=Object.fromEntries(S.guru.map((g,i)=>[g.id,i])),st=[];let n=0;S.hari.forEach(x=>{st.push(n);n+=x});
 const off=s=>S.hari.flatMap((x,d)=>Array.from({length:x},(_,j)=>+s[d*9+j]));
 const cls=K.map(k=>{const L=posisi(baca(k)).filter(x=>x.lock&&x.j+x.len<=S.hari[x.d]);const H=pos0[k].filter(x=>!x.lock);return butuh(k).map(x=>{const i=L.findIndex(y=>y.m===x.m&&y.len===x.len),y=i>=0?L.splice(i,1)[0]:null,i2=y?-1:H.findIndex(z=>z.m===x.m&&z.len===x.len),z=y||(i2>=0?H.splice(i2,1)[0]:null);return{m:mi[x.m],g:gts(k,x.m).map(g=>gi[g]),w:[...new Set([ga(k,x.m),inv(k,x.m)])].filter(g=>QH[g]?.perlu&&(g===ga(k,x.m)||QH[g].ikut)).map(g=>gi[g]),len:x.len,at:y?st[y.d]+y.j:-1,home:z?st[z.d]+z.j:-1}})});
 const pk=pDulu()?PK():null,xp=pk&&jadG(),piket=pk?pk.hari.flatMap((l,d)=>l.map(g=>({g:gi[g],d,cap:d===4?pk.jumat:pk.maks,isi:xp.t[g]>10}))):[];
 const id=S.mapel.map(m=>m.id),dtk=+ui.dtk,n2=Math.max(1,Math.min(3,(navigator.hardwareConcurrency||2)-1)),W=[],sisa=[];let hsl=[];
 try{const r=await fetch('solver.js');if(!r.ok)throw 0;const u=URL.createObjectURL(new Blob([await r.text()],{type:'text/javascript'}));for(let i=0;i<n2;i++)W.push(new Worker(u))}catch{W.forEach(w=>w.terminate());return toast('Mesin penyusun tidak bisa dimuat. Periksa internet lalu muat ulang halaman.')}
 run={terminate:()=>W.forEach(w=>w.terminate())};hasil=null;gambar();const beres=()=>{run?.terminate();run=null};
 W.forEach((w,wi)=>{w.onerror=()=>{beres();hasil={t:'Penyusunan gagal. Muat ulang halaman lalu coba lagi.'};gambar()};
 w.onmessage=({data:x})=>{
  if(x.p){sisa[wi]=x.p.sisa;x.p.sisa=Math.min(...sisa.filter(z=>z>=0));if($('pi')){$('pi').style.width=Math.min(100,x.p.ms/dtk/10)+'%';$('pt').textContent=(x.p.sisa?`Masih ada ${x.p.sisa} bentrok`:'Bentrok sudah habis, sedang merapikan')+` (${x.p.ms/1000|0} detik)`}return}
  let r=x.hasil;if(r&&r.sisa){hsl.push(r);if(hsl.length<W.length)return;r=hsl.sort((a,b)=>a.sisa-b.sisa)[0]}beres();if(!r){hasil={t:'Penyusunan gagal: '+x.galat};return gambar()}
  if(r.fail){hasil={t:`Pertemuan kelas ${ringkas(r.fail.map(i=>K[i]))} tidak bisa pas dengan jumlah jam per hari. Ubah JP, pembagian pertemuan, atau buka sebagian kunci.`};return gambar()}
  const kunci={};K.forEach(k=>kunci[k]=posisi(baca(k)).filter(x=>x.lock));
  hasil={ok:!r.sisa,t:r.sisa?`Tersusun, tetapi masih ada ${r.sisa} jam yang melanggar. ${keep?'Coba sekali lagi, atau ketuk Susun ulang dari awal.':'Longgarkan larangan jam atau tambah batas waktu, lalu susun ulang.'}`:`Selesai dalam ${Math.round(r.ms/1000)} detik tanpa bentrok.${keep?` Hanya ${r.pindah} pertemuan yang pindah dari ${r.sesi.filter(s=>s.m>=0).length}.`:''}${iv().length?' Jam guru asli dan guru inval sama-sama aman.':''}${pk?' Piket juga sudah pas dengan jadwalnya.':''} Lihat di menu Jadwal.`};
  ubah(()=>{const J2={};K.forEach((k,c)=>{const w=S.hari.map(()=>[]);r.sesi.map((s,i)=>({...s,at:r.at[i]})).filter(s=>s.c===c).sort((a,b)=>a.at-b.at).forEach(s=>{let d=4;while(st[d]>s.at||!S.hari[d])d--;const m=s.m<0?'-':id[s.m];w[d].push({m,len:s.len,lock:kunci[k].some(y=>y.m===m&&y.d===d&&st[d]+y.j===s.at)})});J2[k]=tulis(w)});S.jadwal=J2});gambar()};
 w.postMessage({hadir,piket,keep:!!keep,days:S.hari,cls,nG:S.guru.length,nM:S.mapel.length,gOff:S.guru.map(g=>off(g.off)),mOff:S.mapel.map(m=>off(m.off)),maxDay:S.maks,spread:S.sebar,secs:dtk})})}

/* ---- unduh ---- */
const muat=u=>new Promise((y,n)=>{if(document.querySelector(`script[src="${u}"]`))return y();const s=document.createElement('script');s.src=u;s.onload=y;s.onerror=()=>{s.remove();n(Error('pustaka tidak termuat'))};document.head.append(s)});
const CD='https://cdnjs.cloudflare.com/ajax/libs/',hx=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16));
const jdwG=g=>kelas().flatMap(k=>posisi(baca(k)).filter(x=>gt(k,x.m)===g).map(x=>({...x,k})));
async function unduh(v,lihat){
 if(/^(zg|pg|zk|pk)$/.test(v))return unduhTema(v);
 if(!lihat)toast('Menyiapkan file…');const K=kelas(),mx=Math.max(...S.hari),jdl=S.sekolah+' - '+S.periode,GD=S.guru.filter(g=>!g.luar||jdwG(g.id).length);let data,nama;
 if(v==='xlsx'){await muat(CD+'exceljs/4.4.0/exceljs.min.js');const b=new ExcelJS.Workbook(),tipis={style:'thin',color:{argb:'FF9A8FB5'}},bd={top:tipis,left:tipis,bottom:tipis,right:tipis};
  const sel=(s,r,c,t,w,o={})=>{const x=s.getCell(r,c);x.value=t;x.border=bd;x.alignment={horizontal:o.kiri?'left':'center',vertical:'middle',wrapText:!o.kiri,shrinkToFit:!!o.kiri};x.font={name:'Calibri',size:o.sz||11,bold:!!o.b};if(w)x.fill={type:'pattern',pattern:'solid',fgColor:{argb:'FF'+w.slice(1).toUpperCase()}};return x};
  const lbr=(n,p={})=>b.addWorksheet(n,{pageSetup:{paperSize:14,orientation:'landscape',fitToPage:true,fitToWidth:1,fitToHeight:0,margins:{left:.4,right:.4,top:.4,bottom:.4,header:.2,footer:.2},...p.ps},views:p.views});
  let s=lbr('Induk',{views:[{state:'frozen',xSplit:2,ySplit:2}],ps:{fitToHeight:1,printTitlesRow:'1:2'}});s.getCell(1,1).value='JADWAL PELAJARAN '+jdl.toUpperCase();s.getCell(1,1).font={bold:true,size:14};['Hari','Jam',...K].forEach((t,c)=>sel(s,2,c+1,t,'#c4f7df',{b:1}));s.getRow(2).height=22;let r=3;const br=[];S.hari.forEach((n,d)=>{br[d]=r;for(let j=0;j<n;j++){sel(s,r+j,1,HR[d],'#ebfaf3',{b:1});sel(s,r+j,2,j+1);s.getRow(r+j).height=20}if(n>1)s.mergeCells(r,1,r+n-1,1);r+=n});
  K.forEach((k,c)=>posisi(baca(k)).forEach(x=>{const m=M(x.m),t=br[x.d]+x.j;for(let i=0;i<x.len;i++)sel(s,t+i,c+3,m?m.kode+'\n'+(G(gt(k,x.m))?.kode||'?'):'',m?.warna,{sz:10});if(x.len>1)s.mergeCells(t,c+3,t+x.len-1,c+3)}));s.columns.forEach((q,i)=>q.width=i<2?9:7.5);
  const blok=(s,r,t,L)=>{s.getCell(r,1).value=t;s.getCell(r,1).font={bold:true,size:12};['Jam',...HR].forEach((x,c)=>sel(s,r+1,c+1,x,'#c4f7df',{b:1}));for(let j=0;j<mx;j++){s.getRow(r+2+j).height=24;for(let c=0;c<6;c++)sel(s,r+2+j,c+1,c?'':j+1)}L.forEach(x=>{for(let i=0;i<x.len;i++)sel(s,r+2+x.j+i,x.d+2,x.t,x.w,{sz:10});if(x.len>1)try{s.mergeCells(r+2+x.j,x.d+2,r+1+x.j+x.len,x.d+2)}catch{}});return r+mx+3};
  for(const[n,L]of[['Per Kelas',K.map(k=>['KELAS '+k,posisi(baca(k)).filter(x=>M(x.m)).map(x=>({...x,w:M(x.m).warna,t:M(x.m).nama+'\n'+(G(gt(k,x.m))?.nama||'')}))])],['Per Guru',S.guru.filter(g=>jdwG(g.id).length).map(g=>[g.kode+'. '+g.nama,jdwG(g.id).map(x=>({...x,w:M(x.m).warna,t:x.k+'\n'+M(x.m).kode}))])]]){const s=lbr(n,{ps:{orientation:'portrait'}});let r=1;L.forEach(([t,l],i)=>{r=blok(s,r,t,l);if(i%2)s.getRow(r-1).addPageBreak()});s.columns.forEach((q,i)=>q.width=i?25:6)}
  s=lbr('Daftar Guru',{ps:{orientation:'portrait',printTitlesRow:'1:1'}});['Kode','Nama guru','Mapel dan kelas','JP'].forEach((t,c)=>sel(s,1,c+1,t,'#c4f7df',{b:1}));const bb=bebanG();GD.forEach((g,i)=>[+g.kode||g.kode,g.nama,tugasG(g.id),bb[g.id]||0].forEach((t,c)=>sel(s,i+2,c+1,t,'',{kiri:c===1||c===2})));[8,38,50,8].forEach((w,i)=>s.getColumn(i+1).width=w);s.eachRow(q=>q.height=21);
  data=new Blob([await b.xlsx.writeBuffer()]);nama='Jadwal Lengkap.xlsx'}
 else{await muat(CD+'jspdf/2.5.1/jspdf.umd.min.js');await muat(CD+'jspdf-autotable/3.8.2/jspdf.plugin.autotable.min.js');
  const p=new jspdf.jsPDF({orientation:v==='induk'?'l':'p',unit:'mm',format:[215,330]}),gaya={theme:'grid',styles:{halign:'center',valign:'middle',lineColor:[150,140,175],lineWidth:.15,textColor:[30,22,48]},headStyles:{fillColor:hx('#c4f7df'),textColor:[30,22,48],fontStyle:'bold'}};
  if(v==='induk'){p.setFontSize(12).setFont(undefined,'bold').text('JADWAL PELAJARAN '+jdl.toUpperCase(),165,9,{align:'center'});const body=[];S.hari.forEach((n,d)=>{for(let j=0;j<n;j++){const r=[];if(!j)r.push({content:HR[d],rowSpan:n,styles:{fontStyle:'bold',fontSize:7}});r.push(String(j+1));for(const k of K){const x=posisi(baca(k)).find(x=>x.d===d&&x.j===j);if(x){const m=M(x.m);r.push(m?{content:m.kode+'\n'+(G(gt(k,x.m))?.kode||'?'),rowSpan:x.len,styles:{fillColor:hx(m.warna)}}:'')}}body.push(r)}});
   p.autoTable({...gaya,startY:12,margin:{left:6,right:6,bottom:4},head:[['Hari','Jam',...K]],body,styles:{...gaya.styles,fontSize:6.5,cellPadding:.2,minCellHeight:4.5},headStyles:{...gaya.headStyles,minCellHeight:7},columnStyles:{0:{cellWidth:13},1:{cellWidth:7}}});
   p.addPage([215,330],'p');p.setFontSize(12).text('DAFTAR KODE GURU',107,14,{align:'center'});const bb=bebanG();p.autoTable({...gaya,startY:18,margin:{left:15,right:15,top:14,bottom:12},head:[['Kode','Nama guru','Mapel dan kelas','JP']],body:GD.map(g=>[g.kode,g.nama,tugasG(g.id),bb[g.id]||0]),styles:{...gaya.styles,fontSize:10,minCellHeight:7,cellPadding:.8},headStyles:{...gaya.headStyles,minCellHeight:8},columnStyles:{0:{cellWidth:14},1:{halign:'left',cellWidth:72},2:{halign:'left'},3:{cellWidth:14}}});nama='Jadwal Induk.pdf'}
  data=p.output('blob')}
 if(lihat)return{data,nama};window._uji=data;await dl.save({filename:nama,data});toast(nama+' sudah disimpan.')}


/* ---- jadwal bergambar per guru dan per kelas (hiasan dari gambar tema Ibu Devy, folder tema/) ---- */
const TM={'PAI':{'w':['#bee8ce','#ffdfa5'],'a':'a_PAI','b':'b_PAI'},'PP':{'w':['#ffbdbd','#ffe3ae'],'a':'a_PP','b':'b_PP'},'BIN':{'w':['#f8bad5','#dbd2fa'],'a':'a_BIN','b':'b_BIN'},'MTK':{'w':['#b6e3fa','#ffdbad'],'a':'a_MTK','b':'b_MTK'},'IPS':{'w':['#aeddd3','#f5d7aa'],'a':'a_IPS','b':'b_IPS'},'BIG':{'w':['#c8cefe','#ffcaca'],'a':'a_BIG','b':'b_BIG'},'PJOK':{'w':['#cdeba1','#ffcca3'],'a':'a_PJOK','b':'b_PJOK'},'TIK':{'w':['#b8edf5','#d3c7fb'],'a':'a_TIK','b':'b_TIK'},'SB':{'w':['#ffc5de','#ffdf88'],'a':'a_SB','b':'b_SB'},'KKA':{'w':['#cdbbff','#a7eee4'],'a':'a_KKA','b':'b_TIK'},'IPA':{'w':['#dcc9f9','#b9ecde'],'a':'a_IPA','b':'b_IPS'},'lain':{'w':['#bee8ce','#dbd2fa'],'a':'a_BIN','b':'b_IPS'}};
const TK={7:['#bde8cd','#ffdfa5'],8:['#b5e1fb','#ffd6a8'],9:['#f9bedb','#dcd1f9']};
const LB=2076,TG2=1352,u=6,gbr={};
const ambil=n=>gbr[n]||(gbr[n]=new Promise((y,t)=>{const i=new Image;i.onload=()=>y(i);i.onerror=()=>{delete gbr[n];t(Error('gambar tema tidak termuat'))};i.src='tema/'+n+'.webp'}));
const daftarG=()=>S.guru.filter(g=>jdwG(g.id).length);
const mapelG=g=>{const n={};jdwG(g.id).forEach(x=>n[x.m]=(n[x.m]||0)+x.len);return Object.keys(n).sort((a,b)=>n[b]-n[a])};
async function kartu({warna,utama,bawah,judul,pita,sub,kaki,isi}){
 const [c1,c2]=warna,im=await Promise.all([ambil('logo'),ambil(utama),ambil(bawah),ambil('daun'),ambil('bintang'),ambil('pensil'),ambil('ranting')]);await Promise.all([document.fonts.load('800 40px Baloo2'),document.fonts.load('700 40px Baloo2')]);
 const cv=document.createElement('canvas');cv.width=LB;cv.height=TG2;const c=cv.getContext('2d'),T='#2f1c45',bt=(x,y,w,t,o)=>{c.beginPath();c.roundRect(x*u,y*u,w*u,t*u,(o||0)*u)};
 const tl=(t,x,y,z,mx,o={})=>{c.textAlign='center';c.textBaseline='middle';c.letterSpacing=(o.ls||0)+'px';do c.font=(o.b||800)+' '+z+'px Baloo2, Nunito, sans-serif';while(c.measureText(t).width>mx*u&&(z-=1)>16);if(o.g){c.lineWidth=14;c.lineJoin='round';c.strokeStyle='#fff';c.strokeText(t,x*u,y*u)}c.fillStyle=o.w||T;c.fillText(t,x*u,y*u+z*.06);c.letterSpacing='0px'};
 c.fillStyle='#fffcf7';c.fillRect(0,0,LB,TG2);c.fillStyle=c1;c.beginPath();c.ellipse(8*u,2*u,42*u,35*u,0,0,7);c.fill();c.fillStyle=c2;c.beginPath();c.ellipse(332*u,230*u,52*u,39*u,0,0,7);c.fill();
 c.fillStyle=c2;c.beginPath();c.ellipse(173*u,20*u,104*u,12*u,-.012,0,7);c.fill();c.drawImage(im[0],17.5*u,7.5*u,48*u,50.2*u);
 tl(judul,173,20,98,190,{g:1});c.fillStyle=c1;bt(86,35.5,174,15.5,7.7);c.fill();tl(pita,173,43.2,62,164,{b:700});tl(sub,173,57.8,38,190,{ls:3});
 const gm=(i,x,y,w,m=1)=>{c.globalCompositeOperation='multiply';c.drawImage(i,x*u,y*u,w*u,w*u*i.height/i.width);c.globalCompositeOperation='source-over'};
 const X=29.5,Y=66,H=46,R=315.5,k=(R-X-H)/9,h1=17,h2=15,n=5,br=(189.5-Y-h1-h2)/n,y0=Y+h1+h2;
 c.save();bt(X,Y,R-X,189.5-Y,5);c.clip();c.fillStyle='#fffdf9';c.fillRect(X*u,Y*u,400*u,200*u);c.fillStyle=c1;c.fillRect(X*u,Y*u,H*u,200*u);c.fillStyle=c2;c.fillRect((X+H)*u,Y*u,300*u,h1*u);c.fillStyle='#ffe9ec';c.fillRect((X+H)*u,(Y+h1)*u,300*u,h2*u);
 const sl=(x,y,w,t,f)=>{c.fillStyle=f||'#fffdf9';c.fillRect(x*u,y*u,w*u,t*u);c.strokeStyle='#5b466f';c.lineWidth=4;c.strokeRect(x*u,y*u,w*u,t*u)};
 c.strokeStyle='#5b466f';c.lineWidth=4;c.strokeRect(X*u,Y*u,H*u,(h1+h2)*u);c.strokeRect((X+H)*u,Y*u,(R-X-H)*u,h1*u);tl('HARI',X+H/2,Y+(h1+h2)/2,50,40,{ls:2});tl('JAM PELAJARAN',X+H+(R-X-H)/2,Y+h1/2,50,200,{ls:8});
 for(let j=0;j<9;j++){c.strokeRect((X+H+j*k)*u,(Y+h1)*u,k*u,h2*u);tl(String(j+1),X+H+(j+.5)*k,Y+h1+h2/2,48,20)}
 S.hari.forEach((nj,d)=>{const y=y0+d*br;c.strokeRect(X*u,y*u,H*u,br*u);tl(HR[d].toUpperCase(),X+H/2,y+br/2,46,40,{ls:2});for(let j=0;j<9;j++)sl(X+H+j*k,y,k,br,j<nj?'':'#bfe8f0')});
 for(const s of isi){const x=X+H+s.j*k,y=y0+s.d*br,w=s.len*k,xc=x+w/2;sl(x,y,w,br,s.w);if(!s.b){tl(s.a,xc,y+br/2,70,w-3);continue}
  const kt=s.b.split(' ');let L=[s.b];c.font='700 32px Baloo2';if(c.measureText(s.b).width>(w-3)*u&&kt.length>1){let b=1,m=1e9;for(let i=1;i<kt.length;i++){const q=Math.max(c.measureText(kt.slice(0,i).join(' ')).width,c.measureText(kt.slice(i).join(' ')).width);if(q<m){m=q;b=i}}L=[kt.slice(0,b).join(' '),kt.slice(b).join(' ')]}
  const dua=L.length>1;tl(s.a,xc,y+(dua?4.3:6.2),dua?42:50,w-3);L.forEach((t,i)=>tl(t,xc,y+(dua?10+i*5:13.2),32,w-2.5,{b:700}))}
 c.restore();c.strokeStyle=T;c.lineWidth=7;bt(X,Y,R-X,189.5-Y,5);c.stroke();
 gm(im[1],275,.5,69);gm(im[3],.5,74,27);gm(im[4],1,129,25);gm(im[3],318,65,25);gm(im[4],317.5,108,27);gm(im[2],1,183,45);gm(im[4],50,197,24);for(const[i,x,y,w]of[[im[5],270,194,33],[im[6],304,186,36]])c.drawImage(i,x*u,y*u,w*u,w*u*i.height/i.width);
 tl('✦   '+kaki+'   ✦',172,206,36,195,{ls:2});return cv}
const inisial=x=>x.split(',')[0].replace(/\b(Dra?|H|Hj|Ir)\.\s*/g,'').trim();
function kartuGuru(g){const ms=mapelG(g),m=ms[0]||'',t=TM[m]||TM.lain,nm=ms.map(x=>ms.length>1?M(x).kode:/^(IPA|IPS|KKA|PJOK|TIK|PAI)$/.test(x)&&x!=='TIK'?M(x).kode:M(x).nama);
 return kartu({warna:t.w,utama:t.a,bawah:t.b,judul:'JADWAL MENGAJAR '+nm.join(' & ').toUpperCase(),pita:g.nama,sub:(S.sekolah+' · '+S.periode).toUpperCase(),kaki:ms.map(x=>M(x).nama).join(' & ')+' · '+(bebanG()[g.id]||0)+' JP per minggu',
  isi:jdwG(g.id).map(x=>({...x,w:M(x.m).id===m?t.w[0]:t.w[1],a:x.k,b:[ms.length>1?M(x.m).kode:'',ui.mode!=='asli'&&inv(x.k,x.m)===g.id?'inval':''].filter(Boolean).join(' ')}))})}
function kartuKelas(k){return kartu({warna:TK[k[0]]||TK[7],utama:'a_BIN',bawah:'b_IPS',judul:'JADWAL PELAJARAN KELAS '+k,pita:S.periode,sub:S.sekolah.toUpperCase(),kaki:'Kelas '+k+' · '+total()+' JP per minggu',isi:posisi(baca(k)).filter(x=>M(x.m)).map(x=>({...x,w:M(x.m).warna,a:M(x.m).kode,b:inisial(G(gt(k,x.m))?.nama||'')}))})}
const jpg=(cv,q=.92)=>new Promise(y=>cv.toBlob(y,'image/jpeg',q));
const bersih=t=>t.replace(/['’]/g,'').replace(/[^\p{L}\d ._-]/gu,' ').replace(/\s+/g,' ').trim();
const namaF=x=>x.g?bersih('Jadwal '+x.g.kode+' '+inisial(x.g.nama)):'Jadwal Kelas '+x.k;
const buatK=x=>x.g?kartuGuru(x.g):kartuKelas(x.k);
async function unduhTema(v){
 const L=v[1]==='g'?daftarG().map(g=>({g})):kelas().filter(k=>S.jadwal[k]).map(k=>({k})),guru=v[1]==='g',F=[];
 let z,p;if(v[0]==='z'){await muat(CD+'jszip/3.10.1/jszip.min.js');z=new JSZip}else await muat(CD+'jspdf/2.5.1/jspdf.umd.min.js');
 for(const[i,x]of L.entries()){toast(`Membuat ${i+1} dari ${L.length}…`);const b=await jpg(await buatK(x),z?.92:.86);if(z){let n=namaF(x),q=n,a=2;while(F.includes(q))q=n+' '+a++;F.push(q);z.file(q+'.jpg',b)}else{if(!p)p=new jspdf.jsPDF({orientation:'l',unit:'mm',format:[215,330]});else p.addPage([215,330],'l');p.addImage(new Uint8Array(await b.arrayBuffer()),'JPEG',0,0,330,215)}await new Promise(y=>setTimeout(y))}
 const data=z?await z.generateAsync({type:'blob'}):p.output('blob'),nama=guru?(z?'Jadwal Semua Guru.zip':'Jadwal Semua Guru.pdf'):(z?'Jadwal Semua Kelas.zip':'Jadwal Semua Kelas.pdf');window._uji=data;await dl.save({filename:nama,data});toast(nama+' sudah disimpan.')}
function vTema(){const o=daftarG(),K=kelas().filter(k=>S.jadwal[k]),t=ada()&&dl?'':'disabled';if(ada())setTimeout(pratinjau);
 return`<h2 style="margin-top:28px">Jadwal untuk dibagikan</h2><p class="mut">Tiap guru dan tiap kelas dapat satu gambar sendiri. Hiasan guru mengikuti mapelnya.</p><div class="gl" style="gap:14px;margin-top:14px"><section class="card c"><h3>Semua guru</h3><p>${o.length} gambar dalam satu file ZIP, nama filenya nama guru.</p><div class="row"><button data-a="lht" data-v="g" ${ada()?'':'disabled'}>Lihat dulu</button><button class="p" data-a="un" data-v="zg" ${t}>Unduh semua gambar</button><button data-a="un" data-v="pg" ${t}>PDF</button></div></section><section class="card b"><h3>Semua kelas</h3><p>${K.length} gambar dalam satu file ZIP, nama filenya nama kelas.</p><div class="row"><button data-a="lht" data-v="k" ${ada()?'':'disabled'}>Lihat dulu</button><button class="p" data-a="un" data-v="zk" ${t}>Unduh semua gambar</button><button data-a="un" data-v="pk" ${t}>PDF</button></div></section></div>
 ${ada()?`<section class="card" style="margin-top:14px"><h3>Kirim satu per satu</h3><p class="mut" style="margin:10px 0 4px">Pilih guru atau kelas, atau geser gambarnya.</p>${GS('fps',`<select id="fps" data-c="ps" aria-label="Guru atau kelas"><optgroup label="Guru">${opt(o.map(g=>['g:'+g.id,g.kode+'. '+g.nama]),ui.ps)}</optgroup><optgroup label="Kelas">${opt(K.map(k=>['k:'+k,'Kelas '+k]),ui.ps)}</optgroup></select>`)}<img class="pra" id="pra" alt="Pratinjau jadwal"><div class="row" style="margin-top:12px"><button class="p" data-a="bagi">Bagikan</button><button data-a="simpanG" ${dl?'':'disabled'}>Simpan gambar</button></div></section>`:''}`}
const pilihP=()=>{const[a,b]=(ui.ps||'').split(':');if(a==='k'&&S.jadwal[b])return{k:b};const g=a==='g'&&daftarG().find(g=>g.id===b)||daftarG()[0];return g?{g}:{k:kelas()[0]}};
let praB=null,praN=0;
async function pratinjau(){const n=++praN;praB=null;try{const x=pilihP(),b=await jpg(await buatK(x));if(n!==praN)return;praB=new File([b],namaF(x)+'.jpg',{type:'image/jpeg'});const i=$('pra');if(i){if(i.src)URL.revokeObjectURL(i.src);i.src=URL.createObjectURL(praB);i.alt='Pratinjau '+namaF(x)}}catch(e){toast('Pratinjau gagal dibuat: '+(e?.message||e))}}
async function simpanG(){if(!praB)return toast('Tunggu sebentar, gambarnya sedang dibuat.');const f=praB;try{await dl.save({filename:f.name,data:f});toast(f.name+' sudah disimpan.')}catch(e){if(e?.code!=='declined')toast('Gambar gagal disimpan.')}}
async function bagi(){if(!praB)return toast('Tunggu sebentar, gambarnya sedang dibuat.');const f=praB;try{if(navigator.canShare?.({files:[f]}))return await navigator.share({files:[f],title:f.name.replace('.jpg','')})}catch(e){if(e?.name==='AbortError')return}if(!dl)return toast('Berbagi belum tersedia di tampilan ini.');await simpanG()}

/* ---- format Excel sekolah: berkas asli disimpan di penyimpanan aplikasi, lalu diisi format.js ---- */
const FM=[['Jadwal Manual','Jadwal mengajar semua kelas dan piket'],['Jdw-Kelas','Jadwal kelas dengan waktu dan istirahat','k','N7'],['RKL','Jadwal kelas ringkas','k','M5'],['RG','Rekap jadwal semua guru'],['RPG','Jadwal guru, 9 orang per halaman','g','A4'],['RH','Jadwal guru per hari','h','C4'],['Harian','Jadwal harian dan tanda tangan','h','C4'],['DH-HARIAN','Daftar hadir guru harian','H','C5'],['Cover DH','Sampul daftar hadir'],['PARAF','Daftar hadir bulanan (paraf)'],['JNAL1','Jurnal pembelajaran kelas','k','J7'],['JNAL2','Jurnal mengajar guru','g','A6'],['HDR1','Daftar hadir guru per kelas','k','X3'],['HDR2','Kartu absen guru','g','A6'],['BLANKO','Blanko rekap absensi guru'],['R-HD','Rekap kehadiran guru'],['GRAFIK','Grafik ketidakhadiran'],['KAL','Kalender hari efektif'],['Tbh','Hari masuk tambahan guru'],['WK','Daftar wali kelas'],['DESIGN','Pembagian jam mengajar'],['SUSUN','Jadwal induk kode guru'],['Catatan Aturan','Catatan aturan jadwal']];
const KODE_MP={MTK:'Matematika',PP:'P. Pancasila',BIN:'B. Indonesia',BIG:'B. Inggris',SB:'Seni Budaya',TIK:'Informatika'};
const lokalF=(f)=>new Promise((y,n)=>{const q=indexedDB.open('jadwal30',1);q.onupgradeneeded=()=>q.result.createObjectStore('f');q.onerror=()=>n(q.error);q.onsuccess=()=>{const t=q.result.transaction('f','readwrite').objectStore('f'),x=f?t.put(f,'fmt'):t.get('fmt');x.onsuccess=()=>y(x.result);x.onerror=()=>n(x.error)}});
let aset=null;const GIT=!!window.JDW_KOL;
async function pasangF(f){await muat(CD+'jszip/3.10.1/jszip.min.js');const buf=await f.arrayBuffer();let z;try{z=await JSZip.loadAsync(buf)}catch{z=null}if(!z||!await FormatJadwal.cocok(z))throw Error('ini bukan berkas Format Jadwal Gabungan');
 const b=new Blob([buf],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'});let id='lokal';if(GIT){aset=aset||await claude.use('assets');id=(await aset.upload(b)).id}else await lokalF(b);ubah(()=>S.fmt={id,nama:f.name||S.fmt?.nama||'Format Jadwal.xlsx'})}
async function ambilF(){if(!S.fmt)return null;if(!GIT)return await lokalF()||null;aset=aset||await claude.use('assets');const u=aset.url(S.fmt.id);return u?(await fetch(u)).blob():null}
function dataF(){const T=Object.fromEntries(S.guru.map(g=>[g.id,{kode:g.kode,nama:g.nama,jp:{},mapel:{},_:{}}])),J={};
 for(const k of kelas()){J[k]=posisi(baca(k)).flatMap(x=>{const g=G(gt(k,x.m));return g?Array.from({length:x.len},(_,i)=>[x.d,x.j+i,g.kode]):[]});
  for(const m of S.mapel){const n=jpm(m,k);if(n)for(const id of new Set([ga(k,m.id),gt(k,m.id)]))if(T[id]){const t=T[id],nm=KODE_MP[m.id]||m.kode,q=k[0];t.jp[k]=(t.jp[k]||0)+n;t.mapel[q]=!t.mapel[q]?nm:t.mapel[q].split(' ; ').includes(nm)?t.mapel[q]:t.mapel[q]+' ; '+nm;if(gt(k,m.id)===id)(t._[nm]=t._[nm]||[]).push(k)}}}
 const rt=a=>TG.map(t=>{const x=a.filter(k=>+k[0]===t);return x.length?ringkas(x).replace(/–/g,'-').replace(/, \d/g,', '):''}).filter(Boolean).join(' & ');
 const tugas=Object.entries(T).map(([id,t])=>({...t,teks:Object.entries(t._).map(([m,a])=>m+', '+rt(a)).join(' & ')||(iv().some(r=>r.guru===id)?'Cuti':'-')}));
 const th=/(20\d\d)\D+(20\d\d)/.exec(S.periode);return{jadwal:J,tugas,semester:/genap/i.test(S.periode)?2:/ganjil|gasal/i.test(S.periode)?1:0,tahun:th?th[1]+'-'+th[2]:'',piket:PK().hari.map(l=>l.map(g=>G(g).kode))}}
async function unduhF(satu){
 const b=await ambilF();if(!b)return toast(S.fmt?'Berkas formatnya belum sampai di perangkat ini. Tunggu sinkron, atau pasang lagi.':'Pasang dulu berkas formatnya.');
 toast('Mengisi format Excel…');await muat(CD+'jszip/3.10.1/jszip.min.js');const z=await JSZip.loadAsync(await b.arrayBuffer());let pilih=null,par={},nama='Format Jadwal Gabungan';
 if(satu){const x=FM.find(x=>x[0]===(ui.fm||FM[0][0])),v=parF(x);pilih=[x[0]];nama=x[1];if(x[2]){par[x[0]]={[x[3]]:nilP(x,v)};nama+=' '+(x[2]==='g'?inisial(G(v).nama):x[2]==='k'?v:HR[v])}}
 const kr=await FormatJadwal.isiFormat(z,dataF(),pilih,par);try{(await LihatXlsx.bacaBuku(z)).tulisNilai(z)}catch(e){console.warn('nilai rumus',e)}const d=await z.generateAsync({type:'blob',compression:'DEFLATE'});nama=bersih(nama)+'.xlsx';window._uji=d;await dl.save({filename:nama,data:d});toast(kr.length?nama+' disimpan, tetapi '+kr.length+' sel tidak ditemukan di berkasnya.':nama+' sudah disimpan.')}
const nilP=(x,v)=>x[2]==='g'?+G(v).kode:x[2]==='h'?HR[v].toUpperCase():x[2]==='H'?HR[v]:v;
const pilF=(x,id)=>x[2]?`<select id="${id}" data-c="${id==='ffp'?'fp':'lp'}" aria-label="${x[2]==='k'?'Kelas':x[2]==='g'?'Guru':'Hari'}">${opt(x[2]==='k'?kelas().map(k=>[k,k]):x[2]==='g'?S.guru.map(g=>[g.id,g.kode+'. '+g.nama]):HR.map((d,i)=>[i,d]),parF(x))}</select>`:'';
const parF=x=>{const v=ui.fp;if(x[2]==='k')return kelas().includes(v)?v:kelas()[0];if(x[2]==='g')return G(v)?v:S.guru[0]?.id;return/^[0-4]$/.test(v)?+v:0};
function vFormat(){if(!ada())return'';const x=FM.find(x=>x[0]===ui.fm)||FM[0],t=dl?'':'disabled';
 return`<h2 style="margin-top:28px">Format Excel sekolah</h2>${S.fmt?`<p class="mut">Semua lembar di berkas ${h(S.fmt.nama)} terisi dari jadwal di aplikasi ini.</p><div class="gl" style="gap:14px;margin-top:14px"><section class="card a"><h3>Semua format</h3><p>Satu file Excel berisi semua lembar: jadwal, rekap, jurnal, dan daftar hadir.</p><div class="row"><button data-a="lht" data-v="f">Lihat dulu</button><button class="p" data-a="fs" ${t}>Unduh semua format</button></div></section>
 <section class="card c"><h3>Satu format saja</h3><label class="f">Format<select id="ffm" data-c="fm">${opt(FM.map(x=>[x[0],x[1]]),x[0])}</select></label>${x[2]?`<label class="f">${x[2]==='k'?'Kelas':x[2]==='g'?(x[0]==='RPG'?'Mulai dari guru':'Guru'):'Hari'}${pilF(x,'ffp')}</label>`:''}<div class="row" style="margin-top:12px"><button data-a="lht" data-v="f">Lihat dulu</button><button class="p" data-a="f1" ${t}>Unduh format ini</button></div></section></div><p class="mut" style="margin-top:10px"><label class="ganti">Ganti berkas format<input type="file" id="ffmt" accept=".xlsx"></label></p>`:`<section class="card a"><p>Pasang berkas Excel format jadwal sekolah sekali saja. Setelah itu semua lembarnya bisa diunduh dalam keadaan terisi.</p><label class="muat">Pasang berkas format<input type="file" id="ffmt" accept=".xlsx"></label></section>`}`}

/* ---- pratinjau sebelum unduh ---- */
let LT=null;
const bukaL=(j,k,f)=>{const e=$('lht');e.innerHTML=`<div class="lh"><b>${h(j)}</b><button data-a="lz" data-v="-1" aria-label="Perkecil">−</button><button data-a="lz" data-v="1" aria-label="Perbesar">+</button><button data-a="lt" aria-label="Tutup">✕</button></div><div class="lk" id="lk">${k}</div><div class="lb" id="lb"><p>Menyiapkan pratinjau…</p></div><div class="lf">${f}</div>`;if(!e.open)e.showModal()};
const tbU=(a,v,t,p)=>`<button ${p?'class="p"':''} data-a="${a}" data-v="${v}" ${dl?'':'disabled'}>${t}</button>`;
async function lihat(v){const id={};LT={v,id,z:0};const sah=()=>LT&&LT.id===id;
 const J={xlsx:'Excel lengkap',induk:'PDF jadwal induk',g:'Jadwal semua guru',k:'Jadwal semua kelas',f:'Format Excel sekolah'};
 bukaL(J[v],'',v==='g'?tbU('un','pg','Unduh PDF')+tbU('un','zg','Unduh semua gambar',1):v==='k'?tbU('un','pk','Unduh PDF')+tbU('un','zk','Unduh semua gambar',1):v==='f'?tbU('fs','','Unduh semua format')+tbU('f1','','Unduh format ini',1):tbU('un',v,'Unduh',1));
 try{
  if(v==='g'||v==='k')return galeri(v,sah);
  if(v==='induk'){const{data}=await unduh(v,1);await muat(CD+'pdf.js/3.11.174/pdf.min.js');pdfjsLib.GlobalWorkerOptions.workerSrc=CD+'pdf.js/3.11.174/pdf.worker.min.js';const d=await pdfjsLib.getDocument({data:await data.arrayBuffer()}).promise;if(!sah())return;LT.pdf=d;return gambarL()}
  await muat(CD+'jszip/3.10.1/jszip.min.js');
  if(v==='xlsx'){const{data}=await unduh(v,1);LT.b=await LihatXlsx.bacaBuku(await JSZip.loadAsync(await data.arrayBuffer()));if(!sah())return;LT.n=LT.b.L[0].nama;$('lk').innerHTML=GS('ll',`<select id="ll" data-c="ll" aria-label="Lembar">${opt(LT.b.L.map(l=>[l.nama,l.nama]),LT.n)}</select>`);return gambarL()}
  const b=await ambilF();if(!b)throw Error('berkas formatnya belum ada di perangkat ini');const z=await JSZip.loadAsync(await b.arrayBuffer());await FormatJadwal.isiFormat(z,dataF());const k=await LihatXlsx.bacaBuku(z);if(!sah())return;LT.b=k;kontrolF();return gambarL()
 }catch(e){if(sah())$('lb').innerHTML=`<p>Pratinjau gagal dibuat: ${h(e?.message||e)}. File tetap bisa diunduh.</p>`}}
function kontrolF(){const x=FM.find(x=>x[0]===ui.fm)||FM[0];LT.n=x[0];if(x[2])LT.b.pasang(x[0],x[3],nilP(x,parF(x)));$('lk').innerHTML=`<select id="lf" data-c="lf" aria-label="Format">${opt(FM.map(x=>[x[0],x[1]]),x[0])}</select>${x[2]?GS('lp',pilF(x,'lp')):''}`}
async function gambarL(){const t=LT,e=$('lb');if(!t)return;const lebar=e.clientWidth-24;
 if(t.pdf){const o=[];for(let i=1;i<=t.pdf.numPages;i++){const p=await t.pdf.getPage(i),w=p.getViewport({scale:1}).width,c=document.createElement('canvas'),k=(t.z||1)*Math.max(lebar,i===1?760:0)/w,q=Math.min(2,devicePixelRatio||1),vp=p.getViewport({scale:k*q});c.width=vp.width;c.height=vp.height;c.style.width=vp.width/q+'px';await p.render({canvasContext:c.getContext('2d'),viewport:vp}).promise;o.push(c)}if(LT===t)e.replaceChildren(...o);return}
 if(!t.b)return;const g=await t.b.gambar(t.n);if(LT!==t)return;t.w=g.w;const k=t.z||Math.max(.42,Math.min(1.1,lebar/g.w));t.k=k;
 e.innerHTML=(g.grafik?'<p>Grafiknya hanya tampil di file Excel.</p>':'')+`<div style="width:${g.w*k}px;height:${g.h*k}px;margin:0 auto"><div class="lembar" style="width:${g.w}px;height:${g.h}px;transform:scale(${k})">${g.html}</div></div>`}
function galeri(v,sah){const L=v==='g'?daftarG().map(g=>({g})):kelas().filter(k=>S.jadwal[k]).map(k=>({k})),e=$('lb');e.innerHTML='<div class="gal">'+L.map((x,i)=>`<figure data-i="${i}"><img alt="${h(namaF(x))}"><figcaption>${h(x.g?x.g.kode+'. '+x.g.nama:'Kelas '+x.k)}</figcaption></figure>`).join('')+'</div>';
 let antre=Promise.resolve();const io=new IntersectionObserver(q=>q.forEach(s=>{if(!s.isIntersecting)return;io.unobserve(s.target);antre=antre.then(async()=>{if(!sah())return;const b=await buatK(L[s.target.dataset.i]),c=document.createElement('canvas');c.width=1038;c.height=676;c.getContext('2d').drawImage(b,0,0,1038,676);const u=URL.createObjectURL(await jpg(c,.85)),i=s.target.firstChild;i.onload=()=>URL.revokeObjectURL(u);i.src=u}).catch(()=>{})}),{root:e,rootMargin:'300px'});e.querySelectorAll('figure').forEach(f=>io.observe(f))}

/* ---- ketukan ---- */
const A={
 tab:e=>{ui.tab=e.v;gambar();scrollTo(0,0)},v:e=>{ui.v=e.v;ui.sel=null;gambar()},undo:()=>balik(U,R),redo:()=>balik(R,U),
 buka:e=>{ui.v='kelas';ui.k=e.k;ui.sel={d:+e.d,i:+e.i};gambar();scrollTo(0,0)},pilih:e=>{ui.sel={d:+e.d,i:+e.i};gambar()},batal:()=>{ui.sel=null;gambar()},
 tukar:e=>{const t={d:+e.d,i:+e.i},s=ui.sel;if(s.d===t.d&&s.i===t.i)return A.batal();const r=coba(ui.k,s,t);if(!r){if(M(baca(ui.k)[t.d][t.i]?.m)){ui.sel=t;gambar()}return toast('Panjang jamnya tidak cocok atau terkunci. Pilihan pindah ke kotak ini.')}ui.sel=null;ubah(()=>S.jadwal[ui.k]=tulis(r.n));toast(r.salah?'Ditukar, tetapi jadi bentrok. Ketuk ↶ untuk membatalkan.':'Sudah ditukar.')},
 kunci:()=>{const w=baca(ui.k),s=ui.sel;ubah(()=>{w[s.d][s.i].lock=!w[s.d][s.i].lock;S.jadwal[ui.k]=tulis(w)})},
 md:e=>{ui.mode=e.v;ui.sel=null;gambar()},rapi:()=>ready?susun(true):toast('Tunggu sebentar, data masih dimuat.'),susun:()=>ready?susun():toast('Tunggu sebentar, data masih dimuat.'),stop:()=>{run?.terminate();run=null;hasil=null;gambar()},
 vs:async()=>{const n=$('nv').value.trim()||'Versi '+(versi.length+1),d=new Date,v={id:'v'+d.getTime(),nama:n,waktu:d.toLocaleString('id-ID',{dateStyle:'medium',timeStyle:'short'}),ms:d.getTime(),isi:J(S)};if(!db){versi.unshift(v);gambar();return toast('Versi hanya ada sampai halaman ditutup.')}try{await db.doc(KV+'/'+v.id).set(v);toast('Versi disimpan.')}catch{toast('Versi belum tersimpan. Coba lagi.')}},
 vp:e=>{const v=versi.find(x=>x.id===e.v);ubah(()=>S=J(v.isi));toast('Memakai '+v.nama+'. Ketuk ↶ untuk kembali.')},
 vh:async(e,b)=>{if(b.dataset.y){try{if(db)await db.doc(KV+'/'+e.v).delete();else versi=versi.filter(x=>x.id!==e.v);gambar()}catch{toast('Belum terhapus. Coba lagi.')}}else{b.dataset.y=1;b.textContent='Yakin?'}},
 mo:e=>{dg={t:'m',id:e.id};gDlg()},mh:e=>{ubah(()=>{S.mapel=S.mapel.filter(m=>m.id!==e.id)});toast('Mapel dihapus. Ketuk ↶ untuk mengembalikan.')},
 mt:()=>ubah(()=>{const u=S.mapel.map(m=>m.warna);S.mapel.push({id:'M'+Date.now().toString(36),kode:'BARU',nama:'Mapel baru',jp:[0,0,0],warna:WR.find(w=>!u.includes(w))||WR[S.mapel.length%WR.length],off:kosong()})}),
 pu:e=>ubahP(p=>p.dulu=!!e.v),pj:()=>{const a=ada();ui.tab='susun';gambar();scrollTo(0,0);A[a?'rapi':'susun']()},ps:()=>{const b=susunP();ubahP(p=>p.hari=b);toast('Piket sudah disusun.')},pg:e=>{dg={t:'p',d:+e.d,n:+e.n};gDlg()},pb:()=>{dg={t:'pb'};gDlg()},
 pbt:e=>{ubahP(p=>{p.bebas=p.bebas.includes(e.id)?p.bebas.filter(x=>x!==e.id):[...p.bebas,e.id]});gDlg()},
 px:()=>{const{d,n}=dg;ubahP(p=>p.hari[d].splice(n,1));$('dlg').close()},
 pp:e=>{const{d,n}=dg,o=PK().hari.findIndex(l=>l.includes(e.id));if(o>=0)return toast(G(e.id).nama.split(',')[0]+' sudah piket hari '+HR[o]+'.');ubahP(p=>{p.hari[d][n]=e.id});$('dlg').close()},
 pw:async()=>{const p=PK(),t='*JADWAL GURU PIKET*\n'+S.sekolah+'\n'+S.periode+'\n\n'+p.hari.map((l,d)=>`*${HR[d]}*\n`+l.map((g,i)=>`${i+1}. ${G(g).nama}`).join('\n')).join('\n\n');try{await navigator.clipboard.writeText(t);toast('Daftar piket sudah disalin. Tinggal tempel di WhatsApp.')}catch{dg={t:'pt2'};$('dt').textContent='Daftar piket';$('dis').innerHTML=`<textarea style="width:100%;height:50vh" readonly>${h(t)}</textarea><div class="row" style="justify-content:flex-end;margin-top:14px"><button class="p" data-a="tutup">Selesai</button></div>`;$('dlg').showModal();$('dlg').querySelector('textarea').select()}},
 gu:e=>{dg={t:'g',id:e.id};gDlg()},gb:()=>{const id='n'+Date.now().toString(36);ubah(()=>S.guru.push({id,kode:String(Math.max(0,...S.guru.map(g=>+g.kode||0))+1),nama:'Guru baru',off:kosong()}));if(G(id)){dg={t:'g',id};gDlg()}},
 gh:()=>{const id=dg.id;$('dlg').close();ubah(()=>{S.guru=S.guru.filter(g=>g.id!==id);S.inval=S.inval.filter(r=>r.guru!==id);for(const r of S.inval)for(const x in r.ganti)if(r.ganti[x]===id)delete r.ganti[x];for(const k in S.tugas)for(const m in S.tugas[k])if(S.tugas[k][m]===id)delete S.tugas[k][m]});toast('Guru dihapus. Ketuk ↶ untuk mengembalikan.')},
 ib:()=>{const n=new Date;n.setMonth(n.getMonth()+3);const id='i'+Date.now().toString(36);ubah(()=>S.inval.push({id,guru:S.guru[0].id,mulai:isoHari(),selesai:isoHari(n),ganti:{}}));if(S.inval.some(r=>r.id===id)){dg={t:'i',id};gDlg()}},
 iu:e=>{dg={t:'i',id:e.id};gDlg()},
 ic:e=>{const r=S.inval.find(x=>x.id===dg.id),x=ga(e.k,dg.m),key=e.k+'|'+dg.m;dg.b=1;ubah(()=>{const t=S.tugas[e.k]=S.tugas[e.k]||{};if(x===r.guru){if(r.ganti[key])t[dg.m]=r.ganti[key];else delete t[dg.m];delete r.ganti[key]}else{if(x)r.ganti[key]=inv(e.k,dg.m)||x;t[dg.m]=r.guru}});gDlg()},
 il:e=>{const[k,m]=e.k.split('|'),r=S.inval.find(x=>x.id===dg.id);ubah(()=>{if(r.ganti[e.k])S.tugas[k][m]=r.ganti[e.k];else delete S.tugas[k][m];delete r.ganti[e.k]});gDlg();toast('Kelas ini dilepas dari guru yang cuti. Ketuk ↶ untuk mengembalikan.')},
 ig:()=>{const id='n'+Date.now().toString(36);const kembali=dg.id;ubah(()=>S.guru.push({id,kode:String(Math.max(0,...S.guru.map(g=>+g.kode||0))+1),nama:'Guru inval',off:kosong(),luar:true}));dg={t:'g',id,kembali};gDlg();toast('Isi namanya, lalu ketuk Selesai untuk kembali.')},
 it:()=>{ubah(()=>S.inval.find(x=>x.id===dg.id).tutup=isoHari());gDlg();toast('Kelas kembali ke guru asli. Jadwalnya tidak berubah.')},io:()=>{ubah(()=>{const r=S.inval.find(x=>x.id===dg.id);delete r.tutup;if(r.selesai&&r.selesai<isoHari())r.selesai=''});gDlg()},
 ih:()=>{const id=dg.id;$('dlg').close();ubah(()=>S.inval=S.inval.filter(r=>r.id!==id));toast('Inval dihapus, kelas kembali ke guru asli. Ketuk ↶ untuk mengembalikan.')},
 gt:e=>{ubah(()=>{const t=S.tugas[e.k]=S.tugas[e.k]||{};if(t[dg.m]===dg.id)delete t[dg.m];else t[dg.m]=dg.id});gDlg()},
 oj:e=>{ubah(()=>{const o=obj(),a=[...o.off];a[+e.n]=a[+e.n]==='1'?'0':'1';o.off=a.join('')});gDlg()},
 od:e=>{ubah(()=>{const o=obj(),a=[...o.off],d=+e.n*9,n=a.slice(d,d+S.hari[e.n]).includes('0')?'1':'0';for(let j=0;j<9;j++)a[d+j]=n;o.off=a.join('')});gDlg()},
 cad:async(e,b)=>{b.disabled=true;try{await dl.save({filename:'Cadangan Jadwal.json',data:JSON.stringify({jadwal30:1,data:S,versi,...(await fmtB64())})})}catch(x){if(x?.code!=='declined')toast('Cadangan gagal dibuat.')}b.disabled=false},
 lht:e=>lihat(e.v),lt:()=>$('lht').close(),lz:e=>{if(!LT)return;const a=$('lb');if(LT.v==='g'||LT.v==='k'){LT.g=Math.max(160,Math.min(1000,(LT.g||300)*(e.v>0?1.4:1/1.4)));a.firstChild.style.gridTemplateColumns=`repeat(auto-fill,minmax(${LT.g}px,1fr))`;return}LT.z=Math.max(.2,Math.min(3,(LT.z||LT.k||1)*(e.v>0?1.25:.8)));gambarL()},
 fs:async(e,b)=>{b.disabled=true;try{await unduhF()}catch(x){if(x?.code!=='declined')toast('Format gagal dibuat: '+(x?.message||x))}b.disabled=false},f1:async(e,b)=>{b.disabled=true;try{await unduhF(1)}catch(x){if(x?.code!=='declined')toast('Format gagal dibuat: '+(x?.message||x))}b.disabled=false},
 bagi:()=>bagi(),simpanG:()=>simpanG(),kirimT:()=>{ui.ps=ui.v==='guru'?'g:'+ui.g:'k:'+ui.k;ui.tab='unduh';gambar();$('fps')?.scrollIntoView({block:'start'})},
 hb:()=>{dg={t:'hb'};gDlg()},hbt:e=>{ubah(()=>{const b=S.bebasH||[];S.bebasH=b.includes(e.id)?b.filter(x=>x!==e.id):[...b,e.id]});gDlg()},
 gs:e=>geser(e.id,+e.v),tx:()=>{simpanKini();$('dlg').close()},mx:()=>{simpanKini();ui.tab='jadwal';gambar();scrollTo(0,0)},
 tutup:()=>{if(dg?.kembali){dg={t:'i',id:dg.kembali};return gDlg()}$('dlg').close()},un:async(e,b)=>{b.disabled=true;try{await unduh(e.v)}catch(x){toast(x?.code==='declined'?'Unduhan dibatalkan.':'File gagal dibuat: '+(x?.message||x?.code||x))}b.disabled=false}};
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b&&!b.disabled){const a=A[b.dataset.a],d={...b.dataset};if(b.closest('.lf'))$('lht').close();a(d,b)}});
const batas=(v,a,b)=>Math.max(a,Math.min(b,Math.round(+v)||0));
document.addEventListener('change',e=>{const t=e.target,c=t.dataset.c,n=t.dataset.n,v=t.value;if(!c)return;
 if(c==='d'||c==='k'||c==='g'||c==='dtk'){ui[c]=v;ui.sel=null;return gambar()}if(/^p[nmjt]$/.test(c))return ubahP(p=>p[{n:'n',m:'maks',j:'jumat',t:'jp'}[c[1]]]=+v);if(c==='ll'){LT.n=v;LT.z=0;return gambarL()}if(c==='lf'||c==='lp'){ui[c==='lf'?'fm':'fp']=v;if(c==='lf')LT.z=0;kontrolF();return gambarL()}if(c==='fm'||c==='fp'){ui[c]=v;return gambar()}if(c==='ps'){ui.ps=v;return pratinjau()}if(c==='gm'){dg.m=v;return gDlg()}
 ubah(()=>{({maks:()=>S.maks=+v,sebar:()=>S.sebar=t.checked,pola:()=>S.pola[n]=v,hari:()=>S.hari[n]=batas(v,0,9),nk:()=>S.nk[n]=batas(v,0,15),sekolah:()=>S.sekolah=v,periode:()=>S.periode=v,
  mk:()=>M(t.dataset.id).kode=v.trim()||M(t.dataset.id).kode,mn:()=>M(t.dataset.id).nama=v,mj:()=>M(t.dataset.id).jp[n]=batas(v,0,9),gk:()=>G(dg.id).kode=v.trim(),gn:()=>G(dg.id).nama=v,ig:()=>{const r=S.inval.find(x=>x.id===dg.id);r.guru=v;r.ganti={}},im:()=>S.inval.find(x=>x.id===dg.id).mulai=v,is:()=>{const r=S.inval.find(x=>x.id===dg.id);r.selesai=v;delete r.tutup},ix:()=>{const r=S.inval.find(x=>x.id===dg.id);if(v)r.ganti[n]=v;else delete r.ganti[n]},ia:()=>{const r=S.inval.find(x=>x.id===dg.id);if(v)for(const k of kelas())for(const m of S.mapel)if(jpm(m,k)&&ga(k,m.id)===r.guru)r.ganti[k+'|'+m.id]=v}})[c]()});if(dg&&$('dlg').open)setTimeout(()=>{if(dg&&$('dlg').open&&!/^(INPUT|TEXTAREA)$/.test(document.activeElement?.tagName))gDlg()},250)});
async function fmtB64(){try{const b=await ambilF();if(!b)return{};const a=new Uint8Array(await b.arrayBuffer());let s='';for(let i=0;i<a.length;i+=32768)s+=String.fromCharCode(...a.subarray(i,i+32768));return{fmt:{nama:S.fmt.nama,isi:btoa(s)}}}catch{return{}}}
async function muatFile(f){let d;try{d=JSON.parse(await f.text());if(!d.jadwal30||!Array.isArray(d.data?.guru)||typeof d.data.tugas!=='object')throw 0}catch{if(d?.piket30&&ready&&S.guru.length){ubah(()=>S.piket=d.piket30);ui.tab='piket';gambar();return toast('Susunan piket dimuat. Ketuk ↶ kalau ingin membatalkan.')}return toast(d?.piket30?'Muat cadangan jadwalnya dulu, baru file piket.':'File ini bukan cadangan jadwal.')}
 if(!ready)return toast('Tunggu sebentar, data masih dimuat.');const lamaF=S.fmt;ubah(()=>{pakai(d.data);if(lamaF)S.fmt=lamaF;else delete S.fmt});if(d.fmt)try{const q=atob(d.fmt.isi),a=new Uint8Array(q.length);for(let i=0;i<q.length;i++)a[i]=q.charCodeAt(i);await pasangF(new File([a],d.fmt.nama))}catch(x){toast('Jadwal dimuat, tetapi berkas format gagal dipasang.')}if(db)for(const v of d.versi||[])if(!versi.some(x=>x.id===v.id))try{await db.doc(KV+'/'+v.id).set(v)}catch{}
 ui.tab='jadwal';gambar();toast('Cadangan dimuat. Ketuk ↶ kalau ingin membatalkan.')}
document.addEventListener('change',e=>{if(e.target.id==='fcad'&&e.target.files[0])muatFile(e.target.files[0]);if(e.target.id==='ffmt'&&e.target.files[0]){toast('Memasang berkas format…');pasangF(e.target.files[0]).then(()=>toast('Berkas format terpasang.')).catch(x=>toast('Gagal memasang: '+(x?.message||x)))}});
document.addEventListener('input',e=>{if('q'in e.target.dataset){ui.q=e.target.value;$('gl').innerHTML=lGuru()}});
$('dlg').addEventListener('close',()=>dg=null);$('lht').addEventListener('close',()=>{const f=LT?.v==='f';LT=null;$('lht').innerHTML='';if(f&&ui.tab==='unduh')gambar()});
addEventListener('beforeunload',()=>{if(dirty)kirim()});

/* ---- mulai ---- */
function pakai(d){S={...awal(),...J(d)};for(const x of[...S.mapel,...S.guru])x.off=(x.off||'').padEnd(45,'0');if(!G(ui.g))ui.g=S.guru[0]?.id||'';if(!kelas().includes(ui.k))ui.k=kelas()[0]}
(async()=>{
 const hot=window.claude?.hot;try{hot?.snapshot(()=>({ui}));const d=hot?.data?.ui;if(d)ui={...ui,...d,sel:null}}catch{}
 const lokal=t=>{if(ready)return;try{const x=localStorage.getItem('jadwal30');if(x)pakai(JSON.parse(x))}catch{}ready=true;gambar();stat(t)};
 const jam=setTimeout(()=>{if(!ready&&!db)lokal('hanya tersimpan di perangkat ini')},12000);
 window.claude?.use?.('downloads').then(x=>{dl=x;if(ui.tab==='unduh')gambar()}).catch(()=>{});
 try{db=await window.claude?.use?.('db')||null}catch{}
 if(!db){clearTimeout(jam);return lokal('hanya tersimpan di perangkat ini')}
 if(ready){ready=false}
 db.doc(KU+'/utama').onSnapshot(s=>{clearTimeout(jam);if(s.exists){if(dirty||sibuk||s.metadata?.hasPendingWrites)return;const d=s.data();if(ready&&JSON.stringify(d)===JSON.stringify(S))return;const sama=ready&&JSON.stringify(Object.entries(d).sort())===JSON.stringify(Object.entries(S).sort());pakai(d);ready=true;if(!sama&&!$('dlg').open)gambar();stat('tersimpan')}else if(!s.metadata?.fromCache&&!ready){ready=true;gambar();stat('')}},()=>{$('app').innerHTML='<div class="stat no">Data belum bisa dibuka. Periksa internet lalu muat ulang halaman.</div>'});
 db.collection(KV).onSnapshot(s=>{versi=s.docs.map(x=>x.data()).sort((a,b)=>b.ms-a.ms);if(ui.tab==='susun'&&!run&&!$('nv')?.value)gambar()},()=>{});
})();
}
