/* 買いたいものリスト 共通スクリプト
   - 小さな道具（エスケープ、金額、日付）
   - iOSの部品：シート、アクションシート、メニュー、トースト、スワイプアクション、検索フィールド、ナビゲーションバー
   - スプレッドシート（Apps Script）との通信と接続設定シート */
(function(){
const $=id=>document.getElementById(id);
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const yen=n=>"¥"+Math.round(n||0).toLocaleString("ja-JP");
const pad=n=>String(n).padStart(2,"0");
const today=()=>{const d=new Date();return d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate())};
const money=v=>+String(v).replace(/[^\d.]/g,"")||0;
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const store={get(k,d){try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const reduced=()=>matchMedia("(prefers-reduced-motion: reduce)").matches;

/* SF Symbols 風のアイコン（線画） */
const I={
 plus:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
 more:'<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="6" cy="12" r="1.8"/><circle cx="12" cy="12" r="1.8"/><circle cx="18" cy="12" r="1.8"/></svg>',
 search:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L21 21"/></svg>',
 xmark:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="currentColor"/><path d="M8.5 8.5l7 7M15.5 8.5l-7 7" stroke="var(--cell)" stroke-width="2" stroke-linecap="round"/></svg>',
 updown:'<svg viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M3.5 4.5L6 2l2.5 2.5M3.5 7.5L6 10l2.5-2.5"/></svg>',
 sort:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 4v16M3.5 7.5L7 4l3.5 3.5M17 20V4M13.5 16.5L17 20l3.5-3.5"/></svg>',
 check:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
 trash:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M10 7V4h4v3M6.5 7l1 13h9l1-13"/></svg>',
 bag:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 8h14l-1 12H6z"/><path d="M9 8V6a3 3 0 016 0v2"/><path d="M9.5 14l2 2 3.5-3.5"/></svg>',
 back:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 14L4 9l5-5"/><path d="M4 9h10a6 6 0 010 12h-3"/></svg>',
 copy:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 00-1-1H5a1 1 0 00-1 1v10a1 1 0 001 1h3"/></svg>',
 sync:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 11a8 8 0 00-14.6-4.5M4 13a8 8 0 0014.6 4.5"/><path d="M5 3v4h4M19 21v-4h-4"/></svg>',
 gear:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 00.3 1.8l.1.1a2 2 0 11-2.8 2.8l-.1-.1a1.7 1.7 0 00-1.8-.3 1.7 1.7 0 00-1 1.5V21a2 2 0 11-4 0v-.1a1.7 1.7 0 00-1.1-1.5 1.7 1.7 0 00-1.8.3l-.1.1a2 2 0 11-2.8-2.8l.1-.1a1.7 1.7 0 00.3-1.8 1.7 1.7 0 00-1.5-1H3a2 2 0 110-4h.1a1.7 1.7 0 001.5-1.1 1.7 1.7 0 00-.3-1.8l-.1-.1a2 2 0 112.8-2.8l.1.1a1.7 1.7 0 001.8.3H9a1.7 1.7 0 001-1.5V3a2 2 0 114 0v.1a1.7 1.7 0 001 1.5 1.7 1.7 0 001.8-.3l.1-.1a2 2 0 112.8 2.8l-.1.1a1.7 1.7 0 00-.3 1.8V9a1.7 1.7 0 001.5 1H21a2 2 0 110 4h-.1a1.7 1.7 0 00-1.5 1z"/></svg>',
 help:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9.5"/><path d="M9.4 9.3a2.7 2.7 0 015.2.9c0 1.8-2.6 2.4-2.6 4"/><circle cx="12" cy="17.2" r=".4" fill="currentColor"/></svg>',
 select:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M8 12.5l3 3 5-6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
 reorder:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg>',
 chev:'<svg class="chev" viewBox="0 0 8 13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1.5 1.5L6.5 6.5L1.5 11.5"/></svg>',
 cart:'<svg viewBox="0 0 28 28" fill="currentColor"><path d="M3 4.5h3.2l2.6 12.2c.2.9 1 1.5 1.9 1.5h10.6c.9 0 1.7-.6 1.9-1.5L25 8.5H8.1" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/><circle cx="11" cy="22.5" r="2"/><circle cx="21" cy="22.5" r="2"/></svg>',
 cartF:'<svg viewBox="0 0 28 28" fill="currentColor"><path d="M3 4.5h3.2l2.6 12.2c.2.9 1 1.5 1.9 1.5h10.6c.9 0 1.7-.6 1.9-1.5L25 8.5H8.1z" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/><circle cx="11" cy="22.5" r="2"/><circle cx="21" cy="22.5" r="2"/></svg>',
 bagT:'<svg viewBox="0 0 28 28" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 9h18l-1.3 15H6.3z"/><path d="M10 9V7.5a4 4 0 018 0V9"/><path d="M10.5 16.5l2.5 2.5 4.5-4.5"/></svg>',
 bagF:'<svg viewBox="0 0 28 28"><path d="M5 9h18l-1.3 15H6.3z" fill="currentColor" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/><path d="M10 9V7.5a4 4 0 018 0V9" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/><path d="M10.5 16.5l2.5 2.5 4.5-4.5" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>'
};

/* ---- ナビゲーションバー：大きいタイトルが隠れたら小さいタイトルを出す ---- */
function navbar(){
 const nb=document.querySelector(".navbar"),h=document.querySelector("h1.large");if(!nb||!h)return;
 const f=()=>nb.classList.toggle("scrolled",h.getBoundingClientRect().bottom<nb.getBoundingClientRect().bottom+4);
 addEventListener("scroll",f,{passive:true});f();
}

/* ---- 検索フィールド（入力中に絞り込み、末尾にクリアボタン） ---- */
function searchField(input,onChange){
 const clr=input.parentNode.querySelector(".clr");
 const sync=()=>clr.classList.toggle("on",!!input.value);
 input.addEventListener("input",()=>{sync();onChange(input.value)});
 clr.addEventListener("click",()=>{input.value="";sync();onChange("");input.focus()});
 sync();return sync;
}

/* ---- トースト ---- */
let tt=null,tFn=null;
function toast(msg,label,fn){
 let t=$("toast");if(!t){t=document.createElement("div");t.id="toast";t.className="toast";t.setAttribute("role","status");t.innerHTML='<span></span><button type="button"></button>';document.body.appendChild(t);
  t.querySelector("button").onclick=()=>{const f=tFn;tFn=null;t.classList.remove("on");if(f)f()}}
 t.firstChild.textContent=msg;t.querySelector("button").textContent=fn?label:"";tFn=fn||null;
 t.classList.add("on");clearTimeout(tt);tt=setTimeout(()=>t.classList.remove("on"),fn?5000:2500);
}

/* ---- アクションシート（確認・選択肢）→ 選んだ値 or null ---- */
function actionSheet(title,actions){
 return new Promise(res=>{
  const sc=document.createElement("div");sc.className="ascrim";
  const a=document.createElement("div");a.className="asheet";a.setAttribute("role","dialog");a.setAttribute("aria-modal","true");if(title)a.setAttribute("aria-label",title);
  a.innerHTML=`<div class="grp">${title?`<div class="t">${esc(title)}</div>`:""}${actions.map((x,i)=>`<button type="button" data-i="${i}" class="${x.destructive?"red":""}">${esc(x.label)}</button>`).join("")}</div><div class="grp"><button type="button" class="cancel" data-i="-1">キャンセル</button></div>`;
  document.body.append(sc,a);requestAnimationFrame(()=>{sc.classList.add("on");a.classList.add("on")});
  const done=v=>{sc.classList.remove("on");a.classList.remove("on");removeEventListener("keydown",key);setTimeout(()=>{sc.remove();a.remove()},300);res(v)};
  const key=e=>{if(e.key==="Escape")done(null)};addEventListener("keydown",key);
  sc.onclick=()=>done(null);
  a.onclick=e=>{const b=e.target.closest("button");if(!b)return;const i=+b.dataset.i;done(i<0?null:actions[i].value)};
  setTimeout(()=>a.querySelector("button")?.focus(),50);
 });
}

/* ---- メニュー（プルダウン）。items: {label, value, checked, icon, destructive, disabled} / "gap" ---- */
function menu(anchor,items){
 return new Promise(res=>{
  const m=document.createElement("div");m.className="menu";m.setAttribute("role","menu");
  const mk=document.createElement("div");mk.className="menu-mask";
  m.innerHTML=items.map((x,i)=>x==="gap"?'<div class="gap"></div>':`<button type="button" role="${x.checked!=null?"menuitemcheckbox":"menuitem"}" ${x.checked!=null?`aria-checked="${!!x.checked}"`:""} data-i="${i}" class="${x.destructive?"red":""}" ${x.disabled?"disabled":""}>${x.checked!=null?`<span class="ck">${x.checked?I.check:""}</span>`:""}<span>${esc(x.label)}</span>${x.icon?`<span class="ic">${I[x.icon]}</span>`:""}</button>`).join("");
  document.body.append(mk,m);
  const r=anchor.getBoundingClientRect(),W=innerWidth,H=innerHeight,mw=m.offsetWidth,mh=m.offsetHeight;
  let left=Math.min(Math.max(12,r.right-mw),W-mw-12);if(r.left+mw<W-12&&r.left<W/2)left=Math.max(12,r.left);
  const below=r.bottom+6+mh<H-12;m.style.left=left+"px";m.style.top=(below?r.bottom+6:Math.max(12,r.top-6-mh))+"px";
  m.style.transformOrigin=(left>W/2-mw/2?"right ":"left ")+(below?"top":"bottom");
  const done=v=>{m.remove();mk.remove();removeEventListener("keydown",key);anchor.focus?.();res(v)};
  const key=e=>{if(e.key==="Escape")done(null)};addEventListener("keydown",key);
  mk.onclick=()=>done(null);
  m.onclick=e=>{const b=e.target.closest("button");if(!b)return;done(items[+b.dataset.i].value)};
  m.querySelector("button:not([disabled])")?.focus();
 });
}

/* ---- シート：グラバー、キャンセル／完了、下へスワイプで閉じる、未保存の確認 ---- */
let openSheet=null;
function sheet(el,{isDirty=()=>false,onClose=()=>{}}={}){
 let sc=document.querySelector(".scrim");if(!sc){sc=document.createElement("div");sc.className="scrim";document.body.appendChild(sc)}
 const api={el,open(){if(openSheet&&openSheet!==api)openSheet.close(true);openSheet=api;sc.classList.add("on");el.classList.add("on");el.setAttribute("aria-hidden","false");el.querySelector(".sb").scrollTop=0;document.documentElement.style.overflow="hidden"},
  async close(force){if(!force&&isDirty()){const v=await actionSheet("変更を破棄しますか？",[{label:"変更を破棄",value:1,destructive:true}]);if(!v){api.open();return false}}
   el.classList.remove("on");el.style.transform="";sc.classList.remove("on");el.setAttribute("aria-hidden","true");if(openSheet===api)openSheet=null;document.documentElement.style.overflow="";onClose();return true},
  get isOpen(){return el.classList.contains("on")}};
 el.setAttribute("role","dialog");el.setAttribute("aria-modal","true");el.setAttribute("aria-hidden","true");
 sc.addEventListener("click",()=>{if(openSheet===api)api.close()});
 // 下へスワイプで閉じる（グラバーとヘッダー部分）
 let y0=null,dy=0;
 const start=e=>{if(e.target.closest("button"))return;y0=e.clientY;dy=0;el.classList.add("drag");e.target.setPointerCapture?.(e.pointerId)};
 const move=e=>{if(y0==null)return;dy=Math.max(0,e.clientY-y0);el.style.transform=`translateY(${dy}px)`};
 const end=()=>{if(y0==null)return;y0=null;el.classList.remove("drag");if(dy>110){api.close().then(ok=>{if(!ok)el.style.transform=""})}else el.style.transform=""};
 for(const h of el.querySelectorAll(".grab,.sh")){h.addEventListener("pointerdown",start);h.addEventListener("pointermove",move);h.addEventListener("pointerup",end);h.addEventListener("pointercancel",end)}
 // グラバーはタップでも閉じられる（キーボード・VoiceOver用）
 const g=el.querySelector(".grab");if(g){g.setAttribute("role","button");g.setAttribute("tabindex","0");g.setAttribute("aria-label","シートを閉じる");g.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();api.close()}})}
 return api;
}
addEventListener("keydown",e=>{if(e.key==="Escape"&&openSheet&&!document.querySelector(".asheet,.menu"))openSheet.close()});

