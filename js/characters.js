'use strict';
function newPlayer(energy,hero){const h=hero||'amj',base=h==='hulk'?190:h==='thor'?170:BASE_HP,mhp=Math.max(40,Math.round(base*sDiff().pHp));return{hero:h,x:40,y:GY,vx:0,vy:0,face:1,hp:mhp,maxHp:mhp,energy:clamp(energy||0,0,MAX_ENERGY),onGround:true,attackT:0,moveType:'punch',combo:0,comboT:0,hitList:[],shootT:0,shootAng:0,webCD:0,pound:false,poundHold:0,special:0,specialT:0,slashT:0,hurtT:0,inv:0,squash:0,dead:false,deadT:0,grabbed:false,grabTarget:null,grabTimer:0,grabHits:0,grabLungeT:0,peiAnimT:0,peiCD:0,guard:false,guardT:0,blockT:0,rollT:0,rollCD:0,jumpAge:0,jumpTapT:0,flying:false,flyAge:0,sockWearT:0,poisonT:0,poisonTick:0,burnT:0,burnTick:0,scale:1,hasPei:false,giantMode:false};}
// ================== 玩家 ==================
function hurtPlayer(dmg,fromX,proj){const p=player;if(p.dead||p.inv>0||p.special>0||clearDelay>0||p.grabbed)return false;
  const psc=p.scale||1,ed=Math.max(1,Math.round(dmg*sDiff().eDmg));
  if(p.guard&&(fromX-p.x)*p.face>-6*psc){// 正面攻击被蛛网护盾挡下；刚举盾12帧内触发完美弹反
    if(p.guardT<=12){
      p.energy=Math.min(MAX_ENERGY,p.energy+20);p.blockT=16;hitstop=7;shake=Math.max(shake,5);SFX.parry();
      ring(p.x+p.face*14*psc,p.y-22*psc,44*psc,'#fde047');sparks(p.x+p.face*18*psc,p.y-22*psc,12,'#fde047');
      popText('完美弹反!',p.x+p.face*10,p.y-52*psc,'#fde047',10);
      if(proj){proj.owner='p';proj.reflected=true;proj.vx=-proj.vx*1.45;proj.vy=-proj.vy*1.15;if(proj.rain){proj.vx=p.face*3.6;proj.vy=-3.8;proj.g=.1;proj.rain=false;}if(proj.type==='greenHoming')proj.homing=false;proj.dmg=Math.max(18,Math.round(proj.dmg*1.5));proj.life=130;return 'parry';}
      for(const e of enemies){if(e.dead)continue;if(Math.abs(e.x-p.x)<58*psc){e.flash=10;if(!e.def.boss){e.state='hurt';e.t=50;e.vx=(e.x>=p.x?1:-1)*3.6;e.vy=-2;}else e.vx+=(e.x>=p.x?1:-1)*2.4;}}
      return 'parry';}
    p.energy-=Math.max(1,Math.round(ed*.7));p.blockT=10;p.vx=-p.face*1.5;shake=Math.max(shake,2);SFX.block();
    sparks(p.x+p.face*18*psc,p.y-22*psc,8,'#e0f2fe');popText('挡!',p.x+p.face*14,p.y-46*psc,'#bae6fd',9);
    if(p.energy<=0){p.energy=0;p.guard=false;p.hurtT=40;p.vx=-p.face*2.5;SFX.shieldBreak();popText('护盾破了!',p.x,p.y-54*psc,'#ff9d9d',9);}
    return 'block';}
  comboHits=0;comboDecay=0;
  if(p.grabTarget){p.grabTarget.hulkGrabbed=false;p.grabTarget=null;p.grabTimer=0;}
  p.grabLungeT=0;p.flying=false;
  p.hp-=ed;p.inv=55;p.hurtT=18;p.attackT=0;p.rollT=0;p.pound=false;p.guard=false;p.vx=(p.x>=fromX?1:-1)*2.6;p.vy=-2.5;p.onGround=false;
  shake=Math.max(shake,4);SFX.hurt();popText('-'+ed,p.x,p.y-44*psc,'#ff5d5d',9);sparks(p.x,p.y-20*psc,6,'#ff5d5d');
  if(p.hp<=0){p.hp=0;p.dead=true;const isSpec=bossRefs.some(b=>b&&!b.dead&&(b.def.thanos||b.def.rdjPhase===1));p.deadT=isSpec?55:110;p.vy=-3.5;SFX.die();popText(isSpec?'撑不住了……':'饿……饿晕了……',p.x,p.y-50*psc,'#fff',9);}
  return 'hit';}

function getWebAim(p){
  // 1. 手机摇杆连续360°瞄准
  if(Math.hypot(joyX,joyY)>.28){
    let a=Math.atan2(joyY,joyX);
    if(Math.abs(joyX)>.18)p.face=joyX>0?1:-1;
    if(p.onGround&&a>.42&&a<Math.PI-.42)a=p.face>0?.34:Math.PI-.34;
    return a;
  }
  // 2. 键盘8方向瞄准
  const ix=(keys.right?1:0)-(keys.left?1:0),iy=(keys.down?1:0)-(keys.up?1:0);
  if(ix)p.face=ix;
  if(iy<0){const deg=ix?38:62;return p.face>0?-deg*Math.PI/180:Math.PI+deg*Math.PI/180;}
  if(iy>0){const deg=p.onGround?18:(ix?38:72);return p.face>0?deg*Math.PI/180:Math.PI-deg*Math.PI/180;}
  // 3. 斜向跳跃时自动按抛物线方向斜射（上升斜上，下落斜下）
  if(!p.onGround&&Math.abs(p.vx)>.45){
    const deg=p.vy<-1.2?-28:32;
    return p.face>0?deg*Math.PI/180:Math.PI-deg*Math.PI/180;
  }
  return p.face>0?0:Math.PI;
}

function startRoll(p){
  if(p.hero==='dazhuan'){
    // 奇异大专：传送到敌人后方来一下魔法手刃！
    sparks(p.x,p.y-22,10,'#f59e0b');ring(p.x,p.y-22,36,'#fde047');
    const tg=enemies.filter(e=>!e.dead&&(e.entered||e.def.boss)).sort((a,b)=>Math.abs(a.x-p.x)-Math.abs(b.x-p.x))[0];
    if(tg){
      let bx=clamp(tg.x-tg.face*36,camX+18,camX+W-18);
      if(Math.abs(bx-tg.x)<14)bx=clamp(tg.x+tg.face*36,camX+18,camX+W-18);
      p.x=bx;p.y=Math.min(GY,tg.y);p.face=tg.x>=p.x?1:-1;
    }else{p.x=clamp(p.x+p.face*74,camX+16,camX+W-16);}
    p.vx=0;p.vy=0;p.rollCD=48;p.inv=Math.max(p.inv,24);p.moveType='blinkSlash';p.attackT=14;p.slashT=14;p.hitList=[];
    sparks(p.x,p.y-22,12,'#fde047');ring(p.x,p.y-22,42,'#f59e0b');SFX.portal();SFX.whip();
    popText('传送·魔法手刃!',p.x,p.y-50,'#facc15',9);
    return;
  }
  p.rollT=20;p.rollCD=42;p.attackT=0;p.hitList=[];p.inv=Math.max(p.inv,15);p.vx=p.face*(p.hero==='thor'?4.9:p.hero==='hulk'?4.6:p.hero==='gangdan'?4.8:p.hero==='raccoon'?4.7:4.2);
  if(p.hero==='thor')SFX.zap();else if(p.hero==='gangdan')SFX.jet();else SFX.roll();dust(p.x,GY,6);popText(p.hero==='thor'?'雷光突进!':p.hero==='hulk'?'蛮牛冲撞!':p.hero==='gangdan'?'喷射冲刺!':p.hero==='raccoon'?'浣熊翻滚!':'肉弹滚!',p.x,p.y-46,p.hero==='thor'?'#38bdf8':p.hero==='hulk'?'#4ade80':p.hero==='gangdan'?'#38bdf8':p.hero==='raccoon'?'#fb923c':'#fb923c',8);
}

function updatePlayer(){
  const p=player,L=LEVELS[levelIdx],dz=p.hero==='dazhuan',hk=p.hero==='hulk',gd=p.hero==='gangdan',rc=p.hero==='raccoon',tr=p.hero==='thor',psc=p.scale||1,canPei=hk||p.hasPei;
  if(p.squash>0)p.squash--;if(tapT>0)tapT--;if(comboPop>0)comboPop--;
  if(comboDecay>0&&--comboDecay===0)comboHits=0;
  if(p.dead){p.deadT--;p.flying=false;p.vy+=.3;p.x+=p.vx;p.vx*=.95;p.y+=p.vy;if(p.y>=GY){p.y=GY;p.vy=0;}if(p.deadT<=0){
    const r1=bossRefs.find(b=>b&&b.def.rdjPhase===1&&!b.dead);
    if(r1){
      if(!allyUsed){
        if(r1.hp<=r1.maxhp*.7)startRdjAllyIntroCutscene(r1);
        else{overReason='rdjEarly';state='gameover';overT=0;}
      }else if(allyRoster){
        const cur=allyRoster.find(a=>a.hero===p.hero);if(cur){cur.hp=0;cur.dead=true;}
        savedRdjRef=r1;openAllySelect();
      }
      return;
    }
    const th=bossRefs.find(b=>b&&b.def.thanos&&!b.dead);
    if(th){
      if(th.hp<th.maxhp*.5){if(tr)startThorLowWinCutscene(th);else if(rc)startRaccoonLowWinCutscene(th);else if(hk)startHulkLowWinCutscene(th);else if(gd)startGangdanLowWinCutscene(th);else if(dz)startDazhuanLowWinCutscene(th);else startThanosLowWinCutscene(th);}
      else{if(tr)startThorHighLoseCutscene(th);else if(rc)startRaccoonHighLoseCutscene(th);else if(hk)startHulkHighLoseCutscene(th);else if(gd)startGangdanHighLoseCutscene(th);else startThanosSnapLoseCutscene(th);}
    }else{overReason='normal';state='gameover';overT=0;}
  }return;}
  if(allyUsed&&allyRoster){const cur=allyRoster.find(a=>a.hero===p.hero&&!a.dead);if(cur){cur.hp=p.hp;cur.energy=p.energy;}}
  // 绿火灼烧：踩到 RDJ 留下的绿色火焰滩持续扣血
  if(p.onGround&&p.rollT<=0&&p.special<=0&&clearDelay<=0&&puddles.some(u=>u.greenFire&&Math.abs(u.x-p.x)<u.w+6*psc)){
    if(p.burnT<=0){popText('绿火灼烧!',p.x,p.y-52*psc,'#4ade80',10);SFX.splat();}
    p.burnT=90;
  }
  if(p.burnT>0){
    p.burnT--;
    if(frame%8===0)parts.push({x:p.x+(Math.random()-.5)*20*psc,y:p.y-6-Math.random()*24*psc,vx:(Math.random()-.5)*.5,vy:-1.1,g:0,life:14,c:frame%16?'#22c55e':'#bef264',s:2});
    if(++p.burnTick>=30){p.burnTick=0;const bd=Math.max(1,Math.round((p.giantMode?18:6)*sDiff().eDmg));p.hp-=bd;popText('灼烧 -'+bd,p.x,p.y-44*psc,'#4ade80',8);
      if(p.hp<=0){p.hp=0;p.dead=true;p.deadT=55;p.vy=-3.5;p.burnT=0;SFX.die();popText('被绿火烧倒了……',p.x,p.y-50*psc,'#4ade80',9);return;}}
  }else p.burnTick=0;
  // 石巴麻饮料中毒：踩到地上饮料滩触发，持续扣血
  if(p.onGround&&p.rollT<=0&&p.special<=0&&clearDelay<=0&&puddles.some(u=>u.poison&&Math.abs(u.x-p.x)<u.w+6)){
    if(p.poisonT<=0){popText('中毒!',p.x,p.y-52,'#4ade80',10);SFX.splat();}
    p.poisonT=210;
  }
  if(p.poisonT>0){
    p.poisonT--;
    if(frame%10===0)parts.push({x:p.x+(Math.random()-.5)*22,y:p.y-10-Math.random()*28,vx:(Math.random()-.5)*.4,vy:-.7,g:0,life:16,c:'#4ade80',s:2});
    if(++p.poisonTick>=45){p.poisonTick=0;const pd=Math.max(1,Math.round(4*sDiff().eDmg));p.hp-=pd;popText('中毒 -'+pd,p.x,p.y-44,'#4ade80',8);
      if(p.hp<=0){p.hp=0;p.dead=true;p.deadT=110;p.vy=-3.5;p.poisonT=0;SFX.die();popText('石巴麻毒倒了……',p.x,p.y-50,'#4ade80',9);return;}}
  }else p.poisonTick=0;
  if(p.inv>0)p.inv--;if(p.webCD>0)p.webCD--;if(p.comboT>0)p.comboT--;if(p.shootT>0)p.shootT--;if(p.slashT>0)p.slashT--;
  if(p.hurtT>0)p.hurtT--;if(p.blockT>0)p.blockT--;if(p.rollCD>0)p.rollCD--;if(p.peiAnimT>0)p.peiAnimT--;if(p.peiCD>0)p.peiCD--;
  if(p.jumpTapT>0)p.jumpTapT--;if(p.sockWearT>0)p.sockWearT--;
  if(p.onGround){p.jumpAge=0;if(!p.flying)p.flyAge=0;}else p.jumpAge++;
  if(p.grabbed){p.guard=false;p.guardT=0;p.attackT=0;p.rollT=0;p.pound=false;p.flying=false;p.vx=0;p.vy=0;if(p.grabTarget){p.grabTarget.hulkGrabbed=false;p.grabTarget=null;p.grabTimer=0;}return;}
  // 绿巨人 / 巨型爱慕杰 K 抓取状态：敌人被抓在前方背对自己，连按 J 进行“赔”攻击！
  if(canPei&&p.grabTarget){
    const tg=p.grabTarget,holdOff=24*psc+Math.max(0,(tg.def.w-32)*.35);
    if(tg.dead||--p.grabTimer<=0||pressed.web){
      tg.hulkGrabbed=false;if(!tg.dead){tg.vx=p.face*3.4;tg.vy=-2.2;if(tg.def.boss){tg.state='recover';tg.t=28;}}
      p.grabTarget=null;p.grabTimer=0;p.webCD=44;return;
    }
    p.vx=0;p.vy=0;p.y=GY;p.onGround=true;
    tg.x=clamp(p.x+p.face*holdOff,camX+24,camX+W-24);tg.y=GY;tg.face=p.face;tg.vx=0;tg.vy=0;
    if(pressed.punch&&p.peiCD<=0){
      p.peiCD=7;p.peiAnimT=7;p.grabHits++;
      const fin=p.grabHits>=7,bd=p.hasPei?(fin?105:58):(fin?18:11);
      shake=Math.max(shake,fin?11:6);
      hitEnemy(tg,bd,p.face*(fin?4.5:.3),fin?-3:0,{big:true,energy:5,word:fin?(p.hasPei?'巨型狂赔!!':'狠狠赔飞!!'):p.grabHits%2?'赔!':'赔!!'});
      if(fin&&!tg.dead){
        tg.hulkGrabbed=false;tg.vx=p.face*4.4;tg.vy=-3.2;if(tg.def.boss){tg.state='recover';tg.t=38;}
        p.grabTarget=null;p.grabTimer=0;p.webCD=42;
      }
    }
    return;
  }
  // 绿巨人 / 巨型爱慕杰 K 抓取突进
  if(canPei&&p.grabLungeT>0){
    p.grabLungeT--;p.vx=p.face*4.4;if(frame%3===0)dust(p.x,GY,1);
    const gw=44*psc,gh=48*psc,gbox={x:p.face>0?p.x:p.x-gw,y:p.y-gh,w:gw,h:gh};
    for(const e of enemies){
      if(e.dead||!e.entered&&!e.def.boss)continue;
      if(overlap(gbox,ebox(e))){
        const holdOff=24*psc+Math.max(0,(e.def.w-32)*.35);
        p.grabLungeT=0;p.vx=0;p.grabTarget=e;p.grabTimer=p.hasPei?150:120;p.grabHits=0;p.peiCD=0;
        e.hulkGrabbed=true;if(e.grabbing){e.grabbing=false;p.grabbed=false;}
        if(e.def.boss){e.state='idle';e.t=30;e.shieldT=0;}
        e.x=clamp(p.x+p.face*holdOff,camX+24,camX+W-24);e.y=GY;e.face=p.face;
        SFX.hit(false);shake=5;popText('抓住了! 狂按 J 赔他!',p.x+p.face*14,p.y-56*psc,'#fde047',10);break;
      }
    }
    p.x=clamp(p.x+p.vx,Math.max(12,camX+12*psc),Math.min(L.len-12,camX+W-12*psc));return;
  }
  // 奇异大专大招施法浮空态（时间宝石加速消化系统）
  if(p.special===3){
    p.specialT--;p.vx*=.8;p.vy*=.85;p.y=clamp(p.y+p.vy,GY-34,GY);
    if(frame%3===0){const a=frame*.45;parts.push({x:p.x+Math.cos(a)*20,y:p.y-24+Math.sin(a)*16,vx:0,vy:-.4,g:0,life:14,c:'#4ade80',s:2});}
    if(p.specialT<=0){p.special=0;p.inv=Math.max(p.inv,25);}
    return;
  }
  // 钢蛋侠大招浮空态：方舟反应堆主炮 + 微型导弹齐射！
  if(p.special===4){
    p.specialT--;p.vx*=.8;p.vy*=.85;p.y=clamp(p.y+p.vy,GY-32,GY);
    if(p.specialT===26){
      shake=12;SFX.beam();ring(p.x+p.face*14,p.y-24,64,'#38bdf8');
      for(const e of enemies){if(e.dead)continue;if((e.x-p.x)*p.face>-24)hitEnemy(e,34,p.face*4.2,-2.6,{big:true,stun:38,energy:0,word:'方舟主炮!!'});}
      for(let i=0;i<4;i++)projs.push({type:'repulsor',x:p.x+p.face*16,y:p.y-30+i*6,vx:p.face*(5.4+i*.35),vy:(i-1.5)*.45,owner:'p',dmg:10,life:80});
    }
    if(p.specialT<=26&&p.specialT>8&&frame%2===0){parts.push({x:p.x+p.face*(24+Math.random()*220),y:p.y-24+(Math.random()-.5)*14,vx:p.face*3,vy:0,g:0,life:8,c:frame%4?'#38bdf8':'#fff',s:2});}
    if(p.specialT<=0){p.special=0;p.inv=Math.max(p.inv,28);}
    return;
  }
  // 小浣熊大招：穿上白色袜子跳舞且一直喊“杂口”，全图敌人受伤害增加60%！
  if(p.special===5){
    p.specialT--;p.vx=Math.sin(frame*.45)*1.2;p.vy=0;p.y=GY;p.onGround=true;
    p.x=clamp(p.x+p.vx,Math.max(14,camX+14),Math.min(L.len-14,camX+W-14));
    if(p.specialT%16===0){
      const calls=['杂口!','杂口~','杂口杂口!'];
      popText(calls[(p.specialT/16|0)%calls.length],p.x+(Math.random()-.5)*24,p.y-38-Math.random()*12,'#f472b6',10);
      ring(p.x,p.y-14,96,'#f472b6');SFX.zako();
      for(const e of enemies){if(!e.dead){e.sockVulnT=Math.max(e.sockVulnT||0,600);e.relaxT=Math.max(e.relaxT||0,24);}}
    }
    if(frame%5===0)parts.push({x:p.x+(Math.random()-.5)*22,y:p.y-18-Math.random()*16,vx:(Math.random()-.5)*1.2,vy:-.9,g:0,life:20,c:frame%10?'#f472b6':'#fff',s:2});
    if(p.specialT<=0){p.special=0;p.inv=Math.max(p.inv,28);}
    return;
  }
  // 雷神大招：高压持续电击（浮空无敌，11段连续高压雷电打击全图敌人）
  if(p.special===6){
    p.specialT--;p.vx*=.8;p.vy*=.85;p.y=clamp(p.y+p.vy,GY-34,GY);
    if(p.specialT%10===0){
      const fin=p.specialT===0;
      shake=Math.max(shake,fin?11:5);SFX.zap();if(fin)SFX.boom();
      const calls=['滋啦!','高压电击!','电死你!'];
      let hitAny=false;
      for(const e of enemies){
        if(e.dead)continue;
        hitAny=true;
        if(e.grabbing){e.grabbing=false;p.grabbed=false;}
        e.relaxT=Math.max(e.relaxT||0,22);
        const dir=e.x>=p.x?1:-1;
        ring(e.x,e.y-e.def.h*.5,fin?64:34,fin?'#fde047':'#38bdf8');
        sparks(e.x,e.y-e.def.h*.55,fin?14:7,fin?'#fde047':'#7dd3fc');
        hitEnemy(e,8,fin?dir*4.2:dir*.4,fin?-2.8:0,{big:fin,stun:fin?36:14,energy:0,word:fin?'高压过载!!':((p.specialT/10)%2===0?calls[(p.specialT/20|0)%calls.length]:'')});
      }
      if(hitAny&&fin)ring(p.x,p.y-28,220,'#38bdf8');
    }
    if(frame%2===0){const a=Math.random()*Math.PI*2;parts.push({x:p.x+Math.cos(a)*20,y:p.y-26+Math.sin(a)*18,vx:0,vy:-.8,g:0,life:10,c:frame%4?'#38bdf8':'#e0f2fe',s:2});}
    if(p.specialT<=0){p.special=0;p.inv=Math.max(p.inv,28);}
    return;
  }
  // 翻滚闪避冲刺状态
  if(p.rollT>0){
    p.rollT--;p.vx=p.face*(tr?4.9:gd?4.8:4.1);if(frame%3===0){if(gd||tr)parts.push({x:p.x-p.face*10,y:p.y-16,vx:-p.face*2,vy:(Math.random()-.5)*1,g:0,life:10,c:tr&&frame%6?'#fde047':'#38bdf8',s:2});else dust(p.x,GY,1);}
    const rbox={x:p.x-15*psc,y:p.y-30*psc,w:30*psc,h:30*psc};
    for(const e of enemies){if(e.dead||p.hitList.includes(e))continue;if(overlap(rbox,ebox(e))){p.hitList.push(e);
      hitEnemy(e,hk?18:tr?16:gd?15:p.giantMode?24:12,p.face*(hk?4.6:tr?4.2:3.8),-2.8,{big:true,stun:30,word:hk?'蛮牛撞飞!':tr?'雷光撞!':gd?'推进撞!':'撞飞!'});}}
    for(const c of piles){if(c.eaten||p.hitList.includes(c))continue;const hw=c.giant?26:16,hh=c.giant?32:22;if(overlap(rbox,{x:c.x-hw,y:GY-hh,w:hw*2,h:hh})){p.hitList.push(c);biteChoco(c,1);}}
    p.vy+=.3;p.x+=p.vx;p.y+=p.vy;if(p.y>=GY){p.y=GY;p.vy=0;p.onGround=true;}
    const maxX=(L.plazaCut&&!plazaDone)?270:L.len-12;
    p.x=clamp(p.x,Math.max(12,camX+12),Math.min(maxX,camX+W-12));return;
  }
  // 护盾：按住防御键，仅限地面，持续消耗能量；刚举盾12帧内为完美弹反窗口
  const wantGuard=keys.guard&&p.onGround&&!p.flying&&p.attackT<=0&&p.hurtT<=0&&!p.pound&&p.special<=0&&clearDelay<=0;
  if(wantGuard&&!p.guard&&p.energy>=5){p.guard=true;p.guardT=0;SFX.shield();}
  if(p.guard&&(!wantGuard||p.energy<=0)){p.guard=false;p.guardT=0;}
  if(p.guard){p.guardT++;p.energy=Math.max(0,p.energy-.04);if(keys.left||joyX<-.25)p.face=-1;else if(keys.right||joyX>.25)p.face=1;}
  const canAct=p.hurtT<=0&&!p.pound&&p.special<=0&&clearDelay<=0&&!p.guard;
  // 钢蛋侠飞行状态：双击跳跃升空，持续消耗能量，自由全向飞行，按 K 自动锁敌！
  if(gd&&p.flying){
    p.flyAge++;p.energy=Math.max(0,p.energy-.35);
    if(frame%2===0)parts.push({x:p.x+(Math.random()-.5)*8,y:p.y+2,vx:-p.vx*.2+(Math.random()-.5)*.4,vy:1.6+Math.random()*.8,g:0,life:10,c:frame%4?'#38bdf8':'#fff',s:2});
    if(p.energy<=0){p.flying=false;popText('能量耗尽!',p.x,p.y-46,'#f87171',8);}
    else if(canAct&&pressed.jump&&p.flyAge>=10){p.flying=false;p.vy=0;}
  }
  let move=0,moveY=0;
  if(canAct){
    if(keys.left)move-=1;if(keys.right)move+=1;
    if(!move&&Math.abs(joyX)>.2)move=clamp(joyX*1.3,-1,1);
    if(keys.up)moveY-=1;if(keys.down)moveY+=1;
    if(!moveY&&Math.abs(joyY)>.2)moveY=clamp(joyY*1.3,-1,1);
  }
  if(Math.abs(move)>.1&&p.attackT<=0)p.face=move>0?1:-1;
  if(p.attackT>0&&p.onGround)move*=.25;
  if(p.hurtT>0)p.vx*=.92;
  else if(gd&&p.flying){
    p.vx+=(move*2.45-p.vx)*.25;
    p.vy+=(moveY*2.15-p.vy)*.25;
  }
  else if(!p.pound){const slow=p.onGround&&puddles.some(u=>Math.abs(u.x-p.x)<u.w+5)?.48:1;p.vx+=(move*(rc?2.05:(dz||gd)?1.85:tr?1.75:1.65)*slow-p.vx)*.25;}
  // 升龙（地面或起跳瞬间：上+拳）
  const holdUp=keys.up||joyY<-.48,holdDown=keys.down||joyY>.48;
  if(canAct&&!p.flying&&pressed.punch&&p.attackT<=0&&holdUp&&(p.onGround||(p.jumpAge<=6&&p.vy<0))){
    p.moveType='upper';p.attackT=dz?18:20;p.combo=0;p.hitList=[];p.vy=-4.6;p.vx=p.face*1.5;p.onGround=false;
    if(tr)SFX.zap();else if(gd)SFX.jet();else if(rc)SFX.bite();else SFX.upper();dust(p.x,GY,5);popText(tr?'雷电升龙锤!':dz?'秘法升龙!':gd?'喷射升龙!':rc?'飞扑撕咬!':'升龙!',p.x,p.y-48,tr?'#38bdf8':dz?'#f59e0b':gd?'#38bdf8':rc?'#fb923c':'#fde047',9);
    if(dz){projs.push({type:'magicBolt',x:p.x+p.face*14,y:p.y-36,vx:p.face*4.6,vy:-3.2,owner:'p',dmg:9,life:54});}
  }
  // 翻滚 / 奇异大专传送背刺魔法手刃（下+拳 / 双击方向 / 手机地面下砸键）
  else if(canAct&&p.onGround&&!p.flying&&p.rollCD<=0&&(pressed.roll||(pressed.punch&&holdDown&&p.attackT<=0)||(pressed.down&&touchEl.classList.contains('show')))){
    startRoll(p);
  }
  else{
    if(canAct&&(pressed.jump||pressed.up)&&p.onGround){
      p.vy=rc?-5.7:-5.5;p.onGround=false;p.jumpTapT=24;if(gd)SFX.jet();else SFX.jump();dust(p.x,GY,4);
    }else if(canAct&&gd&&!p.onGround&&!p.flying&&p.jumpAge>=2&&p.energy>=6&&(pressed.jump||(pressed.up&&p.jumpTapT>0))){
      // 钢蛋侠双击跳跃起飞！
      p.flying=true;p.flyAge=0;p.vy=-1.8;p.pound=false;SFX.jet();sparks(p.x,p.y,8,'#38bdf8');ring(p.x,p.y,30,'#38bdf8');
      popText('战甲飞行! (K自动锁敌)',p.x,p.y-46,'#38bdf8',8);
    }
    if(canAct&&!p.flying&&pressed.down&&!p.onGround){p.pound=true;p.poundHold=8;p.vy=0;p.vx=0;p.attackT=0;popText(tr?'雷神砸地!':dz?'秘法坠星!':hk?'浩克砸地!':gd?'战甲砸地!':rc?'扑地砸!':'屁股砸!',p.x,p.y-48,tr?'#38bdf8':dz?'#f59e0b':hk?'#4ade80':gd?'#38bdf8':rc?'#fb923c':'#ffd60a',8);}
    if(canAct&&pressed.punch&&p.attackT<=0){
      if(dz){
        if(!p.onGround){
          // 空中秘法双弹
          p.moveType='airMagic';p.attackT=11;p.hitList=[];p.vy=Math.min(p.vy,-1.3);
          for(const deg of[8,28]){const a=p.face>0?deg*Math.PI/180:Math.PI-deg*Math.PI/180;
            projs.push({type:'magicBolt',x:p.x+p.face*14,y:p.y-22,vx:Math.cos(a)*5.8,vy:Math.sin(a)*5.8,owner:'p',dmg:8,life:58});}
          SFX.zap();
        }else{
          // 地面快攻速魔法球（3连发第3发双星强化）
          p.moveType='magicCast';p.combo=(p.comboT>0&&p.combo<3)?p.combo+1:1;p.attackT=8;p.comboT=22;p.hitList=[];
          const sx=p.x+p.face*15,sy=p.y-24;
          if(p.combo===3){
            projs.push({type:'magicBolt',x:sx,y:sy-4,vx:p.face*6.4,vy:-.45,owner:'p',dmg:8,life:62});
            projs.push({type:'magicBolt',x:sx,y:sy+4,vx:p.face*6.4,vy:.45,owner:'p',dmg:8,life:62});
          }else projs.push({type:'magicBolt',x:sx,y:sy,vx:p.face*6.3,vy:0,owner:'p',dmg:8,life:62});
          sparks(sx,sy,4,'#facc15');SFX.zap();
        }
      }else{
        if(!p.onGround){p.moveType='airkick';p.attackT=15;p.hitList=[];if(!p.flying){p.vy=Math.min(p.vy,-1.5);p.vx+=p.face*1.4;}if(rc)SFX.bite();else SFX.swing();}
        else{p.moveType='punch';p.combo=(p.comboT>0&&p.combo<3)?p.combo+1:1;p.attackT=rc?(p.combo===3?18:10):(p.combo===3?22:12);p.comboT=p.attackT+16;p.hitList=[];if(rc)SFX.bite();else SFX.swing();
          if(gd&&p.combo===3){projs.push({type:'repulsor',x:p.x+p.face*18,y:p.y-24,vx:p.face*5.8,vy:0,owner:'p',dmg:12,life:48});SFX.zap();}
          if(tr&&p.combo===3)SFX.zap();}
      }
    }
  }
  if(canAct&&pressed.web&&p.webCD<=0&&p.attackT<=0){
    const ang=getWebAim(p);
    if(rc){
      // 小浣熊 K：喊“杂口”勾引敌人放松警惕，叠加弱化效果（最多5层）！
      const tg=findNearestEnemy(p);
      let a=ang;
      if(tg&&Math.hypot(joyX,joyY)<=.28&&!(keys.up||keys.down)){
        p.face=tg.x>=p.x?1:-1;
        a=Math.atan2((tg.y-tg.def.h*.55)-(p.y-18),tg.x-p.x);
      }
      p.webCD=28;p.shootT=14;p.shootAng=a;
      projs.push({type:'zako',x:p.x+p.face*12,y:p.y-18,vx:Math.cos(a)*5.2,vy:Math.sin(a)*5.2,owner:'p',dmg:3,life:75});
      sparks(p.x+p.face*12,p.y-18,6,'#f472b6');SFX.zako();
      popText('杂口~',p.x+p.face*6,p.y-36,'#f472b6',10);
    }else if(tr){
      // 雷神 K：发射高压雷霆闪电（全方向瞄准，默认轻瞄最近敌人）
      const tg=findNearestEnemy(p);let a=ang;
      if(tg&&Math.hypot(joyX,joyY)<=.28&&!(keys.up||keys.down)){p.face=tg.x>=p.x?1:-1;a=Math.atan2((tg.y-tg.def.h*.55)-(p.y-24),tg.x-p.x);}
      const spd=6.8;p.webCD=26;p.shootT=14;p.shootAng=a;
      projs.push({type:'lightning',x:p.x+Math.cos(a)*16,y:p.y-24+Math.sin(a)*10,vx:Math.cos(a)*spd,vy:Math.sin(a)*spd,owner:'p',dmg:14,life:88});
      sparks(p.x+Math.cos(a)*16,p.y-24+Math.sin(a)*10,7,'#38bdf8');SFX.zap();
    }else if(hk||p.hasPei){
      // 绿巨人 / 巨型爱慕杰 K：前冲抓住敌人背对自己，紧接着按 J 发动「赔」!
      p.grabLungeT=p.hasPei?14:12;p.webCD=p.hasPei?28:32;p.attackT=0;SFX.dash();popText(p.hasPei?'抓住赔他!':'抓过来赔!',p.x,p.y-52*psc,'#fde047',9);
    }else if(gd){
      // 钢蛋侠 K：飞行时自动锁敌最近敌人发射追踪掌心炮，地面8方向/360°发射！
      let a=ang,lockTg=null;
      if(p.flying){
        lockTg=findNearestEnemy(p);
        if(lockTg){
          p.face=lockTg.x>=p.x?1:-1;
          a=Math.atan2((lockTg.y-lockTg.def.h*.55)-(p.y-24),lockTg.x-p.x);
        }
      }
      const spd=lockTg?6.4:6.0,vx=Math.cos(a)*spd,vy=Math.sin(a)*spd;
      p.webCD=22;p.shootT=14;p.shootAng=a;
      projs.push({type:'repulsor',x:p.x+Math.cos(a)*16,y:p.y-24+Math.sin(a)*10,vx,vy,owner:'p',dmg:14,life:92,homing:!!lockTg,target:lockTg,spd});
      sparks(p.x+Math.cos(a)*16,p.y-24+Math.sin(a)*10,6,'#38bdf8');SFX.zap();
    }else if(dz){
      // 奇异大专 K：慢速高伤大魔法球（支持全方向瞄准）
      const spd=2.55,vx=Math.cos(ang)*spd,vy=Math.sin(ang)*spd;
      p.webCD=46;p.shootT=18;p.shootAng=ang;p.vx-=Math.cos(ang)*1.2;
      projs.push({type:'bigOrb',x:p.x+Math.cos(ang)*18,y:p.y-24+Math.sin(ang)*10,vx,vy,owner:'p',dmg:28,life:165});
      sparks(p.x+Math.cos(ang)*16,p.y-24,8,'#f59e0b');SFX.portal();SFX.thud();
    }else{
      const spd=5.0,vx=Math.cos(ang)*spd,vy=Math.sin(ang)*spd;
      p.webCD=26;p.shootT=12;p.shootAng=ang;
      projs.push({type:'web',x:p.x+Math.cos(ang)*16,y:p.y-22+Math.sin(ang)*10,vx,vy,owner:'p',life:72});
      if(!p.onGround&&vy>3.2)p.vy=Math.min(p.vy,-2.2);
      SFX.web();
    }
  }
  if(canAct&&pressed.special&&p.energy>=SUPER_COST){
    p.energy-=SUPER_COST;p.flying=false;
    if(rc){
      // 小浣熊 L 大招：穿上白色袜子跳舞且一直喊“杂口”，全图敌人受伤害增加60%！
      p.special=5;p.specialT=78;p.inv=Math.max(p.inv,95);p.sockWearT=600;p.vx=0;p.vy=0;p.y=GY;p.onGround=true;p.attackT=0;
      SFX.dance();SFX.zako();shake=5;
      ring(p.x,p.y-16,180,'#f472b6');ring(p.x,p.y-16,110,'#fff');
      popText('白袜杂口舞!! 敌受伤害+60%!',p.x,p.y-46,'#f472b6',10);
      for(const e of enemies){
        if(e.dead)continue;
        if(e.grabbing){e.grabbing=false;p.grabbed=false;}
        e.sockVulnT=600;e.relaxT=Math.max(e.relaxT||0,45);
        ring(e.x,e.y-28,48,'#f472b6');
        popText('易伤 +60%!',e.x,e.y-e.def.h-26,'#f472b6',10);
      }
    }else if(dz){
      // 奇异大专 L 大招：时间宝石加速消化系统 -> 全图敌人拉裤兜控 2 秒 -> 随后扣除 25% 血量上限！
      p.special=3;p.specialT=44;p.inv=Math.max(p.inv,65);p.vy=-2.2;p.vx=0;p.onGround=false;p.attackT=0;
      SFX.time();SFX.portal();SFX.fart();shake=7;
      ring(p.x,p.y-26,220,'#22c55e');ring(p.x,p.y-26,140,'#86efac');
      popText('时间宝石·加速消化系统!!',p.x,p.y-56,'#4ade80',10);
      for(const e of enemies){
        if(e.dead)continue;
        if(e.grabbing){e.grabbing=false;p.grabbed=false;}
        if(e.def.boss&&e.state!=='enter'){e.state='idle';e.t=30;}
        e.poopT=120;
        e.poopDmg=(e.poopDmg||0)+Math.round(e.maxhp*.25);
        e.stomachAche=true;e.vx=0;
        ring(e.x,e.y-26,46,'#22c55e');
        popText('我拉裤兜了!!',e.x,e.y-e.def.h-10,'#a3e635',10);
      }
    }else if(gd){
      // 钢蛋侠 L 大招：浮空方舟反应堆主炮 + 微型导弹齐射！
      p.special=4;p.specialT=40;p.inv=Math.max(p.inv,65);p.vy=-2.5;p.vx=0;p.onGround=false;p.attackT=0;
      SFX.jet();SFX.portal();shake=5;ring(p.x,p.y-24,48,'#38bdf8');
      popText('贾维斯·方舟主炮!!!',p.x,p.y-54,'#38bdf8',11);
    }else if(tr){
      // 雷神 L 大招：高压持续电击！
      p.special=6;p.specialT=110;p.inv=Math.max(p.inv,128);p.vy=-2.4;p.vx=0;p.onGround=false;p.attackT=0;
      SFX.beam();SFX.zap();shake=8;ring(p.x,p.y-28,160,'#38bdf8');ring(p.x,p.y-28,96,'#fde047');
      popText('高压持续电击!!!',p.x,p.y-56,'#38bdf8',11);
    }else{
      p.special=1;p.vy=-7.8;p.vx=0;p.onGround=false;p.attackT=0;SFX.special();popText(hk?'浩克大地震!!!':'超级肚皮砸!!!',p.x,p.y-52,hk?'#4ade80':'#ffd60a',12);shake=3;
    }
  }
  if(p.attackT>0){p.attackT--;
    if(p.moveType==='punch'){
      if(p.combo===3&&p.attackT===(rc?13:16))p.vx+=p.face*(rc?3.2:2.6);
      const active=p.combo===3?(rc?(p.attackT>=4&&p.attackT<=12):(p.attackT>=6&&p.attackT<=14)):(p.attackT>=3&&p.attackT<=8);
      if(active)doPunch();
    }else if(p.moveType==='upper'&&p.attackT>=7&&p.attackT<=17){
      doPunch();
    }else if(p.moveType==='airkick'&&p.attackT>=4&&p.attackT<=13){
      doPunch();
    }else if(p.moveType==='blinkSlash'&&p.attackT>=6&&p.attackT<=13){
      doPunch();
    }
  }
  if(p.special>0&&p.special<3){if(frame%2===0)parts.push({x:p.x+(Math.random()-.5)*30,y:p.y-Math.random()*40,vx:0,vy:-.5,g:0,life:15,c:'#ffd60a',s:2});
    if(p.special===1&&p.vy>0){p.special=2;p.pound=true;p.poundHold=12;}}
  if(gd&&p.flying){
    p.x+=p.vx;p.y=clamp(p.y+p.vy,46,GY);
    if(p.y>=GY&&moveY>.2){p.y=GY;p.vy=0;p.onGround=true;p.flying=false;}else p.onGround=false;
  }else{
    if(p.pound){if(p.poundHold>0){p.poundHold--;p.vy=0;}else p.vy=Math.min(p.vy+.9,10);}else p.vy+=.3;
    const impact=p.vy;
    p.x+=p.vx;p.y+=p.vy;
    if(p.y>=GY){if(!p.onGround)land(impact);p.y=GY;p.vy=0;p.onGround=true;}else p.onGround=false;
  }
  const maxX=(L.plazaCut&&!plazaDone)?270:L.len-12;
  p.x=clamp(p.x,Math.max(12,camX+12),Math.min(maxX,camX+W-12));
}
function land(vy){const p=player,psc=p.scale||1;
  if(p.pound){p.pound=false;const sp=p.special>0,dz=p.hero==='dazhuan',hk=p.hero==='hulk',tr=p.hero==='thor';const rad=sp?999:(hk?84:tr?78:dz?68:58*psc),dmg=sp?(hk?87:p.giantMode?95:45):(hk?24:tr?22:dz?18:p.giantMode?32:16);
    shake=sp?16:hk?11:tr?10:8;hitstop=sp?8:4;p.squash=10;SFX.land();if(tr)SFX.zap();dust(p.x,GY,sp?30:14);ring(p.x,GY,sp?260:(hk?90:tr?84:dz?72:60*psc),sp?(hk?'#4ade80':'#ffd60a'):hk?'#4ade80':tr?'#38bdf8':dz?'#f59e0b':'#fff');popText(sp?(hk?'浩克震碎大地!!!':'轰隆!!!'):hk?'浩克重砸!!':tr?'雷霆重砸!!':dz?'秘法震地!!':'咚!!',p.x,p.y-46*psc,hk?'#4ade80':tr?'#38bdf8':dz?'#f59e0b':'#ffd60a',sp?16:12);
    for(const e of enemies){if(e.dead||!e.entered&&!e.def.boss)continue;const dx=e.x-p.x;if(Math.abs(dx)<rad&&e.y>GY-70*psc)hitEnemy(e,dmg,(dx>=0?1:-1)*3,-4,{stun:45,big:true,word:''});}
    if(sp){p.special=0;p.inv=40;}}
  else if(vy>3){p.squash=6;dust(p.x,GY,5);shake=Math.max(shake,1.5);SFX.thud();}}
