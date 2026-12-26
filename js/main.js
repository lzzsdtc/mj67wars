'use strict';
function startGame(idx){clearStageTap();levelIdx=idx||0;score=0;player=newPlayer(0,LEVELS[levelIdx].hero);overReason='normal';winEnding='default';
  if(levelIdx===3){bg=genBG('lab',1100);camX=780;player=newPlayer(30);player.x=camX+86;startCutscene();}
  else if(levelIdx===6){bg=genBG('plazaDay',760);camX=220;player=newPlayer(30);player.x=camX+84;startRaccoonCutscene();}
  else if(levelIdx===4||levelIdx===5||levelIdx>=9){beginLevel();}
  else gotoIntro();}
function gotoIntro(){state='intro';introT=0;}
function beginLevel(skipIntroCut){
  const L=LEVELS[levelIdx];levelStartScore=score;overReason='normal';
  const en=player?player.energy:0;player=newPlayer(Math.max(30,en),L.hero||'amj');
  if(L.giantMode){const ghp=Math.round(2500*sDiff().pHp);player.hp=ghp;player.maxHp=ghp;player.scale=1.9;player.hasPei=true;player.giantMode=true;}
  enemies=[];projs=[];parts=[];texts=[];spawnQ=[];skyPortals=[];
  hazards=[];allies=[];allyRoster=null;allyUsed=false;savedRdjRef=null;
  items=L.items.map(i=>({x:i.x,y:GY,vy:0,type:i.type}));
  piles=(L.piles||[]).map(p=>typeof p==='number'?{x:p,bites:0,maxBites:2,hpBonus:20,energyBonus:15,giant:false,wob:0,eaten:false}:Object.assign({bites:0,maxBites:3,hpBonus:50,energyBonus:35,giant:true,wob:0,eaten:false},p));
  puddles=[];webLines=[];waitT=0;plazaDone=!L.plazaCut;plazaPending=false;comboHits=0;comboDecay=0;comboPop=0;
  camX=0;camLock=0;waveIdx=0;activeWave=false;goT=0;shake=0;hitstop=0;clearDelay=0;bossRefs=[];bossBanner=0;hintT=levelIdx===0?600:(L.thanosStart||L.hulkStart||L.gangdanStart||L.raccoonStart||L.thorStart||L.rdjStart)?0:levelIdx>=3?220:180;
  bg=genBG(L.theme,L.len);state='play';paused=false;maze=null;
  if(L.pastorStart&&!skipIntroCut)startPastorIntroCutscene();
  if(L.hulkStart&&!skipIntroCut)startHulkIntroCutscene();
  if(L.gangdanStart&&!skipIntroCut)startGangdanIntroCutscene();
  if(L.raccoonStart&&!skipIntroCut)startRaccoonBossIntroCutscene();
  if(L.thorStart&&!skipIntroCut)startThorIntroCutscene();
  if(L.rdjStart===1&&!skipIntroCut)startRdj1IntroCutscene();
  if(L.rdjStart===2&&!skipIntroCut)startRdj2IntroCutscene();
  if(L.maze)initMaze();
}

function initMaze(){
  player.x=118;player.y=103;player.energy=0;player.face=1;player.inv=0;
  maze={gx:36,gy:103,gdx:1,gdy:0,pathIdx:1,sprayT:72,sprayWind:0,squeeze:0,jets:[],
    deadWarn:[false,false,false],inEnd:false,growT:0,dashT:0,dashCD:0,dashVx:0,dashVy:0,dist:82};
  camX=0;hintT=0;
}
function mazePointOk(x,y,sq){
  const sh=(sq||0)*13;
  for(const s of MAZE_SEGS){
    const x1=s.o==='v'?s.x1+sh:s.x1,x2=s.o==='v'?s.x2-sh:s.x2;
    const y1=s.o==='h'?s.y1+sh:(s.o==='end'?s.y1+sh*.4:s.y1);
    const y2=s.o==='h'?s.y2-sh:(s.o==='end'?s.y2-sh*.4:s.y2);
    if(x>=x1&&x<=x2&&y>=y1&&y<=y2)return true;
  }
  return false;
}
function mazeCanStand(x,y,sq){
  const rad=4;
  return mazePointOk(x-rad,y-rad,sq)&&mazePointOk(x+rad,y-rad,sq)&&mazePointOk(x-rad,y+rad,sq)&&mazePointOk(x+rad,y+rad,sq);
}
function hurtMazePlayer(dmg,word,col){
  const p=player;if(p.dead||p.inv>0)return;
  const ed=Math.max(1,Math.round(dmg*sDiff().mazeDmg));
  p.hp-=ed;p.inv=44;shake=Math.max(shake,ed>=20?6:4);
  if(ed>=20)SFX.hurt();else SFX.splat();
  sparks(p.x,p.y,8,col||'#ff5d5d');popText(word+' -'+ed,p.x,p.y-16,col||'#ff5d5d',9);
  if(p.hp<=0){p.hp=0;p.dead=true;overReason='mazeHp';state='gameover';overT=0;SFX.die();}
}
function updateMaze(){
  const p=player,m=maze;
  if(p.inv>0)p.inv--;if(m.dashCD>0)m.dashCD--;
  // 到达终点并按大招 L 变大！
  if(m.growT>0){
    m.growT++;
    if(m.growT%4===0)ring(p.x,p.y,24+m.growT*3.5,m.growT%8?'#38bdf8':'#ef4444');
    if(m.growT===36){whiteT=36;shake=16;SFX.boom();}
    if(m.growT>=52){startAntmanWinCutscene();return;}
    updateFX();return;
  }
  // 4方向/360°轮盘移动 + 短冲刺
  let ix=(keys.right?1:0)-(keys.left?1:0),iy=(keys.down?1:0)-(keys.up?1:0);
  if(!ix&&Math.abs(joyX)>.18)ix=clamp(joyX*1.3,-1,1);
  if(!iy&&Math.abs(joyY)>.18)iy=clamp(joyY*1.3,-1,1);
  const mag=Math.hypot(ix,iy);if(mag>1){ix/=mag;iy/=mag;}
  if(Math.abs(ix)>.1)p.face=ix>0?1:-1;
  if((pressed.punch||pressed.jump)&&m.dashCD<=0&&m.dashT<=0){
    m.dashT=11;m.dashCD=36;p.inv=Math.max(p.inv,12);
    m.dashVx=mag>.1?ix*3.8:p.face*3.8;m.dashVy=mag>.1?iy*3.8:0;
    SFX.roll();sparks(p.x,p.y,6,'#38bdf8');
  }
  const spd=1.85;
  let vx=m.dashT>0?m.dashVx:ix*spd,vy=m.dashT>0?m.dashVy:iy*spd;
  if(m.dashT>0)m.dashT--;
  if(mazeCanStand(p.x+vx,p.y,m.squeeze))p.x+=vx;
  else if(mazeCanStand(p.x+vx*.4,p.y,m.squeeze))p.x+=vx*.4;
  if(mazeCanStand(p.x,p.y+vy,m.squeeze))p.y+=vy;
  else if(mazeCanStand(p.x,p.y+vy*.4,m.squeeze))p.y+=vy*.4;
  p.vx=vx;p.vy=vy;
  // 若通道正在收缩，将边缘角色轻推回通道中心，直到彻底夹死
  if(!mazeCanStand(p.x,p.y,m.squeeze)){
    let best=null,bd=1e9;
    for(const s of MAZE_SEGS){const cx=clamp(p.x,s.x1+14,s.x2-14),cy=clamp(p.y,s.y1+14,s.y2-14),d=Math.hypot(p.x-cx,p.y-cy);if(d<bd){bd=d;best=[cx,cy];}}
    if(best){p.x+=(best[0]-p.x)*.25;p.y+=(best[1]-p.y)*.25;}
  }
  // 检测三条岔路口死路提示
  for(const s of MAZE_SEGS){
    if(s.dead==null)continue;
    const near=p.x>s.x2-88&&p.x<=s.x2+2&&p.y>=s.y1-4&&p.y<=s.y2+4;
    if(near&&!m.deadWarn[s.dead]){m.deadWarn[s.dead]=true;popText('死路！赶紧退回去！',p.x,p.y-16,'#fde047',9);SFX.tick();}
    else if(!near&&p.x<s.x2-120)m.deadWarn[s.dead]=false;
  }
  // 终点检测：到达终点后能量自动满，可按 L 变大！
  const wasEnd=m.inEnd;m.inEnd=p.x>=1165;
  if(m.inEnd){
    p.energy=Math.max(p.energy,100);
    if(!wasEnd){popText('到达终点！按 L 变大！',p.x-10,p.y-22,'#fde047',10);SFX.heal();}
    if(pressed.special){
      m.growT=1;p.energy=0;SFX.special();SFX.domain();shake=12;
      popText('变大!!!',p.x,p.y-24,'#38bdf8',14);return;
    }
  }
  // 绿色圆柱体沿主路径持续逼近
  if(m.pathIdx<MAZE_PATH.length){
    const[tx,ty]=MAZE_PATH[m.pathIdx],dx=tx-m.gx,dy=ty-m.gy,d=Math.hypot(dx,dy);
    const gspd=((p.x<m.gx+24)?.52:.86)*sDiff().mazeSpd;
    if(d<=gspd){m.gx=tx;m.gy=ty;m.pathIdx++;}
    else{m.gdx=dx/d;m.gdy=dy/d;m.gx+=m.gdx*gspd;m.gy+=m.gdy*gspd;}
  }
  // 碰撞绿色圆柱体扣血
  const dist=Math.hypot(p.x-m.gx,p.y-m.gy);m.dist=dist;
  if(dist<16){hurtMazePlayer(22,'撞到绿色圆柱体!','#4ade80');if(state!=='play')return;}
  // 定时喷出白色液体
  if(m.sprayWind>0){
    if(--m.sprayWind===0){
      const a0=dist<230?Math.atan2(p.y-m.gy,p.x-m.gx):Math.atan2(m.gdy,m.gdx);
      for(const off of[-.22,0,.22]){
        const a=a0+off;
        m.jets.push({x:m.gx+Math.cos(a)*12,y:m.gy+Math.sin(a)*12,vx:Math.cos(a)*2.65,vy:Math.sin(a)*2.65,life:100});
      }
      SFX.splat();
    }
  }else if(--m.sprayT<=0){m.sprayWind=24;m.sprayT=Math.max(45,Math.round(92*sDiff().eTempo));}
  for(const j of m.jets){
    j.x+=j.vx;j.y+=j.vy;j.life--;
    if(!mazePointOk(j.x,j.y,m.squeeze*.5)){j.life=0;sparks(j.x,j.y,4,'#fff');continue;}
    if(Math.hypot(j.x-p.x,j.y-p.y)<8.5){j.life=0;hurtMazePlayer(15,'碰到白色液体!','#fff');if(state!=='play')return;}
  }
  m.jets=m.jets.filter(j=>j.life>0);
  // 离绿色物体太远 -> 整个紫色通道剧烈收缩，彻底收缩即被夹住游戏失败！
  if(!m.inEnd&&dist>165){
    m.squeeze=Math.min(1,m.squeeze+.0085*sDiff().mazeSq);
    if(frame%20===0)shake=Math.max(shake,2.5);
    if(m.squeeze>=1){
      shake=14;SFX.boom();SFX.die();
      overReason='crush';state='gameover';overT=0;return;
    }
  }else{
    m.squeeze=Math.max(0,m.squeeze-.022);
  }
  const target=clamp(p.x-W*.45,0,1280-W);
  camX+=(target-camX)*.14;
  updateFX();
}

// ================== 特效 ==================
function sparks(x,y,n,col){for(let i=0;i<n;i++){const a=Math.random()*Math.PI*2,s=1+Math.random()*2.5;parts.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-1,g:.12,life:12+Math.random()*10|0,c:col||(Math.random()<.5?'#fff':'#ffd60a'),s:2});}}
function dust(x,y,n){for(let i=0;i<n;i++)parts.push({x:x+(Math.random()-.5)*16,y:y-2,vx:(Math.random()-.5)*2.5,vy:-Math.random()*1.2,g:.02,life:20+Math.random()*15|0,c:Math.random()<.5?'#c9c3b5':'#8f897c',s:Math.random()<.5?2:3});}
function ring(x,y,maxr,col){parts.push({ring:true,x,y,rad:4,maxr,life:18,c:col||'#fff'});}
function boom(x,y){for(let i=0;i<28;i++){const a=Math.random()*Math.PI*2,s=Math.random()*3.5;parts.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-1,g:.05,life:25+Math.random()*20|0,c:['#fff','#ffd60a','#f97316','#ef4444'][i%4],s:3});}}
function popText(s,x,y,col,size){texts.push({s,x,y,life:50,c:col||'#fff',size:size||9});}
const HITWORDS=['啪!','咚!','POW!','BAM!','嘭!'];

// ================== 碰撞盒 ==================
const pbox=()=>{const sc=player.scale||1,hw=(player.hero==='raccoon'?10:11)*sc,hh=(player.hero==='raccoon'?32:38)*sc;return{x:player.x-hw,y:player.y-hh,w:hw*2,h:hh};};
const ebox=e=>({x:e.x-e.def.w/2,y:e.y-e.def.h,w:e.def.w,h:e.def.h});
function findNearestEnemy(p){
  let best=null,bestD=1e9;
  for(const e of enemies){
    if(e.dead||(!e.entered&&!e.def.boss))continue;
    const d=Math.hypot(e.x-p.x,(e.y-e.def.h*.55)-(p.y-24));
    if(d<bestD){bestD=d;best=e;}
  }
  return best;
}
function enemyOutDmg(e,dmg){
  if(!e||!e.weakStacks)return dmg;
  return Math.max(1,Math.round(dmg*(1-e.weakStacks*.08)));
}

// ================== 关卡流程 ==================
function startWave(w){activeWave=true;const L=LEVELS[levelIdx];
  camLock=(w.piles||L.pastorStart||L.thanosStart||L.hulkStart||L.gangdanStart||L.raccoonStart||L.thorStart||L.rdjStart)?clamp(camX,0,L.len-W):Math.max(camX,Math.min(w.x-130,L.len-W));
  if(w.bosses){spawnQ=w.bosses.map((t,i)=>({type:t,side:1,enterOff:i===0?42:82}));bossBanner=150;SFX.boss();}
  else if(w.boss){
    spawnQ=[{type:w.boss,side:w.piles?(player.x-camLock>W/2?-1:1):1}];
    if(w.companions)w.companions.forEach((t,i)=>spawnQ.push({type:t,side:i%2===0?1:-1}));
    bossBanner=150;SFX.boss();if(w.boss==='joker'||w.boss==='pastor2')SFX.laugh();if(w.boss==='thanos'||w.boss==='thanosRaw'||w.boss==='rdj1'||w.boss==='rdj2')SFX.domain();
  }
  else spawnQ=w.list.map((t,i)=>({type:t,side:i%2===0?1:-1}));spawnT=10;}
function updatePlay(){
  const L=LEVELS[levelIdx];
  if(L.maze){updateMaze();return;}
  if(hintT>0)hintT--;if(goT>0)goT--;if(bossBanner>0)bossBanner--;if(waitT>0)waitT--;
  updatePlayer();
  if(allies.length)updateAllies();
  if(plazaPending&&waitT<=0){plazaPending=false;plazaDone=true;startPlazaCutscene();return;}
  if(!activeWave&&plazaDone&&waveIdx<L.waves.length&&player.x>L.waves[waveIdx].x&&(!L.waves[waveIdx].piles||(piles.every(c=>c.eaten)&&waitT<=0)))startWave(L.waves[waveIdx]);
  if(spawnQ.length&&--spawnT<=0){const s=spawnQ.shift();const bo=ETYPES[s.type].boss?36:16;const x=s.side>0?camLock+W+bo:camLock-bo;const e=makeEnemy(s.type,x);e.face=-s.side;e.side=s.side;if(s.enterOff)e.enterOff=s.enterOff;enemies.push(e);if(e.def.boss)bossRefs.push(e);spawnT=s.enterOff?22:38;}
  if(activeWave&&!spawnQ.length&&enemies.every(e=>e.dead)){activeWave=false;waveIdx++;if(waveIdx>=L.waves.length){clearDelay=170;}else goT=160;}
  if(clearDelay>0&&--clearDelay===0){
    if(L.rdjStart===1){startRdjWinCutscene(allyUsed?'A':'B');return;}
    if(L.rdjStart===2){startRdj2EndingCutscene(bossRefs[0]);return;}
    if(LEVELS[levelIdx].thanosStart||LEVELS[levelIdx].hulkStart||LEVELS[levelIdx].gangdanStart||LEVELS[levelIdx].raccoonStart||LEVELS[levelIdx].thorStart){
      if(player.hero==='thor')startThorBeatWinCutscene();
      else if(player.hero==='raccoon')startRaccoonBeatWinCutscene();
      else if(player.hero==='gangdan')startGangdanBeatWinCutscene();
      else if(player.hero==='hulk')startHulkBeatWinCutscene();
      else if(player.hero==='dazhuan')startDazhuanBeatWinCutscene();
      else startThanosBeatWinCutscene();
      return;
    }
    state='clear';clearT=0;SFX.win();}
  const target=activeWave?camLock:(L.plazaCut&&!plazaDone)?0:clamp(player.x-W*.4,0,L.len-W);
  const nextCam=(activeWave||(L.piles&&!L.plazaCut))?target:Math.max(target,camX);
  camX+=(nextCam-camX)*.12;
  for(const e of enemies)updateEnemy(e);
  enemies=enemies.filter(e=>!(e.dead&&e.t<=0));
  for(const q of projs){
    // 钢蛋侠飞行锁敌追踪掌心炮 / RDJ 追踪绿法球 自动修正弹道
    if(q.homing){
      const ht=q.owner==='p'?q.target:(q.target&&!q.target.dead?q.target:player);
      if(ht&&!ht.dead){
        const th=ht.def?ht.def.h*.55:24;
        const ta=Math.atan2((ht.y-th)-q.y,ht.x-q.x);
        const sp=q.spd||6.4,turn=q.owner==='p'?.22:.07;
        q.vx+=(Math.cos(ta)*sp-q.vx)*turn;q.vy+=(Math.sin(ta)*sp-q.vy)*turn;
      }
    }
    if(q.g)q.vy+=q.g;q.x+=q.vx;q.y+=q.vy;q.life--;
    const hw=q.type==='bigOrb'?11:q.type==='zako'?10:q.type==='meteor'||q.type==='lightning'||q.type==='greenOrb'||q.type==='greenHoming'||q.type==='greenFire'?7:q.type==='shockwave'?8:q.type==='magicBolt'?5:4;
    const hh=q.type==='bigOrb'?11:q.type==='zako'?10:q.type==='meteor'||q.type==='greenOrb'||q.type==='greenHoming'||q.type==='greenFire'?7:q.type==='shockwave'?10:q.type==='magicBolt'||q.type==='lightning'?5:3;
    const box={x:q.x-hw,y:q.y-hh,w:hw*2,h:hh*2};
    if(q.owner==='p'){for(const e of enemies){if(e.dead)continue;if(overlap(box,ebox(e))){q.life=0;sparks(q.x,q.y,q.type==='bigOrb'?16:q.type==='zako'?10:q.reflected?10:6,q.type==='bigOrb'?'#f59e0b':q.type==='zako'?'#f472b6':q.type==='magicBolt'?'#fde047':q.reflected?'#fde047':'#fff');
        if(q.reflected){hitEnemy(e,q.dmg,Math.sign(q.vx)*3.2,-2,{big:true,stun:30,word:'反杀!'});}
        else if(q.type==='zako'){
          e.weakStacks=Math.min(5,(e.weakStacks||0)+1);e.weakT=720;e.relaxT=Math.max(e.relaxT||0,36);
          ring(e.x,e.y-e.def.h*.55,36,'#f472b6');
          hitEnemy(e,q.dmg,Math.sign(q.vx)*.8,0,{stun:24,energy:8,word:e.weakStacks>=5?'放松警惕! 弱化×5满层!':'放松警惕! 弱化×'+e.weakStacks});
        }
        else if(q.type==='bigOrb'){ring(q.x,q.y,48,'#f59e0b');shake=Math.max(shake,6);hitEnemy(e,q.dmg,Math.sign(q.vx)*3.6,-2.5,{big:true,stun:34,energy:10,word:'大魔法球!'});}
        else if(q.type==='lightning'){sparks(q.x,q.y,10,'#38bdf8');ring(e.x,e.y-e.def.h*.5,28,'#38bdf8');SFX.zap();e.relaxT=Math.max(e.relaxT||0,22);hitEnemy(e,q.dmg,Math.sign(q.vx)*2.2,-.8,{big:true,stun:26,energy:6,word:'感电!'});}
        else if(q.type==='repulsor'){sparks(q.x,q.y,8,'#38bdf8');hitEnemy(e,q.dmg,Math.sign(q.vx)*2.0,-.6,{big:q.dmg>=14,energy:5,word:q.homing?'锁敌命中!':q.dmg>=14?'掌心炮!':''});}
        else if(q.type==='magicBolt'){hitEnemy(e,q.dmg,Math.sign(q.vx)*1.2,-.5,{energy:4,word:''});}
        else if(e.def.boss){
          const stuck=Math.random()<.30;
          hitEnemy(e,10,q.vx*.2,0,{word:''});
          popText(stuck?'蛛丝粘住Boss!':'粘!',e.x,e.y-e.def.h-(stuck?28:10),stuck?'#bae6fd':'#ffd60a',10);
          if(stuck&&!e.dead){
            e.webbed=90;e.vx=0;e.tentLen=0;
            if(e.grabbing){e.grabbing=false;player.grabbed=false;}
            if(e.state!=='enter'){e.state='idle';e.t=20;}
            ring(e.x,e.y-e.def.h*.5,44,'#e2e8f0');sparks(e.x,e.y-e.def.h*.5,10,'#bae6fd');
          }
        }
        else if(e.webbed>0){const pullDir=Math.sign(player.x-e.x)||1;hitEnemy(e,10,pullDir*5.2,-2.4,{stun:60,word:'拉过来!'});webLines.push({x1:player.x,y1:player.y-22,x2:e.x,y2:e.y-16,life:12});}
        else{hitEnemy(e,8,q.vx*.4,-1,{stun:110,word:'粘住!'});if(!e.dead)e.webbed=110;}break;}}
      if((q.type==='web'||q.type==='magicBolt'||q.type==='bigOrb'||q.type==='repulsor'||q.type==='zako'||q.type==='lightning')&&q.life>0&&q.y>=GY-2){q.life=0;sparks(q.x,GY-2,q.type==='bigOrb'?12:5,q.type==='repulsor'||q.type==='lightning'?'#38bdf8':q.type==='zako'?'#f472b6':q.type==='web'?'#e2e8f0':'#f59e0b');if(q.type==='bigOrb')ring(q.x,GY,34,'#f59e0b');}}
    else if(q.type==='potion'){
      const tg=q.target&&!q.target.dead?q.target:enemies.find(o=>o.def.animal&&!o.dead);
      if(tg&&overlap({x:q.x-10,y:q.y-10,w:20,h:20},ebox(tg))){q.life=0;healAnimal(tg,55);}
      else if(q.y>=GY-2){q.life=0;sparks(q.x,GY-4,10,'#4ade80');if(tg&&Math.abs(tg.x-q.x)<56)healAnimal(tg,55);}
    }
    else if(overlap(box,pbox())&&player.inv<=0&&!player.dead&&!player.grabbed){
      const res=hurtPlayer(q.dmg,q.x-q.vx*10,q);
      if(res!=='parry'){q.life=0;if(res==='hit'&&(q.type==='shibama'||q.type==='fart')){player.poisonT=Math.max(player.poisonT,160);popText(q.type==='fart'?'好臭!中毒!':'喝到石巴麻!中毒!',player.x,player.y-56,'#4ade80',9);}
        else if(res==='hit'&&q.type==='greenFire'){player.burnT=Math.max(player.burnT,90);}}
    }else if(q.owner==='e'&&q.life>0){
      for(const a of allies){if(!a.dead&&a.inv<=0&&overlap(box,{x:a.x-10,y:a.y-34,w:20,h:34})){hurtAlly(a,q.dmg,q.x);q.life=0;break;}}
    }
    if(q.type==='choco'&&q.life>0&&q.y>=GY-2){q.life=0;splash(q.x);}
    if(q.type==='shibama'&&q.life>0&&q.y>=GY-2){q.life=0;splashPoison(q.x);}
    if(q.type==='greenFire'&&q.life>0&&q.y>=GY-2){q.life=0;puddles.push({x:q.x,life:240,w:14+(Math.random()*5|0),greenFire:true});if(puddles.length>12)puddles.shift();sparks(q.x,GY-4,10,'#4ade80');SFX.splat();}
    if(q.type==='meteor'&&q.life>0&&q.y>=GY-2){q.life=0;boom(q.x,GY-6);ring(q.x,GY,44,'#f97316');shake=Math.max(shake,5);SFX.boom();}
    if(q.x<camX-30||q.x>camX+W+30||q.y<-80||q.y>H+20)q.life=0;}
  projs=projs.filter(q=>q.life>0);
  for(const hz of hazards){
    if(hz.warnT>0){hz.warnT--;if(hz.warnT===0){shake=Math.max(shake,hz.type==='pillar'?9:7);SFX.boom();ring(hz.x,GY,hz.type==='pillar'?42:hz.rad+18,'#4ade80');sparks(hz.x,GY-12,14,'#86efac');}}
    else if(hz.fireT>0){
      hz.fireT--;
      if(!hz.hit){
        const pb=pbox(),hitP=hz.type==='circle'?(Math.abs(player.x-hz.x)<hz.rad+8*(player.scale||1)&&player.onGround):(pb.x<hz.x+hz.hw&&pb.x+pb.w>hz.x-hz.hw);
        if(hitP&&!player.dead){hurtPlayer(hz.dmg,hz.x);hz.hit=true;}
        for(const a of allies){if(a.dead)continue;const hitA=hz.type==='circle'?(Math.abs(a.x-hz.x)<hz.rad+6&&a.onGround):Math.abs(a.x-hz.x)<hz.hw+8;if(hitA)hurtAlly(a,hz.dmg,hz.x);}
      }
    }
  }
  hazards=hazards.filter(hz=>hz.warnT>0||hz.fireT>0);
  for(const sp of skyPortals)sp.life--;skyPortals=skyPortals.filter(sp=>sp.life>0);
  for(const l of webLines)l.life--;webLines=webLines.filter(l=>l.life>0);
  for(const it of items){it.vy+=.25;it.y+=it.vy;if(it.y>=GY){it.y=GY;it.vy=0;}
    if(!it.got&&!player.dead&&overlap({x:it.x-7,y:it.y-12,w:14,h:12},pbox())){it.got=true;
      if(it.type==='burger'){const cured=player.poisonT>0;player.poisonT=0;player.hp=Math.min(player.maxHp,player.hp+30);popText(cured?'解毒 +30!':'+30 嗝~',it.x,it.y-30,'#7CFC7C',10);SFX.eat();}
      else{player.energy=Math.min(MAX_ENERGY,player.energy+40);popText('能量+40!',it.x,it.y-30,'#ffd60a',10);SFX.cola();}
      sparks(it.x,it.y-6,8,'#fff');score+=50;}}
  items=items.filter(i=>!i.got);
  for(const u of puddles)u.life--;puddles=puddles.filter(u=>u.life>0);
  for(const c of piles)if(c.wob>0)c.wob--;
  updateFX();
}
function updateFX(){
  for(const q of parts){if(q.ring){q.rad+=(q.maxr-q.rad)*.2;q.life--;continue;}q.vy+=q.g;q.x+=q.vx;q.y+=q.vy;q.life--;}
  parts=parts.filter(q=>q.life>0);
  for(const t of texts){t.y-=.45;t.life--;}texts=texts.filter(t=>t.life>0);
  shake*=.86;if(shake<.3)shake=0;
}

