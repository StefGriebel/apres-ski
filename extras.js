"use strict";
/* ===================== Hier anpassen ===================== */
const PARTY = {
  /* TEST! Echter Start: new Date("2026-12-11T18:00:00+01:00") */
  start: new Date("2026-11-30T20:15:00+01:00"),
  ende:  new Date("2026-12-12T06:00:00+01:00"),
  /* true = Stempelkarte immer offen, false = nur während der Party */
  barOffen: true,
  /* p = Punkte, alk = zählt als Alkohol (Wasser-Hinweis, Slalom-Lenkung) */
  drinks: {
    wasser:  {e:"💧", n:"Wasser", p:2},
    cola:    {e:"🥤", n:"Coca-Cola", p:1},
    almdudler:{e:"🌿", n:"Almdudler", p:1},
    sekt0:   {e:"🍾", n:"Alkoholfreier Sekt", p:1},
    bier0:   {e:"🍺", n:"Alkoholfreies Bier", p:1},
    energy:  {e:"⚡", n:"Energy", p:1},
    bier:    {e:"🍻", n:"Bier", p:1, alk:true},
    radler:  {e:"🍋", n:"Radler", p:1, alk:true},
    sekt:    {e:"🥂", n:"Sekt", p:1, alk:true},
    aperol:  {e:"🍹", n:"Aperol Spritz", p:1, alk:true},
    cuba:    {e:"🍸", n:"Cuba Libre", p:1, alk:true},
    jaeger:  {e:"🥃", n:"Jägermeister", p:1, alk:true},
    hirsch:  {e:"🦌", n:"Flying Hirsch", p:1, alk:true}
  },
  level: [[0,"Skihaserl"],[4,"Pistensau"],[8,"Lawinenopfer"],[12,"Hüttenlegende"]],
  aufgaben: [
    "Stoß mit jemandem an, den du noch nicht kennst!",
    "Erzähl dem Geburtstagskind eine Peinlichkeit von früher!",
    "Zeig deine beste Abfahrtshocke. 10 Sekunden!",
    "Jodel einmal quer durch die Ahl Kerch!",
    "Mach jemandem ein ehrliches Kompliment!",
    "Führe eine Polonaise mit mindestens 4 Leuten an!",
    "Trink ein großes Wasser. Befehl der Pistenrettung!",
    "Sing den Refrain des aktuellen Liedes laut mit!",
    "Tausch mit jemandem für ein Lied die Mütze!",
    "Finde den Reiseleiter, scann seinen Pin und mach ein Selfie!",
    "Sprich bis zum nächsten Getränk nur noch Tirolerisch!",
    "Finde jemanden, der schlechter Ski fährt als du!",
    "Halte einen Trinkspruch. Er muss sich reimen!",
    "Erkläre jemandem todernst die FIS-Pistenregeln!",
    "Freie Fahrt! Du darfst jemand anderen kontrollieren.",
    "Hol jemanden auf die Tanzfläche, der gerade sitzt!"
  ],
  /* mindestens 16 Einträge */
  bingo: [
    "DJ Ötzi läuft","Jemand tanzt in Ski\u00adschuhen","Andreas hält eine Rede","Polo\u00adnaise!",
    "Jemand jodelt","Glas geht zu Bruch","„Früher war mehr Schnee“","Sonnen\u00adbrille drinnen",
    "Schiefes Geburts\u00adtags\u00adlied","Jemand steht auf der Bank","Ski\u00adanzug aus den 80ern","„Nur noch ein Bier“",
    "Jemand sucht seine Jacke","Gruppen\u00adselfie","Jemand kleckert Jager\u00adtee","Witz über die 40",
    "„Ich fahr eh nicht“","Luft\u00adgitarre","Skibrille auf der Stirn","Zwei erzählen dasselbe",
    "Jemand gähnt heimlich","Wasser statt Schnaps","Jemand umarmt alle","„Kennst du noch …?“"
  ],
  /* Diese Codes stecken auch in den QR-Codes von qr-druck.html */
  orte: {
    "bar-jodel7":   ["🍻","Bar-Inspektor"],
    "klo-gondel3":  ["🚽","Gondel-Klo entdeckt"],
    "tanz-schnee9": ["🕺","Pistenraupe der Tanzfläche"],
    "jacke-lift4":  ["🧥","Garderoben-Bergwacht"],
    "ofen-huette8": ["🥨","Buffet-Gipfelstürmer"],
    /* Pin von Andreas: Abzeichen gibt es erst nach dem Selfie */
    "andi5":        ["🤳","Selfie mit dem Reiseleiter"]
  },
  erfolge: {
    schnaps:["🥃","Schnapskontrolle überlebt"],
    bingo:  ["🎱","Bingo gerufen"],
    slalom: ["🎿","10 Tore im Slalom"],
    ruhe:   ["🧘","Ruhig wie ein Murmeltier"],
    lawine: ["🏔️","Lawine freigeschaufelt"],
    legende:["👑","Hüttenlegende"]
  }
};
/* ========================================================= */

