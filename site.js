(()=>{try{localStorage.removeItem("sol_no3d");if(/[?&]no3d\b/.test(location.search)){localStorage.setItem("sol_no3d3",String(Date.now()))}if(Date.now()-(+localStorage.getItem("sol_no3d3")||0)<864e5){document.documentElement.classList.add("no3d");addEventListener("DOMContentLoaded",()=>{const m=document.querySelector("main");if(!m)return;const p=document.createElement("p");p.className="try3d";p.innerHTML='You are browsing the shop list. <a href="explore.html?reset3d">Open the 3D walk →</a>';m.insertBefore(p,m.firstChild)})}}catch(e){}
addEventListener("DOMContentLoaded",()=>{
 try{if(!localStorage.getItem("sol_ck")){const d=document.createElement("div");d.className="ck";d.setAttribute("role","region");d.setAttribute("aria-label","Cookie notice");d.innerHTML='<span>We use a little storage on your device to remember your settings, and some shop links are affiliate links. <a href="cookies.html">Cookies and storage</a></span><button type="button">OK</button>';d.querySelector("button").onclick=()=>{try{localStorage.setItem("sol_ck","1")}catch(e){}d.remove()};document.body.appendChild(d)}}catch(e){}
 const q=document.getElementById("q");if(!q)return;const st=document.getElementById("status"),emp=document.getElementById("empty");let cat="";
 const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
 const res=document.getElementById("results");
 if(res){let D=null,ld=null;const hide=[...document.querySelectorAll("[data-home]")];
  const load=()=>ld||(ld=fetch("shops.json").then(r=>r.json()).then(j=>{D=j}));
  const run=()=>{const t=q.value.trim().toLowerCase().split(/\s+/).filter(Boolean);if(!t.length){res.innerHTML="";st.textContent="";emp.hidden=true;hide.forEach(e=>e.hidden=false);return}
   load().then(()=>{const M=D.filter(x=>t.every(w=>x.q.includes(w)));hide.forEach(e=>e.hidden=true);st.textContent=M.length?M.length.toLocaleString("en-GB")+" shop"+(M.length>1?"s":"")+" found"+(M.length>120?" · showing the first 120":""):"";emp.hidden=!!M.length;
    res.innerHTML=M.slice(0,120).map(x=>'<article class="shop"><h3>'+esc(x.n)+'</h3><p class="k">'+esc(x.k)+'</p><p class="ad">'+esc(x.ad)+' · <a href="shops-'+x.a+'.html">'+esc(x.an)+'</a></p><p class="bl">'+esc(x.bl)+'</p><div class="acts"><a class="go" href="'+esc(x.go)+'">See it in 3D</a>'+(x.web?'<a class="web" href="'+esc(x.web)+'" target="_blank" rel="noopener sponsored">Website ↗</a>':'')+'</div></article>').join("")}).catch(()=>{st.textContent="Search is not available right now. Pick a neighbourhood below."})};
  let tm;q.addEventListener("input",()=>{clearTimeout(tm);tm=setTimeout(run,150)});q.addEventListener("focus",()=>{load().catch(()=>{})},{once:true});return}
 const cards=[...document.querySelectorAll(".shop")],secs=[...document.querySelectorAll("[data-area]")];
 const run=()=>{const t=q.value.trim().toLowerCase().split(/\s+/).filter(Boolean);let n=0;for(const c of cards){const ok=(!cat||c.dataset.c===cat)&&t.every(w=>c.dataset.q.includes(w));c.hidden=!ok;if(ok)n++}
  for(const s of secs){const c=s.querySelector(".cnt span");if(c)c.textContent=s.querySelectorAll(".shop:not([hidden])").length}
  st.textContent=(t.length||cat)?(n?n.toLocaleString("en-GB")+" shop"+(n>1?"s":"")+" found":""):"";emp.hidden=!!n};
 let tm;q.addEventListener("input",()=>{clearTimeout(tm);tm=setTimeout(run,120)});
 document.querySelectorAll(".chip").forEach(b=>b.addEventListener("click",()=>{cat=b.dataset.c;document.querySelectorAll(".chip").forEach(x=>x.setAttribute("aria-pressed",String(x===b)));run()}));
});})();