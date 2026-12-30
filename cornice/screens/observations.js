import{a,d,j,W,xe,ce,p,M,v,i,Me,s,H,o,J,f,m,Re}from"../chunk-zv39a6fv.js";import{B,Z}from"../chunk-98wq6fq3.js";import{r,ae}from"../chunk-nsm0sz50.js";var K=[["hour","Time"],["type","Report"],["place","Place"],["elevation","Elevation"],["aspect","Aspect"],["size","Size"],["observer","Observer"]],V={aspect:(u)=>r.indexOf(u.aspect),size:(u)=>u.size??0},G=(u)=>dispatchEvent(new CustomEvent("cornice:toast",{detail:u}));function Q(u,{type:c,aspect:n,band:w,text:E}){let z=E.trim().toLowerCase();return u.filter((h)=>(!c||h.type===c)&&(!n||h.aspect===n)&&(w===""||ae(h.elevation)===+w)&&(!z||`${h.place} ${h.observer} ${h.notes} ${W[h.type]}`.toLowerCase().includes(z)))}function I(u){let c={},n=Number(u.elevation);if(!u.type)c.type="Choose what you saw.";if(!u.landmark)c.landmark="Choose the nearest summit.";if(u.detail.trim().length<3)c.detail='Say where on the mountain, for example "east face".';if(!u.elevation.trim()||!Number.isFinite(n))c.elevation="Enter the elevation in metres.";else if(n<1200||n>2950)c.elevation="The massif lies between 1200 and 2950 m.";if(!u.aspect)c.aspect="Choose the direction the slope faces.";if(u.type==="avalanche"&&!u.size)c.size="An avalanche needs a size.";if(!u.observer.trim())c.observer="Enter your name so the forecaster can call back.";if(u.notes.trim().length<10)c.notes="Write at least one short sentence.";return c}function ie(u){let c=(e,t)=>`<option value="${p(e)}">${p(t)}</option>`;u.innerHTML=`
    <header class="page-head">
      <div><h1>Observations</h1><p id="obs-count" role="status"></p></div>
      <div class="page-actions"><button type="button" class="button is-quiet" id="obs-refresh">Refresh</button><button type="button" class="button" id="obs-add">${o.plus}Add report</button></div>
    </header>
    <form class="filters" id="obs-filters" role="search" aria-label="Filter reports">
      <fieldset class="types"><legend class="visually-hidden">Report type</legend><div class="chips">
        ${[["","All"],...Object.entries(W)].map(([e,t])=>`<label class="chip"><input type="radio" name="type" value="${e}" ${e?"":"checked"}><span>${e?o[e]:""}${t}</span></label>`).join("")}
      </div></fieldset>
      <label class="field is-inline"><span>Aspect</span><select name="aspect">${c("","Any")}${r.map((e)=>c(e,d[e])).join("")}</select></label>
      <label class="field is-inline"><span>Elevation</span><select name="band">${c("","Any")}${a.map((e,t)=>c(t,`${e.label[0].toUpperCase()}${e.label.slice(1)}`)).join("")}</select></label>
      <label class="field is-search">${o.search}<span class="visually-hidden">Search reports</span><input type="search" name="text" placeholder="Search place, name or note" autocomplete="off"></label>
    </form>
    <div class="split">
      <div class="sheet" id="obs-list" aria-live="off"></div>
      <aside class="sheet detail" id="obs-detail" aria-label="Report details"></aside>
    </div>
    <dialog class="dialog is-sheet" id="obs-modal" aria-label="Report details"></dialog>
    <dialog class="dialog is-wide" id="obs-form-dialog" aria-labelledby="obs-form-title">
      <form id="obs-form" novalidate>
        <h2 id="obs-form-title">Add report</h2>
        <p class="form-alert" id="obs-form-alert" role="alert" hidden></p>
        <div class="form-grid">
          <label class="field"><span>What did you see?</span><select name="type">${c("","Choose")}${Object.entries(W).filter(([e])=>e!=="profile").map(([e,t])=>c(e,t)).join("")}</select><em></em></label>
          <label class="field"><span>Nearest summit</span><select name="landmark">${c("","Choose")}${j.map((e)=>c(e.name,e.name)).join("")}</select><em></em></label>
          <label class="field is-full"><span>Where on the mountain?</span><input name="detail" maxlength="60" placeholder="East face, below the crest" autocomplete="off"><em></em></label>
          <label class="field"><span>Elevation in metres</span><input name="elevation" inputmode="numeric" maxlength="4" placeholder="2350" autocomplete="off"><em></em></label>
          <label class="field"><span>Slope faces</span><select name="aspect">${c("","Choose")}${r.map((e)=>c(e,d[e])).join("")}</select><em></em></label>
          <label class="field" data-only="avalanche"><span>Avalanche size</span><select name="size">${c("","Choose")}${ce.map((e,t)=>c(t+1,e)).join("")}</select><em></em></label>
          <label class="field" data-only="avalanche"><span>Trigger</span><select name="trigger">${xe.map((e)=>c(e,e)).join("")}</select><em></em></label>
          <label class="field is-full"><span>Your name</span><input name="observer" maxlength="40" autocomplete="name"><em></em></label>
          <label class="field is-full"><span>Notes</span><textarea name="notes" rows="3" maxlength="500" placeholder="What happened, how thick, how wide"></textarea><em></em></label>
        </div>
        <div class="dialog-actions"><button type="button" class="button is-quiet" id="obs-cancel">Cancel</button><button class="button">Add report</button></div>
      </form>
    </dialog>`;let n=(e)=>u.querySelector(`#${e}`),w=n("obs-filters"),E=n("obs-form"),z=matchMedia("(max-width: 1023px)"),h=null,C="loading",S=null,x={key:"hour",down:!0},L=0;async function O(){let e=++L;C="loading",k();try{let t=await Re();if(e===L)h=t,C="ready"}catch{if(e===L)C="error"}if(e===L)k()}let U=()=>Object.fromEntries(["type","aspect","band","text"].map((e)=>[e,w.elements[e].value]));function k(){let e=n("obs-list"),t=C==="loading";if(e.setAttribute("aria-busy",t),n("obs-refresh").disabled=t,n("obs-refresh").textContent=t?"Loading":"Refresh",t)return n("obs-count").textContent="Loading reports",e.innerHTML=`<div class="skeleton" aria-hidden="true">${"<i></i>".repeat(9)}</div>`,T(null);if(C==="error")return n("obs-count").textContent="Reports are not up to date",e.innerHTML=`<div class="empty">${o.offline}<h2>Reports did not load</h2><p>There is no connection to the report server. Reports added on this device are safe.</p><button type="button" class="button" data-act="retry">Try again</button></div>`,T(null);let b=Q(h,U()),y=V[x.key]??((l)=>l[x.key]);if(b.sort((l,g)=>{let A=y(l),R=y(g);return(A<R?-1:A>R?1:g.hour-l.hour)*(x.down?-1:1)}),n("obs-count").textContent=b.length===h.length?`${h.length} reports, newest at ${s(i(Math.max(...h.map((l)=>l.hour))))}`:`${b.length} of ${h.length} reports`,!b.length)return e.innerHTML=`<div class="empty">${o.search}<h2>No report matches</h2><p>Nothing was seen with these filters. Widen the aspect or elevation, or clear them all.</p><button type="button" class="button is-quiet" data-act="clear">Clear filters</button></div>`,T(null);if(!b.some((l)=>l.id===S))S=b[0].id;e.innerHTML=`<table class="reports"><caption class="visually-hidden">Field reports. Use the column buttons to sort.</caption>
      <thead><tr>${K.map(([l,g])=>`<th scope="col" ${x.key===l?`aria-sort="${x.down?"descending":"ascending"}"`:""}><button type="button" data-sort="${l}">${g}</button></th>`).join("")}</tr></thead>
      <tbody>${b.map((l)=>`<tr data-id="${p(l.id)}" class="${l.id===S?"is-selected":""}">
        <td class="c-time">${H(i(l.hour))}</td>
        <td class="c-type">${o[l.type]}${W[l.type]}</td>
        <td class="c-place"><button type="button" aria-pressed="${l.id===S}">${p(l.place)}</button></td>
        <td class="c-elevation">${M(l.elevation)}</td>
        <td class="c-aspect">${J(r.indexOf(l.aspect)*45)}${l.aspect}</td>
        <td class="c-size">${l.size?`<span class="size"><span class="visually-hidden">Size </span>${l.size}</span>`:'<span class="none" aria-label="No size">–</span>'}</td>
        <td class="c-observer">${p(l.observer)}</td></tr>`).join("")}</tbody></table>`,T(b.find((l)=>l.id===S))}let P=(e)=>`
    <p class="detail-kind">${o[e.type]}${W[e.type]}, ${H(i(e.hour))}</p>
    <h2>${p(e.place)}</h2>
    <canvas width="640" height="400" role="img" aria-label="Map cut-out around ${p(e.place)}"></canvas>
    <dl class="facts">
      <div><dt>Elevation</dt><dd>${M(e.elevation)}</dd></div>
      <div><dt>Aspect</dt><dd>${d[e.aspect]}</dd></div>
      <div><dt>Grid</dt><dd>${Z(e)}</dd></div>
      ${e.size?`<div><dt>Size</dt><dd>${ce[e.size-1]}</dd></div><div><dt>Trigger</dt><dd>${p(e.trigger)}</dd></div>`:""}
      <div><dt>Observer</dt><dd>${p(e.observer)}</dd></div>
    </dl>
    <p class="detail-notes">${p(e.notes)}</p>
    <div class="detail-actions">
      <a class="button is-quiet" href="#/today/${p(e.id)}">Show on map</a>
      ${e.pit?`<a class="button is-quiet" href="#/profile/${e.pit}">Open snow profile</a>`:""}
      ${e.own?'<button type="button" class="button is-quiet" data-act="delete">Delete report</button>':""}
    </div>`;function T(e){let t=n("obs-detail");if(t.innerHTML=e?P(e):'<p class="detail-none">Choose a report to read its details.</p>',e&&!z.matches)B(t.querySelector("canvas"),e)}function Y(e){let t=n("obs-modal");t.innerHTML=`<button type="button" class="tool modal-close" data-act="close" aria-label="Close">${o.close}</button>${P(e)}`,t.showModal(),B(t.querySelector("canvas"),e)}function _(e,t){S=e,k();let b=h.find((y)=>y.id===e);if(z.matches)Y(b);else if(t)u.querySelector(`tr[data-id="${CSS.escape(e)}"] button`)?.focus({preventScroll:!0})}u.addEventListener("click",(e)=>{let t=e.target.closest("[data-act]")?.dataset.act,b=e.target.closest("[data-sort]")?.dataset.sort,y=e.target.closest("tr[data-id]");if(t==="retry")O();else if(t==="clear")w.reset(),k(),w.elements.text.focus();else if(t==="close")n("obs-modal").close();else if(t==="delete")m("reports",(l)=>{l.added=l.added.filter((g)=>g.id!==S)}),G("Report deleted");else if(b)x={key:b,down:x.key===b?!x.down:b==="hour"||b==="size"||b==="elevation"},k(),u.querySelector(`[data-sort="${b}"]`).focus();else if(y)_(y.dataset.id,!0);else if(e.target.closest("#obs-modal a"))n("obs-modal").close();if(e.target===n("obs-modal"))n("obs-modal").close()}),w.addEventListener("input",()=>{if(C==="ready")k()}),w.addEventListener("submit",(e)=>e.preventDefault()),n("obs-refresh").addEventListener("click",O),z.addEventListener("change",()=>{if(C==="ready")k()}),f((e)=>{if(e!=="reports"&&e!=="reset")return;n("obs-modal").close(),O()});let q=()=>Object.fromEntries(["type","landmark","detail","elevation","aspect","size","trigger","observer","notes"].map((e)=>[e,E.elements[e].value])),N=!1;function D(e){for(let[b,y]of Object.entries({...Object.fromEntries(Object.keys(q()).map((l)=>[l,""])),...e})){let l=E.elements[b],g=l.closest(".field").querySelector("em");if(g.textContent=y,g.id=`obs-error-${b}`,l.toggleAttribute("aria-invalid",Boolean(y)),y)l.setAttribute("aria-invalid","true"),l.setAttribute("aria-describedby",g.id);else l.removeAttribute("aria-describedby")}let t=Object.keys(e).length;n("obs-form-alert").hidden=!t,n("obs-form-alert").textContent=t===1?"One field needs your attention.":`${t} fields need your attention.`}let F=()=>E.querySelectorAll("[data-only]").forEach((e)=>{e.hidden=E.elements.type.value!==e.dataset.only});return n("obs-add").addEventListener("click",()=>{E.reset(),N=!1,D({}),F(),n("obs-form-dialog").showModal()}),n("obs-cancel").addEventListener("click",()=>n("obs-form-dialog").close()),E.addEventListener("input",()=>{if(F(),N)D(I(q()))}),E.addEventListener("submit",(e)=>{e.preventDefault();let t=q(),b=I(t);N=!0,D(b);let y=Object.keys(t).find((A)=>b[A]);if(y)return E.elements[y].focus();let l=t.type==="avalanche",g=`own-${Date.now()}`;S=g,w.reset(),x={key:"hour",down:!0},m("reports",(A)=>A.added.push({id:g,own:!0,hour:Me(v()),type:t.type,place:`${t.landmark}, ${t.detail.trim()}`,elevation:Math.round(Number(t.elevation)),aspect:t.aspect,near:j.find((R)=>R.name===t.landmark).near,...l&&{size:+t.size,trigger:t.trigger},observer:t.observer.trim(),notes:t.notes.trim()})),n("obs-form-dialog").close(),G("Report added")}),O(),{enter(e){if(!e)return;if(S=e,w.reset(),C==="ready")k()},leave(){n("obs-modal").close(),n("obs-form-dialog").close()}}}export{I as checkReport,Q as filterReports,ie as mount};
