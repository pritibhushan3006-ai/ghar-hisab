"use strict";
/** Ghar Hisaab - UI layer: state, rendering and events. Pure logic lives in logic.js, strings in i18n.js. */
const K="ghar-hisaab-v1",$=function(i){return document.getElementById(i)};
let S={lang:(navigator.language||"en").slice(0,2),people:[],exp:[]},warn=false,armed=null,op={};
if(!T[S.lang])S.lang="en";
try{const r=localStorage.getItem(K);if(r){const o=JSON.parse(r);if(o&&Array.isArray(o.people)&&Array.isArray(o.exp)){S=o;if(!T[S.lang])S.lang="en"}}}catch(e){warn=true}
function save(){try{localStorage.setItem(K,JSON.stringify(S))}catch(e){warn=true;sw()}}
function t(k){return T[S.lang][k]}
function toast(m){const e=$("toast");e.textContent=m;e.classList.remove("hide");clearTimeout(toast.h);toast.h=setTimeout(function(){e.classList.add("hide")},1800)}
function sw(){const e=$("warn");e.textContent=t("ws");e.classList.toggle("hide",!warn)}
function tr(){document.documentElement.lang=S.lang;document.querySelectorAll("[data-t]").forEach(function(e){e.textContent=t(e.dataset.t)});
 $("kcat").innerHTML=t("cats").map(function(c,i){return'<option value="'+i+'">'+c+"</option>"}).join("");$("lang").value=S.lang;sw()}
function tab(id){armed=null;wa=false;$("bwipe").textContent=t("wipe");rU();rK();["u","k","s","b"].forEach(function(x){$(x).classList.toggle("hide",x!==id)});
 document.querySelectorAll("nav button").forEach(function(b){b.setAttribute("aria-selected",b.dataset.tab===id);b.tabIndex=b.dataset.tab===id?0:-1})}
function addU(sign){const n=$("un").value.trim().replace(/\s+/g," "),a=amt($("ua").value);
 if(!n){$("ue").textContent=t("eN");return}if(a===null){$("ue").textContent=t("eA");return}const ph=$("up").value.replace(/\D/g,"");if($("up").value.trim()&&!validPhone(ph)){$("ue").textContent=t("eT");return}$("ue").textContent="";
 let p=S.people.find(function(x){return x.n.toLowerCase()===n.toLowerCase()});if(!p){p={id:uid(),n:n,tx:[]};S.people.push(p)}
 if(ph)p.ph=normPhone(ph);p.tx.push({id:uid(),a:sign*a,o:$("uo").value.trim(),d:today(),u:sign>0?$("ud").value:""});save();$("ua").value="";$("uo").value="";$("ud").value="";$("up").value="";toast(t("ok"));rU()}
function wl(p,b){return"https://wa.me/"+(p.ph||"")+"?text="+encodeURIComponent(t("rm")(p.n,new Intl.NumberFormat("en-IN",{maximumFractionDigits:2}).format(b)))}
function rA(){const L=S.people.map(function(p){return{p:p,b:bal(p),n:od(p)}}).filter(function(x){return x.n>0}).sort(function(a,b){return b.b-a.b});$("al").innerHTML=L.length?'<div class="alert"><b>🔔 '+t("al1")+" ("+L.length+")</b>"+L.map(function(x){return'<div class="item"><span><b>'+esc(x.p.n)+"</b> • "+fm(x.b)+"<br><small>"+x.n+" "+t("days")+'</small></span><a class="btn" target="_blank" rel="noopener" href="'+wl(x.p,x.b)+'">📤 '+t("send")+"</a></div>"}).join("")+"</div>":""}
function rU(){rA();let net=0;S.people.forEach(function(p){net+=bal(p)});net=Math.round(net*100)/100;
 $("net").innerHTML=net===0?t("settled"):'<span class="'+(net>0?"pos":"neg")+'">'+fm(net)+"</span> <span class='mut'>"+(net>0?t("owes"):t("youowe"))+"</span>";
 $("pl").innerHTML=S.people.map(function(p){return'<option value="'+esc(p.n)+'">'}).join("");
 const L=S.people.slice().sort(function(a,b){return Math.abs(bal(b))-Math.abs(bal(a))});
 $("ul").innerHTML=L.length?L.map(function(p){const b=bal(p);let h='<div class="card"><div class="item flat"><b>'+esc(p.n)+'</b><span class="big '+(b>0?"pos":b<0?"neg":"")+'">'+(b===0?t("settled"):fm(b))+"</span></div>";
  if(b!==0)h+='<div class="mut">'+(b>0?t("owes"):t("youowe"))+"</div>";
  if(b>0)h+='<div class="row"><a class="btn" target="_blank" rel="noopener" href="'+wl(p,b)+'">💬 '+t("remind")+'</a><button data-cm="'+p.id+'" aria-label="Copy" class="ic">📋</button></div>';
  h+="<details data-p=\""+p.id+"\""+(op[p.id]?" open":"")+"><summary>"+p.tx.length+" ▾</summary>"+p.tx.slice().reverse().map(function(x){return'<div class="item"><span>'+(x.a>0?"↑ ":"↓ ")+fm(x.a)+' <span class="mut">'+esc(x.o)+" "+x.d+'</span></span><button class="bad" data-dt="'+p.id+"|"+x.id+'" aria-label="'+(armed===x.id?t("sure"):t("del"))+" "+fm(x.a)+'">'+(armed===x.id?t("sure"):t("del"))+"</button></div>"}).join("")+"</details></div>";return h}).join(""):'<p class="mut">'+t("none")+"</p>"}