// ================== 主更新 ==================
function update(){
  frame++;if(whiteT>0)whiteT--;
  if(pressed.mute)muted=!muted;
  switch(state){
    case 'title':titleCam+=.6;
      if(titleMode==='home'){
        if(pressed.up||pressed.down||pressed.left||pressed.right){homeIdx=1-homeIdx;SFX.tick();}
        if(pressed.start||pressed.punch||pressed.jump){initAudio();titleMode=HOME_CARDS[homeIdx].mode;vsHoverBtn=-1;clearStageTap();SFX.tick();}
      }else if(titleMode==='vs'){
        if(pressed.pause||pressed.menu){titleMode='home';vsHoverBtn=-1;SFX.tick();}
        else if(pressed.left){vsAiDiff=(vsAiDiff+2)%3;SFX.tick();}
        else if(pressed.right){vsAiDiff=(vsAiDiff+1)%3;SFX.tick();}
      }else{
        if(pressed.pause||pressed.menu){clearStageTap();titleMode='home';SFX.tick();break;}
        if(pressed.diffPrev){storyDiff=(storyDiff+2)%3;SFX.tick();}
        if(pressed.diffNext){storyDiff=(storyDiff+1)%3;SFX.tick();}
        if(pressed.up){clearStageTap();menuIdx=(menuIdx+LEVELS.length-1)%LEVELS.length;SFX.tick();}
        if(pressed.down){clearStageTap();menuIdx=(menuIdx+1)%LEVELS.length;SFX.tick();}
        if(pressed.left||pressed.right){
          clearStageTap();
          const chs=[1,2,3],nextCh=chs[(chs.indexOf(LEVELS[menuIdx].ch)+(pressed.right?1:2))%3];
          const first=LEVELS.findIndex(L=>L.ch===nextCh);
          if(first>=0){menuIdx=first;SFX.tick();}
        }
        for(let i=0;i<LEVELS.length;i++)if(pressed['n'+(i+1)]){menuIdx=i;initAudio();startGame(i);break;}
        if(state==='title'&&(pressed.start||pressed.punch||pressed.jump)){initAudio();startGame(menuIdx);}
      }break;
    case 'intro':introT++;if(introT>20&&(pressed.start||pressed.punch||pressed.jump))beginLevel();break;
    case 'play':
      if(pressed.pause)paused=!paused;
      if(paused){if(pressed.menu){paused=false;state='title';menuIdx=levelIdx;clearStageTap();}break;}
      if(hitstop>0){hitstop--;updateFX();break;}
      updatePlay();break;
    case 'clear':clearT++;updateFX();if(clearT>40&&(pressed.start||pressed.punch)){
      if(levelIdx===2){startCutscene();break;}
      if(levelIdx===5){startRaccoonCutscene();break;}
      levelIdx++;if(levelIdx===4||levelIdx===5){beginLevel();break;}
      if(levelIdx>=LEVELS.length){state='win';winT=0;SFX.win();}else gotoIntro();}break;
    case 'cutscene':updateCutscene();updateFX();break;
    case 'allySelect':allySelectT++;updateFX();
      if(pressed.menu){state='title';menuIdx=levelIdx;clearStageTap();break;}
      if(allySelectT>16&&allyRoster){
        if(pressed.left||pressed.right){const dir=pressed.right?1:3;for(let k=1;k<=4;k++){const ni=(allyCursor+dir*k)%4;if(!allyRoster[ni].dead){allyCursor=ni;SFX.tick();break;}}}
        for(let i=0;i<4;i++)if(pressed['n'+(i+1)]&&!allyRoster[i].dead){chooseAlly(i);break;}
        if(state==='allySelect'&&(pressed.start||pressed.punch||pressed.jump)&&!allyRoster[allyCursor].dead)chooseAlly(allyCursor);
      }break;
    case 'gameover':overT++;
      if(overT>40&&pressed.menu){state='title';menuIdx=levelIdx;clearStageTap();break;}
      if(overT>40&&(pressed.start||pressed.punch)){score=levelStartScore;player=newPlayer(0,LEVELS[levelIdx].hero);beginLevel(true);}break;
    case 'win':winT++;
      if(winT>60&&pressed.menu){state='title';menuIdx=levelIdx;clearStageTap();break;}
      if(winT>80&&(pressed.start||pressed.punch)){
        if((winEnding==='thanosLow'||winEnding==='thanosBeat')&&levelIdx===6&&LEVELS[7]){levelIdx=7;gotoIntro();}
        else if((winEnding==='dazhuanLow'||winEnding==='dazhuanBeat')&&levelIdx===7&&LEVELS[8]){levelIdx=8;gotoIntro();}
        else if(winEnding==='antmanWin'&&levelIdx===8&&LEVELS[9]){levelIdx=9;beginLevel();}
        else if((winEnding==='hulkLow'||winEnding==='hulkBeat')&&levelIdx===9&&LEVELS[10]){levelIdx=10;beginLevel();}
        else if((winEnding==='gangdanLow'||winEnding==='gangdanBeat')&&levelIdx===10&&LEVELS[11]){levelIdx=11;beginLevel();}
        else if((winEnding==='raccoonLow'||winEnding==='raccoonBeat')&&levelIdx===11&&LEVELS[12]){levelIdx=12;beginLevel();}
        else{state='title';clearStageTap();}
      }break;
    case 'vs':vsUpdate();break;
  }
  for(const k in pressed)pressed[k]=false;
  for(const k in pressed2)pressed2[k]=false;
  const vsPlay=state==='vs'&&!!vs&&vs.mode!=='local'&&(vs.phase==='fight'||vs.phase==='intro'||vs.phase==='switch')&&!vs.menu&&!vs.disc;
  touchEl.classList.toggle('menu-mode',!(state==='play'&&!paused)&&!vsPlay);
  touchEl.classList.toggle('can-pause',state==='play'||(state==='vs'&&!!vs&&!vs.disc&&(vsPlay||vs.menu)));
  touchEl.classList.toggle('can-home',(state==='play'&&paused)||state==='allySelect'||state==='gameover'||state==='win'||(state==='vs'&&!!vs&&(vs.menu||!!vs.disc)));
  touchEl.classList.toggle('pei-mode',state==='play'&&!paused&&!!player&&!!player.hasPei);
  const vsMy=vsPlay&&vs.f[vs.role==='client'?1:0];
  spBtn.classList.toggle('ready',(state==='play'&&!!player&&player.energy>=SUPER_COST)||(!!vsMy&&vsMy.energy>=VS_SUPER));
}

