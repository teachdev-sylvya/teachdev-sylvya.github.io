/* Penyusun Jadwal Otomatis: dimuat store.js setelah kunci dibuka */
{
const $=i=>document.getElementById(i),h=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'),J=x=>JSON.parse(JSON.stringify(x));
const HR=['Senin','Selasa','Rabu','Kamis','Jumat'],TG=[7,8,9];
const WR=['#ffd9a8','#bfe3ff','#ffc4d6','#c7efc9','#e0ccff','#fff0a6','#b9f0ea','#ffcabf','#d3dcff','#f6c9f3','#dff0b0','#e6dccf','#c9e6e0','#f2d5dd'];
const POLA={6:['3+3','2+2+2'],5:['3+2'],4:['2+2','3+1'],3:['3','2+1'],2:['2','1+1'],1:['1'],7:['3+2+2'],8:['3+3+2','2+2+2+2'],9:['3+3+3']};
const kosong=()=>'0'.repeat(45);
function awal(){
 const L=[['PAI','Pendidikan Agama Islam',3,3,3],['PP','Pendidikan Pancasila',3,3,3],['BIN','Bahasa Indonesia',6,6,6],['MTK','Matematika',5,5,5],['IPA','Ilmu Pengetahuan Alam',5,5,5],['IPS','Ilmu Pengetahuan Sosial',4,4,4],['BIG','Bahasa Inggris',4,4,4],['PJOK','PJOK',3,3,3],['TIK','Informatika',3,3,3],['SB','Seni Budaya',3,3,3],['KKA','Koding & Kecerdasan Artifisial',2,0,0],['BK','Bimbingan Konseling',0,2,2]];
 return{v:1,sekolah:'SMP Negeri 5 Tangerang',periode:'Semester Genap 2026/2027',hari:[9,9,9,9,5],nk:[10,10,10],mapel:L.map((x,i)=>({id:x[0],kode:x[0],nama:x[1],jp:x.slice(2),warna:WR[i],off:x[0]==='PJOK'?'000000111'.repeat(4)+'000000000':kosong()})),guru:[],tugas:{},pola:{},maks:8,sebar:true,jadwal:{}}}
const [KU,KV]=window.JDW_KOL||['app','versi'];
let S=awal(),ready=false,db=null,dl=null,U=[],R=[],versi=[];
let ui={tab:'jadwal',v:'induk',d:0,k:'7A',g:'',sel:null,q:'',dtk:60};
let run=null,hasil=null;

/* ---- data turunan ---- */
const kelas=()=>TG.flatMap((t,i)=>Array.from({length:S.nk[i]},(_,n)=>t+String.fromCharCode(65+n)));
const M=id=>S.mapel.find(m=>m.id===id),G=id=>S.guru.find(g=>g.id===id);
const gt=(k,m)=>{const g=S.tugas[k]?.[m];return g&&G(g)?g:null};
const jpm=(m,k)=>+m.jp[k[0]-7]||0;
const pola=n=>(S.pola[n]||POLA[n]?.[0]||'3+'.repeat(n/3|0)+(n%3||'')).split('+').map(Number).filter(Boolean);
const butuh=k=>S.mapel.flatMap(m=>jpm(m,k)?pola(jpm(m,k)).map(len=>({m:m.id,len})):[]);
const total=()=>S.hari.reduce((a,b)=>a+b,0);
const baca=k=>{const a=(S.jadwal[k]||'').split('|');return S.hari.map((_,d)=>(a[d]||'').split(' ').filter(Boolean).map(x=>{const lock=x.endsWith('!'),[m,l]=x.replace('!','').split(':');return{m,len:+l,lock}}))};
const tulis=w=>w.map(d=>d.map(x=>x.m+':'+x.len+(x.lock?'!':'')).join(' ')).join('|');
const posisi=w=>w.flatMap((l,d)=>{let j=0;return l.map((x,i)=>{const r={...x,d,i,j};j+=x.len;return r})});
const bebanG=()=>{const b={};for(const k of kelas())for(const m of S.mapel){const g=gt(k,m.id),n=jpm(m,k);if(g&&n)b[g]=(b[g]||0)+n}return b};
const ringkas=a=>{const o=[];for(const t of TG){const x=a.filter(k=>+k[0]===t).map(k=>k.charCodeAt(1));for(let i=0;i<x.length;i++){let j=i;while(x[j+1]===x[j]+1)j++;const c=n=>String.fromCharCode(n);o.push(t+c(x[i])+(j>i?(j>i+1?'–':', '+t)+c(x[j]):''));i=j}}return o.join(', ')};
const tugasG=g=>S.mapel.map(m=>{const a=kelas().filter(k=>jpm(m,k)&&gt(k,m.id)===g);return a.length?m.kode+' '+ringkas(a):''}).filter(Boolean).join(' · ');
const ada=()=>kelas().some(k=>S.jadwal[k]);
function okupasi(){const o={};for(const k of kelas())for(const x of posisi(baca(k))){const g=gt(k,x.m);if(g)for(let j=x.j;j<x.j+x.len;j++)(o[g+x.d+'.'+j]=o[g+x.d+'.'+j]||[]).push(k)}return o}
function salahSesi(k,x,o,w){ // daftar masalah satu sesi
 const r=[],m=M(x.m),g=gt(k,x.m),gg=g&&G(g);if(!m)return r;let c=new Set,a=0,b=0;
 for(let j=x.j;j<x.j+x.len;j++){if(g)for(const z of o[g+x.d+'.'+j]||[])if(z!==k)c.add(z);if(m.off[x.d*9+j]==='1')a=1;if(gg&&gg.off[x.d*9+j]==='1')b=1}
 if(c.size)r.push(gg.nama+' bentrok dengan '+[...c].join(', '));if(a)r.push(m.kode+' tidak boleh di jam ini');if(b)r.push(gg.nama+' tidak bisa di jam ini');
 if(w[x.d].filter(y=>y.m===x.m).length>1)r.push(m.kode+' dua kali sehari');return r}
function periksa(){
 const o=okupasi(),r=[];
 for(const k of kelas()){const w=baca(k),n={};if(!S.jadwal[k]){r.push({k,t:'Kelas '+k+' belum ada jadwalnya'});continue}
  for(const x of posisi(w))for(const t of salahSesi(k,x,o,w))r.push({k,t:`${k} ${HR[x.d]} jam ${x.j+1}: ${t}`});
  const a=butuh(k).map(x=>x.m+x.len).sort().join(),b=w.flat().filter(x=>x.m!=='-').map(x=>x.m+x.len).sort().join();
  if(a!==b||w.some((l,d)=>l.reduce((s,x)=>s+x.len,0)!==S.hari[d]))r.push({k,t:`Kelas ${k}: JP mapel sudah berubah, perlu disusun ulang`})}
 return r}
function siap(){ // sebelum menyusun
 const no=[],hati=[],n=total();
 TG.forEach((t,i)=>{if(!S.nk[i])return;const s=S.mapel.reduce((a,m)=>a+(+m.jp[i]||0),0);if(s>n)no.push(`Kelas ${t}: total ${s} JP, melebihi ${n} JP per minggu`);else if(s<n)hati.push(`Kelas ${t}: total ${s} JP, ${n-s} jam akan kosong`)});
 const b=bebanG();for(const g of S.guru){let f=0;S.hari.forEach((n,d)=>{for(let j=0;j<n;j++)f+=g.off[d*9+j]!=='1'});if((b[g.id]||0)>f)no.push(`${g.nama}: ${b[g.id]} JP, tetapi jam yang tersedia hanya ${f}`)}
 for(const m of S.mapel){const a=kelas().filter(k=>jpm(m,k)&&!gt(k,m.id));if(a.length)hati.push(`${m.kode} belum ada gurunya: ${ringkas(a)}`)}
 return{no,hati}}

/* ---- simpan, urungkan ---- */
let tm,dirty=false,sibuk=false;
const stat=t=>{$('sub').textContent=S.sekolah+' · '+S.periode+(t?' · '+t:'')};
function simpan(){dirty=true;stat('menyimpan…');clearTimeout(tm);tm=setTimeout(kirim,500);if(!db)try{localStorage.setItem('jadwal30',JSON.stringify(S))}catch{}}
async function kirim(){if(sibuk)return;if(!db){stat('hanya tersimpan di perangkat ini');return}sibuk=true;dirty=false;try{await db.doc(KU+'/utama').set(J(S));stat(dirty?'menyimpan…':'tersimpan')}catch(e){dirty=true;stat('BELUM tersimpan');toast('Belum tersimpan ke server. Periksa internet, lalu ubah sesuatu untuk mencoba lagi.')}sibuk=false;if(dirty&&db){clearTimeout(tm);tm=setTimeout(kirim,4000)}}
function ubah(f){if(!ready)return toast('Tunggu sebentar, data masih dimuat.');const a=JSON.stringify(S);f();if(JSON.stringify(S)===a)return;U.push(a);if(U.length>60)U.shift();R=[];simpan();gambar()}
function balik(a,b){if(!a.length)return;b.push(JSON.stringify(S));S=JSON.parse(a.pop());ui.sel=null;simpan();gambar();if($('dlg').open)$('dlg').close()}
let tt;function toast(t){const e=$('toast');e.textContent=t;e.hidden=false;clearTimeout(tt);tt=setTimeout(()=>e.hidden=true,4200)}

/* ---- tampilan ---- */
const TAB={jadwal:'Jadwal',susun:'Susun',mapel:'Mapel',guru:'Guru',unduh:'Unduh'};
function gambar(){
 $('nav').innerHTML=Object.entries(TAB).map(([k,v])=>`<button data-a="tab" data-v="${k}" class="${ui.tab===k?'on':''}">${v}</button>`).join('');
 document.body.classList.toggle('depan',ui.tab==='jadwal');$('bu').disabled=!U.length;$('br').disabled=!R.length;if(ui.tab!=='jadwal'||ui.v!=='kelas')ui.sel=null;
 const sx=document.querySelector('.scroll')?.scrollLeft||0;
 $('app').innerHTML={jadwal:vJadwal,susun:vSusun,mapel:vMapel,guru:vGuru,unduh:vUnduh}[ui.tab]();
 const q=document.querySelector('.scroll');if(q)q.scrollLeft=sx;gBar()}
const opt=(a,v)=>a.map(([x,t])=>`<option value="${h(x)}" ${String(x)===String(v)?'selected':''}>${h(t)}</option>`).join('');
const sesi=(k,x,o,w,isi,cls='',aksi='pilih')=>{const m=M(x.m);if(!m)return`<div class="s e ${cls}" ${cls?`role="button" data-a="${aksi}" data-k="${k}" data-d="${x.d}" data-i="${x.i}"`:''}></div>`;const s=salahSesi(k,x,o,w);
 return`<button class="s ${s.length?'bad':''} ${x.lock?'lk':''} ${cls}" style="background:${m.warna}" data-a="${aksi}" data-k="${k}" data-d="${x.d}" data-i="${x.i}" title="${h(m.nama+' · '+(G(gt(k,x.m))?.nama||'belum ada guru')+(s.length?' · '+s.join('; '):''))}">${isi}</button>`};
function vJadwal(){
 const seg=`<div class="seg">${[['induk','Induk'],['kelas','Kelas'],['guru','Guru']].map(([a,t])=>`<button data-a="v" data-v="${a}" class="${ui.v===a?'on':''}">${t}</button>`).join('')}</div>`;
 if(ready&&!S.guru.length)return`<div class="card a"><h2>Data masih kosong</h2><p>Punya file cadangan? Muat di sini, semua guru, tugas, dan jadwal langsung terisi.</p>${tombolMuat()}<p style="margin-top:14px">Atau isi sendiri mulai dari menu Guru.</p></div>`;
 if(!ada())return seg+`<div class="stat no" style="background:var(--lil2)">Jadwal belum disusun.</div><button class="p" data-a="tab" data-v="susun">Buka menu Susun</button>`;
 const r=periksa(),st=r.length?`<div class="stat no">${r.length} hal perlu diperbaiki<ul>${r.slice(0,6).map(x=>`<li>${h(x.t)}</li>`).join('')}</ul>${r.length>6?`<p class="mut">dan ${r.length-6} lainnya</p>`:''}</div>`:`<div class="stat ok">Tidak ada bentrok. ${kelas().length} kelas, ${(kelas().length*total()).toLocaleString('id-ID')} jam sudah terisi sesuai aturan.</div>`;
 return`<div class="tb">${seg}${ui.v==='induk'?`<select id="fd" data-c="d" aria-label="Hari">${opt([...HR.map((x,i)=>[i,x]),[9,'Semua hari']],ui.d)}</select>`:ui.v==='kelas'?`<select id="fk" data-c="k" aria-label="Kelas">${opt(kelas().map(k=>[k,'Kelas '+k]),ui.k)}</select>`:`<select id="fg" data-c="g" aria-label="Guru">${opt(S.guru.map(g=>[g.id,g.kode+'. '+g.nama]),ui.g)}</select>`}</div>`+({induk:tInduk,kelas:tKelas,guru:tGuru}[ui.v]())+st}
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

function vSusun(){const{no,hati}=siap(),lk=kelas().reduce((a,k)=>a+baca(k).flat().filter(x=>x.lock).length,0);
 return`<div class="g2"><section class="card a"><h2>Susun otomatis</h2><p>${kelas().length} kelas, ${S.guru.length} guru, ${total()} JP per kelas setiap minggu.${lk?` ${lk} pertemuan yang dikunci tetap di tempatnya.`:''}</p>
 ${no.length?`<div class="stat no">Perbaiki dulu<ul>${no.map(x=>`<li>${h(x)}</li>`).join('')}</ul></div>`:''}${hati.length?`<div class="stat" style="background:var(--peach)">Perhatian<ul>${hati.map(x=>`<li>${h(x)}</li>`).join('')}</ul></div>`:''}
 ${run?`<div class="prog"><i id="pi"></i></div><p id="pt">Menyusun…</p><button class="x" data-a="stop">Hentikan</button>`:`<button class="p go" data-a="susun" ${no.length?'disabled':''}>${ada()?'Susun ulang jadwal':'Susun jadwal'}</button>`}
 ${hasil&&!run?`<div class="stat ${hasil.ok?'ok':'no'}">${h(hasil.t)}</div>`:''}
 <label class="f">Batas waktu mencari<select id="fdt" data-c="dtk">${opt([[30,'30 detik'],[60,'1 menit'],[180,'3 menit']],ui.dtk)}</select></label>
 <label class="f">JP guru per hari, diusahakan paling banyak<select id="fmx" data-c="maks">${opt([5,6,7,8,9].map(x=>[x,x+' JP']),S.maks)}</select></label>
 <label class="ck"><input type="checkbox" id="fsb" data-c="sebar" ${S.sebar?'checked':''}>Usahakan guru mengajar setiap hari</label></section>
 <div style="display:grid;gap:16px;align-content:start"><section class="card b"><h3>Pembagian pertemuan</h3>${[6,5,4,3,2].map(n=>`<div class="li"><b>${n} JP per minggu</b><select id="po${n}" data-c="pola" data-n="${n}" ${POLA[n].length<2?'disabled':''}>${opt(POLA[n].map(x=>[x,x+' JP']),pola(n).join('+'))}</select></div>`).join('')}<p class="mut">Pertemuan mapel yang sama selalu di hari berbeda.</p></section>
 <section class="card c"><h3>Versi tersimpan</h3><div class="row" style="margin-top:10px"><input id="nv" placeholder="Nama versi" style="flex:1" aria-label="Nama versi"><button data-a="vs" ${ada()?'':'disabled'}>Simpan</button></div>
 ${versi.map(v=>`<div class="li"><div><b>${h(v.nama)}</b><div class="mut">${h(v.waktu)}</div></div><div class="row" style="flex:none"><button data-a="vp" data-v="${h(v.id)}">Pakai</button><button class="x" data-a="vh" data-v="${h(v.id)}">Hapus</button></div></div>`).join('')||'<p class="mut">Simpan versi sebelum menyusun ulang supaya bisa dibandingkan.</p>'}</section>
 <section class="card"><h3>Jam dan kelas</h3><div class="row" style="flex-wrap:nowrap">${HR.map((x,d)=>`<label class="f" style="flex:1">${x.slice(0,3)}<input type="number" min="0" max="9" id="hr${d}" data-c="hari" data-n="${d}" value="${S.hari[d]}" style="padding:6px"></label>`).join('')}</div><div class="row" style="flex-wrap:nowrap">${TG.map((t,i)=>`<label class="f" style="flex:1">Kelas ${t}<input type="number" min="0" max="15" id="nk${i}" data-c="nk" data-n="${i}" value="${S.nk[i]}"></label>`).join('')}</div>
 <label class="f">Nama sekolah<input id="fsk" data-c="sekolah" value="${h(S.sekolah)}"></label><label class="f">Periode<input id="fpr" data-c="periode" value="${h(S.periode)}"></label></section></div></div>`}
function vMapel(){const n=total();return`<h2>Mapel dan JP</h2><p class="mut">Angka adalah JP per minggu untuk kelas 7, 8, dan 9.</p><div class="mp mph mut"><b>Kode</b><b>Nama</b><b>Kelas 7</b><b>Kelas 8</b><b>Kelas 9</b><b>Larangan jam</b><span></span></div>
 ${S.mapel.map(m=>{const c=[...m.off].filter((x,i)=>x==='1'&&i%9<S.hari[i/9|0]).length;return`<div class="mp"><input class="kd" id="mk${h(m.id)}" data-c="mk" data-id="${h(m.id)}" value="${h(m.kode)}" style="background:${m.warna};font-weight:800" aria-label="Kode"><input class="nm" id="mn${h(m.id)}" data-c="mn" data-id="${h(m.id)}" value="${h(m.nama)}" aria-label="Nama mapel">${[0,1,2].map(i=>`<input class="j j${i+1}" type="number" min="0" max="9" id="mj${i}${h(m.id)}" data-c="mj" data-n="${i}" data-id="${h(m.id)}" value="${+m.jp[i]||0}" aria-label="JP kelas ${i+7}">`).join('')}<button class="r" data-a="mo" data-id="${h(m.id)}">${c?c+' jam':'Atur jam'}</button><button class="x" data-a="mh" data-id="${h(m.id)}" aria-label="Hapus ${h(m.kode)}">✕</button></div>`}).join('')}
 <div class="stat ${TG.every((_,i)=>S.mapel.reduce((a,m)=>a+(+m.jp[i]||0),0)===n)?'ok':'no'}">Total JP: ${TG.map((t,i)=>`kelas ${t} = ${S.mapel.reduce((a,m)=>a+(+m.jp[i]||0),0)}`).join(', ')}. Jam yang tersedia: ${n}.</div><button data-a="mt">Tambah mapel</button>`}
function vGuru(){return`<div class="tb"><h2 style="flex:1 1 100%">Guru dan pembagian tugas</h2><input id="fq" data-q placeholder="Cari nama atau mapel" value="${h(ui.q)}" style="flex:1" aria-label="Cari guru"><button data-a="gb">Tambah guru</button></div><div class="gl" id="gl">${lGuru()}</div>`}
function lGuru(){const b=bebanG(),q=ui.q.toLowerCase();return S.guru.map(g=>({g,t:tugasG(g.id)})).filter(({g,t})=>(g.kode+' '+g.nama+' '+t).toLowerCase().includes(q)).map(({g,t})=>{const c=[...g.off].filter((x,i)=>x==='1'&&i%9<S.hari[i/9|0]).length;return`<button class="gb" data-a="gu" data-id="${h(g.id)}"><b>${h(g.kode)}</b><span>${h(g.nama)}<br><span class="mut">${h(t||'belum ada tugas')}${c?` · ${c} jam dilarang`:''}</span></span><b>${b[g.id]||0} JP</b></button>`}).join('')||'<p>Tidak ada yang cocok.</p>'}
function vUnduh(){return`<h2>Unduh jadwal</h2><p class="mut">Semua ukuran F4. Untuk mencetak, buka file PDF-nya lalu pilih Cetak.</p>${dl?'':'<div class="stat no">Unduhan belum tersedia di tampilan ini. Buka aplikasinya di browser sambil masuk ke akun Claude.</div>'}<div class="gl" style="gap:14px;margin-top:14px">${[['xlsx','Excel lengkap','Jadwal induk, jadwal per kelas, jadwal per guru, dan daftar kode guru.','a'],['induk','PDF jadwal induk','Semua kelas dalam satu halaman mendatar, ditambah daftar kode guru.','b'],['kelas','PDF per kelas','Satu halaman untuk setiap kelas, lengkap dengan nama guru.','c'],['guru','PDF per guru','Dua guru per halaman, siap digunting dan dibagikan.','a']].map(x=>`<section class="card ${x[3]}"><h3>${x[1]}</h3><p>${x[2]}</p><button class="p" data-a="un" data-v="${x[0]}" ${ada()&&dl?'':'disabled'}>Unduh</button></section>`).join('')}</div>
 <h2 style="margin-top:28px">Cadangan data</h2><p class="mut">Satu file berisi guru, tugas, larangan jam, jadwal, dan versi. Bisa dipakai untuk memindahkan data ke tempat lain.</p><div class="row" style="margin-top:10px"><button data-a="cad" ${dl?'':'disabled'}>Unduh cadangan</button>${tombolMuat()}</div>`}
const tombolMuat=()=>`<label class="muat">Muat cadangan<input type="file" id="fcad" accept=".json,application/json"></label>`;

/* ---- dialog ---- */
let dg=null;
const grid=off=>`<div><table class="gr"><tr><th style="width:26px"></th>${HR.map((x,d)=>`<th><button data-a="od" data-n="${d}">${x}</button></th>`).join('')}</tr>${Array.from({length:Math.max(...S.hari)},(_,j)=>`<tr><th>${j+1}</th>${S.hari.map((n,d)=>j<n?`<td><button data-a="oj" data-n="${d*9+j}" class="${off[d*9+j]==='1'?'o':''}" aria-label="${HR[d]} jam ${j+1}">${off[d*9+j]==='1'?'✕':'✓'}</button></td>`:'<td></td>').join('')}</tr>`).join('')}</table><p class="mut">Ketuk jam untuk melarang (✕) atau membolehkan (✓). Ketuk nama hari untuk sehari penuh.</p></div>`;
function gDlg(){const e=$('dlg'),y=e.scrollTop;if(!dg)return;let t;
 if(dg.t==='m'){const m=M(dg.id);if(!m)return e.close();t=`<h2>Larangan jam ${h(m.kode)}</h2>${grid(m.off)}`}
 else if(dg.t==='g'){const g=G(dg.id);if(!g)return e.close();if(!M(dg.m))dg.m=S.mapel.find(m=>kelas().some(k=>gt(k,m.id)===g.id))?.id||S.mapel[0].id;const m=M(dg.m);
  t=`<h2>${h(g.nama)}</h2><p><b>${bebanG()[g.id]||0} JP</b> ${h(tugasG(g.id))}</p><div class="row" style="flex-wrap:nowrap"><label class="f" style="flex:0 0 76px">Kode<input id="gk" data-c="gk" value="${h(g.kode)}"></label><label class="f" style="flex:1">Nama<input id="gn" data-c="gn" value="${h(g.nama)}"></label></div>
  <h3 style="margin-top:18px">Kelas yang diajar</h3><label class="f">Mapel<select id="gm" data-c="gm">${opt(S.mapel.map(m=>[m.id,m.kode+' '+m.nama]),dg.m)}</select></label><div class="kc">${kelas().filter(k=>jpm(m,k)).map(k=>{const x=gt(k,m.id);return`<button data-a="gt" data-k="${k}" class="${x===g.id?'on':x?'tk':''}">${k}<small>${x===g.id?'✓':x?'guru '+h(G(x).kode):'kosong'}</small></button>`}).join('')}</div><p class="mut">Mengetuk kelas milik guru lain akan memindahkannya ke guru ini.</p>
  <h3 style="margin:18px 0 8px">Jam yang bisa diajar</h3>${grid(g.off)}<button class="x" data-a="gh">Hapus guru</button>`}
 e.innerHTML=t+`<div class="row" style="justify-content:flex-end;margin-top:14px"><button class="p" data-a="tutup">Selesai</button></div>`;if(!e.open)e.showModal();e.scrollTop=y}
const obj=()=>dg.t==='m'?M(dg.id):G(dg.id);

/* ---- menyusun ---- */
async function susun(){
 const K=kelas(),mi=Object.fromEntries(S.mapel.map((m,i)=>[m.id,i])),gi=Object.fromEntries(S.guru.map((g,i)=>[g.id,i])),st=[];let n=0;S.hari.forEach(x=>{st.push(n);n+=x});
 const off=s=>S.hari.flatMap((x,d)=>Array.from({length:x},(_,j)=>+s[d*9+j]));
 const cls=K.map(k=>{const L=posisi(baca(k)).filter(x=>x.lock&&x.j+x.len<=S.hari[x.d]);return butuh(k).map(x=>{const i=L.findIndex(y=>y.m===x.m&&y.len===x.len),y=i>=0?L.splice(i,1)[0]:null,g=gt(k,x.m);return{m:mi[x.m],g:g?gi[g]:-1,len:x.len,at:y?st[y.d]+y.j:-1}})});
 const id=S.mapel.map(m=>m.id),dtk=+ui.dtk,n2=Math.max(1,Math.min(3,(navigator.hardwareConcurrency||2)-1)),W=[],sisa=[];let hsl=[];
 try{const r=await fetch('solver.js');if(!r.ok)throw 0;const u=URL.createObjectURL(new Blob([await r.text()],{type:'text/javascript'}));for(let i=0;i<n2;i++)W.push(new Worker(u))}catch{W.forEach(w=>w.terminate());return toast('Mesin penyusun tidak bisa dimuat. Periksa internet lalu muat ulang halaman.')}
 run={terminate:()=>W.forEach(w=>w.terminate())};hasil=null;gambar();const beres=()=>{run?.terminate();run=null};
 W.forEach((w,wi)=>{w.onerror=()=>{beres();hasil={t:'Penyusunan gagal. Muat ulang halaman lalu coba lagi.'};gambar()};
 w.onmessage=({data:x})=>{
  if(x.p){sisa[wi]=x.p.sisa;x.p.sisa=Math.min(...sisa.filter(z=>z>=0));if($('pi')){$('pi').style.width=Math.min(100,x.p.ms/dtk/10)+'%';$('pt').textContent=(x.p.sisa?`Masih ada ${x.p.sisa} bentrok`:'Bentrok sudah habis, sedang merapikan')+` (${x.p.ms/1000|0} detik)`}return}
  let r=x.hasil;if(r&&r.sisa){hsl.push(r);if(hsl.length<W.length)return;r=hsl.sort((a,b)=>a.sisa-b.sisa)[0]}beres();if(!r){hasil={t:'Penyusunan gagal: '+x.galat};return gambar()}
  if(r.fail){hasil={t:`Pertemuan kelas ${ringkas(r.fail.map(i=>K[i]))} tidak bisa pas dengan jumlah jam per hari. Ubah JP, pembagian pertemuan, atau buka sebagian kunci.`};return gambar()}
  const kunci={};K.forEach(k=>kunci[k]=posisi(baca(k)).filter(x=>x.lock));
  hasil={ok:!r.sisa,t:r.sisa?`Tersusun, tetapi masih ada ${r.sisa} jam yang melanggar. Longgarkan larangan jam atau tambah batas waktu, lalu susun ulang.`:`Selesai dalam ${Math.round(r.ms/1000)} detik tanpa bentrok. Lihat di menu Jadwal.`};
  ubah(()=>{const J2={};K.forEach((k,c)=>{const w=S.hari.map(()=>[]);r.sesi.map((s,i)=>({...s,at:r.at[i]})).filter(s=>s.c===c).sort((a,b)=>a.at-b.at).forEach(s=>{let d=4;while(st[d]>s.at||!S.hari[d])d--;const m=s.m<0?'-':id[s.m];w[d].push({m,len:s.len,lock:kunci[k].some(y=>y.m===m&&y.d===d&&st[d]+y.j===s.at)})});J2[k]=tulis(w)});S.jadwal=J2});gambar()};
 w.postMessage({days:S.hari,cls,nG:S.guru.length,nM:S.mapel.length,gOff:S.guru.map(g=>off(g.off)),mOff:S.mapel.map(m=>off(m.off)),maxDay:S.maks,spread:S.sebar,secs:dtk})})}

/* ---- unduh ---- */
const muat=u=>new Promise((y,n)=>{if(document.querySelector(`script[src="${u}"]`))return y();const s=document.createElement('script');s.src=u;s.onload=y;s.onerror=()=>{s.remove();n(Error('pustaka tidak termuat'))};document.head.append(s)});
const CD='https://cdnjs.cloudflare.com/ajax/libs/',hx=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16));
const jdwG=g=>kelas().flatMap(k=>posisi(baca(k)).filter(x=>gt(k,x.m)===g).map(x=>({...x,k})));
async function unduh(v){
 toast('Menyiapkan file…');const K=kelas(),mx=Math.max(...S.hari),jdl=S.sekolah+' - '+S.periode;let data,nama;
 if(v==='xlsx'){await muat(CD+'exceljs/4.4.0/exceljs.min.js');const b=new ExcelJS.Workbook(),tipis={style:'thin',color:{argb:'FF9A8FB5'}},bd={top:tipis,left:tipis,bottom:tipis,right:tipis};
  const sel=(s,r,c,t,w,o={})=>{const x=s.getCell(r,c);x.value=t;x.border=bd;x.alignment={horizontal:o.kiri?'left':'center',vertical:'middle',wrapText:!o.kiri,shrinkToFit:!!o.kiri};x.font={name:'Calibri',size:o.sz||11,bold:!!o.b};if(w)x.fill={type:'pattern',pattern:'solid',fgColor:{argb:'FF'+w.slice(1).toUpperCase()}};return x};
  const lbr=(n,p={})=>b.addWorksheet(n,{pageSetup:{paperSize:14,orientation:'landscape',fitToPage:true,fitToWidth:1,fitToHeight:0,margins:{left:.4,right:.4,top:.4,bottom:.4,header:.2,footer:.2},...p.ps},views:p.views});
  let s=lbr('Induk',{views:[{state:'frozen',xSplit:2,ySplit:2}],ps:{fitToHeight:1,printTitlesRow:'1:2'}});s.getCell(1,1).value='JADWAL PELAJARAN '+jdl.toUpperCase();s.getCell(1,1).font={bold:true,size:14};['Hari','Jam',...K].forEach((t,c)=>sel(s,2,c+1,t,'#c4f7df',{b:1}));s.getRow(2).height=22;let r=3;const br=[];S.hari.forEach((n,d)=>{br[d]=r;for(let j=0;j<n;j++){sel(s,r+j,1,HR[d],'#ebfaf3',{b:1});sel(s,r+j,2,j+1);s.getRow(r+j).height=20}if(n>1)s.mergeCells(r,1,r+n-1,1);r+=n});
  K.forEach((k,c)=>posisi(baca(k)).forEach(x=>{const m=M(x.m),t=br[x.d]+x.j;for(let i=0;i<x.len;i++)sel(s,t+i,c+3,m?m.kode+'\n'+(G(gt(k,x.m))?.kode||'?'):'',m?.warna,{sz:10});if(x.len>1)s.mergeCells(t,c+3,t+x.len-1,c+3)}));s.columns.forEach((q,i)=>q.width=i<2?9:7.5);
  const blok=(s,r,t,L)=>{s.getCell(r,1).value=t;s.getCell(r,1).font={bold:true,size:12};['Jam',...HR].forEach((x,c)=>sel(s,r+1,c+1,x,'#c4f7df',{b:1}));for(let j=0;j<mx;j++){s.getRow(r+2+j).height=24;for(let c=0;c<6;c++)sel(s,r+2+j,c+1,c?'':j+1)}L.forEach(x=>{for(let i=0;i<x.len;i++)sel(s,r+2+x.j+i,x.d+2,x.t,x.w,{sz:10});if(x.len>1)try{s.mergeCells(r+2+x.j,x.d+2,r+1+x.j+x.len,x.d+2)}catch{}});return r+mx+3};
  for(const[n,L]of[['Per Kelas',K.map(k=>['KELAS '+k,posisi(baca(k)).filter(x=>M(x.m)).map(x=>({...x,w:M(x.m).warna,t:M(x.m).nama+'\n'+(G(gt(k,x.m))?.nama||'')}))])],['Per Guru',S.guru.filter(g=>jdwG(g.id).length).map(g=>[g.kode+'. '+g.nama,jdwG(g.id).map(x=>({...x,w:M(x.m).warna,t:x.k+'\n'+M(x.m).kode}))])]]){const s=lbr(n,{ps:{orientation:'portrait'}});let r=1;L.forEach(([t,l],i)=>{r=blok(s,r,t,l);if(i%2)s.getRow(r-1).addPageBreak()});s.columns.forEach((q,i)=>q.width=i?25:6)}
  s=lbr('Daftar Guru',{ps:{orientation:'portrait',printTitlesRow:'1:1'}});['Kode','Nama guru','Mapel dan kelas','JP'].forEach((t,c)=>sel(s,1,c+1,t,'#c4f7df',{b:1}));const bb=bebanG();S.guru.forEach((g,i)=>[+g.kode||g.kode,g.nama,tugasG(g.id),bb[g.id]||0].forEach((t,c)=>sel(s,i+2,c+1,t,'',{kiri:c===1||c===2})));[8,38,50,8].forEach((w,i)=>s.getColumn(i+1).width=w);s.eachRow(q=>q.height=21);
  data=new Blob([await b.xlsx.writeBuffer()]);nama='Jadwal Lengkap.xlsx'}
 else{await muat(CD+'jspdf/2.5.1/jspdf.umd.min.js');await muat(CD+'jspdf-autotable/3.8.2/jspdf.plugin.autotable.min.js');
  const p=new jspdf.jsPDF({orientation:v==='induk'?'l':'p',unit:'mm',format:[215,330]}),gaya={theme:'grid',styles:{halign:'center',valign:'middle',lineColor:[150,140,175],lineWidth:.15,textColor:[30,22,48]},headStyles:{fillColor:hx('#c4f7df'),textColor:[30,22,48],fontStyle:'bold'}};
  const tb=(L,y,tg,sz,mh)=>{const body=Array.from({length:mx},(_,j)=>{const r=[{content:String(j+1),styles:{fontStyle:'bold'}}];S.hari.forEach((n,d)=>{const x=L.find(x=>x.d===d&&x.j===j);if(x)r.push({content:x.t,rowSpan:x.len,styles:{fillColor:hx(x.w)}});else if(!L.some(x=>x.d===d&&x.j<j&&x.j+x.len>j))r.push('')});return r});p.autoTable({...gaya,startY:y,margin:{left:15,right:15,bottom:5},head:[['Jam',...HR]],body,styles:{...gaya.styles,fontSize:sz,minCellHeight:tg,cellPadding:1},headStyles:{...gaya.headStyles,minCellHeight:mh||9},columnStyles:{0:{cellWidth:13},1:{cellWidth:34.4},2:{cellWidth:34.4},3:{cellWidth:34.4},4:{cellWidth:34.4},5:{cellWidth:34.4}},pageBreak:'avoid',rowPageBreak:'avoid'})};
  if(v==='induk'){p.setFontSize(12).setFont(undefined,'bold').text('JADWAL PELAJARAN '+jdl.toUpperCase(),165,9,{align:'center'});const body=[];S.hari.forEach((n,d)=>{for(let j=0;j<n;j++){const r=[];if(!j)r.push({content:HR[d],rowSpan:n,styles:{fontStyle:'bold',fontSize:7}});r.push(String(j+1));for(const k of K){const x=posisi(baca(k)).find(x=>x.d===d&&x.j===j);if(x){const m=M(x.m);r.push(m?{content:m.kode+'\n'+(G(gt(k,x.m))?.kode||'?'),rowSpan:x.len,styles:{fillColor:hx(m.warna)}}:'')}}body.push(r)}});
   p.autoTable({...gaya,startY:12,margin:{left:6,right:6,bottom:4},head:[['Hari','Jam',...K]],body,styles:{...gaya.styles,fontSize:6.5,cellPadding:.2,minCellHeight:4.5},headStyles:{...gaya.headStyles,minCellHeight:7},columnStyles:{0:{cellWidth:13},1:{cellWidth:7}}});
   p.addPage([215,330],'p');p.setFontSize(12).text('DAFTAR KODE GURU',107,14,{align:'center'});const bb=bebanG();p.autoTable({...gaya,startY:18,margin:{left:15,right:15,top:14,bottom:12},head:[['Kode','Nama guru','Mapel dan kelas','JP']],body:S.guru.map(g=>[g.kode,g.nama,tugasG(g.id),bb[g.id]||0]),styles:{...gaya.styles,fontSize:10,minCellHeight:7,cellPadding:.8},headStyles:{...gaya.headStyles,minCellHeight:8},columnStyles:{0:{cellWidth:14},1:{halign:'left',cellWidth:72},2:{halign:'left'},3:{cellWidth:14}}});nama='Jadwal Induk.pdf'}
  else if(v==='kelas'){K.forEach((k,i)=>{if(i)p.addPage([215,330],'p');p.setFont(undefined,'bold').setFontSize(14).text('JADWAL PELAJARAN KELAS '+k,107.5,20,{align:'center'}).setFontSize(12).setFont(undefined,'normal').text(jdl,107.5,27,{align:'center'});tb(posisi(baca(k)).filter(x=>M(x.m)).map(x=>({...x,w:M(x.m).warna,t:M(x.m).nama+'\n'+(G(gt(k,x.m))?.nama||'')})),34,26,11,12)});nama='Jadwal per Kelas.pdf'}
  else{S.guru.filter(g=>jdwG(g.id).length).forEach((g,i)=>{const y=i%2?165:0;if(i&&!y)p.addPage([215,330],'p');if(y){p.setLineDashPattern([2,2],0).line(8,165,207,165).setLineDashPattern([],0)}p.setFont(undefined,'bold').setFontSize(13).text(g.kode+'. '+g.nama,107.5,y+14,{align:'center'}).setFontSize(11).setFont(undefined,'normal').text(jdl+' - '+(bebanG()[g.id]||0)+' JP',107.5,y+20,{align:'center'});tb(jdwG(g.id).map(x=>({...x,w:M(x.m).warna,t:x.k+'\n'+M(x.m).kode})),y+24,11.5,12)});nama='Jadwal per Guru.pdf'}
  data=p.output('blob')}
 window._uji=data;await dl.save({filename:nama,data});toast(nama+' sudah disimpan.')}