/* ---- スワイプアクション（行を左へスワイプすると末尾にボタン） ---- */
function swipeRows(container,{onTap}){
 let cur=null,sx=0,sy=0,dx=0,mode=null,open=null,suppress=false;
 const W=el=>el.querySelector(".acts")?.offsetWidth||0;
 const closeOpen=()=>{if(open){const o=open;o.querySelector(".main").style.transform="";open=null;setTimeout(()=>{if(open!==o)o.classList.remove("sw")},260)}};
 container.addEventListener("pointerdown",e=>{
  if(e.pointerType==="mouse"&&e.button!==0)return;
  const li=e.target.closest(".li");if(!li||e.target.closest(".acts,select,.grip"))return;
  if(open&&open!==li){closeOpen()}
  cur=li;sx=e.clientX;sy=e.clientY;dx=0;mode=null;
 });
 container.addEventListener("pointermove",e=>{
  if(!cur||document.body.classList.contains("selmode")||document.body.classList.contains("editmode"))return;
  const mx=e.clientX-sx,my=e.clientY-sy;
  if(!mode){if(Math.abs(mx)>8&&Math.abs(mx)>Math.abs(my))mode="x";else if(Math.abs(my)>8)mode="y";}
  if(mode!=="x")return;
  cur.classList.add("dragging","sw");const base=open===cur?-W(cur):0;dx=Math.min(0,Math.max(-W(cur)-40,base+mx));
  cur.querySelector(".main").style.transform=`translateX(${dx}px)`;
 });
 const up=e=>{
  if(!cur)return;const li=cur;cur=null;li.classList.remove("dragging");
  if(mode==="x"){const w=W(li);if(dx<-w/2){li.querySelector(".main").style.transform=`translateX(${-w}px)`;open=li}else{li.querySelector(".main").style.transform="";if(open===li)open=null;setTimeout(()=>{if(open!==li)li.classList.remove("sw")},260)}
   const stop=ev=>{ev.stopPropagation();ev.preventDefault()};li.addEventListener("click",stop,{capture:true,once:true});setTimeout(()=>li.removeEventListener("click",stop,{capture:true}),0);return}
  if(mode==null&&e.type==="pointerup"&&open){closeOpen();suppress=true}
 };
 container.addEventListener("pointerup",up);container.addEventListener("pointercancel",up);
 container.addEventListener("click",e=>{
  const a=e.target.closest(".acts button");if(a){const li=a.closest(".li");closeOpen();onTap(li.dataset.id,a.dataset.act);return}
  if(suppress){suppress=false;return}
  const m=e.target.closest(".li .main");if(!m||e.target.closest("select,.grip"))return;
  onTap(m.closest(".li").dataset.id,"open");
 });
 addEventListener("scroll",()=>{if(open)closeOpen()},{passive:true});
 return {closeOpen};
}

