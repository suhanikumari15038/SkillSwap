const STORAGE_KEY = "skillswap_demo_v1";
let state = loadState();
let currentMember = state.currentMember || "aarav";
let activeOfferId = null;
let ratingBookingId = null;
let chosenRating = 5;
let sessionFilter = "All";

const $ = (s, root=document) => root.querySelector(s);
const $$ = (s, root=document) => [...root.querySelectorAll(s)];
const member = id => state.members.find(m=>m.id===id);
const offer = id => state.offers.find(o=>o.id===id);
const now = () => Date.now();
const fmt = value => new Date(value).toLocaleString([], {month:"short",day:"numeric",hour:"numeric",minute:"2-digit"});
const toLocalDateTime = date => { const pad=n=>String(n).padStart(2,"0"); return `${date.getFullYear()}-${pad(date.getMonth()+1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`; };
const dateOnly = value => new Date(value).toLocaleDateString([], {month:"short",day:"numeric",year:"numeric"});
const uid = prefix => prefix + "-" + Math.random().toString(36).slice(2,7).toUpperCase() + Date.now().toString(36).slice(-3).toUpperCase();
const activeFor = id => state.bookings.filter(b=>b.learnerId===id && b.status==="Booked");
function loadState(){
  try { const raw=localStorage.getItem(STORAGE_KEY); if(raw){const parsed=JSON.parse(raw); if(parsed.members&&parsed.offers&&parsed.bookings&&parsed.ledger)return parsed;} } catch(e){}
  return structuredClone(INITIAL_DATA);
}
function save(){
  state.currentMember=currentMember;
  try { localStorage.setItem(STORAGE_KEY,JSON.stringify(state)); }
  catch(error) { toast("Browser storage is unavailable. Keep this tab open to retain this demo session.","error"); }
}
function toast(message,type="success"){const el=document.createElement("div");el.className="toast "+type;el.textContent=message;$("#toastRegion").append(el);setTimeout(()=>el.remove(),3500);}
function empty(icon,title,copy){return `<div class="empty-state"><div class="empty-icon">${icon}</div><strong>${title}</strong><p>${copy}</p></div>`;}
function addLedger(memberId,type,amount,bookingId,detail){
  state.ledger.unshift({id:uid("TX"),memberId,type,amount,bookingId,detail,date:now()});
  member(memberId).credits += amount;
}
function makeSlots(offsetDays=[1,2,3]){
  const result=[]; offsetDays.forEach((d,i)=>{const dt=new Date();dt.setDate(dt.getDate()+d);dt.setHours([10,14,17][i%3],0,0,0);result.push({id:uid("SL"),start:dt.getTime(),bookingId:null});});return result;
}
function ensureSlots(){
  state.offers.forEach(o=>{if(!o.slots||!o.slots.length)o.slots=makeSlots();});
}
ensureSlots(); save();

