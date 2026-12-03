import {trackHands} from './hand.js';

const game=document.getElementById("game");
const hud=document.getElementById("hud");
const g=game.getContext("2d");
const h=hud.getContext("2d");

game.width=hud.width=innerWidth;
game.height=hud.height=innerHeight;

let hands=[], smooth=[], score=0;

// Real fruits get a whole + sliced texture pair (rendered from the
// low-poly-stylized-fruits-collection model, by Dimitri Matcharashvili
// - https://sketchfab.com/3d-models/low-poly-stylized-fruits-collection-f2f0f61bfba54a018db74ef4ccaffc8b)
// so a slice actually swaps in the real cut-open artwork. Bomb (rendered
// from MagmaFrog's Cartoon Bomb model
// - https://sketchfab.com/3d-models/cartoon-bomb-59581f913606478d83aaebde41ddd2b4)
// has no "sliced" state — it explodes instead (see handleBombHit).
const fruitTypes = ["redapple","greenapple","orange","pear","watermelon","tomato","banana"];
const juiceColor = {
  redapple: "rgba(200,30,30,0.5)",
  greenapple: "rgba(150,200,60,0.5)",
  orange: "rgba(255,150,20,0.5)",
  pear: "rgba(210,220,120,0.5)",
  watermelon: "rgba(230,50,90,0.5)",
  tomato: "rgba(220,40,30,0.5)",
  banana: "rgba(240,230,140,0.5)",
};

const assets={};
for(const n of fruitTypes){
 assets[n]={ whole:new Image(), sliced:new Image() };
 assets[n].whole.src=`assets/${n}.png`;
 assets[n].sliced.src=`assets/${n}_sliced.png`;
}
assets.bomb=new Image();
assets.bomb.src="assets/bomb.png";

let fruits=[],particles=[],trails=[];

// Blade-trail rendering, redesigned after studying mkkellogg/TrailRendererJS
// (a Three.js mesh-ribbon trail library - not usable directly since this
// game has no WebGL/Three.js scene, only Canvas 2D). Borrowed the ideas that
// actually make its trails read as clean instead of the library's Three.js
// mechanics: a smooth continuous ribbon that tapers in width and fades in
// opacity from a full-width head down to a point at the tail, with no
// per-frame randomness.
const TRAIL_LENGTH = 30;    // points per hand's trail
const TRAIL_WIDTH = 45;     // core "blade" width at the head
const TRAIL_GLOW_WIDTH = 40; // outer soft-glow width at the head

function drawTrail(t){
 if(t.length<3) return;
 g.lineCap="round";
 g.lineJoin="round";

 // Quadratic-curve through the points (curve to the midpoint between each
 // pair, using the raw point as the control point) - the standard canvas
 // technique for turning a polyline into a smooth ribbon with zero added
 // dependencies. `age` (0=oldest/tail -> ~1=newest/head) drives both the
 // taper and the fade, deterministically - no jitter, nothing randomized.
 const n=t.length;
 for(let i=1;i<n-1;i++){
   const age=i/n;
   const p0=t[i], p1=t[i+1];
   const mid0={x:(t[i-1].x+p0.x)/2, y:(t[i-1].y+p0.y)/2};
   const mid1={x:(p0.x+p1.x)/2, y:(p0.y+p1.y)/2};

   const hue=(i*10)%360;
   const grad=g.createLinearGradient(mid0.x,mid0.y,mid1.x,mid1.y);
   grad.addColorStop(0,`hsla(${hue},95%,70%,${age})`);
   grad.addColorStop(1,`hsla(${(hue+40)%360},95%,65%,${age})`);
   g.strokeStyle=grad;

   // soft outer glow pass
   g.globalAlpha=age*0.35;
   g.lineWidth=TRAIL_GLOW_WIDTH*age;
   g.beginPath();
   g.moveTo(mid0.x,mid0.y);
   g.quadraticCurveTo(p0.x,p0.y,mid1.x,mid1.y);
   g.stroke();

   // core blade pass, tapering to a point at the tail
   g.globalAlpha=age*0.95;
   g.lineWidth=TRAIL_WIDTH*age;
   g.beginPath();
   g.moveTo(mid0.x,mid0.y);
   g.quadraticCurveTo(p0.x,p0.y,mid1.x,mid1.y);
   g.stroke();
 }
 g.globalAlpha=1;
}

const GRAVITY=0.3; // per normalized (60fps-equivalent) frame - see loop()'s dt
const SPAWN_BELOW=150; // fruits spawn this far below the visible bottom edge

function spawn(){
 const isBomb=Math.random()<0.15;
 let type=isBomb?"bomb":fruitTypes[Math.floor(Math.random()*fruitTypes.length)];

 // Launch velocity is derived from how high we actually want the fruit to
 // rise (in terms of the current, dynamic window height), not a hardcoded
 // number - guarantees every fruit clears well into the visible play area
 // instead of some weak launches barely peeking over the bottom edge.
 // apex height h needs vy = sqrt(2 * GRAVITY * h) (from v^2 = 2*g*h).
 const minApex=SPAWN_BELOW+game.height*0.60; // weakest launch still clears 60% up the screen
 const maxApex=SPAWN_BELOW+game.height*0.95; // strongest launch nearly reaches the top
 const minVy=Math.sqrt(2*GRAVITY*minApex);
 const maxVy=Math.sqrt(2*GRAVITY*maxApex);

 fruits.push({
   type,
   x:Math.random()*game.width,
   y:game.height+SPAWN_BELOW,
   r:type==="bomb"?70:60,
   vx:(Math.random()*3-1),
   vy:-(minVy+Math.random()*(maxVy-minVy)),
   sliced:false,
   alpha:1
 });
}