/* ---- クリップボード ---- */
async function copyText(t){
 try{await navigator.clipboard.writeText(t);return true}catch(e){}
 const ta=document.createElement("textarea");ta.value=t;ta.setAttribute("readonly","");ta.style.cssText="position:fixed;top:0;left:0;opacity:0";document.body.appendChild(ta);
 ta.select();ta.setSelectionRange(0,t.length);let ok=false;try{ok=document.execCommand("copy")}catch(e){}ta.remove();return ok;
}

/* ---- スプレッドシートとの通信 ---- */
const cfg=Object.assign({url:"",token:""},store.get("wl_cfg",{}));
async function api(body){
 const r=body?await fetch(cfg.url,{method:"POST",headers:{"Content-Type":"text/plain;charset=utf-8"},body:JSON.stringify({token:cfg.token,...body})})
  :await fetch(cfg.url+(cfg.url.includes("?")?"&":"?")+"token="+encodeURIComponent(cfg.token)+"&t="+Date.now());
 let j;try{j=await r.json()}catch(e){throw new Error("format")}
 if(!j||!j.ok)throw new Error(j&&j.error||"format");return j;
}
const errText=e=>e.message==="token"?"合言葉が違います":e.message==="format"?"URLが正しくないようです":"通信できませんでした";

/* 接続設定シート（どちらのページからも開ける） */
let setupSheet=null;
function openSetup(onConnected){
 if(!setupSheet){
  const el=document.createElement("section");el.className="sheet";el.id="setupSheet";el.setAttribute("aria-labelledby","setupTtl");
  el.innerHTML=`<div class="grab"><i></i></div><div class="sh"><span class="l"><button type="button" class="bb" id="s_cancel">キャンセル</button></span><h2 id="setupTtl">接続設定</h2><span class="r"><button type="button" class="bb prom" id="s_ok">接続</button></span></div>
  <div class="sb"><form id="sform" autocomplete="off">
   <div class="sec-h" style="padding-top:12px">スプレッドシート（Apps Script）</div>
   <div class="list"><div class="fl"><label for="s_url">URL</label><input id="s_url" type="url" inputmode="url" autocapitalize="off" spellcheck="false" placeholder="https://script.google.com/…/exec"><button type="button" class="clr" aria-label="消去">${I.xmark}</button></div>
   <div class="fl"><label for="s_tok">合言葉</label><input id="s_tok" autocapitalize="off" spellcheck="false" placeholder="setupTokenで表示された文字列"><button type="button" class="clr" aria-label="消去">${I.xmark}</button></div></div>
   <div class="sec-f" id="s_msg">Apps Scriptで発行した「ウェブアプリのURL」と合言葉を入れてください。</div>
   <button type="submit" hidden></button></form></div>`;
  document.body.appendChild(el);
  let init="";
  setupSheet=sheet(el,{isDirty:()=>($("s_url").value+"\u0001"+$("s_tok").value)!==init});
  setupSheet.reset=()=>{$("s_url").value=cfg.url;$("s_tok").value=cfg.token;init=cfg.url+"\u0001"+cfg.token;$("s_msg").textContent="Apps Scriptで発行した「ウェブアプリのURL」と合言葉を入れてください。";$("s_msg").style.color="";for(const i of el.querySelectorAll(".fl input"))i.dispatchEvent(new Event("input"))};
  for(const inp of el.querySelectorAll(".fl input")){const c=inp.parentNode.querySelector(".clr");const s=()=>c.classList.toggle("on",!!inp.value);inp.addEventListener("input",s);c.onclick=()=>{inp.value="";s();inp.focus()}}
  $("s_cancel").onclick=()=>setupSheet.close();
  const submit=async()=>{
   const url=$("s_url").value.trim(),token=$("s_tok").value.trim(),m=$("s_msg");
   const bad=t=>{m.textContent=t;m.style.color="var(--red)"};
   if(!/^https:\/\/script\.google\.com\/.+\/exec/.test(url))return bad("「https://script.google.com/…/exec」の形のURLを入れてください。");
   if(!token)return bad("合言葉を入れてください。");
   m.textContent="接続を確認しています…";m.style.color="";$("s_ok").disabled=true;
   const old={...cfg};Object.assign(cfg,{url,token});
   try{const j=await api();store.set("wl_cfg",cfg);init=url+"\u0001"+token;await setupSheet.close(true);setupSheet.cb&&setupSheet.cb(j)}
   catch(x){Object.assign(cfg,old);bad("接続できませんでした："+errText(x))}
   $("s_ok").disabled=false;
  };
  $("s_ok").onclick=submit;$("sform").onsubmit=e=>{e.preventDefault();submit()};
 }
 setupSheet.cb=onConnected;setupSheet.reset();setupSheet.open();setTimeout(()=>$("s_url").focus(),350);
}