function drawMazeWorld(){
  const m=maze,p=player;
  const sx=shake?(Math.random()-.5)*shake*2:0,sy=shake?(Math.random()-.5)*shake*2:0;
  ctx.setTransform(SC,0,0,SC,Math.round(sx*SC),Math.round(sy*SC));
  // 1. 深紫色腔壁底色与脉冲纹理
  r(0,0,W,H,'#220438');
  for(let wx=Math.floor((camX-40)/44)*44;wx<camX+W+44;wx+=44){
    const x=wx-camX,yo=(Math.abs(wx)%3)*22;
    ell(x,52+yo,10,6,'rgba(88,28,135,.32)');ell(x+18,124-yo/2,8,5,'rgba(107,33,168,.26)');
  }
  const sh=m.squeeze*13,pulse=Math.sin(frame/10)*1.2;
  // Pass 1: 紫色通道厚外壁
  for(const s of MAZE_SEGS){
    const x=s.x1-camX-7,y=s.y1-7,w=s.x2-s.x1+14,h=s.y2-s.y1+14;
    if(x+w<-10||x>W+10)continue;
    r(x,y,w,h,'#581c87');
  }
  // Pass 2: 中层肌肉紫壁
  for(const s of MAZE_SEGS){
    const x=s.x1-camX-3,y=s.y1-3,w=s.x2-s.x1+6,h=s.y2-s.y1+6;
    if(x+w<-10||x>W+10)continue;
    r(x,y,w,h,m.squeeze>.35&&frame%10<5?'#a21caf':'#7e22ce');
  }
  // Pass 3: 内部通行腔道（随 squeeze 收缩向内挤压！）
  for(const s of MAZE_SEGS){
    const sx1=s.o==='v'?s.x1+sh:s.x1,sx2=s.o==='v'?s.x2-sh:s.x2;
    const sy1=s.o==='h'?s.y1+sh:(s.o==='end'?s.y1+sh*.4:s.y1);
    const sy2=s.o==='h'?s.y2-sh:(s.o==='end'?s.y2-sh*.4:s.y2);
    const x=sx1-camX,y=sy1,w=Math.max(2,sx2-sx1),h=Math.max(2,sy2-sy1);
    if(x+w<-10||x>W+10)continue;
    r(x,y,w,h,s.end?'#3b0764':'#2e104d');
    // 肉感紫褶皱条纹与高光
    if(s.o==='h'||s.o==='end'){
      for(let rx=Math.ceil(sx1/18)*18;rx<sx2-4;rx+=18)r(rx-camX,y+2,2,Math.max(1,h-4),'rgba(168,85,247,.16)');
      r(x,y,w,2,'rgba(192,132,252,.28)');r(x,y+h-2,w,2,'rgba(192,132,252,.22)');
    }else{
      for(let ry=Math.ceil(sy1/16)*16;ry<sy2-4;ry+=16)r(x+2,ry,Math.max(1,w-4),2,'rgba(168,85,247,.16)');
    }
    // 死路封闭囊壁视觉
    if(s.dead!=null){
      const dx=s.x2-camX;
      if(dx>-20&&dx<W+20){
        ell(dx-2,(s.y1+s.y2)/2,5,Math.max(4,(h/2)-1),'#6b21a8');
        r(dx-4,y+2,4,Math.max(2,h-4),'#4c1d95');
        if(m.deadWarn[s.dead])txt('死路!',dx-22,(s.y1+s.y2)/2,7,'#fde047');
      }
    }
  }
  // 终点区域发光标识
  const ex=1205-camX,ey=104;
  if(ex>-50&&ex<W+50){
    const er=16+pulse*2;
    ctx.strokeStyle='#fde047';ctx.lineWidth=2;ctx.beginPath();ctx.arc(ex,ey,er,0,Math.PI*2);ctx.stroke();
    ctx.strokeStyle='#38bdf8';ctx.lineWidth=1;ctx.beginPath();ctx.arc(ex,ey,er*.62,0,Math.PI*2);ctx.stroke();
    txt('终点',ex,ey-3,8,'#fde047');
    txt('按L变大',ex,ey+8,6.5,frame%18<10?'#fff':'#38bdf8');
  }
  // 绿色圆柱体（带立体光影 + 喷射前白光蓄力）
  const gx=m.gx-camX,gy=m.gy;
  if(gx>-40&&gx<W+40){
    ctx.save();ctx.translate(Math.round(gx),Math.round(gy));
    ctx.rotate(Math.atan2(m.gdy,m.gdx));
    ell(0,0,16,12,'rgba(0,0,0,.35)');
    r(-15,-10,28,20,'#15803d');r(-14,-8,26,16,'#22c55e');r(-13,-6,24,6,'#4ade80');r(-12,-5,22,2,'#bbf7d0');
    ell(-14,0,4,10,'#166534');ell(13,0,5,10,'#15803d');ell(13,0,3.5,7.5,m.sprayWind>0&&frame%4<2?'#ffffff':'#86efac');
    if(m.sprayWind>0)ell(15,0,4,4,'#fff');
    ctx.restore();
    if(m.sprayWind>0)txt('!',gx,gy-16,10,'#fff');
  }
  // 白色液体喷射弹
  for(const j of m.jets){
    const jx=j.x-camX,jy=j.y;
    ell(jx,jy,4.5,4,'rgba(255,255,255,.55)');ell(jx,jy,3.2,2.8,'#fff');r(jx-j.vx*.8,jy-j.vy*.8,2,2,'#e2e8f0');
  }
  // 缩小态（或终点变大态）蚁人
  const asc=m.growT>0?(.42+m.growT*.11):.42;
  ctx.save();ctx.translate(Math.round(p.x-camX),Math.round(p.y+6));
  if(!(p.inv>0&&m.growT<=0&&Math.floor(p.inv/3)%2)){
    if(m.dashT>0||m.growT>0)ell(0,-8,14*asc/0.42,14*asc/0.42,'rgba(56,189,248,.35)');
    ctx.scale(p.face*asc,asc);
    if(m.growT>0&&frame%4<2)FLASH=true;
    drawAntmanSprite({vx:p.vx,vy:p.vy});FLASH=false;
  }
  ctx.restore();
  // 粒子 & 飘字
  for(const q of parts){if(q.ring){ctx.strokeStyle=q.c;ctx.globalAlpha=q.life/18;ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(q.x-camX,q.y,q.rad,q.rad*.45,0,0,Math.PI*2);ctx.stroke();ctx.globalAlpha=1;}else r(q.x-camX,q.y,q.s,q.s,q.c);}
  for(const t of texts){ctx.globalAlpha=Math.min(1,t.life/12);txt(t.s,t.x-camX,t.y,t.size,t.c);ctx.globalAlpha=1;}
  // 通道收缩压迫暗紫边框警告
  if(m.squeeze>.05){
    const bh=Math.round(m.squeeze*24);
    r(0,28,W,bh,'rgba(88,28,135,.78)');r(0,H-bh,W,bh,'rgba(88,28,135,.78)');
  }
  ctx.setTransform(SC,0,0,SC,0,0);
}
function drawMazeHUD(){
  const p=player,m=maze;
  // 左上：蚁人头像 + 血条
  r(3,3,112,24,'rgba(0,0,0,.62)');
  ctx.save();ctx.translate(12,24);ctx.scale(.52,.52);drawAntmanSprite({vx:0,vy:0});ctx.restore();
  txt('蚁人',24,9,7,'#38bdf8','left');
  txt(Math.ceil(p.hp)+'/'+p.maxHp,111,9,6,'#ccc','right');
  r(24,14,87,5,'#3a0a0a');r(24,14,87*Math.max(0,p.hp)/p.maxHp,5,p.hp>p.maxHp*.25?'#ef4444':(frame%10<5?'#ff0':'#ef4444'));
  // 顶部中央：与绿色圆柱体的安全距离条（太近扣血 / 安全 / 太远收缩）
  r(119,3,116,24,'rgba(0,0,0,.62)');
  txt('与绿色圆柱距离',177,9,5.8,m.squeeze>.05?'#f87171':'#e2e8f0');
  r(125,14,104,5,'#1e293b');
  r(125,14,18,5,'#ef4444');r(143,14,62,5,'#22c55e');r(205,14,24,5,'#a855f7');
  const pin=125+Math.round(clamp(m.dist/215,0,1)*104);
  r(pin-1,13,3,7,'#fff');
  txt('近',132,23,5,'#fca5a5');txt('安全',174,23,5,'#86efac');txt('收缩!',218,23,5,'#e9d5ff');
  // 右上：进度与关卡名
  r(239,3,78,24,'rgba(0,0,0,.62)');
  const pct=Math.min(100,Math.max(0,Math.round((p.x-118)/(1180-118)*100)));
  txt('终点 '+pct+'%',278,10,7,'#fde047');
  txt('2-3 · '+sDiff().name,278,20,5.2,sDiff().col);
  // 底部实时指引/收缩警告/终点变大提示
  if(m.inEnd&&m.growT<=0){
    r(42,H-22,236,18,'rgba(14,26,48,.88)');r(42,H-22,236,1,'#fde047');r(42,H-5,236,1,'#fde047');
    txt('★ 已到达终点！按 L 变大！！！ ★',160,H-13,8.5,frame%16<9?'#fde047':'#fff');
  }else if(m.squeeze>.05){
    r(26,H-20,268,16,'rgba(76,10,88,.88)');r(26,H-20,268,1,'#f87171');
    txt('⚠ 离绿色物体太远！紫色通道正在收缩 '+Math.round(m.squeeze*100)+'%！慢点等它！',160,H-12,6.8,frame%12<6?'#fde047':'#fff');
  }else if(m.growT<=0){
    r(28,H-16,264,13,'rgba(0,0,0,.58)');
    txt('WASD/方向/轮盘走迷宫 · J/空格短冲刺 · 躲白液防死路 · 终点按L变大',160,H-9.5,5.8,'#e2e8f0');
  }
}
// ================== 绘制：界面 ==================
function drawHUD(){
  const p=player,bw=Math.min(126,Math.round(96*(p.giantMode?1.25:p.maxHp/BASE_HP))),pw=Math.max(28+bw,132);
  r(3,3,pw,25,'rgba(0,0,0,.55)');
  const isDz=p.hero==='dazhuan',isHk=p.hero==='hulk',isGd=p.hero==='gangdan',isRc=p.hero==='raccoon',isTh=p.hero==='thor';
  ctx.save();ctx.translate(13,24);ctx.scale(isHk?.45:isRc?.66:.55,isHk?.45:isRc?.66:.55);
  const hudP={hero:p.hero,onGround:true,vx:0,attackT:0,combo:0,pound:false,special:0,slashT:0,hurtT:p.hurtT,dead:p.dead,shootT:0,sockWearT:p.sockWearT};
  if(isDz)drawDazhuanSprite(hudP);else if(isHk)drawHulkSprite(hudP);else if(isGd)drawGangdanSprite(hudP);else if(isRc)drawRaccoonPlayerSprite(hudP);else if(isTh)drawThorSprite(hudP);else drawPlayerSprite(hudP);
  ctx.restore();
  txt(p.giantMode?'巨型爱慕杰':isDz?'奇异大专':isHk?'绿巨人':isGd?'钢蛋侠':isRc?'小浣熊':isTh?'雷神':'爱慕杰',26,9,7,isGd?'#facc15':isRc?'#fb923c':isTh?'#38bdf8':(isDz||isHk)?'#4ade80':'#fff','left');
  if(p.poisonT>0)txt('中毒!',pw+7,10,6.5,frame%12<6?'#4ade80':'#bef264','left');
  else if(p.burnT>0)txt('灼烧!',pw+7,10,6.5,frame%10<5?'#4ade80':'#a3e635','left');
  else if(p.hasPei)txt('K抓人→J赔!',pw+7,10,6.2,frame%24<12?'#fde047':'#fff','left');
  else if(isGd&&p.flying)txt('飞行·K锁敌',pw+7,10,6.5,frame%12<6?'#38bdf8':'#e0f2fe','left');
  else if(isRc&&p.sockWearT>0)txt('白袜+60%',pw+7,10,6.5,frame%12<6?'#f472b6':'#fff','left');
  txt(Math.ceil(p.hp)+'/'+p.maxHp,26+bw,9,6,p.poisonT>0||p.burnT>0?'#4ade80':p.maxHp>BASE_HP?'#7CFC7C':'#ccc','right');
  r(26,14,bw,5,'#3a0a0a');r(26,14,bw*Math.max(0,p.hp)/p.maxHp,5,(p.poisonT>0||p.burnT>0)?'#22c55e':p.hp>p.maxHp*.25?'#e63946':(frame%10<5?'#ff0':'#e63946'));r(26,14,bw*Math.max(0,p.hp)/p.maxHp,1,(p.poisonT>0||p.burnT>0)?'#86efac':'#ff8a8a');
  if(allyUsed&&allyRoster){
    allyRoster.forEach((a,i)=>{const ax=4+i*42;r(ax,30,40,12,'rgba(0,0,0,.62)');
      txt(a.name.slice(0,2),ax+2,34.5,4.8,a.dead?'#64748b':a.col,'left');
      r(ax+2,38.5,36,2,'#1e293b');if(!a.dead)r(ax+2,38.5,36*Math.max(0,a.hp)/a.maxHp,2,a.hero===p.hero?'#fde047':a.col);
      else txt('KO',ax+30,34.5,4.5,'#f87171','left');});
  }
  // 三层叠加能量条（每层100，上限300；0.8层即80可放大招）
  const ew=84,en=p.energy,fullBars=Math.floor(en/100),rem=en%100;
  const cols=['#f59e0b','#38bdf8','#e879f9'];
  r(26,21,ew,4,'#2a2410');
  if(fullBars>0)r(26,21,ew,4,cols[Math.min(2,fullBars-1)]);
  if(fullBars<3&&rem>0){const topC=p.guard?'#bae6fd':(fullBars===0&&en>=SUPER_COST?(frame%8<4?'#fff':'#ffd60a'):cols[fullBars]);r(26,21,ew*rem/100,4,topC);}
  else if(fullBars>=3)r(26,21,ew,4,p.guard?'#bae6fd':(frame%8<4?'#fff':'#e879f9'));
  r(26+Math.round(ew*.8),21,1,4,'rgba(0,0,0,.65)');
  for(let i=0;i<3;i++){const on=en>=(i+1)*100;r(113+i*5,21,4,4,on?cols[i]:'#333');if(on)r(113+i*5,21,4,1,'#fff');}
  const casts=Math.floor(en/SUPER_COST);
  if(casts>0)txt('L 大招'+(casts>1?'×'+casts:'')+'!',pw+7,22,7,frame%20<10?'#ffd60a':'#fff','left');
  txt('分数 '+score,W-5,9,8,'#fff','right');txt(LEVELS[levelIdx].name,W-5,19,5.5,'#bbb','right');
  txt('难度: '+sDiff().name,W-5,28,5.2,sDiff().col,'right');
  if(muted)txt('静音',W-5,37,6,'#888','right');
  if(comboHits>=2){const sz=9+(comboPop>0?2:0),col=comboHits>=10?'#e879f9':comboHits>=5?'#fb923c':'#fde047';
    txt(comboHits+' 连击!',W-6,muted?48:40,sz,col,'right');}
  if(goT>0&&frame%30<18)txt('GO ➜',W-28,H/2-10,13,'#ffd60a');
  // 第四/五关吃巧克力酱堆指引
  if(piles.length&&!activeWave&&waveIdx<LEVELS[levelIdx].waves.length){
    const eaten=piles.filter(c=>c.eaten).length;
    if(eaten<piles.length){
      const isGiant=piles[0].giant;
      r(44,H-17,232,14,'rgba(42,16,8,.82)');r(44,H-17,232,1,'#b45309');
      txt(isGiant?'门口有巨大的巧克力酱堆！按 J 吃掉（血量上限 +50）':'巧克力酱堆 '+eaten+'/'+piles.length+'（按 J 吃掉增加血量上限）',160,H-10,7,'#fde047');
      const rem=piles.filter(c=>!c.eaten);
      if(rem.every(c=>c.x>camX+W-6)&&frame%30<20)txt('巧克力酱 ➜',W-36,H/2-10,9,'#fbbf24');
      else if(rem.every(c=>c.x<camX+6)&&frame%30<20)txt('⬅ 巧克力酱',36,H/2-10,9,'#fbbf24');
    }
  }
  const liveBosses=bossRefs.filter(b=>b&&!b.dead);
  if(liveBosses.length>0){
    if(bossRefs.length===1){const b=bossRefs[0];r(58,H-15,204,8,'rgba(0,0,0,.6)');r(60,H-13,200,4,'#3a0a0a');
      const bc=b.def.barColor?(b.phase2&&frame%10<5?'#facc15':b.def.barColor):'#a855f7';
      r(60,H-13,200*Math.max(0,b.hp)/b.maxhp,4,bc);
      if(b.def.thanos){r(159,H-15,2,8,'#fde047');txt('50%',160,H-4,5,'#fde047');}
      if(b.def.rdjPhase===1){const mx=60+Math.round(200*.7);r(mx-1,H-15,2,8,'#fde047');txt('70%',mx,H-4,5,'#fde047');}
      const bDeb=[];if(b.shieldT>0)bDeb.push('绿盾');if(b.webbed>0)bDeb.push('粘住 '+(b.webbed/60).toFixed(1)+'s');if(b.weakStacks>0)bDeb.push('弱化×'+b.weakStacks);if(b.sockVulnT>0)bDeb.push('易伤+60% '+(b.sockVulnT/60).toFixed(0)+'s');
      txt(b.def.name+(bDeb.length?' ['+bDeb.join(' ')+']':''),160,H-21,8,b.webbed>0?'#bae6fd':b.shieldT>0?'#86efac':bDeb.length?'#f9a8d4':b.def.thanos?'#e9d5ff':b.def.barColor?'#86efac':'#e9d5ff');}
    else{
      bossRefs.slice(0,2).forEach((b,i)=>{const bx=i===0?12:170,w=138;
        r(bx-2,H-15,w+4,8,'rgba(0,0,0,.65)');r(bx,H-13,w,4,'#3a0a0a');
        const ratio=b.dead?0:Math.max(0,b.hp)/b.maxhp;
        const bc=b.def.barColor||'#a855f7';
        if(ratio>0)r(bx,H-13,w*ratio,4,b.phase2&&frame%10<5?'#fff':bc);
        txt(b.def.name+(b.dead?' (K.O.)':''),bx+w/2,H-21,7.5,b.dead?'#888':bc);});
    }
  }
  if(bossBanner>0&&bossBanner<140){const a=Math.min(1,bossBanner/20);ctx.globalAlpha=a;r(0,60,W,30,'rgba(120,0,0,.75)');
    const cw=LEVELS[levelIdx].waves[Math.min(waveIdx,LEVELS[levelIdx].waves.length-1)],dual=!!cw.bosses;
    const lbl=dual?cw.bosses.map(k=>ETYPES[k].name).join('  &  '):cw.boss==='rdj2'?'巨型 RDJ  VS  巨型爱慕杰':cw.boss==='pastor2'?'老牧师小丑 & 马戏团动物':cw.boss==='thanosRaw'?'灭霸（无手套） VS 绿巨人':(cw.boss==='thanos'&&player.hero==='thor')?'宝石灭霸  VS  雷神':(cw.boss==='thanos'&&player.hero==='raccoon')?'宝石灭霸  VS  小浣熊':(cw.boss==='thanos'&&player.hero==='gangdan')?'宝石灭霸  VS  钢蛋侠':(cw.boss==='thanos'&&player.hero==='dazhuan')?'灭霸  VS  奇异大专':ETYPES[cw.boss].name;
    const head=dual?'⚠ 双首领同时登场 ⚠':cw.boss==='rdj2'?'⚠ 第三章 · 废墟决战 ⚠':cw.boss==='rdj1'?'⚠ 第三章 · 67广场 ⚠':(cw.boss==='thanos'||cw.boss==='thanosRaw')?'⚠ 第二章 · 1400万种结局（未完结）⚠':cw.boss==='pastor2'?'⚠ 马戏团狂欢开始 ⚠':cw.boss==='joker'?'⚠ 终极首领出现 ⚠':'⚠ 首领出现 ⚠';
    txt(head,160,70,10,'#ffd60a');txt(lbl,160,82,9,'#fff');ctx.globalAlpha=1;}
  if(hintT>0){const a=Math.min(1,hintT/30);ctx.globalAlpha=a;
    if(hintT>(levelIdx===0?420:0)){txt(LEVELS[levelIdx].name,160,60,14,'#ffd60a');}
    if(levelIdx===0){r(10,H-42,W-20,34,'rgba(0,0,0,.6)');txt('J 三连拳 / ↑+J 升龙 / 空J 飞踢 / ↓+J或双击 肉弹滚',160,H-35,6.8,'#fff');txt('方向+K / 斜跳+K 多方向射蛛丝（再射拉拽）   空S 屁股砸',160,H-24,6.8,'#fde047');txt('U/Shift 护盾（瞬间格挡触发完美弹反）   0.8层L 大招',160,H-13,6.8,'#bae6fd');}
    ctx.globalAlpha=1;}
}
function drawWorld(){
  const sx=shake?(Math.random()-.5)*shake*2:0,sy=shake?(Math.random()-.5)*shake*2:0;
  ctx.setTransform(SC,0,0,SC,Math.round(sx*SC),Math.round(sy*SC));
  drawBG(bg,camX);
  for(const u of puddles){const ux=u.x-camX;if(ux<-20||ux>W+20)continue;ctx.globalAlpha=Math.min(.88,u.life/40);
    if(u.greenFire){ell(ux,GY+1,u.w,2.5,'#14532d');ell(ux,GY,u.w-2,1.5,'#4ade80');for(let i=-1;i<=1;i++){const fy=GY-4-((frame+i*5+Math.round(u.x))%7);r(ux+i*5-1,fy,3,GY-fy,i===0?'#a3e635':'#22c55e');}}
    else if(u.poison){ell(ux,GY+1,u.w,2,'#15803d');ell(ux,GY,u.w-3,1,'#4ade80');if((frame+Math.round(u.x))%18<4)r(ux+(u.w%5)-2,GY-3,2,2,'#bef264');}
    else{ell(ux,GY+1,u.w,2,'#4a1d0b');ell(ux-1,GY,u.w-3,1,'#7c3f16');}ctx.globalAlpha=1;}
  for(const hz of hazards){
    const hx=Math.round(hz.x-camX);
    if(hz.type==='circle'){
      if(hz.warnT>0){const p=1-hz.warnT/hz.maxWarn;ctx.strokeStyle=frame%6<3?'#4ade80':'#bef264';ctx.lineWidth=1.5;ctx.beginPath();ctx.ellipse(hx,GY,hz.rad,hz.rad*.25,0,0,Math.PI*2);ctx.stroke();ctx.fillStyle='rgba(34,197,94,'+(.12+.22*p).toFixed(2)+')';ctx.beginPath();ctx.ellipse(hx,GY,hz.rad*p,hz.rad*p*.25,0,0,Math.PI*2);ctx.fill();}
      else{ctx.fillStyle='rgba(34,197,94,.42)';ctx.beginPath();ctx.ellipse(hx,GY,hz.rad+4,hz.rad*.35,0,0,Math.PI*2);ctx.fill();r(hx-hz.rad*.6,GY-42,hz.rad*1.2,42,'rgba(74,222,128,.36)');}
    }else{
      if(hz.warnT>0){r(hx-hz.hw,GY-4,hz.hw*2,4,frame%6<3?'#4ade80':'#14532d');r(hx-2,GY-12,4,10,'rgba(163,230,53,.65)');}
      else{r(hx-hz.hw,0,hz.hw*2,GY,'rgba(22,163,74,.45)');r(hx-hz.hw+3,0,Math.max(4,hz.hw*2-6),GY,'#4ade80');r(hx-3,0,6,GY,'#ecfccb');}
    }
  }
  for(const c of piles)drawChocoPile(c);
  if(LEVELS[levelIdx].hulkStart)drawGauntletDrop(236-camX,GY);
  if(LEVELS[levelIdx].gangdanStart&&overReason!=='gangdanSnap')drawRaccoonCage(296-camX,GY);
  for(const sp of skyPortals){const px=sp.x-camX;const k=Math.min(1,sp.life/12);ctx.globalAlpha=k;
    ell(px,sp.y,14,5,'#0284c7');ell(px,sp.y,10,3,'#38bdf8');ell(px,sp.y,5,2,'#e0f2fe');ctx.globalAlpha=1;}
  for(const it of items)drawItem(it);
  if(allyUsed&&LEVELS[levelIdx].rdjStart===1){
    const fm={hero:'amj',onGround:true,vx:0,attackT:0,combo:0,pound:false,special:0,slashT:0,hurtT:0,dead:true,deadT:0,shootT:0,face:1,y:GY,inv:0,squash:0};
    drawPlayer(fm,amjFallenX-camX,GY);txt('爱慕杰(倒地)',amjFallenX-camX,GY-22,4.8,'#fca5a5');
  }
  for(const a of allies){
    drawPlayer(a,a.x-camX,a.y);
    if(!a.dead){const r0=allyRoster&&allyRoster.find(o=>o.hero===a.hero);r(a.x-camX-11,a.y-42,22,3,'rgba(0,0,0,.65)');r(a.x-camX-10,a.y-41,20*Math.max(0,a.hp)/a.maxHp,1.5,r0?r0.col:'#4ade80');}
  }
  for(const e of enemies)if(e.dead)drawEnemy(e);
  for(const e of enemies)if(!e.dead)drawEnemy(e);
  drawPlayer(player,player.x-camX,player.y);
  if(player.special===6&&!player.dead)drawThorUltBolts();
  // 钢蛋侠飞行自动锁敌青色瞄准准星！
  if(player.hero==='gangdan'&&player.flying){
    const tg=findNearestEnemy(player);
    if(tg){
      const lx=Math.round(tg.x-camX),ly=Math.round(tg.y-tg.def.h*.55),rad=14+Math.round(Math.sin(frame/4)*2);
      ctx.strokeStyle=frame%8<4?'#38bdf8':'#e0f2fe';ctx.lineWidth=1.5;
      ctx.beginPath();ctx.arc(lx,ly,rad,0,Math.PI*2);ctx.stroke();
      r(lx-rad-3,ly,5,1,'#38bdf8');r(lx+rad-2,ly,5,1,'#38bdf8');r(lx,ly-rad-3,1,5,'#38bdf8');r(lx,ly+rad-2,1,5,'#38bdf8');
      txt('LOCK',lx,Math.min(ly-rad-6,Math.round(tg.y-tg.def.h-6)),5.5,'#38bdf8');
    }
  }
  if((player.hero==='hulk'||player.hasPei)&&player.grabTarget&&!player.grabTarget.dead){
    txt('狂按 J 赔他! ×'+player.grabHits,Math.round(player.x-camX+player.face*14*(player.scale||1)),GY-Math.round(66*(player.scale||1)),9,frame%10<5?'#fde047':'#4ade80');
  }
  for(const c of piles){if(!c.eaten&&Math.abs(player.x-c.x)<(c.giant?62:46))txt(c.giant?'按J吃巨大巧克力酱!':'按J吃',Math.round(c.x-camX),GY-(c.giant?38:(c.bites?24:28))+Math.sin(frame/8)*2,7,'#fde047');}
  for(const l of webLines){ctx.strokeStyle='#f8fafc';ctx.globalAlpha=l.life/12;ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(l.x1-camX,l.y1);ctx.lineTo(l.x2-camX,l.y2);ctx.stroke();ctx.globalAlpha=1;}
  for(const q of projs)drawProj(q);
  for(const q of parts){if(q.ring){ctx.strokeStyle=q.c;ctx.globalAlpha=q.life/18;ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(q.x-camX,q.y,q.rad,q.rad*.22,0,0,Math.PI*2);ctx.stroke();ctx.globalAlpha=1;}else r(q.x-camX,q.y,q.s,q.s,q.c);}
  for(const t of texts){ctx.globalAlpha=Math.min(1,t.life/12);txt(t.s,t.x-camX,t.y,t.size,t.c);ctx.globalAlpha=1;}
  ctx.setTransform(SC,0,0,SC,0,0);
}
function drawModeIconStory(x,y){
  r(x,y,38,38,'#2a0a0f');r(x,y,38,1,'#ffd60a');r(x,y+37,38,1,'#ffd60a');r(x,y,1,38,'#ffd60a');r(x+37,y,1,38,'#ffd60a');
  // 像素金色皇冠
  r(x+11,y+7,16,3,'#facc15');r(x+11,y+4,3,3,'#fde047');r(x+17,y+3,4,4,'#fde047');r(x+24,y+4,3,3,'#fde047');r(x+18,y+8,2,1,'#ef4444');
  // 像素美味大汉堡
  r(x+9,y+14,20,2,'#f59e0b');r(x+7,y+16,24,5,'#d97706');r(x+11,y+17,2,1,'#fff');r(x+18,y+16,2,1,'#fff');r(x+24,y+18,2,1,'#fff');
  r(x+6,y+21,26,2,'#22c55e');r(x+7,y+23,24,2,'#facc15');r(x+7,y+25,24,4,'#7c2d12');r(x+8,y+29,22,4,'#d97706');
}
function drawModeIconVS(x,y){
  r(x,y,38,38,'#0a152e');r(x,y,38,1,'#38bdf8');r(x,y+37,38,1,'#c084fc');r(x,y,1,38,'#38bdf8');r(x+37,y,1,38,'#c084fc');
  // 顶部 P2P 无线信号波纹
  const pOn=(frame>>4)%2;
  ctx.strokeStyle=pOn?'#4ade80':'#22c55e';ctx.lineWidth=1.2;
  ctx.beginPath();ctx.arc(x+19,y+12,4,-2.4,-.7);ctx.stroke();
  if(pOn){ctx.beginPath();ctx.arc(x+19,y+12,7.5,-2.4,-.7);ctx.stroke();}
  r(x+18,y+10,2,2,'#4ade80');
  // 左右 P1 / P2 对决像素拳套与中央金色 VS 徽章
  r(x+4,y+17,10,9,'#0284c7');r(x+6,y+19,6,5,'#38bdf8');r(x+12,y+20,3,3,'#bae6fd');
  r(x+24,y+17,10,9,'#be185d');r(x+26,y+19,6,5,'#f472b6');r(x+23,y+20,3,3,'#fbcfe8');
  txt('VS',x+19,y+23,8.5,'#fde047');
  txt('P1',x+9,y+32,4.8,'#7dd3fc');txt('P2',x+29,y+32,4.8,'#f9a8d4');
}
function drawTitle(){
  if(titleMode==='home'){
    const th=homeIdx===0?'street':'endgame';
    if(!bg||bg.theme!==th||!bg.title){bg=genBG(th,4000);bg.title=true;}
    drawBG(bg,titleCam%3000);r(0,0,W,H,'rgba(4,6,16,.46)');
    // 左侧爱慕杰大立绘展示
    const dummy={hero:'amj',onGround:Math.sin(frame/12)>-.7,flying:false,vx:1,attackT:0,combo:0,pound:false,special:0,slashT:0,hurtT:0,dead:false,shootT:0,face:1,y:GY,inv:0,squash:0};
    const by=118-Math.max(0,Math.sin(frame/12))*12;
    ell(64,120,26,2.5,'rgba(0,0,0,.4)');
    ctx.save();ctx.translate(64,by);ctx.scale(2.05,2.05);drawPlayerSprite(dummy);ctx.restore();
    r(8,128,112,38,'rgba(0,0,0,.62)');r(8,128,112,1,'rgba(255,214,10,.4)');
    txt('能力越大，饭量越大。',64,140,6.6,'#fde047');
    txt('15 剧情关卡 · 14 对战角色',64,154,5.4,'#cbd5e1');
    // 右侧标题与两大模式图标卡片
    txt('爱 慕 杰',221,15,19,'#e63946');txt('FAT SPIDER · 67大战',221,31,6.6,'#ffd60a');
    HOME_CARDS.forEach((b,i)=>{
      const on=homeIdx===i||vsHoverBtn===i;
      r(b.x,b.y,b.w,b.h,on?b.hov:b.bg);
      r(b.x,b.y,b.w,1.5,on?'#fff':b.col);r(b.x,b.y+b.h-1.5,b.w,1.5,on?'#fff':b.col);
      r(b.x,b.y,1.5,b.h,on?'#fff':b.col);r(b.x+b.w-1.5,b.y,1.5,b.h,on?'#fff':b.col);
      if(i===0)drawModeIconStory(b.x+5,b.y+5);else drawModeIconVS(b.x+5,b.y+5);
      txt(b.title,b.x+50,b.y+15,11.5,on?'#fff':b.col,'left');
      txt(b.s1,b.x+50,b.y+28,6,'#f8fafc','left');
      txt(b.s2,b.x+50,b.y+39,5,i===0?'#fde68a':'#bae6fd','left');
      if(on)txt('▶',b.x+b.w-10,b.y+24,9,'#fde047');
    });
    if(frame%50<34)txt('点击卡片或按 Enter 进入',221,163,6.2,'#e2e8f0');
    return;
  }
  if(titleMode==='vs'){
    if(!bg||bg.theme!=='endgame'||!bg.title){bg=genBG('endgame',4000);bg.title=true;}
    drawBG(bg,titleCam%3000);r(0,0,W,H,'rgba(6,8,20,.68)');
    // 左侧动态 Hero VS Boss 对决展示
    const pairs=[[0,13],[2,9],[4,12],[3,11],[5,8]],pr=pairs[Math.floor(frame/150)%pairs.length];
    r(6,16,118,100,'rgba(10,14,30,.72)');r(6,16,118,1,'rgba(56,189,248,.45)');
    ctx.save();ctx.beginPath();ctx.rect(8,18,114,96);ctx.clip();
    vsDrawPortrait(pr[0],34,104,pr[0]===3?.95:1.15,1);
    vsDrawPortrait(pr[1],96,104,pr[1]===13?.82:.92,-1);
    ctx.restore();
    txt('VS',65,58,15,frame%30<15?'#fde047':'#f97316');
    txt(VSC[pr[0]].short,34,111,5.3,'#7dd3fc');txt(VSC[pr[1]].short,96,111,5.3,'#f9a8d4');
    r(6,122,118,50,'rgba(0,0,0,.62)');r(6,122,118,1,'rgba(192,132,252,.45)');
    ['3v3 规则：各选3人轮换出战','跨地区远程联机：云中继+P2P','同屏2P(限电脑)：方向+小键盘','全 14 角色已完成数值平衡'].forEach((l,i)=>txt(l,10,131+i*10.5,5.2,'#e2e8f0','left'));
    // 右侧联机操作卡片
    txt('联机 / 同屏对战 · 3v3',132,16,9.5,'#38bdf8','left');
    r(VS_HUB_BACK.x,VS_HUB_BACK.y,VS_HUB_BACK.w,VS_HUB_BACK.h,'rgba(30,41,59,.9)');
    r(VS_HUB_BACK.x,VS_HUB_BACK.y,VS_HUB_BACK.w,1,'#94a3b8');r(VS_HUB_BACK.x,VS_HUB_BACK.y+VS_HUB_BACK.h-1,VS_HUB_BACK.w,1,'#94a3b8');
    txt('← 返回',VS_HUB_BACK.x+VS_HUB_BACK.w/2,VS_HUB_BACK.y+8,5.8,'#e2e8f0');
    const mob=isMobile();
    VS_HUB_CARDS.forEach((b,i)=>{
      const locked=b.k==='local'&&mob,hov=!locked&&vsHoverBtn===i;
      r(b.x,b.y,b.w,b.h,locked?'rgba(30,41,59,.55)':hov?b.hov:b.bg);
      r(b.x,b.y,b.w,1,locked?'#475569':hov?'#fde047':b.col);r(b.x,b.y+b.h-1,b.w,1,locked?'#475569':hov?'#fde047':b.col);
      r(b.x,b.y,2,b.h,locked?'#475569':hov?'#fde047':b.col);
      const ix=b.x+6,iy=b.y+4;r(ix,iy,22,22,'rgba(2,6,23,.75)');r(ix,iy,22,1,locked?'#64748b':b.col);
      if(b.k==='create'){r(ix+9,iy+4,4,14,'#38bdf8');r(ix+4,iy+9,14,4,'#38bdf8');}
      else if(b.k==='join'){r(ix+4,iy+9,9,4,'#c084fc');r(ix+11,iy+6,3,10,'#c084fc');r(ix+14,iy+8,3,6,'#e9d5ff');r(ix+17,iy+9,2,4,'#fff');}
      else if(b.k==='local'){r(ix+3,iy+6,7,10,locked?'#64748b':'#38bdf8');r(ix+12,iy+6,7,10,locked?'#64748b':'#f472b6');txt('2P',ix+11,iy+12,6.2,locked?'#94a3b8':'#fde047');}
      else{r(ix+4,iy+6,14,10,'#facc15');r(ix+6,iy+8,3,3,'#111');r(ix+13,iy+8,3,3,'#111');r(ix+7,iy+13,8,2,'#111');r(ix+10,iy+3,2,3,'#fde047');}
      txt(b.title,b.x+34,b.y+10,8.2,locked?'#94a3b8':hov?'#fde047':'#fff','left');
      txt(locked?'仅限电脑玩家 (需键盘方向键+小数字)':b.sub,b.x+34,b.y+20.5,4.8,locked?'#fca5a5':'#e2e8f0','left');
      if(b.k==='ai'){
        for(const p of VS_DIFF_PILLS){
          const act=vsAiDiff===p.d;
          r(p.x,p.y,p.w,p.h,act?'#15803d':'rgba(15,23,42,.88)');
          r(p.x,p.y,p.w,1,act?'#fde047':'#64748b');r(p.x,p.y+p.h-1,p.w,1,act?'#fde047':'#64748b');
          txt(p.lbl,p.x+p.w/2,p.y+6.5,5.2,act?'#fde047':'#cbd5e1');
        }
      }
    });
    txt('支持跨省/跨网/手机流量远程联机 · 云中继+P2P自动加速',221,171,4.9,'#94a3b8');
    return;
  }
  const selL=LEVELS[menuIdx],th=selL.theme,dzPrev=selL.hero==='dazhuan',antPrev=selL.hero==='antman',hkPrev=selL.hero==='hulk',gdPrev=selL.hero==='gangdan',rcPrev=selL.hero==='raccoon',thPrev=selL.hero==='thor';
  if(!bg||bg.theme!==th||!bg.title){bg=genBG(th,4000);bg.title=true;}
  const cam=titleCam%3000;drawBG(bg,cam);
  r(0,0,W,H,'rgba(0,0,0,.42)');
  const dummy={hero:selL.hero||'amj',onGround:gdPrev?false:Math.sin(frame/12)>-.7,flying:gdPrev,vx:1,attackT:0,combo:0,pound:false,special:rcPrev&&frame%120<60?5:thPrev&&frame%90<35?6:0,sockWearT:rcPrev&&frame%120<60?100:0,slashT:0,hurtT:0,dead:false,shootT:(dzPrev||gdPrev)&&frame%50<18?12:0,face:1,y:GY,inv:0,squash:0,cheer:(hkPrev&&frame%48<24)||(thPrev&&frame%90>=35&&frame%90<55)};
  const by=112-(dzPrev||gdPrev?8+Math.sin(frame/10)*5:antPrev?4:hkPrev?0:rcPrev?2:thPrev?2:Math.max(0,Math.sin(frame/12))*12);
  const psc=selL.giantMode?2.15:antPrev?(1.35+Math.sin(frame/14)*.55):hkPrev?1.65:rcPrev?2.15:1.9;
  ctx.save();ctx.translate(64,by);ctx.scale(psc,psc);
  if(dzPrev)drawDazhuanSprite(dummy);else if(antPrev)drawAntmanSprite(dummy);else if(hkPrev)drawHulkSprite(dummy);else if(gdPrev)drawGangdanSprite(dummy);else if(rcPrev)drawRaccoonPlayerSprite(dummy);else if(thPrev)drawThorSprite(dummy);else drawPlayerSprite(dummy);
  ctx.restore();
  ell(64,114,24,2,'rgba(0,0,0,.35)');
  // 左侧精简操作提示（随所选主角切换）
  r(6,120,116,54,'rgba(0,0,0,.62)');r(6,120,116,1,'rgba(255,255,255,.2)');
  const tips=selL.giantMode
    ?['巨型爱慕杰 2500 HP vs 4000 HP','K 键已替换为【赔】抓住 RDJ!','抓住后紧接按 J 触发高伤「赔」','手机点蛛丝键(赔)再连点拳键!']
    :dzPrev
    ?['J 速射魔法球 / ↑J 秘法升龙','↓J/双击 传送背刺魔法手刃','方向/斜跳+K 高伤大魔法球','U/Shift 秘法盾 L 拉裤兜-25%']
    :antPrev
    ?['WASD/方向/轮盘 紫色迷宫移动','J/空格 微缩短冲刺躲白色液体','遇死路快退 · 别离绿柱太远','到达终点按 L 变大制胜！']
    :hkPrev
    ?['J 浩克大力出拳 / ↑J 冲天砸','K 抓人背对自己 → 狂按J赔!','↓J/双击 蛮牛冲撞 · 空S 砸地','U/Shift 硬扛盾 · L 1.5x大地震']
    :gdPrev
    ?['J 战甲连拳+掌心炮 / ↑J 升龙','双击跳飞行(耗能) · 空中K自动锁敌','↓J/双击 喷射冲刺 · 空S 砸地','U/Shift 纳米光盾 · L 方舟主炮']
    :rcPrev
    ?['J 疾速撕咬连击 / ↑J 飞扑撕咬','K 喊“杂口”勾引弱化(叠5层)','↓J/双击 浣熊翻滚 · 空S 扑地砸','U/Shift 护盾 · L 白袜舞(+60%伤)']
    :thPrev
    ?['J 雷神之锤三连砸 / ↑J 雷电升龙锤','K 发射高压雷霆闪电（感电硬直）','↓J/双击 雷光突进 · 空S 雷神砸地','U/Shift 雷霆盾 · L 高压持续电击']
    :['J 拳 / ↑J 升龙 / 空J 飞踢','↓J/双击 翻滚   空S 砸地','方向/斜跳+K 双倍蛛丝(30%粘Boss)','U/Shift 护盾(瞬防弹反) L大招'];
  tips.forEach((l,i)=>txt(l,10,129+i*11.5,5.9,selL.giantMode?'#fde047':dzPrev?'#fde68a':antPrev?'#7dd3fc':hkPrev?'#86efac':gdPrev?'#facc15':rcPrev?'#fdba74':thPrev?'#7dd3fc':'#ddd','left'));
  // 右侧剧情模式标题、难度选择（区 / 普通人 / 愤怒的普通人）与分章节选关菜单
  txt('剧 情 模 式',220,11,13,'#ffd60a');
  txt('难度:',130,28,5.6,'#e2e8f0','left');
  for(const dp of STORY_DIFF_PILLS){
    const df=STORY_DIFFS[dp.d],on=storyDiff===dp.d;
    r(dp.x,dp.y,dp.w,dp.h,on?df.bg:'rgba(15,23,42,.82)');
    r(dp.x,dp.y,dp.w,1,on?df.col:'#475569');r(dp.x,dp.y+dp.h-1,dp.w,1,on?df.col:'#475569');
    if(on){r(dp.x,dp.y,1,dp.h,df.col);r(dp.x+dp.w-1,dp.y,1,dp.h,df.col);}
    txt(dp.lbl,dp.x+dp.w/2,dp.y+6.3,5.1,on?df.col:'#94a3b8');
  }
  r(128,36,184,103,'rgba(0,0,0,.66)');r(128,36,184,1,'rgba(255,214,10,.45)');r(128,138,184,1,'rgba(255,214,10,.45)');
  const curCh=selL.ch;
  for(const ch of[1,2,3]){
    const tb=chTabRect(ch),on=curCh===ch;
    const tc=ch===2?'#c084fc':ch===3?'#4ade80':'#ffd60a';
    const bgc=ch===2?'rgba(168,85,247,.38)':ch===3?'rgba(34,197,94,.36)':'rgba(230,57,70,.38)';
    r(tb.x,tb.y,tb.w,tb.h,on?bgc:'rgba(255,255,255,.07)');
    if(on){r(tb.x,tb.y,tb.w,1,tc);r(tb.x,tb.y+tb.h-1,tb.w,1,tc);}
    txt(ch===1?'第一章':ch===2?'1400万种结局（未完结）':'第三章',tb.x+tb.w/2,tb.y+6.2,ch===2?4.7:5.2,on?tc:'#94a3b8');
  }
  const vis=visibleStages(),tapArmed=lastStageTapIdx>=0&&performance.now()-lastStageTapT<=STAGE_DBL_MS;
  vis.forEach((o,row)=>{
    const L=o.L,i=o.i,b=stageRect(row),sel=i===menuIdx,armed=tapArmed&&i===lastStageTapIdx;
    const accent=i===3?'#4ade80':i===4?'#38bdf8':i===5?'#fb923c':i===6?'#c084fc':i===7?'#4ade80':i===8?'#f472b6':i===9?'#22c55e':i===10?'#facc15':i===11?'#fb923c':i===12?'#38bdf8':i===13?'#22c55e':i===14?'#10b981':'#ffd60a';
    const selBg=i===3?'rgba(34,197,94,.28)':i===4?'rgba(56,189,248,.28)':i===5?'rgba(251,146,60,.3)':i===6?'rgba(168,85,247,.34)':i===7?'rgba(34,197,94,.32)':i===8?'rgba(244,114,182,.3)':i===9?'rgba(34,197,94,.34)':i===10?'rgba(250,204,21,.32)':i===11?'rgba(251,146,60,.34)':i===12?'rgba(56,189,248,.34)':i>=13?'rgba(16,185,129,.34)':'rgba(230,57,70,.38)';
    r(b.x,b.y,b.w,b.h,armed?'rgba(255,214,10,.36)':sel?selBg:'rgba(255,255,255,.06)');
    if(sel||armed){const bc=armed?'#fff':accent;r(b.x,b.y,b.w,1,bc);r(b.x,b.y+b.h-1,b.w,1,bc);r(b.x,b.y,2,b.h,bc);}
    const lw=L.waves.at(-1),bossName=lw.bosses?lw.bosses.map(k=>ETYPES[k].name).join('&'):lw.boss==='pastor2'?'老牧师小丑':L.maze?'蚁人迷宫':L.hulkStart?'绿巨人vs灭霸':L.gangdanStart?'钢蛋侠vs灭霸':L.raccoonStart?'小浣熊vs灭霸':L.thorStart?'雷神vs灭霸':(L.hero==='dazhuan'?'大专vs灭霸':ETYPES[lw.boss].name);
    txt((sel?'▶ ':'  ')+L.short,b.x+4,b.y+b.h/2,b.h<12?5.8:6.3,sel?accent:'#e5e7eb','left');
    txt(armed?'再点进入 ▶':bossName,b.x+b.w-4,b.y+b.h/2,b.h<12?5.1:5.4,armed?'#fde047':sel?'#fff':'#94a3b8','right');
  });
  r(STORY_BACK.x,STORY_BACK.y,STORY_BACK.w,STORY_BACK.h,'rgba(30,41,59,.9)');
  r(STORY_BACK.x,STORY_BACK.y,STORY_BACK.w,1,'#94a3b8');r(STORY_BACK.x,STORY_BACK.y+STORY_BACK.h-1,STORY_BACK.w,1,'#94a3b8');
  txt('← 返回主菜单',STORY_BACK.x+STORY_BACK.w/2,STORY_BACK.y+8,5.6,'#e2e8f0');
  if(frame%50<34)txt('↑↓选关 · ←→切章 · Q/E难度 · 双击进',254,152,5.1,'#fff');
  txt(curCh===2?'第二章：1400万种结局（未完结）· 可直接进入':curCh===3?'第三章已直接开放，无需通关第二章！':dzPrev?'时间宝石在手，大专也有春天！':antPrev?'小小蚁人，大大震撼！':hkPrev?'浩克最猛！有本事别用手套！':gdPrev?'双击跳起飞锁敌，把北极飞抢回来！':rcPrev?'白袜一穿，杂口一喊，灭霸也得软！':thPrev?'灭霸你这个萝莉控我要电死你！':'能力越大，饭量越大。',220,169,5.4,curCh===2?'#fde047':curCh===3?'#4ade80':'#aaa');
}
function drawIntro(){
  const L=LEVELS[levelIdx];r(0,0,W,H,'#000');
  for(let i=0;i<40;i++){const x=(i*73+frame*.3)%W,y=(i*37)%H;r(x,y,1,1,'#333');}
  txt(L.name,160,40,L.name.length>15?12.5:16,'#ffd60a');
  let budget=Math.floor(introT*.5);
  L.intro.forEach((l,i)=>{if(budget<=0)return;const s=l.slice(0,budget);budget-=l.length;txt(s,160,74+i*16,9,'#fff');});
  if(introT>20){drawBtnBox(INTRO_BTN,'开始本关 ▶','#ffd60a','rgba(127,29,29,.88)');txt('按 Enter / J 继续',160,172,5.2,'#94a3b8');}
}
function drawAllySelect(){
  drawWorld();
  r(0,0,W,H,'rgba(4,10,18,.78)');
  r(8,14,W-16,154,'rgba(12,18,32,.92)');r(8,14,W-16,1.5,'#4ade80');r(8,166.5,W-16,1.5,'#4ade80');
  txt('选择出战队友',160,29,12.5,'#fde047');
  txt('点击存活队友头像操控 · 其余存活队友 AI 自动群殴 RDJ（钢蛋侠、蚁人未出席）',160,43,5.6,'#cbd5e1');
  if(!allyRoster)return;
  allyRoster.forEach((a,i)=>{
    const b=allyCardRect(i),sel=i===allyCursor&&!a.dead,dead=a.dead;
    r(b.x,b.y,b.w,b.h,dead?'rgba(30,30,36,.88)':sel?'rgba(20,83,45,.86)':'rgba(15,23,42,.88)');
    const bc=dead?'#475569':sel?'#fde047':a.col;
    r(b.x,b.y,b.w,1.5,bc);r(b.x,b.y+b.h-1.5,b.w,1.5,bc);r(b.x,b.y,1.5,b.h,bc);r(b.x+b.w-1.5,b.y,1.5,b.h,bc);
    ctx.save();ctx.translate(b.x+b.w/2,b.y+49);const sc=a.hero==='hulk'?.78:a.hero==='raccoon'?1.15:.92;ctx.scale(sc,sc);
    const sp={hero:a.hero,onGround:true,vx:0,attackT:0,combo:0,pound:false,special:0,slashT:0,hurtT:dead?10:0,dead:false,shootT:0,sockWearT:0,cheer:sel};
    if(a.hero==='dazhuan')drawDazhuanSprite(sp);else if(a.hero==='hulk')drawHulkSprite(sp);else if(a.hero==='thor')drawThorSprite(sp);else drawRaccoonPlayerSprite(sp);
    ctx.restore();
    if(dead){
      r(b.x+2,b.y+2,b.w-4,b.h-4,'rgba(40,44,52,.62)');
      ctx.strokeStyle='#ef4444';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(b.x+14,b.y+18);ctx.lineTo(b.x+b.w-14,b.y+54);ctx.moveTo(b.x+b.w-14,b.y+18);ctx.lineTo(b.x+14,b.y+54);ctx.stroke();
      txt('已阵亡',b.x+b.w/2,b.y+36,8,'#f87171');
    }
    txt('['+(i+1)+']',b.x+9,b.y+9,5,dead?'#64748b':'#fde047');
    txt(a.name,b.x+b.w/2,b.y+58,6.5,dead?'#94a3b8':a.col);
    txt(a.tag,b.x+b.w/2,b.y+67,4.4,dead?'#64748b':'#cbd5e1');
    r(b.x+6,b.y+73,b.w-12,4,'#1e293b');
    if(!dead)r(b.x+6,b.y+73,(b.w-12)*Math.max(0,a.hp)/a.maxHp,4,a.col);
    txt(dead?'0/'+a.maxHp:Math.ceil(a.hp)+'/'+a.maxHp,b.x+b.w/2,b.y+79.5,4.2,dead?'#64748b':'#e2e8f0');
  });
  txt('点击头像 / 数字键 1-4 / ←→ + Enter 出战',160,152,5.6,'#94a3b8');
}
function drawOverlay(title,sub,sub2,col){r(0,0,W,H,'rgba(0,0,0,.6)');txt(title,160,70,20,col||'#ffd60a');if(sub)txt(sub,160,98,9,'#fff');if(sub2&&frame%50<32)txt(sub2,160,124,8,'#ccc');}
function drawCutscene(){
  const sx=shake?(Math.random()-.5)*shake*2:0,sy=shake?(Math.random()-.5)*shake*2:0;
  ctx.setTransform(SC,0,0,SC,Math.round(sx*SC),Math.round(sy*SC));
  drawBG(bg,camX);
  if(cutMode==='joker'&&cutT>=200){
    const k=Math.min(1,(cutT-200)/80);
    r(0,0,W,H,`rgba(20,4,32,${(.78*k).toFixed(2)})`);
    const jx=cutActors[0].x-camX,jy=GY-26;
    for(let i=0;i<4;i++){const rad=((cutT-200)*5+i*55)%240;ctx.strokeStyle=i%2?'#22c55e':'#a855f7';ctx.globalAlpha=Math.max(0,1-rad/240)*.8;ctx.lineWidth=2;ctx.beginPath();ctx.arc(jx,jy,rad,0,Math.PI*2);ctx.stroke();}
    ctx.globalAlpha=1;
  }
  if(cutMode==='thanosSnap'&&cutProps.snapped){
    r(0,0,W,H,`rgba(18,18,22,${(.25+cutProps.ashFade*.5).toFixed(2)})`);
  }
  if(cutMode==='thanosBeat'||cutMode==='dazhuanBeat'||cutMode==='antmanWin'){
    if(cutMode!=='antmanWin'||cutProps.cheer)r(0,0,W,H,'rgba(255,214,102,.1)');
  }
  if(cutMode==='antmanWin'){
    const cp=cutProps,fight=cutT<85;
    const amjD={hero:'amj',onGround:true,vx:0,attackT:fight&&frame%20<10?8:0,moveType:'punch',combo:1,pound:false,special:0,slashT:0,hurtT:0,dead:false,shootT:fight&&frame%24<12?10:0,shootAng:0,face:1,y:GY,inv:0,squash:0};
    const dzD={hero:'dazhuan',onGround:true,vx:0,attackT:fight&&frame%16<8?8:0,moveType:'magicCast',combo:1,pound:false,special:0,slashT:0,hurtT:0,dead:false,shootT:0,face:1,y:GY,inv:0,squash:0};
    drawPlayer(amjD,cp.amjx,GY);txt('爱慕杰',cp.amjx,GY-48,6,'#f87171');
    drawRaccoon(cp.rx,GY,1,cp.cheer?'cheer':fight?'talk':'idle');txt('小浣熊',cp.rx,GY-31,6,'#fb923c');
    drawPlayer(dzD,cp.dzx,GY);txt('奇异大专',cp.dzx,GY-46,6,'#4ade80');
    drawIronMan(cp.ix,cp.iy,1,cp.cheer?'cheer':fight?'command':'fly',false);txt('钢铁侠',cp.ix,cp.iy-45,6,'#facc15');
    if(fight){
      // 围攻灭霸的战斗光束与魔法弹特效
      ctx.strokeStyle='#38bdf8';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(cp.ix+16,cp.iy-25);ctx.lineTo(234,GY-30);ctx.stroke();
      ell(155+(frame*4)%80,GY-24,4,4,'#f59e0b');
    }
    if(cp.gauntletDrop)drawGauntletDrop(cp.gx,GY);
    if(cp.antShow){
      ctx.save();ctx.translate(204,GY);ctx.scale(cp.antScale,cp.antScale);drawAntmanSprite({vx:0,vy:0,cheer:cp.cheer});ctx.restore();
      txt('蚁人',204,GY-Math.round(44*cp.antScale),6.5,'#38bdf8');
    }
  }
  if(cutMode==='dazhuanLow'&&cutProps.portals){
    // 五座旋转金色传送门全开，源源不断涌出海量女仆装绿巨人！
    const pr=22*Math.min(1,cutProps.portalT/18);
    for(let i=0;i<5;i++){
      const px=30+i*44,py=68+(i%2)*28;
      ctx.fillStyle='rgba(245,158,11,.22)';ctx.beginPath();ctx.ellipse(px,py,pr*.55,pr,0,0,Math.PI*2);ctx.fill();
      ctx.strokeStyle='#f59e0b';ctx.lineWidth=2.5;ctx.beginPath();ctx.ellipse(px,py,pr*.55,pr,0,0,Math.PI*2);ctx.stroke();
      ctx.strokeStyle='#fde047';ctx.lineWidth=1;ctx.beginPath();ctx.ellipse(px,py,pr*.38,pr*.76,0,0,Math.PI*2);ctx.stroke();
    }
    for(const h of cutProps.hulks){if(h.born)drawMaidHulk(h.x-camX,h.y,h.sc,h.seed);}
  }
  if((cutMode==='hulkLowWin'||cutMode==='raccoonLowWin'||cutMode==='rdj2Ending')&&cutProps.whitePool&&cutProps.whitePool.length){
    for(const u of cutProps.whitePool){ell(u.x-camX,GY+1,u.w,2.8,'rgba(226,232,240,.9)');ell(u.x-camX-1,GY,u.w-3,1.4,'#ffffff');}
  }
  if(cutMode==='rdj2Ending'&&cutProps.maskDrop)drawDoomMaskDrop(cutProps.mx-camX,GY);
  if(cutMode==='rdj2Ending'&&cutProps.antShow){
    ctx.save();ctx.translate(Math.round(cutProps.antx-camX),Math.round(cutProps.anty));ctx.scale(.92,.92);drawAntmanSprite({vx:0,vy:0,cheer:true});ctx.restore();
    txt('蚁人',cutProps.antx-camX,cutProps.anty-38,6,'#38bdf8');
    if(cutT>=232)txt('嘿嘿',cutProps.antx-camX+16,cutProps.anty-44,9.5,'#fde047');
  }
  if(cutMode==='rdjAllyIntro'||cutMode==='rdjWinB'){
    const cp=cutProps,ch=cp.cheer;
    if(cp.dzShow){drawStrange(cp.dzx-camX,GY,1,ch?'idle':'time',cp.portalT);txt('奇异大专',cp.dzx-camX,GY-46,5.6,'#4ade80');}
    if(cp.hkShow){const hkD={hero:'hulk',onGround:cp.hkLand,vx:0,attackT:0,combo:0,pound:false,special:0,slashT:0,hurtT:0,dead:false,shootT:0,face:1,y:cp.hky,inv:0,squash:0,cheer:ch};drawPlayer(hkD,cp.hkx-camX,cp.hky);txt('绿巨人',cp.hkx-camX,cp.hky-54,5.6,'#4ade80');}
    if(cp.thShow){const thD={hero:'thor',onGround:cp.thLand,vx:0,attackT:0,combo:0,pound:false,special:cp.thLand?0:6,slashT:0,hurtT:0,dead:false,shootT:0,face:1,y:cp.thy,inv:0,squash:0,cheer:ch};
      if(!cp.thLand)drawBolt(cp.thx-camX-20,0,cp.thx-camX,cp.thy-36,'#38bdf8');
      drawPlayer(thD,cp.thx-camX,cp.thy);txt('雷神',cp.thx-camX,cp.thy-50,5.6,'#38bdf8');}
    if(cp.rcShow){drawRaccoon(cp.rcx-camX,cp.rcy,1,ch?'cheer':cp.rcOnShoulder?'idle':'run');txt('小浣熊',cp.rcx-camX,cp.rcy-30,5.2,'#fb923c');}
  }
  if(cutMode==='rdjWinA'){
    const cp=cutProps;
    for(const a of cp.surv){const sp={hero:a.hero,onGround:true,vx:0,attackT:0,combo:0,pound:false,special:0,slashT:0,hurtT:0,dead:false,shootT:0,face:-1,y:GY,inv:0,squash:0,cheer:cp.cheer};
      drawPlayer(sp,a.x-camX,GY);txt(a.name,a.x-camX,GY-(a.hero==='hulk'?54:a.hero==='raccoon'?34:46),5.4,a.col);}
  }
  if(cutMode==='rdj2Intro'){
    const cp=cutProps;
    for(const a of cp.allies){
      if(a.x<-40||a.x>W+40)continue;
      ctx.save();ctx.translate(Math.round(a.x),Math.round(a.y));ctx.rotate(a.rot);
      const sp={hero:a.hero,onGround:true,vx:0,attackT:0,combo:0,pound:false,special:0,slashT:0,hurtT:cp.knocked?10:0,dead:false,shootT:0,face:1,y:GY,inv:0,squash:0};
      if(a.hero==='dazhuan')drawDazhuanSprite(sp);else if(a.hero==='hulk')drawHulkSprite(sp);else if(a.hero==='thor')drawThorSprite(sp);else drawRaccoonPlayerSprite(sp);
      ctx.restore();
    }
    for(const d of cp.chocoDrops){ell(d.x,d.y,6,5,'#4a1d0b');ell(d.x,d.y-1,4,3,'#7c3f16');}
    if(cp.chocoScale>0){ctx.save();ctx.translate(132,GY);ctx.scale(cp.chocoScale,cp.chocoScale);ell(0,-8,16,10,'#4a1d0b');ell(0,-12,13,8,'#6b2e13');ell(-1,-16,8,6,'#7c3f16');r(-2,-20,4,3,'#b46936');ctx.restore();}
    if(cp.jokerShow){
      ctx.save();ctx.translate(Math.round(cp.jx),Math.round(cp.jy));ctx.rotate(cp.jrot);ctx.scale(cp.jHit?-1.2:1.2,1.2);
      drawJoker({state:'idle',vx:0,seed:0,laugh:cp.jDomain,domainPose:cp.jDomain});ctx.restore();
      if(cp.jDomain)txt('67小丑',cp.jx,cp.jy-64,6.2,'#4ade80');
    }
  }
  if((cutMode==='hulkIntro'||cutMode==='raccoonLowWin'||cutMode==='thorLowWin')&&cutProps.gauntletDrop){drawGauntletDrop(cutProps.gx-camX,GY);}
  if(cutMode==='raccoonBeatWin'||cutMode==='thorBeatWin'){drawGauntletDrop(cutProps.gx-camX,GY);}
  if(cutMode==='hulkLowWin'||cutMode==='hulkHighLose'||cutMode==='hulkBeatWin'){drawGauntletDrop(236-camX,GY);}
  if((cutMode==='gangdanHighLose'||cutMode==='thorHighLose')&&cutProps.snapped){
    r(0,0,W,H,`rgba(18,18,22,${(.22+cutProps.ashFade*.4).toFixed(2)})`);
  }
  for(const a of cutActors)if(a.dead)drawEnemy(a);
  if(cutMode==='gangdanIntro'||cutMode==='gangdanLowWin'||cutMode==='gangdanHighLose'||cutMode==='gangdanBeatWin'){
    const cp=cutProps;
    if(cp.cage)drawRaccoonCage(cp.rx-camX,GY);
    else if(cp.rko){ctx.save();ctx.translate(Math.round(cp.rx-camX),GY);ctx.rotate(Math.PI/2);drawRaccoon(0,0,cp.rface,'sweat');ctx.restore();}
    else{drawRaccoon(cp.rx-camX,GY,cp.rface,cp.rpose);txt('小浣熊',cp.rx-camX,GY-31,6,'#fb923c');}
  }
  if((cutMode==='gangdanHighLose'||cutMode==='thorHighLose')&&cutProps.ashFade>0){
    ctx.globalAlpha=Math.max(0,1-cutProps.ashFade);
    drawPlayer(player,player.x-camX,player.y);
    ctx.globalAlpha=1;
  }else if(cutMode==='gangdanLowWin'&&cutProps.suitDetached){
    // 托尼本体挣脱到一旁，分离战甲在灭霸身后疯狂赔灭霸！
    const cp=cutProps;
    drawIronMan(cp.tx-camX,GY,1,'idle',true);txt('托尼',cp.tx-camX,GY-45,6,'#facc15');
    if(!cp.thanosKO){
      drawIronMan(cp.sx-camX+(cp.sAnim>0?4:0),GY,cp.sface,cp.sAnim>0?'command':'idle',false);
      txt('分离战甲',cp.sx-camX-8,GY-52,5.8,'#38bdf8');
    }else{
      drawIronMan(48,GY,1,'cheer',false);
    }
  }else if(cutMode==='thanosSnap'&&cutProps.ashFade>0){
    ctx.globalAlpha=Math.max(0,1-cutProps.ashFade);
    drawPlayer(player,player.x-camX,player.y);
    if(cutProps.rshow)drawRaccoon(cutProps.rx-camX,cutProps.ry,cutProps.rface,cutProps.rpose);
    ctx.globalAlpha=1;
  }else if(cutMode!=='antmanWin'){
    if(cutMode==='hulkLowWin'&&cutProps.hulkCheer)player.cheer=true;
    else if(cutMode==='hulkBeatWin'&&cutProps.cheer)player.cheer=true;
    else if(cutMode==='raccoonBeatWin'&&cutProps.cheer)player.cheer=true;
    else if(cutMode==='raccoonLowWin'&&cutProps.ko)player.cheer=true;
    else if((cutMode==='thorLowWin'||cutMode==='thorBeatWin')&&cutProps.cheer)player.cheer=true;
    else player.cheer=false;
    drawPlayer(player,player.x-camX,player.y);
    if(cutMode==='dazhuanLow')txt('奇异大专',player.x-camX,GY-46,6,'#4ade80');
    if(cutMode==='hulkIntro'||cutMode==='hulkLowWin'||cutMode==='hulkHighLose'||cutMode==='hulkBeatWin')txt('绿巨人',player.x-camX,GY-54,6,'#4ade80');
    if(cutMode==='gangdanIntro'||cutMode==='gangdanLowWin'||cutMode==='gangdanBeatWin')txt('钢蛋侠',player.x-camX,GY-46,6,'#facc15');
    if(cutMode==='thorIntro'||cutMode==='thorLowWin'||cutMode==='thorBeatWin')txt('雷神',player.x-camX,GY-50,6,'#38bdf8');
    if(cutMode==='raccoonIntro'||cutMode==='raccoonLowWin'||cutMode==='raccoonBeatWin'||(cutMode==='raccoonHighLose'&&!cutProps.ko))txt('小浣熊',player.x-camX,GY-38,6,'#fb923c');
    else if(cutMode==='raccoonHighLose'&&cutProps.ko)txt('小浣熊',player.x-camX-16,GY-24,6,'#fca5a5');
    if(cutMode==='gangdanIntro'&&cutT<85)txt('?',player.x-camX,GY-56,12,'#fde047');
    if(cutMode==='thanosLow'&&cutProps.sweat){r(player.x-camX+8,GY-42,2,4,'#38bdf8');r(player.x-camX+8,GY-39,2,1,'#e0f2fe');}
  }
  if(cutMode==='thorBeatWin'||(cutMode==='thorLowWin'&&cutProps.rally)){
    const cp=cutProps,ch=cp.cheer,zap=cutMode==='thorLowWin'&&cp.zapping;
    const hkD={hero:'hulk',onGround:true,vx:cp.hkx<camX+26?1:0,attackT:0,combo:0,pound:false,special:0,slashT:0,hurtT:0,dead:false,shootT:0,face:1,y:GY,inv:0,squash:0,cheer:ch||zap};
    drawPlayer(hkD,cp.hkx-camX,GY);txt('绿巨人',cp.hkx-camX,GY-54,5.6,'#4ade80');
    if(cp.dzShow){drawStrange(cp.dzx-camX,GY,1,ch?'idle':'time',cp.portalT);txt('奇异大专',cp.dzx-camX,GY-46,5.6,'#4ade80');}
    const amjD={hero:'amj',onGround:true,vx:cp.amjx<camX+92?1:0,attackT:0,combo:0,pound:false,special:0,slashT:0,hurtT:0,dead:false,shootT:zap?8:0,face:1,y:GY,inv:0,squash:0};
    drawPlayer(amjD,cp.amjx-camX,GY);txt('爱慕杰',cp.amjx-camX,GY-48,5.6,'#f87171');
    drawRaccoon(cp.rx-camX,GY,1,ch?'cheer':'talk');txt('小浣熊',cp.rx-camX,GY-31,5.6,'#fb923c');
    drawIronMan(cp.gdx-camX,cp.gdy,1,ch?'cheer':cp.gdy<GY-2?'fly':zap?'command':'idle',false);txt('钢蛋侠',cp.gdx-camX,cp.gdy-45,5.6,'#facc15');
    if(cp.antShow){
      ctx.save();ctx.translate(Math.round(cp.antx-camX),GY);ctx.scale(cutMode==='thorLowWin'?-1:1,1);drawAntmanSprite({vx:0,vy:0,cheer:ch||zap});ctx.restore();
      txt('蚁人',cp.antx-camX,GY-44,5.6,'#38bdf8');
    }
  }
  if(cutMode==='raccoonBeatWin'){
    const cp=cutProps,pei=!cp.ko&&cp.animT>0;
    if(cp.dzShow){drawStrange(cp.dzx-camX,GY,1,cp.cheer?'idle':'time',cp.portalT);txt('奇异大专',cp.dzx-camX,GY-46,5.8,'#4ade80');}
    const amjD={hero:'amj',onGround:true,vx:cp.amjx<camX+108?1:0,attackT:pei?8:0,moveType:'punch',combo:1,pound:false,special:0,slashT:0,hurtT:0,dead:false,shootT:0,face:1,y:GY,inv:0,squash:0};
    drawPlayer(amjD,cp.amjx-camX,GY);txt('爱慕杰',cp.amjx-camX,GY-48,5.8,'#f87171');
    drawIronMan(cp.gdx-camX+(pei?3:0),cp.gdy,1,cp.cheer?'cheer':cp.gdy<GY-2?'fly':pei?'command':'idle',false);txt('钢蛋侠',cp.gdx-camX,cp.gdy-45,5.8,'#facc15');
    const hkD={hero:'hulk',onGround:true,vx:cp.hkx<camX+176?1:0,attackT:0,combo:0,pound:false,special:0,slashT:0,hurtT:0,dead:false,shootT:0,face:1,y:GY,inv:0,squash:0,peiAnimT:pei?6:0,cheer:cp.cheer};
    drawPlayer(hkD,cp.hkx-camX,GY);txt('绿巨人',cp.hkx-camX,GY-54,5.8,'#4ade80');
    if(cp.antShow){
      ctx.save();ctx.translate(Math.round(cp.antx-camX),GY);ctx.scale(-1,1);drawAntmanSprite({vx:0,vy:0,cheer:cp.cheer});ctx.restore();
      txt('蚁人',cp.antx-camX,GY-44,5.8,'#38bdf8');
    }
  }
  if(cutMode==='dazhuanLow'&&cutProps.gauntletDrop){
    drawGauntletDrop(cutProps.gx-camX,GY);
  }
  if(cutMode==='dazhuanBeat'){
    const cp=cutProps;
    drawGauntletDrop(cp.gx-camX,GY);
    const amjD={hero:'amj',onGround:true,vx:cp.amjx<camX+62?1:0,attackT:0,combo:0,pound:false,special:0,slashT:0,hurtT:0,dead:false,shootT:0,face:1,y:GY,inv:0,squash:0};
    drawPlayer(amjD,cp.amjx-camX,GY);txt('爱慕杰',cp.amjx-camX,GY-48,6,'#f87171');
    drawRaccoon(cp.rx-camX,cp.ry,cp.rface,cp.rpose);txt('小浣熊',cp.rx-camX,GY-31,6,'#fb923c');
    drawIronMan(cp.ix-camX,cp.iy,cp.iface,cp.ipose,false);txt('钢铁侠',cp.ix-camX,cp.iy-45,6,'#facc15');
    txt('奇异大专',player.x-camX,GY-46,6,'#4ade80');
  }
  if(cutMode==='raccoon'){
    drawRaccoon(cutProps.rx-camX,cutProps.ry,cutProps.rface,cutProps.rpose);
    txt('小浣熊',cutProps.rx-camX,GY-31,6.5,'#fb923c');
  }
  if(cutMode==='thanosLow'){
    const cp=cutProps;
    if(cp.gauntletDrop)drawGauntletDrop(cp.gx-camX,GY);
    if(cp.rshow){drawRaccoon(cp.rx-camX,cp.ry,cp.rface,cp.rpose);txt('小浣熊',cp.rx-camX,GY-31,6,'#fb923c');}
    if(cp.strangeShow){drawStrange(cp.sx-camX,cp.sy,1,cp.spose,cp.portalT);txt('奇异博士',cp.sx-camX,GY-46,6,'#4ade80');}
    if(cp.ironShow){drawIronMan(cp.ix-camX,cp.iy,1,cp.ipose,cp.suitOff);txt(cp.suitOff?'托尼':'钢铁侠',cp.ix-camX,cp.iy-45,6,'#facc15');}
  }
  if(cutMode==='thanosBeat'){
    const cp=cutProps;
    drawGauntletDrop(cp.gx-camX,GY);
    drawRaccoon(cp.rx-camX,cp.ry,cp.rface,cp.rpose);txt('小浣熊',cp.rx-camX,GY-31,6,'#fb923c');
    drawIronMan(cp.ix-camX,cp.iy,cp.iface,cp.ipose,false);txt('钢铁侠',cp.ix-camX,cp.iy-45,6,'#facc15');
  }
  if(cutMode==='pastor1'){// 广场石巴麻饮料小推车
    const cx=270-camX;r(cx-16,GY-22,34,18,'#78350f');r(cx-18,GY-24,38,3,'#facc15');
    for(let i=0;i<3;i++){r(cx-12+i*10,GY-32,6,8,'#15803d');r(cx-11+i*10,GY-31,4,6,'#4ade80');}
    txt('石巴麻饮料',cx+1,GY-13,5.5,'#fde047');}
  for(const a of cutActors)if(!a.dead)drawEnemy(a);
  if(cutMode==='hulkLowWin'){
    const ta=cutActors[0];
    if(cutProps.sweat&&!cutProps.exhausted){r(ta.x-camX+8,GY-58,2,4,'#38bdf8');r(ta.x-camX+12,GY-54,2,3,'#e0f2fe');}
    if(cutProps.exhausted)for(let i=0;i<3;i++){const a=frame/8+i*2.1;r(ta.x-camX+Math.cos(a)*14-1,GY-22+Math.sin(a)*4,3,3,'#fff');}
  }
  if(cutMode==='hulkBeatWin'&&cutProps.ko){
    const ta=cutActors[0];
    for(let i=0;i<3;i++){const a=frame/8+i*2.1;r(ta.x-camX+Math.cos(a)*14-1,GY-22+Math.sin(a)*4,3,3,'#ffd60a');}
  }
  if((cutMode==='gangdanLowWin'||cutMode==='gangdanBeatWin')&&cutProps.thanosKO){
    const ta=cutActors[0];
    for(let i=0;i<3;i++){const a=frame/8+i*2.1;r(ta.x-camX+Math.cos(a)*14-1,GY-22+Math.sin(a)*4,3,3,'#ffd60a');}
  }
  if(cutMode==='gangdanHighLose'&&cutProps.rko){
    for(let i=0;i<3;i++){const a=frame/8+i*2.1;r(cutProps.rx-camX+Math.cos(a)*10-1,GY-14+Math.sin(a)*3,2,2,'#ff5d5d');}
  }
  if((cutMode==='thorLowWin'||cutMode==='thorBeatWin')&&cutProps.ko){
    const ta=cutActors[0];
    for(let i=0;i<3;i++){const a=frame/8+i*2.1;r(ta.x-camX+Math.cos(a)*14-1,GY-22+Math.sin(a)*4,3,3,cutMode==='thorLowWin'?'#38bdf8':'#ffd60a');}
  }
  if(cutMode==='thorIntro'&&cutProps.spark&&cutT<120){
    const px=player.x-camX;drawBolt(px+(frame%9-4),0,px+6,GY-42,'#38bdf8');
  }
  if(cutMode==='thorLowWin'&&cutProps.zapping&&!cutProps.ko){
    const ta=cutActors[0],px=player.x-camX+4,py=GY-48,tx=ta.x-camX,ty=GY-30;
    drawBolt(px+(frame%9-4),0,px,py,'#7dd3fc');
    drawBolt(px,py,tx,ty,frame%4<2?'#38bdf8':'#fde047');
    drawBolt(tx+(frame%13-6),0,tx,ty,'#38bdf8');
    drawBolt(cutProps.gdx-camX+8,GY-26,tx,ty-4,'#7dd3fc');
  }
  if((cutMode==='raccoonLowWin'||cutMode==='raccoonBeatWin')&&cutProps.ko){
    const ta=cutActors[0];
    for(let i=0;i<3;i++){const a=frame/8+i*2.1;r(ta.x-camX+Math.cos(a)*14-1,GY-22+Math.sin(a)*4,3,3,cutMode==='raccoonLowWin'?'#f472b6':'#ffd60a');}
  }
  if(cutMode==='raccoonLowWin'&&cutProps.hearts&&!cutProps.ko){
    const ta=cutActors[0];
    txt('♥  ♥',ta.x-camX,GY-68+Math.sin(frame/5)*3,11,'#f43f5e');
  }
  if(cutMode==='raccoonHighLose'&&cutProps.ko){
    for(let i=0;i<3;i++){const a=frame/8+i*2.1;r(player.x-camX+Math.cos(a)*10-1,GY-14+Math.sin(a)*3,2,2,'#ff5d5d');}
  }
  if(cutMode==='antmanWin'){
    const ta=cutActors[0];
    if(cutT>=85&&cutT<175)txt('?',ta.x,GY-68,14,'#fde047');
    if(cutT>=175&&cutT<215)txt('！！！！！',ta.x,GY-72,11,'#ef4444');
    if(cutProps.faint)for(let i=0;i<3;i++){const a=frame/8+i*2.1;r(ta.x+Math.cos(a)*14-1,GY-22+Math.sin(a)*4,3,3,'#ffd60a');}
  }
  if(cutMode==='thanosLow'&&cutProps.suitFly)drawFlyingSuit(cutProps.fx-camX,cutProps.fy);
  if(cutMode==='thanosLow'&&cutT>=620&&cutT<660)txt('战甲锁定!',cutActors[0].x-camX,GY-70,9,'#fde047');
  if(cutMode==='plaza'&&cutT>=25&&cutT<255){
    const[nar,wang]=cutActors;
    txt('讲解师',nar.x-camX,GY-56,7,'#f59e0b');
    txt('望景伟',wang.x-camX,GY-56,7,'#38bdf8');
  }
  if(cutMode==='pastor1'||cutMode==='pastor2')txt('老牧师小丑',cutActors[0].x-camX,GY-60,7,'#fde047');
  for(const q of parts){if(q.ring){ctx.strokeStyle=q.c;ctx.globalAlpha=q.life/18;ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(q.x-camX,q.y,q.rad,q.rad*.22,0,0,Math.PI*2);ctx.stroke();ctx.globalAlpha=1;}else r(q.x-camX,q.y,q.s,q.s,q.c);}
  for(const t of texts){ctx.globalAlpha=Math.min(1,t.life/12);txt(t.s,t.x-camX,t.y,t.size,t.c);ctx.globalAlpha=1;}
  ctx.setTransform(SC,0,0,SC,0,0);
  if(cutMode==='raccoon'){
    if(cutT>=10&&cutT<305){
      r(10,6,W-20,34,'rgba(16,22,38,.88)');r(10,6,W-20,1,'#fb923c');r(10,39,W-20,1,'#fb923c');
      let who='小浣熊',col='#fb923c',line='',start=10;
      if(cutT<120){line='爱慕杰！大事不好了！灭霸要打响指了！';start=10;}
      else if(cutT<215){who='爱慕杰';col='#f87171';line='什么？！打响指岂不是一半汉堡都会没了？带路！';start=120;}
      else{line='就在复联4决战的那片荒土！快跟我来！';start=215;}
      txt(who,18,15,8,col,'left');
      txt(line.slice(0,Math.max(1,Math.floor((cutT-start)*.72))),18,29,7.6,'#fff','left');
    }
  }else if(cutMode==='thanosLow'){
    r(10,6,W-20,34,'rgba(16,8,28,.9)');r(10,6,W-20,1,'#c084fc');r(10,39,W-20,1,'#c084fc');
    let who='灭霸',col='#c084fc',line='',start=0;
    if(cutT<95){who='灭霸';col='#c084fc';line='我要打响指了！';start=0;}
    else if(cutT<185){who='小浣熊';col='#fb923c';line='厕所里有黄金巨蟒';start=95;}
    else if(cutT<280){who='灭霸';col='#fde047';line='无限手套我不要了，快去看啊！';start=185;}
    else if(cutT<390){who='奇异博士';col='#4ade80';line='我加速了你的消化系统';start=280;}
    else if(cutT<485){who='灭霸';col='#a3e635';line='我拉裤兜了';start=390;}
    else if(cutT<580){who='钢铁侠';col='#facc15';line='贾维斯帮他塞回去';start=485;}
    else if(cutT<650){who='贾维斯';col='#38bdf8';line='遵命先生！战甲已飞出锁定目标！';start=580;}
    else if(cutT<750){who='灭霸';col='#f87171';line='我不跟你们玩了，我要告老师';start=650;}
    else{who='众人（爱慕杰 / 小浣熊 / 奇异博士 / 钢铁侠）';col='#fde047';line='完了这下闹大了';start=750;}
    txt(who,18,15,7.8,col,'left');
    txt(line.slice(0,Math.max(1,Math.floor((cutT-start)*.72))),18,29,8.2,'#fff','left');
  }else if(cutMode==='dazhuanLow'){
    r(10,6,W-20,34,'rgba(16,8,28,.9)');r(10,6,W-20,1,'#f472b6');r(10,39,W-20,1,'#f472b6');
    let who='灭霸',col='#c084fc',line='',start=0;
    if(cutT<85){who='灭霸';col='#c084fc';line='大专生也敢拦我？我要打响指了！';start=0;}
    else if(cutT<185){who='奇异大专';col='#4ade80';line='不要打响指，我给你一百个女仆装绿巨人';start=85;}
    else if(cutT<345){who='奇异大专';col='#facc15';line='传送门全开！一百个女仆装绿巨人出来吧！';start=185;}
    else{who='灭霸';col='#f472b6';line='有这好东西也不早说，无限手套我不要了。';start=345;}
    txt(who,18,15,8,col,'left');
    txt(line.slice(0,Math.max(1,Math.floor((cutT-start)*.72))),18,29,7.8,'#fff','left');
    if(cutT>=215&&cutT<345)txt('女仆装绿巨人 × 100 降临！！！',118,52,9,'#f472b6');
  }else if(cutMode==='thorIntro'){
    r(10,6,W-20,34,'rgba(10,20,38,.9)');r(10,6,W-20,1,'#38bdf8');r(10,39,W-20,1,'#38bdf8');
    let who='雷神',col='#38bdf8',line='',start=0;
    if(cutT<125){line='灭霸你这个萝莉控我要电死你';start=0;}
    else{who='灭霸';col='#c084fc';line='狂妄的雷神！尝尝六宝石的威力吧！';start=125;}
    txt(who,18,15,8,col,'left');
    txt(line.slice(0,Math.max(1,Math.floor((cutT-start)*.72))),18,29,8.2,'#fff','left');
  }else if(cutMode==='thorLowWin'){
    r(10,6,W-20,34,'rgba(10,18,38,.9)');r(10,6,W-20,1,'#38bdf8');r(10,39,W-20,1,'#38bdf8');
    let who='灭霸',col='#c084fc',line='',start=0;
    if(cutT<75){line='雷神倒下了？我要打响指了！';start=0;}
    else if(cutT<155){who='全体队友';col='#fde047';line='电死灭霸这个萝莉控！';start=75;}
    else if(cutT<305){who='雷神 & 全体队友';col='#38bdf8';line='高压持续电击！电死灭霸这个萝莉控！滋啦滋啦！';start=155;}
    else{who='灭霸';col='#93c5fd';line='滋啦……（被活活电死倒地，手套掉落）';start=305;}
    txt(who,18,15,7.8,col,'left');
    txt(line.slice(0,Math.max(1,Math.floor((cutT-start)*.72))),18,29,8.0,'#fff','left');
  }else if(cutMode==='thorHighLose'){
    r(10,6,W-20,34,'rgba(24,10,18,.9)');r(10,6,W-20,1,'#ef4444');r(10,39,W-20,1,'#ef4444');
    let who='灭霸',col='#c084fc',line='',start=0;
    if(cutT<95){line='血量还高于一半，这点静电可电不倒我！';start=0;}
    else{line='响指已成定局……雷神化灰吧！';start=95;}
    txt(who,18,15,8,col,'left');
    txt(line.slice(0,Math.max(1,Math.floor((cutT-start)*.72))),18,29,8.0,'#fff','left');
  }else if(cutMode==='thorBeatWin'){
    r(10,6,W-20,34,'rgba(10,22,40,.9)');r(10,6,W-20,1,'#fde047');r(10,39,W-20,1,'#fde047');
    let who='雷神',col='#38bdf8',line='',start=0;
    if(cutT<85){line='灭霸已经被雷霆轰趴下了！兄弟们！';start=0;}
    else if(cutT<210){who='全体队友';col='#fde047';line='雷神牛逼！不愧是阿斯加德雷霆之神！';start=85;}
    else{who='众人（全员欢呼）';col='#4ade80';line='雷霆打击大获全胜！宇宙又安全啦！';start=210;}
    txt(who,18,15,7.8,col,'left');
    txt(line.slice(0,Math.max(1,Math.floor((cutT-start)*.72))),18,29,8.0,'#fff','left');
  }else if(cutMode==='raccoonIntro'){
    r(10,6,W-20,34,'rgba(24,14,10,.9)');r(10,6,W-20,1,'#fb923c');r(10,39,W-20,1,'#fb923c');
    let who='小浣熊',col='#fb923c',line='',start=0;
    if(cutT<120){line='灭霸！今天轮到我亲自上场，尝尝撕咬和杂口的厉害！';start=0;}
    else{who='灭霸';col='#c084fc';line='区区一只小浣熊也敢挑战加强后的我？看招！';start=120;}
    txt(who,18,15,8,col,'left');
    txt(line.slice(0,Math.max(1,Math.floor((cutT-start)*.72))),18,29,7.8,'#fff','left');
  }else if(cutMode==='raccoonLowWin'){
    r(10,6,W-20,34,'rgba(28,10,24,.9)');r(10,6,W-20,1,'#f472b6');r(10,39,W-20,1,'#f472b6');
    let who='灭霸',col='#c084fc',line='',start=0;
    if(cutT<85){line='小浣熊撑不住了？我要打响指了！';start=0;}
    else if(cutT<200){who='小浣熊（穿白袜狂舞中）';col='#f472b6';line='别急！看我穿上白色袜子跳舞！杂口！杂口！杂口！';start=85;}
    else if(cutT<295){who='灭霸（双眼冒爱心）';col='#f43f5e';line='哇……这白袜子配杂口……我双眼都在冒爱心了……';start=200;}
    else if(cutT<375){who='灭霸';col='#e2e8f0';line='顶不住了……（身体出白色液体当场倒下）';start=295;}
    else{who='小浣熊';col='#fb923c';line='嘿嘿！白袜杂口舞大获全胜！';start=375;}
    txt(who,18,15,7.8,col,'left');
    txt(line.slice(0,Math.max(1,Math.floor((cutT-start)*.72))),18,29,7.6,'#fff','left');
  }else if(cutMode==='raccoonHighLose'){
    r(10,6,W-20,34,'rgba(28,8,14,.9)');r(10,6,W-20,1,'#ef4444');r(10,39,W-20,1,'#ef4444');
    let who='灭霸',col='#c084fc',line='',start=0;
    if(cutT<75){line='血量还高于一半！小浣熊，现在把你活活赔死！';start=0;}
    else if(cutT<200){line='赔！赔！赔！让你再喊杂口！';start=75;}
    else{who='小浣熊';col='#fca5a5';line='呃啊……小浣熊被灭霸赔死了……';start=200;}
    txt(who,18,15,8,col,'left');
    txt(line.slice(0,Math.max(1,Math.floor((cutT-start)*.72))),18,29,7.8,'#fff','left');
  }else if(cutMode==='raccoonBeatWin'){
    r(10,6,W-20,34,'rgba(14,22,38,.9)');r(10,6,W-20,1,'#fde047');r(10,39,W-20,1,'#fde047');
    let who='小浣熊',col='#fb923c',line='',start=0;
    if(cutT<85){line='灭霸被打趴下了！兄弟们快过来一起收拾他！';start=0;}
    else if(cutT<235){who='钢蛋侠 & 奇异大专 & 爱慕杰 & 绿巨人';col='#fde047';line='来了来了！所有人一起上，把灭霸给赔了！赔！赔！';start=85;}
    else{who='众人（全员队友）';col='#4ade80';line='这下灭霸可惨了';start=235;}
    txt(who,18,15,7.8,col,'left');
    txt(line.slice(0,Math.max(1,Math.floor((cutT-start)*.72))),18,29,8.2,'#fff','left');
  }else if(cutMode==='gangdanIntro'){
    r(10,6,W-20,34,'rgba(22,14,10,.9)');r(10,6,W-20,1,'#facc15');r(10,39,W-20,1,'#facc15');
    let who='钢蛋侠',col='#facc15',line='',start=0;
    if(cutT<85){line='小浣熊去哪了？！找遍整个战场都没见着！';start=0;}
    else if(cutT<185){line='就是你抢走了我的北极飞！';start=85;}
    else{who='灭霸';col='#c084fc';line='哼！想救回小浣熊？先接我六颗无限宝石吧！';start=185;}
    txt(who,18,15,8,col,'left');
    txt(line.slice(0,Math.max(1,Math.floor((cutT-start)*.72))),18,29,8,'#fff','left');
  }else if(cutMode==='gangdanLowWin'){
    r(10,6,W-20,34,'rgba(14,18,34,.9)');r(10,6,W-20,1,'#38bdf8');r(10,39,W-20,1,'#38bdf8');
    let who='灭霸',col='#c084fc',line='',start=0;
    if(cutT<90){line='哈哈哈！铁罐头倒下了，现在把你也赔了！';start=0;}
    else if(cutT<175){who='钢蛋侠（托尼）';col='#facc15';line='贾维斯去把灭霸赔了！';start=90;}
    else if(cutT<265){who='贾维斯（分离战甲）';col='#38bdf8';line='遵命先生！托尼已挣脱，战甲正在把灭霸活活赔死！';start=175;}
    else if(cutT<345){who='托尼';col='#facc15';line='太好了小浣熊得救了！高兴得我先来赔小浣熊！';start=265;}
    else{who='小浣熊';col='#fb923c';line='轻点啊杂口';start=345;}
    txt(who,18,15,8,col,'left');
    txt(line.slice(0,Math.max(1,Math.floor((cutT-start)*.72))),18,29,7.8,'#fff','left');
  }else if(cutMode==='gangdanHighLose'){
    if(cutT>=85&&cutT<135)txt('啪！！！',160,72,26,'#fde047');
    if(cutT<85||cutT>=135){
      r(10,6,W-20,34,'rgba(24,10,16,.9)');r(10,6,W-20,1,'#ef4444');r(10,39,W-20,1,'#ef4444');
      let who='灭霸',col='#c084fc',line='',start=0;
      if(cutT<85){line='血量还高于一半！打响指送你上路，钢蛋侠！';start=0;}
      else if(cutT<155){who='钢蛋侠（托尼）';col='#9ca3af';line='贾维斯……离线了……小浣熊快跑……';start=135;}
      else if(cutT<245){line='托尼死了！现在轮到小浣熊被我赔死！';start=155;}
      else{who='小浣熊';col='#fca5a5';line='救命啊托尼……（小浣熊被灭霸赔死了）';start=245;}
      txt(who,18,15,8,col,'left');
      txt(line.slice(0,Math.max(1,Math.floor((cutT-start)*.72))),18,29,7.6,'#fff','left');
    }
  }else if(cutMode==='gangdanBeatWin'){
    r(10,6,W-20,34,'rgba(14,22,38,.9)');r(10,6,W-20,1,'#facc15');r(10,39,W-20,1,'#facc15');
    let who='钢蛋侠（托尼）',col='#facc15',line='',start=0;
    if(cutT<145){line='敢抢我的北极飞？先把你灭霸赔死！';start=0;}
    else if(cutT<240){who='托尼';col='#facc15';line='灭霸赔死了！小浣熊得救，高兴得再来赔小浣熊！';start=145;}
    else{who='小浣熊';col='#fb923c';line='轻点杂口';start=240;}
    txt(who,18,15,8,col,'left');
    txt(line.slice(0,Math.max(1,Math.floor((cutT-start)*.72))),18,29,8,'#fff','left');
  }else if(cutMode==='hulkIntro'){
    r(10,6,W-20,34,'rgba(14,26,18,.9)');r(10,6,W-20,1,'#4ade80');r(10,39,W-20,1,'#4ade80');
    let who='绿巨人',col='#4ade80',line='',start=0;
    if(cutT<115){line='有本事别用手套，我赔了你';start=0;}
    else{who='灭霸';col='#c084fc';line='哼！（丢下无限手套）不用手套照样把你赔飞！';start=115;}
    txt(who,18,15,8,col,'left');
    txt(line.slice(0,Math.max(1,Math.floor((cutT-start)*.72))),18,29,8.2,'#fff','left');
  }else if(cutMode==='hulkLowWin'){
    r(10,6,W-20,34,'rgba(18,12,28,.9)');r(10,6,W-20,1,'#4ade80');r(10,39,W-20,1,'#4ade80');
    let who='灭霸',col='#c084fc',line='',start=0;
    if(cutT<90){line='别想跑，我要赔了你';start=0;}
    else if(cutT<235){line='赔！赔！赔！哈……呼……怎么这么费体力……';start=90;}
    else if(cutT<355){who='灭霸（体力不支）';col='#e2e8f0';line='不行了……体力不支了……（身上一堆白色液体洒了一地）';start=235;}
    else{who='绿巨人';col='#4ade80';line='哈哈哈！就这点体力还想赔浩克？浩克赢了！';start=355;}
    txt(who,18,15,7.8,col,'left');
    txt(line.slice(0,Math.max(1,Math.floor((cutT-start)*.72))),18,29,7.6,'#fff','left');
  }else if(cutMode==='hulkHighLose'){
    r(10,6,W-20,34,'rgba(28,8,14,.9)');r(10,6,W-20,1,'#ef4444');r(10,39,W-20,1,'#ef4444');
    let who='灭霸',col='#c084fc',line='',start=0;
    if(cutT<80){line='我体力还高于一半呢！别想跑，我要赔了你！';start=0;}
    else if(cutT<200){line='赔！赔！赔！把你活活赔死！';start=80;}
    else{who='绿巨人';col='#9ca3af';line='呃啊……浩克……被活活赔死了……';start=200;}
    txt(who,18,15,8,col,'left');
    txt(line.slice(0,Math.max(1,Math.floor((cutT-start)*.72))),18,29,7.8,'#fff','left');
  }else if(cutMode==='hulkBeatWin'){
    r(10,6,W-20,34,'rgba(12,26,18,.9)');r(10,6,W-20,1,'#4ade80');r(10,39,W-20,1,'#4ade80');
    let who='绿巨人',col='#4ade80',line='',start=0;
    if(cutT<75){line='打趴下了？现在轮到浩克抓住你活活赔死！';start=0;}
    else if(cutT<220){who='灭霸';col='#f87171';line='救命啊——！别赔了——！（被绿巨人活活赔死）';start=75;}
    else{who='绿巨人';col='#4ade80';line='浩克最猛！！以后看你还敢不敢嚣张！';start=220;}
    txt(who,18,15,8,col,'left');
    txt(line.slice(0,Math.max(1,Math.floor((cutT-start)*.72))),18,29,7.8,'#fff','left');
  }else if(cutMode==='antmanWin'){
    r(10,6,W-20,34,'rgba(14,18,34,.9)');r(10,6,W-20,1,'#38bdf8');r(10,39,W-20,1,'#38bdf8');
    let who='复联众英雄',col='#fde047',line='',start=0;
    if(cutT<85){who='爱慕杰 & 钢铁侠 & 奇异大专 & 小浣熊';col='#fde047';line='大家一起上！全力牵制住灭霸！';start=0;}
    else if(cutT<175){who='灭霸';col='#c084fc';line='蚁人去哪了';start=85;}
    else if(cutT<275){who='灭霸';col='#f87171';line='嗷嗷嗷——！！！（直接疼晕了过去）';start=175;}
    else{who='爱慕杰 & 钢铁侠 & 奇异大专 & 小浣熊';col='#4ade80';line='太狠了蚁人！灭霸直接疼晕过去了！';start=275;}
    txt(who,18,15,7.8,col,'left');
    txt(line.slice(0,Math.max(1,Math.floor((cutT-start)*.72))),18,29,8.2,'#fff','left');
  }else if(cutMode==='dazhuanBeat'){
    if(cutT>=20){
      r(10,6,W-20,34,'rgba(14,22,38,.88)');r(10,6,W-20,1,'#4ade80');r(10,39,W-20,1,'#4ade80');
      let who='爱慕杰 & 小浣熊 & 钢铁侠',col='#fde047',line='',start=20;
      if(cutT<175){line='奇异大专牛逼，有望专升本';start=20;}
      else{who='奇异大专';col='#4ade80';line='谢了兄弟们！明天就去考奇异本科！';start=175;}
      txt(who,18,15,8,col,'left');
      txt(line.slice(0,Math.max(1,Math.floor((cutT-start)*.72))),18,29,8.4,'#fff','left');
    }
  }else if(cutMode==='thanosSnap'){
    if(cutT>=95&&cutT<145)txt('啪！！！',160,72,26,'#fde047');
    if(cutT<95||cutT>=145){
      const isDz=player.hero==='dazhuan';
      r(10,6,W-20,34,'rgba(16,12,18,.9)');r(10,6,W-20,1,'#ef4444');r(10,39,W-20,1,'#ef4444');
      let who='灭霸',col='#c084fc',line='',start=0;
      if(cutT<95){line='血量还高于一半……太弱了！我是天命！';start=0;}
      else if(cutT<220){who=isDz?'奇异大专':'爱慕杰';col='#9ca3af';line=isDz?'这……不是1400万分之一能赢的结局……':'小浣熊……我感觉不太好……我的汉堡……';start=145;}
      else{who='小浣熊';col='#cbd5e1';line=isDz?'奇异大专！坚持住！不——！':'爱慕杰！坚持住！不——！';start=220;}
      txt(who,18,15,8,col,'left');
      txt(line.slice(0,Math.max(1,Math.floor((cutT-start)*.72))),18,29,7.6,'#fff','left');
    }
  }else if(cutMode==='thanosBeat'){
    if(cutT>=20){
      r(10,6,W-20,34,'rgba(14,22,38,.88)');r(10,6,W-20,1,'#facc15');r(10,39,W-20,1,'#facc15');
      let who='小浣熊 & 钢铁侠',col='#fde047',line='',start=20;
      if(cutT<160){line='牛逼啊爱慕杰';start=20;}
      else{who='爱慕杰';col='#f87171';line='小意思！打完灭霸饿扁了，请我吃汉堡吧！';start=160;}
      txt(who,18,15,8,col,'left');
      txt(line.slice(0,Math.max(1,Math.floor((cutT-start)*.72))),18,29,8.5,'#fff','left');
    }
  }else if(cutMode==='joker'){
    if(cutT>=208){
      const jx=(Math.random()-.5)*2,jy=(Math.random()-.5)*2;
      txt('领域展开！',160+jx,58+jy,21,'#e9d5ff');
      if(cutT>=242)txt('67餐厅',160+jx,88+jy,24,'#4ade80');
    }
    if(cutT>=15&&cutT<305){
      r(12,6,W-24,30,'rgba(12,4,22,.86)');r(12,6,W-24,1,'#a855f7');r(12,35,W-24,1,'#a855f7');
      txt('67小丑',20,14,8,'#4ade80','left');
      let line='',start=15;
      if(cutT<120){line='嘿嘿嘿……把八爪那个书呆子打扁了？';start=15;}
      else if(cutT<200){line='自我介绍一下，我叫 67小丑！轮到我招待你啦！';start=120;}
      else{line='领域展开！67餐厅！';start=200;}
      txt(line.slice(0,Math.max(1,Math.floor((cutT-start)*.65))),20,27,8,'#fff','left');
    }
  }else if(cutMode==='pastor1'){
    if(cutT>=10&&cutT<300){
      r(10,6,W-20,34,'rgba(14,26,14,.88)');r(10,6,W-20,1,'#a3e635');r(10,39,W-20,1,'#a3e635');
      let who='老牧师小丑',col='#a3e635',line='',start=10;
      if(cutT<85){line='走过路过别错过！新鲜出炉的石巴麻饮料！';start=10;}
      else if(cutT<215){line='大人喝了石巴麻，老人喝了变滚木，小孩喝了直接私权加！';start=85;}
      else{who='爱慕杰';col='#f87171';line='不能让这个饮料被别人拿到！';start=215;}
      txt(who,18,15,8,col,'left');
      txt(line.slice(0,Math.max(1,Math.floor((cutT-start)*.72))),18,29,7.6,'#fff','left');
    }
  }else if(cutMode==='rdj1Intro'){
    r(10,6,W-20,34,'rgba(8,22,14,.92)');r(10,6,W-20,1,'#4ade80');r(10,39,W-20,1,'#4ade80');
    let who='RDJ',col='#4ade80',line='',start=0;
    if(cutT<115){line='爱慕杰，你的时代过去了，现在是RDJ的时代！';start=0;}
    else if(cutT<185){who='爱慕杰';col='#f87171';line='MJ！';start=115;}
    else{who='RDJ';col='#4ade80';line='RDJ！';start=185;}
    txt(who,18,15,8,col,'left');
    txt(line.slice(0,Math.max(1,Math.floor((cutT-start)*.72))),18,29,cutT<115?7.6:12,'#fff','left');
  }else if(cutMode==='rdjAllyIntro'){
    r(10,6,W-20,34,'rgba(8,20,32,.92)');r(10,6,W-20,1,'#38bdf8');r(10,39,W-20,1,'#38bdf8');
    let who='奇异大专',col='#4ade80',line='',start=0;
    if(cutT<60){line='金色传送门已开！爱慕杰挺住，我们来支援了！';start=0;}
    else if(cutT<110){who='绿巨人';col='#22c55e';line='浩克从天而降！钢蛋侠和蚁人没赶上！';start=60;}
    else if(cutT<190){who='雷神';col='#38bdf8';line='雷霆驾到！小浣熊在我肩上坐稳了！';start=110;}
    else{who='小浣熊';col='#fb923c';line='跳下来啦！四个人一起群殴这个胖RDJ！';start=190;}
    txt(who,18,15,8,col,'left');
    txt(line.slice(0,Math.max(1,Math.floor((cutT-start)*.72))),18,29,7.6,'#fff','left');
  }else if(cutMode==='rdjWinA'){
    r(10,6,W-20,34,'rgba(10,26,18,.92)');r(10,6,W-20,1,'#fde047');r(10,39,W-20,1,'#fde047');
    let who='存活队友',col='#4ade80',line='',start=0;
    if(cutT<110){line='RDJ 被我们合力干趴下了！快叫醒爱慕杰！';start=0;}
    else if(cutT<150){who='爱慕杰';col='#f87171';line='呜……谢了兄弟们，差点真被他打扁了！';start=110;}
    else{who='全员庆祝';col='#fde047';line='太棒了！赢下67广场！……等等，RDJ好像动了？！';start=150;}
    txt(who,18,15,8,col,'left');
    txt(line.slice(0,Math.max(1,Math.floor((cutT-start)*.72))),18,29,7.6,'#fff','left');
  }else if(cutMode==='rdjWinB'){
    r(10,6,W-20,34,'rgba(10,26,18,.92)');r(10,6,W-20,1,'#fde047');r(10,39,W-20,1,'#fde047');
    let who='四名队友',col='#4ade80',line='',start=0;
    if(cutT<190){line='奇异大专、绿巨人、雷神、小浣熊火速赶到现场！';start=0;}
    else{who='四名队友（震惊）';col='#fde047';line='我们刚来就打完了，牛逼啊！';start=190;}
    txt(who,18,15,8,col,'left');
    txt(line.slice(0,Math.max(1,Math.floor((cutT-start)*.72))),18,29,8.2,'#fff','left');
  }else if(cutMode==='rdj2Intro'){
    r(10,6,W-20,34,'rgba(8,20,14,.92)');r(10,6,W-20,1,'#4ade80');r(10,39,W-20,1,'#4ade80');
    let who='RDJ',col='#4ade80',line='',start=0;
    if(cutT<152){line='还没完呢！！（轰隆——67广场瞬间变成废墟，RDJ巨大化！）';start=0;}
    else if(cutT<212){line='爱慕杰，分出胜负吧！';start=152;}
    else if(cutT<292){who='旁白';col='#fbbf24';line='天空突然飞来大量巧克力酱，堆成一座超大巧克力酱堆！';start=212;}
    else if(cutT<372){who='爱慕杰';col='#f87171';line='好香！吃光光……我也变得又胖又大了！K键换新技能【赔】！';start=292;}
    else if(cutT<430){who='67小丑';col='#a855f7';line='领域展开，67……';start=372;}
    else{who='RDJ';col='#4ade80';line='吵死了滚开！（一巴掌将67小丑打飞出屏幕）';start=430;}
    txt(who,18,15,8,col,'left');
    txt(line.slice(0,Math.max(1,Math.floor((cutT-start)*.72))),18,29,7.6,'#fff','left');
  }else if(cutMode==='rdj2Ending'){
    r(10,6,W-20,34,'rgba(10,20,30,.92)');r(10,6,W-20,1,'#fde047');r(10,39,W-20,1,'#fde047');
    let who='爱慕杰',col='#f87171',line='',start=0;
    if(cutT<100){line='好你个钢蛋，原来是你！';start=0;}
    else if(cutT<190){who='RDJ（托尼）';col='#4ade80';line='不对，蚁人去哪了？';start=100;}
    else if(cutT<225){who='RDJ（托尼）';col='#e2e8f0';line='（身体流出白色液体，彻底倒地不起……）';start=190;}
    else{who='蚁人';col='#38bdf8';line='嘿嘿';start=225;}
    txt(who,18,15,8,col,'left');
    txt(line.slice(0,Math.max(1,Math.floor((cutT-start)*.72))),18,29,9,'#fff','left');
  }else if(cutMode==='pastor2'){
    if(cutT>=10&&cutT<260){
      r(10,6,W-20,34,'rgba(36,14,8,.88)');r(10,6,W-20,1,'#fb923c');r(10,39,W-20,1,'#fb923c');
      txt('老牧师小丑（逃跑中）',18,15,8,'#fb923c','left');
      let line='',start=10;
      if(cutT<110){line='哎呀不好！看我开马戏团专车开溜！滴滴——！';start=10;}
      else{line='67广场马戏团表演开始！有猴子扣屁眼，大象吃猪米！';start=110;}
      txt(line.slice(0,Math.max(1,Math.floor((cutT-start)*.72))),18,29,7.8,'#fff','left');
    }
  }else{
    if(cutT>=15&&cutT<285){
      r(12,6,W-24,32,'rgba(10,14,26,.88)');r(12,6,W-24,1,'#38bdf8');r(12,37,W-24,1,'#38bdf8');
      let who='讲解师',col='#f59e0b',line='',start=15;
      if(cutT<100){who='讲解师 & 望景伟';col='#fde047';line='站住！刚从67餐厅出来就想走？';start=15;}
      else if(cutT<215){who='讲解师';col='#f59e0b';line='你没有吃完这些东西，现在会望景伟来赔你。';start=100;}
      else{who='望景伟';col='#38bdf8';line='先让弟兄们热热身——一会儿我亲自来赔你！';start=215;}
      txt(who,20,14,8,col,'left');
      txt(line.slice(0,Math.max(1,Math.floor((cutT-start)*.65))),20,28,8,'#fff','left');
    }
  }
  if(cutT>40)drawBtnBox(CUT_SKIP_BTN,'跳过剧情 ▶','#e2e8f0','rgba(15,23,42,.86)');
}
function drawWin(){
  r(0,0,W,H,'#0b1026');for(let i=0;i<60;i++){r((i*53)%W,(i*29)%120,1,1,(i+frame>>3)%5?'#fff':'#88f');}
  for(let i=0;i<14;i++){const x=(i*41+frame*(.5+i%3*.3))%(W+20)-10,y=((i*67)%H+frame*(1+i%2))%(H+20)-10;drawItem({x:x+camX,y,type:i%3?'burger':'cola',noShadow:true});}
  const dummy={hero:'amj',onGround:true,vx:0,attackT:0,combo:0,pound:false,special:0,slashT:0,hurtT:0,dead:false,shootT:frame%40<20?12:0,face:1,y:GY,inv:0,squash:0};
  const dzDummy={hero:'dazhuan',onGround:true,vx:0,attackT:0,combo:0,pound:false,special:0,slashT:0,hurtT:0,dead:false,shootT:frame%40<20?12:0,face:1,y:GY,inv:0,squash:0};
  if(winEnding==='ch3Win'){
    ctx.save();ctx.translate(64,148);ctx.scale(1.65,1.65);drawPlayerSprite(dummy);ctx.restore();
    ctx.save();ctx.translate(106,154);ctx.scale(.95,.95);drawAntmanSprite({vx:0,vy:0,cheer:true});ctx.restore();
    txt('游戏胜利！',208,22,18,'#ffd60a');
    txt('《爱慕杰：67大战》',208,40,8.6,'#4ade80');
    const s=['巨型爱慕杰用超强【赔】击败巨型 RDJ！','揭开面具竟是钢蛋：“好你个钢蛋，原来是你！”','RDJ：“不对，蚁人去哪了？”','白液流出倒地，蚁人蹦出：“嘿嘿”'];
    s.forEach((l,i)=>txt(l,208,60+i*14,7.0,'#fff'));
  }else if(winEnding==='thorLow'){
    ctx.save();ctx.translate(64,148);ctx.scale(1.9,1.9);drawThorSprite({vx:0,vy:0,onGround:true,attackT:0,special:6,shootT:0,cheer:true});ctx.restore();
    drawRaccoon(22,154,1,'cheer');drawIronMan(106,154,-1,'cheer',false);
    txt('游戏胜利！',208,24,18,'#ffd60a');
    txt('【1400万种结局 · 围殴电死灭霸】',208,42,7.3,'#38bdf8');
    const s=['灭霸刚举手套想打响指，全体队友火速赶到！','众人齐喊：“电死灭霸这个萝莉控！”','雷神重振旗鼓开启高压持续电击，全场雷光炸裂！','灭霸当场被活活电死倒地，手套掉落！'];
    s.forEach((l,i)=>txt(l,208,62+i*14,7.2,'#fff'));
  }else if(winEnding==='thorBeat'){
    ctx.save();ctx.translate(64,148);ctx.scale(1.95,1.95);drawThorSprite({vx:0,vy:0,onGround:true,attackT:0,special:0,shootT:0,cheer:true});ctx.restore();
    drawRaccoon(22,154,1,'cheer');drawIronMan(106,154,-1,'cheer',false);
    txt('真·雷神胜利！',208,24,18,'#ffd60a');
    txt('【正面击败灭霸 · 全员集结欢呼】',208,42,7.3,'#4ade80');
    const s=['雷神凭雷神之锤与高压持续电击正面击溃灭霸！','爱慕杰、奇异大专、钢蛋侠、绿巨人、蚁人、小浣熊','全体队友火速赶来围着雷神欢呼喝彩！','“雷霆打击，宇宙第一！”'];
    s.forEach((l,i)=>txt(l,208,62+i*14,7.2,'#fff'));
  }else if(winEnding==='raccoonLow'){
    ctx.save();ctx.translate(64,148);ctx.scale(2.15,2.15);drawRaccoonPlayerSprite({vx:0,vy:0,onGround:true,attackT:0,special:5,sockWearT:999,shootT:0});ctx.restore();
    txt('游戏胜利！',208,24,18,'#ffd60a');
    txt('【1400万种结局 · 白袜杂口舞】',208,42,7.3,'#f472b6');
    const s=['灭霸刚想打响指，小浣熊火速穿白袜跳舞狂喊杂口！','灭霸瞬间双眼冒爱心，彻底沦陷失去战意。','随后灭霸身体出白色液体当场倒下，手套掉落！','小浣熊：“白袜杂口，宇宙第一神技！”'];
    s.forEach((l,i)=>txt(l,208,62+i*14,7.2,'#fff'));
  }else if(winEnding==='raccoonBeat'){
    ctx.save();ctx.translate(58,150);ctx.scale(1.9,1.9);drawRaccoonPlayerSprite({vx:0,vy:0,onGround:true,attackT:0,special:0,sockWearT:0,shootT:0,cheer:true});ctx.restore();
    drawIronMan(22,154,1,'cheer',false);drawStrange(96,154,-1,'idle',0);
    txt('真·全员胜利！',208,24,18,'#ffd60a');
    txt('【单杀灭霸 · 全员集结把灭霸赔惨】',208,42,7.2,'#4ade80');
    const s=['小浣熊用撕咬与五层杂口弱化正面击败了强化灭霸！','钢蛋侠、奇异大专、爱慕杰、绿巨人等全员赶来把灭霸赔了。','众人齐声感叹：“这下灭霸可惨了！”','第二章 1400万种结局再添传奇一页！'];
    s.forEach((l,i)=>txt(l,208,62+i*14,7.1,'#fff'));
  }else if(winEnding==='gangdanLow'){
    ctx.save();ctx.translate(64,148);ctx.scale(1.9,1.9);drawGangdanSprite({vx:0,vy:0,onGround:true,attackT:0,special:0,shootT:0,cheer:true});ctx.restore();
    drawRaccoon(22,154,1,'sweat');
    txt('游戏胜利！',208,24,18,'#ffd60a');
    txt('【1400万种结局 · 贾维斯战甲反杀】',208,42,7.2,'#38bdf8');
    const s=['托尼紧急呼叫“贾维斯去把灭霸赔了”！','托尼挣脱一旁围观，分离战甲把灭霸活活赔死。','小浣熊顺利得救，托尼高兴地上去又赔了小浣熊！','小浣熊：“轻点啊杂口！”'];
    s.forEach((l,i)=>txt(l,208,62+i*14,7.2,'#fff'));
  }else if(winEnding==='gangdanBeat'){
    ctx.save();ctx.translate(64,148);ctx.scale(1.9,1.9);drawGangdanSprite({vx:0,vy:0,onGround:true,attackT:0,special:0,shootT:0,cheer:true});ctx.restore();
    drawRaccoon(22,154,1,'sweat');
    txt('真·英雄胜利！',208,24,18,'#ffd60a');
    txt('【单杀灭霸 · 救回北极飞小浣熊】',208,42,7.3,'#facc15');
    const s=['钢蛋侠正面击溃六宝石灭霸，先将灭霸活活赔死！','随后兴高采烈冲去救出并再赔了小浣熊。','小浣熊满头大汗：“轻点杂口！”','“贾维斯，记入战绩档案！”'];
    s.forEach((l,i)=>txt(l,208,62+i*14,7.3,'#fff'));
  }else if(winEnding==='hulkLow'){
    ctx.save();ctx.translate(64,148);ctx.scale(1.85,1.85);drawHulkSprite({vx:0,vy:0,onGround:true,attackT:0,cheer:true});ctx.restore();
    drawRaccoon(20,154,1,'cheer');
    txt('游戏胜利！',208,24,18,'#ffd60a');
    txt('【1400万种结局 · 灭霸体力不支】',208,42,7.3,'#4ade80');
    const s=['灭霸叫嚣“别想跑，我要赔了你”反被耗干！','狂赔绿巨人到体力不支，当场倒地洒满一地白液。','浩克拍拍胸脯站起，毫无压力拿下胜利！','“力量不够，别随便赔浩克！”'];
    s.forEach((l,i)=>txt(l,208,62+i*14,7.3,'#fff'));
  }else if(winEnding==='hulkBeat'){
    ctx.save();ctx.translate(64,148);ctx.scale(1.85,1.85);drawHulkSprite({vx:0,vy:0,onGround:true,attackT:0,cheer:true});ctx.restore();
    drawRaccoon(20,154,1,'cheer');drawIronMan(108,154,-1,'cheer',false);
    txt('真·英雄胜利！',208,24,18,'#ffd60a');
    txt('【硬核单杀 · 绿巨人活活赔死灭霸】',208,42,7.3,'#4ade80');
    const s=['没了无限手套的灭霸彻底不是绿巨人的对手！','绿巨人一把抓住灭霸背对自己，当场活活赔死！','全宇宙再也没人敢跟浩克叫板！','“浩克最猛！！！”'];
    s.forEach((l,i)=>txt(l,208,62+i*14,7.3,'#fff'));
  }else if(winEnding==='antmanWin'){
    ctx.save();ctx.translate(64,148);ctx.scale(2.0,2.0);drawAntmanSprite({vx:0,vy:0,cheer:true});ctx.restore();
    drawRaccoon(22,154,1,'cheer');drawIronMan(106,154,-1,'cheer',false);
    txt('游戏胜利！',208,24,18,'#ffd60a');
    txt('【1400万种结局 · 蚁人奇袭灭霸】',208,42,7.3,'#38bdf8');
    const s=['蚁人成功穿越惊险紫色通道抵达终点变大！','爱慕杰、钢铁侠、奇异大专、小浣熊正面牵制。','灭霸刚问完“蚁人去哪了”，当场疼晕过去！','最离谱的战术，最痛快的胜利！'];
    s.forEach((l,i)=>txt(l,208,62+i*14,7.3,'#fff'));
  }else if(winEnding==='dazhuanLow'){
    drawMaidHulk(26,154,.9,1);drawMaidHulk(104,154,.9,5);
    ctx.save();ctx.translate(64,148);ctx.scale(1.9,1.9);drawDazhuanSprite(dzDummy);ctx.restore();
    txt('游戏胜利！',208,24,18,'#ffd60a');
    txt('【1400万种结局 · 百名女仆绿巨人】',208,42,7.3,'#f472b6');
    const s=['奇异大专谈判抛出百名女仆装绿巨人！','传送门全开占满屏幕，灭霸当场沦陷。','灭霸：“有这好东西也不早说，手套不要了！”','宇宙又一次靠离谱交易获救！'];
    s.forEach((l,i)=>txt(l,208,62+i*14,7.3,'#fff'));
  }else if(winEnding==='dazhuanBeat'){
    ctx.save();ctx.translate(66,148);ctx.scale(1.9,1.9);drawDazhuanSprite(dzDummy);ctx.restore();
    drawRaccoon(24,154,1,'cheer');drawIronMan(106,154,-1,'cheer',false);
    txt('真·英雄胜利！',208,24,18,'#ffd60a');
    txt('【单杀灭霸 · 奇异大专有望专升本】',208,42,7.3,'#4ade80');
    const s=['奇异大专以秘法与时间宝石正面击败灭霸！','爱慕杰、小浣熊和钢铁侠齐声欢呼：','“奇异大专牛逼，有望专升本！”','奇异本科指日可待！'];
    s.forEach((l,i)=>txt(l,208,62+i*14,7.5,'#fff'));
  }else if(winEnding==='thanosLow'){
    ctx.save();ctx.translate(64,148);ctx.scale(2.0,2.0);drawPlayerSprite(dummy);ctx.restore();
    drawRaccoon(26,154,1,'cheer');drawStrange(104,154,-1,'idle',0);
    txt('游戏胜利！',208,24,18,'#ffd60a');
    txt('【隐藏剧情胜利 · 灭霸告老师】',208,42,7.5,'#c084fc');
    const s=['小浣熊一句“厕所里有黄金巨蟒”骗下手套！','奇异博士时间宝石加速消化，灭霸当场社死。','钢铁侠战甲塞回去，灭霸气得去告老师了！','众人：“完了这下闹大了……”'];
    s.forEach((l,i)=>txt(l,208,62+i*14,7.4,'#fff'));
  }else if(winEnding==='thanosBeat'){
    ctx.save();ctx.translate(64,148);ctx.scale(2.0,2.0);drawPlayerSprite(dummy);ctx.restore();
    drawRaccoon(26,154,1,'cheer');drawIronMan(104,154,-1,'cheer',false);
    txt('真·英雄胜利！',208,24,18,'#ffd60a');
    txt('【硬核单杀灭霸 · 牛逼啊爱慕杰】',208,42,7.5,'#4ade80');
    const s=['爱慕杰正面击溃了全宝石灭霸！','小浣熊与钢铁侠齐声赞叹：“牛逼啊爱慕杰！”','全宇宙的汉堡都安全了！','“能力越大，饭量越大。”'];
    s.forEach((l,i)=>txt(l,208,62+i*14,7.6,'#fff'));
  }else{
    ctx.save();ctx.translate(64,148);ctx.scale(2.0,2.0);drawPlayerSprite(dummy);ctx.restore();
    drawRaccoon(26,154,1,'cheer');
    txt('通关啦！',200,30,20,'#ffd60a');
    const s=['邪恶势力已被彻底粉碎！','全宇宙终于恢复了和平。','爱慕杰一口气吃了 67 个汉堡庆祝。','“能力越大，饭量越大。”'];
    s.forEach((l,i)=>txt(l,200,62+i*15,8,'#fff'));
  }
  txt('得分 '+score+' · 难度['+sDiff().name+'] · 《爱慕杰：67大战》',208,130,7.5,'#7CFC7C');
  const nextLbl=winNextLabel();
  if(nextLbl){
    if(winT>80)drawBtnBox(WIN_BTNS.next,nextLbl,'#4ade80','rgba(20,83,45,.88)');
    if(winT>60)drawBtnBox(WIN_BTNS.menu,'返回标题','#fde047','rgba(30,41,59,.92)');
    if(winT>80)txt('Enter 下一关 · R 返回标题',210,172,5.2,'#94a3b8');
  }else if(winT>80){
    drawBtnBox(WIN_BTNS.solo,'返回标题','#ffd60a','rgba(30,41,59,.92)');
    txt('按 Enter 返回标题',208,172,5.2,'#94a3b8');
  }
}
function render(){
  ctx.setTransform(SC,0,0,SC,0,0);ctx.imageSmoothingEnabled=false;
  switch(state){
    case 'title':drawTitle();break;
    case 'intro':drawIntro();break;
    case 'play':if(LEVELS[levelIdx].maze&&maze){drawMazeWorld();drawMazeHUD();}else{drawWorld();drawHUD();}if(paused){drawOverlay('暂停','《爱慕杰：67大战》');PAUSE_BTNS.forEach(b=>drawBtnBox(b,b.lbl,b.col));}break;
    case 'cutscene':drawCutscene();break;
    case 'allySelect':drawAllySelect();break;
    case 'clear':drawWorld();drawHUD();drawOverlay(levelIdx===5?'第一章通关！':'关卡完成！','当前分数 '+score+'   爱慕杰：“饿了……”');if(clearT>40){drawBtnBox(CLEAR_BTN,levelIdx===5?'进入第二章 ▶':levelIdx>=LEVELS.length-1?'查看结局 ▶':'进入下一关 ▶','#4ade80','rgba(20,83,45,.88)');txt('按 Enter / J 继续',160,146,5.2,'#94a3b8');}break;
    case 'gameover':if(LEVELS[levelIdx].maze&&maze)drawMazeWorld();else drawWorld();
      if(overReason==='rdjEarly'){
        drawOverlay('挑战失败 · 仍未触发救援','RDJ 血量高于 70%（'+Math.round(ETYPES.rdj1.hp*sDiff().eHp*.7)+'）！打到 70% 以下即可触发队友登场救援！',null,'#4ade80');
      }else if(overReason==='rdjAlliesDead'){
        drawOverlay('全军覆没 · 关卡失败','四名支援队友全部阵亡，重新挑战胖 RDJ 吧！',null,'#f87171');
      }else if(LEVELS[levelIdx].rdjStart===2){
        drawOverlay('挑战失败！','提示：按 K 抓住巨型 RDJ，紧接按 J 发动超高伤害【赔】！',null,'#4ade80');
      }else if(overReason==='crush'){
        drawOverlay('被紫色通道夹住了！','离绿色圆柱体太远会导致通道剧烈收缩，请保持安全距离！',null,'#c084fc');
      }else if(overReason==='mazeHp'){
        drawOverlay('蚁人倒在紫色通道里……','注意躲避逼近的绿色圆柱体和定时喷出的白色液体！',null,'#f87171');
      }else if(overReason==='thorSnap'){
        r(0,0,W,H,'rgba(12,12,18,.78)');
        for(let i=0;i<28;i++){const ax=((i*37+frame*(.6+i%3*.2))%W),ay=((i*23-frame*(.3+i%2*.2))%H+H)%H;r(ax,ay,2,2,i%2?'#9ca3af':'#64748b');}
        txt('悲惨结局 · 雷神化灰',160,54,17,'#38bdf8');
        txt('灭霸血量高于 50% 打响响指，雷神化灰消散……',160,82,7.4,'#e2e8f0');
        txt('提示：将灭霸打到 50% 血以下或直接击败他即可触发队友围殴电死结局！',160,100,6.8,'#fde047');
      }else if(overReason==='raccoonPei'){
        drawOverlay('悲惨结局 · 小浣熊被赔死了','灭霸血量高于 50%！先叠加五层杂口弱化并穿白袜跳舞打出+60%易伤吧！',null,'#f87171');
      }else if(overReason==='hulkPei'){
        drawOverlay('绿巨人被活活赔死了……','灭霸血量高于 50% 体力充沛！将其打到 50% 以下或直接击败即可胜利！',null,'#f87171');
      }else if(overReason==='gangdanSnap'){
        r(0,0,W,H,'rgba(12,12,18,.78)');
        for(let i=0;i<28;i++){const ax=((i*37+frame*(.6+i%3*.2))%W),ay=((i*23-frame*(.3+i%2*.2))%H+H)%H;r(ax,ay,2,2,i%2?'#9ca3af':'#64748b');}
        txt('悲惨结局 · 托尼阵亡',160,54,17,'#ef4444');
        txt('灭霸血量高于 50% 打响响指，托尼死亡，小浣熊也被灭霸赔死了……',160,82,7.2,'#e2e8f0');
        txt('提示：将灭霸打到 50% 血以下或直接击败他即可反杀救出小浣熊！',160,100,7,'#fde047');
      }else if(overReason==='snap'){
        r(0,0,W,H,'rgba(12,12,18,.78)');
        for(let i=0;i<28;i++){const ax=((i*37+frame*(.6+i%3*.2))%W),ay=((i*23-frame*(.3+i%2*.2))%H+H)%H;r(ax,ay,2,2,i%2?'#9ca3af':'#64748b');}
        txt('悲惨结局 · 响指已打响',160,54,17,'#9ca3af');
        txt('灭霸血量高于 50%，成功打下了响指……宇宙一半化为飞灰',160,82,7.5,'#e2e8f0');
        txt('提示：将灭霸打到 50% 血以下或直接击败他即可改写结局！',160,100,7,'#fde047');
      }else drawOverlay('爱慕杰饿晕了……','（也许该多吃点汉堡）',null,'#ff5d5d');
      if(overT>40){drawBtnBox(OVER_BTNS.retry,'重试本关','#4ade80','rgba(20,83,45,.88)');drawBtnBox(OVER_BTNS.menu,'返回选关','#fde047','rgba(30,41,59,.92)');txt('Enter 重试 · R / Backspace 返回选关',160,150,5.2,'#94a3b8');}
      break;
    case 'win':drawWin();break;
    case 'vs':vsRender();break;
  }
  if(whiteT>0)r(0,0,W,H,`rgba(255,255,255,${Math.min(1,whiteT/28).toFixed(2)})`);
}