function doPunch(){const p=player,hk=p.hero==='hulk',rc=p.hero==='raccoon',tr=p.hero==='thor',psc=p.scale||1,gm=p.giantMode?1.8:1;
  if(p.moveType==='blinkSlash'){
    const box={x:p.face>0?p.x-6:p.x-42,y:p.y-46,w:48,h:46};
    for(const e of enemies){if(e.dead||p.hitList.includes(e))continue;if(overlap(box,ebox(e))){p.hitList.push(e);
      hitEnemy(e,20,p.face*3.6,-2.6,{big:true,stun:36,energy:9,word:'魔法手刃!'});}}
    return;}
  if(p.moveType==='upper'){
    const box={x:p.face>0?p.x+2:p.x-28*psc,y:p.y-52*psc,w:26*psc,h:44*psc};
    for(const e of enemies){if(e.dead||p.hitList.includes(e))continue;if(overlap(box,ebox(e))){p.hitList.push(e);
      if(tr)sparks(e.x,e.y-e.def.h*.5,8,'#38bdf8');
      hitEnemy(e,Math.round((hk?18:tr?15:p.hero==='dazhuan'?13:rc?13:11)*gm),p.face*(hk?2.2:1.6),hk?-6.4:-5.6,{big:true,stun:44,word:hk?'冲天重砸!':tr?'雷电挑飞!':p.hero==='dazhuan'?'秘法斩!':rc?'飞扑撕咬!':'挑飞!'});}}
    for(const c of piles){if(c.eaten||p.hitList.includes(c))continue;const hw=c.giant?26:16,hh=c.giant?32:22;if(overlap(box,{x:c.x-hw,y:GY-hh,w:hw*2,h:hh})){p.hitList.push(c);biteChoco(c,1);}}
    return;}
  if(p.moveType==='airkick'){
    const box={x:p.face>0?p.x:p.x-30*psc,y:p.y-36*psc,w:30*psc,h:34*psc};
    for(const e of enemies){if(e.dead||p.hitList.includes(e))continue;if(overlap(box,ebox(e))){p.hitList.push(e);
      if(tr)sparks(e.x,e.y-e.def.h*.5,6,'#38bdf8');
      hitEnemy(e,Math.round((hk?16:tr?13:rc?11:10)*gm),p.face*(hk?3.6:2.8),-2.6,{big:true,stun:28,word:hk?'重锤!':tr?'空中雷锤!':rc?'空中撕咬!':'飞踢!'});}}
    return;}
  const big=p.combo===3,reach=(hk?(big?32:28):tr?(big?32:28):rc?(big?28:24):(big?20:24))*psc;
  const box={x:p.face>0?p.x+6*psc:p.x-6*psc-reach,y:p.y-(hk?42:34)*psc,w:reach,h:(hk?40:30)*psc};
  for(const e of enemies){if(e.dead||p.hitList.includes(e))continue;if(overlap(box,ebox(e))){p.hitList.push(e);
    if(hk){shake=Math.max(shake,big?7:4);hitEnemy(e,big?24:p.combo===2?16:14,p.face*(big?5.2:2.2),big?-3.2:-.6,{big:true,stun:big?44:24,word:big?'浩克重击!!':p.combo===2?'砸!':'重拳!'});}
    else if(tr){shake=Math.max(shake,big?7:3.5);sparks(e.x,e.y-e.def.h*.55,big?12:6,'#38bdf8');if(big)SFX.zap();hitEnemy(e,big?21:p.combo===2?13:11,p.face*(big?4.8:2.0),big?-2.8:-.5,{big,stun:big?40:20,word:big?'雷霆重锤!!':p.combo===2?'电砸!':'锤击!'});}
    else if(rc){shake=Math.max(shake,big?6:3);hitEnemy(e,big?18:p.combo===2?11:9,p.face*(big?4.2:1.6),big?-2.4:-.4,{big,stun:big?34:18,word:big?'狠狠撕咬!!':p.combo===2?'咔嚓!':'撕咬!'});}
    else hitEnemy(e,Math.round((big?14:7)*gm),p.face*(big?4.5:1.4),big?-2.5:-.4,{big,stun:big?38:18,word:big?'肚皮弹!':null});}}
  for(const c of piles){if(c.eaten||p.hitList.includes(c))continue;const hw=c.giant?26:16,hh=c.giant?32:22;if(overlap(box,{x:c.x-hw,y:GY-hh,w:hw*2,h:hh})){p.hitList.push(c);biteChoco(c,big&&!c.giant?2:1);}}}

// ================== 敌人 ==================
function makeEnemy(type,x){const d=ETYPES[type],mhp=Math.max(10,Math.round(d.hp*sDiff().eHp));return{type,def:d,x,y:d.fly?GY-55:GY,vx:0,vy:0,face:-1,hp:mhp,maxhp:mhp,state:d.boss?'enter':'walk',t:0,cd:Math.round((30+Math.random()*50)*sDiff().eTempo),flash:0,dead:false,entered:false,webbed:0,weakStacks:0,weakT:0,sockVulnT:0,relaxT:0,seed:Math.random()*100|0,sayT:0,tentLen:0,noGauntlet:!!d.noGauntlet};}
function hitEnemy(e,dmg,kx,ky,o){o=o||{};if(e.dead)return;
  let mult=DMG_MULT*sDiff().pDmg;
  if(e.weakStacks>0)mult*=(1+e.weakStacks*.08);
  if(e.sockVulnT>0)mult*=1.6;
  dmg=Math.max(1,Math.round(dmg*mult));
  if(e.shieldT>0){dmg=Math.max(1,Math.round(dmg*.35));o=Object.assign({},o,{word:'绿盾减伤!'});sparks(e.x-Math.sign(kx)*8,e.y-e.def.h*.55,8,'#4ade80');}
  comboHits++;comboDecay=110;comboPop=10;
  const bonusE=comboHits>=5?1:0,scoreMult=comboHits>=5?12:10;
  e.hp-=dmg;e.flash=6;score+=Math.round(dmg*scoreMult*sDiff().scoreMult);player.energy=Math.min(MAX_ENERGY,player.energy+(o.energy!=null?o.energy:4)+bonusE);
  hitstop=Math.max(hitstop,o.noStop?0:(o.big?6:3));sparks(e.x-Math.sign(kx)*4,e.y-e.def.h*.6,o.big?12:6);SFX.hit(o.big);
  if(o.word)popText(o.word,e.x,e.y-e.def.h-6,'#ffd60a',10);else if(o.word==null&&Math.random()<.45)popText(HITWORDS[Math.random()*HITWORDS.length|0],e.x+(Math.random()-.5)*10,e.y-e.def.h-4,'#fff',8);
  if(e.def.boss){e.vx+=kx*.25;}
  else{const prev=e.state==='hurt'?e.t:0;e.state='hurt';e.t=Math.max(prev,o.stun||18);e.vx=kx;if(ky)e.vy=e.def.fly?ky*.5:ky;}
  if(e.hp<=0){if(e.def.escapeOnZero){e.hp=1;startPastorEscapeCutscene();}else killEnemy(e,kx);}}
function killEnemy(e,kx){e.dead=true;e.state='dead';e.shieldT=0;if(e.grabbing){e.grabbing=false;player.grabbed=false;}if(e.hulkGrabbed){e.hulkGrabbed=false;if(player.grabTarget===e){player.grabTarget=null;player.grabTimer=0;}}const b=e.def.boss;e.t=b?160:55;e.vy=b?-4:-3.5;e.vx=(Math.sign(kx)||-e.face)*(b?1:2.2);score+=Math.round(e.def.score*sDiff().scoreMult);
  if(b){shake=14;hitstop=24;boom(e.x,e.y-25);SFX.boom();popText('K.O.!',e.x,e.y-e.def.h-10,'#ffd60a',18);
    const partner=bossRefs.find(o=>o&&o!==e&&!o.dead);
    if(partner&&!partner.phase2){partner.phase2=true;partner.sayT=140;}}
  else{const q=Math.random(),br=clamp(.22+sDiff().dropBonus,.10,.40),cr=clamp(.36+sDiff().dropBonus,.20,.58);if(q<br)items.push({type:'burger',x:e.x,y:e.y-10,vy:-3});else if(q<cr)items.push({type:'cola',x:e.x,y:e.y-10,vy:-3});}}
function bossTarget(){
  const live=allies.filter(a=>!a.dead);
  if(!live.length)return player;
  if(!player.dead&&Math.random()<.58)return player;
  return live[Math.random()*live.length|0];
}
function hurtAlly(a,dmg,fromX){
  if(!a||a.dead||a.inv>0||clearDelay>0)return false;
  const ed=Math.max(1,Math.round(dmg*sDiff().eDmg));
  a.hp-=ed;a.inv=36;a.hurtT=14;a.vx=(a.x>=fromX?1:-1)*2.4;a.vy=-1.8;a.onGround=false;
  sparks(a.x,a.y-20,6,'#ff5d5d');popText('-'+ed,a.x,a.y-40,'#fca5a5',7.5);
  const entry=allyRoster&&allyRoster.find(r=>r.hero===a.hero);
  if(a.hp<=0){a.hp=0;a.dead=true;a.deadT=90;if(entry){entry.hp=0;entry.dead=true;}SFX.die();popText((entry?entry.name:'队友')+' 阵亡!',a.x,a.y-48,'#f87171',9);}
  else if(entry){entry.hp=a.hp;}
  return true;
}
function updateAllies(){
  const boss=enemies.find(e=>!e.dead);
  for(const a of allies){
    if(a.dead){a.vy+=.3;a.y+=a.vy;if(a.y>=GY){a.y=GY;a.vy=0;}continue;}
    if(a.inv>0)a.inv--;if(a.hurtT>0)a.hurtT--;if(a.attackT>0)a.attackT--;if(a.shootT>0)a.shootT--;if(a.aiCD>0)a.aiCD--;
    if(a.onGround&&puddles.some(u=>u.greenFire&&Math.abs(u.x-a.x)<u.w+5)){if(++a.burnTick>=36){a.burnTick=0;hurtAlly(a,5,a.x);}}else a.burnTick=0;
    if(!boss){a.vx*=.85;}
    else{
      const dx=boss.x-a.x,adx=Math.abs(dx);a.face=dx>=0?1:-1;
      const keep=a.hero==='dazhuan'?118:a.hero==='thor'?66:a.hero==='raccoon'?42:34;
      if(a.hurtT<=0){
        const spd=a.hero==='raccoon'?1.8:a.hero==='thor'?1.45:a.hero==='dazhuan'?1.4:1.25;
        if(adx>keep+18)a.vx=a.face*spd;else if(a.hero==='dazhuan'&&adx<keep-22)a.vx=-a.face*spd*.8;else a.vx*=.75;
        if(a.aiCD<=0){
          if(a.hero==='dazhuan'){
            a.attackT=10;a.moveType='magicCast';a.aiCD=34+Math.random()*22|0;
            const sy=a.y-24,ang=Math.atan2((boss.y-boss.def.h*.5)-sy,dx);
            if(Math.random()<.24){a.shootT=16;projs.push({type:'bigOrb',x:a.x+a.face*14,y:sy,vx:Math.cos(ang)*2.9,vy:Math.sin(ang)*2.9,owner:'p',dmg:20,life:150});SFX.portal();}
            else{projs.push({type:'magicBolt',x:a.x+a.face*14,y:sy,vx:Math.cos(ang)*5.6,vy:Math.sin(ang)*5.6,owner:'p',dmg:7,life:66});SFX.zap();}
          }else if(a.hero==='thor'){
            a.aiCD=30+Math.random()*22|0;
            if(adx<54){a.attackT=14;a.moveType='punch';a.combo=(a.combo%3)+1;hitEnemy(boss,11,a.face*1.2,0,{energy:1,word:'',noStop:true});sparks(boss.x,boss.y-30,5,'#38bdf8');}
            else{a.shootT=14;const sy=a.y-24,ang=Math.atan2((boss.y-boss.def.h*.5)-sy,dx);projs.push({type:'lightning',x:a.x+a.face*14,y:sy,vx:Math.cos(ang)*6.2,vy:Math.sin(ang)*6.2,owner:'p',dmg:11,life:86});SFX.zap();}
          }else if(a.hero==='raccoon'){
            a.aiCD=28+Math.random()*20|0;
            if(Math.random()<.42||adx>56){a.shootT=12;const sy=a.y-18,ang=Math.atan2((boss.y-boss.def.h*.5)-sy,dx);projs.push({type:'zako',x:a.x+a.face*12,y:sy,vx:Math.cos(ang)*5.0,vy:Math.sin(ang)*5.0,owner:'p',dmg:3,life:75});SFX.zako();}
            else{a.attackT=11;a.moveType='punch';a.combo=(a.combo%3)+1;hitEnemy(boss,9,a.face*.8,0,{energy:1,word:'',noStop:true});}
          }else{
            a.aiCD=28+Math.random()*22|0;
            if(adx<56){a.attackT=14;a.moveType='punch';a.combo=(a.combo%3)+1;hitEnemy(boss,14,a.face*2.0,0,{big:a.combo===3,energy:1,word:a.combo===3?'重拳!':'',noStop:true});}
            else{a.vx=a.face*2.6;}
          }
        }
      }
    }
    a.vy+=.3;a.x=clamp(a.x+a.vx,camX+14,camX+W-14);a.y+=a.vy;if(a.y>=GY){a.y=GY;a.vy=0;a.onGround=true;}
    const entry=allyRoster&&allyRoster.find(r=>r.hero===a.hero&&!r.dead);if(entry)entry.hp=a.hp;
  }
}
function meleeHit(e,range,dmg){const box={x:e.face>0?e.x:e.x-range,y:e.y-e.def.h,w:range,h:e.def.h};
  if(overlap(box,pbox()))hurtPlayer(enemyOutDmg(e,dmg),e.x);
  for(const a of allies){if(!a.dead&&overlap(box,{x:a.x-10,y:a.y-34,w:20,h:34}))hurtAlly(a,enemyOutDmg(e,dmg),e.x);}}

function updateEnemy(e){
  const d=e.def;if(e.flash>0)e.flash--;if(e.sayT>0)e.sayT--;
  if(e.weakT>0){if(--e.weakT===0)e.weakStacks=0;}
  if(e.sockVulnT>0)e.sockVulnT--;
  if(e.relaxT>0)e.relaxT--;
  if(e.dead){e.vy+=.3;e.x+=e.vx;e.y+=e.vy;if(e.y>=GY){e.y=GY;e.vy=Math.abs(e.vy)>1.5?-e.vy*.3:0;e.vx*=.7;}e.t--;
    if(d.boss&&e.t%12===0&&e.t>40){boom(e.x+(Math.random()-.5)*30,e.y-Math.random()*40);SFX.boom();}return;}
  if(e.hulkGrabbed){e.vx=0;e.vy=0;e.y=GY;return;}
  if(e.poopT>0){
    e.poopT--;e.vx=0;if(e.y<GY){e.vy+=.3;e.y=Math.min(GY,e.y+e.vy);if(e.y>=GY)e.vy=0;}
    if(frame%8===0)parts.push({x:e.x+(Math.random()-.5)*18,y:e.y-12-Math.random()*14,vx:(Math.random()-.5)*.8,vy:-.8,g:0,life:20,c:frame%16?'#4ade80':'#a3e635',s:3});
    if(e.poopT<=0){
      e.stomachAche=false;
      const pdmg=e.poopDmg||Math.round(e.maxhp*.25);e.poopDmg=0;
      e.hp-=pdmg;e.flash=10;shake=Math.max(shake,10);SFX.boom();SFX.fart();
      ring(e.x,e.y-26,72,'#4ade80');sparks(e.x,e.y-24,16,'#a3e635');
      popText('拉裤兜 -'+pdmg+' (-25%)!',e.x,e.y-e.def.h-14,'#4ade80',10);
      if(e.hp<=0){if(e.def.escapeOnZero){e.hp=1;startPastorEscapeCutscene();}else killEnemy(e,player.face);}
    }
    return;
  }
  if(!e.entered&&e.x>camX+6&&e.x<camX+W-6)e.entered=true;
  if(d.boss){updateBoss(e);return;}
  if(d.animal){updateCircusAnimal(e);return;}
  if(!e.entered&&e.state==='walk'){e.face=e.x<camX+W/2?1:-1;e.vx=e.face*Math.max(d.spd,.9);e.x+=e.vx;if(d.fly)e.y+=(GY-55-e.y)*.05;return;}
  const p=player,dx=p.x-e.x,adx=Math.abs(dx);
  if(e.cd>0)e.cd--;
  switch(e.state){
    case 'walk':
      e.face=dx>0?1:-1;
      if(d.fly){const tx=p.x+(e.x<p.x?-45:45),ty=GY-55+Math.sin((frame+e.seed*10)/20)*5;e.vx+=clamp((tx-e.x)*.02,-.12,.12);e.vx*=.94;e.y+=(ty-e.y)*.05;
        if(e.cd<=0&&adx<75&&e.entered&&!p.dead){e.state='windup';e.t=d.windup;}}
      else if(d.ranged){if(adx<d.keep-15)e.vx=-e.face*d.spd;else if(adx>d.keep+25)e.vx=e.face*d.spd;else e.vx=0;
        if(e.cd<=0&&e.entered&&adx<170&&!p.dead){e.state='windup';e.t=d.windup;}}
      else{if(adx>d.range+16)e.vx=e.face*d.spd;else{e.vx=0;if(e.cd<=0&&Math.abs(p.y-e.y)<22&&!p.dead){e.state='windup';e.t=d.windup;}}}
      break;
    case 'windup':
      e.vx*=.7;if(d.fly)e.y+=(GY-62-e.y)*.1;
      if(--e.t<=0){e.state='attack';e.hitDone=false;
        if(d.fly){e.t=44;e.vx=clamp(dx*.05,-3,3);e.vy=3.6;SFX.dash();}
        else if(d.ranged){e.t=14;projs.push({type:'bullet',x:e.x+e.face*13,y:e.y-19,vx:e.face*3.2,vy:0,owner:'e',dmg:d.dmg,life:120});SFX.shoot();}
        else{e.t=12;SFX.swing();const reach=d.w/2+d.range+4;meleeHit(e,reach,d.dmg);}}
      break;
    case 'attack':
      if(d.fly){e.vy-=.17;if(!e.hitDone&&overlap(ebox(e),pbox())){hurtPlayer(d.dmg,e.x);e.hitDone=true;}}
      if(--e.t<=0){e.state='walk';e.cd=Math.round((d.cool+Math.random()*30)*sDiff().eTempo);}
      break;
    case 'hurt':
      e.vx*=.86;if(e.webbed>0)e.webbed--;
      if(--e.t<=0&&(d.fly||e.y>=GY-1)){e.state='walk';e.webbed=0;e.cd=Math.max(e.cd,20);}
      break;
  }
  if(d.fly){if(e.state==='attack'||e.state==='hurt'){e.y+=e.vy;if(e.state==='hurt')e.vy*=.9;}e.y=clamp(e.y,20,GY-2);}
  else{e.vy+=.3;e.y+=e.vy;if(e.y>=GY){e.y=GY;e.vy=0;}}
  e.x+=e.vx;
  for(const o of enemies){if(o===e||o.dead||o.def.boss)continue;const ddx=e.x-o.x;if(Math.abs(ddx)<12&&Math.abs(e.y-o.y)<20)e.x+=(ddx>=0?1:-1)*.35;}
  if(e.entered)e.x=clamp(e.x,camX+6,camX+W-6);
}
function updateCircusAnimal(e){
  const d=e.def,p=player,dx=p.x-e.x,adx=Math.abs(dx);
  if(e.cd>0)e.cd--;if(e.hugCD>0)e.hugCD--;
  if(e.hugged>0){e.hugged--;e.vx=0;e.vy=0;return;}
  if(e.state==='hurt'){
    e.vx*=.86;if(e.webbed>0)e.webbed--;
    e.vy+=.3;e.x+=e.vx;e.y+=e.vy;if(e.y>=GY){e.y=GY;e.vy=0;}
    if(e.entered)e.x=clamp(e.x,camX+10,camX+W-10);
    if(--e.t<=0&&e.y>=GY-1){e.state='walk';e.webbed=0;e.cd=Math.max(e.cd,25);}
    return;
  }
  if(!e.entered){e.face=e.x<camX+W/2?1:-1;e.vx=e.face*Math.max(d.spd,1.1);e.x+=e.vx;return;}
  if(e.type==='pig'){
    // 猪没有战斗力，悠闲在广场乱逛，供大象拥抱「吃猪米」回血
    if(!e.wanderT||--e.wanderT<=0){e.face=Math.random()<.5?-1:1;e.wanderT=55+(Math.random()*65|0);if(Math.random()<.45)popText('哼哼~',e.x,e.y-22,'#fbcfe8',7);}
    e.vx=e.face*d.spd;if(e.x<camX+24)e.face=1;if(e.x>camX+W-24)e.face=-1;
  }else if(e.type==='monkey'){
    // 猴子：活蹦乱跳，转过身扣屁股然后放屁臭到主角扣血
    if(e.state==='walk'){
      e.face=dx>0?1:-1;
      if(adx<70)e.vx=-e.face*d.spd;else if(adx>125)e.vx=e.face*d.spd;else e.vx=0;
      if(e.y>=GY&&Math.random()<.025){e.vy=-3.6;}
      if(e.cd<=0&&adx<175&&!p.dead){e.state='scratchWind';e.t=34;e.face=dx>0?-1:1;e.vx=0;popText('扣屁眼!',e.x,e.y-30,'#fca5a5',8);}
    }else if(e.state==='scratchWind'){
      e.vx=0;e.face=dx>0?-1:1;
      if(--e.t<=0){
        const dir=-e.face;
        projs.push({type:'fart',x:e.x+dir*10,y:e.y-11,vx:dir*2.4,vy:0,owner:'e',dmg:d.dmg,life:135});
        SFX.fart();popText('噗——好臭!',e.x,e.y-32,'#a3e635',9);
        e.state='attack';e.t=18;
      }
    }else if(e.state==='attack'){e.vx=0;if(--e.t<=0){e.state='walk';e.cd=Math.round((d.cool+Math.random()*35)*sDiff().eTempo);}}
  }else if(e.type==='elephant'){
    // 大象：血量下降时会走去抱住猪，显示「吃猪米」并回血；平时重踏/象鼻攻击
    const pig=enemies.find(o=>o.type==='pig'&&!o.dead&&o.entered);
    if(e.state==='walk'){
      if(pig&&e.hp<e.maxhp-15&&e.hugCD<=0){e.state='hugWalk';}
      else{
        e.face=dx>0?1:-1;
        if(adx>34)e.vx=e.face*d.spd;else{e.vx=0;if(e.cd<=0&&!p.dead){e.state='windup';e.t=28;}}
      }
    }else if(e.state==='hugWalk'){
      if(!pig){e.state='walk';}
      else{
        const pdx=pig.x-e.x;e.face=pdx>=0?1:-1;e.vx=e.face*d.spd*1.45;
        if(Math.abs(pdx)<26){e.vx=0;e.state='hugPig';e.t=72;popText('吃猪米',e.x+e.face*10,e.y-46,'#fde047',12);SFX.eat();}
      }
    }else if(e.state==='hugPig'){
      e.vx=0;
      if(!pig){e.state='walk';}
      else{
        pig.hugged=4;pig.x=clamp(e.x+e.face*18,camX+16,camX+W-16);pig.y=GY-5;pig.face=-e.face;
        if(e.t%14===0)parts.push({x:e.x+e.face*10+(Math.random()-.5)*14,y:e.y-34,vx:(Math.random()-.5)*.6,vy:-.8,g:0,life:20,c:'#f472b6',s:3});
        if(e.t===34){const heal=Math.min(45,e.maxhp-e.hp);e.hp+=heal;if(heal>0){popText('+'+heal+' 回血!',e.x,e.y-52,'#7CFC7C',9);SFX.heal();sparks(e.x,e.y-20,10,'#4ade80');}}
        if(--e.t<=0){pig.y=GY;e.hugCD=210;e.state='walk';e.cd=40;}
      }
    }else if(e.state==='windup'){
      e.vx=0;if(--e.t<=0){e.state='attack';e.t=16;shake=Math.max(shake,5);SFX.land();dust(e.x+e.face*14,GY,8);meleeHit(e,d.w/2+d.range+6,d.dmg);}
    }else if(e.state==='attack'){e.vx=0;if(--e.t<=0){e.state='walk';e.cd=Math.round((d.cool+Math.random()*30)*sDiff().eTempo);}}
  }
  e.vy+=.3;e.x+=e.vx;e.y+=e.vy;if(e.y>=GY){e.y=GY;e.vy=0;}
  e.x=clamp(e.x,camX+12,camX+W-12);
}
function startMove(e,m){const dx=player.x-e.x;e.face=dx>0?1:-1;
  if(m==='punch'){e.state='approach';e.t=90;}else if(m==='charge'){e.state='chargeWind';e.t=40;}else if(m==='jump'){e.state='jumpWind';e.t=22;}
  else if(m==='shoot'){e.state='shootWind';e.t=30;}else if(m==='teleport'){e.state='teleWind';e.t=26;}else if(m==='tentacle'){e.state='tentWind';e.t=42;}
  else if(m==='sauce'){e.state='sauceWind';e.t=24;}else if(m==='spray'){e.state='sprayWind';e.t=30;}else if(m==='rain'){e.state='rainWind';e.t=44;}
  else if(m==='pistolBurst'){e.state='pistolWind';e.t=28;}else if(m==='pistolFan'){e.state='pistolFanWind';e.t=30;}else if(m==='reposition'){e.state='repo';e.t=26;e.repoDir=player.x>camX+W/2?-1:1;SFX.dash();}
  else if(m==='grab'){e.state='grabWind';e.t=26;popText('过来赔!',e.x,e.y-e.def.h-10,'#38bdf8',8);}
  else if(m==='drinkLob'){e.state='drinkWind';e.t=24;}else if(m==='drinkSpread'){e.state='drinkSpreadWind';e.t=28;}
  else if(m==='carCharge'){e.state='carWind';e.t=36;SFX.honk();popText('滴滴!让开!',e.x,e.y-e.def.h-8,'#fde047',9);}
  else if(m==='healPotion'){
    const hurtA=enemies.filter(o=>o.def.animal&&!o.dead&&o.hp<o.maxhp*.92).sort((a,b)=>a.hp/a.maxhp-b.hp/b.maxhp)[0];
    if(hurtA){e.healTarget=hurtA;e.face=hurtA.x>e.x?1:-1;e.state='healWind';e.t=30;popText('给动物喝药!',e.x,e.y-e.def.h-8,'#4ade80',8);}
    else{e.state='carWind';e.t=34;SFX.honk();popText('滴滴!让开!',e.x,e.y-e.def.h-8,'#fde047',9);}
  }
  else if(m==='powerBeam'){e.state='powerWind';e.t=34;popText('力量宝石!',e.x,e.y-e.def.h-10,'#c084fc',9);SFX.portal();}
  else if(m==='spaceMeteor'){e.state='spaceWind';e.t=32;popText('空间宝石·陨石!',e.x,e.y-e.def.h-10,'#38bdf8',9);SFX.portal();}
  else if(m==='realityStorm'){e.state='realityWind';e.t=28;popText('现实宝石·幻刃!',e.x,e.y-e.def.h-10,'#f87171',9);ring(e.x,e.y-30,68,'#ef4444');SFX.zap();}
  else if(m==='gauntletSlam'){e.state='slamWind';e.t=24;popText('灵魂震荡!',e.x,e.y-e.def.h-10,'#fb923c',9);}
  else if(m==='timeWarp'){e.state='timeWind';e.t=26;popText('时间宝石·瞬移!',e.x,e.y-e.def.h-10,'#4ade80',9);SFX.time();}
  else if(m==='infinityBurst'){e.state='infinityWind';e.t=38;popText('六宝石齐射!!!',e.x,e.y-e.def.h-12,'#fde047',10);SFX.portal();}
  else if(m==='doomOrb'){e.state='doomOrbWind';e.t=22;popText('绿色魔法弹!',e.x,e.y-e.def.h-10,'#4ade80',9);SFX.portal();}
  else if(m==='doomHoming'){e.state='doomHomeWind';e.t=24;popText('追踪法球!',e.x,e.y-e.def.h-10,'#22c55e',9);SFX.time();}
  else if(m==='doomShield'){e.state='doomShieldWind';e.t=20;popText('毁灭绿盾!',e.x,e.y-e.def.h-10,'#86efac',9);SFX.shield();}
  else if(m==='doomCircle'){e.state='doomCircleWind';e.t=24;popText('范围绿法阵!',e.x,e.y-e.def.h-10,'#4ade80',9);SFX.domain();}
  else if(m==='doomFire'){e.state='doomFireWind';e.t=22;popText('绿色火焰!',e.x,e.y-e.def.h-10,'#a3e635',9);SFX.splat();}
  else if(m==='doomPillar'){e.state='doomPillarWind';e.t=24;popText('绿火柱喷发!',e.x,e.y-e.def.h-10,'#86efac',9);SFX.beam();}}
