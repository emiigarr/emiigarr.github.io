import "https://cdn.jsdelivr.net/npm/@mediapipe/hands/hands.js";
import "https://cdn.jsdelivr.net/npm/@mediapipe/camera_utils/camera_utils.js";

export function trackHands(cb){
 const video=document.getElementById("webcam");
 const hands=new Hands({locateFile:f=>`https://cdn.jsdelivr.net/npm/@mediapipe/hands/${f}`});
 hands.setOptions({maxNumHands:2,modelComplexity:1,minDetectionConfidence:0.5,minTrackingConfidence:0.5});
 hands.onResults(res=>{
   let pts=[];
   for(const lm of res.multiHandLandmarks||[]){
     const p=lm[8];
     pts.push({x:p.x,y:p.y});
   }
   cb(pts);
 });
 const cam=new Camera(video,{
   onFrame:async()=>{await hands.send({image:video});},
   width:1280,height:720,facingMode:"user"
 });
 cam.start();
}