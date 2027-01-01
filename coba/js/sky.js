/* Langit di kepala planner: matahari & bulan mengikuti posisi sebenarnya di Tangerang (lat -6.18, lon 106.63).
   Pagi matahari masih rendah, siang di atas, malam muncul bulan sesuai fasenya. Uji coba: tambahkan ?jam=19:30 di alamat. */
(function(){
  const LAT=-6.18, LON=106.63, RAD=Math.PI/180;
  const U=new URLSearchParams(location.search),q=U.get("jam"),tg=U.get("tgl");
  const now=()=>{const d=new Date();if(tg&&/^\d{4}-\d{2}-\d{2}$/.test(tg)){const [y,mo,da]=tg.split("-").map(Number);d.setFullYear(y,mo-1,da)}
    if(q&&/^\d{1,2}:\d{2}$/.test(q)){const [h,m]=q.split(":").map(Number);d.setHours(h,m,0,0)}return d};
  // posisi matahari (rumus NOAA yang disederhanakan)
  function sun(d){const jd=d.getTime()/864e5+2440587.5, n=jd-2451545.0;
    const L=(280.46+0.9856474*n)%360, g=(357.528+0.9856003*n)%360;
    const lam=L+1.915*Math.sin(g*RAD)+0.02*Math.sin(2*g*RAD), eps=23.439-0.0000004*n;
    const dec=Math.asin(Math.sin(eps*RAD)*Math.sin(lam*RAD));
    const ra=Math.atan2(Math.cos(eps*RAD)*Math.sin(lam*RAD),Math.cos(lam*RAD))/RAD;
    const gmst=(280.46061837+360.98564736629*n)%360, H=((gmst+LON-ra)%360+540)%360-180;
    const alt=Math.asin(Math.sin(LAT*RAD)*Math.sin(dec)+Math.cos(LAT*RAD)*Math.cos(dec)*Math.cos(H*RAD))/RAD;
    return {alt,H,dec}}
  // fase bulan: 0 = bulan baru, 0.5 = purnama
  function moonPhase(d){const p=((d.getTime()/864e5-10962.7597)/29.530588853)%1;return p<0?p+1:p}
  function moon(d){const p=moonPhase(d),s=sun(d);
    const H=((s.H-p*360)%360+540)%360-180;   // bulan tertinggal dari matahari sebanyak fasenya
    const alt=Math.asin(Math.cos(LAT*RAD)*Math.cos(H*RAD))/RAD;
    return {p,H,alt,lit:(1-Math.cos(p*2*Math.PI))/2}}
  const namaFase=p=>p<0.03||p>0.97?"Bulan baru":p<0.22?"Bulan sabit awal":p<0.28?"Bulan separuh awal":p<0.47?"Bulan cembung awal":p<0.53?"Bulan purnama":p<0.72?"Bulan cembung akhir":p<0.78?"Bulan separuh akhir":"Bulan sabit akhir";
  // warna langit mengikuti tinggi matahari
  const mix=(a,b,t)=>{t=Math.max(0,Math.min(1,t));const h=x=>[1,3,5].map(i=>parseInt(x.slice(i,i+2),16));const A=h(a),B=h(b);return "#"+A.map((v,i)=>Math.round(v+(B[i]-v)*t).toString(16).padStart(2,"0")).join("")};
  function langit(alt,pagi){
    const MALAM=["#c3c4e6","#e4dcef"], FAJAR=pagi?["#f4c7c0","#fbe4d6"]:["#eab5b8","#f3d2d8"], EMAS=pagi?["#fbe2c4","#fdf0e2"]:["#f8cfae","#fce6d6"], SIANG=["#d8e9f6","#fdf3ea"];
    let a,b,t;
    if(alt<-12){a=MALAM;b=MALAM;t=0}else if(alt<0){a=MALAM;b=FAJAR;t=(alt+12)/12}else if(alt<12){a=FAJAR;b=EMAS;t=alt/12}else{a=EMAS;b=SIANG;t=(alt-12)/25}
    return [mix(a[0],b[0],t),mix(a[1],b[1],t)]}
  function moonSVG(p){const k=Math.cos(p*2*Math.PI), r=40, waxing=p<0.5;
    // batas terang-gelap: setengah lingkaran tepi + elips terminator
    const rx=Math.abs(k)*r, sweepOut=waxing?1:0, sweepIn=(k>0)===waxing?0:1;
    const d=`M50 ${50-r} A${r} ${r} 0 0 ${sweepOut} 50 ${50+r} A${rx} ${r} 0 0 ${sweepIn} 50 ${50-r}Z`;
    return `<svg viewBox="0 0 100 100" aria-hidden="true"><defs><radialGradient id="mg" cx="45%" cy="40%"><stop offset="0" stop-color="#fffdf4"/><stop offset="1" stop-color="#f3e7c4"/></radialGradient></defs>
      <circle cx="50" cy="50" r="${r}" fill="#8f93bd" opacity=".28"/><path d="${d}" fill="url(#mg)"/>
      <g fill="#d9cba3" opacity=".45"><circle cx="38" cy="40" r="5"/><circle cx="60" cy="58" r="7"/><circle cx="55" cy="33" r="3"/><circle cx="40" cy="64" r="3.5"/></g></svg>`}
  let bintang="";for(let i=0;i<22;i++){const x=(i*37%97)+1.5,y=(i*53%70)+4,s=(i%3)+1.5;bintang+=`<i style="left:${x}%;top:${y}%;width:${s}px;height:${s}px;animation-delay:${(i%7)*.6}s"></i>`}
  function gambar(){const el=document.getElementById("sky");if(!el)return;
    const d=now(),s=sun(d),m=moon(d),pagi=s.H<0,[c1,c2]=langit(s.alt,pagi);
    el.style.background=`linear-gradient(180deg,${c1} 0%,${c2} 78%,transparent 100%)`;
    const malam=s.alt<-6;el.classList.toggle("malam",malam);
    // posisi pada busur: jam sudut -90..90 → kiri..kanan; tinggi → atas..bawah
    const pos=(H,alt)=>({x:Math.max(4,Math.min(96,50+H/95*46)),y:Math.max(16,Math.min(86,82-alt/75*66))});
    const se=el.querySelector(".sun"),me=el.querySelector(".moon"),st=el.querySelector(".stars");
    if(s.alt>-3){const P=pos(s.H,s.alt);se.style.left=P.x+"%";se.style.top=P.y+"%";se.style.opacity=Math.min(1,(s.alt+3)/6);se.hidden=false}else se.hidden=true;
    if(m.alt>0&&m.lit>0.03){const P=pos(m.H,m.alt);me.innerHTML=moonSVG(m.p);me.style.left=P.x+"%";me.style.top=P.y+"%";me.style.opacity=malam?1:.55;me.hidden=false;me.title=namaFase(m.p)}else me.hidden=true;
    st.style.opacity=malam?1:Math.max(0,(-s.alt-2)/6)*.8;
    el.title=namaFase(m.p)+(s.alt>0?" · matahari "+Math.round(s.alt)+"° di atas ufuk":"");
    const g=document.getElementById("greet");
    if(g){const h=d.getHours();const sal=s.alt<-6?"Selamat malam":h<11?"Selamat pagi":h<15?"Selamat siang":s.alt>-6&&h>=15&&h<19?"Selamat sore":"Selamat malam";
      const fase=malam&&m.alt>0&&m.lit>0.96?" 🌕":"";g.textContent=`${sal}, Ibu Devy!${fase}`}
    const hd=document.querySelector(".hero");if(hd)hd.classList.toggle("langit-malam",malam)}
  window.dpSky={gambar,sun,moon,namaFase};
  function pasang(){const hero=document.querySelector(".hero");if(!hero){setTimeout(pasang,300);return}
    if(!document.getElementById("sky")){const el=document.createElement("div");el.id="sky";el.className="sky";el.innerHTML=`<div class="stars">${bintang}</div><div class="sun" hidden></div><div class="moon" hidden></div>`;hero.prepend(el)}
    gambar();setInterval(gambar,20000)}
  pasang();
})();