function grabHitPlayer(e,dmg,word){const p=player;if(p.dead)return;
  dmg=Math.max(1,Math.round(enemyOutDmg(e,dmg)*sDiff().eDmg));
  p.hp-=dmg;shake=Math.max(shake,dmg>6?6:3);SFX.hit(dmg>6);sparks(p.x,p.y-24,dmg>6?10:6,'#ffd60a');
  popText(word,p.x+(Math.random()-.5)*12,p.y-50,'#ffd60a',dmg>6?14:11);popText('-'+dmg,p.x,p.y-36,'#ff5d5d',8);
  if(p.hp<=0){p.hp=0;p.dead=true;const isThanos=bossRefs.some(b=>b&&b.def.thanos&&!b.dead);p.deadT=isThanos?55:110;p.vy=-3.5;p.grabbed=false;e.grabbing=false;e.state='recover';e.t=40;SFX.die();popText(isThanos?'撑不住了……':'饿……饿晕了……',p.x,p.y-50,'#fff',9);}}
function updateBoss(e){
  const d=e.def,tg=d.rdj?bossTarget():player,p=tg,dx=p.x-e.x,adx=Math.abs(dx),fast=e.hp<e.maxhp/2?.62:1;
  if(e.shieldT>0){e.shieldT--;if(frame%6===0)parts.push({x:e.x+(Math.random()-.5)*d.w,y:e.y-Math.random()*d.h,vx:0,vy:-.8,g:0,life:12,c:'#4ade80',s:2});}
  // 爱慕杰蛛丝命中 Boss 时 30% 概率触发粘住硬控！
  if(e.webbed>0){
    e.webbed--;e.vx=0;e.tentLen=0;
    if(e.grabbing){e.grabbing=false;p.grabbed=false;}
    e.vy+=.3;e.y+=e.vy;if(e.y>=GY){e.y=GY;e.vy=0;}
    e.x=clamp(e.x,camX+14,camX+W-14);
    if(e.webbed===0&&e.state!=='enter'){e.state='idle';e.t=18;}
    return;
  }
  const recover=t=>{e.state='recover';e.t=Math.max(8,Math.round(t*fast*(d.tempo||1)*sDiff().eTempo));};
  if(d.quote2&&!e.phase2&&e.hp<e.maxhp/2){e.phase2=true;e.sayT=150;shake=d.thanos?11:8;if(d.thanos)SFX.domain();else SFX.laugh();
    items.push({type:'burger',x:clamp(e.x-35,camX+24,camX+W-24),y:GY-28,vy:-3.5});
    items.push({type:'cola',x:clamp(e.x+35,camX+24,camX+W-24),y:GY-28,vy:-3.5});
    popText(d.thanos?'无限宝石全开！':'狂暴第二阶段!',e.x,e.y-d.h-24,d.thanos?'#fde047':'#4ade80',10);}
  switch(e.state){
    case 'enter':{const left=e.side<0,off=e.enterOff||48,tgt=left?camX+off:camX+W-off;e.face=left?1:-1;e.vx=e.face*d.spd*1.5;if(left?e.x>tgt:e.x<tgt){e.vx=0;e.state='idle';e.t=55+(e.enterOff?15:0);e.sayT=130;}}break;
    case 'idle':e.face=dx>0?1:-1;e.vx=adx>80?e.face*d.spd*(e.relaxT>0?.55:1):0;if(e.relaxT>0&&frame%2===0)break;if(--e.t<=0&&!p.dead){const pool=e.phase2&&d.moves2?d.moves.concat(d.moves2):d.moves;startMove(e,pool[Math.random()*pool.length|0]);}break;
    case 'approach':e.face=dx>0?1:-1;e.vx=e.face*d.spd*1.9*(e.relaxT>0?.6:1);if(adx<d.range+14||--e.t<=0){e.vx=0;e.state='punchWind';e.t=Math.round(22*fast)+6;}break;
    case 'punchWind':e.vx=0;if(--e.t<=0){e.state='punch';e.t=14;SFX.swing();meleeHit(e,d.w/2+d.range+8,d.dmg);}break;
    case 'punch':if(--e.t<=0)recover(35);break;
    case 'chargeWind':e.vx=0;if(--e.t<=0){e.state='charging';e.t=80;e.hitDone=false;SFX.dash();}break;
    case 'charging':e.vx=e.face*(d.chargeSpd||4.3);if(frame%4===0)dust(e.x,GY,1);
      if(!e.hitDone&&overlap(ebox(e),pbox())){hurtPlayer(enemyOutDmg(e,d.chargeDmg||16),e.x);e.hitDone=true;}
      if(--e.t<=0||(e.face>0&&e.x>camX+W-22)||(e.face<0&&e.x<camX+22)){e.vx=0;shake=6;SFX.land();dust(e.x+e.face*10,GY,8);e.state='dizzy';e.t=Math.round(75*fast)+25;popText('晕~',e.x,e.y-d.h-8,'#fff',9);}break;
    case 'dizzy':e.vx*=.8;if(--e.t<=0)recover(10);break;
    case 'jumpWind':e.vx=0;if(--e.t<=0){e.vy=-6.6;e.vx=clamp(dx/45,-3.2,3.2);e.state='air';e.y-=1;SFX.jump();}break;
    case 'air':if(e.y>=GY&&e.vy>=0){e.vx=0;shake=8;SFX.land();dust(e.x,GY,12);const R=d.slamR||75;ring(e.x,GY,R,'#ffb4a2');if(p.onGround&&Math.abs(p.x-e.x)<R)hurtPlayer(enemyOutDmg(e,d.slamDmg||12),e.x);if(d.slamSauce){lobChoco(e,e.x-72);lobChoco(e,e.x+72);}recover(40);}break;
    case 'shootWind':e.vx=0;e.face=dx>0?1:-1;if(--e.t<=0){e.state='shooting';e.shots=d.shots||3;e.t=0;}break;
    case 'shooting':if(--e.t<=0){if(e.shots-->0){const sy=e.y-d.h*.6,a=Math.atan2(p.y-20-sy,dx);
        projs.push({type:'orb',x:e.x+e.face*12,y:sy,vx:Math.cos(a)*2.7,vy:Math.sin(a)*2.7,owner:'e',dmg:10,life:170,c:d.orbColor});SFX.zap();e.t=14;}else recover(40);}break;
    case 'teleWind':e.vx=0;if(--e.t<=0){sparks(e.x,e.y-20,10,d.orbColor);e.x=clamp(p.x-p.face*42,camX+20,camX+W-20);e.face=p.x>e.x?1:-1;sparks(e.x,e.y-20,10,d.orbColor);SFX.zap();e.state='punchWind';e.t=Math.round(20*fast)+10;}break;
    case 'tentWind':e.vx=0;if(--e.t<=0){e.state='tentacle';e.t=28;e.hitDone=false;SFX.whip();}break;
    case 'tentacle':{const len=125*Math.min(1,(28-e.t)/6);e.tentLen=len;const box={x:e.face>0?e.x:e.x-len,y:GY-13,w:len,h:13};
      if(!e.hitDone&&overlap(box,pbox())){hurtPlayer(14,e.x);e.hitDone=true;}if(--e.t<=0){e.tentLen=0;recover(35);}}break;
    case 'sauceWind':e.vx=0;e.face=dx>0?1:-1;if(--e.t<=0){e.state='sauce';e.shots=e.phase2?5:3;e.t=0;}break;
    case 'sauce':if(--e.t<=0){if(e.shots-->0){lobChoco(e,p.x+(Math.random()-.5)*64);e.t=12;}else recover(38);}break;
    case 'sprayWind':e.vx=0;e.face=dx>0?1:-1;if(--e.t<=0){e.state='spray';e.shots=e.phase2?2:1;e.t=0;}break;
    case 'spray':if(--e.t<=0){if(e.shots-->0){const sx=e.x+e.face*24,sy=e.y-30,a0=Math.atan2(p.y-20-sy,p.x-sx);
        for(let i=-2;i<=2;i++){const a=a0+i*.2;projs.push({type:'choco',x:sx,y:sy,vx:Math.cos(a)*3.1,vy:Math.sin(a)*3.1,g:0,owner:'e',dmg:15,life:280});}SFX.splat();e.t=28;}else recover(42);}break;
    case 'rainWind':e.vx=0;if(--e.t<=0){for(let i=0;i<9;i++){const x=i===0?p.x:camX+18+Math.random()*(W-36);projs.push({type:'choco',x,y:-16-i*24,vx:0,vy:0,g:.095,rain:true,owner:'e',dmg:15,life:500});}SFX.laugh();recover(78);}break;
    case 'pistolWind':e.vx=0;e.face=dx>0?1:-1;if(--e.t<=0){e.state='pistol';e.shots=e.phase2?4:3;e.t=0;}break;
    case 'pistol':if(--e.t<=0){if(e.shots-->0){const sx=e.x+e.face*14,sy=e.y-30,a=Math.atan2(p.y-20-sy,p.x-sx);
        projs.push({type:'bullet',x:sx,y:sy,vx:Math.cos(a)*4.1,vy:Math.sin(a)*4.1,owner:'e',dmg:d.dmg,life:150});SFX.shoot();e.t=11;}else recover(46);}break;
    case 'pistolFanWind':e.vx=0;e.face=dx>0?1:-1;if(--e.t<=0){const sx=e.x+e.face*14,sy=e.y-30,a0=Math.atan2(p.y-20-sy,p.x-sx);
        for(let i=-1;i<=1;i++){const a=a0+i*.22;projs.push({type:'bullet',x:sx,y:sy,vx:Math.cos(a)*3.7,vy:Math.sin(a)*3.7,owner:'e',dmg:d.dmg-1,life:150});}SFX.shoot();recover(52);}break;
    case 'repo':e.face=e.repoDir;e.vx=e.repoDir*4.1;if(frame%4===0)dust(e.x,GY,1);
      if(--e.t<=0||(e.repoDir>0&&e.x>camX+W-26)||(e.repoDir<0&&e.x<camX+26)){e.vx=0;e.face=dx>0?1:-1;e.state='pistolWind';e.t=22;}break;
    case 'grabWind':e.vx=0;e.face=dx>0?1:-1;if(--e.t<=0){e.state='grabLunge';e.t=24;SFX.dash();}break;
    case 'grabLunge':e.vx=e.face*4.4;if(frame%4===0)dust(e.x,GY,1);
      if(!p.dead&&!p.grabbed&&p.inv<=0&&p.special<=0&&overlap({x:e.x-14,y:e.y-42,w:28,h:42},pbox())){
        if(p.guard&&(e.x-p.x)*p.face>-6){hurtPlayer(enemyOutDmg(e,e.def.thanos?24:12),e.x);e.vx=-e.face*2;recover(45);break;}
        e.vx=0;e.state='grabHold';e.t=66;e.grabbing=true;p.grabbed=true;p.flying=false;p.guard=false;p.attackT=0;p.pound=false;p.y=GY;
        SFX.hit(false);popText('抓住了!',e.x,e.y-54,'#38bdf8',9);break;}
      if(--e.t<=0){e.vx=0;recover(34);}break;
    case 'grabHold':e.vx=0;
      p.x=clamp(e.x+e.face*(e.def.thanos?24:20),camX+14,camX+W-14);p.y=GY;p.face=e.def.thanos?e.face:-e.face;p.hurtT=8;
      if(e.t===50)grabHitPlayer(e,e.def.thanos?14:5,'赔!');
      else if(e.t===32)grabHitPlayer(e,e.def.thanos?14:5,'赔!');
      else if(e.t===14)grabHitPlayer(e,e.def.thanos?20:8,'赔!!');
      if(!e.grabbing)break;
      if(--e.t<=0){e.grabbing=false;p.grabbed=false;p.vx=e.face*3.6;p.vy=-2.6;p.onGround=false;p.inv=48;p.hurtT=16;recover(44);}break;
    case 'drinkWind':e.vx=0;e.face=dx>0?1:-1;if(--e.t<=0){e.state='drink';e.shots=2;e.t=0;}break;
    case 'drink':if(--e.t<=0){if(e.shots-->0){lobDrink(e,p.x+(Math.random()-.5)*56);e.t=15;}else recover(40);}break;
    case 'drinkSpreadWind':e.vx=0;e.face=dx>0?1:-1;if(--e.t<=0){for(const off of[-55,0,55])lobDrink(e,clamp(p.x+off,camX+18,camX+W-18));recover(48);}break;
    case 'carWind':e.vx=0;e.face=dx>0?1:-1;if(frame%5===0)dust(e.x-e.face*18,GY,1);if(--e.t<=0){e.state='charging';e.t=78;e.hitDone=false;SFX.dash();}break;
    case 'healWind':e.vx=0;if(--e.t<=0){
      const tg=(e.healTarget&&!e.healTarget.dead)?e.healTarget:enemies.find(o=>o.def.animal&&!o.dead);
      if(tg)lobPotion(e,tg);
      recover(45);}break;
    case 'powerWind':e.vx=0;e.face=dx>0?1:-1;
      if(frame%3===0){const a=Math.random()*Math.PI*2;parts.push({x:e.x+e.face*22+Math.cos(a)*16,y:e.y-28+Math.sin(a)*16,vx:-Math.cos(a)*1.4,vy:-Math.sin(a)*1.4,g:0,life:12,c:Math.random()<.5?'#a855f7':'#f0abfc',s:2});}
      if(--e.t<=0){e.state='powerFire';e.t=30;e.hitDone=false;shake=8;SFX.beam();ring(e.x+e.face*22,e.y-26,48,'#c084fc');}break;
    case 'powerFire':e.vx=0;
      if(frame%2===0){const bx=e.x+e.face*(28+Math.random()*240);parts.push({x:bx,y:GY-22+(Math.random()-.5)*14,vx:e.face*2.5,vy:(Math.random()-.5)*1.5,g:0,life:10,c:Math.random()<.5?'#e879f9':'#fff',s:2});}
      {const bx0=e.face>0?e.x+16:camX-10,bw=e.face>0?(camX+W+10-bx0):(e.x-16-bx0);
      if(!e.hitDone&&overlap({x:bx0,y:GY-26,w:Math.max(10,bw),h:15},pbox())){hurtPlayer(enemyOutDmg(e,40),e.x);e.hitDone=true;}}
      if(--e.t<=0)recover(42);break;
    case 'spaceWind':e.vx=0;e.face=dx>0?1:-1;
      if(frame%4===0)parts.push({x:e.x+e.face*18+(Math.random()-.5)*14,y:e.y-44,vx:0,vy:-1.8,g:0,life:16,c:'#38bdf8',s:2});
      if(--e.t<=0){e.state='spaceFire';e.shots=e.phase2?7:5;e.t=0;}break;
    case 'spaceFire':e.vx=0;
      if(--e.t<=0){if(e.shots-->0){
        const px=e.shots===0?clamp(p.x+(Math.random()-.5)*20,camX+24,camX+W-24):camX+22+Math.random()*(W-44);
        skyPortals.push({x:px,y:22,life:44,c:'#38bdf8'});
        projs.push({type:'meteor',x:px,y:22,vx:clamp((p.x-px)*.014,-2.1,2.1),vy:1.1,g:.085,owner:'e',dmg:enemyOutDmg(e,34),life:240});
        SFX.dash();e.t=10;}else recover(48);}break;
    case 'realityWind':e.vx=0;e.face=dx>0?1:-1;
      if(frame%3===0)parts.push({x:e.x+e.face*16+(Math.random()-.5)*18,y:e.y-30+(Math.random()-.5)*18,vx:(Math.random()-.5)*1.6,vy:(Math.random()-.5)*1.6,g:0,life:12,c:'#ef4444',s:2});
      if(--e.t<=0){
        const sx=e.x+e.face*22,sy=e.y-32,a0=Math.atan2(p.y-20-sy,p.x-sx),cnt=e.phase2?3:2;
        for(let i=-cnt;i<=cnt;i++){const a=a0+i*.22;projs.push({type:'reality',x:sx,y:sy,vx:Math.cos(a)*3.5,vy:Math.sin(a)*3.5,owner:'e',dmg:enemyOutDmg(e,32),life:180});}
        SFX.whip();ring(sx,sy,46,'#ef4444');recover(40);}break;
    case 'slamWind':e.vx=0;e.face=dx>0?1:-1;
      if(frame%3===0)parts.push({x:e.x+(Math.random()-.5)*26,y:e.y-20,vx:0,vy:-1.5,g:0,life:12,c:'#fb923c',s:2});
      if(--e.t<=0){e.vy=-7.2;e.vx=clamp(dx/42,-3.4,3.4);e.state='slamAir';e.y-=1;SFX.jump();}break;
    case 'slamAir':
      if(frame%2===0)parts.push({x:e.x+(Math.random()-.5)*24,y:e.y-16,vx:0,vy:0,g:0,life:12,c:'#facc15',s:3});
      if(e.y>=GY&&e.vy>=0){e.vx=0;shake=10;SFX.land();SFX.boom();dust(e.x,GY,14);ring(e.x,GY,96,'#facc15');
        if(p.onGround&&Math.abs(p.x-e.x)<64)hurtPlayer(enemyOutDmg(e,36),e.x);
        projs.push({type:'shockwave',x:e.x-16,y:GY-10,vx:-3.3,vy:0,owner:'e',dmg:enemyOutDmg(e,34),life:110});
        projs.push({type:'shockwave',x:e.x+16,y:GY-10,vx:3.3,vy:0,owner:'e',dmg:enemyOutDmg(e,34),life:110});
        recover(44);}break;
    case 'timeWind':e.vx=0;
      if(frame%3===0){const a=frame*.5;parts.push({x:e.x+Math.cos(a)*20,y:e.y-30+Math.sin(a)*20,vx:0,vy:-.4,g:0,life:12,c:'#22c55e',s:2});}
      if(--e.t<=0){sparks(e.x,e.y-28,14,'#22c55e');ring(e.x,e.y-28,42,'#4ade80');
        e.x=clamp(p.x-p.face*44,camX+22,camX+W-22);e.face=p.x>e.x?1:-1;
        sparks(e.x,e.y-28,14,'#4ade80');ring(e.x,e.y-28,42,'#22c55e');SFX.time();
        e.state='punchWind';e.t=Math.round(16*fast)+8;}break;
    case 'infinityWind':e.vx=0;e.face=dx>0?1:-1;
      if(frame%2===0){const cols=['#a855f7','#38bdf8','#ef4444','#f97316','#22c55e','#facc15'];
        const c=cols[frame%6],a=frame*.38;parts.push({x:e.x+Math.cos(a)*28,y:e.y-34+Math.sin(a)*22,vx:-Math.cos(a)*.8,vy:-Math.sin(a)*.8,g:0,life:14,c,s:3});}
      if(--e.t<=0){e.state='infinityFire';e.shots=6;e.t=0;shake=9;SFX.beam();}break;
    case 'infinityFire':e.vx=0;
      if(--e.t<=0){if(e.shots-->0){
        const cols=['#a855f7','#38bdf8','#ef4444','#f97316','#22c55e','#facc15'];
        const idx=5-e.shots,sx=e.x+e.face*22,sy=e.y-34,a=Math.atan2(p.y-20-sy,p.x-sx)+(idx-2.5)*.14;
        projs.push({type:'stone',x:sx,y:sy,vx:Math.cos(a)*3.7,vy:Math.sin(a)*3.7,owner:'e',dmg:enemyOutDmg(e,34),life:190,c:cols[idx]});
        ring(sx,sy,32,cols[idx]);SFX.zap();e.t=6;}else recover(52);}break;
    case 'doomOrbWind':e.vx=0;e.face=dx>0?1:-1;
      if(frame%3===0)parts.push({x:e.x+e.face*22,y:e.y-d.h*.55+(Math.random()-.5)*14,vx:0,vy:-1,g:0,life:10,c:'#4ade80',s:2});
      if(--e.t<=0){const sx=e.x+e.face*20,sy=e.y-d.h*.52,a0=Math.atan2(p.y-22-sy,p.x-sx),cnt=e.phase2?2:1,dm=d.rdjPhase===2?40:26;
        for(let i=-cnt;i<=cnt;i++){const a=a0+i*.2;projs.push({type:'greenOrb',x:sx,y:sy,vx:Math.cos(a)*3.9,vy:Math.sin(a)*3.9,owner:'e',dmg:enemyOutDmg(e,dm),life:170});}
        SFX.zap();ring(sx,sy,40,'#22c55e');recover(28);}break;
    case 'doomHomeWind':e.vx=0;e.face=dx>0?1:-1;
      if(--e.t<=0){const cnt=(d.rdjPhase===2||e.phase2)?3:2,dm=d.rdjPhase===2?42:28;
        for(let i=0;i<cnt;i++){const a=(i-(cnt-1)/2)*.6-Math.PI*.4;projs.push({type:'greenHoming',x:e.x+e.face*14,y:e.y-d.h*.72,vx:Math.cos(a)*2.2,vy:Math.sin(a)*2.2,spd:d.rdjPhase===2?2.85:2.55,homing:true,target:bossTarget(),owner:'e',dmg:enemyOutDmg(e,dm),life:210});}
        SFX.portal();ring(e.x,e.y-d.h*.65,52,'#4ade80');recover(34);}break;
    case 'doomShieldWind':e.vx=0;
      if(--e.t<=0){e.shieldT=d.rdjPhase===2?82:96;ring(e.x,e.y-d.h*.5,72,'#4ade80');SFX.shield();
        const dm=d.rdjPhase===2?34:22;if(Math.abs(player.x-e.x)<68)hurtPlayer(enemyOutDmg(e,dm),e.x);recover(24);}break;
    case 'doomCircleWind':e.vx=0;
      if(--e.t<=0){const cnt=(d.rdjPhase===2||e.phase2)?3:2,dm=d.rdjPhase===2?46:30,rad=d.rdjPhase===2?34:26;
        for(let i=0;i<cnt;i++){const hx=i===0?clamp(p.x,camX+30,camX+W-30):clamp(camX+36+Math.random()*(W-72),camX+30,camX+W-30);
          hazards.push({type:'circle',x:hx,rad,warnT:40,maxWarn:40,fireT:18,dmg:enemyOutDmg(e,dm),hit:false});}
        SFX.domain();recover(30);}break;
    case 'doomFireWind':e.vx=0;e.face=dx>0?1:-1;
      if(--e.t<=0){const cnt=d.rdjPhase===2?3:2,dm=d.rdjPhase===2?38:24;
        for(let i=0;i<cnt;i++){const tx=clamp(p.x+(i-(cnt-1)/2)*48,camX+20,camX+W-20),x0=e.x+e.face*20,y0=e.y-d.h*.55,vy=-4.2,g=.14,tt=(-vy+Math.sqrt(vy*vy+2*g*(GY-y0)))/g;
          projs.push({type:'greenFire',x:x0,y:y0,vx:clamp((tx-x0)/tt,-4.6,4.6),vy,g,owner:'e',dmg:enemyOutDmg(e,dm),life:320});}
        SFX.splat();recover(30);}break;
    case 'doomPillarWind':e.vx=0;
      if(--e.t<=0){const cnt=(d.rdjPhase===2||e.phase2)?4:3,dm=d.rdjPhase===2?48:32,hw=d.rdjPhase===2?16:13;
        for(let i=0;i<cnt;i++){const hx=i===0?clamp(p.x,camX+26,camX+W-26):clamp(camX+28+Math.random()*(W-56),camX+26,camX+W-26);
          hazards.push({type:'pillar',x:hx,hw,warnT:36,maxWarn:36,fireT:22,dmg:enemyOutDmg(e,dm),hit:false});}
        SFX.beam();recover(32);}break;
    case 'recover':e.vx*=.8;if(--e.t<=0){e.state='idle';e.t=Math.max(10,Math.round((30+Math.random()*35)*fast*(d.tempo||1)*sDiff().eTempo));}break;
  }
  e.vy+=.3;e.x+=e.vx;e.y+=e.vy;if(e.y>=GY){e.y=GY;e.vy=0;}
  if(e.state!=='enter')e.x=clamp(e.x,camX+14,camX+W-14);
}