addEventListener('resize',resize);
addEventListener('orientationchange',()=>{setTimeout(resize,60);resize();});
addEventListener('fullscreenchange',resize);
if(window.visualViewport)visualViewport.addEventListener('resize',resize);
resize();
if(isMobile()){
  lockLandscape();
  addEventListener('click',()=>{
    if(!isMobile()||document.getElementById('lobby').classList.contains('show'))return;
    const el=document.documentElement,rq=el.requestFullscreen||el.webkitRequestFullscreen;
    if(rq&&!document.fullscreenElement&&!document.webkitFullscreenElement){
      try{const p=rq.call(el);if(p&&p.then)p.then(lockLandscape,lockLandscape);else lockLandscape();}catch(e){lockLandscape();}
    }else lockLandscape();
  },{once:true,passive:true});
}

addEventListener('keydown',e=>{if(vsKeyGate(e))return;initAudio();
  if(state==='vs'&&vs&&vs.mode==='local'){
    const a1=KEYMAP_P1[e.code],a2=KEYMAP_P2[e.code];
    if(a1){if(!keys[a1]){pressed[a1]=true;
      if(a1==='left'||a1==='right'){const d=a1==='right'?1:-1;if(tapDir===d&&tapT>0){pressed.roll=true;tapT=0;}else{tapDir=d;tapT=14;}}}
      keys[a1]=true;e.preventDefault();return;}
    if(a2){if(!keys2[a2]){pressed2[a2]=true;
      if(a2==='left'||a2==='right'){const d=a2==='right'?1:-1;if(tapDir2===d&&tapT2>0){pressed2.roll=true;tapT2=0;}else{tapDir2=d;tapT2=14;}}}
      keys2[a2]=true;e.preventDefault();return;}
    return;
  }
  const a=KEYMAP[e.code];if(a){if(!keys[a]){pressed[a]=true;
  if(a==='left'||a==='right'){const d=a==='right'?1:-1;if(tapDir===d&&tapT>0){pressed.roll=true;tapT=0;}else{tapDir=d;tapT=14;}}}
  keys[a]=true;e.preventDefault();}});
