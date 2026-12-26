'use strict';
// ================== 基础设置 ==================
const stageEl=document.getElementById('stage'),touchEl=document.getElementById('touch'),cvs=document.getElementById('c'),ctx=cvs.getContext('2d');
const W=320,H=180,GY=156,SC=2;
cvs.width=W*SC;cvs.height=H*SC;
let stageRot=false;
const isMobile=()=>matchMedia('(pointer:coarse)').matches||/Mobi|Android|iPhone|iPad|iPod|HarmonyOS/i.test(navigator.userAgent);
function resize(){
  const vw=innerWidth,vh=innerHeight,mob=isMobile();
  const ae=document.activeElement,typing=!!(ae&&(ae.tagName==='INPUT'||ae.tagName==='TEXTAREA'));
  const ori=screen.orientation&&typeof screen.orientation.type==='string'?screen.orientation.type:'';
  const portrait=typing?(ori?ori.startsWith('portrait'):stageRot):vh>vw;
  stageRot=mob&&portrait;
  const sw=stageRot?vh:vw,sh=stageRot?vw:vh;
  stageEl.style.width=sw+'px';stageEl.style.height=sh+'px';
  stageEl.style.transform=stageRot?`translate(${vw}px,0) rotate(90deg)`:'';
  stageEl.classList.toggle('rotated',stageRot);
  stageEl.classList.toggle('compact',sh<=440||sw<=700);
  stageEl.classList.toggle('tiny',sh<=360||sw<=600);
  const s=Math.min(sw/W,sh/H);
  cvs.style.width=Math.floor(W*s)+'px';cvs.style.height=Math.floor(H*s)+'px';
  touchEl.classList.toggle('show',mob||'ontouchstart' in window||navigator.maxTouchPoints>0);
}
// shortcut: iOS Safari/browsers block forced OS orientation lock without fullscreen; CSS-rotate portrait phones and best-effort lock on first tap.
function lockLandscape(){try{if(screen.orientation&&screen.orientation.lock)screen.orientation.lock('landscape').catch(()=>{});}catch(e){}}
let FLASH=false;
function r(x,y,w,h,c){ctx.fillStyle=FLASH?'#fff':c;ctx.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h));}
function ell(cx,cy,rx,ry,c){for(let dy=-ry;dy<=ry;dy++){const w=Math.round(rx*Math.sqrt(Math.max(0,1-(dy*dy)/(ry*ry))));if(w>0)r(cx-w,cy+dy,w*2,1,c);}}
function txt(s,x,y,size,col,align){ctx.font=`bold ${size}px "Microsoft YaHei","PingFang SC","Heiti SC",sans-serif`;ctx.textAlign=align||'center';ctx.textBaseline='middle';ctx.lineWidth=Math.max(2,size/3.5);ctx.strokeStyle='#000';ctx.lineJoin='round';ctx.strokeText(s,x,y);ctx.fillStyle=col;ctx.fillText(s,x,y);}
function rng(seed){return()=>{seed=(seed*16807)%2147483647;return(seed-1)/2147483646;};}
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const overlap=(a,b)=>a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y;