// ================== 绘制：角色 ==================
const RED='#e02424',RD='#8b0f0f',BL='#2546c7',BD='#16297a',WH='#fff',BK='#111';
function drawPlayerSprite(p){
  const walking=p.onGround&&Math.abs(p.vx)>.3&&p.attackT<=0;
  const step=walking?Math.floor(frame/7)%2:0;
  const breath=(!walking&&p.onGround&&Math.floor(frame/24)%2)?1:0;
  const upper=p.attackT>0&&p.moveType==='upper',airkick=p.attackT>0&&p.moveType==='airkick';
  const punching=p.attackT>0&&p.moveType==='punch'&&p.combo<3,bump=p.attackT>0&&p.moveType==='punch'&&p.combo===3;
  const pounding=p.pound||p.special>0,hurt=p.hurtT>0||p.dead;
  const tuck=!p.onGround&&!pounding?2:0;
  const leg=(x,l)=>{r(x,-9-l,7,5,BL);r(x-1,-5-l,8,4,RED);r(x-1,-2-l,8,2,RD);};
  if(airkick){leg(-12,6);r(4,-18,14,6,BL);r(14,-19,8,7,RED);r(20,-18,2,5,RD);}
  else{leg(-10,(walking&&step?2:0)+tuck);leg(3,(walking&&!step?2:0)+tuck);}
  ctx.save();ctx.translate(bump?3:0,walking&&step?-1:0);
  const bx=bump?4:0,brx=14+breath+(bump?3:0);
  if(pounding)r(-14,-40,4,11,RED);else r(-15,-24,4,8,BL);
  ell(0,-19,brx+1,13,BD);ell(0,-19,brx,12,BL);ell(2+bx,-19,brx-3,11,RED);
  for(const yy of[-26,-19,-12]){const dy=yy+19,w=Math.floor((brx-3)*Math.sqrt(1-dy*dy/121));r(2+bx-w,yy,w*2,1,RD);}
  r(2+bx,-29,1,20,RD);r(-5+bx,-27,1,16,RD);r(9+bx,-27,1,16,RD);
  r(8+bx,-27,3,2,'#ff7b7b');
  r(1+bx,-25,3,5,BK);r(0+bx,-24,5,1,BK);r(-1+bx,-26,1,2,BK);r(5+bx,-26,1,2,BK);r(-1+bx,-21,1,2,BK);r(5+bx,-21,1,2,BK);
  r(7+bx,-14,1,1,RD);
  const hx=3+bx,hy=-35+(bump?2:0);
  ell(hx,hy+6,7,2,RED);ell(hx,hy,7,7,RED);r(hx,hy-7,1,13,RD);r(hx-7,hy+1,14,1,RD);
  if(hurt){for(const ex of[hx+4,hx-2]){r(ex-1,hy-3,1,1,BK);r(ex+1,hy-3,1,1,BK);r(ex,hy-2,1,1,BK);r(ex-1,hy-1,1,1,BK);r(ex+1,hy-1,1,1,BK);}}
  else{r(hx+2,hy-3,6,5,BK);r(hx+3,hy-2,4,3,WH);r(hx-4,hy-3,4,5,BK);r(hx-3,hy-2,2,3,WH);}
  if(upper){r(8,-38,5,14,RED);r(7,-44,7,7,RED);r(7,-44,7,1,RD);r(13,-43,1,5,RD);}
  else if(airkick){r(8,-25,7,4,BL);r(-14,-28,5,8,RED);}
  else if(punching){if(p.attackT>=3&&p.attackT<=9){r(10,-24,11,5,RED);r(10,-24,4,5,BL);r(20,-25,6,7,RED);r(20,-25,6,1,RD);r(25,-24,1,5,RD);}else r(8,-23,5,6,RED);}
  else if(bump)r(4,-27,4,6,RED);
  else if(p.guard){r(10,-29,8,4,RED);r(17,-30,3,6,RED);r(10,-19,8,4,RED);r(17,-20,3,6,RED);}
  else if(p.shootT>0){
    const sy=Math.sin(p.shootAng||0);
    if(sy<-.35){r(9,-32,7,4,RED);r(14,-37,5,6,RED);r(16,-39,2,2,WH);}
    else if(sy>.35){r(10,-20,8,4,RED);r(16,-16,5,5,RED);r(19,-12,2,2,WH);}
    else{r(10,-24,9,4,RED);r(18,-25,4,6,RED);r(19,-27,1,2,WH);r(21,-27,1,2,WH);}
  }
  else if(pounding)r(10,-40,4,11,RED);
  else if(hurt)r(10,-33,4,9,RED);
  else{const sw=walking?(step?1:-1):0;r(11+sw,-23,4,8,BL);r(11+sw,-16,4,3,RED);}
  ctx.restore();
}
function drawDazhuanSprite(p){
  // 可操控主角：奇异大专（魔浮红斗篷 + 蓝法袍 + 阿戈摩托之眼 + 秘法特效）
  const walking=p.onGround&&Math.abs(p.vx)>.3&&p.attackT<=0;
  const step=walking?Math.floor(frame/7)%2:0;
  const hover=p.special===3?-5+Math.round(Math.sin(frame/5)*2):(!walking&&p.onGround?Math.round(Math.sin(frame/16)*1):0);
  const cast=p.attackT>0&&(p.moveType==='magicCast'||p.moveType==='airMagic');
  const slash=p.slashT>0||p.moveType==='blinkSlash'&&p.attackT>0;
  const upper=p.attackT>0&&p.moveType==='upper';
  const hurt=p.hurtT>0||p.dead;
  ctx.save();ctx.translate(0,hover);
  // 飘扬红斗篷与高金领
  const billow=walking||!p.onGround?Math.round(Math.sin(frame/5)*2):0;
  r(-13-billow,-35,16,28,'#991b1b');r(-11-billow,-34,12,25,'#dc2626');r(-10,-40,6,8,'#dc2626');r(-10,-40,6,1,'#facc15');
  // 腿部
  const leg=(x,l)=>{r(x,-11-l,4,10,'#1e293b');r(x-1,-2-l,6,2,'#0f172a');};
  leg(-5,walking&&step?2:0);leg(1,walking&&!step?2:0);
  // 蓝色法袍、腰带与胸口绿光时间宝石挂坠
  r(-6,-29,12,19,'#1e3a8a');r(-5,-28,10,16,'#1d4ed8');r(-6,-15,12,2,'#78350f');r(-4,-28,2,13,'#2563eb');
  r(-1,-25,4,4,'#facc15');r(0,-24,2,2,p.special===3?'#bbf7d0':'#22c55e');
  // 头部、鬓角银白发与山羊胡
  r(-4,-38,9,9,'#f1c27d');r(-5,-40,11,4,'#111827');r(-5,-37,2,3,'#e2e8f0');r(4,-37,2,2,'#e2e8f0');
  if(hurt){r(1,-35,3,1,'#111');r(2,-36,1,3,'#111');}
  else{r(2,-35,2,2,'#111');r(1,-31,4,2,'#1f2937');}
  // 手臂与秘法特效
  if(p.special===3){
    r(-12,-30,7,3,'#1d4ed8');r(6,-30,8,3,'#1d4ed8');
    ctx.strokeStyle='#22c55e';ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(16,-28,11,0,Math.PI*2);ctx.stroke();
    ctx.strokeStyle='#86efac';ctx.lineWidth=1;ctx.beginPath();ctx.arc(-14,-28,8,0,Math.PI*2);ctx.stroke();
    r(14,-30,4,4,'#4ade80');r(15,-29,2,2,'#fff');
  }else if(slash){
    // 传送背刺：金色魔法手刃横斩弧光！
    r(5,-27,10,4,'#1d4ed8');r(14,-28,4,5,'#f1c27d');
    r(16,-31,18,5,'#f59e0b');r(18,-30,16,3,'#fde047');r(22,-29,12,1,'#fff');
    ctx.strokeStyle='#facc15';ctx.lineWidth=2;ctx.beginPath();ctx.arc(12,-24,24,-.8,.8);ctx.stroke();
  }else if(upper){
    r(6,-40,4,14,'#1d4ed8');r(5,-48,6,10,'#f59e0b');r(6,-47,4,8,'#fde047');r(7,-46,2,6,'#fff');
  }else if(p.shootT>0){
    // 蓄力发大魔法球：双臂秘法阵
    r(5,-27,10,4,'#1d4ed8');r(14,-28,3,5,'#f1c27d');
    ctx.strokeStyle='#f59e0b';ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(19,-25,8,0,Math.PI*2);ctx.stroke();
    ell(19,-25,4,4,'#fde047');
  }else if(cast){
    r(5,-27,9,4,'#1d4ed8');r(13,-28,3,5,'#f1c27d');
    ell(17,-25,4,4,'#f59e0b');r(16,-26,2,2,'#fff');
  }else if(p.guard){
    r(5,-28,8,3,'#1d4ed8');r(5,-20,8,3,'#1d4ed8');
  }else{
    const sw=walking?(step?1:-1):0;r(5+sw,-27,4,10,'#1d4ed8');r(5+sw,-17,3,3,'#f1c27d');
  }
  ctx.restore();
}
function drawMagicShield(p){
  // 奇异大专专属：卡玛泰姬金色秘法圆盾（完美弹反窗口闪绿金光）
  const parryWin=p.guardT<=12||p.blockT>10;
  const hx=14+(p.blockT>0?2:0),hy=-22,R=18,col=parryWin?'#4ade80':p.blockT>0?'#fde047':'#f59e0b';
  ctx.globalAlpha=p.energy<20&&frame%8<4?.45:.92;
  ctx.fillStyle=parryWin?'rgba(74,222,128,.22)':'rgba(245,158,11,.22)';
  ctx.beginPath();ctx.ellipse(hx,hy,R*.55,R,0,0,Math.PI*2);ctx.fill();
  ctx.strokeStyle=col;ctx.lineWidth=1.5;
  ctx.beginPath();ctx.ellipse(hx,hy,R*.55,R,0,0,Math.PI*2);ctx.stroke();
  ctx.strokeStyle='#fef08a';ctx.lineWidth=1;
  ctx.beginPath();ctx.ellipse(hx,hy,R*.34,R*.62,0,0,Math.PI*2);ctx.stroke();
  for(let i=0;i<6;i++){const a=frame*.08+i*Math.PI/3;r(hx+Math.cos(a)*R*.48-1,hy+Math.sin(a)*R*.86-1,2,2,'#fff');}
  ctx.globalAlpha=1;
}
function drawMaidHulk(x,y,sc,seed){
  // 女仆装绿巨人：壮硕霓虹绿肌肉 + 蕾丝白发箍 + 黑白蓬蓬女仆裙与粉红蝴蝶结！
  const bob=Math.round(Math.sin(frame*.18+(seed||0))*1.5);
  ctx.save();ctx.translate(Math.round(x),Math.round(y)+bob);ctx.scale(sc||1,sc||1);
  // 粗壮绿色双腿与小黑皮鞋
  r(-7,-9,5,8,'#16a34a');r(2,-9,5,8,'#16a34a');r(-8,-2,6,2,'#111');r(2,-2,6,2,'#111');
  // 蓬蓬黑白蕾丝女仆裙摆 + 白围裙 + 粉红腰间蝴蝶结
  r(-13,-16,26,9,'#111827');r(-14,-9,28,3,'#f8fafc');
  r(-8,-16,16,9,'#ffffff');r(-7,-15,14,6,'#f1f5f9');
  // 壮硕绿色上半身与泡泡袖女仆上衣
  r(-11,-30,22,15,'#111827');r(-6,-29,12,13,'#ffffff');
  r(-3,-28,6,3,'#ec4899');r(-2,-27,4,1,'#fbcfe8');
  r(-4,-17,8,3,'#f472b6');
  // 超粗绿色大肌肉手臂（摆出健美/比心动作）
  const flex=(Math.floor(frame/12+(seed||0)))%2;
  r(-17,-29,7,6,'#fff');r(-19,-26-(flex?3:0),6,11,'#22c55e');r(-18,-25-(flex?3:0),4,4,'#4ade80');
  r(10,-29,7,6,'#fff');r(13,-26-(flex?0:3),6,11,'#22c55e');r(14,-25-(flex?0:3),4,4,'#4ade80');
  // 浩克方脸 + 狂野黑发 + 少女心粉红腮红 + 白色蕾丝女仆发箍！
  r(-6,-40,12,10,'#22c55e');r(-5,-39,10,8,'#4ade80');
  r(-7,-43,14,4,'#111827');r(-7,-40,2,4,'#111827');r(5,-40,2,4,'#111827');
  // 白色蕾丝女仆发箍 & 粉红小蝴蝶结
  r(-7,-45,14,3,'#ffffff');r(-5,-46,3,2,'#fff');r(-1,-46,3,2,'#fff');r(3,-46,3,2,'#fff');
  r(-2,-45,4,2,'#ec4899');
  // 眉眼、害羞腮红与咧嘴大笑
  r(-4,-37,3,2,'#111');r(2,-37,3,2,'#111');
  r(-5,-34,2,2,'#f472b6');r(4,-34,2,2,'#f472b6');
  r(-2,-33,5,2,'#fff');
  ctx.restore();
}
function drawAntmanSprite(p){
  // 蚁人：红黑银皮姆战衣 + 标志银色头盔与发光红目镜
  const walking=Math.hypot(p.vx||0,p.vy||0)>.2;
  const step=walking?Math.floor(frame/6)%2:0;
  // 双腿与战靴
  r(-5,-11-(step?2:0),4,10,'#1f2937');r(-5,-6-(step?2:0),4,4,'#dc2626');r(-6,-2-(step?2:0),6,2,'#111');
  r(1,-11-(!step?2:0),4,10,'#1f2937');r(1,-6-(!step?2:0),4,4,'#dc2626');r(1,-2-(!step?2:0),6,2,'#111');
  // 红黑战衣胸甲 + 银色皮姆腰带与青色调节扣
  r(-6,-27,12,17,'#1f2937');r(-4,-26,8,14,'#dc2626');r(-1,-25,2,11,'#111827');
  r(-6,-14,12,3,'#94a3b8');r(-2,-14,4,3,'#38bdf8');r(-1,-13,2,1,'#fff');
  // 银色蚁人头盔 + 天线触角 + 红色发光目镜 + 呼吸器
  r(-5,-38,10,10,'#94a3b8');r(-4,-37,8,8,'#cbd5e1');r(-2,-39,5,2,'#e2e8f0');
  r(-6,-35,2,4,'#64748b');r(-7,-38,1,4,'#cbd5e1');r(5,-35,2,4,'#64748b');
  r(-2,-35,7,3,'#111');r(-1,-34,6,2,'#ef4444');r(1,-34,2,1,'#fca5a5');
  r(1,-31,5,3,'#475569');r(2,-30,3,1,'#94a3b8');
  // 手臂（带皮姆微缩按钮手套，支持出拳与升龙）
  const sw=walking?(step?1:-1):0;
  const ap=p.attackT>0&&p.moveType==='punch',au=p.attackT>0&&p.moveType==='upper';
  if(p.cheer){r(-9,-33,4,10,'#dc2626');r(6,-35,4,11,'#dc2626');r(6,-37,4,3,'#94a3b8');}
  else if(au){r(5,-42,5,16,'#dc2626');r(4,-47,7,6,'#cbd5e1');r(5,-46,4,3,'#38bdf8');}
  else if(ap){r(5,-26,13,5,'#dc2626');r(16,-28,6,8,'#e2e8f0');r(18,-26,3,4,'#38bdf8');}
  else{r(4+sw,-25,4,10,'#dc2626');r(4+sw,-17,4,3,'#94a3b8');}
}
function drawHulkSprite(p){
  // 全新原创纯肌肉绿巨人（经典撕裂紫短裤 + 壮硕青绿肌肉 + 怒吼狂发）
  const walking=p.onGround&&Math.abs(p.vx||0)>.3&&p.attackT<=0&&!p.grabTarget;
  const step=walking?Math.floor(frame/7)%2:0;
  const punch=p.attackT>0&&p.moveType==='punch';
  const big=punch&&p.combo===3;
  const upper=p.attackT>0&&p.moveType==='upper';
  const grab=p.grabLungeT>0||!!p.grabTarget||p.peiAnimT>0;
  const pei=p.peiAnimT>0?4:0;
  const hurt=p.hurtT>0||p.dead;
  ctx.save();ctx.translate(pei+(big?3:0),walking&&step?-1:0);
  // 粗壮绿色双腿 + 标志破损紫色短裤 + 光脚大脚丫
  const leg=(x,l)=>{
    r(x,-14-l,7,7,'#6b21a8');r(x+1,-14-l,5,5,'#7e22ce');r(x,-8-l,2,2,'#581c87');r(x+5,-8-l,2,2,'#581c87');
    r(x,-8-l,7,6,'#15803d');r(x+1,-7-l,5,5,'#16a34a');r(x-1,-3-l,9,3,'#15803d');r(x+6,-2-l,2,2,'#22c55e');
  };
  leg(-10,walking&&step?2:0);leg(3,walking&&!step?2:0);
  r(-11,-17,22,6,'#6b21a8');r(-9,-16,18,4,'#7e22ce');
  // 后臂肌肉
  if(p.pound||p.special>0||p.cheer){r(-17,-44,7,14,'#15803d');r(-18,-48,8,7,'#22c55e');}
  else if(grab){r(-14,-31,6,11,'#15803d');}
  else r(-17,-32,6,14,'#15803d');
  // 巨型倒三角胸肌与六块腹肌（绝无任何女仆装元素）
  r(-14,-36,28,20,'#15803d');r(-12,-35,24,18,'#16a34a');
  r(-10,-34,9,7,'#22c55e');r(1,-34,9,7,'#22c55e');r(-8,-33,5,3,'#4ade80');r(3,-33,5,3,'#4ade80');
  r(-6,-26,5,3,'#22c55e');r(1,-26,5,3,'#22c55e');r(-6,-22,5,3,'#22c55e');r(1,-22,5,3,'#22c55e');
  // 巨型圆肩
  ell(-13,-32,5,5,'#16a34a');ell(13,-32,5,5,'#22c55e');
  // 方正愤怒浩克头 + 凌乱狂野黑发
  r(-6,-47,13,11,'#16a34a');r(-5,-46,11,9,'#22c55e');
  r(-7,-50,15,4,'#111827');r(-8,-47,3,5,'#111827');r(6,-48,3,4,'#111827');r(-4,-51,6,2,'#1f2937');
  if(hurt){r(1,-44,3,1,'#111');r(2,-45,1,3,'#111');r(-3,-44,3,1,'#111');r(-2,-45,1,3,'#111');}
  else{
    r(-4,-45,10,2,'#14532d');
    r(-2,-43,3,2,'#fff');r(-1,-43,1,2,'#111');r(3,-43,3,2,'#fff');r(4,-43,1,2,'#111');
  }
  if(big||punch||p.cheer||p.special>0){r(-2,-40,8,3,'#7f1d1d');r(-1,-40,6,1,'#fff');r(-1,-38,6,1,'#fff');}
  else{r(-1,-39,6,2,'#14532d');r(0,-39,4,1,'#fff');}
  // 前臂大拳头 / 抓取赔动作 / 防御
  if(upper){r(10,-45,7,15,'#16a34a');r(8,-52,10,9,'#22c55e');r(10,-51,6,4,'#4ade80');}
  else if(punch){
    if(p.attackT>=3&&p.attackT<=13){
      const ext=big?15:11;
      r(10,-33,ext,7,'#16a34a');r(10+ext-1,-35,9,10,'#22c55e');r(12+ext,-34,6,5,'#4ade80');
      if(big)r(19+ext,-33,4,6,'#bbf7d0');
    }else r(10,-31,7,9,'#16a34a');
  }else if(grab){
    r(10,-32,12+pei,6,'#22c55e');r(20+pei,-34,6,8,'#4ade80');
    r(9,-24,11+pei,5,'#16a34a');r(19+pei,-25,5,7,'#22c55e');
  }else if(p.guard){
    r(8,-35,8,14,'#22c55e');r(14,-34,6,12,'#4ade80');
  }else if(p.pound||p.special>0||p.cheer){
    r(11,-45,7,14,'#22c55e');r(10,-50,9,8,'#4ade80');
  }else{
    const sw=walking?(step?1:-1):0;r(11+sw,-31,7,12,'#16a34a');r(11+sw,-20,8,6,'#22c55e');
  }
  ctx.restore();
}
function drawHulkShield(p){
  const parryWin=p.guardT<=12||p.blockT>10;
  const hx=14+(p.blockT>0?2:0),hy=-25,RX=14,RY=24,col=parryWin?'#fde047':'#4ade80';
  ctx.globalAlpha=p.energy<20&&frame%8<4?.4:.88;
  ctx.fillStyle=parryWin?'rgba(253,224,71,.22)':'rgba(74,222,128,.22)';
  ctx.beginPath();ctx.ellipse(hx,hy,RX,RY,0,-Math.PI/2,Math.PI/2);ctx.fill();
  ctx.strokeStyle=col;ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(hx,hy,RX,RY,0,-Math.PI/2,Math.PI/2);ctx.stroke();
  ctx.strokeStyle='#bbf7d0';ctx.lineWidth=1;ctx.beginPath();ctx.ellipse(hx,hy,RX*.65,RY*.7,0,-Math.PI/2,Math.PI/2);ctx.stroke();
  ctx.globalAlpha=1;
}
function drawGangdanSprite(p){
  // 钢蛋侠（红金 Mark 85 战衣 + 发光青色方舟反应堆 + 喷射火焰）
  const walking=p.onGround&&Math.abs(p.vx||0)>.3&&p.attackT<=0;
  const step=walking?Math.floor(frame/7)%2:0;
  const fly=!p.onGround||p.flying||p.special===4||p.rollT>0;
  const punch=p.attackT>0&&p.moveType==='punch';
  const upper=p.attackT>0&&p.moveType==='upper';
  const pei=p.peiAnimT>0?4:0;
  const hurt=p.hurtT>0||p.dead;
  ctx.save();ctx.translate(pei,(p.flying||p.special===4)?-3+Math.round(Math.sin(frame/5)*2):0);
  // 脚底推进喷射火焰（飞行态火焰更强劲 + 掌心稳态推进）
  if(fly&&!hurt){
    const fh=(p.flying?8:5)+(frame%4);
    r(-6,-1,4,fh,'#38bdf8');r(-5,0,2,fh-1,'#fff');r(2,-1,4,fh,'#38bdf8');r(3,0,2,fh-1,'#fff');
    if(p.flying){r(-10,-16,3,5,'#38bdf8');r(-9,-15,1,3,'#fff');}
  }
  // 红金双腿
  r(-6,-12-(walking&&step?2:0),5,11,'#dc2626');r(-6,-9-(walking&&step?2:0),5,3,'#facc15');r(-6,-2-(walking&&step?2:0),6,2,'#991b1b');
  r(1,-12-(walking&&!step?2:0),5,11,'#dc2626');r(1,-9-(walking&&!step?2:0),5,3,'#facc15');r(1,-2-(walking&&!step?2:0),6,2,'#991b1b');
  // 红金胸甲 + 发光青色方舟反应堆
  r(-7,-29,14,18,'#dc2626');r(-6,-28,12,8,'#991b1b');r(-5,-27,10,6,'#dc2626');
  r(-2,-26,5,5,'#38bdf8');r(-1,-25,3,3,'#e0f2fe');r(0,-24,1,1,'#fff');
  r(-7,-15,14,2,'#facc15');r(-8,-29,3,6,'#facc15');r(5,-29,3,6,'#facc15');
  // 红金头盔与青色发光眼缝
  r(-5,-39,10,10,'#dc2626');r(-3,-37,7,7,'#facc15');
  if(hurt){r(-1,-35,2,1,'#111');r(3,-35,2,1,'#111');}
  else{r(-1,-35,2,2,'#38bdf8');r(3,-35,2,2,'#38bdf8');}
  r(0,-31,4,1,'#991b1b');
  // 大招胸口方舟激光主炮！
  if(p.special===4&&p.specialT<=26&&p.specialT>8){
    r(5,-30,280,14,'rgba(56,189,248,.42)');r(5,-27,280,8,'#38bdf8');r(5,-25,280,4,'#e0f2fe');r(5,-24,280,2,'#fff');
  }
  // 手臂（拳 / 掌心激光炮 / 升龙 / 护盾）
  if(upper){r(6,-42,5,15,'#dc2626');r(6,-44,5,4,'#facc15');r(6,-47,5,3,'#38bdf8');}
  else if(punch&&p.attackT>=3&&p.attackT<=11){
    r(6,-26,12,5,'#dc2626');r(12,-26,4,5,'#facc15');r(18,-27,4,6,'#38bdf8');
  }else if(p.shootT>0||p.special===4){
    r(6,-26,11,4,'#dc2626');r(11,-26,4,4,'#facc15');ell(19,-24,4,4,'#38bdf8');r(18,-25,2,2,'#fff');
  }else if(p.guard){
    r(6,-28,8,4,'#dc2626');r(6,-21,8,4,'#facc15');
  }else if(p.cheer){
    r(-10,-35,4,10,'#dc2626');r(6,-36,4,11,'#dc2626');r(6,-38,4,3,'#facc15');
  }else{
    const sw=walking?(step?1:-1):0;r(6+sw,-27,4,11,'#dc2626');r(6+sw,-22,4,3,'#facc15');
  }
  ctx.restore();
}
function drawGangdanShield(p){
  const parryWin=p.guardT<=12||p.blockT>10;
  const hx=14+(p.blockT>0?2:0),hy=-22,RX=11,RY=20,col=parryWin?'#fde047':'#38bdf8';
  ctx.globalAlpha=p.energy<20&&frame%8<4?.4:.9;
  ctx.fillStyle=parryWin?'rgba(253,224,71,.22)':'rgba(56,189,248,.22)';
  ctx.beginPath();ctx.ellipse(hx,hy,RX,RY,0,-Math.PI/2,Math.PI/2);ctx.fill();
  ctx.strokeStyle=col;ctx.lineWidth=1.8;ctx.beginPath();ctx.ellipse(hx,hy,RX,RY,0,-Math.PI/2,Math.PI/2);ctx.stroke();
  ctx.strokeStyle='#e0f2fe';ctx.lineWidth=1;ctx.beginPath();ctx.ellipse(hx,hy,RX*.6,RY*.65,0,-Math.PI/2,Math.PI/2);ctx.stroke();
  ctx.globalAlpha=1;
}
function drawRaccoonPlayerSprite(p){
  // 可操控主角：小浣熊（条纹蓬松大尾 + 黑眼罩 + 橙色战术马甲 + 撕咬獠牙 + 大招穿白袜跳舞！）
  const dancing=p.special===5;
  const socks=dancing||p.sockWearT>0;
  const walking=p.onGround&&Math.abs(p.vx||0)>.3&&p.attackT<=0&&!dancing;
  const step=dancing?Math.floor(frame/5)%2:(walking?Math.floor(frame/6)%2:0);
  const bite=p.attackT>0&&(p.moveType==='punch'||p.moveType==='upper'||p.moveType==='airkick');
  const bigBite=bite&&p.combo===3;
  const taunt=p.shootT>0;
  const hurt=p.hurtT>0||p.dead;
  const wag=Math.round(Math.sin(frame/(dancing?3:6))*2);
  const hop=dancing?(step?-3:0):(walking&&step?-1:0);
  ctx.save();ctx.translate(bite?3:0,hop);ctx.scale(1.16,1.16);
  // 蓬松灰黑环纹大尾巴
  r(-15,-11+wag,9,5,'#64748b');r(-13,-11+wag,2,5,'#1e293b');r(-9,-11+wag,2,5,'#1e293b');r(-16,-13+wag,5,3,'#94a3b8');
  // 双腿（大招/持续期间穿上醒目白色长袜！）
  const leg=(lx,lift)=>{
    if(socks){
      r(lx,-8-lift,4,8,'#ffffff');r(lx,-8-lift,4,1,'#f472b6');r(lx,-7-lift,4,1,'#cbd5e1');
      r(lx,-2-lift,5,2,'#f8fafc');
    }else{
      r(lx,-7-lift,4,7,'#475569');r(lx,-2-lift,5,2,'#1e293b');
    }
  };
  leg(-6,dancing?(step?4:0):(walking&&step?2:0));
  leg(2,dancing?(!step?4:0):(walking&&!step?2:0));
  // 圆润身体 + 橙色战术马甲 + 腰带
  ell(0,-12,7,6,'#64748b');
  r(-6,-17,12,10,'#ea580c');r(-5,-16,10,8,'#f97316');
  r(-6,-10,12,2,'#1e293b');r(-1,-10,3,2,'#cbd5e1');
  // 浣熊头 + 尖耳 + 白脸颊 + 经典黑眼罩
  r(-5,-26,12,10,'#64748b');r(-4,-27,10,2,'#94a3b8');
  r(-6,-29,3,4,'#475569');r(-5,-28,1,2,'#e2e8f0');r(4,-29,3,4,'#475569');r(5,-28,1,2,'#e2e8f0');
  r(-4,-21,11,5,'#f8fafc');
  r(-4,-24,11,3,'#111827');
  if(hurt){r(-2,-23,2,1,'#fff');r(3,-23,2,1,'#fff');}
  else{r(-2,-23,2,2,'#fff');r(-1,-23,1,1,'#111');r(3,-23,2,2,'#fff');r(4,-23,1,1,'#111');}
  r(6,-21,2,2,'#111');
  // 撕咬张嘴獠牙 + 咬合弧光特效！
  if(bite){
    r(4,-19,6,4,'#991b1b');r(5,-19,1,2,'#fff');r(8,-19,1,2,'#fff');r(6,-16,1,1,'#fff');r(8,-16,1,1,'#fff');
    const cr=bigBite?14:10;
    ctx.strokeStyle=bigBite?'#fde047':'#fff';ctx.lineWidth=1.8;
    ctx.beginPath();ctx.arc(10,-18,cr,-.9,.9);ctx.stroke();
    r(12,-24,2,3,'#fff');r(14,-21,2,3,'#fde047');r(12,-14,2,3,'#fff');
  }else if(taunt||dancing){
    // 喊“杂口”张嘴 + 粉红腮红！
    r(4,-18,4,2,'#ec4899');r(-2,-19,2,1,'#f472b6');r(4,-20,2,1,'#f472b6');
  }
  // 手臂姿势
  if(dancing){
    const w=step?-3:2;
    r(-10,-22+w,4,8,'#64748b');r(-11,-24+w,3,3,'#f8fafc');
    r(7,-22-w,4,8,'#64748b');r(8,-24-w,3,3,'#f8fafc');
    // 跳舞音符与爱心装饰
    txt('♪',-12,-28+w,7,'#fde047');txt('♥',12,-28-w,7,'#f472b6');
  }else if(p.cheer){
    r(-9,-24,3,9,'#64748b');r(7,-24,3,9,'#64748b');r(7,-26,3,2,'#facc15');
  }else if(taunt){
    r(6,-19,7,3,'#64748b');r(12,-20,2,3,'#f8fafc');
    ctx.strokeStyle='#f472b6';ctx.lineWidth=1.2;ctx.beginPath();ctx.arc(15,-19,5,-.8,.8);ctx.stroke();
  }else if(p.guard){
    r(6,-20,7,3,'#64748b');r(6,-15,7,3,'#64748b');
  }else if(bite){
    r(6,-17,8,4,'#64748b');r(13,-18,3,4,'#e2e8f0');
  }else{
    const sw=walking?(step?1:-1):0;r(5+sw,-16,3,7,'#64748b');
  }
  ctx.restore();
}
function drawRaccoonShield(p){
  const parryWin=p.guardT<=12||p.blockT>10;
  const hx=12+(p.blockT>0?2:0),hy=-16,RX=11,RY=17,col=parryWin?'#fde047':'#fb923c';
  ctx.globalAlpha=p.energy<20&&frame%8<4?.4:.9;
  ctx.fillStyle=parryWin?'rgba(253,224,71,.24)':'rgba(251,146,60,.22)';
  ctx.beginPath();ctx.ellipse(hx,hy,RX,RY,0,-Math.PI/2,Math.PI/2);ctx.fill();
  ctx.strokeStyle=col;ctx.lineWidth=1.8;ctx.beginPath();ctx.ellipse(hx,hy,RX,RY,0,-Math.PI/2,Math.PI/2);ctx.stroke();
  ctx.strokeStyle='#fed7aa';ctx.lineWidth=1;ctx.beginPath();ctx.ellipse(hx,hy,RX*.6,RY*.65,0,-Math.PI/2,Math.PI/2);ctx.stroke();
  ctx.globalAlpha=1;
}
function drawRaccoonCage(x,y){
  drawRaccoon(x,y,-1,'sweat');
  ctx.fillStyle='rgba(168,85,247,.24)';ctx.beginPath();ctx.arc(x,y-14,17,0,Math.PI*2);ctx.fill();
  ctx.strokeStyle=frame%16<8?'#c084fc':'#a855f7';ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(x,y-14,17,0,Math.PI*2);ctx.stroke();
  txt('小浣熊',x,y-35,5.8,'#fb923c');
}
function drawBolt(x1,y1,x2,y2,col){
  const segs=7;ctx.save();
  for(const[w,c]of[[3.2,col||'#38bdf8'],[1.3,'#fff']]){
    ctx.strokeStyle=c;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(x1,y1);
    for(let i=1;i<segs;i++){const t=i/segs,jx=((frame*37+i*73+(w>2?0:19))%15-7),jy=((frame*29+i*51)%13-6);ctx.lineTo(x1+(x2-x1)*t+jx,y1+(y2-y1)*t+jy);}
    ctx.lineTo(x2,y2);ctx.stroke();
  }ctx.restore();
}
function drawThorUltBolts(){
  const px=Math.round(player.x-camX),py=Math.round(player.y-46);
  drawBolt(px+(frame%11-5),0,px+player.face*4,py,'#7dd3fc');
  for(const e of enemies){if(e.dead)continue;const ex=Math.round(e.x-camX),ey=Math.round(e.y-e.def.h*.55);
    drawBolt(px+player.face*4,py,ex,ey,frame%4<2?'#38bdf8':'#fde047');
    drawBolt(ex+(frame%13-6),0,ex,ey,'#7dd3fc');}
}
function drawThorSprite(p){
  // 雷神（飞翼银盔 + 金发胡须 + 绯红披风 + 暗钢六圆盘胸甲 + 雷神之锤 + 雷霆电弧）
  const walking=p.onGround&&Math.abs(p.vx||0)>.3&&p.attackT<=0;
  const step=walking?Math.floor(frame/7)%2:0;
  const ult=p.special===6,punch=p.attackT>0&&(p.moveType==='punch'||p.moveType==='airkick'),upper=p.attackT>0&&p.moveType==='upper';
  const hurt=p.hurtT>0||p.dead,wave=Math.round(Math.sin(frame/6+(walking?1:0))*(walking||ult?3:1.5));
  ctx.save();ctx.translate(0,ult?-4+Math.round(Math.sin(frame/4)*2):0);
  // 绯红阿斯加德披风
  r(-13-wave,-29,8,20,'#991b1b');r(-11-wave,-28,7,23,'#dc2626');r(-14-wave,-13,6,9,'#b91c1c');
  // 暗钢护腿与长靴
  r(-6,-12-(walking&&step?2:0),5,11,'#1e293b');r(-6,-5-(walking&&step?2:0),6,5,'#334155');
  r(1,-12-(walking&&!step?2:0),5,11,'#1e293b');r(1,-5-(walking&&!step?2:0),6,5,'#334155');
  // 暗钢胸甲 + 标志性六枚银圆盘 + 金边腰带
  r(-7,-29,14,18,'#1e293b');r(-6,-28,12,11,'#334155');
  r(-5,-27,3,3,'#cbd5e1');r(2,-27,3,3,'#cbd5e1');r(-5,-23,3,3,'#e2e8f0');r(2,-23,3,3,'#e2e8f0');r(-5,-19,3,3,'#94a3b8');r(2,-19,3,3,'#94a3b8');
  r(-7,-15,14,2,'#94a3b8');r(-2,-15,4,2,'#facc15');
  r(-8,-29,3,5,'#dc2626');r(5,-29,3,5,'#dc2626');
  // 头部：金发、胡须、飞翼银头盔、雷电双眸
  r(-6,-39,12,11,'#eab308');r(-5,-38,10,9,'#f1c27d');r(-4,-32,9,3,'#ca8a04');
  r(-6,-41,12,5,'#cbd5e1');r(-5,-42,10,2,'#f8fafc');r(-1,-40,2,5,'#94a3b8');
  r(-9,-43,3,5,'#f8fafc');r(-10,-44,2,3,'#e2e8f0');r(6,-43,3,5,'#f8fafc');r(8,-44,2,3,'#e2e8f0');
  if(hurt){r(-2,-35,2,1,'#111');r(3,-35,2,1,'#111');}
  else{const ec=(ult||p.shootT>0)?'#e0f2fe':'#38bdf8';r(-2,-35,2,2,ec);r(3,-35,2,2,ec);}
  // 雷神之锤与右臂
  const drawHammer=(hx,hy,horiz)=>{
    if(horiz){r(hx,hy+1,10,3,'#78350f');r(hx+9,hy-3,9,11,'#64748b');r(hx+10,hy-2,7,9,'#cbd5e1');r(hx+11,hy-1,4,3,'#f8fafc');}
    else{r(hx+2,hy+2,3,10,'#78350f');r(hx-2,hy-4,11,7,'#64748b');r(hx-1,hy-3,9,5,'#cbd5e1');r(hx,hy-2,5,2,'#f8fafc');}
    if(ult||p.shootT>0||punch||upper||frame%10<3){r(hx+(horiz?12:1),hy-5,2,2,'#38bdf8');r(hx+(horiz?16:7),hy+(horiz?6:-2),2,2,'#fde047');}
  };
  if(ult||p.cheer){
    r(-10,-37,4,11,'#334155');r(5,-41,4,14,'#334155');r(5,-43,4,3,'#f1c27d');drawHammer(3,-49,false);
    if(ult){ctx.strokeStyle=frame%4<2?'#38bdf8':'#e0f2fe';ctx.lineWidth=1.2;ctx.beginPath();ctx.arc(0,-24,18+Math.sin(frame*.7)*2,0,Math.PI*2);ctx.stroke();}
  }else if(upper){
    r(6,-42,4,15,'#334155');drawHammer(4,-48,false);r(6,-56,3,10,'rgba(56,189,248,.65)');
  }else if(punch&&p.attackT>=3&&p.attackT<=13){
    r(6,-26,10,4,'#334155');drawHammer(12,-27,true);
    r(21,-32,4,15,'rgba(56,189,248,.48)');r(22,-30,2,11,'#e0f2fe');
  }else if(p.shootT>0){
    r(6,-26,11,4,'#334155');ell(20,-24,4,4,'#38bdf8');r(19,-25,2,2,'#fff');drawHammer(12,-26,true);
  }else if(p.guard){
    r(6,-26,8,4,'#334155');drawHammer(10,-28,false);
  }else{
    const sw=walking?(step?1:-1):0;r(6+sw,-27,4,11,'#334155');drawHammer(5+sw,-17,false);
  }
  ctx.restore();
}
function drawThorShield(p){
  const parryWin=p.guardT<=12||p.blockT>10;
  const hx=14+(p.blockT>0?2:0),hy=-22,RX=12,RY=22,col=parryWin?'#fde047':'#38bdf8';
  ctx.globalAlpha=p.energy<20&&frame%8<4?.4:.9;
  ctx.fillStyle=parryWin?'rgba(253,224,71,.24)':'rgba(56,189,248,.22)';
  ctx.beginPath();ctx.ellipse(hx,hy,RX,RY,0,-Math.PI/2,Math.PI/2);ctx.fill();
  ctx.strokeStyle=col;ctx.lineWidth=1.8;ctx.beginPath();ctx.ellipse(hx,hy,RX,RY,0,-Math.PI/2,Math.PI/2);ctx.stroke();
  ctx.strokeStyle='#e0f2fe';ctx.lineWidth=1;ctx.beginPath();ctx.ellipse(hx,hy,RX*.62,RY*.68,0,-Math.PI/2,Math.PI/2);ctx.stroke();
  ctx.globalAlpha=1;
}
function drawPlayer(p,x,y,scale){
  const s=scale||p.scale||1;
  ctx.save();ctx.translate(Math.round(x),Math.round(y));
  ell(0,GY-p.y,(p.hero==='raccoon'?10:13)*s,Math.max(2,2*s*.8),'rgba(0,0,0,.35)');
  if(p.inv>0&&!p.dead&&!p.grabbed&&p.special<=0&&Math.floor(p.inv/3)%2){ctx.restore();return;}
  let sx=1,sy=1;if(p.squash>0){const k=p.squash/10;sx=1+.28*k;sy=1-.22*k;}else if(!p.onGround&&!p.flying){sx=.93;sy=1.07;}
  if(p.rollT>0){ctx.translate(0,-18*s);ctx.rotate(p.face*frame*.58);ctx.translate(0,18*s);}
  else if(p.dead)ctx.rotate(-p.face*Math.PI/2*Math.min(1,(110-p.deadT)/12));
  if(p.peiAnimT>0&&p.hero==='amj')ctx.translate(p.face*4*s,0);
  ctx.scale(p.face*sx*s,sy*s);
  if((p.special>0&&p.special<3||p.rollT>6)&&frame%4<2)FLASH=true;
  if(p.hero==='dazhuan')drawDazhuanSprite(p);else if(p.hero==='antman')drawAntmanSprite(p);else if(p.hero==='hulk')drawHulkSprite(p);else if(p.hero==='gangdan')drawGangdanSprite(p);else if(p.hero==='raccoon')drawRaccoonPlayerSprite(p);else if(p.hero==='thor')drawThorSprite(p);else drawPlayerSprite(p);
  FLASH=false;
  if(p.guard){if(p.hero==='dazhuan')drawMagicShield(p);else if(p.hero==='hulk')drawHulkShield(p);else if(p.hero==='gangdan')drawGangdanShield(p);else if(p.hero==='raccoon')drawRaccoonShield(p);else if(p.hero==='thor')drawThorShield(p);else drawShield(p);}
  ctx.restore();
}
function drawShield(p){
  const parryWin=p.guardT<=12||p.blockT>10;
  const hx=9+(p.blockT>0?2:0),hy=-20,RX=13,RY=22,col=parryWin?'#fde047':p.blockT>0?'#bae6fd':'#f8fafc';
  ctx.globalAlpha=p.energy<20&&frame%8<4?.4:.9;
  ctx.fillStyle=parryWin?'rgba(253,224,71,.22)':'rgba(186,230,253,.18)';ctx.beginPath();ctx.ellipse(hx,hy,RX,RY,0,-Math.PI/2,Math.PI/2);ctx.fill();
  const pt=(k,deg)=>{const t=deg*Math.PI/180;return[hx+Math.cos(t)*RX*k,hy+Math.sin(t)*RY*k];};
  for(const k of[1,.65,.35])for(let a=-90;a<=90;a+=k===1?3:6){const[x,y]=pt(k,a);r(x,y,1,1,col);}
  for(let a=-90;a<=90;a+=30)for(let k=.1;k<=1;k+=.08){const[x,y]=pt(k,a);r(x,y,1,1,col);}
  ctx.globalAlpha=1;
}
function drawHuman(e){
  const d=e.def,c=d.c,st=e.state;const arm=c.arms==='skin'?c.skin:c.shirt;
  const walking=Math.abs(e.vx)>.1&&e.y>=GY-1,step=walking?Math.floor((frame+e.seed)/8)%2:0;
  if(c.tentacles){const n=4;for(let i=0;i<n;i++){const base=-1.2-i*.35;for(let s=0;s<8;s++){const a=base+Math.sin(frame/12+i+s*.5)*.25;const x=-4+Math.cos(a)*s*3.2*(i%2?1:-1)*.8-s*.6,y=-20+Math.sin(a)*s*3;r(x-2,y-2,5,5,s===7?'#9ca3af':'#6b7280');r(x-1,y-1,2,2,'#4b5563');}}}
  if(step){r(-7,-11,4,11,c.pants);r(2,-12,4,10,c.pants);r(-8,-2,6,2,c.shoe);r(2,-3,6,2,c.shoe);}
  else{r(-5,-11,4,11,c.pants);r(1,-11,4,11,c.pants);r(-6,-2,6,2,c.shoe);r(1,-2,6,2,c.shoe);}
  if(st==='windup'||st.endsWith('Wind'))r(-9,-22,4,5,arm);
  r(-6,-23,12,13,c.shirt);r(-6,-12,12,2,'#222');
  if(c.milCap){r(-6,-23,3,2,'#84cc16');r(3,-23,3,2,'#84cc16');r(-1,-12,3,2,'#facc15');r(-2,-20,4,5,'#365314');}
  if(c.bolt){r(-1,-22,3,3,'#facc15');r(-2,-19,3,3,'#facc15');r(-1,-16,3,3,'#facc15');}
  if(c.tentacles){r(-6,-23,3,13,'#cbd5e1');r(3,-23,3,13,'#cbd5e1');r(-1,-23,2,9,'#14532d');}
  if(c.arms==='skin'){r(-6,-23,2,13,c.skin);r(4,-23,2,13,c.skin);}
  r(-4,-31,9,8,c.skin);r(-4,-32,9,3,c.hair);
  if(c.milCap){r(-5,-34,11,4,'#365314');r(4,-31,5,1,'#111');r(0,-33,2,2,'#facc15');}
  else if(c.cap){r(-4,-33,9,3,c.cap);r(4,-31,4,1,c.cap);}
  if(c.mask){r(-4,-29,9,2,'#111');r(2,-29,2,1,'#fff');}
  else if(c.glasses){r(0,-29,6,2,c.glasses);r(-4,-29,4,1,'#222');}
  else r(2,-28,2,2,'#111');
  if(c.hair==='#dc2626'){r(-6,-30,2,3,c.hair);}
  r(3,-25,2,1,'#7a3b2e');
  const atk=st==='attack'||st==='punch'||st==='charging';
  if(st==='windup'||st.endsWith('Wind'))r(-10,-19,4,3,c.skin);
  else if(atk&&!d.gun){r(5,-21,10,4,arm);r(14,-22,4,5,c.skin);if(d.knife)r(18,-21,7,2,'#e5e7eb');if(st==='charging'){r(5,-15,9,4,arm);r(13,-16,4,5,c.skin);}}
  else if(st==='hurt'||st==='dizzy'){r(-8,-29,3,7,arm);r(5,-29,3,7,arm);}
  else if(st==='shooting'){r(5,-21,9,4,arm);r(13,-22,4,5,c.skin);r(17,-21,3,3,d.orbColor);}
  else{r(4,-22,4,9,arm);r(4,-14,4,3,c.skin);}
  if(d.gun){r(6,-19,9,3,'#333');r(6,-17,2,3,'#333');if(st==='attack'&&e.t>9)r(15,-20,4,4,'#ffef5a');}
  if(d.knife&&!atk)r(7,-14,1,4,'#e5e7eb');
}
function drawDrone(e){const wind=e.state==='windup';
  const pw=frame%4<2?16:10;r(-pw/2,-13,pw,1,'#d1d5db');r(-1,-12,2,2,'#333');
  r(-7,-10,14,7,'#6b7280');r(-7,-10,14,1,'#9ca3af');r(-7,-4,14,2,'#374151');r(2,-8,3,3,wind&&frame%6<3?'#fff':'#ef4444');r(-5,-2,2,2,'#374151');r(3,-2,2,2,'#374151');}
