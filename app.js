const $ = (s, root=document) => root.querySelector(s);
const $$ = (s, root=document) => [...root.querySelectorAll(s)];
const STORAGE_KEY = "settleit-v1";
const seed = [
 {id:"d1",question:"Is pineapple on pizza actually good?",a:"Team pineapple",b:"Keep fruit off pizza",category:"Food",votesA:786,votesB:402,comments:[["SliceOfLife","Sweet + salty is elite."],["NoPineapple","Fruit salad belongs elsewhere."]],created:"Today",voted:null},
 {id:"d2",question:"Who should text first after a first date?",a:"Whoever had more fun",b:"The person who asked",category:"Relationships",votesA:521,votesB:488,comments:[["MayaSays","If you want to talk, just text." ]],created:"Today",voted:null},
 {id:"d3",question:"Is a hot dog a sandwich?",a:"Yes. Bread + filling.",b:"Absolutely not.",category:"Just for fun",votesA:931,votesB:1104,comments:[],created:"Today",voted:null},
 {id:"d4",question:"Is being five minutes late still being on time?",a:"Five minutes is fine",b:"On time means on time",category:"Life",votesA:214,votesB:692,comments:[],created:"Today",voted:null},
 {id:"d5",question:"Should couples share phone passwords?",a:"Yes, total transparency",b:"Privacy is healthy",category:"Relationships",votesA:344,votesB:710,comments:[],created:"Today",voted:null},
 {id:"d6",question:"Are voice notes better than texting?",a:"Voice notes, always",b:"Just send a text",category:"Just for fun",votesA:433,votesB:391,comments:[],created:"Today",voted:null}
];
let state = load();
let activeId = null;
function load(){
 try { const x=JSON.parse(localStorage.getItem(STORAGE_KEY)); if(x && Array.isArray(x.debates)) return {...x}; } catch(e){}
 return {debates:seed,coins:120,tokens:5,points:0,votes:0,created:0,lastCheckin:null,adDemoCount:0};
}
function save(){localStorage.setItem(STORAGE_KEY,JSON.stringify(state));}
function toast(msg){const t=$("#toast");t.textContent=msg;t.classList.add("show");clearTimeout(toast.timer);toast.timer=setTimeout(()=>t.classList.remove("show"),2300);}
function fmt(n){return n>=1000?(n/1000).toFixed(1)+"k":String(n);}
function total(d){return d.votesA+d.votesB;}
function pct(d){const t=total(d)||1;return Math.round(d.votesA/t*100);}
function card(d){
 const p=pct(d), t=total(d), voted=d.voted!==null;
 return `<article class="debate-card" data-id="${d.id}">
  <div class="card-meta"><span class="category">${esc(d.category)}</span><span>◉ ${fmt(t)} votes · ${esc(d.created||"Today")}</span></div>
  <h3>${esc(d.question)}</h3>
  <div class="versus"><div class="side side-a"><b>${esc(d.a)}</b><small>${p}% support</small></div><div class="vs">VS</div><div class="side side-b"><b>${esc(d.b)}</b><small>${100-p}% support</small></div></div>
  <div class="vote-bar"><div class="vote-a" style="width:${p}%"></div><div class="vote-b" style="width:${100-p}%"></div></div>
  <div class="vote-labels"><span>${fmt(d.votesA)} votes</span><span>${fmt(d.votesB)} votes</span></div>
  <div class="card-footer"><span>💬 ${d.comments.length} comments</span><div class="card-actions"><button class="mini-btn ${voted?"voted":""}" data-action="vote" data-id="${d.id}">${voted?"✓ Voted":"Vote"}</button><button class="mini-btn" data-action="open" data-id="${d.id}">Discuss ↗</button></div></div>
 </article>`;
}
function esc(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function render(){
 const list=$("#debateList"), trend=$("#trendingList");
 list.innerHTML=state.debates.map(card).join("")||'<div class="empty">No debates yet. Start the first one!</div>';
 trend.innerHTML=[...state.debates].sort((a,b)=>total(b)-total(a)).map(card).join("");
 $("#coinBalance").textContent=state.coins;$("#walletCoins").textContent=state.coins;
 $("#debateCount").textContent=String(state.debates.length).padStart(2,"0");
 $("#voteCount").textContent=fmt(state.debates.reduce((n,d)=>n+total(d),0));
 $("#yourPoints").innerHTML=`${state.points} <small>VP</small>`;
 $("#profileVotes").textContent=state.votes;$("#profileVP").textContent=state.points;$("#profileCreated").textContent=state.created;
}
function showView(view){
 $$(".view").forEach(v=>v.classList.add("hidden"));
 $("#"+view+"View").classList.remove("hidden");
 $$(".tab").forEach(b=>b.classList.toggle("active",b.dataset.view===view));
 $$(".bottom-item").forEach(b=>b.classList.toggle("selected",b.dataset.view===view));
}
function openDialog(id){$("#"+id).showModal();}
function closeDialog(id){$("#"+id).close();}
function checkin(){
 // Use the visitor's local calendar day, not UTC, for daily claims.
 const now=new Date();
 const today=[now.getFullYear(),String(now.getMonth()+1).padStart(2,"0"),String(now.getDate()).padStart(2,"0")].join("-");
 if(state.lastCheckin===today){toast("You've already claimed today's reward.");return;}
 state.lastCheckin=today;
 state.coins=(Number(state.coins)||0)+5;
 state.points=(Number(state.points)||0)+5;
 save();render();toast("Daily reward claimed: +5 Settle Coins!");
}
function watchAd(){
 // Demonstration only: never represent this as a real ad impression.
 if(state.adDemoCount>=5){toast("Demo ad limit reached for today.");return;}
 state.adDemoCount++;state.tokens+=3;state.coins+=3;save();render();
 toast("Demo reward granted: +3 bonus tokens!");
}
function openDetail(id){
 const d=state.debates.find(x=>x.id===id);if(!d)return;activeId=id;
 const p=pct(d), voted=d.voted!==null;
 $("#detailContent").innerHTML=`<div class="detail-inner">
  <div class="modal-head"><span class="category">${esc(d.category)}</span><button class="close-btn" id="closeDetail">×</button></div>
  <span class="eyebrow">THE QUESTION</span><h2>${esc(d.question)}</h2>
  ${voted?`<p class="muted tiny">Your vote is in. Community verdict so far:</p><div class="vote-bar"><div class="vote-a" style="width:${p}%"></div><div class="vote-b" style="width:${100-p}%"></div></div><div class="vote-labels"><b>${p}% ${esc(d.a)}</b><b>${100-p}% ${esc(d.b)}</b></div>`:
  `<p class="muted tiny">Pick your side. One vote per person in this demo.</p><button class="vote-choice" data-pick="A">🟣 ${esc(d.a)}<small>Tap to cast your vote</small></button><button class="vote-choice" data-pick="B">💗 ${esc(d.b)}<small>Tap to cast your vote</small></button>`}
  <div class="section-heading"><div><span class="eyebrow">THE COURTROOM</span><h2>Make your case.</h2></div></div>
  <div class="comment-list">${d.comments.map(c=>`<div class="comment"><b>${esc(c[0])}</b>${esc(c[1])}</div>`).join("")||'<p class="muted tiny">No comments yet. Start the conversation.</p>'}</div>
  <form class="comment-form" id="commentForm"><input id="commentInput" maxlength="240" placeholder="Add a respectful take…" required><button>Post</button></form>
  <p class="tiny muted">Be kind. Debate ideas, not people. Results are community opinion, not an objective ruling.</p>
 </div>`;
 openDialog("detailDialog");
}
function vote(id,side){
 const d=state.debates.find(x=>x.id===id);if(!d||d.voted!==null){toast("You've already voted in this debate.");return;}
 d.voted=side;if(side==="A")d.votesA++;else d.votesB++;
 state.votes++;state.points+=10;state.tokens=Math.max(0,state.tokens-1);
 save();render();openDetail(id);toast("Vote counted! +10 Verdict Points.");
}
function shareText(d){
 return `Settle this: "${d.question}"\n${d.a} vs. ${d.b}\nCast your vote on SETTLE IT!`;
}
async function shareDebate(id){
 const d=state.debates.find(x=>x.id===id);if(!d)return;
 const url=location.href.split("#")[0]+"#debate="+encodeURIComponent(id);
 try{if(navigator.share){await navigator.share({title:"SETTLE IT",text:shareText(d),url});}else{await navigator.clipboard.writeText(shareText(d)+"\n"+url);toast("Debate link copied!");}}
 catch(e){if(e.name!=="AbortError")toast("Couldn't share right now.");}
}
function shareApp(){
 const url=location.href.split("#")[0];
 if(navigator.share)navigator.share({title:"SETTLE IT",text:"Bring the argument. Get the verdict.",url}).catch(()=>{});
 else if(navigator.clipboard){navigator.clipboard.writeText(url);toast("App link copied!");}
 else toast("Copy this page URL to invite a friend.");
}
$("#createForm").addEventListener("submit",e=>{
 e.preventDefault();
 const q=$("#questionInput").value.trim(),a=$("#sideAInput").value.trim(),b=$("#sideBInput").value.trim();
 if(!q||!a||!b)return;
 const d={id:"u"+Date.now(),question:q,a,b,category:$("#categoryInput").value,votesA:0,votesB:0,comments:[],created:"Just now",voted:null};
 state.debates.unshift(d);state.created++;state.points+=15;save();render();closeDialog("createDialog");e.target.reset();showView("feed");toast("Debate launched! +15 Verdict Points.");
});
document.addEventListener("click",e=>{
 const daily=e.target.closest("#dailyCheckin, #walletCheckin");
 if(daily){e.preventDefault();checkin();return;}
 const view=e.target.closest("[data-view]");if(view)showView(view.dataset.view);
 const action=e.target.closest("[data-action]");
 if(action){const id=action.dataset.id;if(action.dataset.action==="open")openDetail(id);else{const d=state.debates.find(x=>x.id===id);if(d?.voted!==null)openDetail(id);else openDetail(id);} }
 const pick=e.target.closest("[data-pick]");if(pick)vote(activeId,pick.dataset.pick);
 if(e.target.id==="closeDetail")closeDialog("detailDialog");
 const close=e.target.closest("[data-close]");if(close)closeDialog(close.dataset.close);
});
$("#detailDialog").addEventListener("click",e=>{if(e.target===e.currentTarget)closeDialog("detailDialog");});
$("#detailDialog").addEventListener("submit",e=>{
 if(e.target.id!=="commentForm")return;e.preventDefault();
 const d=state.debates.find(x=>x.id===activeId),v=$("#commentInput").value.trim();if(!d||!v)return;
 d.comments.push(["You",v]);state.points+=3;save();render();openDetail(activeId);toast("Comment posted. +3 Verdict Points.");
});
$("#createHero").onclick=$("#newDebate").onclick=$("#bottomCreate").onclick=()=>openDialog("createDialog");
$("#openWallet").onclick=$("#bottomWallet").onclick=()=>openDialog("walletDialog");
$("#bottomProfile").onclick=()=>{render();openDialog("profileDialog");};
$("#watchAd").onclick=watchAd;
$("#inviteFriend").onclick=shareApp;
$("#shareApp").onclick=shareApp;
$("#premiumInfo").onclick=()=>toast("Premium preview only. Payments aren't connected.");
$$(".modal").forEach(d=>d.addEventListener("click",e=>{if(e.target===d)d.close();}));
render();
if("serviceWorker" in navigator && location.protocol.startsWith("http"))navigator.serviceWorker.register("./sw.js").catch(()=>{});
if(location.hash.startsWith("#debate=")){const id=decodeURIComponent(location.hash.slice(8));setTimeout(()=>openDetail(id),300);}