function rK(){const ms=Array.from(new Set(S.exp.map(function(e){return e.d.slice(0,7)}).concat(today().slice(0,7)))).sort().reverse(),sel=$("km"),m=(ms.indexOf(sel.value)>=0?sel.value:ms[0]);sel.innerHTML=ms.map(function(x){return'<option value="'+x+'"'+(x===m?" selected":"")+'>'+x+'</option>'}).join("");const L=S.exp.filter(function(e){return e.d.slice(0,7)===m}).sort(function(a,b){return a.d<b.d?1:-1}),cats=t("cats"),tot=L.reduce(function(a,e){return a+e.a},0),by=cats.map(function(_,i){return L.filter(function(e){return e.c===i}).reduce(function(a,e){return a+e.a},0)});
 $("kt").textContent=fm(tot);$("kc").innerHTML=by.map(function(v,i){return v>0?'<div class="cat"><span class="mut">'+cats[i]+"</span> <b>"+fm(v)+'</b><progress class="bar" max="100" value="'+Math.round(v/tot*100)+'" aria-label="'+cats[i]+'"></progress></div>':""}).join("");
 $("kl").innerHTML=L.length?L.map(function(e){return'<div class="item"><span>'+cats[e.c]+" • <b>"+fm(e.a)+'</b><br><span class="mut">'+esc(e.o)+" "+e.d+'</span></span><button class="bad" data-de="'+e.id+'" aria-label="'+(armed===e.id?t("sure"):t("del"))+" "+fm(e.a)+'">'+(armed===e.id?t("sure"):t("del"))+"</button></div>"}).join(""):'<p class="mut">'+t("none")+"</p>"}
function rS(){const b=amt($("sb").value),n=parseInt($("sp").value,10);$("se").textContent="";$("sx").textContent="";$("sr").textContent="—";
 if(!$("sb").value)return;
 if(b===null){$("se").textContent=t("eA");return}
 if(!(n>=1&&n<=500)){$("se").textContent=t("eP");return}
 const r=splitBill(b,n);$("sr").textContent=fm(r.each);if(r.rounded)$("sx").textContent="≈ ₹"+r.up+" × "+n+" — "+t("rem")+" "+fm(r.total)}
function cp(s){if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(s).then(function(){toast(t("copied"))},fb)}else fb();function fb(){const a=$("bt");a.focus();a.select();try{document.execCommand("copy");toast(t("copied"))}catch(e){}}}
function bs(){$("bt").value=JSON.stringify({people:S.people,exp:S.exp})}
document.querySelectorAll("nav button").forEach(function(b){b.onclick=function(){tab(b.dataset.tab)}});
$("lang").onchange=function(){S.lang=this.value;save();tr();rU();rK();rS()};
$("ug").onclick=function(){addU(1)};$("ut").onclick=function(){addU(-1)};
$("kadd").onclick=function(){const a=amt($("ka").value);if(a===null){$("ke").textContent=t("eA");return}$("ke").textContent="";S.exp.push({id:uid(),a:a,c:+$("kcat").value,o:$("ko").value.trim(),d:today()});save();$("ka").value="";$("ko").value="";toast(t("ok"));rK()};
$("ul").addEventListener("toggle",function(e){const d=e.target;if(d.dataset&&d.dataset.p)op[d.dataset.p]=d.open},true);
$("ul").onclick=function(ev){const c=ev.target.closest("[data-cm]");if(c){const p=S.people.find(function(x){return x.id===c.dataset.cm});if(p)cp(t("rm")(p.n,new Intl.NumberFormat("en-IN",{maximumFractionDigits:2}).format(bal(p))));return}const b=ev.target.closest("[data-dt]");if(!b)return;const q=b.dataset.dt.split("|");if(armed!==q[1]){armed=q[1];rU();return}
 const p=S.people.find(function(x){return x.id===q[0]});if(p){p.tx=p.tx.filter(function(x){return x.id!==q[1]});if(!p.tx.length)S.people=S.people.filter(function(x){return x!==p})}armed=null;save();rU()};
$("kl").onclick=function(ev){const b=ev.target.closest("[data-de]");if(!b)return;const i=b.dataset.de;if(armed!==i){armed=i;rK();return}S.exp=S.exp.filter(function(x){return x.id!==i});armed=null;save();rK()};
$("sb").oninput=rS;$("sp").oninput=rS;$("km").onchange=rK;
$("bshow").onclick=bs;$("bcopy").onclick=function(){bs();cp($("bt").value)};
$("brest").onclick=function(){const o=Logic.sanitize($("bt").value);if(!o){$("be").textContent=t("bad");return}S.people=o.people;S.exp=o.exp;save();$("be").textContent="";toast(t("ok"));rU();rK()};
let wa=false;$("bwipe").onclick=function(){if(!wa){wa=true;this.textContent=t("sure");return}wa=false;this.textContent=t("wipe");S.people=[];S.exp=[];save();$("bt").value="";rU();rK()};
tr();tab("u");rU();rK();
// Keyboard support for the tab bar: arrows, Home, End
document.querySelector("nav").addEventListener("keydown",function(e){const bs=Array.from(document.querySelectorAll("nav button")),i=bs.indexOf(document.activeElement);if(i<0)return;let j=null;
 if(e.key==="ArrowRight")j=i+1;else if(e.key==="ArrowLeft")j=i-1;else if(e.key==="Home")j=0;else if(e.key==="End")j=bs.length-1;
 if(j===null)return;j=(j+bs.length)%bs.length;e.preventDefault();bs[j].focus();tab(bs[j].dataset.tab)});