function drawJoker(e){
  const st=e.state,walking=Math.abs(e.vx)>.1&&e.y>=GY-1,step=walking?Math.floor((frame+e.seed)/8)%2:0;
  const jig=e.laugh||st==='rainWind'?Math.round(Math.sin(frame*.7)*1.5):0;
  const raise=e.domainPose||st==='rainWind'||st==='dizzy';
  const shoot=st==='sauce'||st==='spray'||st==='sauceWind'||st==='sprayWind';
  const atk=st==='punch'||st==='charging';
  // 短粗紫裤腿与小丑鞋
  const leg=(x,l)=>{r(x,-10-l,7,6,'#4c1d95');r(x-1,-4-l,9,4,'#1e1b4b');r(x+7,-3-l,3,3,'#16a34a');};
  leg(-10,walking&&step?2:0);leg(3,walking&&!step?2:0);
  ctx.save();ctx.translate(0,(walking&&step?-1:0)+jig);
  // 后手臂
  if(raise){r(-15,-40,5,13,'#6d28d9');r(-16,-43,5,4,'#d8b4fe');}else r(-16,-25,5,10,'#5b21b6');
  // 燕尾服下摆
  r(-18,-15,6,9,'#4c1d95');
  // 超胖圆肚子：紫西装 + 撑爆的绿马甲
  ell(0,-20,16,13,'#4c1d95');ell(0,-20,15,12,'#6d28d9');
  ell(4,-19,11,10,'#15803d');ell(5,-19,9,9,'#22c55e');
  // 紫色西装翻领 & 胸口黄花
  r(-5,-30,4,15,'#7c3aed');r(11,-28,3,12,'#7c3aed');
  r(-4,-27,3,3,'#facc15');r(-3,-26,1,1,'#dc2626');
  // 橙色领结 & 金纽扣 & 腰带
  r(2,-31,6,3,'#f97316');r(4,-30,2,1,'#facc15');
  r(7,-24,2,2,'#facc15');r(8,-19,2,2,'#facc15');r(7,-14,2,2,'#facc15');
  r(-8,-10,20,2,'#1e1b4b');r(5,-10,4,2,'#facc15');
  // 哥谭小丑大白脸与双下巴
  const hx=3,hy=-37;
  ell(hx,hy+6,7,2,'#cbd5e1');ell(hx,hy,7,7,'#f8fafc');
  // 狂野荧光绿头发
  r(hx-8,hy-7,15,4,'#16a34a');r(hx-9,hy-5,4,6,'#15803d');r(hx-6,hy-9,5,3,'#22c55e');r(hx,hy-10,5,3,'#22c55e');r(hx+4,hy-8,4,3,'#16a34a');
  // 黑眼圈与疯狂黄眼珠
  r(hx+2,hy-3,3,3,'#111');r(hx+3,hy-2,1,1,'#facc15');
  r(hx-3,hy-3,3,3,'#111');r(hx-2,hy-2,1,1,'#facc15');
  // 标志性猩红裂口大笑
  if(e.laugh||st==='rainWind'||st==='sauce'||st==='spray'){
    r(hx-2,hy+1,9,4,'#dc2626');r(hx-1,hy+2,7,2,'#111');r(hx,hy+2,5,1,'#fff');
  }else{
    r(hx-2,hy+2,9,2,'#dc2626');r(hx-3,hy+1,2,1,'#dc2626');r(hx+6,hy+1,2,1,'#dc2626');r(hx,hy+2,6,1,'#fff');
  }
  // 前手臂 / 巧克力酱发射器
  if(shoot){
    r(10,-24,10,5,'#6d28d9');r(18,-25,3,6,'#d8b4fe');
    r(20,-27,9,8,'#4a1d0b');r(22,-25,5,4,'#7c3f16');r(29,-25,3,4,'#facc15');
    if(st==='sauce'||st==='spray')r(32,-24,3,3,'#5c2b12');
  }else if(atk){
    r(10,-24,12,5,'#6d28d9');r(21,-25,6,7,'#d8b4fe');
  }else if(raise){
    r(10,-40,5,13,'#6d28d9');r(10,-43,5,4,'#d8b4fe');
  }else{
    const sw=walking?(step?1:-1):0;r(11+sw,-23,5,9,'#6d28d9');r(11+sw,-15,5,4,'#d8b4fe');
  }
  ctx.restore();
}
function drawNarrator(e){
  // 讲解师：瘦高个、黑衣服、光头、手持手枪
  const st=e.state,walking=Math.abs(e.vx)>.1&&e.y>=GY-1,step=walking?Math.floor((frame+e.seed)/7)%2:0;
  const aim=st==='pistolWind'||st==='pistol'||st==='pistolFanWind';
  if(step){r(-5,-14,3,14,'#111827');r(2,-15,3,13,'#111827');r(-6,-2,5,2,'#030712');r(2,-3,5,2,'#030712');}
  else{r(-4,-14,3,14,'#111827');r(1,-14,3,14,'#111827');r(-5,-2,5,2,'#030712');r(1,-2,5,2,'#030712');}
  // 瘦长黑色修身外衣
  r(-5,-31,10,18,'#111827');r(-4,-31,8,17,'#1f2937');r(-1,-30,3,13,'#030712');r(-4,-15,8,2,'#374151');r(0,-15,2,2,'#cbd5e1');
  // 细颈 + 闪亮光头（无发、反光点）
  r(-1,-33,3,2,'#e5b887');
  r(-3,-42,8,9,'#f1c27d');r(-2,-43,6,2,'#f1c27d');r(-2,-34,6,1,'#e5b887');
  r(-1,-42,3,1,'#fff');r(-2,-41,2,1,'#fde68a');
  r(2,-39,2,2,'#111');r(1,-40,4,1,'#78350f');r(2,-35,2,1,'#7a3b2e');
  // 手臂与手枪
  if(aim){
    r(3,-28,9,3,'#111827');r(11,-28,3,3,'#f1c27d');
    r(12,-29,8,3,'#374151');r(12,-29,8,1,'#9ca3af');r(12,-26,2,3,'#111');
    if(st==='pistol'&&e.t>7)r(20,-30,4,4,'#ffef5a');
  }else if(st==='repo'){
    r(-7,-29,4,9,'#111827');r(4,-28,6,3,'#111827');r(10,-28,6,2,'#374151');
  }else{
    r(3,-29,3,10,'#111827');r(3,-19,3,3,'#f1c27d');r(5,-18,6,2,'#374151');r(5,-16,2,2,'#111');
  }
}
function drawWang(e){
  // 望景伟：灰色西装、大背头、抓住爱慕杰进行“赔”攻击
  const st=e.state,walking=Math.abs(e.vx)>.1&&e.y>=GY-1,step=walking?Math.floor((frame+e.seed)/8)%2:0;
  const grab=st==='grabWind'||st==='grabLunge'||st==='grabHold';
  const slap=st==='grabHold'&&(e.t%18<6);
  const atk=st==='punch'||st==='charging';
  if(step){r(-7,-12,5,12,'#4b5563');r(2,-13,5,11,'#4b5563');r(-8,-2,6,2,'#111');r(2,-3,6,2,'#111');}
  else{r(-6,-12,5,12,'#4b5563');r(1,-12,5,12,'#4b5563');r(-7,-2,6,2,'#111');r(1,-2,6,2,'#111');}
  // 灰色西装上衣 + 白衬衫 + 红领带
  r(-7,-28,14,17,'#6b7280');r(-6,-28,12,16,'#9ca3af');r(-7,-28,3,16,'#6b7280');r(4,-28,3,16,'#6b7280');
  r(-2,-28,5,10,'#f8fafc');r(0,-27,2,9,'#991b1b');r(-7,-13,14,2,'#374151');r(0,-13,3,2,'#d1d5db');
  // 脸与油亮大背头
  r(-4,-37,9,9,'#f1c27d');
  r(-6,-39,12,4,'#111827');r(-7,-37,3,5,'#111827');r(-4,-40,9,2,'#1f2937');r(-2,-39,6,1,'#6b7280');
  r(2,-34,2,2,'#111');r(1,-35,4,1,'#111');r(2,-30,3,1,'#7a3b2e');
  // 手臂姿势
  if(grab){
    const sh=slap?3:0;
    r(5,-26,11+sh,4,'#6b7280');r(15+sh,-27,4,5,'#f1c27d');
    r(4,-20,10+sh,4,'#4b5563');r(13+sh,-21,4,5,'#f1c27d');
  }else if(atk){
    r(5,-25,11,4,'#6b7280');r(15,-26,5,5,'#f1c27d');
  }else if(st==='dizzy'){
    r(-9,-33,4,8,'#6b7280');r(5,-33,4,8,'#6b7280');
  }else{
    const sw=walking?(step?1:-1):0;r(5+sw,-26,4,11,'#6b7280');r(5+sw,-15,4,3,'#f1c27d');
  }
}
function drawChocoPile(c){
  if(c.eaten)return;
  const x=Math.round(c.x-camX),wob=c.wob?Math.sin(c.wob*1.6)*2:0;
  if(x<-40||x>W+40)return;
  const ratio=1-(c.bites/c.maxBites)*.45;
  const rx=Math.round((c.giant?25:14)*ratio),ry=Math.round((c.giant?18:10)*ratio);
  ell(x,GY,rx+4,c.giant?3:2,'#3b1708');
  ell(x+wob,GY-Math.round(ry*.45),rx,ry-2,'#4a1d0b');
  ell(x+wob,GY-Math.round(ry*.75),rx-2,Math.max(4,ry-3),'#6b2e13');
  ell(x+wob-1,GY-ry-1,Math.max(4,rx-6),Math.max(3,ry-5),'#7c3f16');
  r(x+wob-2,GY-ry-5,3,3,'#7c3f16');
  r(x+wob-rx+4,GY-Math.round(ry*.7),2,c.giant?6:4,'#b46936');r(x+wob+2,GY-Math.round(ry*.9),2,2,'#d97706');
  if(c.giant){r(x+wob+Math.round(rx*.4),GY-Math.round(ry*.5),2,5,'#b46936');ell(x+wob,GY-ry-8,3,3,'#ef4444');r(x+wob,GY-ry-12,1,4,'#22c55e');}
  else if(c.bites===0){ell(x+wob,GY-ry-6,2,2,'#ef4444');r(x+wob,GY-ry-8,1,2,'#22c55e');}
}
function drawPastor(e){
  // 老牧师小丑（一阶段）：特别胖的马戏团小丑 + 牧师白领 + 石巴麻饮料
  const st=e.state,walking=Math.abs(e.vx)>.1&&e.y>=GY-1,step=walking?Math.floor((frame+e.seed)/8)%2:0;
  const drink=st==='drinkWind'||st==='drink'||st==='drinkSpreadWind';
  const atk=st==='punch'||st==='charging';
  const leg=(x,l)=>{r(x,-10-l,7,6,'#b91c1c');r(x-2,-4-l,11,4,'#facc15');r(x+8,-4-l,3,4,'#ef4444');};
  leg(-10,walking&&step?2:0);leg(3,walking&&!step?2:0);
  ctx.save();ctx.translate(0,walking&&step?-1:0);
  r(-16,-25,5,10,'#dc2626');
  // 特别胖的红黄条纹马戏团大肚子
  ell(0,-20,16,13,'#991b1b');ell(0,-20,15,12,'#dc2626');
  for(const sx of[-8,-2,4,10])r(sx,-30,3,20,'#facc15');
  ell(2,-20,12,11,'rgba(0,0,0,0)');
  // 马戏团彩色绒球扣 & 牧师黑领/白领结
  r(6,-25,3,3,'#22c55e');r(7,-19,3,3,'#38bdf8');r(6,-13,3,3,'#facc15');
  r(-5,-31,16,3,'#111827');r(1,-31,4,3,'#fff');r(-6,-29,18,2,'#fff');
  // 苍白小丑脸 + 大红圆鼻 + 橘红爆炸双髻卷发 + 马戏团小礼帽
  const hx=3,hy=-37;
  ell(hx,hy+6,7,2,'#cbd5e1');ell(hx,hy,7,7,'#f8fafc');
  r(hx-10,hy-5,4,6,'#ea580c');r(hx-9,hy-7,3,3,'#f97316');r(hx+6,hy-5,4,6,'#ea580c');r(hx+6,hy-7,3,3,'#f97316');
  r(hx-5,hy-10,10,4,'#1e1b4b');r(hx-7,hy-7,14,2,'#dc2626');r(hx-1,hy-9,2,2,'#facc15');
  r(hx+2,hy-3,2,2,'#111');r(hx-3,hy-3,2,2,'#111');
  ell(hx+4,hy,3,3,'#ef4444');r(hx+3,hy-1,1,1,'#fff');
  r(hx-1,hy+3,7,2,'#dc2626');r(hx,hy+3,5,1,'#fff');
  // 手臂与石巴麻饮料瓶
  if(drink){
    r(10,-25,9,5,'#dc2626');r(18,-26,4,6,'#f8fafc');
    r(20,-33,6,9,'#15803d');r(21,-32,4,7,'#4ade80');r(22,-35,2,2,'#fff');r(24,-37,1,3,'#facc15');
  }else if(atk){r(10,-24,12,5,'#dc2626');r(21,-25,6,7,'#f8fafc');}
  else{const sw=walking?(step?1:-1):0;r(11+sw,-23,5,9,'#dc2626');r(11+sw,-15,5,4,'#f8fafc');}
  ctx.restore();
}
function drawClownCar(e){
  // 老牧师小丑（二阶段）：坐在马戏团彩色小丑车里！
  const st=e.state,moving=Math.abs(e.vx)>.2,spin=(frame>>2)%2;
  const bob=moving?(frame%6<3?-1:0):0;
  ctx.save();ctx.translate(0,bob);
  // 老牧师小丑胖上半身探出车顶
  ctx.save();ctx.translate(-2,-14);ctx.scale(.82,.82);
  ell(0,-18,14,11,'#dc2626');r(-4,-26,3,15,'#facc15');r(3,-26,3,15,'#facc15');
  r(-5,-27,14,3,'#111827');r(1,-27,4,3,'#fff');
  const hx=2,hy=-33;
  ell(hx,hy,7,6,'#f8fafc');
  r(hx-10,hy-4,4,5,'#ea580c');r(hx+6,hy-4,4,5,'#ea580c');
  r(hx-5,hy-9,10,4,'#1e1b4b');r(hx-7,hy-6,14,2,'#dc2626');r(hx-1,hy-8,2,2,'#facc15');
  r(hx+2,hy-2,2,2,'#111');r(hx-3,hy-2,2,2,'#111');ell(hx+4,hy,3,2,'#ef4444');
  r(hx-1,hy+3,7,2,'#dc2626');r(hx,hy+3,5,1,'#fff');
  if(st==='healWind'){r(10,-36,5,12,'#dc2626');r(10,-43,6,7,'#4ade80');r(11,-42,4,5,'#f472b6');r(12,-45,2,2,'#fff');}
  ctx.restore();
  // 马戏团车尾彩旗与排气管
  r(-24,-28,2,14,'#cbd5e1');r(-22,-28,7,5,'#22c55e');r(-22,-25,5,2,'#facc15');
  r(-25,-10,5,3,'#475569');
  // 炫彩马戏团车体
  r(-22,-22,42,14,'#dc2626');r(-20,-24,36,4,'#facc15');r(-22,-15,42,3,'#2563eb');
  for(let x=-18;x<16;x+=8)r(x,-21,4,6,'#fde047');
  // 车头大灯与小丑喇叭
  r(18,-21,5,5,st==='carWind'&&frame%4<2?'#fff':'#fef08a');
  r(16,-25,4,3,'#ef4444');r(20,-26,3,4,'#facc15');
  // 前后大轮子
  for(const wx of[-13,12]){
    ell(wx,-6,6,6,'#111827');ell(wx,-6,3,3,'#facc15');
    r(wx-(spin?3:0),-6-(spin?0:3),spin?6:1,spin?1:6,'#dc2626');
  }
  ctx.restore();
}
function drawMonkey(e){
  // 猴子：棕毛、卷尾、明显红屁股，扣屁眼放屁攻击
  const st=e.state,walking=Math.abs(e.vx)>.1&&e.y>=GY-1,step=walking?Math.floor((frame+e.seed)/6)%2:0;
  const scratch=st==='scratchWind';
  // 卷曲长尾
  r(-11,-14,4,2,'#78350f');r(-13,-18,2,5,'#78350f');r(-12,-20,4,2,'#78350f');
  // 红屁股（突出绘制）
  ell(-6,-9,4,4,'#f87171');r(-8,-10,2,2,'#ef4444');
  // 腿
  r(-6,-7-(step?2:0),3,7,'#78350f');r(2,-7-(!step?2:0),3,7,'#78350f');
  // 身体与浅色肚皮
  ell(0,-12,7,6,'#92400e');ell(2,-11,4,4,'#fde68a');
  // 猴头与大耳朵
  r(-4,-24,9,8,'#92400e');r(-2,-22,7,6,'#fde68a');
  r(-6,-22,3,3,'#92400e');r(-5,-21,1,1,'#fbcfe8');r(4,-22,3,3,'#92400e');
  r(2,-21,2,2,'#111');r(2,-18,3,1,'#7c2d12');
  // 手臂（扣屁股动作！）
  if(scratch){
    const wig=frame%6<3?1:-1;
    r(-9,-12+wig,6,3,'#92400e');r(-10,-11+wig,3,3,'#fde68a');
  }else{r(4,-15,4,6,'#92400e');r(4,-10,3,2,'#fde68a');}
}
function drawElephant(e){
  // 大象：灰胖巨兽、大耳朵、长鼻子、白象牙、马戏团红毯；抱猪时伸鼻拥抱
  const st=e.state,walking=Math.abs(e.vx)>.1&&e.y>=GY-1,step=walking?Math.floor((frame+e.seed)/9)%2:0;
  const hug=st==='hugPig',atk=st==='attack'||st==='windup';
  // 粗壮象腿
  r(-15,-12-(step?2:0),7,12,'#64748b');r(-15,-2-(step?2:0),7,2,'#cbd5e1');
  r(4,-12-(!step?2:0),7,12,'#64748b');r(4,-2-(!step?2:0),7,2,'#cbd5e1');
  // 尾巴
  r(-19,-22,3,8,'#64748b');
  // 巨大象身 + 马戏团红金鞍毯
  ell(-2,-21,17,12,'#64748b');ell(-2,-22,16,11,'#94a3b8');
  r(-11,-32,16,10,'#dc2626');r(-11,-23,16,2,'#facc15');r(-5,-30,4,5,'#facc15');
  // 象头 + 招风大耳 + 小马戏帽
  ell(12,-27,9,8,'#94a3b8');ell(5,-26,5,7,'#64748b');ell(5,-26,3,5,'#fda4af');
  r(10,-38,6,4,'#facc15');r(9,-35,8,2,'#dc2626');
  r(15,-29,2,2,'#111');
  // 白象牙
  r(18,-23,6,2,'#f8fafc');r(22,-24,3,2,'#fff');
  // 长象鼻（拥抱猪 / 攻击 / 平时）
  if(hug){
    r(18,-25,9,4,'#94a3b8');r(24,-22,4,10,'#94a3b8');r(17,-14,9,4,'#64748b');
    r(10,-16,12,5,'#94a3b8');
  }else if(atk){
    r(18,-31,11,4,'#94a3b8');r(26,-35,4,6,'#94a3b8');
  }else{
    r(19,-25,5,11,'#94a3b8');r(22,-16,4,3,'#94a3b8');
  }
}
function drawPig(e){
  // 猪：圆滚滚粉红小猪，无战斗力，被大象抱住时害羞
  const walking=Math.abs(e.vx)>.1&&e.y>=GY-1,step=walking?Math.floor((frame+e.seed)/7)%2:0;
  r(-11,-11,3,2,'#f472b6');r(-12,-13,2,2,'#f472b6');
  r(-7,-5-(step?1:0),3,5,'#f472b6');r(4,-5-(!step?1:0),3,5,'#f472b6');
  r(-7,-1,3,1,'#701a75');r(4,-1,3,1,'#701a75');
  ell(0,-10,10,7,'#f472b6');ell(0,-11,9,6,'#f9a8d4');r(-3,-14,5,2,'#fbcfe8');
  // 猪耳、猪眼与猪鼻子
  r(3,-17,4,3,'#f472b6');r(6,-13,2,2,'#111');
  r(9,-11,4,5,'#f472b6');r(10,-10,1,2,'#831843');r(12,-10,1,2,'#831843');
  if(e.hugged>0){r(4,-10,2,1,'#ef4444');}
}
const STONES=['#a855f7','#38bdf8','#ef4444','#f97316','#22c55e','#facc15'];
function drawGauntlet(x,y,up){
  // 无限手套（带六颗闪烁无限宝石）
  r(x,y,8,10,'#ca8a04');r(x+1,y+1,6,8,'#facc15');r(x+1,y+(up?0:8),6,2,'#eab308');
  const pts=up?[[1,1],[3,1],[5,1],[2,3],[4,3],[3,5]]:[[1,3],[3,3],[5,3],[2,5],[4,5],[3,7]];
  pts.forEach((pt,i)=>r(x+pt[0],y+pt[1],2,2,((frame>>2)+i)%6===0?'#fff':STONES[i]));
}
function drawGauntletDrop(x,y){
  ell(x,y,8,2,'rgba(0,0,0,.35)');
  r(x-6,y-7,12,7,'#ca8a04');r(x-5,y-6,10,5,'#facc15');r(x+4,y-5,3,3,'#eab308');
  STONES.forEach((c,i)=>r(x-4+(i%3)*3,y-5+((i/3)|0)*2,2,2,((frame>>3)+i)%6===0?'#fff':c));
}
function drawThanos(e){
  // 灭霸：魁梧紫色泰坦、金蓝战甲、沟壑下巴、六宝石无限手套
  const st=e.state,walking=Math.abs(e.vx)>.1&&e.y>=GY-1,step=walking?Math.floor((frame+e.seed)/8)%2:0;
  const shiv=e.stomachAche?Math.round(Math.sin(frame*1.8)*2):0;
  const raise=e.snapPose||st==='spaceWind'||st==='spaceFire'||st==='infinityWind'||st==='timeWind'||st==='slamWind';
  const beam=st==='powerWind'||st==='powerFire'||st==='realityWind'||st==='infinityFire'||st==='punch'||st==='grabWind'||st==='grabLunge'||st==='grabHold';
  const skin=e.stomachAche?'#65a30d':'#7e22ce',skinHi=e.stomachAche?'#84cc16':'#9333ea',chin=e.stomachAche?'#3f6212':'#581c87';
  ctx.save();ctx.translate(shiv,0);
  // 金甲重靴与双腿
  const lx=e.stomachAche?-6:-10,rx=e.stomachAche?0:3;
  r(lx,-14-(walking&&step?2:0),7,8,'#312e81');r(lx-1,-7-(walking&&step?2:0),8,7,'#ca8a04');r(lx,-6-(walking&&step?2:0),6,3,'#facc15');
  r(rx,-14-(walking&&!step?2:0),7,8,'#312e81');r(rx-1,-7-(walking&&!step?2:0),8,7,'#ca8a04');r(rx,-6-(walking&&!step?2:0),6,3,'#facc15');
  // 宽阔蓝金泰坦战甲胸膛 + 大金肩甲
  r(-13,-35,26,22,'#1e1b4b');r(-11,-34,22,19,'#ca8a04');r(-9,-33,18,16,'#facc15');
  r(-4,-31,8,12,'#1e1b4b');r(-2,-30,4,10,'#eab308');
  r(-17,-36,7,9,'#ca8a04');r(-16,-35,5,6,'#facc15');
  r(10,-36,7,9,'#ca8a04');r(11,-35,5,6,'#facc15');
  r(-12,-16,24,3,'#a16207');r(-3,-16,6,3,'#38bdf8');
  // 若被钢铁侠战甲套住：红金钢铁侠战甲紧锁躯干与胸口反应堆！
  if(e.armoredTrap){
    r(-15,-36,30,23,'#dc2626');r(-13,-34,26,18,'#991b1b');r(-10,-33,20,14,'#dc2626');
    r(-16,-36,6,8,'#facc15');r(10,-36,6,8,'#facc15');
    r(-5,-30,10,8,'#facc15');r(-3,-28,6,4,'#38bdf8');r(-1,-27,2,2,'#fff');
    r(-12,-16,24,4,'#facc15');r(-4,-15,8,2,'#38bdf8');
  }
  // 后手臂
  if(e.stomachAche){r(-14,-27,6,10,skin);r(-10,-20,8,5,skinHi);}
  else if(e.armoredTrap){const w=frame%8<4?-2:2;r(-18,-31+w,5,10,'#dc2626');r(-18,-22+w,5,4,'#facc15');}
  else r(-17,-28,5,13,skin);
  // 紫色大光头与标志性纵纹下巴
  r(-6,-47,13,12,skin);r(-5,-46,11,9,skinHi);r(-4,-48,9,2,skinHi);
  r(-4,-37,9,2,chin);r(-3,-38,1,3,chin);r(0,-38,1,3,chin);r(3,-38,1,3,chin);
  // 眉毛与眼睛表情
  if(e.heartEyes){
    // 双眼冒爱心！
    const hb=frame%12<6?0:-1;
    for(const ex of[-3,2]){
      r(ex-1,-45+hb,2,2,'#ec4899');r(ex+1,-45+hb,2,2,'#ec4899');
      r(ex-1,-44+hb,4,2,'#f43f5e');r(ex,-42+hb,2,2,'#f43f5e');r(ex,-44+hb,1,1,'#fbcfe8');
    }
    r(-2,-39,6,2,'#f472b6');r(-1,-39,4,1,'#fff');
  }else if(e.excited){
    r(-3,-44,3,3,'#fff');r(-2,-43,1,1,'#facc15');r(2,-44,3,3,'#fff');r(3,-43,1,1,'#facc15');
    r(-2,-39,6,2,'#fff');
  }else if(e.armoredTrap){
    r(-4,-45,4,1,'#111');r(2,-45,4,1,'#111');
    r(-3,-43,2,2,'#111');r(3,-43,2,2,'#111');
    r(-3,-41,2,4,'#38bdf8');r(3,-41,2,4,'#38bdf8');
    r(-2,-39,5,2,'#111');
  }else if(e.stomachAche){
    r(-4,-44,4,2,'#111');r(2,-44,4,2,'#111');r(-2,-40,6,2,'#111');
    r(-7,-45,2,3,'#38bdf8');
  }else{
    r(-4,-45,10,2,chin);
    r(-2,-43,3,2,'#fef08a');r(3,-43,3,2,'#fef08a');
    r(-1,-40,5,1,'#111');
  }
  // 前手臂与无限手套
  if(e.stomachAche){
    r(8,-27,6,10,skin);r(2,-20,9,5,skinHi);
  }else if(e.armoredTrap){
    const w=frame%8<4?2:-2;r(13,-31+w,5,10,'#dc2626');r(13,-22+w,5,4,'#facc15');
  }else if(raise){
    r(11,-46,6,16,skin);
    if(!e.noGauntlet){drawGauntlet(10,-55,true);
      if(e.snapPose||st==='infinityWind'){ell(14,-53,7+(frame%4),7+(frame%4),'rgba(253,224,71,.35)');}}
    else r(11,-52,6,6,skinHi);
  }else if(beam){
    r(11,-30,11,6,skin);
    if(!e.noGauntlet)drawGauntlet(21,-32,false);else r(21,-30,6,6,skinHi);
  }else{
    const sw=walking?(step?1:-1):0;r(12+sw,-29,6,11,skin);
    if(!e.noGauntlet)drawGauntlet(11+sw,-20,false);else r(12+sw,-19,6,6,skinHi);
  }
  // 二阶段六宝石环绕光环
  if(e.phase2&&!e.dead&&!e.noGauntlet&&!e.armoredTrap){
    STONES.forEach((c,i)=>{const a=frame*.07+i*Math.PI/3;const ox=Math.cos(a)*26,oy=-28+Math.sin(a)*16;
      r(ox-2,oy-2,4,4,c);r(ox-1,oy-1,2,2,'#fff');});
  }
  ctx.restore();
}
function drawRaccoon(x,y,face,pose){
  // 小浣熊（未来重要伙伴）：条纹蓬松大尾巴 + 黑眼罩 + 战术背心
  ctx.save();ctx.translate(Math.round(x),Math.round(y));
  ell(0,0,9,2,'rgba(0,0,0,.32)');
  ctx.scale(face||1,1);
  const run=pose==='run',step=run?Math.floor(frame/5)%2:0;
  const wag=Math.round(Math.sin(frame/7)*1.5);
  // 蓬松灰黑条纹尾巴
  r(-14,-10+wag,8,4,'#64748b');r(-12,-10+wag,2,4,'#1e293b');r(-8,-10+wag,2,4,'#1e293b');r(-15,-12+wag,4,3,'#94a3b8');
  // 短腿
  r(-5,-6-(step?2:0),3,6,'#475569');r(2,-6-(!step?2:0),3,6,'#475569');
  // 身体与橙棕战术马甲
  ell(0,-11,6,6,'#64748b');r(-5,-15,10,9,'#ea580c');r(-4,-14,8,7,'#f97316');r(-5,-9,10,2,'#1e293b');r(-1,-9,2,2,'#cbd5e1');
  // 浣熊头 + 尖耳 + 白脸颊 + 标志黑眼罩
  r(-5,-24,11,9,'#64748b');r(-4,-25,9,2,'#94a3b8');
  r(-6,-27,3,4,'#475569');r(-5,-26,1,2,'#e2e8f0');r(3,-27,3,4,'#475569');r(4,-26,1,2,'#e2e8f0');
  r(-4,-20,10,5,'#f8fafc');
  r(-4,-22,10,3,'#111827');r(-2,-21,2,2,'#fff');r(-1,-21,1,1,'#111');r(3,-21,2,2,'#fff');r(4,-21,1,1,'#111');
  r(5,-19,2,2,'#111');
  // 手臂动作
  if(pose==='cheer'){r(-8,-22,3,8,'#64748b');r(6,-22,3,8,'#64748b');r(7,-24,2,2,'#facc15');}
  else if(pose==='talk'){const w=frame%10<5?-2:0;r(5,-16+w,6,3,'#64748b');r(10,-17+w,2,3,'#475569');}
  else{r(4,-14,3,6,'#64748b');}
  ctx.restore();
  if(pose==='sweat'){r(x+(face>0?-7:5),y-28,2,4,'#38bdf8');r(x+(face>0?-7:5),y-25,2,1,'#e0f2fe');}
}
function drawStrange(x,y,face,pose,portalT){
  // 奇异博士：旋转金光传送门 + 红斗篷 + 蓝法袍 + 绿光时间宝石法阵
  ctx.save();ctx.translate(Math.round(x),Math.round(y));
  if(portalT>0){
    const pr=22*Math.sin(Math.min(1,(40-portalT)/12)*Math.PI/2);
    ctx.strokeStyle='#f59e0b';ctx.lineWidth=2.5;ctx.beginPath();ctx.ellipse(0,-24,pr*.55,pr,0,0,Math.PI*2);ctx.stroke();
    ctx.strokeStyle='#fde047';ctx.lineWidth=1;ctx.beginPath();ctx.ellipse(0,-24,pr*.42,pr*.82,0,0,Math.PI*2);ctx.stroke();
  }
  const dy=pose==='time'?-4+Math.round(Math.sin(frame/7)*2):0;
  ell(0,0,10,2,'rgba(0,0,0,.32)');
  ctx.translate(0,dy);ctx.scale(face||1,1);
  // 飘浮红色魔浮斗篷与高立领
  r(-11,-34,14,27,'#b91c1c');r(-10,-33,10,24,'#dc2626');r(-9,-39,5,7,'#dc2626');r(-9,-39,5,1,'#facc15');
  // 蓝色法师袍与阿戈摩托之眼
  r(-4,-11,4,11,'#1e293b');r(1,-11,4,11,'#1e293b');
  r(-6,-28,12,19,'#1e3a8a');r(-5,-27,10,16,'#1d4ed8');r(-6,-14,12,2,'#78350f');
  r(-1,-24,4,4,'#facc15');r(0,-23,2,2,'#22c55e');
  // 头部、鬓角白发与山羊胡
  r(-4,-37,9,9,'#f1c27d');r(-5,-39,11,4,'#111827');r(-5,-36,2,3,'#e2e8f0');r(4,-36,2,2,'#e2e8f0');
  r(2,-34,2,2,'#111');r(1,-30,4,2,'#1f2937');
  // 手臂与绿色时间宝石法阵
  if(pose==='time'){
    r(5,-26,10,3,'#1d4ed8');r(14,-27,3,4,'#f1c27d');
    const mx=18,my=-25;
    ctx.strokeStyle='#22c55e';ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(mx,my,10,0,Math.PI*2);ctx.stroke();
    ctx.strokeStyle='#86efac';ctx.lineWidth=1;ctx.beginPath();ctx.arc(mx,my,6,0,Math.PI*2);ctx.stroke();
    r(mx-2,my-2,4,4,'#4ade80');r(mx-1,my-1,2,2,'#fff');
  }else{r(4,-26,4,10,'#1d4ed8');r(4,-16,3,3,'#f1c27d');}
  ctx.restore();
  if(pose==='sweat'){r(x-8,y-42+dy,2,4,'#38bdf8');r(x-8,y-39+dy,2,1,'#e0f2fe');}
}
function drawIronMan(x,y,face,pose,suitOff){
  // 钢铁侠（红金战衣 / 战甲飞出后的托尼本体）
  ctx.save();ctx.translate(Math.round(x),Math.round(y));
  if(y<GY-2)ell(0,GY-y,9,2,'rgba(0,0,0,.22)');else ell(0,0,9,2,'rgba(0,0,0,.32)');
  ctx.scale(face||1,1);
  if(suitOff){
    // 战甲飞走后：托尼·斯塔克黑衣本体 + 发光方舟反应堆
    r(-5,-12,4,12,'#111827');r(1,-12,4,12,'#111827');
    r(-6,-28,12,17,'#1f2937');r(-1,-24,4,4,'#38bdf8');r(0,-23,2,2,'#fff');
    r(-4,-37,9,9,'#f1c27d');r(-5,-39,10,4,'#1c1917');r(1,-34,5,2,'#111');r(1,-30,4,2,'#1c1917');
    r(4,-26,4,10,'#1f2937');r(4,-16,3,3,'#f1c27d');
  }else{
    // 全装红金战甲
    const fly=pose==='fly'||pose==='command';
    if(fly){r(-5,-2,4,5,'#38bdf8');r(-4,-1,2,4,'#fff');r(1,-2,4,5,'#38bdf8');r(2,-1,2,4,'#fff');}
    r(-5,-12,4,12,'#dc2626');r(-5,-9,4,3,'#facc15');r(1,-12,4,12,'#dc2626');r(1,-9,4,3,'#facc15');
    r(-6,-28,12,17,'#dc2626');r(-5,-27,10,7,'#991b1b');r(-4,-26,8,5,'#dc2626');
    r(-2,-25,4,4,'#38bdf8');r(-1,-24,2,2,'#fff');r(-6,-15,12,2,'#facc15');
    // 红金头盔 + 发光青色护目缝
    r(-5,-38,10,10,'#dc2626');r(-3,-36,7,7,'#facc15');r(-1,-34,2,2,'#38bdf8');r(3,-34,2,2,'#38bdf8');r(0,-30,4,1,'#991b1b');
    if(pose==='command'){r(5,-26,11,4,'#dc2626');r(10,-26,4,4,'#facc15');r(16,-26,3,3,'#38bdf8');}
    else if(pose==='cheer'){r(-9,-34,4,10,'#dc2626');r(6,-35,4,11,'#dc2626');r(6,-37,4,3,'#facc15');}
    else{r(5,-26,4,11,'#dc2626');r(5,-21,4,3,'#facc15');}
  }
  ctx.restore();
  if(pose==='sweat'){r(x+7,y-41,2,4,'#38bdf8');r(x+7,y-38,2,1,'#e0f2fe');}
}
function drawFlyingSuit(x,y){
  // 飞出去套灭霸的空战甲！
  ctx.save();ctx.translate(Math.round(x),Math.round(y));
  r(-18,-5,10,10,'#38bdf8');r(-14,-3,6,6,'#fff');
  r(-10,-7,18,14,'#dc2626');r(-8,-5,14,10,'#facc15');r(-2,-3,6,6,'#dc2626');
  r(0,-2,4,4,'#38bdf8');r(8,-6,7,12,'#dc2626');r(10,-4,4,8,'#facc15');
  ctx.restore();
}
function drawRDJ(e){
  // 复仇者联盟5毁灭博士（超胖版 RDJ）；巨型化仅缩放 scale，揭面具后露出托尼脸
  const st=e.state,walking=Math.abs(e.vx||0)>.1&&e.y>=GY-1,step=walking?Math.floor((frame+(e.seed||0))/8)%2:0;
  const cast=st==='doomOrbWind'||st==='doomHomeWind'||st==='doomShieldWind'||st==='doomCircleWind'||st==='doomFireWind'||st==='doomPillarWind';
  const atk=st==='punch'||st==='charging',billow=walking||cast?Math.round(Math.sin(frame/5)*2):0;
  // 深墨绿毁灭博士破损披风
  r(-19-billow,-36,12,30,'#064e3b');r(-17-billow,-34,9,27,'#047857');r(-20-billow,-16,8,10,'#065f46');
  // 粗壮暗钢护腿与墨绿短靴
  const leg=(x,l)=>{r(x,-11-l,8,6,'#334155');r(x-1,-5-l,10,5,'#475569');r(x-1,-2-l,10,2,'#1e293b');};
  leg(-11,walking&&step?2:0);leg(3,walking&&!step?2:0);
  ctx.save();ctx.translate(0,walking&&step?-1:0);
  // 后手臂
  if(cast){r(-18,-36,6,14,'#047857');ell(-16,-39,4,4,'#4ade80');}else r(-18,-25,6,11,'#047857');
  // 超胖大肚子：暗绿外袍 + 银钢胸甲 + 金绿宝石腰扣
  ell(0,-20,19,14,'#064e3b');ell(0,-20,18,13,'#047857');
  ell(2,-21,13,10,'#64748b');ell(3,-22,11,8,'#94a3b8');r(-2,-29,10,3,'#cbd5e1');
  r(-13,-31,6,8,'#15803d');r(8,-31,6,8,'#15803d');r(-4,-28,3,3,'#facc15');r(4,-28,3,3,'#facc15');
  r(-10,-11,22,3,'#1e293b');r(0,-12,6,5,'#facc15');r(1,-11,4,3,'#22c55e');
  // 兜帽 + 金属毁灭博士面具（揭面具后为托尼脸）
  const hx=2,hy=-37;
  r(hx-9,hy-9,18,15,'#064e3b');r(hx-8,hy-10,16,4,'#047857');
  if(e.maskOff){
    r(hx-5,hy-5,11,10,'#f1c27d');r(hx-6,hy-7,13,4,'#1c1917');
    r(hx-2,hy-2,2,2,'#111');r(hx+3,hy-2,2,2,'#111');
    r(hx-1,hy+2,6,2,'#1c1917');r(hx+1,hy+4,3,1,'#1c1917');
  }else{
    r(hx-6,hy-5,13,11,'#64748b');r(hx-5,hy-4,11,9,'#94a3b8');r(hx-4,hy-4,9,2,'#cbd5e1');
    r(hx-3,hy-1,4,2,'#111');r(hx-2,hy-1,3,1,'#4ade80');
    r(hx+2,hy-1,4,2,'#111');r(hx+3,hy-1,3,1,'#4ade80');
    r(hx-2,hy+3,8,2,'#334155');for(let i=0;i<4;i++)r(hx-1+i*2,hy+3,1,2,'#cbd5e1');
  }
  // 前手臂与绿色魔法/火焰掌心
  if(cast){
    r(12,-28,12,6,'#64748b');r(22,-29,6,8,'#94a3b8');
    ell(29,-25,5+(frame%3),5+(frame%3),'rgba(34,197,94,.5)');ell(29,-25,3,3,'#bbf7d0');
  }else if(atk){
    r(12,-25,14,6,'#64748b');r(24,-27,8,9,'#cbd5e1');
  }else{
    const sw=walking?(step?1:-1):0;r(13+sw,-24,6,11,'#64748b');r(13+sw,-14,6,4,'#94a3b8');
  }
  ctx.restore();
}
function drawDoomMaskDrop(x,y){
  ell(x,y,7,2,'rgba(0,0,0,.35)');
  r(x-5,y-8,10,8,'#64748b');r(x-4,y-7,8,6,'#94a3b8');r(x-3,y-5,2,1,'#111');r(x+1,y-5,2,1,'#111');r(x-2,y-2,5,2,'#334155');
}
function drawEnemy(e){
  const d=e.def,sx=Math.round(e.x-camX),sy=Math.round(e.y);if(sx<-110||sx>W+110)return;
  if(e.dead&&e.t<30&&Math.floor(e.t/3)%2)return;
  ctx.save();ctx.translate(sx,sy);ell(0,GY-e.y,d.w/2+2,Math.max(2,Math.round(d.w/18)),'rgba(0,0,0,.3)');
  if(e.state==='teleWind'&&frame%4<2){ctx.restore();return;}
  if(e.state==='timeWind'){
    ctx.strokeStyle='#22c55e';ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(0,-30,22+Math.sin(frame*.5)*3,0,Math.PI*2);ctx.stroke();
    ctx.strokeStyle='#86efac';ctx.lineWidth=1;ctx.beginPath();ctx.arc(0,-30,14,0,Math.PI*2);ctx.stroke();
  }
  if(e.state==='powerFire'&&!e.dead){
    const bx0=e.face>0?20:-sx-10,bw=e.face>0?(W-sx+10-20):(sx+10-20);
    r(bx0,-28,bw,18,'rgba(147,51,234,.45)');r(bx0,-25,bw,12,'#a855f7');r(bx0,-22,bw,6,'#f0abfc');r(bx0,-20,bw,2,'#fff');
  }
  if(e.tentLen>0){const sc=e.scale||d.scale||1;for(let x=0;x<e.tentLen;x+=6){const yy=-8+Math.sin(x/8+frame/2)*1.5;r(e.face*x-3,yy,7,7,'#6b7280');r(e.face*x-1,yy+2,3,3,'#4b5563');}r(e.face*e.tentLen-4,-12,9,12,'#9ca3af');r(e.face*(e.tentLen+4)-2,-13,4,3,'#d1d5db');r(e.face*(e.tentLen+4)-2,-3,4,3,'#d1d5db');}
  if((e.state==='pistolWind'||e.state==='pistolFanWind')&&!e.dead&&frame%4<2){
    ctx.strokeStyle='rgba(239,68,68,.55)';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(e.face*18,-32);ctx.lineTo(player.x-camX-sx,player.y-20-sy);ctx.stroke();}
  if(e.dead)ctx.rotate(-e.face*Math.PI/2);
  const sc=e.scale||d.scale||1;ctx.scale(e.face*sc,sc);
  FLASH=e.flash>2&&!e.dead;
  if((e.state==='chargeWind'||e.state==='shootWind'||e.state==='tentWind'||e.state==='sauceWind'||e.state==='sprayWind'||e.state==='rainWind'||e.state==='pistolWind'||e.state==='pistolFanWind'||e.state==='grabWind'||e.state==='drinkWind'||e.state==='drinkSpreadWind'||e.state==='carWind'||e.state==='healWind'||e.state==='scratchWind'||e.state==='powerWind'||e.state==='spaceWind'||e.state==='realityWind'||e.state==='slamWind'||e.state==='timeWind'||e.state==='infinityWind'||e.state==='doomOrbWind'||e.state==='doomHomeWind'||e.state==='doomShieldWind'||e.state==='doomCircleWind'||e.state==='doomFireWind'||e.state==='doomPillarWind')&&frame%6<3)FLASH=true;
  if(d.draw==='drone')drawDrone(e);else if(d.draw==='joker')drawJoker(e);else if(d.draw==='narrator')drawNarrator(e);else if(d.draw==='wang')drawWang(e);
  else if(d.draw==='pastor')drawPastor(e);else if(d.draw==='clowncar')drawClownCar(e);else if(d.draw==='monkey')drawMonkey(e);else if(d.draw==='elephant')drawElephant(e);else if(d.draw==='pig')drawPig(e);
  else if(d.draw==='thanos')drawThanos(e);else if(d.draw==='rdj')drawRDJ(e);
  else drawHuman(e);
  FLASH=false;
  if(e.shieldT>0&&!e.dead){
    ctx.strokeStyle=frame%8<4?'#4ade80':'#bbf7d0';ctx.lineWidth=2;ctx.fillStyle='rgba(34,197,94,.18)';
    ctx.beginPath();ctx.arc(0,-22,26,0,Math.PI*2);ctx.fill();ctx.stroke();
    ctx.strokeStyle='#86efac';ctx.lineWidth=1;ctx.beginPath();ctx.arc(0,-22,20,frame*.1,frame*.1+Math.PI*1.3);ctx.stroke();
  }
  if(e.webbed>0&&(e.state==='hurt'||d.boss)){
    if(d.boss){for(let i=0;i<5;i++)r(-15,-46+i*10,30,1,'#f1f5f9');r(-13,-48,1,46,'#f1f5f9');r(12,-48,1,46,'#f1f5f9');r(0,-48,1,46,'#e2e8f0');}
    else{for(let i=0;i<4;i++)r(-8,-28+i*7,16,1,'#f1f5f9');r(-7,-30,1,28,'#f1f5f9');r(6,-30,1,28,'#f1f5f9');r(-1,-30,1,28,'#e2e8f0');}
  }
  ctx.restore();
  if(!e.dead){
    if(e.webbed>0&&d.boss){txt('粘住! '+(e.webbed/60).toFixed(1)+'s',sx,sy-d.h-10,8,'#bae6fd');}
    if(e.poopT>0){
      ctx.strokeStyle='#22c55e';ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(sx,sy-d.h*.5,22,0,Math.PI*2*(e.poopT/120));ctx.stroke();
      txt('拉裤兜! '+(e.poopT/60).toFixed(1)+'s',sx,sy-d.h-18,8,'#a3e635');
    }
    if(e.weakStacks>0||e.sockVulnT>0){
      const tags=[];if(e.weakStacks>0)tags.push('弱化×'+e.weakStacks);if(e.sockVulnT>0)tags.push('易伤+60%');
      txt(tags.join(' · '),sx,sy-d.h-(e.sayT>0?24:9),6.8,'#f472b6');
      if(frame%12===0)parts.push({x:e.x+(Math.random()-.5)*22,y:e.y-d.h*.75,vx:0,vy:-.6,g:0,life:16,c:'#f472b6',s:2});
    }
    if(e.state==='windup'||e.state.endsWith('Wind'))txt('!',sx,sy-d.h-8,11,'#ff3b3b');
    if(e.state==='dizzy')for(let i=0;i<3;i++){const a=frame/8+i*2.1;r(sx+Math.cos(a)*12-1,sy-d.h-4+Math.sin(a)*3,3,3,'#ffd60a');}
    if(e.sayT>0)txt(e.phase2&&d.quote2?d.quote2:d.quote,clamp(sx,75,W-75),sy-d.h-14,8,'#fff');
    if(d.animal){const bw=28;r(sx-bw/2-1,sy-d.h-10,bw+2,4,'rgba(0,0,0,.65)');r(sx-bw/2,sy-d.h-9,bw*Math.max(0,e.hp)/e.maxhp,2,'#4ade80');
      txt(d.name,sx,sy-d.h-15,6,'#fff');}
    if(e.type==='elephant'&&e.state==='hugPig')txt('吃猪米',sx+e.face*10,sy-d.h-24,11,'#fde047');
    if(d.c&&d.c.bolt&&frame%5===0)parts.push({x:e.x+(Math.random()-.5)*26,y:e.y-Math.random()*d.h,vx:0,vy:0,g:0,life:4,c:'#fde047',s:2});
  }
}
function drawItem(it){const x=Math.round(it.x-camX),y=Math.round(it.y-2+Math.sin(frame/10+it.x)*1.5);if(x<-10||x>W+10)return;
  if(!it.noShadow)ell(x,GY,6,1,'rgba(0,0,0,.3)');
  if(it.type==='burger'){r(x-5,y-11,10,1,'#e08a1e');r(x-6,y-10,12,3,'#d97706');r(x-3,y-9,1,1,'#fff');r(x+2,y-10,1,1,'#fff');r(x,y-8,1,1,'#fff');
    r(x-7,y-7,14,1,'#22c55e');r(x-6,y-6,12,1,'#facc15');r(x-6,y-5,12,2,'#7c2d12');r(x-6,y-3,12,2,'#d97706');}
  else{r(x-3,y-11,6,11,'#dc2626');r(x-3,y-11,6,1,'#d1d5db');r(x-3,y-1,6,1,'#9ca3af');r(x-3,y-7,6,2,'#fff');r(x-2,y-10,1,8,'#f87171');}}
