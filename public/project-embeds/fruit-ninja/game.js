import {trackHands} from './hand.js';

const game=document.getElementById("game");
const hud=document.getElementById("hud");
const g=game.getContext("2d");
const h=hud.getContext("2d");

game.width=hud.width=innerWidth;
game.height=hud.height=innerHeight;

let hands=[], smooth=[], score=0;

trackHands(pts=>{
 smooth=pts.map((p,i)=>{const prev=smooth[i]||p; return {x:prev.x*0.8+p.x*0.2,y:prev.y*0.8+p.y*0.2}});
 hands=smooth;
});

const assets={};
for(const n of ["apple","banana","lemon","bomb"]){
 assets[n]=new Image();
 assets[n].src=`assets/${n}.png`;
}

let fruits=[],particles=[],trails=[];

function spawn(){
 const isBomb=Math.random()<0.15;
 let type=isBomb?"bomb":["apple","banana","lemon"][Math.floor(Math.random()*3)];

 fruits.push({
   type,
   x:Math.random()*game.width,
   y:game.height+80,
   r:type==="bomb"?70:60,
   img:assets[type],
   vx:(Math.random()*4-2),
   vy:-(10+Math.random()*6),
   sliced:false,
   alpha:1
 });
}
setInterval(spawn,900);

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
     vx:(Math.random()-0.5)*20,
     vy:(Math.random()-0.5)*20,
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

function loop(){
 g.clearRect(0,0,game.width,game.height);

 hands.forEach((hnd,i)=>{
   const hx=(1-hnd.x)*game.width, hy=hnd.y*game.height;
   if(!trails[i]) trails[i]=[];
   trails[i].push({x:hx,y:hy,life:1});
   if(trails[i].length>60) trails[i].shift();
 });

 for(const t of trails){
  for(let i=1;i<t.length;i++){
    const p0=t[i-1], p1=t[i];
    const jitter=(Math.random()-0.5)*8;
    const x0=p0.x+jitter, y0=p0.y+jitter;
    const x1=p1.x+jitter, y1=p1.y+jitter;
    const h1=(i*12)%360, h2=(i*12+120)%360;

    const grad=g.createLinearGradient(x0,y0,x1,y1);
    grad.addColorStop(0,`hsla(${h1},95%,70%,${p1.life})`);
    grad.addColorStop(0.5,`hsla(${(h1+60)%360},95%,65%,${p1.life*0.8})`);
    grad.addColorStop(1,`hsla(${h2},95%,70%,${p1.life})`);

    g.strokeStyle=grad;
    g.lineWidth=50;
    g.globalAlpha=p1.life*0.9;
    g.beginPath(); g.moveTo(x0,y0); g.lineTo(x1,y1); g.stroke();

    g.lineWidth=90;
    g.globalAlpha=p1.life*0.25;
    g.beginPath(); g.moveTo(x0,y0); g.lineTo(x1,y1); g.stroke();

    g.globalAlpha=1;
    p1.life-=0.02;
  }
 }

 for(const f of fruits){
   f.x+=f.vx; f.y+=f.vy; f.vy+=0.3;

   if(!f.sliced){
     g.globalAlpha=f.alpha;
     g.drawImage(f.img,f.x-f.r,f.y-f.r,f.r*2,f.r*2);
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
         spawnJuice(f.x,f.y,"rgba(255,0,0,0.4)");
       }
     }
   } else {
     f.alpha-=0.04;
     g.globalAlpha=Math.max(f.alpha,0.1);
     g.drawImage(f.img,f.x-f.r-30,f.y,f.r*1.4,f.r*1.4);
     g.drawImage(f.img,f.x-f.r+30,f.y,f.r*1.4,f.r*1.4);
     g.globalAlpha=1;
   }
 }

 for(const p of particles){
   p.x+=p.vx; p.y+=p.vy; p.vy+=0.2; p.life-=0.03;
   g.globalAlpha=p.life;
   g.fillStyle=p.color;
   g.beginPath(); g.arc(p.x,p.y,6,0,Math.PI*2); g.fill();
   g.globalAlpha=1;
 }

 hudDraw();
 requestAnimationFrame(loop);
}
loop();