(() => {
const $ = s => document.querySelector(s);
const el = (tag, props={}, ...kids) => { const n=Object.assign(document.createElement(tag),props); n.append(...kids); return n; };
const btnEl = (text,fn,cls="") => el("button",{textContent:text,onclick:fn,className:cls});
const para = text => el("p",{textContent:text});
const load = (k,d) => { try{ return JSON.parse(store.get(k)) ?? d; }catch(e){ return d; } };
const save = (k,v) => store.set(k,JSON.stringify(v));
const list = k => { const v=load(k,[]); return Array.isArray(v) ? v : []; };
const buzz = p => { if(navigator.vibrate) navigator.vibrate(p); };
const clamp = (v,a,b) => Math.max(a,Math.min(b,v));
const calm = matchMedia("(prefers-reduced-motion:reduce)").matches;
const ticket=$(".ticket"), check=$(".check"), h1=$(".valid h1"), sub=$(".valid p");

/* ---------- Dialoge ---------- */
function dialog(title, ...kids){
  const d = el("dialog",{className:"dlg"}), h = el("h2",{textContent:title,tabIndex:-1});
  const x = btnEl("✕",()=>d.close(),"x");
  x.setAttribute("aria-label","Schließen");
  d.append(el("div",{},h,x,...kids));
  d.cleanup = [];
  d.addEventListener("close",()=>{ d.cleanup.forEach(f=>f()); d.remove(); });
  document.body.append(d); d.showModal(); h.focus();
  return d;
}
/* iOS fragt um Erlaubnis; muss direkt aus einem Tipp heraus aufgerufen werden */
async function sensor(E){
  if(!E) return false;
  if(E.requestPermission){ try{ return await E.requestPermission()==="granted"; }catch(e){ return false; } }
  return true;
}

/* ---------- Konfetti ---------- */
function confetti(){
  if(calm) return;
  const old=$("#fx"); if(old) old.remove();
  const c = el("canvas",{id:"fx",width:innerWidth,height:innerHeight});
  document.body.append(c);
  if(c.showPopover){ c.popover="manual"; c.showPopover(); }
  const g=c.getContext("2d"), cols=["#e63946","#16c172","#ffb703","#2f7fc8","#fff"];
  const ps=Array.from({length:140},()=>({x:Math.random()*c.width,y:-Math.random()*c.height*.6,v:3+Math.random()*4,r:Math.random()*6,c:pick(cols)}));
  const t0=performance.now();
  (function f(t){
    g.clearRect(0,0,c.width,c.height);
    for(const p of ps){ p.y+=p.v; p.r+=.1; g.fillStyle=p.c; g.save(); g.translate(p.x+Math.sin(p.r)*20,p.y); g.rotate(p.r); g.fillRect(-5,-3,10,6); g.restore(); }
    if(t-t0<4000 && c.isConnected) requestAnimationFrame(f); else c.remove();
  })(t0);
}

/* ---------- Abzeichen ---------- */
function award(id){
  const have = list("apres_badges");
  if(have.includes(id)) return false;
  have.push(id); save("apres_badges",have); confetti(); buzz([60,40,60]);
  return true;
}
function showBadges(){
  const have = list("apres_badges");
  const ul = defs => el("ul",{className:"badges"},...Object.entries(defs).map(([id,[e,n]])=>{
    const on=have.includes(id);
    return el("li",{className:on?"":"off"},el("span",{textContent:e}),on?n:"??? Noch nicht gefunden");
  }));
  dialog("Abzeichen",para("Such die QR-Codes in der Ahl Kerch und scanne sie mit der Handykamera."),ul(PARTY.orte),
    para("Und diese musst du dir verdienen:"),ul(PARTY.erfolge));
}

/* ---------- Partyphasen; zum Testen: ?modus=vorher|party|kater ---------- */
const testModus = new URLSearchParams(location.search).get("modus");
function phaseNow(){
  if(["vorher","party","kater"].includes(testModus)) return testModus;
  const t = Date.now();
  return t<PARTY.start ? "vorher" : t<PARTY.ende ? "party" : "kater";
}
let phase=null, ungueltig=false;
function paintTicket(){
  ticket.classList.toggle("vorher",phase==="vorher");
  ticket.classList.toggle("kater",phase==="kater");
  ticket.classList.toggle("ungueltig",ungueltig);
  const [c,t,s] = ungueltig ? ["✗","UNGÜLTIG","Bitte zur Schnapskontrolle!"]
    : phase==="kater" ? ["🤕","KATERMODUS","Gutschein: 1× Aspirin und 1× Rollmops"]
    : ["✓","SKIPASS GÜLTIG","Einlass gewährt – auf geht’s zur Hüttengaudi!"];
  check.textContent=c; h1.textContent=t; sub.textContent=s;
}
function phaseTick(){
  const p = phaseNow();
  if(p!==phase){ phase=p; paintTicket(); paintStamps(); if(p==="party") confetti(); }
  if(p==="vorher"){
    const s=Math.max(0,Math.floor((PARTY.start-Date.now())/1000)), d=Math.floor(s/86400), z=n=>String(n).padStart(2,"0");
    $("#countdown").textContent="🚡 Lift öffnet in "+(d?d+(d===1?" Tag ":" Tagen "):"")+z(Math.floor(s/3600)%24)+":"+z(Math.floor(s/60)%60)+":"+z(s%60);
  } else $("#countdown").textContent = p==="party" ? "🎉 Der Lift läuft! Alles Gute zum 40.!" : "🛌 Lift geschlossen. Schön war’s!";
}

/* ---------- Stempelkarte ---------- */
const smsg = $("#stampMsg");
const getStamps = () => list("apres_stamps").filter(k=>Object.hasOwn(PARTY.drinks,k));
const points = s => s.reduce((a,k)=>a+PARTY.drinks[k].p,0);
const levelOf = p => PARTY.level.filter(l=>p>=l[0]).pop()[1];
const isAlk = k => !!PARTY.drinks[k].alk;
const barOffen = () => PARTY.barOffen || phase==="party";
for(const [k,d] of Object.entries(PARTY.drinks))
  $(d.alk?"#drinksAlk":"#drinksFrei").append(el("button",{className:"alt",onclick:()=>addStamp(k)},el("em",{textContent:d.e}),d.n));
function paintStamps(){
  const s=getStamps(), p=points(s);
  $("#stamps").replaceChildren(...s.map(k=>el("span",{textContent:PARTY.drinks[k].e,title:PARTY.drinks[k].n})));
  $("#level").textContent=levelOf(p); $("#points").textContent=p+(p===1?" Punkt":" Punkte");
  $("#undo").hidden=!s.length;
  document.querySelectorAll("#drinks button").forEach(b=>b.disabled=!barOffen());
  if(!barOffen()) smsg.textContent = phase==="vorher" ? "Die Bar öffnet, wenn der Countdown abläuft." : "Die Bar ist zu. Trink ein Wasser!";
  else if(smsg.textContent.startsWith("Die Bar")) smsg.textContent="";
}
function addStamp(k){
  const s=getStamps(), old=levelOf(points(s));
  s.push(k); save("apres_stamps",s); buzz(50);
  const now=levelOf(points(s)), last=s.slice(-3);
  smsg.textContent = now!==old ? "Aufstieg! Du bist jetzt "+now+" 🎉"
    : k==="wasser" ? "Vernünftig! Doppelte Punkte 💧"
    : last.length===3 && last.every(isAlk) ? "Bergwacht empfiehlt: jetzt erst mal ein Wasser 💧"
    : pick(["Prost!","Hoch die Tassen!","Der Hüttenwirt nickt anerkennend.","Zefix, schmeckt!"]);
  paintStamps();
  if(now!==old) confetti();
  if(now==="Hüttenlegende") award("legende");
}
$("#undo").onclick=()=>{ const s=getStamps(); s.pop(); save("apres_stamps",s); smsg.textContent="Stempel entfernt."; paintStamps(); };

/* ---------- Name ---------- */
const cleanName = n => [...String(n||"").replace(/\s+/g," ").trim()].slice(0,30).join("");
const myName = () => cleanName(store.get("apres_name"));
function paintName(){ $("#nameBtn").textContent = myName() || "Name eintragen"; }
function askName(){
  store.set("apres_asked","1");
  const inp=el("input",{type:"text",maxLength:30,value:myName(),autocomplete:"given-name",placeholder:"z. B. Pisten-Uschi"});
  inp.setAttribute("aria-label","Dein Name");
  const ok=()=>{ store.set("apres_name",cleanName(inp.value)); paintName(); d.close(); };
  inp.onkeydown=e=>{ if(e.key==="Enter") ok(); };
  const d=dialog("Wer fährt hier Lift?",para("Trag deinen Namen in den Skipass ein. Er bleibt nur auf diesem Handy."),inp,btnEl("Eintragen",ok));
}
$("#nameBtn").onclick=askName;

/* ---------- Pistenkontrolle ---------- */
function kontrolle(){
  const out=el("div",{className:"big",textContent:"Handy schütteln!"}), info=para("");
  out.setAttribute("aria-live","polite");
  let lastT=0,task;
  const next=()=>{
    let t; do t=pick(PARTY.aufgaben); while(t===task);
    task=t; out.textContent=t; buzz([50,30,50]);
  };
  const d=dialog("Pistenkontrolle!",out,btnEl("Aufgabe ziehen",next),info);
  const on=e=>{
    const a=e.accelerationIncludingGravity, now=Date.now();
    if(a && now-lastT>1200 && Math.hypot(a.x||0,a.y||0,a.z||0)>22){ lastT=now; next(); }
  };
  sensor(window.DeviceMotionEvent).then(ok=>{
    if(!d.open) return;
    if(ok && navigator.maxTouchPoints){ addEventListener("devicemotion",on); d.cleanup.push(()=>removeEventListener("devicemotion",on)); }
    else if(!task){ out.textContent="Ausweis und gute Laune bitte!"; info.textContent="Schütteln geht hier nicht. Zieh die Aufgabe per Knopf."; }
  });
}

/* ---------- Lawine ---------- */
function lawine(){
  if($("#lawine")) return;
  document.body.classList.add("wackel"); buzz([200,50,200,50,400]);
  setTimeout(()=>document.body.classList.remove("wackel"),1500);
  const W=innerWidth, H=innerHeight, c=el("canvas",{width:W,height:H}), p=el("p",{textContent:"LAWINE! Wisch dich frei!"});
  const box=el("div",{id:"lawine"},c,p,btnEl("Bergwacht rufen",()=>box.remove()));
  document.body.append(box);
  const g=c.getContext("2d",{willReadFrequently:true}), t0=performance.now();
  let ready=false, last=null, n=0;
  const win=()=>{ if(!box.isConnected) return; box.remove(); if(!award("lawine")) confetti(); };
  (function fall(t){
    if(!box.isConnected) return;
    const k=calm?1:clamp((t-t0)/1500,0,1), y=H*k*1.1;
    g.fillStyle="#f4faff"; g.beginPath(); g.moveTo(0,0); g.lineTo(0,y);
    for(let x=0;x<=W+20;x+=20) g.lineTo(x,y+(k<1?Math.sin(x/30+t/120)*25:40));
    g.lineTo(W+20,0); g.fill();
    if(k<1) return requestAnimationFrame(fall);
    g.fillStyle="#dcecf9";
    for(let i=0;i<120;i++){ g.beginPath(); g.arc(Math.random()*W,Math.random()*H,4+Math.random()*18,0,7); g.fill(); }
    ready=true;
  })(t0);
  const test=()=>{
    const px=g.getImageData(0,0,W,H).data; let free=0,all=0;
    for(let i=3;i<px.length;i+=4*97){ all++; if(px[i]<40) free++; }
    if(free/all>.6) win();
  };
  const wipe=e=>{
    if(!ready || !last) return;
    g.globalCompositeOperation="destination-out"; g.lineWidth=Math.max(70,W/7); g.lineCap="round";
    g.beginPath(); g.moveTo(last.x,last.y); g.lineTo(e.clientX+.1,e.clientY); g.stroke();
    last={x:e.clientX,y:e.clientY}; p.hidden=true;
    if(++n%12===0) test();
  };
  c.onpointerdown=e=>{ last={x:e.clientX,y:e.clientY}; wipe(e); };
  c.onpointermove=wipe;
  c.onpointerup=c.onpointercancel=()=>{ last=null; if(ready) test(); };
}

/* ---------- Slalom „Heimweg von der Hütte“ ---------- */
function slalom(){
  const W=360, H=430, c=el("canvas",{width:W,height:H}), g=c.getContext("2d");
  const sc=el("span"), lives=el("span"), info=para(""), startBtn=btnEl("Losfahren",go);
  const d=dialog("Heimweg von der Hütte",c,el("div",{className:"score"},sc,lives),info,startBtn);
  const drunk=Math.min(getStamps().filter(isAlk).length,10), keys={};
  let run=false,dragging=false,x,target,gates,trees,score,left,speed,spawn,t0,raf;
  info.textContent="Fahr durch die Tore und weich den Bäumen aus. Steuern: kippen, wischen oder Pfeiltasten."+(drunk?" Deine Stempel verzögern die Lenkung!":"");
  function reset(){ x=target=W/2; gates=[]; trees=[]; score=0; left=3; speed=130; spawn=0; }
  function hud(){ sc.textContent="Tore: "+score+" · Rekord: "+load("apres_slalom",0); lives.textContent="❤️".repeat(left)+"🤍".repeat(3-left); }
  function emoji(s,px,ex,ey){ g.font=px+"px sans-serif"; g.textAlign="center"; g.textBaseline="middle"; g.fillStyle="#000"; g.fillText(s,ex,ey); }
  function draw(){
    g.fillStyle="#eef7fd"; g.fillRect(0,0,W,H);
    for(const a of gates){
      g.strokeStyle=g.fillStyle=a.hit?"#16c172":a.red?"#e63946":"#2f7fc8"; g.lineWidth=4;
      for(const s of [-1,1]){ const fx=a.x+s*48; g.beginPath(); g.moveTo(fx,a.y+18); g.lineTo(fx,a.y-18); g.stroke(); g.fillRect(s<0?fx-18:fx,a.y-18,18,13); }
    }
    for(const t of trees) emoji("🌲",34,t.x,t.y);
    emoji("⛷️",36,x,80);
  }
  function frame(t){
    if(!run) return;
    const dt=clamp((t-t0)/1000,0,.04); t0=t;
    if(keys.ArrowLeft) target-=320*dt;
    if(keys.ArrowRight) target+=320*dt;
    target=clamp(target,18,W-18);
    x+=(clamp(target+drunk*4*Math.sin(t/500),18,W-18)-x)*Math.min(1,dt*(11-drunk*.8));
    speed+=2.5*dt; spawn-=speed*dt;
    if(spawn<=0){
      spawn=190; const gx=70+Math.random()*(W-140);
      gates.push({x:gx,y:H+30,red:Math.random()<.5});
      if(score>2){ let tx; do tx=20+Math.random()*(W-40); while(Math.abs(tx-gx)<75); trees.push({x:tx,y:H+Math.random()*60}); }
    }
    for(const a of gates){
      const before=a.y; a.y-=speed*dt;
      if(before>80 && a.y<=80){ if(Math.abs(x-a.x)<48){ a.hit=true; score++; } else { left--; buzz(120); } }
    }
    for(const b of trees){
      b.y-=speed*dt;
      if(!b.hit && Math.abs(b.y-84)<20 && Math.abs(b.x-x)<22){ b.hit=true; left--; buzz(200); }
    }
    gates=gates.filter(a=>a.y>-40); trees=trees.filter(a=>a.y>-40); left=Math.max(0,left);
    hud(); draw();
    if(left===0) over(); else raf=requestAnimationFrame(frame);
  }
  function over(){
    run=false;
    const best=score>load("apres_slalom",0); if(best) save("apres_slalom",score);
    hud();
    info.textContent=(best?"Neuer Rekord! ":"")+(score<5?"Nimm lieber ein Taxi 🚕":score<10?"Fast zu Hause. Der Vorgarten war im Weg.":score<20?"Sauber! Du darfst ins Bett.":"Olympiareif!");
    startBtn.textContent="Nochmal"; startBtn.hidden=false;
    if(score>=10) award("slalom");
  }
  async function go(){
    startBtn.hidden=true;
    await sensor(window.DeviceOrientationEvent);
    if(!d.open) return;
    reset(); hud(); run=true; t0=performance.now(); raf=requestAnimationFrame(frame);
  }
  const move=e=>{ if(run && dragging){ const r=c.getBoundingClientRect(); target=(e.clientX-r.left)/r.width*W; } };
  c.onpointerdown=e=>{ dragging=true; move(e); };
  c.onpointermove=move;
  c.onpointerup=c.onpointercancel=()=>{ dragging=false; };
  const tiltOn=e=>{
    const a=(screen.orientation && screen.orientation.angle) || 0;
    const v=a===90 ? e.beta : a===270 ? -e.beta : e.gamma;
    if(run && !dragging && e.gamma!=null) target=W/2+clamp(v,-30,30)/30*(W/2);
  };
  const key=e=>{ if(e.key==="ArrowLeft"||e.key==="ArrowRight"){ keys[e.key]=e.type==="keydown"; e.preventDefault(); } };
  addEventListener("deviceorientation",tiltOn); addEventListener("keydown",key); addEventListener("keyup",key);
  d.cleanup.push(()=>{ run=false; cancelAnimationFrame(raf); removeEventListener("deviceorientation",tiltOn); removeEventListener("keydown",key); removeEventListener("keyup",key); });
  reset(); hud(); draw();
}

/* ---------- Bingo ---------- */
const LINES=[[0,5,10,15],[3,6,9,12]];
for(let i=0;i<4;i++) LINES.push([0,1,2,3].map(j=>i*4+j),[0,1,2,3].map(j=>j*4+i));
function newBingo(){
  const a=[...PARTY.bingo];
  for(let i=a.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; }
  const b={t:a.slice(0,16),on:Array(16).fill(false)}; save("apres_bingo",b); return b;
}
function bingo(){
  let b=load("apres_bingo",null);
  if(!b || !Array.isArray(b.t) || !Array.isArray(b.on)) b=newBingo();
  const grid=el("div",{className:"bingo"}), info=para("");
  info.setAttribute("aria-live","polite");
  const count=()=>LINES.filter(l=>l.every(i=>b.on[i])).length;
  const text=()=>{ const n=count(); info.textContent=n?"BINGO! "+n+(n===1?" Reihe":" Reihen")+" voll. Laut rufen!":"Antippen, was passiert ist. Vier in einer Reihe: laut „Bingo!“ rufen."; };
  function paint(){
    grid.replaceChildren(...b.t.map((t,i)=>{
      const k=btnEl(t,()=>{
        const n=count(); b.on[i]=!b.on[i]; save("apres_bingo",b);
        k.setAttribute("aria-pressed",b.on[i]); text();
        if(count()>n && !award("bingo")) confetti();
      },"alt");
      k.setAttribute("aria-pressed",b.on[i]); return k;
    }));
    text();
  }
  paint();
  dialog("Hütten-Bingo",info,grid,btnEl("Neue Karte",()=>{ if(confirm("Alte Bingo-Karte wegwerfen?")){ b=newBingo(); paint(); } },"link"));
}

/* ---------- Gleichgewicht ---------- */
function balance(){
  const dot=el("i"), ring=el("div",{className:"level-dot"},dot);
  const out=el("div",{className:"big",textContent:"10 Sekunden auf einem Bein, Handy flach auf der Hand!"});
  out.setAttribute("aria-live","polite");
  let timer,first,t0,sum=0,n=0,active=false;
  const stop=()=>{ clearInterval(timer); active=false; b.textContent="Nochmal"; b.hidden=false; };
  const b=btnEl("Test starten",async()=>{
    b.hidden=true;
    const ok=await sensor(window.DeviceOrientationEvent);
    if(!d.open) return;
    if(!ok){ stop(); out.textContent="Ohne Bewegungssensor kein Test. Probier’s am Handy!"; return; }
    first=null; sum=n=0; active=true; t0=Date.now();
    timer=setInterval(()=>{
      const r=10-Math.floor((Date.now()-t0)/1000);
      if(!n && r<=8){ stop(); out.textContent="Kein Bewegungssensor gefunden. Probier’s am Handy!"; }
      else if(r>0) out.textContent="Noch "+r+" …";
      else{
        stop(); const s=sum/n;
        out.textContent = s<2 ? "Murmeltier im Winterschlaf. Verdächtig nüchtern!" : s<5 ? "Solider Pistenprofi." : s<10 ? "Leichte Schräglage. Bergwacht informiert." : "Totalschaden! Bitte ein Wasser.";
        if(s<2) award("ruhe");
      }
    },200);
  });
  const on=e=>{
    if(!active || e.beta==null) return;
    first=first||{b:e.beta,g:e.gamma};
    const x=e.gamma-first.g, y=e.beta-first.b;
    sum+=Math.hypot(x,y); n++;
    dot.style.transform=`translate(${clamp(x*5,-90,90)}px,${clamp(y*5,-90,90)}px)`;
  };
  const d=dialog("Gleichgewichtstest",ring,out,b,para("Nur Quatsch und kein Alkoholtest. Wer getrunken hat, fährt nicht!"));
  addEventListener("deviceorientation",on);
  d.cleanup.push(()=>{ clearInterval(timer); removeEventListener("deviceorientation",on); });
}

/* ---------- Foto-Rahmen ---------- */
function foto(titel="40 Jahre · Ahl Kerch", fertig=null){
  const W=1080, H=1350, c=el("canvas",{width:W,height:H,hidden:true}), g=c.getContext("2d");
  const file=el("input",{type:"file",accept:"image/*",hidden:true});
  const size=el("input",{type:"range",min:200,max:1000,value:520,hidden:true});
  size.setAttribute("aria-label","Größe der Skibrille");
  const info=para("Das Bild bleibt auf deinem Handy, bis du es selbst teilst.");
  let img=null,bx=W/2,by=500,grab=null;
  function rr(x,y,w,h,r){ g.beginPath(); g.moveTo(x+r,y); g.arcTo(x+w,y,x+w,y+h,r); g.arcTo(x+w,y+h,x,y+h,r); g.arcTo(x,y+h,x,y,r); g.arcTo(x,y,x+w,y,r); g.closePath(); g.fill(); }
  function brille(x,y,w){
    const h=w*.42; g.save(); g.translate(x,y);
    g.fillStyle="#1b1b1b"; g.fillRect(-w*.62,-h*.16,w*1.24,h*.32);
    g.fillStyle="#e63946"; rr(-w/2,-h/2,w,h,h*.45);
    const l=g.createLinearGradient(-w/2,-h/2,w/2,h/2); l.addColorStop(0,"#ffb703"); l.addColorStop(.5,"#d6336c"); l.addColorStop(1,"#2f3fc8");
    g.fillStyle=l; rr(-w*.45,-h*.4,w*.9,h*.8,h*.36);
    g.fillStyle="rgba(255,255,255,.4)"; g.beginPath(); g.moveTo(-w*.3,-h*.35); g.lineTo(-w*.15,-h*.35); g.lineTo(-w*.28,h*.35); g.lineTo(-w*.38,h*.3); g.fill();
    g.restore();
  }
  function text(t,font,px,y){
    do{ g.font=px+"px "+font; px-=2; }while(g.measureText(t).width>W-80 && px>16);
    g.fillText(t,W/2,y);
  }
  function draw(){
    if(!img) return;
    const s=Math.max(W/img.width,H/img.height);
    g.drawImage(img,(W-img.width*s)/2,(H-img.height*s)/2,img.width*s,img.height*s);
    brille(bx,by,+size.value);
    for(let i=0;i<W;i+=80) for(const y of [0,H-34]){ g.fillStyle="#e63946"; g.fillRect(i,y,40,34); g.fillStyle="#fff"; g.fillRect(i+40,y,40,34); }
    g.fillStyle="#e9c48f"; g.fillRect(0,H-244,W,210);
    g.textAlign="center"; g.textBaseline="middle";
    g.fillStyle="#b00f1b"; text(titel,"Bungee, Impact, sans-serif",76,H-170);
    g.fillStyle="#3b2412"; text((myName()?myName()+" war dabei · ":"")+"11.12.2026 · Griebel-Tours","Inter, sans-serif",44,H-84);
    g.font="110px sans-serif"; g.fillText("⛷️",120,130); g.fillText("🍻",W-120,130);
  }
  const choose=btnEl("Selfie machen oder Foto wählen",()=>file.click());
  const share=btnEl("Bild teilen oder speichern",()=>c.toBlob(async blob=>{
    if(!blob) return;
    const f=new File([blob],"ahl-kerch-40.jpg",{type:"image/jpeg"});
    if(navigator.maxTouchPoints && navigator.canShare && navigator.canShare({files:[f]})){
      try{ await navigator.share({files:[f]}); return; }catch(e){ if(e.name==="AbortError") return; }
    }
    const a=el("a",{href:URL.createObjectURL(blob),download:f.name});
    document.body.append(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(a.href),10000);
  },"image/jpeg",.9));
  share.hidden=true;
  file.onchange=()=>{
    const f=file.files[0]; if(!f) return;
    const u=URL.createObjectURL(f), i=new Image();
    i.onload=()=>{ img=i; c.hidden=size.hidden=share.hidden=false; choose.textContent="Anderes Foto"; choose.className="alt";
      info.textContent="Zieh die Skibrille an die richtige Stelle. Der Regler ändert die Größe."; draw(); if(fertig) fertig(); };
    i.onerror=()=>{ info.textContent="Dieses Bild konnte ich nicht öffnen. Nimm bitte ein anderes."; };
    i.src=u; d.cleanup.push(()=>URL.revokeObjectURL(u));
  };
  size.oninput=draw;
  const pos=e=>{ const r=c.getBoundingClientRect(); return {x:(e.clientX-r.left)/r.width*W,y:(e.clientY-r.top)/r.height*H}; };
  c.onpointerdown=e=>{ const p=pos(e); grab={x:bx-p.x,y:by-p.y}; };
  c.onpointermove=e=>{ if(!grab) return; const p=pos(e); bx=clamp(p.x+grab.x,0,W); by=clamp(p.y+grab.y,0,H-260); draw(); };
  c.onpointerup=c.onpointercancel=c.onpointerleave=()=>{ grab=null; };
  const d=dialog("Foto-Rahmen",c,size,info,share,choose,file);
}

/* ---------- Versteckte Gags ---------- */
let taps=0,tapT=0;
check.onclick=()=>{
  if(phase==="vorher") return;
  if(ungueltig) return schnaps();
  const t=Date.now(); taps=t-tapT<900?taps+1:1; tapT=t;
  if(taps>=7){ taps=0; ungueltig=true; paintTicket(); buzz([300,100,300]); schnaps(); }
};
function schnaps(){
  const done=()=>{ ungueltig=false; paintTicket(); d.close(); award("schnaps"); };
  const d=dialog("Schnapskontrolle!",para("Dein Skipass wurde wegen Nüchternheit entwertet. Bitte umgehend beim Hüttenwirt melden."),
    btnEl("Schnaps getrunken",done),btnEl("Wasser zählt auch",done,"alt"));
}
$(".barcode").onclick=()=>{
  if(phase==="vorher") return;
  ticket.classList.remove("beep"); void ticket.offsetWidth; ticket.classList.add("beep"); buzz(60);
  try{
    const a=new (window.AudioContext||window.webkitAudioContext)(), o=a.createOscillator(), v=a.createGain();
    v.gain.value=.1; o.frequency.value=1400; o.connect(v); v.connect(a.destination);
    o.onended=()=>a.close(); o.start(); o.stop(a.currentTime+.15);
  }catch(e){}
  msg.textContent=pick(["Piep! Gescannt: 1× Feierbiest.","Piep! Artikel: Glühwein, lose.","Piep! Haltbar bis: seit 40 Jahren überfällig.","Piep! Kein Pfand auf diesen Gast."]);
};

/* ---------- Kacheln ---------- */
const tile=(e,t,f)=>{ const b=el("button",{onclick:f},el("em",{textContent:e}),t); $("#tiles").append(b); return b; };
tile("🚨","Pistenkontrolle",kontrolle);
tile("🏔️","Lawine!",lawine);
tile("🎿","Heimweg-Slalom",slalom);
tile("🎱","Hütten-Bingo",bingo);
tile("🧘","Gleichgewicht",balance);
tile("📸","Foto-Rahmen",()=>foto());
tile("🏅","Abzeichen",showBadges);
let installEvt=null;
const install=tile("📲","App installieren",()=>{ installEvt.prompt(); install.hidden=true; });
install.hidden=true;
addEventListener("beforeinstallprompt",e=>{ e.preventDefault(); installEvt=e; install.hidden=false; });

/* ---------- Start & Links: #name=Uschi, #ort=code, ?reset ---------- */
function readHash(first){
  const h=new URLSearchParams(location.hash.slice(1)), n=cleanName(h.get("name")), o=h.get("ort");
  if(n){ store.set("apres_name",n); store.set("apres_asked","1"); }
  paintName();
  if(h.has("name") || h.has("ort")) history.replaceState(null,"",location.pathname+location.search);
  if(o && phase==="vorher"){
    dialog("Noch geschlossen!",para("Der Lift läuft noch nicht. Scann den Code nach Ablauf des Countdowns noch mal."));
  } else if(o==="andi5"){
    const have=list("apres_badges").includes(o);
    const d=dialog("Reiseleiter gefunden!",
      el("div",{className:"big",textContent:have?"🤳 Abzeichen hast du schon. Noch ein Selfie?":"🤳 Deine Aufgabe: Selfie mit dem Reiseleiter!"}),
      para(have?"Der Reiseleiter kann nicht genug von dir bekommen.":"Sobald das Foto im Rahmen ist, bekommst du das Abzeichen."),
      btnEl("Los, Selfie!",()=>{ d.close(); foto("Selfie mit dem Reiseleiter",()=>award("andi5")); }));
  } else if(o && Object.hasOwn(PARTY.orte,o)){
    const [e,t]=PARTY.orte[o], have=list("apres_badges").includes(o);
    const d=dialog(have?"Schon gefunden":"Abzeichen gefunden!",el("div",{className:"big",textContent:e+" "+t}),
      btnEl("Alle Abzeichen",()=>{ d.close(); showBadges(); }));
    award(o);
  } else if(first && !store.get("apres_asked")) askName();
}
if(new URLSearchParams(location.search).has("reset") && confirm("Skipass auf diesem Gerät komplett zurücksetzen?")){
  for(const k of ["no","cat","drink","name","asked","stamps","badges","bingo","slalom"]) try{ localStorage.removeItem("apres_"+k); }catch(e){}
  location.replace(location.pathname);
} else {
  phaseTick(); setInterval(phaseTick,1000); readHash(true);
  addEventListener("hashchange",()=>readHash(false));
}
if("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(()=>{});
})();