// ================== 输入 ==================
const keys={},pressed={},keys2={},pressed2={};
let joyX=0,joyY=0,joyPid=null,tapDir=0,tapT=0,tapDir2=0,tapT2=0;
const KEYMAP={ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',ArrowUp:'up',KeyW:'up',Space:'jump',ArrowDown:'down',KeyS:'down',KeyJ:'punch',KeyZ:'punch',KeyK:'web',KeyX:'web',KeyL:'special',KeyC:'special',KeyU:'guard',ShiftLeft:'guard',ShiftRight:'guard',Enter:'start',KeyM:'mute',KeyP:'pause',Escape:'pause',KeyR:'menu',Backspace:'menu',KeyQ:'diffPrev',KeyE:'diffNext',Digit1:'n1',Digit2:'n2',Digit3:'n3',Digit4:'n4',Digit5:'n5',Digit6:'n6',Digit7:'n7',Digit8:'n8',Digit9:'n9',Digit0:'n10'};
// 同屏双人模式独立键位（仅限电脑）：P1 用 WASD+Space+J/K/L/U/左Shift，P2 用方向键+小键盘数字(兼容NumLock开关)
const KEYMAP_P1={KeyA:'left',KeyD:'right',KeyW:'up',KeyS:'down',Space:'jump',KeyJ:'punch',KeyK:'web',KeyL:'special',KeyU:'guard',ShiftLeft:'guard',Enter:'start',KeyP:'pause',Escape:'pause',KeyR:'menu',Backspace:'menu',KeyM:'mute'};
const KEYMAP_P2={ArrowLeft:'left',ArrowRight:'right',ArrowUp:'up',ArrowDown:'down',Numpad0:'jump',Numpad1:'punch',Numpad2:'web',Numpad3:'special',Numpad4:'guard',Numpad5:'guard',ShiftRight:'guard',NumpadEnter:'start'};
const joyEl=document.getElementById('joy'),joyKnob=document.getElementById('joy-knob'),spBtn=document.getElementById('tb-sp');
function resetJoy(){joyPid=null;joyX=0;joyY=0;joyEl.classList.remove('active');joyKnob.style.transform='translate(0px,0px)';}
function clearInputs(){for(const k in keys)keys[k]=false;for(const k in keys2)keys2[k]=false;for(const k in pressed2)pressed2[k]=false;tapT=0;tapT2=0;resetJoy();document.querySelectorAll('.tb.act').forEach(el=>el.classList.remove('act'));}
function setJoyFromEvent(e){
  const rc=joyEl.getBoundingClientRect(),cx=rc.left+rc.width/2,cy=rc.top+rc.height/2;
  const base=joyEl.offsetWidth||156,sc=(stageRot?rc.height:rc.width)/base||1,R=base*.31;
  let dx=(stageRot?(e.clientY-cy):(e.clientX-cx))/sc;
  let dy=(stageRot?(cx-e.clientX):(e.clientY-cy))/sc;
  const dist=Math.hypot(dx,dy);
  if(dist>R){dx=dx/dist*R;dy=dy/dist*R;}
  joyX=Math.abs(dx/R)<.18?0:dx/R;joyY=Math.abs(dy/R)<.18?0:dy/R;
  joyKnob.style.transform=`translate(${Math.round(dx)}px,${Math.round(dy)}px)`;
}
const HOME_CARDS=[
  {x:132,y:44,w:178,h:48,mode:'story',title:'剧情模式',s1:'单人闯关 · 3大章 共15关',s2:'1400万种结局(未完结)·三章开放',col:'#ffd60a',bg:'rgba(127,29,29,.62)',hov:'rgba(185,28,28,.82)'},
  {x:132,y:100,w:178,h:48,mode:'vs',title:'联机对战',s1:'跨地区云联机 · 同屏2P(限电脑)',s2:'3v3车轮战 · 14平衡角色 · 含练手',col:'#38bdf8',bg:'rgba(14,116,144,.62)',hov:'rgba(2,132,199,.84)'},
];
let storyDiff=1; // 0=区 1=普通人 2=愤怒的普通人
const STORY_DIFFS=[
  {id:0,name:'区',tag:'简单',col:'#4ade80',bg:'rgba(20,83,45,.82)',pHp:1.35,pDmg:1.3,eHp:.72,eDmg:.65,eTempo:1.3,dropBonus:.15,mazeSpd:.78,mazeDmg:.65,mazeSq:.65,scoreMult:.8},
  {id:1,name:'普通人',tag:'普通',col:'#fde047',bg:'rgba(161,98,7,.82)',pHp:1,pDmg:1,eHp:1,eDmg:1,eTempo:1,dropBonus:0,mazeSpd:1,mazeDmg:1,mazeSq:1,scoreMult:1},
  {id:2,name:'愤怒的普通人',tag:'困难',col:'#f87171',bg:'rgba(153,27,27,.86)',pHp:.85,pDmg:.88,eHp:1.38,eDmg:1.4,eTempo:.74,dropBonus:-.08,mazeSpd:1.2,mazeDmg:1.35,mazeSq:1.35,scoreMult:1.5},
];
const sDiff=()=>STORY_DIFFS[storyDiff]||STORY_DIFFS[1];
const STORY_DIFF_PILLS=[
  {d:0,x:152,y:22,w:34,h:12,lbl:'区'},
  {d:1,x:189,y:22,w:48,h:12,lbl:'普通人'},
  {d:2,x:240,y:22,w:72,h:12,lbl:'愤怒的普通人'},
];
const STORY_BACK={x:128,y:144,w:64,h:15};
const VS_HUB_BACK={x:264,y:9,w:46,h:15};
const VS_HUB_CARDS=[
  {x:132,y:26,w:178,h:29,k:'create',title:'创建房间',sub:'跨地区远程联机 · 生成 MJ- 房号',col:'#38bdf8',bg:'rgba(14,116,144,.58)',hov:'#0369a1'},
  {x:132,y:58,w:178,h:29,k:'join',title:'加入房间',sub:'输入好友房间号 · 跨网远程直连',col:'#c084fc',bg:'rgba(107,33,168,.58)',hov:'#7e22ce'},
  {x:132,y:90,w:178,h:29,k:'local',title:'同屏对战 (限电脑)',sub:'P1:WASD+JKL/U · P2:方向+小键盘',col:'#fb923c',bg:'rgba(154,52,18,.58)',hov:'#c2410c'},
  {x:132,y:122,w:178,h:42,k:'ai',title:'人机练手',sub:'单人 3v3 练习 · 选下方难度',col:'#facc15',bg:'rgba(161,98,7,.55)',hov:'#a16207'},
];
const VS_DIFF_PILLS=[0,1,2].map(d=>({d,x:172+d*44,y:149,w:40,h:12,lbl:['简单','普通','困难'][d]}));
const chTabRect=ch=>ch===1?{x:131,y:39,w:36,h:12}:ch===2?{x:169,y:39,w:92,h:12}:{x:263,y:39,w:46,h:12};
const stageRect=row=>{const n=visibleStages().length,step=n>6?12:14,h=n>6?10.8:12.5;return{x:132,y:54+row*step,w:176,h};};
const allyCardRect=i=>({x:14+i*75,y:54,w:67,h:84});
const visibleStages=()=>LEVELS.map((L,i)=>({L,i})).filter(o=>o.L.ch===LEVELS[menuIdx].ch);
const INTRO_BTN={x:92,y:139,w:136,h:25};
const CUT_SKIP_BTN={x:226,y:150,w:88,h:24};
const CLEAR_BTN={x:82,y:114,w:156,h:25};
const OVER_BTNS={retry:{x:46,y:116,w:106,h:25},menu:{x:168,y:116,w:106,h:25}};
const WIN_BTNS={next:{x:114,y:141,w:116,h:24},menu:{x:236,y:141,w:78,h:24},solo:{x:144,y:141,w:128,h:24}};
const PAUSE_BTNS=[{x:82,y:88,w:156,h:24,lbl:'继续游戏 (P)',col:'#4ade80'},{x:82,y:120,w:156,h:24,lbl:'返回选关 (R)',col:'#f87171'}];
const VS_DISC_BTN={x:92,y:102,w:136,h:22};
const inRectPad=(x,y,b,p)=>x>=b.x-p&&x<=b.x+b.w+p&&y>=b.y-p&&y<=b.y+b.h+p;
function drawBtnBox(b,lbl,col,bgc){
  r(b.x,b.y,b.w,b.h,bgc||'rgba(30,41,59,.92)');
  const bc=col||'#94a3b8';
  r(b.x,b.y,b.w,1.5,bc);r(b.x,b.y+b.h-1.5,b.w,1.5,bc);
  r(b.x,b.y,1.5,b.h,bc);r(b.x+b.w-1.5,b.y,1.5,b.h,bc);
  txt(lbl,b.x+b.w/2,b.y+b.h/2+.5,7.2,col||'#fff');
}
function winNextLabel(){
  if((winEnding==='thanosLow'||winEnding==='thanosBeat')&&levelIdx===6&&LEVELS[7])return '进 2-2 奇异大专 ▶';
  if((winEnding==='dazhuanLow'||winEnding==='dazhuanBeat')&&levelIdx===7&&LEVELS[8])return '进 2-3 蚁人潜行 ▶';
  if(winEnding==='antmanWin'&&levelIdx===8&&LEVELS[9])return '进 2-4 绿巨人单挑 ▶';
  if((winEnding==='hulkLow'||winEnding==='hulkBeat')&&levelIdx===9&&LEVELS[10])return '进 2-5 钢蛋侠 ▶';
  if((winEnding==='gangdanLow'||winEnding==='gangdanBeat')&&levelIdx===10&&LEVELS[11])return '进 2-6 小浣熊 ▶';
  if((winEnding==='raccoonLow'||winEnding==='raccoonBeat')&&levelIdx===11&&LEVELS[12])return '进 2-7 雷霆打击 ▶';
  return '';
}
const STAGE_DBL_MS=500;
let lastStageTapIdx=-1,lastStageTapT=0;
function clearStageTap(){lastStageTapIdx=-1;lastStageTapT=0;}
function canvasPt(e){
  const rc=cvs.getBoundingClientRect(),rw=rc.width||1,rh=rc.height||1;
  return stageRot?[(e.clientY-rc.top)*W/rh,(rc.right-e.clientX)*H/rw]:[(e.clientX-rc.left)*W/rw,(e.clientY-rc.top)*H/rh];
}
// ================== 状态 ==================
let state='title',frame=0,levelIdx=0,score=0,levelStartScore=0,paused=false;
let player=null,enemies=[],projs=[],items=[],parts=[],texts=[];
let camX=0,camLock=0,waveIdx=0,activeWave=false,spawnQ=[],spawnT=0,goT=0,shake=0,hitstop=0;
let introT=0,clearT=0,clearDelay=0,winT=0,overT=0,bossRefs=[],bossBanner=0,hintT=0,bg=null,titleCam=0;
let piles=[],puddles=[],webLines=[],cutT=0,cutMode='joker',cutActors=[],whiteT=0,waitT=0,menuIdx=0,plazaDone=false,plazaPending=false;
let comboHits=0,comboDecay=0,comboPop=0,winEnding='default',overReason='normal',skyPortals=[],cutProps={},maze=null;
let hazards=[],allies=[],allyRoster=null,allyUsed=false,allySelectT=0,allyCursor=0,amjFallenX=46,ch3WinBranch='A',savedRdjRef=null;

const BASE_HP=150,DMG_MULT=1.3,MAX_ENERGY=300,SUPER_COST=80;
const VS_VER=2,VS_EMAX=100,VS_SUPER=100,VS_L=14,VS_R=306,VS_SEND_EVERY=2;
const VSKEYS=['left','right','up','down','jump','punch','web','special','guard','start','menu','roll','pause'];
const VS_THEMES=['endgame','plaza','plazaDay','street','roof','diner','lab'];
let vs=null,vsClickQ=null,vsHoverBtn=-1,titleMode='home',homeIdx=0;
const vsCellRect=i=>({x:7+(i%7)*44,y:25+Math.floor(i/7)*33,w:42,h:30});
const VS_TITLE_BTNS=[{x:128,y:143,w:74,h:18,lbl:'创建房间',col:'#38bdf8',bg:'rgba(14,116,144,.58)',hov:'#0284c7'},
  {x:206,y:143,w:74,h:18,lbl:'加入房间',col:'#c084fc',bg:'rgba(107,33,168,.58)',hov:'#7e22ce'},
  {x:284,y:143,w:28,h:18,lbl:'练手',col:'#facc15',bg:'rgba(161,98,7,.55)',hov:'#ca8a04'}];
const VS_SEL_BTNS={rand:{x:6,y:160,w:52,h:15},undo:{x:62,y:160,w:34,h:15},theme:{x:100,y:160,w:88,h:15},exit:{x:262,y:160,w:52,h:15}};
const VS_OVER_BTNS=[{x:26,y:133,w:86,h:24,k:'rematch',m:1,lbl:'再来一局(选人)',col:'#7dd3fc'},
  {x:117,y:133,w:86,h:24,k:'rematch',m:2,lbl:'同阵容重开',col:'#86efac'},
  {x:208,y:133,w:86,h:24,k:'exit',m:0,lbl:'返回主菜单',col:'#fca5a5'}];
const VS_MENU_BTNS=[{x:88,y:88,w:144,h:23,k:'resume',lbl:'继续对战 (Esc)',col:'#4ade80'},
  {x:88,y:116,w:144,h:23,k:'exit',lbl:'退出并返回主菜单 (R)',col:'#f87171'}];
const inRect=(x,y,b)=>x>=b.x&&x<=b.x+b.w&&y>=b.y&&y<=b.y+b.h;