function drawProj(q){const x=q.x-camX,y=q.y;
  if(q.type==='web'){
    ctx.save();ctx.translate(Math.round(x),Math.round(y));ctx.rotate(Math.atan2(q.vy,q.vx));
    r(-14,-1,12,2,'#cbd5e1');r(-8,0,6,1,'#fff');r(-3,-2,6,4,'#fff');r(-1,-3,2,6,'#fff');r(2,-1,2,2,'#bae6fd');
    ctx.restore();}
  else if(q.type==='zako'){
    ell(x,y,8,7,'rgba(244,114,182,.35)');
    r(x-4,y-3,3,3,'#ec4899');r(x+1,y-3,3,3,'#ec4899');r(x-4,y-1,8,3,'#f43f5e');r(x-2,y+2,4,2,'#f43f5e');r(x-1,y-2,2,2,'#fbcfe8');
    txt('杂口',x,y-8,5.8,'#fbcfe8');
    if(frame%3===0)parts.push({x:q.x,y:q.y,vx:0,vy:-.3,g:0,life:10,c:'#f472b6',s:2});}
  else if(q.type==='lightning'){
    ctx.save();ctx.translate(Math.round(x),Math.round(y));ctx.rotate(Math.atan2(q.vy,q.vx));
    r(-10,-3,20,6,'rgba(56,189,248,.42)');
    ctx.strokeStyle='#38bdf8';ctx.lineWidth=2.6;ctx.beginPath();ctx.moveTo(-10,0);ctx.lineTo(-4,-3);ctx.lineTo(1,3);ctx.lineTo(6,-2);ctx.lineTo(11,0);ctx.stroke();
    ctx.strokeStyle='#fff';ctx.lineWidth=1.2;ctx.beginPath();ctx.moveTo(-10,0);ctx.lineTo(-4,-3);ctx.lineTo(1,3);ctx.lineTo(6,-2);ctx.lineTo(11,0);ctx.stroke();
    ctx.restore();
    if(frame%2===0)parts.push({x:q.x-q.vx*.4,y:q.y-q.vy*.4,vx:0,vy:0,g:0,life:7,c:frame%4?'#fde047':'#7dd3fc',s:2});}
  else if(q.type==='repulsor'){
    ctx.save();ctx.translate(Math.round(x),Math.round(y));ctx.rotate(Math.atan2(q.vy,q.vx));
    r(-9,-3,18,6,'rgba(56,189,248,.45)');r(-7,-2,15,4,'#38bdf8');r(-4,-1,11,2,'#fff');ctx.restore();
    if(frame%2===0)parts.push({x:q.x-q.vx*.5,y:q.y-q.vy*.5,vx:0,vy:0,g:0,life:7,c:'#7dd3fc',s:2});}
  else if(q.type==='magicBolt'){
    ell(x,y,5,5,'rgba(245,158,11,.45)');ell(x,y,3.5,3.5,'#f59e0b');ell(x,y,2,2,'#fef08a');r(x-1,y-1,2,2,'#fff');
    if(frame%2===0)parts.push({x:q.x-q.vx*.5,y:q.y-q.vy*.5,vx:0,vy:0,g:0,life:7,c:'#fde047',s:2});}
  else if(q.type==='bigOrb'){
    ell(x,y,12,12,'rgba(234,88,12,.38)');
    ctx.strokeStyle='#facc15';ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(x,y,10,frame*.2,frame*.2+Math.PI*1.5);ctx.stroke();
    ell(x,y,8,8,'#ea580c');ell(x,y,5.5,5.5,'#facc15');ell(x,y,3,3,'#fff');
    if(frame%2===0)parts.push({x:q.x+(Math.random()-.5)*12,y:q.y+(Math.random()-.5)*12,vx:-q.vx*.3,vy:-q.vy*.3,g:0,life:12,c:frame%4?'#f59e0b':'#fde047',s:2});}
  else if(q.type==='bullet'){
    if(q.reflected){ell(x,y,4,4,'rgba(253,224,71,.5)');}
    ctx.save();ctx.translate(Math.round(x),Math.round(y));ctx.rotate(Math.atan2(q.vy,q.vx));
    r(-3,-1,6,2,q.reflected?'#fff':'#ffef5a');r(-6,0,3,1,q.reflected?'#fde047':'#f97316');
    ctx.restore();}
  else if(q.type==='choco'){if(q.rain&&y<GY)ell(x,GY,5,1,'rgba(91,42,14,.65)');
    if(q.reflected)ell(x,y,6,5,'rgba(253,224,71,.55)');
    ell(x,y,5,4,'#4a1d0b');ell(x,y-1,3,3,'#7c3f16');r(x-2,y-2,2,1,'#d97706');
    if(frame%4===0)parts.push({x:q.x,y:q.y,vx:0,vy:.2,g:.05,life:8,c:q.reflected?'#fde047':'#6b2e13',s:2});}
  else if(q.type==='shibama'){
    if(q.reflected)ell(x,y,6,6,'rgba(253,224,71,.55)');
    r(x-3,y-5,6,8,'#15803d');r(x-2,y-4,4,6,'#4ade80');r(x-1,y-7,2,2,'#fff');r(x+1,y-8,1,3,'#facc15');
    if(frame%4===0)parts.push({x:q.x,y:q.y,vx:0,vy:.2,g:.05,life:8,c:'#4ade80',s:2});}
  else if(q.type==='fart'){
    ctx.globalAlpha=.75;ell(x,y,7,5,'#84cc16');ell(x-3,y-2,5,4,'#a3e635');ell(x+3,y+1,4,3,'#4d7c0f');ctx.globalAlpha=1;
    if(frame%4===0)parts.push({x:q.x+(Math.random()-.5)*8,y:q.y+(Math.random()-.5)*6,vx:0,vy:-.4,g:0,life:10,c:'#bef264',s:2});}
  else if(q.type==='potion'){
    ell(x,y,4,5,'#f472b6');ell(x,y+1,3,3,'#4ade80');r(x-1,y-6,2,2,'#fff');
    if(frame%3===0)parts.push({x:q.x,y:q.y,vx:0,vy:-.3,g:0,life:10,c:'#4ade80',s:2});}
  else if(q.type==='meteor'){
    if(q.reflected)ell(x,y,10,10,'rgba(253,224,71,.55)');
    ell(x,y,8,8,'#ea580c');ell(x,y,6,6,'#facc15');ell(x-1,y+1,5,5,'#572617');r(x-3,y-1,2,2,'#f97316');
    if(frame%2===0)parts.push({x:q.x-q.vx*2+(Math.random()-.5)*6,y:q.y-q.vy*2,vx:-q.vx*.3,vy:-.6,g:0,life:14,c:frame%4?'#f97316':'#fde047',s:3});}
  else if(q.type==='reality'){
    if(q.reflected)ell(x,y,7,7,'rgba(253,224,71,.55)');
    ctx.save();ctx.translate(Math.round(x),Math.round(y));ctx.rotate(Math.atan2(q.vy,q.vx));
    r(-7,-2,14,4,'#dc2626');r(-5,-1,10,2,'#fda4af');r(3,-1,4,2,'#fff');ctx.restore();
    if(frame%3===0)parts.push({x:q.x,y:q.y,vx:0,vy:0,g:0,life:8,c:'#ef4444',s:2});}
  else if(q.type==='shockwave'){
    if(q.reflected)ell(x,y,10,10,'rgba(253,224,71,.5)');
    r(x-7,y-12,14,14,'#ea580c');r(x-5,y-15,10,16,'#facc15');r(x-2,y-12,4,12,'#fff');
    if(frame%2===0)parts.push({x:q.x,y:GY-4,vx:-q.vx*.3,vy:-1.4,g:.08,life:12,c:'#fde047',s:2});}
  else if(q.type==='stone'){
    if(q.reflected)ell(x,y,8,8,'rgba(253,224,71,.55)');
    ell(x,y,6,6,q.c);ell(x,y,3,3,'#fff');
    if(frame%2===0)parts.push({x:q.x,y:q.y,vx:0,vy:0,g:0,life:10,c:q.c,s:2});}
  else if(q.type==='greenOrb'){
    if(q.reflected)ell(x,y,8,8,'rgba(253,224,71,.55)');
    ell(x,y,6.5,6.5,'rgba(34,197,94,.42)');ell(x,y,4.5,4.5,'#22c55e');ell(x,y,2.2,2.2,'#dcfce7');
    if(frame%2===0)parts.push({x:q.x-q.vx*.4,y:q.y-q.vy*.4,vx:0,vy:0,g:0,life:8,c:'#4ade80',s:2});}
  else if(q.type==='greenHoming'){
    ell(x,y,9,9,'rgba(34,197,94,.36)');
    ctx.strokeStyle='#a3e635';ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(x,y,7,frame*.25,frame*.25+Math.PI*1.4);ctx.stroke();
    ell(x,y,5,5,'#15803d');ell(x,y,3,3,'#4ade80');r(x-1,y-1,2,2,'#fff');
    if(frame%2===0)parts.push({x:q.x,y:q.y,vx:(Math.random()-.5)*.8,vy:-.4,g:0,life:10,c:'#a3e635',s:2});}
  else if(q.type==='greenFire'){
    if(q.reflected)ell(x,y,7,7,'rgba(253,224,71,.5)');
    ell(x,y,6,5,'#15803d');ell(x,y-1,4,4,'#22c55e');ell(x,y-2,2.5,2.5,'#bef264');
    if(frame%2===0)parts.push({x:q.x+(Math.random()-.5)*4,y:q.y,vx:0,vy:-1,g:0,life:10,c:'#4ade80',s:2});}
  else{if(q.reflected)ell(x,y,6,6,'rgba(253,224,71,.55)');ell(x,y,4,4,q.c);r(x-1,y-1,2,2,'#fff');if(frame%3===0)parts.push({x:q.x,y:q.y,vx:0,vy:0,g:0,life:6,c:q.reflected?'#fde047':q.c,s:2});}}