/* ---- ketukan ---- */
const A={
 tab:e=>{ui.tab=e.v;gambar();scrollTo(0,0)},v:e=>{ui.v=e.v;ui.sel=null;gambar()},undo:()=>balik(U,R),redo:()=>balik(R,U),
 buka:e=>{ui.v='kelas';ui.k=e.k;ui.sel={d:+e.d,i:+e.i};gambar();scrollTo(0,0)},pilih:e=>{ui.sel={d:+e.d,i:+e.i};gambar()},batal:()=>{ui.sel=null;gambar()},
 tukar:e=>{const t={d:+e.d,i:+e.i},s=ui.sel;if(s.d===t.d&&s.i===t.i)return A.batal();const r=coba(ui.k,s,t);if(!r){if(M(baca(ui.k)[t.d][t.i]?.m)){ui.sel=t;gambar()}return toast('Panjang jamnya tidak cocok atau terkunci. Pilihan pindah ke kotak ini.')}ui.sel=null;ubah(()=>S.jadwal[ui.k]=tulis(r.n));toast(r.salah?'Ditukar, tetapi jadi bentrok. Ketuk ↶ untuk membatalkan.':'Sudah ditukar.')},
 kunci:()=>{const w=baca(ui.k),s=ui.sel;ubah(()=>{w[s.d][s.i].lock=!w[s.d][s.i].lock;S.jadwal[ui.k]=tulis(w)})},
 susun:()=>ready?susun():toast('Tunggu sebentar, data masih dimuat.'),stop:()=>{run?.terminate();run=null;hasil=null;gambar()},
 vs:async()=>{const n=$('nv').value.trim()||'Versi '+(versi.length+1),d=new Date,v={id:'v'+d.getTime(),nama:n,waktu:d.toLocaleString('id-ID',{dateStyle:'medium',timeStyle:'short'}),ms:d.getTime(),isi:J(S)};if(!db){versi.unshift(v);gambar();return toast('Versi hanya ada sampai halaman ditutup.')}try{await db.doc(KV+'/'+v.id).set(v);toast('Versi disimpan.')}catch{toast('Versi belum tersimpan. Coba lagi.')}},
 vp:e=>{const v=versi.find(x=>x.id===e.v);ubah(()=>S=J(v.isi));toast('Memakai '+v.nama+'. Ketuk ↶ untuk kembali.')},
 vh:async(e,b)=>{if(b.dataset.y){try{if(db)await db.doc(KV+'/'+e.v).delete();else versi=versi.filter(x=>x.id!==e.v);gambar()}catch{toast('Belum terhapus. Coba lagi.')}}else{b.dataset.y=1;b.textContent='Yakin?'}},
 mo:e=>{dg={t:'m',id:e.id};gDlg()},mh:e=>{ubah(()=>{S.mapel=S.mapel.filter(m=>m.id!==e.id)});toast('Mapel dihapus. Ketuk ↶ untuk mengembalikan.')},
 mt:()=>ubah(()=>{const u=S.mapel.map(m=>m.warna);S.mapel.push({id:'M'+Date.now().toString(36),kode:'BARU',nama:'Mapel baru',jp:[0,0,0],warna:WR.find(w=>!u.includes(w))||WR[S.mapel.length%WR.length],off:kosong()})}),
 gu:e=>{dg={t:'g',id:e.id};gDlg()},gb:()=>{const id='n'+Date.now().toString(36);ubah(()=>S.guru.push({id,kode:String(Math.max(0,...S.guru.map(g=>+g.kode||0))+1),nama:'Guru baru',off:kosong()}));if(G(id)){dg={t:'g',id};gDlg()}},
 gh:()=>{const id=dg.id;$('dlg').close();ubah(()=>{S.guru=S.guru.filter(g=>g.id!==id);for(const k in S.tugas)for(const m in S.tugas[k])if(S.tugas[k][m]===id)delete S.tugas[k][m]});toast('Guru dihapus. Ketuk ↶ untuk mengembalikan.')},
 gt:e=>{ubah(()=>{const t=S.tugas[e.k]=S.tugas[e.k]||{};if(t[dg.m]===dg.id)delete t[dg.m];else t[dg.m]=dg.id});gDlg()},
 oj:e=>{ubah(()=>{const o=obj(),a=[...o.off];a[+e.n]=a[+e.n]==='1'?'0':'1';o.off=a.join('')});gDlg()},
 od:e=>{ubah(()=>{const o=obj(),a=[...o.off],d=+e.n*9,n=a.slice(d,d+S.hari[e.n]).includes('0')?'1':'0';for(let j=0;j<9;j++)a[d+j]=n;o.off=a.join('')});gDlg()},
 cad:async(e,b)=>{b.disabled=true;try{await dl.save({filename:'Cadangan Jadwal.json',data:JSON.stringify({jadwal30:1,data:S,versi})})}catch(x){if(x?.code!=='declined')toast('Cadangan gagal dibuat.')}b.disabled=false},
 tutup:()=>$('dlg').close(),un:async(e,b)=>{b.disabled=true;try{await unduh(e.v)}catch(x){toast(x?.code==='declined'?'Unduhan dibatalkan.':'File gagal dibuat: '+(x?.message||x?.code||x))}b.disabled=false}};
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b&&!b.disabled)A[b.dataset.a](b.dataset,b)});
const batas=(v,a,b)=>Math.max(a,Math.min(b,Math.round(+v)||0));
document.addEventListener('change',e=>{const t=e.target,c=t.dataset.c,n=t.dataset.n,v=t.value;if(!c)return;
 if(c==='d'||c==='k'||c==='g'||c==='dtk'){ui[c]=v;ui.sel=null;return gambar()}if(c==='gm'){dg.m=v;return gDlg()}
 ubah(()=>{({maks:()=>S.maks=+v,sebar:()=>S.sebar=t.checked,pola:()=>S.pola[n]=v,hari:()=>S.hari[n]=batas(v,0,9),nk:()=>S.nk[n]=batas(v,0,15),sekolah:()=>S.sekolah=v,periode:()=>S.periode=v,
  mk:()=>M(t.dataset.id).kode=v.trim()||M(t.dataset.id).kode,mn:()=>M(t.dataset.id).nama=v,mj:()=>M(t.dataset.id).jp[n]=batas(v,0,9),gk:()=>G(dg.id).kode=v.trim(),gn:()=>G(dg.id).nama=v})[c]()});if(dg&&$('dlg').open)gDlg()});
async function muatFile(f){let d;try{d=JSON.parse(await f.text());if(!d.jadwal30||!Array.isArray(d.data?.guru)||typeof d.data.tugas!=='object')throw 0}catch{return toast('File ini bukan cadangan jadwal.')}
 if(!ready)return toast('Tunggu sebentar, data masih dimuat.');ubah(()=>pakai(d.data));if(db)for(const v of d.versi||[])if(!versi.some(x=>x.id===v.id))try{await db.doc(KV+'/'+v.id).set(v)}catch{}
 ui.tab='jadwal';gambar();toast('Cadangan dimuat. Ketuk ↶ kalau ingin membatalkan.')}
document.addEventListener('change',e=>{if(e.target.id==='fcad'&&e.target.files[0])muatFile(e.target.files[0])});
document.addEventListener('input',e=>{if('q'in e.target.dataset){ui.q=e.target.value;$('gl').innerHTML=lGuru()}});
$('dlg').addEventListener('close',()=>dg=null);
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