addEventListener('keyup',e=>{
  const a1=KEYMAP_P1[e.code],a2=KEYMAP_P2[e.code],a=KEYMAP[e.code];
  if(state==='vs'&&vs&&vs.mode==='local'){if(a1)keys[a1]=false;if(a2)keys2[a2]=false;return;}
  if(a)keys[a]=false;if(a2)keys2[a2]=false;});
addEventListener('blur',clearInputs);
addEventListener('pagehide',clearInputs);
addEventListener('orientationchange',clearInputs);
document.addEventListener('visibilitychange',()=>{if(document.hidden)clearInputs();});
document.addEventListener('contextmenu',e=>{if(!lobbyEl.classList.contains('show'))e.preventDefault();});
joyEl.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();initAudio();joyPid=e.pointerId;try{joyEl.setPointerCapture(e.pointerId);}catch(err){}joyEl.classList.add('active');setJoyFromEvent(e);});
joyEl.addEventListener('pointermove',e=>{if(e.pointerId!==joyPid)return;e.preventDefault();setJoyFromEvent(e);});
joyEl.addEventListener('pointerup',e=>{if(e.pointerId===joyPid)resetJoy();});
joyEl.addEventListener('pointercancel',e=>{if(e.pointerId===joyPid)resetJoy();});
document.querySelectorAll('.tb').forEach(b=>{const a=b.dataset.k;let pid=null;
  b.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();initAudio();pid=e.pointerId;try{b.setPointerCapture(e.pointerId);}catch(err){}
    b.classList.add('act');if(!keys[a])pressed[a]=true;keys[a]=true;if(a==='punch'||a==='jump')pressed.start=true;});
  const end=e=>{if(pid!==null&&e.pointerId!==pid)return;pid=null;b.classList.remove('act');keys[a]=false;};
  b.addEventListener('pointerup',end);b.addEventListener('pointercancel',end);});
