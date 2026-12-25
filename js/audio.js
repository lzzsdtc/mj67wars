'use strict';
// ================== 音效 ==================
let actx=null,muted=false,noiseBuf=null;
function initAudio(){try{if(!actx)actx=new(window.AudioContext||window.webkitAudioContext)();if(actx.state==='suspended')actx.resume();startMusic();}catch(e){}}
function tone(f,dur,type,vol,slide){if(!actx||muted)return;const t=actx.currentTime,o=actx.createOscillator(),g=actx.createGain();o.type=type||'square';o.frequency.setValueAtTime(f,t);if(slide)o.frequency.exponentialRampToValueAtTime(Math.max(20,f+slide),t+dur);g.gain.setValueAtTime(vol||.08,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);o.connect(g);g.connect(actx.destination);o.start(t);o.stop(t+dur);}
function noise(dur,vol,freq){if(!actx||muted)return;if(!noiseBuf){noiseBuf=actx.createBuffer(1,actx.sampleRate*.6,actx.sampleRate);const d=noiseBuf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;}
  const t=actx.currentTime,s=actx.createBufferSource(),f=actx.createBiquadFilter(),g=actx.createGain();s.buffer=noiseBuf;f.type='lowpass';f.frequency.value=freq||1200;g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);s.connect(f);f.connect(g);g.connect(actx.destination);s.start(t);s.stop(t+dur);}
function seq(n,dt,type,vol){n.forEach((f,i)=>setTimeout(()=>tone(f,dt/1000*1.3,type||'square',vol||.07),i*dt));}
const SFX={
  swing:()=>noise(.07,.08,3000),
  hit:big=>{noise(big?.22:.1,big?.35:.22,900);tone(big?110:180,.1,'square',.08,-60);},
  jump:()=>tone(200,.16,'square',.06,260),
  land:()=>{tone(70,.3,'sine',.4,-30);noise(.25,.3,400);},
  thud:()=>tone(90,.1,'sine',.25,-30),
  web:()=>tone(1300,.13,'sawtooth',.04,-1000),
  eat:()=>{tone(500,.06,'square',.06);setTimeout(()=>tone(700,.08,'square',.06),70);setTimeout(()=>tone(85,.4,'sawtooth',.12,-25),260);},
  cola:()=>tone(500,.25,'triangle',.1,600),
  hurt:()=>tone(420,.25,'square',.08,-320),
  shoot:()=>{noise(.08,.15,2500);tone(800,.05,'square',.04,-400);},
  zap:()=>tone(1500,.15,'sawtooth',.05,-1200),
  boom:()=>{noise(.6,.45,300);tone(60,.5,'sine',.35,-30);},
  special:()=>tone(150,.6,'square',.09,900),
  boss:()=>{tone(110,.4,'sawtooth',.1);setTimeout(()=>tone(98,.7,'sawtooth',.1),400);},
  win:()=>seq([523,659,784,1047,784,1047],110),
  die:()=>seq([440,330,247,165,110],160,'triangle',.1),
  dash:()=>noise(.35,.15,800),
  whip:()=>tone(300,.25,'sawtooth',.07,-220),
  shield:()=>tone(500,.12,'triangle',.06,500),
  block:()=>{tone(1100,.08,'square',.05,-500);noise(.06,.12,4000);},
  shieldBreak:()=>{noise(.35,.3,2500);tone(700,.4,'sawtooth',.08,-600);},
  laugh:()=>seq([523,440,523,440,523,392,466,349],75,'square',.065),
  domain:()=>{tone(55,1.5,'sawtooth',.12,480);noise(1.1,.26,650);},
  splat:()=>{noise(.12,.18,520);tone(160,.1,'sine',.12,-80);},
  bite:()=>{tone(320,.05,'square',.07,-110);noise(.05,.12,1600);},
  tick:()=>tone(680,.04,'square',.04,120),
  parry:()=>{tone(1400,.14,'triangle',.12,700);tone(2100,.18,'square',.05,400);},
  upper:()=>{tone(240,.18,'sawtooth',.08,520);noise(.08,.12,2600);},
  roll:()=>{noise(.18,.14,900);tone(160,.16,'triangle',.09,120);},
  honk:()=>{tone(392,.11,'sawtooth',.08);setTimeout(()=>tone(330,.16,'sawtooth',.09),120);},
  fart:()=>{tone(115,.28,'sawtooth',.11,-65);noise(.26,.16,320);},
  heal:()=>seq([523,659,784,1047],55,'triangle',.07),
  beam:()=>{tone(95,.65,'sawtooth',.13,260);noise(.55,.28,1600);},
  portal:()=>seq([660,880,1100,1320,1760],48,'triangle',.065),
  time:()=>seq([1047,1319,1568,1319,2093],55,'sine',.07),
  snap:()=>{noise(.07,.45,5200);tone(2400,.06,'square',.14,-1800);setTimeout(()=>{tone(70,.85,'sine',.35,-45);noise(.55,.24,420);},65);},
  jet:()=>{noise(.38,.2,1400);tone(260,.34,'sawtooth',.06,380);},
  zako:()=>seq([784,1047,1319],45,'triangle',.065),
  dance:()=>seq([523,659,784,659,880,1047,880,1047],65,'triangle',.065),
};
const MEL=[60,0,63,0,67,0,63,65,67,0,70,0,67,65,63,0,58,0,62,0,65,0,62,63,65,0,67,0,65,63,62,0];
const BAS=[36,0,48,0,36,0,48,0,39,0,51,0,39,0,51,0,34,0,46,0,34,0,46,0,38,0,50,0,38,0,50,0];
let musicTimer=null,mstep=0;
const midi=n=>440*Math.pow(2,(n-69)/12);
function startMusic(){if(musicTimer)return;musicTimer=setInterval(()=>{if(!actx||muted||paused)return;if(state!=='play'&&state!=='title'&&state!=='vs')return;
  const m=MEL[mstep%MEL.length],b=BAS[mstep%BAS.length];if(m)tone(midi(m+12),.12,'square',.022);if(b)tone(midi(b),.16,'triangle',.07);mstep++;},140);}