// ---------- 对战角色核心机制 ----------
function vsMakeF(cid,side){const C=VSC[cid];return{cid,side,x:side?236:84,y:GY,vx:0,vy:0,face:side?-1:1,hp:C.hp,maxhp:C.hp,energy:50,onGround:true,act:null,hurtT:0,inv:50,guard:false,guardT:0,blockT:0,rollT:0,rollCD:0,kcd:0,kcdMax:40,kcd2:0,jcd:0,cdMsgT:0,buf:{j:0,k:0,l:0,d:0},
  dead:false,deadT:0,koCounted:false,flying:false,flyAge:0,grabbedBy:-1,grab:null,peiT:0,shootT:0,shootAng:0,combo:0,comboT:0,bufJ:0,flash:0,tiny:false,giant:0,esc:0,tentLen:0,car:false,stone:0,
  st:{poison:0,pTick:0,root:0,weak:0,weakT:0,vuln:0,stun:0,slow:0,poop:0,charm:0}};}
function vsEv(...e){e=e.map(v=>typeof v==='number'?Math.round(v):v);vsDoEv(e);if(vs&&vs.role==='host'&&vs.mode==='online')vs.ev.push(e);}
function vsDoEv(e){const[k,a,b,c,d,f]=e;switch(k){
  case 'hit':sparks(a,b,c?12:6);SFX.hit(!!c);if(d)popText(String(d),a+(Math.random()-.5)*8,b-10,c?'#ffd60a':'#fff',c?10:8);break;
  case 'block':sparks(a,b,5,'#bae6fd');SFX.block();break;
  case 'parry':ring(a,b,26,'#fde047');sparks(a,b,10,'#fde047');SFX.parry();popText('完美弹反!',a,b-14,'#fde047',9);break;
  case 'txt':popText(a,b,c,d||'#fff',f||8);break;
  case 'sfx':if(SFX[a])SFX[a]();break;
  case 'boom':boom(a,b);SFX.boom();break;
  case 'ring':ring(a,b,c,d);break;
  case 'shake':shake=Math.max(shake,a);break;
  case 'flash':whiteT=Math.max(whiteT,a);break;
  case 'dust':dust(a,b,6);break;
  case 'splat':sparks(a,b,5,'#6b2e13');SFX.splat();break;
  case 'ko':boom(a,b);SFX.boom();popText('K.O.!',a,b-16,'#ffd60a',16);break;}}
function vsBox(f){const C=VSC[f.cid];let w=C.w,h=C.h;if(f.tiny){w=10;h=13;}else if(f.giant>0){w*=1.8;h*=1.9;}return{x:f.x-w/2,y:f.y-h,w,h};}
function vsVH(f){const C=VSC[f.cid];return(f.car?55:C.vh)*(f.tiny?.4:f.giant>0?1.9:1);}
function vsAct(f,o){if(o.id==='L')o.armor=true;f.act=Object.assign({t:0,dur:20,hit:false,an:'idle',mt:null,cb:0},o);f.guard=false;f.guardT=0;if(o.shootT)f.shootT=o.shootT;return f.act;}
// 命中结算：0未命中 1被防住 2被完美弹反 3命中
function vsHit(a,d,dmg,o){o=o||{};if(!d||d.dead)return 0;
  if(!o.force&&(d.inv>0||d.rollT>0))return 0;
  if(d.tiny&&o.high)return 0;
  const fx=o.fx!=null?o.fx:(a?a.x:d.x-d.face),push=Math.sign(d.x-fx)||-d.face;
  if(!o.unblock&&d.guard&&d.face===-push){
    if(d.guardT<=10){vsEv('parry',d.x+d.face*10,d.y-26);d.energy=Math.min(VS_EMAX,d.energy+12);if(!o.proj&&a&&!a.dead&&!a.giant&&!(a.act&&a.act.armor)){a.act=null;a.st.stun=Math.max(a.st.stun,30);}return 2;}
    d.energy-=Math.max(2,dmg*.7);d.blockT=12;d.vx=push*1.4;vsEv('block',d.x+d.face*10,d.y-24);
    if(d.energy<=0){d.energy=0;d.guard=false;d.guardT=0;d.st.stun=46;vsEv('txt','破防!',d.x,d.y-vsVH(d)-8,'#f87171',10);vsEv('sfx','shieldBreak');}
    return 1;}
  let m=1;if(a){if(a.st.weak>0)m*=1-a.st.weak*.06;if(a.giant>0)m*=1.35;}
  if(d.st.weak>0)m*=1+d.st.weak*.06;if(d.st.vuln>0)m*=1.35;if(d.giant>0)m*=.75;if(d.st.poop>0)m*=.5;
  if(!o.raw)dmg=Math.max(1,Math.round(dmg*m));
  d.hp-=dmg;d.flash=6;if(a&&a!==d)a.energy=Math.min(VS_EMAX,a.energy+dmg*(o.halfEn?.25:.5));d.energy=Math.min(VS_EMAX,d.energy+dmg*.3);
  const armor=d.giant>0||(d.act&&d.act.armor)||d.grabbedBy>=0;
  if(!armor&&!o.noStun){let stun=o.stun||14;if(VSC[d.cid].heavy)stun=Math.round(stun*.75);
    d.hurtT=stun;d.act=null;d.guard=false;d.guardT=0;if(o.kb!==0)d.vx=push*(o.kb||1.6);if(o.up){d.vy=-o.up;d.onGround=false;d.flying=false;}}
  if(o.root)d.st.root=Math.max(d.st.root,d.giant>0?Math.round(o.root*.45):o.root);
  if(o.slow)d.st.slow=Math.max(d.st.slow,o.slow);
  if(o.poison)d.st.poison=Math.max(d.st.poison,o.poison);
  if(o.weak){d.st.weak=Math.min(5,d.st.weak+o.weak);d.st.weakT=480;vsEv('txt','弱化×'+d.st.weak,d.x,d.y-vsVH(d)-16,'#f472b6',7);}
  vsEv('hit',d.x+push*12,d.y-vsVH(d)*.72,o.big?1:0,dmg);
  if(o.word)vsEv('txt',o.word,d.x,d.y-vsVH(d)-20,'#ffd60a',9);
  vs.hitstop=Math.max(vs.hitstop,o.big?5:2);
  if(d.hp<=0)vsKO(d,a);
  return 3;}
function vsRawDmg(a,d,dmg,label){if(!d||d.dead)return;d.hp-=dmg;d.flash=8;vsEv('hit',d.x,d.y-vsVH(d)*.6,1,dmg);if(label)vsEv('txt',label,d.x,d.y-vsVH(d)-12,'#a3e635',9);if(d.hp<=0)vsKO(d,a);}
function vsKO(d,a){if(d.dead)return;d.hp=0;d.dead=true;d.deadT=0;d.act=null;d.guard=false;d.flying=false;d.tiny=false;d.car=false;d.vy=-3.6;d.vx=(a&&a!==d?Math.sign(d.x-a.x):-d.face)*2.2||2.2;d.onGround=false;
  if(!d.koCounted){d.koCounted=true;vs.kos[1-d.side]++;vs.scores[1-d.side]+=1000;}
  if(d.grabbedBy>=0){const g=vs.f[d.grabbedBy];if(g)g.grab=null;d.grabbedBy=-1;}
  if(d.grab){const v=vs.f[1-d.side];if(v&&v.grabbedBy===d.side)v.grabbedBy=-1;d.grab=null;}
  vsEv('ko',d.x,d.y-30);vsEv('shake',10);vs.hitstop=20;}
function vsMeleeCheck(f,a,o,range,h,dmg,ho){if(a.hit||!o||o.dead)return 0;const g=f.giant>0?1.8:1;range*=g;const hh=(h||VSC[f.cid].h)*g;
  const box={x:f.face>0?f.x-4:f.x-range+4,y:f.y-hh,w:range,h:hh};
  if(overlap(box,vsBox(o))){const r=vsHit(f,o,dmg,ho||{});if(r>0)a.hit=true;return r;}return 0;}
function vsBeamHit(f,a,o,y0,y1,dmg,ho){if(a.hit||!o||o.dead)return;const b=vsBox(o),inX=f.face>0?b.x+b.w>f.x+10:b.x<f.x-10;
  if(inX&&b.y<y1&&b.y+b.h>y0){const r=vsHit(f,o,dmg,Object.assign({fx:f.x},ho));if(r>0)a.hit=true;}}
function vsShot(f,s,a){const tall=(f.giant>0?1.8:1)*(f.tiny?.35:1);
  const q={id:++vs.pid,side:f.side,type:s.type||'orb',c:s.c||'#fff',x:s.x!=null?s.x:f.x+f.face*(s.ox||14),y:s.y!=null?s.y:f.y-(s.oy||24)*tall,vx:s.vx!=null?s.vx:f.face*(s.sp||4),vy:s.vy||0,g:s.g||0,
    life:s.life||150,r:s.r||5,dmg:s.dmg||5,hit:s.hit||{},homing:s.homing||0,pud:s.pud||null,fall:!!s.fall,boom:!!s.boom,reflected:false};
  if(a&&a.aimY&&s.aim)q.vy=a.aimY*2.2;vs.projs.push(q);return q;}
function vsCanGrab(o){return o&&!o.dead&&o.inv<=0&&o.rollT<=0&&o.grabbedBy<0&&!o.grab&&!o.tiny&&o.giant<=0&&!(o.act&&o.act.id==='L')&&o.y>=GY-24;}
function vsGrab(f,o,g){f.grab=Object.assign({t:0,hits:0,cd:0},g);o.grabbedBy=f.side;o.act=null;o.guard=false;o.flying=false;o.esc=0;o.hurtT=0;f.act=null;vsEv('txt','抓住了!',o.x,o.y-vsVH(o)-8,'#fde047',9);vsEv('sfx','whip');}
function vsRelease(f,o,escaped){if(o){o.grabbedBy=-1;if(!o.dead){o.hurtT=escaped?0:18;o.vx=f.face*(escaped?1:2.6);o.vy=escaped?0:-2.5;o.onGround=escaped;o.inv=Math.max(o.inv,escaped?10:22);}}
  f.grab=null;if(escaped){f.st.stun=Math.max(f.st.stun,22);vsEv('txt','挣脱!',f.x,f.y-vsVH(f)-8,'#7dd3fc',9);}}
function vsGrabStep(f,o,i){const g=f.grab;g.t++;if(g.cd>0)g.cd--;if(!o||o.dead){f.grab=null;return;}
  const off=VSC[f.cid].w/2+VSC[o.cid].w/2-2;
  f.x=clamp(f.x,VS_L+(f.face<0?off:0),VS_R-(f.face>0?off:0));
  o.x=clamp(f.x+f.face*off,VS_L,VS_R);o.y=GY;o.vx=0;o.vy=0;o.face=f.face;f.vx=0;
  const hit=()=>{g.hits++;g.cd=7;f.peiT=8;vsHit(f,o,g.dmg,{unblock:true,force:true,noStun:true,halfEn:true,word:'赔!'});};
  if(g.mode==='mash'){if(i.p.punch&&g.cd<=0)hit();}else if(g.t%g.every===0)hit();
  if(!f.grab)return;
  if(o.esc>=(g.esc||10)){vsRelease(f,o,true);return;}
  if(g.hits>=g.max||g.t>=g.tmax)vsRelease(f,o,false);}
function vsCombo(f,dm,o){const n=dm.length;f.combo=f.comboT>0?(f.combo%n)+1:1;const k=f.combo-1,last=f.combo===n;
  const a0=o.a0||4,a1=(o.a1||9)+(last?2:0);
  return vsAct(f,{id:'J',kind:'mel',dur:(o.dur&&o.dur[k])||(last?22:16),a0,a1,range:o.range||32,dmg:dm[k],an:'windup',mt:'punch',cb:f.combo,lunge:o.lunge||1.2,chain:!last,
    ho:last?{kb:o.kb3||3,up:o.up3!=null?o.up3:2,big:true,stun:o.stun3||22}:{kb:1.2,stun:o.stun||14}});}
function vsUpper(f,dmg,h,word){return vsAct(f,{id:'J',kind:'mel',dur:20,a0:3,a1:11,range:30,dmg,an:'punch',mt:'upper',h:h||54,ho:{up:4.6,kb:1,stun:24,big:true,word},fn:(f,a)=>{if(a.t===1){f.tiny=false;if(f.onGround){f.vy=-4.3;f.onGround=false;}}}});}
function vsDoPound(f){const C=VSC[f.cid],nm={amj:'屁股砸!',dazhuan:'秘法坠星!',antman:'微缩下砸!',hulk:'浩克砸地!',gangdan:'战甲砸地!',raccoon:'扑地砸!',brute:'重锤砸地!',volt:'电击下砸!',octo:'触手砸地!',joker:'小丑砸地!',narrator:'高空踩踏!',wang:'西装砸地!',pastor:'牧师砸地!',thanos:'泰坦砸地!'}[C.id]||'下砸!';
  const dmg=C.heavy?15:13,rad=C.heavy?64:54;vsEv('txt',nm,f.x,f.y-vsVH(f)-18,'#fde047',8);vsEv('sfx','swing');
  return vsAct(f,{id:'D',kind:'cust',dur:75,pound:true,an:'windup',hold:7,fn:(f,a,o)=>{f.vx=0;if(a.t<=a.hold){f.vy=0;return;}
    f.vy=Math.min(f.vy+.85,9.5);
    if(!a.bodyHit&&o&&!o.dead&&overlap(vsBox(f),vsBox(o))){if(vsHit(f,o,dmg,{kb:2.4,up:2.8,stun:22,big:true,word:'砸中!'})>0)a.bodyHit=true;}
    if(f.onGround&&!a.landed){a.landed=true;a.an='punch';a.dur=a.t+10;vsEv('sfx','land');vsEv('shake',5);vsEv('ring',f.x,GY-2,rad,'#fde047');vsEv('dust',f.x,GY);
      if(!a.bodyHit)vs.zones.push({kind:'quake',side:f.side,x:f.x,t:0,rad:6,maxR:rad,sp:5.5,dmg,up:3.2,word:'砸!'});}}});}
function vsLob(f,o,s){const dx=o?o.x-f.x:f.face*90;return Object.assign({vx:clamp(dx/42,-4,4)||f.face*1.5,vy:-4,g:.19,oy:32,ox:14},s);}
function vsGdShot(f,o,dmg,dur){let vx=f.face*6.5,vy=0;
  if(f.flying&&o&&!o.dead){const dx=o.x-f.x,dy=(o.y-vsVH(o)*.55)-(f.y-24),L=Math.hypot(dx,dy)||1;vx=dx/L*6.5;vy=dy/L*6.5;f.face=Math.sign(dx)||f.face;}
  return vsAct(f,{id:'K',kind:'shot',dur:dur||14,at:3,shootT:12,shot:{type:'repulsor',dmg,vx,vy,r:5,oy:24,ox:16,homing:f.flying?.10:0,hit:{kb:1.6,stun:13}}});}
// ---- J 普攻（14角色平衡版） ----
function vsDoJ(f,o,i){const id=VSC[f.cid].id,up=i.h.up,dn=i.h.down,air=!f.onGround;
  switch(id){
    case 'amj':if(up)return vsUpper(f,12);if(air)return vsAct(f,{id:'J',kind:'mel',dur:18,a0:3,a1:14,range:32,dmg:11,mt:'airkick',ho:{kb:2.4,stun:18}});return vsCombo(f,[8,8,14],{range:34});
    case 'dazhuan':
      if(dn&&f.onGround&&f.kcd2<=0&&o&&!o.dead){f.kcd2=84;const sd=Math.sign(o.x-f.x)||f.face;let tx=o.x+sd*24;if(tx<VS_L+6||tx>VS_R-6)tx=o.x-sd*24;
        f.x=clamp(tx,VS_L,VS_R);f.face=o.x>=f.x?1:-1;f.inv=Math.max(f.inv,8);vsEv('sfx','portal');vsEv('ring',f.x,f.y-20,26,'#f59e0b');
        return vsAct(f,{id:'J',kind:'mel',dur:20,a0:4,a1:12,range:34,dmg:12,mt:'blinkSlash',ho:{kb:2.4,stun:18,big:true,word:'背刺!'}});}
      if(up)return vsUpper(f,10,54);
      return vsAct(f,{id:'J',kind:'shot',dur:17,at:4,mt:'magicCast',aimY:(dn&&air?1:0),shot:{type:'magicBolt',dmg:5,sp:4.6,r:4,oy:25,ox:16,aim:true,hit:{stun:7,kb:.7}}});
    case 'antman':if(f.tiny||up)return vsUpper(f,12,52,'量子上勾!');return vsCombo(f,[7,7,12],{range:28,dur:[13,13,20]});
    case 'hulk':if(up)return vsUpper(f,13,60);return vsCombo(f,[10,10,16],{range:38,dur:[18,18,26],a0:5,a1:11,kb3:3.5,lunge:1.3});
    case 'gangdan':
      if(f.flying)return vsGdShot(f,o,6,20);if(up)return vsUpper(f,11);
      f.combo=f.comboT>0?(f.combo%3)+1:1;
      if(f.combo===3)return vsAct(f,{id:'J',kind:'shot',dur:18,at:5,mt:'punch',cb:3,shootT:12,shot:{type:'repulsor',dmg:10,sp:6.4,r:5,oy:24,ox:18,hit:{kb:2.4,stun:18,big:true}}});
      return vsAct(f,{id:'J',kind:'mel',dur:14,a0:4,a1:9,range:32,dmg:7,mt:'punch',cb:f.combo,chain:true,lunge:1.1,ho:{kb:1.2,stun:14}});
    case 'raccoon':
      if(up)return vsAct(f,{id:'J',kind:'mel',dur:22,a0:4,a1:14,range:28,dmg:12,mt:'upper',ho:{kb:2.5,up:2.5,stun:18,big:true,word:'飞扑!'},fn:(f,a)=>{if(a.t===1){f.vx=f.face*3.2;f.vy=-3.6;f.onGround=false;}if(a.t<14)f.vx=f.face*3.2;}});
      if(air)return vsAct(f,{id:'J',kind:'mel',dur:16,a0:3,a1:12,range:26,dmg:9,mt:'airkick',ho:{kb:2,stun:15}});
      return vsCombo(f,[6,7,11],{range:26,dur:[12,12,18],a0:3,a1:7});
    case 'brute':return vsCombo(f,[11,16],{range:40,dur:[18,26],a0:6,a1:13,kb3:3.6,lunge:1.6});
    case 'volt':return vsCombo(f,[8,11],{range:34,dur:[16,20],a0:4,a1:10,stun3:24,kb3:2.2,up3:0});
    case 'octo':return vsAct(f,{id:'J',kind:'cust',dur:21,an:'tentWind',fn:(f,a,o)=>{f.tentLen=a.t<7?a.t*7:a.t<14?48:Math.max(0,48-(a.t-14)*7);a.an=a.t<7?'tentWind':'punch';
        if(a.t>=7&&a.t<=13)vsMeleeCheck(f,a,o,54,28,11,{kb:2,stun:16,word:'触手!'});},end:f=>{f.tentLen=0;}});
    case 'joker':return vsCombo(f,[11,15],{range:40,dur:[18,24],a0:5,a1:12,lunge:1.5});
    case 'narrator':if(up)return vsUpper(f,10,48,'枪托!');
      return vsAct(f,{id:'J',kind:'shot',dur:17,at:4,an:'pistolWind',an2:'pistol',shot:{type:'bullet',dmg:7,sp:7.0,r:3,oy:30,ox:20,hit:{stun:10,kb:1}}});
    case 'wang':return vsCombo(f,[8,8,13],{range:34,dur:[14,14,20],lunge:1.3});
    case 'pastor':return vsCombo(f,[10,13],{range:40,dur:[17,23],a0:5,a1:11,lunge:1.5});
    case 'thanos':return vsCombo(f,[11,15],{range:40,dur:[19,26],a0:6,a1:13,kb3:3.6,lunge:1.5});
  }}
// ---- K 特技（14角色平衡版） ----
function vsDoK(f,o,i){const id=VSC[f.cid].id;
  switch(id){
    case 'amj':{const dx=(i.h.right?1:0)-(i.h.left?1:0),dy=(i.h.down?1:0)-(i.h.up?1:0);let ax=dx,ay=dy;if(!ax&&!ay)ax=f.face;if(!ax&&ay>0&&f.onGround){ax=f.face;ay=0;}if(ax)f.face=ax;
      const L=Math.hypot(ax,ay)||1;f.shootAng=Math.atan2(ay,Math.abs(ax));f.kcd=52;vsEv('sfx','web');
      return vsAct(f,{id:'K',kind:'shot',dur:14,at:2,shootT:12,shot:{type:'web',dmg:7,vx:ax/L*5.5,vy:ay/L*5.5,r:5,oy:26,ox:12,hit:{root:34,stun:8,kb:.4,word:'粘住!'}}});}
    case 'dazhuan':f.kcd=66;return vsAct(f,{id:'K',kind:'shot',dur:28,at:16,shootT:28,shot:{type:'bigOrb',dmg:17,sp:2.5,r:9,oy:25,ox:18,boom:true,hit:{kb:3,up:2,stun:22,big:true,word:'大魔法球!'}}});
    case 'antman':f.kcd=80;vsEv('sfx','dash');return vsAct(f,{id:'K',kind:'cust',dur:34,tiny:true,fn:(f,a,o)=>{
        if(!a.pop){a.tiny=true;f.inv=Math.max(f.inv,2);f.vx=f.face*5.2;
          const past=o&&!o.dead&&(f.face>0?f.x>=o.x+18:f.x<=o.x-18);
          if(past||a.t>=18){a.pop=a.t;a.tiny=false;f.face=o?Math.sign(o.x-f.x)||f.face:f.face;f.vx=0;a.mt='upper';a.dur=a.t+14;vsEv('ring',f.x,f.y-14,22,'#38bdf8');}}
        else if(a.t-a.pop<=9){vsMeleeCheck(f,a,o,30,52,13,{up:4.6,stun:22,big:true,word:'背后变大!'});}}});
    case 'hulk':f.kcd=96;f.kcdMax=96;return vsAct(f,{id:'K',kind:'cust',dur:26,fn:(f,a,o)=>{if(a.t<=14)f.vx=f.face*3.5;
        if(a.t>=3&&a.t<=16&&!a.hit){const g=f.giant>0?1.8:1,box={x:f.face>0?f.x:f.x-36*g,y:f.y-50,w:36*g,h:50};if(overlap(box,vsBox(o))&&vsCanGrab(o)){a.hit=true;vsGrab(f,o,{mode:'mash',max:5,dmg:5,tmax:100,esc:8});}}}});
    case 'gangdan':f.kcd=44;vsEv('sfx','zap');return vsGdShot(f,o,10,14);
    case 'raccoon':f.kcd=48;vsEv('sfx','zako');return vsAct(f,{id:'K',kind:'shot',dur:16,at:4,shootT:14,shot:{type:'zako',dmg:3,sp:3.5,r:7,oy:18,ox:14,hit:{weak:1,stun:8,kb:.5}}});
    case 'brute':f.kcd=64;f.kcdMax=64;return vsAct(f,{id:'K',kind:'cust',dur:42,armor:true,an:'chargeWind',fn:(f,a,o)=>{
        if(a.t<10){a.an='chargeWind';f.vx=0;}else if(a.t<34){if(a.t===10)vsEv('sfx','dash');a.an='charging';f.vx=f.face*5.0;vsMeleeCheck(f,a,o,40,0,18,{kb:3.8,up:2.8,stun:26,big:true,word:'冲撞!'});}else a.an='punch';}});
    case 'volt':f.kcd=56;return vsAct(f,{id:'K',kind:'shot',dur:24,at:12,an:'shootWind',an2:'shooting',shots:[-1,0,1].map(v=>({type:'orb',c:'#facc15',dmg:6,sp:3.8,vy:v,r:4,oy:22,ox:18,hit:{stun:13,kb:1}}))});
    case 'octo':f.kcd=58;return vsAct(f,{id:'K',kind:'cust',dur:32,an:'shooting',fn:(f,a,o)=>{if(a.t%6===2&&a.t>=8&&a.t<=26){const dx=(o?o.x:f.x+f.face*80)-f.x,dy=(o?o.y-vsVH(o)*.55:GY-26)-(f.y-26),L=Math.hypot(dx,dy)||1;
        vsShot(f,{type:'orb',c:'#22d3ee',dmg:5,vx:dx/L*3.8,vy:dy/L*3.8,r:4,oy:26,ox:18,homing:.03,hit:{stun:11,kb:.8}});vsEv('sfx','zap');}}});
    case 'joker':f.kcd=48;return vsAct(f,{id:'K',kind:'shot',dur:22,at:10,an:'sauceWind',an2:'sauce',shot:vsLob(f,o,{type:'choco',dmg:11,r:5,pud:'choco',hit:{kb:1.6,stun:18,slow:120}})});
    case 'narrator':f.kcd=52;vsEv('sfx','shoot');return vsAct(f,{id:'K',kind:'shot',dur:22,at:6,an:'pistol',shots:[-.22,0,.22].map(t=>({type:'bullet',dmg:6,vx:Math.cos(t)*6.2*f.face,vy:Math.sin(t)*6.2,r:3,oy:30,ox:20,hit:{stun:11,kb:1}}))});
    case 'wang':f.kcd=88;f.kcdMax=88;return vsAct(f,{id:'K',kind:'cust',dur:28,an:'grabWind',fn:(f,a,o)=>{a.an=a.t<6?'grabWind':'grabLunge';if(a.t>=6&&a.t<=18)f.vx=f.face*3.4;
        if(a.t>=6&&a.t<=20&&!a.hit){const box={x:f.face>0?f.x:f.x-34,y:f.y-44,w:34,h:44};if(overlap(box,vsBox(o))&&vsCanGrab(o)){a.hit=true;vsGrab(f,o,{mode:'auto',max:3,dmg:8,every:18,tmax:70,esc:8});}}}});
    case 'pastor':f.kcd=56;f.kcdMax=56;return vsAct(f,{id:'K',kind:'shot',dur:22,at:8,an:'drinkWind',an2:'drink',shot:vsLob(f,o,{type:'shibama',dmg:8,r:5,pud:'poison',hit:{poison:140,stun:14,kb:1.2}})});
    case 'thanos':{const s=f.stone%3;f.stone++;f.kcd=58;
      if(s===0)return vsAct(f,{id:'K',kind:'cust',dur:46,an:'powerWind',fn:(f,a,o)=>{if(a.t<22)a.an='powerWind';else if(a.t<36){if(a.t===22)vsEv('sfx','beam');a.an='powerFire';vsBeamHit(f,a,o,f.y-31,f.y-11,14,{kb:2.6,stun:20,big:true,high:true,word:'力量宝石!'});}else a.an='idle';}});
      if(s===1)return vsAct(f,{id:'K',kind:'cust',dur:30,an:'spaceWind',fn:(f,a,o)=>{if(a.t===14&&o&&!o.dead){vsEv('sfx','portal');vsShot(f,{type:'meteor',x:o.x,y:-14,vx:0,vy:3.6,dmg:14,r:8,fall:true,boom:true,hit:{kb:2,up:2.5,stun:20,big:true,word:'空间宝石!'}});}}});
      return vsAct(f,{id:'K',kind:'shot',dur:26,at:10,an:'realityWind',an2:'punch',shots:[-.25,0,.25].map(t=>({type:'reality',dmg:5,vx:Math.cos(t)*4.6*f.face,vy:Math.sin(t)*4.6,r:4,oy:30,ox:22,hit:{stun:12,kb:1.1}}))});}
  }}