function spawnJuice(x,y,c){
 for(let i=0;i<25;i++){
   particles.push({x,y,vx:(Math.random()-0.5)*12,vy:(Math.random()-0.5)*12,life:1,color:c});
 }
}

function handleBombHit(f){
 score-=25; if(score<0) score=0;
 hud.style.background="rgba(255,0,0,0.3)";
 setTimeout(()=>hud.style.background="transparent",150);
 for(let i=0;i<40;i++){
   particles.push({
     x:f.x,y:f.y,
     vx:(Math.random()-0.5)*100,
     vy:(Math.random()-0.5)*100,
     life:1,
     color:"rgba(255,50,50,0.8)"
   });
 }
}

function hudDraw(){
 h.clearRect(0,0,hud.width,hud.height);
 h.fillStyle="white";
 h.font="bold 28px Arial";
 h.fillText("Score: "+score,20,40);
}

let lastTime=null;

function loop(now){
 // Delta-time normalization: without this, every physics increment below
 // assumes a steady ~60fps rAF callback rate. MediaPipe hand-tracking runs
 // on this same main thread and does measurably more synchronous work per
 // frame while actively computing landmarks than when no hand is detected -
 // that competing load changes how often rAF actually fires, which was
 // directly changing how fast fruit rose in real time. `dt` (in units of
 // "1 = one 60fps-equivalent frame") makes every update below independent
 // of the actual frame rate. Clamped so a stall (e.g. a backgrounded tab)
 // doesn't cause a huge catch-up jump when the tab regains focus.
 const dt=lastTime===null?1:Math.min((now-lastTime)/16.6667,3);
 lastTime=now;

 g.clearRect(0,0,game.width,game.height);

 hands.forEach((hnd,i)=>{
   const hx=(1-hnd.x)*game.width, hy=hnd.y*game.height;
   if(!trails[i]) trails[i]=[];
   trails[i].push({x:hx,y:hy});
   if(trails[i].length>TRAIL_LENGTH) trails[i].shift();
 });

 for(const t of trails) drawTrail(t);

 for(const f of fruits){
   f.x+=f.vx*dt; f.y+=f.vy*dt; f.vy+=GRAVITY*dt;

   if(!f.sliced){
     const wholeImg = f.type==="bomb" ? assets.bomb : assets[f.type].whole;
     g.globalAlpha=f.alpha;
     g.drawImage(wholeImg,f.x-f.r,f.y-f.r,f.r*2,f.r*2);
     g.globalAlpha=1;

     for(const hnd of hands){
       const hx=(1-hnd.x)*game.width, hy=hnd.y*game.height;
       if(Math.hypot(f.x-hx,f.y-hy)<f.r+40){

         if(f.type==="bomb"){
           f.sliced=true;
           handleBombHit(f);
           continue;
         }

         score+=10;
         f.sliced=true;
         spawnJuice(f.x,f.y,juiceColor[f.type]);
       }
     }
   } else {
     f.alpha-=0.04*dt;
     g.globalAlpha=Math.max(f.alpha,0.1);
     if(f.type==="bomb"){
       // no "sliced bomb" art - it just breaks apart into debris
       g.drawImage(assets.bomb,f.x-f.r-30,f.y,f.r*1.4,f.r*1.4);
       g.drawImage(assets.bomb,f.x-f.r+30,f.y,f.r*1.4,f.r*1.4);
     } else {
       // the real sliced-fruit artwork - this IS the cut fruit, not a
       // duplicated whole image
       g.drawImage(assets[f.type].sliced,f.x-f.r,f.y-f.r,f.r*2,f.r*2);
     }
     g.globalAlpha=1;
   }
 }

 for(const p of particles){
   p.x+=p.vx*dt; p.y+=p.vy*dt; p.vy+=0.2*dt; p.life-=0.03*dt;
   g.globalAlpha=p.life;
   g.fillStyle=p.color;
   g.beginPath(); g.arc(p.x,p.y,6,0,Math.PI*2); g.fill();
   g.globalAlpha=1;
 }

 hudDraw();
 requestAnimationFrame(loop);
}

// Camera access, hand-tracking, and the game loop only begin once the
// player clicks "Start" - not automatically on page load.
function startGame(){
 trackHands(pts=>{
   smooth=pts.map((p,i)=>{const prev=smooth[i]||p; return {x:prev.x*0.8+p.x*0.2,y:prev.y*0.8+p.y*0.2}});
   hands=smooth;
 });
 setInterval(spawn,1800);
 requestAnimationFrame(loop); // (not loop() directly) so the first call also gets a real timestamp for dt
}

document.getElementById("start-btn").addEventListener("click",()=>{
 document.getElementById("start-overlay").style.display="none";
 startGame();
});