cvs.addEventListener('pointermove',e=>{
  if(e.pointerType==='touch'||lobbyEl.classList.contains('show'))return;
  const[mx,my]=canvasPt(e);
  if(state==='vs'){vsPointerMove(mx,my);return;}
  if(state==='allySelect'){
    let hit=-1;if(allyRoster)allyRoster.forEach((a,i)=>{if(!a.dead&&inRect(mx,my,allyCardRect(i)))hit=i;});
    if(hit>=0&&hit!==allyCursor){allyCursor=hit;SFX.tick();}
    cvs.style.cursor=hit>=0?'pointer':'default';return;
  }
  if(state!=='title'){
    vsHoverBtn=-1;
    let hit=false;
    if(state==='intro')hit=introT>20&&inRect(mx,my,INTRO_BTN);
    else if(state==='cutscene')hit=cutT>40&&inRect(mx,my,CUT_SKIP_BTN);
    else if(state==='play'&&paused)hit=PAUSE_BTNS.some(b=>inRect(mx,my,b));
    else if(state==='clear')hit=clearT>40&&inRect(mx,my,CLEAR_BTN);
    else if(state==='gameover')hit=overT>40&&(inRect(mx,my,OVER_BTNS.retry)||inRect(mx,my,OVER_BTNS.menu));
    else if(state==='win'){const hn=!!winNextLabel();hit=(winT>80&&inRect(mx,my,hn?WIN_BTNS.next:WIN_BTNS.solo))||(hn&&winT>60&&inRect(mx,my,WIN_BTNS.menu));}
    cvs.style.cursor=hit?'pointer':'default';return;
  }
  if(titleMode==='home'){
    let bh=-1;HOME_CARDS.forEach((b,i)=>{if(inRect(mx,my,b))bh=i;});
    if(bh>=0&&bh!==homeIdx){homeIdx=bh;SFX.tick();}
    vsHoverBtn=bh;cvs.style.cursor=bh>=0?'pointer':'default';return;
  }
  if(titleMode==='vs'){
    const overBack=inRect(mx,my,VS_HUB_BACK),overDiff=VS_DIFF_PILLS.some(p=>inRectPad(mx,my,p,1.5)),mob=isMobile();
    let bh=-1;VS_HUB_CARDS.forEach((b,i)=>{if(inRect(mx,my,b)&&!(b.k==='local'&&mob)&&!(b.k==='ai'&&my>=146&&mx>=166))bh=i;});
    vsHoverBtn=overDiff?-1:bh;cvs.style.cursor=(bh>=0||overBack||overDiff)?'pointer':'default';return;
  }
  let hit=-1,tabHit=0;
  for(const ch of[1,2,3]){if(inRectPad(mx,my,chTabRect(ch),1.5))tabHit=ch;}
  const overStoryDiff=STORY_DIFF_PILLS.some(p=>inRectPad(mx,my,p,1.5));
  const vis=visibleStages();
  vis.forEach((o,row)=>{const b=stageRect(row);if(mx>=b.x&&mx<=b.x+b.w&&my>=b.y&&my<=b.y+b.h+1.2)hit=o.i;});
  const overBack=inRect(mx,my,STORY_BACK);
  cvs.style.cursor=(hit>=0||tabHit||overBack||overStoryDiff)?'pointer':'default';if(hit>=0&&hit!==menuIdx){menuIdx=hit;SFX.tick();}});