/* タブバーのリンク：移動の前に保存を済ませる */
function tabbar(settle){
 for(const a of document.querySelectorAll(".tabbar a:not([aria-current])"))a.addEventListener("click",async e=>{e.preventDefault();await settle();location.href=a.href});
}

if("serviceWorker" in navigator)navigator.serviceWorker.register("sw.js",{updateViaCache:"none"}).then(r=>r.update()).catch(()=>{});

/* 1行入力だが長い文字は折り返して全文を見せる欄（textarea rows=1） */
function fitLine(el){el.style.height="auto";el.style.height=el.scrollHeight+"px"}
function oneLine(el,next){
 el.addEventListener("keydown",e=>{if(e.key==="Enter"&&!e.isComposing){e.preventDefault();next&&next.focus()}});
 el.addEventListener("input",()=>{if(/[\r\n]/.test(el.value)){const p=el.selectionStart;el.value=el.value.replace(/[\r\n]+/g," ");el.setSelectionRange(p,p)}fitLine(el)});
 addEventListener("resize",()=>fitLine(el));
}
window.WL={fitLine,oneLine,$,esc,yen,pad,today,money,uid,store,reduced,I,navbar,searchField,toast,actionSheet,menu,sheet,swipeRows,copyText,cfg,api,errText,openSetup,tabbar};
})();
