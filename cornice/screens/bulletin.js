import{h,g,a,d,u,x,G,pe,ie,z,p,v,i,s,w,R,D,k,E,o,L,e,f,m,ke,y,P,Fe,Q,re,O,me,Ce,ee}from"../chunk-zv39a6fv.js";import{F}from"../chunk-v6d3zwr5.js";import{U,te,V}from"../chunk-e79qtbvm.js";import{r}from"../chunk-nsm0sz50.js";var oe=(j)=>dispatchEvent(new CustomEvent("cornice:toast",{detail:j})),be=(j)=>`<svg class="ring" viewBox="-22 -22 44 44" role="img" aria-label="${j.length?j.map((N)=>d[N]).join(", "):"No aspect chosen"}">
  ${r.map((N,H)=>`<path class="${j.includes(N)?"is-on":""}" d="${te(6,18,H*45-22.5,H*45+22.5)}"/>`).join("")}<path class="ring-north" d="M0-22 3-18.5H-3Z"/></svg>`;function Se(j){let N=u.find((t)=>t.offline!==void 0),H=u.find((t)=>t.id==="kolm"),J=F(H).gustiest;j.innerHTML=`
    <header class="page-head">
      <div><h1>Bulletin</h1><p id="bul-status" role="status"></p></div>
      <div class="page-actions" id="bul-actions"></div>
    </header>
    <div class="view-switch" role="group" aria-label="View"><button type="button" class="chip-button" data-view="edit" aria-pressed="true">Edit</button><button type="button" class="chip-button" data-view="preview" aria-pressed="false">Preview</button></div>
    <div class="bulletin" data-view="edit">
      <nav class="checks" aria-label="Before you publish"><h2>Before you publish</h2><p id="check-count"></p><ol id="check-list"></ol></nav>
      <form class="editor" id="editor" novalidate>
        <p class="locked" id="bul-locked" hidden></p>
        <fieldset id="editor-body">
          <legend class="visually-hidden">Bulletin content</legend>
          <section>
            <h2>Danger by elevation</h2>
            ${a.map((t,n)=>`<fieldset class="scale" data-band="${n}"><legend><b>${t.name}</b> ${t.label}</legend><div class="scale-levels">
              ${g.map(({level:b,name:C})=>`<label><input type="radio" name="band-${n}" value="${b}"><span class="level level-${b}"><b>${b}</b><i>${C}</i></span></label>`).join("")}</div></fieldset>`).join("")}
            <p class="hint">Each level is the highest one in that ring of the rose. To change single aspects, <a href="#/today">paint them on the map table</a>.</p>
            <label class="tick" id="check-rose"><input type="checkbox" name="roseChecked"><span>I have checked the rose against last night's readings<small>Any change to the rose clears this tick.</small></span></label>
            ${N?`<label class="tick" id="check-wind"><input type="checkbox" name="windChecked"><span>Ridge wind confirmed without ${N.name}<small>${N.name} has been offline since ${s(i(N.offline))}. ${H.name} measured gusts to ${Math.round(J.gust)} km/h from ${k(J.from)}.</small></span></label>`:""}
          </section>
          <section id="problems" tabindex="-1">
            <h2>Avalanche problems</h2>
            ${x.map((t)=>`<div class="problem" data-problem="${t.id}">
              <label class="problem-head"><input type="checkbox" name="problem-${t.id}">${L[t.id]}<span><b>${t.name}</b><small>${t.advice}</small></span></label>
              <div class="problem-body">
                <fieldset class="aspects"><legend>Aspects</legend><div>${r.map((n)=>`<label title="${d[n]}"><input type="checkbox" name="aspect-${t.id}" value="${n}" aria-label="${d[n]}"><span>${n}</span></label>`).join("")}</div></fieldset>
                <label class="field"><span>Elevation</span><select name="zone-${t.id}">${Object.entries(G).map(([n,b])=>`<option value="${n}">${b}</option>`).join("")}</select></label>
                <p class="problem-need">${o.alert}Choose at least one aspect.</p>
              </div></div>`).join("")}
          </section>
          <section>
            <h2>Text</h2>
            ${Object.entries(z).map(([t,n])=>`<div class="field text-field" id="field-${t}"><label for="text-${t}">${n.label}</label><p class="hint" id="hint-${t}">${n.hint}</p>
              <textarea id="text-${t}" name="${t}" rows="${{headline:2,danger:6}[t]??4}" aria-describedby="hint-${t} length-${t}"></textarea>
              <div class="length" id="length-${t}"><span class="length-bar"><i class="length-zone" style="left:${n.min/n.max/1.15*100}%;right:13.043478260869556%"></i><i class="length-fill"></i></span><span class="length-text"></span></div></div>`).join("")}
            <fieldset class="trend"><legend>Danger tomorrow</legend><div class="chips">${Object.entries(pe).map(([t,n])=>`<label class="chip"><input type="radio" name="trend" value="${t}"><span>${o[{rising:"up",steady:"steady",falling:"down"}[t]]}${n}</span></label>`).join("")}</div></fieldset>
          </section>
          <section>
            <h2>Signature</h2>
            <label class="field" id="field-forecaster"><span>Forecaster on duty</span><select name="forecaster"><option value="">Choose your name</option>${ie.map((t)=>`<option>${t}</option>`).join("")}</select></label>
            <div class="sign-off"><p id="sign-note"></p><span id="sign-action"></span></div>
          </section>
        </fieldset>
      </form>
      <article class="preview" id="preview" aria-label="Bulletin preview">
        <header><p>${h.service}</p><span class="stamp" id="pre-stamp"></span></header>
        <p class="preview-date" id="pre-date"></p>
        <h2 id="pre-headline"></h2>
        <div class="preview-danger"><div id="pre-peak"></div><div id="pre-rose"></div></div>
        <div id="pre-problems" class="preview-problems"></div>
        <h3>Avalanche danger</h3><p data-pre="danger"></p>
        <h3>Snowpack</h3><p data-pre="snowpack"></p>
        <h3>Tendency for tomorrow <span id="pre-trend"></span></h3><p data-pre="tendency"></p>
        <footer id="pre-foot"></footer>
      </article>
    </div>
    <dialog class="dialog" id="publish-dialog" aria-labelledby="publish-title">
      <h2 id="publish-title">Publish this bulletin?</h2>
      <div id="publish-summary"></div>
      <p class="form-alert" id="publish-error" role="alert" hidden></p>
      <div class="dialog-actions"><button type="button" class="button is-quiet" id="publish-cancel">Keep editing</button><button type="button" class="button" id="publish-confirm">Publish now</button></div>
    </dialog>`;let c=(t)=>j.querySelector(`#${t}`),Y=c("editor"),B=Y.elements,de=V(c("pre-rose"));function X(){let{draft:t,published:n}=e,b=O(e),C=b.filter((l)=>l.done).length,S=C===b.length;if(a.forEach((l,T)=>{B[`band-${T}`].value=y(e.rose,T)}),B.roseChecked.checked=t.roseChecked,B.windChecked)B.windChecked.checked=t.windChecked;for(let{id:l}of x){let T=t.problems[l],M=j.querySelector(`[data-problem="${l}"]`);B[`problem-${l}`].checked=T.on,M.classList.toggle("is-on",T.on),M.classList.toggle("is-short",T.on&&!T.aspects.length),M.querySelectorAll(`[name="aspect-${l}"]`).forEach((K)=>{K.checked=T.aspects.includes(K.value)}),B[`zone-${l}`].value=T.zone}for(let l of Object.keys(z)){let T=B[l],{length:M,min:K,max:ne,state:le}=re(l,t[l]),W=c(`length-${l}`);if(T.value!==t[l])T.value=t[l];W.dataset.state=le,W.querySelector(".length-fill").style.width=`${Math.min(100,M/ne/1.15*100)}%`,W.querySelector(".length-text").textContent={short:`${M} characters, ${K-M} more to go`,long:`${M} characters, ${M-ne} too many`,good:`${M} characters, good length`}[le]}B.trend.value=t.trend,B.forecaster.value=t.forecaster,c("editor-body").disabled=Boolean(n),c("bul-locked").hidden=!n,c("bul-locked").textContent=n?"This bulletin is public. Return it to draft to make changes.":"",c("check-count").textContent=S?"Everything is ready.":`${C} of ${b.length} done`,c("check-list").innerHTML=b.map((l)=>`<li class="${l.done?"is-done":""}"><button type="button" data-goto="${l.target}">${l.done?o.check:o.open}<span>${l.label}<small>${l.done?"Done":l.todo}</small></span></button></li>`).join("");let A=`<button type="button" class="button" data-act="publish" ${S?"":'aria-disabled="true" aria-describedby="check-count"'}>${S?"Publish bulletin":`${b.length-C} left before publishing`}</button>`;c("bul-actions").innerHTML=n?'<button type="button" class="button is-quiet" data-act="reopen">Return to draft</button>':A,c("sign-action").innerHTML=n?"":A,c("sign-note").textContent=n?"Published.":S?"All checks are done.":`Still open: ${b.filter((l)=>!l.done).map((l)=>l.label).join(", ")}.`,ae(),ce()}function ae(){let{published:t,storage:n,saved:b}=e;c("bul-status").textContent=t?`Published at ${s(new Date(t.at))}, ${R()>=t.at?`${D(R()-t.at)} before the deadline`:"after the deadline"}`:!n?"Drafts cannot be saved in this browser. Keep this tab open until you publish.":b?"Draft saved on this device":"Draft, saved on this device as you type"}function ce(){let{draft:t,published:n}=e,b=P(e.rose),C=x.filter((S)=>t.problems[S.id].on);c("pre-stamp").textContent=n?`Published ${s(new Date(n.at))}`:"Draft",c("pre-stamp").classList.toggle("is-live",Boolean(n)),c("pre-date").innerHTML=`${h.region}, ${w(v(),"long")}<br><b>${b} ${g[b-1].name}</b> ${Q(e.rose)}`,c("pre-headline").textContent=t.headline.trim()||"Your headline appears here",c("pre-headline").classList.toggle("is-blank",!t.headline.trim()),c("pre-peak").innerHTML=U(e.rose),de.set(e.rose),c("pre-problems").innerHTML=C.length?C.map((S)=>{let{aspects:A,zone:l}=t.problems[S.id];return`<div>${L[S.id]}${be(A)}<p><b>${S.name}</b>${G[l]}</p></div>`}).join(""):'<p class="is-blank">No avalanche problem chosen yet.</p>',j.querySelectorAll("[data-pre]").forEach((S)=>{let A=t[S.dataset.pre].trim();S.textContent=A||"Not written yet.",S.classList.toggle("is-blank",!A)}),c("pre-trend").innerHTML=`${o[{rising:"up",steady:"steady",falling:"down"}[t.trend]]}${pe[t.trend]}`,c("pre-foot").textContent=`${t.forecaster?`Forecaster: ${t.forecaster}. `:""}Sample bulletin for a fictional region.`}Y.addEventListener("submit",(t)=>t.preventDefault()),Y.addEventListener("input",({target:t})=>{let{name:n,value:b,checked:C}=t,[S,A]=n.split("-");if(S==="band")return Fe(+A,+b);m("draft",({draft:l})=>{if(S==="problem")l.problems[A].on=C;else if(S==="aspect")l.problems[A].aspects=r.filter((T)=>T===b?C:l.problems[A].aspects.includes(T));else if(S==="zone")l.problems[A].zone=b;else if(t.type==="checkbox")l[n]=C;else l[n]=n==="headline"?b.replace(/\s*\n\s*/g," "):b})});function se(t){j.querySelector(".bulletin").dataset.view=t,j.querySelectorAll(".view-switch button").forEach((n)=>n.setAttribute("aria-pressed",n.dataset.view===t))}function Z(t){se("edit");let n=c(t);if(!n)return;n.scrollIntoView({block:"center"}),(n.querySelector("input, textarea, select")??n).focus({preventScroll:!0}),n.classList.remove("is-called"),n.offsetWidth,n.classList.add("is-called")}let q=c("publish-dialog"),_=c("publish-confirm"),I=!1;function he(){let{draft:t}=e,n=R()-v();c("publish-summary").innerHTML=`<p>It goes to the public page, the lift stations and the radio desk at once. ${n>0?`The deadline is in ${D(n)}.`:`The deadline was ${D(n)} ago.`}</p>
      <ul class="summary">${a.map((b,C)=>`<li>${E(y(e.rose,C))}<span>${b.label}</span></li>`).join("")}</ul>
      <p><b>${p(t.headline)}</b><br>Signed by ${p(t.forecaster)}.</p>`,c("publish-error").hidden=!0,_.textContent="Publish now",q.showModal()}return _.addEventListener("click",async()=>{if(I)return;I=!0,q.setAttribute("aria-busy","true"),_.textContent="Publishing",c("publish-error").hidden=!0;try{await Ce(v()),q.close(),oe("Bulletin published"),scrollTo(0,0)}catch{c("publish-error").textContent="The bulletin was not published because there is no connection. Your draft is safe. Check the network, then try again.",c("publish-error").hidden=!1,_.textContent="Try again"}I=!1,q.removeAttribute("aria-busy")}),q.addEventListener("cancel",(t)=>{if(I)t.preventDefault()}),c("publish-cancel").addEventListener("click",()=>{if(!I)q.close()}),j.addEventListener("click",(t)=>{let{act:n}=t.target.closest("[data-act]")?.dataset??{},b=t.target.closest("[data-goto]")?.dataset.goto,C=t.target.closest(".view-switch [data-view]")?.dataset.view;if(C)se(C);if(b&&!e.published)Z(b);if(n==="publish")if(me(e))he();else Z(O(e).find((S)=>!S.done).target);if(n==="reopen")ee(),oe("Back to draft. The public page shows the last version until you publish again.")}),addEventListener("pagehide",ke),f((t)=>t==="saved"?ae():X()),X(),{enter(t){if(t==="problems")Z("problems")}}}export{Se as mount};