cvs.addEventListener('pointerdown',e=>{
  if(lobbyEl.classList.contains('show')||e.isPrimary===false||(e.pointerType==='mouse'&&e.button!==0))return;
  e.preventDefault();initAudio();
  const[mx,my]=canvasPt(e);
  if(state==='vs'){vsPointerDown(mx,my);return;}
  if(state==='title'){
    if(titleMode==='home'){
      for(let i=0;i<HOME_CARDS.length;i++){if(inRect(mx,my,HOME_CARDS[i])){homeIdx=i;titleMode=HOME_CARDS[i].mode;vsHoverBtn=-1;clearStageTap();SFX.tick();return;}}
      return;
    }
    if(titleMode==='vs'){
      if(inRect(mx,my,VS_HUB_BACK)){titleMode='home';vsHoverBtn=-1;SFX.tick();return;}
      for(const p of VS_DIFF_PILLS){if(inRectPad(mx,my,p,1.5)){vsAiDiff=p.d;SFX.tick();return;}}
      for(const b of VS_HUB_CARDS){if(inRect(mx,my,b)){
        if(b.k==='ai'&&my>=146&&mx>=166)return;
        if(b.k==='local'){if(isMobile()){SFX.tick();return;}SFX.tick();vsStartMatch('local','host');return;}
        SFX.tick();if(b.k==='create')vsHostCreate();else if(b.k==='join'){lobbyOpen('join');lbStatus('输入好友的 MJ- 房间号，点击「连接房间」');}else vsStartMatch('ai','host');return;}}
      return;
    }
    if(inRect(mx,my,STORY_BACK)){clearStageTap();titleMode='home';SFX.tick();return;}
    for(const p of STORY_DIFF_PILLS){if(inRectPad(mx,my,p,1.5)){storyDiff=p.d;SFX.tick();return;}}
    for(const ch of[1,2,3]){if(inRectPad(mx,my,chTabRect(ch),1.5)){
      clearStageTap();
      const first=LEVELS.findIndex(L=>L.ch===ch);if(first>=0&&LEVELS[menuIdx].ch!==ch){menuIdx=first;SFX.tick();}return;}}
    const vis=visibleStages();
    for(let row=0;row<vis.length;row++){const b=stageRect(row);if(mx>=b.x&&mx<=b.x+b.w&&my>=b.y&&my<=b.y+b.h+1.2){
      const idx=vis[row].i,now=performance.now();
      if(lastStageTapIdx===idx&&now-lastStageTapT<=STAGE_DBL_MS){clearStageTap();menuIdx=idx;startGame(idx);}
      else{menuIdx=idx;lastStageTapIdx=idx;lastStageTapT=now;SFX.tick();}
      return;}}
    clearStageTap();
    return;
  }
  if(state==='allySelect'){if(allySelectT>16&&allyRoster){for(let i=0;i<4;i++){if(!allyRoster[i].dead&&inRect(mx,my,allyCardRect(i))){chooseAlly(i);return;}}}return;}
  if(state==='intro'){if(introT>20&&inRect(mx,my,INTRO_BTN)){pressed.start=true;SFX.tick();}return;}
  if(state==='cutscene'){if(cutT>40&&inRect(mx,my,CUT_SKIP_BTN)){pressed.start=true;SFX.tick();}return;}
  if(state==='play'&&paused){
    if(inRect(mx,my,PAUSE_BTNS[0])){paused=false;SFX.tick();}
    else if(inRect(mx,my,PAUSE_BTNS[1])){pressed.menu=true;SFX.tick();}
    return;
  }
  if(state==='clear'){if(clearT>40&&inRect(mx,my,CLEAR_BTN)){pressed.start=true;SFX.tick();}return;}
  if(state==='gameover'){
    if(overT>40&&inRect(mx,my,OVER_BTNS.retry)){pressed.start=true;SFX.tick();}
    else if(overT>40&&inRect(mx,my,OVER_BTNS.menu)){pressed.menu=true;SFX.tick();}
    return;
  }
  if(state==='win'){
    const hn=!!winNextLabel();
    if(winT>80&&inRect(mx,my,hn?WIN_BTNS.next:WIN_BTNS.solo)){pressed.start=true;SFX.tick();}
    else if(hn&&winT>60&&inRect(mx,my,WIN_BTNS.menu)){pressed.menu=true;SFX.tick();}
  }});

// ================== 主循环 ==================
let last=0,acc=0;const STEP=1000/60;
function loop(ts){requestAnimationFrame(loop);if(!last)last=ts;acc+=Math.min(100,ts-last);last=ts;while(acc>=STEP){update();acc-=STEP;}render();}
requestAnimationFrame(loop);