function renderMemberSelect(){
  $("#memberSelect").innerHTML=state.members.map(m=>`<option value="${m.id}">${m.name}</option>`).join("");
  $("#memberSelect").value=currentMember;$("#memberAvatar").textContent=member(currentMember).name[0];$("#welcomeName").textContent=member(currentMember).name.split(" ")[0];
}
function showView(name){
  $$(".view").forEach(v=>v.classList.toggle("active",v.id==="view-"+name));
  $$(".nav-link").forEach(b=>b.classList.toggle("active",b.dataset.view===name));
  const labels={dashboard:"Overview",marketplace:"Marketplace",wallet:"My wallet",sessions:"My sessions",mentor:"Mentor desk"};
  $("#crumbName").textContent=labels[name];$("#sidebar").classList.remove("open");
  if(name==="dashboard")renderDashboard();if(name==="marketplace")renderMarketplace();if(name==="wallet")renderWallet();if(name==="sessions")renderSessions();if(name==="mentor")renderMentor();
}
function renderDashboard(){
  const m=member(currentMember),active=activeFor(currentMember);
  $("#dashCredits").innerHTML=`${m.credits} <small>credits</small>`;$("#dashActive").textContent=active.length;
  $("#dashShared").textContent=state.bookings.filter(b=>b.mentorId===currentMember&&b.status==="Completed").length;
  const minutes=state.bookings.filter(b=>(b.learnerId===currentMember||b.mentorId===currentMember)&&b.status==="Completed").reduce((a,b)=>a+b.duration,0);
  $("#dashHours").innerHTML=`${(minutes/60).toFixed(minutes%60?1:0)}<small> hrs</small>`;
  const upcoming=active.sort((a,b)=>a.start-b.start).slice(0,3);
  $("#upcomingList").innerHTML=upcoming.length?upcoming.map(b=>{const isLearner=b.learnerId===currentMember;return `<div class="compact-item"><div class="mini-symbol">${iconFor(b.category)}</div><div class="compact-copy"><b>${esc(b.skill)}</b><small>${isLearner?"with "+esc(member(b.mentorId).name):"teaching "+esc(member(b.learnerId).name)}</small></div><div class="compact-meta">${fmt(b.start)}</div></div>`}).join(""):empty("◷","Nothing scheduled yet","Book a skill session to see it here.");
}
function iconFor(cat){return ({Coding:"⌘",Design:"✎",Language:"文",Business:"↗",Music:"♫",Academics:"✦"})[cat]||"✦";}
function esc(v){return String(v).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function renderMarketplace(){
  const query=$("#searchInput").value.toLowerCase(),cat=$("#categoryFilter").value,level=$("#levelFilter").value,sort=$("#sortFilter").value;
  let offers=state.offers.filter(o=>(o.title+" "+member(o.mentorId).name).toLowerCase().includes(query)&&(!cat||o.category===cat)&&(!level||o.level===level));
  if(sort==="cost-low")offers.sort((a,b)=>a.cost-b.cost);if(sort==="cost-high")offers.sort((a,b)=>b.cost-a.cost);if(sort==="rating")offers.sort((a,b)=>b.rating-a.rating);
  $("#offerCount").textContent=`${offers.length} SKILLS`;
  $("#skillGrid").innerHTML=offers.length?offers.map(cardHTML).join(""):empty("⌕","No skills found","Try changing your search or filters.");
}
function cardHTML(o){
  const open=o.slots.filter(s=>!s.bookingId&&s.start>now()).length,own=o.mentorId===currentMember;
  return `<article class="skill-card"><div class="skill-card-top"><div class="skill-symbol ${o.category.toLowerCase()}">${iconFor(o.category)}</div><div class="rating">★ ${Number(o.rating).toFixed(1)} <span>(${o.ratings})</span></div></div><div class="category-label">${esc(o.category)}</div><h3>${esc(o.title)}</h3><div class="mentor-name">Mentor · ${esc(member(o.mentorId)?.name||"Community member")}</div><div class="skill-meta"><span class="meta-chip">${esc(o.level)}</span><span class="meta-chip">${o.duration} min</span><span class="meta-chip">${open} open slot${open===1?"":"s"}</span></div><div class="skill-card-bottom"><div><div class="cost">${o.cost} <small>credits</small></div><div class="slots ${open===0?"fully":""}">${open===0?"● Fully booked":"● Available"}</div></div><button class="book-btn" data-book="${o.id}" ${open===0||own?"disabled":""}>${own?"Your offer":open===0?"Full":"Book session"}</button></div></article>`;
}
function renderWallet(){
  const m=member(currentMember),rows=state.ledger.filter(t=>t.memberId===currentMember);
  $("#walletBalance").innerHTML=`${m.credits} <small>credits</small>`;$("#transactionCount").textContent=`${rows.length} RECORDS`;
  $("#ledgerBody").innerHTML=rows.length?rows.map(t=>`<tr><td>${esc(t.type)}</td><td>${esc(t.detail||"Skill session")}<br><span style="color:#aaa;font-size:9px">${esc(t.bookingId||"")}</span></td><td>${dateOnly(t.date)}</td><td class="${t.amount>=0?"amount-positive":"amount-negative"}">${t.amount>0?"+":""}${t.amount} credits</td></tr>`).join(""):`<tr><td colspan="4">${empty("◈","No transactions yet","Your bookings, refunds and mentor earnings will appear here.")}</td></tr>`;
}
function renderSessions(){
  const list=state.bookings.filter(b=>b.learnerId===currentMember||b.mentorId===currentMember).filter(b=>sessionFilter==="All"||b.status===sessionFilter).sort((a,b)=>b.start-a.start);
  $("#sessionsList").innerHTML=list.length?list.map(b=>{
    const learner=b.learnerId===currentMember,other=learner?member(b.mentorId):member(b.learnerId);
    const actions=learner&&b.status==="Booked"?`<button class="small-btn danger" data-cancel="${b.id}">Cancel session</button>`:learner&&b.status==="Completed"&&!b.rating?`<button class="small-btn" data-rate="${b.id}">Rate session ★</button>`:!learner&&b.status==="Booked"?`<button class="small-btn" data-complete="${b.id}" ${b.start>now()?"disabled":""}>Mark completed</button>`:"";
    return `<article class="session-card"><div class="session-main"><div class="mini-symbol">${iconFor(b.category)}</div><div><h3>${esc(b.skill)}</h3><p>${learner?"Mentor":"Learner"} · ${esc(other.name)} · ${esc(b.id)}</p></div></div><div class="session-detail"><b>${fmt(b.start)}</b>${b.duration} minutes · ${b.cost} credits</div><div class="session-actions"><span class="status ${b.status}">${b.status}</span>${actions}</div></article>`;
  }).join(""):empty("▣","No sessions here yet",sessionFilter==="All"?"Explore the marketplace to book your first session.":`You don't have any ${sessionFilter.toLowerCase()} sessions.`);
}
function renderMentor(){
  const incoming=state.bookings.filter(b=>b.mentorId===currentMember).sort((a,b)=>a.start-b.start);
  $("#mentorBookingList").innerHTML=incoming.length?incoming.map(b=>`<div class="compact-item"><div class="mini-symbol">${iconFor(b.category)}</div><div class="compact-copy"><b>${esc(b.skill)}</b><small>${esc(member(b.learnerId).name)} · ${fmt(b.start)}</small></div><div class="compact-meta">${b.status==="Booked"?(b.start<=now()?`<button class="small-btn" data-complete="${b.id}">Complete</button>`:"Upcoming"):b.status}</div></div>`).join(""):empty("✳","No incoming bookings","When someone books your offer, it will show up here.");
  const mine=state.offers.filter(o=>o.mentorId===currentMember);
  $("#myOffersGrid").innerHTML=mine.length?mine.map(cardHTML).join(""):empty("✎","No offers published","Create your first skill offer using the form above.");
}
function openBooking(id){
  const o=offer(id);if(!o)return;activeOfferId=id;
  const slots=o.slots.filter(s=>!s.bookingId&&s.start>now()).sort((a,b)=>a.start-b.start);
  if(!slots.length){toast("This offer has no available slots.","error");return;}
  $("#bookingTitle").textContent=o.title;$("#bookingDescription").textContent=`Learn with ${member(o.mentorId).name}. Choose a time that works for you.`;$("#bookingCost").textContent=o.cost+" credits";
  $("#slotSelect").innerHTML=slots.map(s=>`<option value="${s.id}">${fmt(s.start)}</option>`).join("");$("#bookingDialog").showModal();
}
function bookSession(){
  const o=offer(activeOfferId),slot=o?.slots.find(s=>s.id===$("#slotSelect").value);
  if(!o||!slot){toast("Please choose an available time slot.","error");return;}
  const m=member(currentMember);
  if(o.mentorId===currentMember){toast("You cannot book your own offer.","error");return;}
  if(m.credits<o.cost){toast("Not enough credits. Add credits by mentoring another student.","error");return;}
  if(slot.bookingId||slot.start<=now()){toast("This slot is unavailable or in the past.","error");return;}
  if(activeFor(currentMember).length>=3){toast("Booking limit reached. You can have only 3 active bookings.","error");return;}
  const end=slot.start+o.duration*60000;
  const overlap=activeFor(currentMember).some(b=>slot.start<b.start+b.duration*60000&&end>b.start);
  if(overlap){toast("This session overlaps with another active booking.","error");return;}
  const id=uid("BK"),booking={id,offerId:o.id,skill:o.title,category:o.category,learnerId:currentMember,mentorId:o.mentorId,start:slot.start,duration:o.duration,cost:o.cost,status:"Booked",rating:null};
  state.bookings.push(booking);slot.bookingId=id;addLedger(currentMember,"Booking",-o.cost,id,o.title);save();$("#bookingDialog").close();toast(`Booking confirmed! Your ID is ${id}`);renderAll();
}
function cancelBooking(id){
  const b=state.bookings.find(x=>x.id===id);if(!b||b.learnerId!==currentMember||b.status!=="Booked"){toast("Only your booked sessions can be cancelled.","error");return;}
  const hours=(b.start-now())/3600000,refund=hours>=5?b.cost:Math.floor(b.cost/2);
  b.status="Cancelled";const o=offer(b.offerId),slot=o?.slots.find(s=>s.bookingId===id);if(slot)slot.bookingId=null;
  if(refund>0)addLedger(currentMember,"Refund",refund,id,`${b.skill} · ${hours>=5?"Full":"50%"} refund`);
  save();toast(`Session cancelled. ${refund} credit${refund===1?"":"s"} refunded (${hours>=5?"full":"50%"} policy).`);renderAll();
}
function completeBooking(id){
  const b=state.bookings.find(x=>x.id===id);
  if(!b||b.mentorId!==currentMember||b.status!=="Booked"){toast("This session cannot be marked completed.","error");return;}
  if(b.start>now()){toast("You can complete a session only after its start time.","error");return;}
  b.status="Completed";addLedger(currentMember,"Earning",b.cost,id,b.skill);save();toast(`Session completed. ${b.cost} credits earned!`);renderAll();
}
function publishOffer(e){
  e.preventDefault();const f=new FormData(e.currentTarget),title=String(f.get("title")).trim(),slotValue=f.get("slot"),start=new Date(slotValue).getTime();
  if(!title){toast("Please enter a skill title.","error");return;}
  if(!slotValue||!Number.isFinite(start)||start<=now()){toast("Add at least one valid future time slot.","error");return;}
  const duration=Number(f.get("duration")),cost=Number(f.get("cost"));
  if(![30,60].includes(duration)||!Number.isInteger(cost)||cost<1||cost>5){toast("Please check duration and credit cost.","error");return;}
  const o={id:uid("OF"),title,mentorId:currentMember,category:f.get("category"),level:f.get("level"),duration,cost,rating:0,ratings:0,slots:[{id:uid("SL"),start,bookingId:null}]};
  if(!o.category||!o.level){toast("Please complete all offer fields.","error");return;}
  state.offers.unshift(o);save();e.currentTarget.reset();toast("Your skill offer is now live!");renderAll();
}
function openRating(id){
  ratingBookingId=id;chosenRating=5;$$("[data-rating]",$("#ratingPicker")).forEach(b=>b.classList.toggle("selected",Number(b.dataset.rating)<=chosenRating));$("#ratingDialog").showModal();
}
function submitRating(){
  const b=state.bookings.find(x=>x.id===ratingBookingId);
  if(!b||b.learnerId!==currentMember||b.status!=="Completed"||b.rating){toast("This session cannot be rated again.","error");return;}
  b.rating=chosenRating;const o=offer(b.offerId);if(o){o.rating=((o.rating*o.ratings)+chosenRating)/(o.ratings+1);o.ratings++;}
  save();$("#ratingDialog").close();toast("Thanks! Your rating has been added.");renderAll();
}
function renderAll(){renderMemberSelect();renderDashboard();if($("#view-marketplace").classList.contains("active"))renderMarketplace();if($("#view-wallet").classList.contains("active"))renderWallet();if($("#view-sessions").classList.contains("active"))renderSessions();if($("#view-mentor").classList.contains("active"))renderMentor();}
function resetDemo(){
  if(!confirm("Reset all SkillSwap demo data to the original sample? This clears your saved changes."))return;
  state=structuredClone(INITIAL_DATA);currentMember="aarav";ensureSlots();save();renderAll();showView("dashboard");toast("Demo data has been reset.");
}

document.addEventListener("click",e=>{
  const nav=e.target.closest("[data-view]");if(nav)showView(nav.dataset.view);
  const go=e.target.closest("[data-go]");if(go)showView(go.dataset.go);
  const book=e.target.closest("[data-book]");if(book)openBooking(book.dataset.book);
  const cancel=e.target.closest("[data-cancel]");if(cancel&&confirm("Cancel this session? The applicable refund will be added to your wallet."))cancelBooking(cancel.dataset.cancel);
  const complete=e.target.closest("[data-complete]");if(complete)completeBooking(complete.dataset.complete);
  const rate=e.target.closest("[data-rate]");if(rate)openRating(rate.dataset.rate);
});
$("#memberSelect").addEventListener("change",e=>{currentMember=e.target.value;save();renderAll();toast(`Switched to ${member(currentMember).name}.`);});
$("#resetBtn").addEventListener("click",resetDemo);
$("#mobileMenu").addEventListener("click",()=>$("#sidebar").classList.toggle("open"));
["searchInput","categoryFilter","levelFilter","sortFilter"].forEach(id=>$("#"+id).addEventListener(id==="searchInput"?"input":"change",renderMarketplace));
$("#confirmBooking").addEventListener("click",bookSession);
$("#offerForm").addEventListener("submit",publishOffer);
$("#sessionTabs").addEventListener("click",e=>{const b=e.target.closest("[data-status]");if(!b)return;sessionFilter=b.dataset.status;$$(".tab").forEach(t=>t.classList.toggle("active",t===b));renderSessions();});
$("#ratingPicker").addEventListener("click",e=>{const b=e.target.closest("[data-rating]");if(!b)return;chosenRating=Number(b.dataset.rating);$$("[data-rating]",$("#ratingPicker")).forEach(x=>x.classList.toggle("selected",Number(x.dataset.rating)<=chosenRating));});
$("#submitRating").addEventListener("click",submitRating);
document.querySelectorAll('input[type="datetime-local"]').forEach(input=>{const d=new Date(Date.now()+86400000);d.setMinutes(0,0,0);input.min=toLocalDateTime(new Date(Date.now()+3600000));input.value=toLocalDateTime(d);});
renderMemberSelect();renderAll();
