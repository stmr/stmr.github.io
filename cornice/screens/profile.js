import{d,q,_,se,x,G,c,M,i,H,o,L,Se,J,e,f,m}from"../chunk-zv39a6fv.js";import{de,$e}from"../chunk-v6d3zwr5.js";import{B,Z}from"../chunk-98wq6fq3.js";import{r}from"../chunk-nsm0sz50.js";function C(h){h.innerHTML=`
    <header class="page-head"><div><h1>Snow profile</h1><p>Four pits from the last two days</p></div></header>
    <div class="pit-layout">
      <fieldset class="pit-list"><legend class="visually-hidden">Choose a pit</legend><div>
        ${se.map((t)=>`<label class="pit-choice"><input type="radio" name="pit" value="${t.id}"><span>${J(r.indexOf(t.aspect)*45)}<b>${t.name}</b><small>${M(t.elevation)}, ${t.aspect}, ${H(i(t.hour))}</small></span></label>`).join("")}
      </div></fieldset>
      <div class="sheet pit-sheet"><div class="pit-title" id="pit-title"></div><div id="pit-chart"></div>
        <details class="pit-table"><summary>Read as a table</summary><div id="pit-table"></div></details>
      </div>
      <aside class="pit-side" id="pit-side" aria-label="What this pit says"></aside>
    </div>`;let l=(t)=>h.querySelector(`#${t}`),a=se[0],v=()=>{let t=l("pit-chart").clientWidth;if(t)l("pit-chart").innerHTML=$e(a,t)};function y(){let{problem:t}=a,n=x.find((p)=>p.id===t.id).name,s=e.draft.problems[t.id],b=s.on&&t.aspects.every((p)=>s.aspects.includes(p));h.querySelector("#pit-action").innerHTML=`
      <div class="pit-problem">${L[t.id]}<p><b>${n}</b>${t.aspects.map((p)=>d[p]).join(", ")}<br>${G[t.zone]}</p></div>
      ${e.published?'<p class="quiet">The bulletin is published. Return it to draft to add this problem.</p>':b?`<p class="done">${o.check}In today's bulletin</p>`:'<button type="button" class="button" id="pit-use">Add to bulletin</button>'}`,h.querySelector("#pit-use")?.addEventListener("click",()=>{m("draft",(p)=>{let u=p.draft.problems[t.id];u.on=!0,u.zone=t.zone,u.aspects=r.filter((g)=>u.aspects.includes(g)||t.aspects.includes(g))}),dispatchEvent(new CustomEvent("cornice:toast",{detail:`${n} added to the bulletin`}))})}function S(){h.querySelector(`input[value="${a.id}"]`).checked=!0;let t=a.layers[0].top,n=a.layers.find((s)=>s.weak);l("pit-title").innerHTML=`<h2>${a.name}</h2>
      <dl class="facts is-row">
        <div><dt>Dug</dt><dd>${H(i(a.hour))}</dd></div><div><dt>Elevation</dt><dd>${M(a.elevation)}</dd></div><div><dt>Aspect</dt><dd>${d[a.aspect]}</dd></div>
        <div><dt>Slope</dt><dd>${a.slope}°</dd></div><div><dt>Snow depth</dt><dd>${t} cm</dd></div><div><dt>Air</dt><dd>${c(a.air,1)} °C</dd></div><div><dt>Grid</dt><dd>${Z(a)}</dd></div><div><dt>Observer</dt><dd>${a.observer}</dd></div>
      </dl>`,v(),l("pit-table").innerHTML=`<table><thead><tr><th scope="col">Height, cm</th><th scope="col">Hand hardness</th><th scope="col">Grain</th><th scope="col">Size, mm</th><th scope="col">Water</th><th scope="col">Notes</th></tr></thead><tbody>
      ${a.layers.map((s,b)=>`<tr><td>${s.top} to ${a.layers[b+1]?.top??0}</td><td>${_[Math.min(5,Math.floor(s.hardness)-1)][1]}${s.hardness%1?" plus":""} (${de(s.hardness)})</td><td>${q[s.grain]}</td><td>${s.size||"Crust or ice"}</td><td>${s.wet}</td><td>${s.weak?"Weak layer. ":""}${s.note??""}</td></tr>`).join("")}</tbody></table>`,l("pit-side").innerHTML=`
      <section><h2>${n?`${a.weakName} at ${n.top} cm`:"No critical weak layer"}</h2><p>${a.reading}</p></section>
      <section><h3>Stability tests</h3><ul class="tests">${a.tests.map((s)=>`<li><b>${s.code}</b> at ${s.height} cm<span>${s.meaning}</span></li>`).join("")}</ul></section>
      <section id="pit-action"></section>
      <section><canvas width="640" height="360" role="img" aria-label="Map cut-out around ${a.name}"></canvas></section>
      <section><h3>Symbols in this pit</h3><ul class="legend">${[...new Set(a.layers.map((s)=>s.grain))].map((s)=>`<li>${Se(s)}${q[s]}</li>`).join("")}<li><svg class="grain" viewBox="-10 -8 20 16" aria-hidden="true"><path class="temp" d="M-9 5 9-5"/><circle class="temp-dot" r="3"/></svg>Snow temperature</li></ul></section>`,B(l("pit-side").querySelector("canvas"),a),y()}return h.addEventListener("change",(t)=>{if(t.target.name==="pit")location.hash=`#/profile/${t.target.value}`}),new ResizeObserver(v).observe(l("pit-chart")),f((t)=>{if(t!=="saved")y()}),S(),{enter(t){let n=se.find((s)=>s.id===t)??a;if(n!==a)a=n,S();else v()}}}export{C as mount};