// ---- L 大招（满能量 100 · 全员价值对齐 38~46） ----
function vsLeap(f,o,vy){f.vy=vy;f.onGround=false;f.vx=o?clamp((o.x-f.x)/42,-3,3):0;}
function vsDoL(f,o,i){const id=VSC[f.cid].id,nm={amj:'超级肚皮砸!!!',dazhuan:'时间宝石·加速消化系统!',antman:'巨人化!!!',hulk:'浩克大地震!!!',gangdan:'方舟主炮!!!',raccoon:'白袜杂口舞!',brute:'泰山压顶!!!',volt:'十万伏特!!!',octo:'触手狂舞!!!',joker:'领域展开！67餐厅',narrator:'子弹管够!!!',wang:'双倍来赔!!!',pastor:'马戏团车出动!',thanos:'我要打响指了！'}[id];
  vsEv('txt',nm,f.x,f.y-vsVH(f)-14,VSC[f.cid].col,11);vsEv('sfx','special');vsEv('shake',3);
  const quake=(maxR,dmg,sp)=>{vs.zones.push({kind:'quake',side:f.side,x:f.x,t:0,rad:4,maxR,sp:sp||5,dmg,up:4.5,word:'震!'});vsEv('boom',f.x,GY-6);vsEv('shake',9);vsEv('sfx','land');};
  switch(id){
    case 'amj':return vsAct(f,{id:'L',kind:'cust',dur:95,pound:true,armor:true,sp:1,fn:(f,a,o)=>{if(a.t===1)vsLeap(f,o,-7.2);
      if(f.vy>1.2&&!a.bodyHit&&o&&!o.dead&&overlap(vsBox(f),vsBox(o))){if(vsHit(f,o,40,{kb:3.2,up:4,stun:28,big:true,word:'肚皮暴砸!'})>0)a.bodyHit=true;}
      if(a.t>8&&f.onGround&&!a.landed){a.landed=true;if(a.bodyHit){vsEv('boom',f.x,GY-6);vsEv('shake',9);vsEv('sfx','land');vsEv('ring',f.x,GY-2,96,'#ffd60a');}else quake(96,40,5.5);a.dur=a.t+14;}}});
    case 'hulk':return vsAct(f,{id:'L',kind:'cust',dur:95,pound:true,armor:true,sp:1,fn:(f,a,o)=>{if(a.t===1){f.vy=-7.4;f.onGround=false;f.vx=0;}
      if(f.vy>1.2&&!a.bodyHit&&o&&!o.dead&&overlap(vsBox(f),vsBox(o))){if(vsHit(f,o,42,{kb:3.4,up:4.5,stun:30,big:true,word:'浩克重砸!'})>0)a.bodyHit=true;}
      if(a.t>8&&f.onGround&&!a.landed){a.landed=true;if(a.bodyHit){vsEv('boom',f.x,GY-6);vsEv('shake',10);vsEv('sfx','land');}else quake(330,42,6);a.dur=a.t+16;}}});
    case 'brute':return vsAct(f,{id:'L',kind:'cust',dur:95,armor:true,an:'windup',fn:(f,a,o)=>{if(a.t===1)vsLeap(f,o,-7);
      if(f.vy>1.2&&!a.bodyHit&&o&&!o.dead&&overlap(vsBox(f),vsBox(o))){if(vsHit(f,o,44,{kb:3.4,up:4,stun:28,big:true,word:'压顶!'})>0)a.bodyHit=true;}
      if(a.t>8&&f.onGround&&!a.landed){a.landed=true;a.an='punch';if(a.bodyHit){vsEv('boom',f.x,GY-6);vsEv('shake',9);vsEv('sfx','land');}else quake(110,44,5.8);a.dur=a.t+16;}}});
    case 'dazhuan':return vsAct(f,{id:'L',kind:'cust',dur:40,sp:3,fn:(f,a,o)=>{if(a.t===1)vsEv('sfx','time');if(a.t===24&&o){
        if(o.inv>0||o.rollT>0||o.dead)vsEv('txt','闪避了!',o.x,o.y-vsVH(o)-10,'#7dd3fc',9);
        else if(o.act&&o.act.id==='L'){vsRawDmg(f,o,Math.round(o.maxhp*.14),'霸体抗控 -14%');vsEv('ring',o.x,o.y-20,30,'#22c55e');}
        else{o.st.poop=60;o.act=null;o.guard=false;o.flying=false;vsEv('txt','拉裤兜!',o.x,o.y-vsVH(o)-10,'#a3e635',11);vsEv('ring',o.x,o.y-20,30,'#22c55e');}}}});
    case 'antman':return vsAct(f,{id:'L',kind:'cust',dur:26,armor:true,fn:(f,a)=>{if(a.t===1){f.giant=270;vsEv('ring',f.x,f.y-30,46,'#38bdf8');vsEv('sfx','boss');}}});
    case 'gangdan':return vsAct(f,{id:'L',kind:'cust',dur:40,sp:4,fn:(f,a,o)=>{f.vx=0;if(a.t===14)vsEv('sfx','beam');if(a.t>=14&&a.t<=31)vsBeamHit(f,a,o,f.y-30,f.y-16,30,{kb:3.4,up:2,stun:26,big:true,high:true,word:'主炮!'});
        if(a.t===10)for(let k=0;k<4;k++)vsShot(f,{type:'repulsor',dmg:4,vx:-f.face*(1+k*.6),vy:-2.6-k*.4,r:4,oy:30,ox:-4,homing:.14,life:160,hit:{stun:9,kb:.9}});}});
    case 'raccoon':return vsAct(f,{id:'L',kind:'cust',dur:72,armor:true,sp:5,fn:(f,a,o)=>{f.vx=0;if(a.t===1){vsEv('sfx','dance');
        f.hp=Math.min(f.maxhp,f.hp+15);vsEv('txt','+15 HP',f.x,f.y-vsVH(f)-10,'#4ade80',8);
        if(o&&!o.dead){o.st.vuln=390;
          if(Math.abs(o.x-f.x)<150&&o.inv<=0&&o.rollT<=0&&o.grabbedBy<0&&!(o.act&&o.act.id==='L')){o.st.charm=45;o.act=null;o.guard=false;vsEv('txt','♥ 魅惑 ♥',o.x,o.y-vsVH(o)-12,'#f43f5e',10);}
          vsEv('txt','易伤+35%',o.x,o.y-vsVH(o)-22,'#f472b6',8);}}if(a.t%20===10){vsEv('txt',a.t%40===10?'杂口!':'杂口~',f.x+(Math.random()-.5)*20,f.y-44,'#f472b6',8);if(a.t%40===10)vsEv('sfx','zako');}}});
    case 'volt':return vsAct(f,{id:'L',kind:'cust',dur:90,an:'shooting',fn:(f,a,o)=>{if(a.t%16===10&&a.t<=74&&o&&!o.dead)vs.zones.push({kind:'bolt',side:f.side,x:clamp(o.x+(o.vx||0)*8,VS_L,VS_R),t:0,warn:26,dmg:9});}});
    case 'octo':return vsAct(f,{id:'L',kind:'cust',dur:80,an:'tentWind',fn:(f,a,o)=>{
        if(!a.caught){f.tentLen=a.t<10?0:a.t<26?(a.t-10)*8:Math.max(0,128-(a.t-26)*10);if(a.t>=14&&a.t<=28&&!a.tried&&o&&!o.dead){const reach=f.tentLen+10,b=vsBox(o);
            const inR=f.face>0?(b.x<f.x+reach&&b.x+b.w>f.x):(b.x+b.w>f.x-reach&&b.x<f.x);if(inR&&b.y+b.h>GY-26){a.tried=true;
              if(o.giant>0||(o.act&&o.act.id==='L')){vsHit(f,o,24,{kb:2.5,stun:20,big:true,word:'触手重击!'});}
              else if(vsHit(f,o,6,{stun:60,kb:0,word:'抓住!'})===3){a.caught=true;a.ct=a.t;}}}}
        else if(!o||o.dead||Math.abs(o.x-f.x)>155){f.tentLen=0;a.dur=a.t;}
        else{f.tentLen=Math.max(20,Math.abs(o.x-f.x)-6);a.an='punch';o.st.stun=Math.max(o.st.stun,10);if((a.t-a.ct)%8===0&&a.t-a.ct<=40)vsHit(f,o,7,{unblock:true,force:true,halfEn:true,stun:12,kb:0});}},end:f=>{f.tentLen=0;}});
    case 'joker':return vsAct(f,{id:'L',kind:'cust',dur:90,an:'rainWind',fn:(f,a,o)=>{if(a.t===1)vsEv('sfx','domain');if(a.t>=14&&a.t<=86&&a.t%6===2){const idx=((a.t-14)/6)|0,aimed=idx%4===0;
        const bx=o&&!o.dead?o.x:160,tx=clamp(bx+(Math.random()-.5)*(aimed?36:164),VS_L,VS_R);
        vsShot(f,{type:'choco',x:tx,y:-10,vx:0,vy:3.3,g:.05,dmg:7,r:5,fall:true,pud:'choco',hit:{stun:11,kb:.6,slow:90}});}}});
    case 'narrator':return vsAct(f,{id:'L',kind:'cust',dur:76,an:'pistol',fn:(f,a,o)=>{if(a.t>=8&&a.t%6===2&&a.t<=68&&o&&!o.dead){const dx=o.x-f.x,dy=(o.y-vsVH(o)*.55)-(f.y-30),L=Math.hypot(dx,dy)||1;f.face=Math.sign(dx)||f.face;
        vsShot(f,{type:'bullet',dmg:4,vx:dx/L*6.6,vy:dy/L*6.6,r:3,oy:30,ox:20,hit:{stun:8,kb:.6}});vsEv('sfx','shoot');}}});
    case 'wang':return vsAct(f,{id:'L',kind:'cust',dur:60,armor:true,an:'grabWind',fn:(f,a,o)=>{a.an=a.t<10?'grabWind':'charging';if(a.t>=10&&a.t<=54){f.vx=f.face*5;
        const box={x:f.face>0?f.x:f.x-34,y:f.y-44,w:34,h:44};if(!a.hit&&overlap(box,vsBox(o))&&vsCanGrab(o)){a.hit=true;vsGrab(f,o,{mode:'auto',max:5,dmg:8,every:14,tmax:90,esc:12});}}}});
    case 'pastor':return vsAct(f,{id:'L',kind:'cust',dur:76,armor:true,an:'carWind',fn:(f,a,o)=>{f.car=a.t<64;if(a.t===1)vsEv('sfx','honk');
        if(a.t<12){a.an='carWind';f.vx=0;}else if(a.t<60){a.an='charging';f.vx=f.face*5.2;vsMeleeCheck(f,a,o,44,42,22,{kb:4,up:3,stun:26,big:true,word:'车撞!'});}
        else{f.vx=0;a.an='healWind';if(a.t===66){f.hp=Math.min(f.maxhp,f.hp+22);vsEv('txt','+22 回血药剂',f.x,f.y-vsVH(f)-10,'#4ade80',9);vsEv('sfx','heal');}}},end:f=>{f.car=false;}});
    case 'thanos':return vsAct(f,{id:'L',kind:'cust',dur:70,an:'infinityWind',fn:(f,a,o)=>{f.vx=0;a.an=a.t<52?'infinityWind':'idle';if(a.t===52&&o){vsEv('sfx','snap');vsEv('flash',18);vsEv('txt','啪！',f.x,f.y-vsVH(f)-14,'#fde047',16);
        if(o.dead||o.inv>0||o.rollT>0)vsEv('txt','躲过响指!',o.x,o.y-vsVH(o)-10,'#7dd3fc',9);else{const sd=clamp(Math.round(o.maxhp*.15),38,50);vsRawDmg(f,o,sd,'响指 -'+sd);}}}});
  }}

function vsDoRoll(f,dir){
  const C=VSC[f.cid];f.face=dir||f.face;f.guard=false;f.guardT=0;f.act=null;
  if(C.id==='volt'){
    vsEv('ring',f.x,f.y-22,22,'#fde047');f.x=clamp(f.x+f.face*56,VS_L,VS_R);f.inv=Math.max(f.inv,16);f.rollCD=46;
    vsEv('ring',f.x,f.y-22,26,'#fde047');vsEv('sfx','zap');vsEv('txt','闪现!',f.x,f.y-vsVH(f)-8,'#fde047',8);return;}
  f.rollT=16;f.rollCD=38;f.inv=Math.max(f.inv,16);f.vx=f.face*4.1;vsEv('sfx',C.id==='gangdan'?'jet':'roll');vsEv('dust',f.x,GY);
}
function vsActStep(f,o,i){
  const a=f.act;if(!a)return;
  a.t++;
  if(a.kind==='mel'){
    if(a.fn)a.fn(f,a,o);
    if(a.t<a.a0)a.an='windup';else if(a.t<=a.a1+4)a.an='punch';else a.an='idle';
    if(a.t===a.a0){if(a.lunge)f.vx+=f.face*a.lunge;vsEv('sfx','swing');}
    if(a.t>=a.a0&&a.t<=a.a1)vsMeleeCheck(f,a,o,a.range,a.h,a.dmg,a.ho);
    // 允许普攻出手后取消接 K 特技或 L 大招，手感更丝滑
    if(a.t>=a.a0+2){
      if(f.buf.l>0&&f.energy>=VS_SUPER){f.buf.l=0;f.energy-=VS_SUPER;f.flying=false;f.act=null;if(o&&!o.dead)f.face=o.x>=f.x?1:-1;vsDoL(f,o,i);return;}
      if(f.buf.k>0&&f.kcd<=0){f.buf.k=0;f.act=null;if(o&&!o.dead&&VSC[f.cid].id!=='amj')f.face=o.x>=f.x?1:-1;vsDoK(f,o,i);f.kcdMax=Math.max(1,f.kcd);return;}
    }
    if(a.chain&&a.t>=a.a1&&(f.bufJ>0||f.buf.j>0)){f.bufJ=0;f.buf.j=0;f.comboT=24;f.act=null;vsDoJ(f,o,i);return;}
  }else if(a.kind==='shot'){
    if(a.t===a.at){
      if(a.an2)a.an=a.an2;
      const list=a.shots||[a.shot];
      for(const s of list)vsShot(f,s,a);
      const tp=list[0]&&list[0].type;
      if(tp==='bullet')vsEv('sfx','shoot');else if(tp==='orb'||tp==='bigOrb'||tp==='magicBolt'||tp==='reality')vsEv('sfx','zap');
      else if(tp==='choco'||tp==='shibama')vsEv('sfx','swing');
    }
  }else if(a.kind==='cust'){
    if(a.fn)a.fn(f,a,o);
  }
  if(f.act===a&&a.t>=a.dur){if(a.end)a.end(f);f.act=null;if(a.chain)f.comboT=26;}
}
function vsUpdateFighter(f,o,i){
  const C=VSC[f.cid],st=f.st;
  if(f.flash>0)f.flash--;if(f.inv>0)f.inv--;if(f.blockT>0)f.blockT--;if(f.rollCD>0)f.rollCD--;
  if(f.kcd>0)f.kcd--;if(f.kcd2>0)f.kcd2--;if(f.jcd>0)f.jcd--;if(f.peiT>0)f.peiT--;if(f.shootT>0)f.shootT--;
  if(f.comboT>0)f.comboT--;if(f.bufJ>0)f.bufJ--;if(f.giant>0)f.giant--;if(f.cdMsgT>0)f.cdMsgT--;
  // 8 帧通用出招输入缓冲（不再因为收招/卡肉吃按键）
  if(f.buf.j>0)f.buf.j--;if(f.buf.k>0)f.buf.k--;if(f.buf.l>0)f.buf.l--;if(f.buf.d>0)f.buf.d--;
  if(i.p.punch)f.buf.j=8;if(i.p.web)f.buf.k=8;if(i.p.special)f.buf.l=8;if(i.p.down)f.buf.d=8;
  if(st.root>0)st.root--;if(st.slow>0)st.slow--;if(st.stun>0)st.stun--;if(st.charm>0)st.charm--;if(st.vuln>0)st.vuln--;
  if(st.weakT>0&&--st.weakT===0)st.weak=0;
  if(st.poop>0){st.poop--;if(st.poop===0&&!f.dead)vsRawDmg(o,f,Math.round(f.maxhp*.14),'拉裤兜 -14%');}
  if(st.poison>0&&!f.dead){st.poison--;st.pTick++;if(st.pTick>=45){st.pTick=0;f.hp-=4;f.flash=4;vsEv('txt','-4 毒',f.x,f.y-vsVH(f)-8,'#4ade80',7);if(f.hp<=0){vsKO(f,o);return;}}}
  if(f.dead){f.deadT++;f.vy+=.3;f.x=clamp(f.x+f.vx,VS_L,VS_R);f.vx*=.94;f.y+=f.vy;if(f.y>=GY){f.y=GY;f.vy=0;}return;}
  if(f.grabbedBy>=0){
    if(i.p.left||i.p.right||i.p.punch||i.p.jump)f.esc++;
    return;}
  if(f.grab){vsGrabStep(f,o,i);return;}
  if(f.hurtT>0){f.hurtT--;f.guard=false;f.flying=false;f.tiny=false;f.vy+=.3;f.x=clamp(f.x+f.vx,VS_L,VS_R);f.vx*=.86;f.y+=f.vy;if(f.y>=GY){f.y=GY;f.vy=0;f.onGround=true;}return;}
  if(st.stun>0||st.poop>0||st.charm>0){
    f.guard=false;f.flying=false;f.tiny=false;f.vx*=.8;f.vy+=.3;f.x=clamp(f.x+f.vx,VS_L,VS_R);f.y+=f.vy;if(f.y>=GY){f.y=GY;f.vy=0;f.onGround=true;}return;}
  // 翻滚
  if(f.rollT>0){f.rollT--;f.x=clamp(f.x+f.vx,VS_L,VS_R);f.vy+=.3;f.y+=f.vy;if(f.y>=GY){f.y=GY;f.vy=0;f.onGround=true;}return;}
  // 蚁人重做：按住下蹲自动微缩，或 K 突袭期间微缩
  const actTiny=f.act&&f.act.tiny;
  f.tiny=(C.id==='antman'&&f.giant<=0&&((i.h.down&&f.onGround&&!f.act&&!f.guard)||!!actTiny));
  if(f.act){
    if(i.p.punch&&f.act.chain)f.bufJ=10;
    if(f.flying){f.flyAge++;f.energy=Math.max(0,f.energy-.28);if(f.energy<=0)f.flying=false;}
    vsActStep(f,o,i);
    if(!f.flying&&!(f.act&&f.act.hold&&f.act.t<=f.act.hold)){f.vy+=.3;f.y+=f.vy;if(f.y>=GY){f.y=GY;f.vy=0;f.onGround=true;}}
    f.x=clamp(f.x+f.vx,VS_L,VS_R);f.vx*=(f.act&&f.act.kind==='cust')?.96:.82;
    return;
  }
  // 护盾防御
  if(i.h.guard&&f.onGround&&f.energy>1&&!f.flying){
    if(!f.guard){f.guard=true;f.guardT=0;vsEv('sfx','shield');}
    f.guardT++;f.energy=Math.max(0,f.energy-.08);f.vx*=.7;
    if(o&&!o.dead)f.face=o.x>=f.x?1:-1;
    if(f.energy<=0){f.guard=false;f.guardT=0;}
    return;
  }else{f.guard=false;f.guardT=0;}
  // 移动、跳跃与钢蛋侠飞行
  const mx=(i.h.right?1:0)-(i.h.left?1:0),my=(i.h.down?1:0)-(i.h.up?1:0);
  if(mx&&st.root<=0)f.face=mx;
  if(i.p.roll&&f.rollCD<=0&&st.root<=0&&!f.flying){vsDoRoll(f,mx||f.face);return;}
  if(i.h.down&&f.buf.j>0&&C.id!=='dazhuan'&&C.id!=='antman'&&f.onGround&&f.rollCD<=0&&st.root<=0){f.buf.j=0;vsDoRoll(f,mx||f.face);return;}
  if(f.flying){
    f.flyAge++;f.energy=Math.max(0,f.energy-.26);
    if(f.energy<=0||(i.p.jump&&f.flyAge>=10)){f.flying=false;f.vy=0;}
    else{
      const sp=C.spd*1.35;f.vx+=(mx*sp-f.vx)*.28;f.vy+=(my*2-f.vy)*.28;
      f.x=clamp(f.x+f.vx,VS_L,VS_R);f.y=clamp(f.y+f.vy,72,GY);
      if(f.y>=GY){f.y=GY;f.vy=0;f.onGround=true;f.flying=false;}
    }
  }else{
    if(st.root>0){f.vx*=.6;}
    else{const mult=(st.slow>0?.5:1)*(f.tiny?1.25:1)*(f.giant>0?.82:1);f.vx=mx*C.spd*mult;}
    if(!f.onGround)f.jumpAge=(f.jumpAge||0)+1;else f.jumpAge=0;
    if((i.p.jump||i.p.up)&&f.onGround&&st.root<=0){f.vy=C.jmp;f.onGround=false;f.jumpAge=1;vsEv('sfx','jump');}
    else if(C.id==='gangdan'&&!f.onGround&&!f.flying&&f.jumpAge>=4&&f.energy>=6&&(i.p.jump||i.p.up)){
      f.flying=true;f.flyAge=0;f.vy=-1.8;vsEv('sfx','jet');vsEv('ring',f.x,f.y,26,'#38bdf8');}
    f.vy+=.3;f.x=clamp(f.x+f.vx,VS_L,VS_R);f.y+=f.vy;
    if(f.y>=GY){f.y=GY;f.vy=0;f.onGround=true;}
  }
  // 被动回能（略提速，确保每局都能爽快放出大招）
  if(f.energy<VS_EMAX)f.energy=Math.min(VS_EMAX,f.energy+.075);
  // 出招判定：L > 空中下砸 > K > J（支持 8 帧缓冲）
  const showTip=vs.mode==='online'||vs.mode==='local'||f.side===0;
  if(f.buf.l>0){
    if(f.energy>=VS_SUPER){f.buf.l=0;f.energy-=VS_SUPER;f.flying=false;if(o&&!o.dead)f.face=o.x>=f.x?1:-1;vsDoL(f,o,i);return;}
    else if(i.p.special&&f.cdMsgT<=0&&showTip){f.cdMsgT=36;vsEv('txt','能量不足 '+Math.floor(f.energy)+'/100',f.x,f.y-vsVH(f)-10,'#94a3b8',6.8);vsEv('sfx','tick');}
  }
  if(f.buf.d>0&&!f.onGround&&!f.flying&&f.y<GY-14){f.buf.d=0;vsDoPound(f);return;}
  if(f.buf.k>0){
    if(f.kcd<=0){f.buf.k=0;if(o&&!o.dead&&C.id!=='amj')f.face=o.x>=f.x?1:-1;vsDoK(f,o,i);f.kcdMax=Math.max(1,f.kcd);return;}
    else if(i.p.web&&f.cdMsgT<=0&&showTip){f.cdMsgT=30;vsEv('txt','K 冷却 '+(f.kcd/60).toFixed(1)+'s',f.x,f.y-vsVH(f)-10,'#94a3b8',6.5);}
  }
  if(f.buf.j>0){f.buf.j=0;if(o&&!o.dead&&!mx)f.face=o.x>=f.x?1:-1;vsDoJ(f,o,i);return;}
}
let vsAiDiff=1; // 0=简单 1=普通 2=困难
const VS_AI_CFG=[
  {atk:[68,108],sk:[165,245],ult:[260,380],gCh:.12,gCD:[90,140],esc:18,burst:1,jmp:.004},
  {atk:[44,76],sk:[115,180],ult:[190,300],gCh:.26,gCD:[70,115],esc:14,burst:2,jmp:.006},
  {atk:[26,44],sk:[76,120],ult:[125,210],gCh:.44,gCD:[48,80],esc:10,burst:3,jmp:.01},
];
function vsBotIn(f,o){
  const h={},p={},C=VSC[f.cid],ai=vs.ai,cfg=VS_AI_CFG[vsAiDiff]||VS_AI_CFG[1];
  if(!f||!o||f.dead||o.dead)return{h,p,c:null};
  const dx=o.x-f.x,dist=Math.abs(dx),dir=Math.sign(dx)||1,rr=(a,b)=>a+(Math.random()*(b-a)|0);
  ai.t++;if(ai.atkCD>0)ai.atkCD--;if(ai.skCD>0)ai.skCD--;if(ai.ultCD>0)ai.ultCD--;if(ai.gCD>0)ai.gCD--;if(ai.paceT>0)ai.paceT--;
  if(f.grabbedBy>=0){if(ai.t%cfg.esc===0)p.punch=true;return{h,p,c:null};}
  if(f.grab&&f.grab.mode==='mash'){if(ai.t%12===0)p.punch=true;return{h,p,c:null};}
  if(ai.gT>0){ai.gT--;h.guard=true;return{h,p,c:null};}
  const inc=vs.projs.some(q=>q.side!==f.side&&Math.abs(q.x-f.x)<54&&Math.sign(q.vx)===Math.sign(f.x-q.x));
  if(inc&&f.onGround&&ai.gCD<=0){
    ai.gCD=rr(cfg.gCD[0],cfg.gCD[1]);
    if(C.id==='antman'&&Math.random()<.45){h.down=true;return{h,p,c:null};}
    if(Math.random()<cfg.gCh&&f.energy>18){ai.gT=rr(16,26);h.guard=true;return{h,p,c:null};}
    if(Math.random()<.16)p.jump=true;
  }
  if(f.energy>=VS_SUPER&&ai.ultCD<=0&&dist<(C.ranged?230:130)){ai.ultCD=rr(cfg.ult[0],cfg.ult[1]);p.special=true;return{h,p,c:null};}
  // 拟人走位与停顿拉扯
  const want=C.ranged?118:30;
  if(ai.paceT<=0){ai.paceT=rr(22,48);ai.dir=dist>want+12?dir:(C.ranged&&dist<58?-dir:(Math.random()<.38?0:(Math.random()<.5?dir:-dir)));}
  if(ai.dir>0)h.right=true;else if(ai.dir<0)h.left=true;
  if(f.kcd<=0&&ai.skCD<=0&&dist<(C.ranged?225:108)){ai.skCD=rr(cfg.sk[0],cfg.sk[1]);ai.atkCD=Math.max(ai.atkCD,24);p.web=true;return{h,p,c:null};}
  if(ai.atkCD<=0&&dist<(C.ranged?168:40)){
    p.punch=true;if(o.y<GY-22&&Math.random()<.3)h.up=true;
    ai.burst=(ai.burst||0)+1;
    if(ai.burst>=cfg.burst){ai.burst=0;ai.atkCD=rr(cfg.atk[0],cfg.atk[1]);}else ai.atkCD=rr(12,18);
  }else if(dist>88&&Math.random()<cfg.jmp)p.jump=true;
  return{h,p,c:null};
}

function vsDrawPortrait(cid,x,y,sc,face){
  const C=VSC[cid];ctx.save();ctx.translate(Math.round(x),Math.round(y));ctx.scale((face||1)*sc,sc);
  if(C.kind==='hero'){
    const dp={hero:C.hero,onGround:true,vx:0,vy:0,attackT:0,moveType:'punch',combo:1,pound:false,special:0,specialT:0,slashT:0,hurtT:0,dead:false,shootT:0,shootAng:0,guard:false,flying:false,peiAnimT:0,sockWearT:0,cheer:false};
    if(C.hero==='dazhuan')drawDazhuanSprite(dp);else if(C.hero==='antman')drawAntmanSprite(dp);else if(C.hero==='hulk')drawHulkSprite(dp);
    else if(C.hero==='gangdan')drawGangdanSprite(dp);else if(C.hero==='raccoon')drawRaccoonPlayerSprite(dp);else drawPlayerSprite(dp);
  }else{
    const de={def:C.def,state:'idle',vx:0,vy:0,y:GY,face:1,seed:0,t:0,dead:false,phase2:false,noGauntlet:false};
    const d=C.def.draw;
    if(d==='joker')drawJoker(de);else if(d==='narrator')drawNarrator(de);else if(d==='wang')drawWang(de);
    else if(d==='pastor')drawPastor(de);else if(d==='thanos')drawThanos(de);else drawHuman(de);
  }
  ctx.restore();
}
function vsDrawBossShield(f,C){
  const parryWin=f.guardT<=10||f.blockT>8,hx=14+(f.blockT>0?2:0),hy=-22,RX=12,RY=22,col=parryWin?'#fde047':C.col||'#38bdf8';
  ctx.globalAlpha=f.energy<15&&frame%8<4?.4:.88;
  ctx.fillStyle=parryWin?'rgba(253,224,71,.24)':'rgba(186,230,253,.18)';
  ctx.beginPath();ctx.ellipse(hx,hy,RX,RY,0,-Math.PI/2,Math.PI/2);ctx.fill();
  ctx.strokeStyle=col;ctx.lineWidth=1.8;ctx.beginPath();ctx.ellipse(hx,hy,RX,RY,0,-Math.PI/2,Math.PI/2);ctx.stroke();
  ctx.globalAlpha=1;
}
function vsDrawFighter(f){
  if(!f)return;
  const C=VSC[f.cid],sx=Math.round(f.x),sy=Math.round(f.y),pCol=f.side===0?'#38bdf8':'#f472b6';
  const szM=f.tiny?.36:(f.giant>0?1.9:1);
  ctx.save();ctx.translate(sx,sy);
  ell(0,GY-f.y,Math.round(C.w*.45*szM)+2,2,'rgba(0,0,0,.35)');
  // P1/P2 脚下区分光环（镜像对战也能一眼分辨）
  if(!f.dead){ctx.strokeStyle=pCol;ctx.globalAlpha=.55;ctx.lineWidth=1;ctx.beginPath();ctx.ellipse(0,GY-f.y,Math.round(C.w*.42*szM)+3,2.5,0,0,Math.PI*2);ctx.stroke();ctx.globalAlpha=1;}
  if(f.inv>0&&!f.dead&&f.grabbedBy<0&&!(f.act&&f.act.sp)&&Math.floor(f.inv/3)%2){ctx.restore();return;}
  // 灭霸力量宝石激光 & 八爪博士机械触手（在人物缩放前用世界方向绘制）
  if(C.id==='thanos'&&f.act&&f.act.an==='powerFire'&&!f.dead){
    const bx0=f.face>0?20:-sx-10,bw=f.face>0?(W-sx+10-20):(sx+10-20);
    r(bx0,-28,bw,18,'rgba(147,51,234,.45)');r(bx0,-25,bw,12,'#a855f7');r(bx0,-22,bw,6,'#f0abfc');r(bx0,-20,bw,2,'#fff');
  }
  if(C.id==='octo'&&f.tentLen>0){
    for(let x=0;x<f.tentLen;x+=6){const yy=-14+Math.sin(x/8+frame/2)*1.5;r(f.face*x-3,yy,7,7,'#6b7280');r(f.face*x-1,yy+2,3,3,'#4b5563');}
    r(f.face*f.tentLen-4,-18,9,12,'#9ca3af');r(f.face*(f.tentLen+4)-2,-19,4,3,'#d1d5db');r(f.face*(f.tentLen+4)-2,-9,4,3,'#d1d5db');
  }
  if(f.rollT>0){ctx.translate(0,-16);ctx.rotate(f.face*frame*.58);ctx.translate(0,16);}
  else if(f.dead)ctx.rotate(-f.face*Math.PI/2*Math.min(1,f.deadT/12));
  else if(f.act&&f.act.kind==='mel'&&f.act.t>=f.act.a0&&f.act.t<=f.act.a1+2)ctx.translate(f.face*3,0);
  FLASH=f.flash>2&&!f.dead;
  if(f.act&&f.act.armor&&frame%6<3&&!f.dead)FLASH=true;
  if(C.kind==='hero'){
    ctx.scale(f.face*szM,szM);
    const sp={hero:C.hero,onGround:f.onGround,vx:f.vx,vy:f.vy,face:f.face,y:f.y,
      attackT:f.act&&(f.act.mt||f.act.id==='J')?Math.max(4,Math.min(12,f.act.dur-f.act.t)):0,
      moveType:(f.act&&f.act.mt)?f.act.mt:'punch',combo:(f.act&&f.act.cb)?f.act.cb:1,
      pound:!!(f.act&&f.act.pound),special:(f.act&&f.act.sp)?f.act.sp:0,
      specialT:(f.act&&f.act.sp===4)?(f.act.dur-f.act.t):0,
      slashT:(f.act&&f.act.mt==='blinkSlash')?10:0,hurtT:f.hurtT,dead:f.dead,deadT:Math.max(0,110-f.deadT),
      shootT:f.shootT,shootAng:f.shootAng,guard:f.guard,guardT:f.guardT,blockT:f.blockT,energy:f.energy*3,
      flying:f.flying,peiAnimT:f.peiT,grabTarget:f.grab,sockWearT:(f.act&&f.act.sp===5)?999:0,cheer:false};
    if(C.hero==='dazhuan')drawDazhuanSprite(sp);else if(C.hero==='antman')drawAntmanSprite(sp);else if(C.hero==='hulk')drawHulkSprite(sp);
    else if(C.hero==='gangdan')drawGangdanSprite(sp);else if(C.hero==='raccoon')drawRaccoonPlayerSprite(sp);else drawPlayerSprite(sp);
    FLASH=false;
    if(f.guard){if(C.hero==='dazhuan')drawMagicShield(sp);else if(C.hero==='hulk')drawHulkShield(sp);else if(C.hero==='gangdan')drawGangdanShield(sp);
      else if(C.hero==='raccoon')drawRaccoonShield(sp);else if(C.hero==='antman')vsDrawBossShield(f,C);else drawShield(sp);}
  }else{
    const sc=(f.car?VSD_CAR.scale:C.sc)*szM;ctx.scale(f.face*sc,sc);
    const ep={def:f.car?VSD_CAR:C.def,state:f.hurtT>0?'hurt':(f.st.stun>0||f.st.charm>0)?'dizzy':f.grab?'grabHold':(f.act?f.act.an:'walk'),
      vx:f.vx,vy:f.vy,y:f.y,face:f.face,seed:f.side*37,t:f.grab?frame:(f.act?f.act.t+4:0),dead:f.dead,
      stomachAche:f.st.poop>0,heartEyes:f.st.charm>0,snapPose:!!(f.act&&f.act.id==='L'&&C.id==='thanos'),
      phase2:f.energy>=VS_SUPER,noGauntlet:false,laugh:!!(f.act&&f.act.id==='L'&&C.id==='joker'),domainPose:!!(f.act&&f.act.id==='L'&&C.id==='joker')};
    const dr=ep.def.draw;
    if(dr==='clowncar')drawClownCar(ep);else if(dr==='joker')drawJoker(ep);else if(dr==='narrator')drawNarrator(ep);
    else if(dr==='wang')drawWang(ep);else if(dr==='pastor')drawPastor(ep);else if(dr==='thanos')drawThanos(ep);else drawHuman(ep);
    FLASH=false;
    if(f.guard)vsDrawBossShield(f,C);
  }
  if(f.st.root>0&&!f.dead){for(let i=0;i<4;i++)r(-10,-32+i*8,20,1,'#f1f5f9');r(-8,-34,1,32,'#f1f5f9');r(8,-34,1,32,'#f1f5f9');}
  ctx.restore();
  if(!f.dead){
    const vh=vsVH(f),topY=sy-vh,nearHud=topY-15<40;
    const pTagY=nearHud?sy+10:topY-6,stTagY=nearHud?sy+18:topY-14;
    txt(f.side===0?'P1':'P2',sx,pTagY,6,pCol);
    if(f.st.poop>0){ctx.strokeStyle='#22c55e';ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(sx,sy-vh*.5,20,0,Math.PI*2*(f.st.poop/60));ctx.stroke();}
    if(f.st.charm>0)txt('♥  ♥',sx,Math.max(42,topY-15)+Math.sin(frame/5)*2,9,'#f43f5e');
    const tags=[];
    if(f.act&&f.act.id==='L')tags.push('霸体');
    if(f.giant>0)tags.push('巨人 '+(f.giant/60).toFixed(1)+'s');
    if(f.tiny)tags.push('微缩');
    if(f.flying)tags.push('飞行锁敌');
    if(f.st.root>0)tags.push('粘住');
    if(f.st.poop>0)tags.push('拉裤兜');
    if(f.st.poison>0)tags.push('中毒');
    if(f.st.slow>0)tags.push('减速');
    if(f.st.weak>0)tags.push('弱化×'+f.st.weak);
    if(f.st.vuln>0)tags.push('易伤+35%');
    if(f.st.stun>0)tags.push('眩晕');
    if(tags.length)txt(tags.slice(0,2).join('·'),sx,stTagY,5.8,f.giant>0?'#38bdf8':f.st.poison>0||f.st.poop>0?'#4ade80':'#f472b6');
    const p2Loc=vs&&vs.mode==='local'&&f.side===1;
    if(f.grab&&f.grab.mode==='mash')txt((p2Loc?'狂按小键盘1赔! ×':'狂按 J 赔! ×')+f.grab.hits,sx,Math.max(42,topY-22),7.5,frame%8<4?'#fde047':'#4ade80');
    if(f.grabbedBy>=0)txt(p2Loc?'连按方向/小键盘1挣脱!':'连按方向/J挣脱!',sx,Math.max(42,topY-22),6.5,'#7dd3fc');
  }
}
