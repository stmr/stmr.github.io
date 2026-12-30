import{a,u,c,M,v,i,s,k,o,Ne}from"../chunk-zv39a6fv.js";import{I,F,oe}from"../chunk-v6d3zwr5.js";function W(p){let g=[...u].sort((t,e)=>e.elevation-t.elevation).map((t)=>({s:t,series:F(t)})),A=g.filter(({s:t})=>t.offline===void 0).length,w=(t,e,l,r)=>`<div><dt>${t}</dt><dd>${e}<small> ${l}</small><span>${r}</span></dd></div>`,N=({s:t,series:e})=>{let{last:l,gustiest:r,newSnow:d}=e,h=t.offline!==void 0,m=h?`at ${s(i(l.hour))}`:null;return`<li class="station${h?" is-offline":""}" id="station-${t.id}" tabindex="-1">
      <div class="station-name"><h2>${t.name}</h2><p>${M(t.elevation)}, ${t.kind.toLowerCase()}</p>
        ${h?`<p class="station-state">${o.offline}Offline since ${s(i(t.offline))}</p>`:`<p class="station-ok">Reading at ${s(i(0))}</p>`}</div>
      <dl class="station-now">
        ${w("Air",c(l.temperature,1),"°C",m??`${c(Math.min(...e.rows.map((f)=>f.temperature)),1)} lowest`)}
        ${w("Wind",`${k(l.from)} ${Math.round(l.wind)}`,"km/h",m??`gust ${Math.round(r.gust)}, ${s(i(r.hour))}`)}
        ${t.snow?w("Snow depth",Math.round(l.depth),"cm",`${Math.round(d)} cm new`):w("Snow depth","–","","not measured")}
      </dl>
      <div class="station-charts">
        <figure><figcaption>Air, −12 to 4 °C</figcaption>${oe(e,"temperature",{lo:-12,hi:4,label:"Air temperature",unit:"degrees"})}</figure>
        <figure><figcaption>Wind, gusts, 0 to 125 km/h</figcaption>${oe(e,"wind",{lo:0,hi:125,band:"gust",label:"Wind and gusts",unit:"kilometres per hour"})}</figure>
        ${t.snow?`<figure><figcaption>Snow depth, 0 to 210 cm</figcaption>${oe(e,"depth",{lo:0,hi:210,label:"Snow depth",unit:"centimetres"})}</figure>`:'<figure class="is-none"><figcaption>No snow sensor</figcaption></figure>'}
      </div>
      ${h?`<div class="station-help"><p>${t.offlineNote}</p>
        <p class="station-ping" role="status"></p><button type="button" class="button is-quiet" data-ping>Try to reach it</button></div>`:""}
    </li>`};p.innerHTML=`
    <header class="page-head"><div><h1>Stations</h1><p>${A} of ${g.length} online. Charts run from ${s(i(-24))} yesterday to ${s(i(0))} today.</p></div></header>
    <div class="stations"><div class="altitude" id="altitude" aria-hidden="true"></div><ol class="station-list">${g.map(N).join("")}</ol></div>`;let x=p.querySelector("#altitude"),H=[...p.querySelectorAll(".station")],S=p.querySelector(".station-list");function C(){let t=x.clientWidth,e=S.clientHeight;if(!t||!e)return;let l=2960,r=1180,d=(n)=>16+(l-n)/(l-r)*(e-32),h=S.getBoundingClientRect().top,m=I(0).freezing,f=(n)=>8+((l-n)/(l-r))**1.15*t*0.7+Math.sin(n/47)*3+Math.sin(n/19)*1.6,y="";for(let n=l;n>=r;n-=12)y+=`L${f(n).toFixed(1)} ${d(n).toFixed(1)}`;x.innerHTML=`<svg viewBox="0 0 ${t} ${e}" width="${t}" height="${e}">
      <path class="rail-hill" d="M0 ${d(l)}${y}L0 ${d(r)}Z"/>
      ${a.slice(0,2).map((n)=>`<path class="rail-band" d="M0 ${d(n.from)}H${f(n.from)}"/><text x="3" y="${d(n.from)+15}">${n.from} m</text>`).join("")}
      <path class="rail-zero" d="M0 ${d(m)}H${f(m)+10}"/><text class="rail-zero-text" x="3" y="${d(m)-5}">0 °C</text>
      ${g.map(({s:n},L)=>{let b=d(n.elevation),T=H[L].getBoundingClientRect().top-h+34;return`<path class="rail-link${n.offline!==void 0?" is-offline":""}" d="M${f(n.elevation)} ${b}C${(f(n.elevation)+t)/2} ${b} ${(f(n.elevation)+t)/2} ${T} ${t} ${T}"/><circle class="${n.offline!==void 0?"is-offline":""}" cx="${f(n.elevation)}" cy="${b}" r="5"/>`}).join("")}
    </svg>`}return new ResizeObserver(C).observe(S),p.addEventListener("click",async(t)=>{let e=t.target.closest("[data-ping]");if(!e||e.disabled)return;let l=e.previousElementSibling;e.disabled=!0,e.textContent="Calling the station",l.textContent="";let r=await Ne();e.disabled=!1,e.textContent="Try to reach it",l.textContent=r?"The station answered. New readings follow within ten minutes.":`No answer at ${s(v())}. The next automatic call is at ${s(i(1))}.`}),{enter(t){C();let e=t&&p.querySelector(`#station-${CSS.escape(t)}`);if(e)e.scrollIntoView({block:"center"}),e.focus({preventScroll:!0})}}}export{W as mount};
