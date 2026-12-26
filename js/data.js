'use strict';
// ================== 数据 ==================
const ETYPES={
  thug:{draw:'human',hp:28,spd:.6,w:14,h:32,dmg:7,range:12,windup:26,cool:55,score:100,c:{shirt:'#7c3aed',pants:'#334155',skin:'#f1c27d',hair:'#1f2937',shoe:'#111',mask:true}},
  knife:{draw:'human',hp:22,spd:1.0,w:14,h:32,dmg:9,range:14,windup:16,cool:45,score:150,knife:true,c:{shirt:'#15803d',pants:'#1f2937',skin:'#e0ac69',hair:'#dc2626',shoe:'#111'}},
  gunner:{draw:'human',hp:20,spd:.55,w:14,h:32,dmg:8,ranged:true,keep:95,windup:40,cool:95,score:150,gun:true,c:{shirt:'#b45309',pants:'#3f3f46',skin:'#c68642',hair:'#111',shoe:'#111',cap:'#1e3a8a'}},
  drone:{draw:'drone',hp:14,spd:.8,w:16,h:12,fly:true,dmg:8,windup:30,cool:80,score:120},
  brute:{draw:'human',boss:true,name:'大锤哥',quote:'这家汉堡店归我了！',hp:200,spd:.6,scale:1.6,w:24,h:50,dmg:14,range:22,score:2000,moves:['punch','charge','jump','punch'],c:{shirt:'#f1f5f9',pants:'#4d7c0f',skin:'#d29b6c',hair:'#d29b6c',shoe:'#3f2a14',glasses:'#111',arms:'skin'}},
  volt:{draw:'human',boss:true,name:'电击男 · 伏特',quote:'尝尝十万伏特吧，胖子！',hp:220,spd:.8,scale:1.3,w:20,h:42,dmg:12,range:18,score:3000,shots:3,orbColor:'#facc15',moves:['shoot','teleport','punch','shoot','teleport'],c:{shirt:'#1e3a8a',pants:'#1e3a8a',skin:'#fde68a',hair:'#facc15',shoe:'#facc15',glasses:'#facc15',bolt:true}},
  octo:{draw:'human',boss:true,name:'八爪博士',quote:'你的体重……就是你的弱点！',hp:280,spd:.6,scale:1.4,w:22,h:45,dmg:13,range:20,score:5000,shots:4,orbColor:'#22d3ee',moves:['tentacle','shoot','jump','punch','tentacle'],c:{shirt:'#e5e7eb',pants:'#14532d',skin:'#f1c27d',hair:'#9ca3af',shoe:'#111',glasses:'#22d3ee',tentacles:true}},
  joker:{draw:'joker',boss:true,name:'67小丑',quote:'欢迎光临67餐厅！今天的特价菜是——你！',quote2:'6——7——！尝尝终极巧克力暴雨！',hp:400,spd:.72,scale:1.25,w:36,h:54,dmg:15,range:16,score:8000,tempo:.74,chargeSpd:5.1,chargeDmg:16,slamR:92,slamDmg:15,slamSauce:true,barColor:'#22c55e',moves:['sauce','spray','charge','jump','punch','sauce'],moves2:['rain','spray','rain','charge']},
  soldier:{draw:'human',hp:32,spd:.75,w:14,h:32,dmg:9,range:14,windup:20,cool:48,score:150,c:{shirt:'#3f6212',pants:'#365314',skin:'#e0ac69',hair:'#111',shoe:'#1c1917',milCap:true}},
  trooper:{draw:'human',hp:26,spd:.6,w:14,h:32,dmg:9,ranged:true,keep:105,windup:36,cool:88,score:180,gun:true,c:{shirt:'#3f6212',pants:'#365314',skin:'#f1c27d',hair:'#111',shoe:'#1c1917',milCap:true}},
  narrator:{draw:'narrator',boss:true,name:'讲解师',quote:'别乱动，吃我一枪！',quote2:'居然敢动望景伟？子弹管够！',hp:240,spd:.95,scale:1.2,w:16,h:48,dmg:11,range:14,score:5000,barColor:'#f59e0b',moves:['pistolBurst','pistolFan','reposition','pistolBurst']},
  wang:{draw:'wang',boss:true,name:'望景伟',quote:'没吃完？现在我来赔你！',quote2:'双倍来赔！别想跑！',hp:280,spd:.85,scale:1.25,w:22,h:48,dmg:12,range:18,score:5000,barColor:'#38bdf8',chargeSpd:4.6,chargeDmg:14,moves:['grab','punch','grab','charge']},
  pastor1:{draw:'pastor',boss:true,escapeOnZero:true,name:'老牧师小丑（推销中）',quote:'来一口石巴麻饮料，包你变滚木！',hp:260,spd:.68,scale:1.25,w:36,h:54,dmg:12,range:16,score:3000,barColor:'#a3e635',moves:['drinkLob','drinkSpread','punch','jump','drinkLob']},
  pastor2:{draw:'clowncar',boss:true,name:'老牧师小丑（马戏团车）',quote:'马戏团表演开始！看车撞飞你！',quote2:'动物们都给我加满血！冲啊！',hp:340,spd:.85,scale:1.15,w:44,h:46,dmg:14,range:18,score:9000,tempo:.82,chargeSpd:5.3,chargeDmg:16,barColor:'#fb923c',moves:['carCharge','healPotion','carCharge','drinkLob','healPotion']},
  monkey:{draw:'monkey',animal:true,name:'猴子',hp:105,spd:1.15,w:18,h:24,dmg:9,cool:78,score:600},
  elephant:{draw:'elephant',animal:true,name:'大象',hp:210,spd:.58,w:36,h:36,dmg:12,range:18,cool:70,score:1200},
  pig:{draw:'pig',animal:true,name:'猪',hp:75,spd:.55,w:20,h:18,dmg:0,cool:999,score:400},
  thanos:{draw:'thanos',boss:true,thanos:true,name:'灭霸',quote:'我是天命！准备好迎接响指吧！',quote2:'无限宝石全开！跪下吧！',hp:720,spd:.78,scale:1.25,w:38,h:60,dmg:36,range:20,score:15000,tempo:.74,barColor:'#a855f7',
    moves:['powerBeam','spaceMeteor','realityStorm','gauntletSlam','timeWarp','punch'],
    moves2:['infinityBurst','spaceMeteor','powerBeam','realityStorm','timeWarp']},
  thanosRaw:{draw:'thanos',boss:true,thanos:true,noGauntlet:true,name:'灭霸（无手套）',quote:'不用手套照样把你赔飞！',quote2:'狂暴肉搏！别想跑，我要赔了你！',hp:720,spd:.88,scale:1.25,w:38,h:60,dmg:34,range:20,score:15000,tempo:.72,chargeSpd:5.3,chargeDmg:38,slamR:86,slamDmg:36,barColor:'#a855f7',
    moves:['grab','punch','charge','jump','grab','punch'],
    moves2:['grab','charge','jump','grab']},
  rdj1:{draw:'rdj',boss:true,rdj:true,rdjPhase:1,name:'RDJ',quote:'爱慕杰，你的时代过去了！',quote2:'尝尝毁灭博士的绿色魔法与烈焰！',hp:1800,spd:.92,scale:1.25,w:46,h:58,dmg:28,range:24,score:30000,tempo:.56,chargeSpd:5.4,chargeDmg:30,slamR:92,slamDmg:32,barColor:'#22c55e',
    moves:['doomOrb','doomFire','doomHoming','doomCircle','doomPillar','doomShield','punch'],
    moves2:['doomHoming','doomPillar','doomFire','doomCircle','doomOrb','doomShield','jump']},
  rdj2:{draw:'rdj',boss:true,rdj:true,rdjPhase:2,name:'巨型 RDJ',quote:'爱慕杰，分出胜负吧！',quote2:'整个广场都给我化作废墟吧！！',hp:4000,spd:.98,scale:1.85,w:68,h:86,dmg:44,range:32,score:60000,tempo:.50,chargeSpd:5.8,chargeDmg:48,slamR:124,slamDmg:50,barColor:'#10b981',
    moves:['doomOrb','doomFire','doomHoming','doomCircle','doomPillar','doomShield','punch'],
    moves2:['doomHoming','doomPillar','doomFire','doomCircle','doomOrb','jump']},
};
const LEVELS=[
  {ch:1,short:'1-1 午夜街头',name:'第一章 · 午夜街头',theme:'street',len:1000,
   intro:['深夜，彼得·胖克刚吃完第五份夜宵。','突然，街角的汉堡店传来尖叫——','“有人抢劫汉堡啦！”','……这绝对不能忍！'],
   waves:[{x:200,list:['thug','thug']},{x:460,list:['thug','gunner','thug']},{x:700,list:['knife','thug','knife']},{x:860,boss:'brute'}],
   items:[{x:600,type:'burger'}]},
  {ch:1,short:'1-2 霓虹天台',name:'第一章 · 霓虹天台',theme:'roof',len:1100,
   intro:['大锤哥招供了：','他们在替“八爪博士”收集全城的汉堡秘方。','爱慕杰喘着粗气爬上了天台……','（电梯坏了，真的很累）'],
   waves:[{x:200,list:['knife','knife','thug']},{x:480,list:['gunner','drone','gunner']},{x:760,list:['drone','knife','drone','thug']},{x:960,boss:'volt'}],
   items:[{x:330,type:'cola'},{x:820,type:'burger'}]},
  {ch:1,short:'1-3 八爪实验室',name:'第一章 · 八爪实验室',theme:'lab',len:1100,
   intro:['顺着天台的秘密通道，','爱慕杰挤进了八爪博士的地下实验室。','（通道有点窄，卡了十分钟）','“把汉堡秘方还给我！”'],
   waves:[{x:200,list:['drone','thug','drone']},{x:480,list:['knife','gunner','knife','gunner']},{x:760,list:['drone','knife','drone','thug','gunner']},{x:960,boss:'octo'}],
   items:[{x:360,type:'burger'},{x:620,type:'cola'},{x:880,type:'burger'}]},
  {ch:1,short:'1-4 67餐厅',name:'第一章 · 67餐厅',theme:'diner',len:540,
   intro:['领域展开！67餐厅！'],
   piles:[110,195,280,365,450],
   waves:[{x:0,boss:'joker',piles:true}],
   items:[{x:240,type:'cola'}]},
  {ch:1,short:'1-5 67广场',name:'第一章 · 67广场',theme:'plaza',len:1050,
   intro:['走出67餐厅，来到67广场……'],
   plazaCut:true,
   piles:[{x:135,giant:true,maxBites:3,hpBonus:50,energyBonus:35}],
   waves:[{x:230,list:['soldier','soldier','trooper']},{x:540,list:['soldier','trooper','soldier','trooper']},{x:820,bosses:['narrator','wang']}],
   items:[{x:420,type:'burger'},{x:720,type:'cola'}]},
  {ch:1,short:'1-6 67广场(白)',name:'第一章 · 67广场(白)',theme:'plazaDay',len:760,
   intro:['晴朗的白天，67广场竟传来奇怪的叫卖声……'],
   pastorStart:true,
   waves:[{x:0,boss:'pastor1'},{x:0,boss:'pastor2',companions:['monkey','elephant','pig']}],
   items:[]},
  {ch:2,short:'2-1 终局荒土',name:'第二章 · 1400万种结局（未完结）(1)',theme:'endgame',len:460,
   intro:['复联4终局战场……灭霸正要打响指！'],
   thanosStart:true,
   waves:[{x:0,boss:'thanos'}],
   items:[{x:150,type:'burger'},{x:310,type:'cola'}]},
  {ch:2,short:'2-2 奇异大专',name:'第二章 · 1400万种结局（未完结）(2)',theme:'endgame',len:460,hero:'dazhuan',
   intro:['这只是1400万个结局的冰山一角，与此同时，奇异大专','也站到了复联4决战荒土的灭霸面前！','“时间宝石在手，看我把灭霸送去读专科！”'],
   thanosStart:true,
   waves:[{x:0,boss:'thanos'}],
   items:[{x:150,type:'burger'},{x:310,type:'cola'}]},
  {ch:2,short:'2-3 蚁人潜行',name:'第二章 · 1400万种结局（未完结）(3)',theme:'antmaze',len:1280,hero:'antman',maze:true,
   intro:['第1400万零一种离谱结局：','蚁人缩小潜入了一条神秘的紫色通道……','后面有绿色圆柱体逼近，还会喷射白色液体！','别离它太远（否则紫色通道收缩夹死），到终点按 L 变大！'],
   waves:[{x:0,boss:'thanos'}],
   items:[]},
  {ch:2,short:'2-4 绿巨人单挑',name:'第二章 · 1400万种结局（未完结）(4)',theme:'endgame',len:460,hero:'hulk',hulkStart:true,
   intro:['回到原本主线，怒火中烧的绿巨人站到了灭霸面前……'],
   waves:[{x:0,boss:'thanosRaw'}],
   items:[{x:150,type:'burger'},{x:310,type:'cola'}]},
  {ch:2,short:'2-5 钢蛋侠',name:'第二章 · 1400万种结局（未完结）(5)',theme:'endgame',len:460,hero:'gangdan',gangdanStart:true,
   intro:['钢蛋侠到处找不到小浣熊，终于在荒土盯上了宝石灭霸……'],
   waves:[{x:0,boss:'thanos'}],
   items:[{x:150,type:'burger'},{x:310,type:'cola'}]},
  {ch:2,short:'2-6 小浣熊',name:'第二章 · 1400万种结局（未完结）(6)',theme:'endgame',len:460,hero:'raccoon',raccoonStart:true,
   intro:['终局荒土上，轮到重要伙伴小浣熊亲自上阵单挑灭霸！'],
   waves:[{x:0,boss:'thanos'}],
   items:[{x:150,type:'burger'},{x:310,type:'cola'}]},
  {ch:2,short:'2-7 雷霆打击',name:'第二章 · 1400万种结局（未完结）(7)',theme:'endgame',len:460,hero:'thor',thorStart:true,
   intro:['终局荒土上乌云压顶，雷神高举雷神之锤降临！'],
   waves:[{x:0,boss:'thanos'}],
   items:[{x:150,type:'burger'},{x:310,type:'cola'}]},
  {ch:3,short:'3-1 67广场',name:'第三章 · 67广场',theme:'plaza',len:480,hero:'amj',rdjStart:1,
   intro:['67广场夜色骤变，一道绿色身影踏空而来……'],
   waves:[{x:0,boss:'rdj1'}],
   items:[{x:140,type:'burger'},{x:330,type:'cola'}]},
  {ch:3,short:'3-2 废墟决战',name:'第三章 · 废墟决战',theme:'plazaRuins',len:520,hero:'amj',giantMode:true,rdjStart:2,
   intro:['67广场在剧烈爆炸中化作废墟，巨型决战一触即发！'],
   waves:[{x:0,boss:'rdj2'}],
   items:[{x:150,type:'burger'},{x:360,type:'cola'}]},
];

// ================== 第二章第三关：蚁人紫色通道迷宫 ==================
const MAZE_SEGS=[
  {x1:18,y1:84,x2:244,y2:122,o:'h'},
  {x1:220,y1:46,x2:256,y2:158,o:'v'},
  {x1:220,y1:46,x2:425,y2:80,o:'h',dead:0,dx:425,dy:63},
  {x1:220,y1:124,x2:465,y2:158,o:'h'},
  {x1:430,y1:84,x2:466,y2:158,o:'v'},
  {x1:430,y1:84,x2:570,y2:118,o:'h'},
  {x1:540,y1:44,x2:576,y2:160,o:'v'},
  {x1:540,y1:126,x2:755,y2:160,o:'h',dead:1,dx:755,dy:143},
  {x1:540,y1:44,x2:790,y2:78,o:'h'},
  {x1:754,y1:44,x2:790,y2:124,o:'v'},
  {x1:754,y1:90,x2:880,y2:124,o:'h'},
  {x1:850,y1:44,x2:886,y2:162,o:'v'},
  {x1:850,y1:44,x2:1085,y2:78,o:'h',dead:2,dx:1085,dy:61},
  {x1:850,y1:126,x2:1125,y2:160,o:'h'},
  {x1:1090,y1:82,x2:1126,y2:160,o:'v'},
  {x1:1090,y1:72,x2:1248,y2:136,o:'end',end:true},
];
const MAZE_PATH=[[36,103],[238,103],[238,141],[448,141],[448,101],[558,101],[558,61],[772,61],[772,107],[868,107],[868,143],[1108,143],[1108,104],[1205,104]];
// ================== 背景 ==================
function makeBuildings(R,len,minW,maxW,minH,maxH){const a=[];let x=-30;while(x<len){const w=minW+R()*(maxW-minW)|0,h=minH+R()*(maxH-minH)|0,wins=[];
  for(let wy=6;wy<h-4;wy+=7)for(let wx=3;wx<w-4;wx+=6)if(R()<.42)wins.push([wx,wy]);a.push({x,w,h,wins,prop:R()});x+=w+(R()*8|0);}return a;}
function genBG(theme,len){const R=rng(theme==='street'?7:theme==='roof'?13:29);const stars=[];for(let i=0;i<45;i++)stars.push([R()*480,R()*100,R()]);
  return{theme,stars,far:makeBuildings(R,len*.25+W+60,20,46,40,95),near:makeBuildings(R,len*.55+W+60,28,62,30,80)};}
function layer(arr,off,base,col,win,props){for(const b of arr){const x=b.x-off;if(x+b.w<-20||x>W+20)continue;r(x,base-b.h,b.w,b.h+(H-base),col);if(win)for(const w of b.wins)r(x+w[0],base-b.h+w[1],3,3,win);if(props)props(b,x,base);}}
function drawBG(b,cam){
  if(b.theme==='street'){
    ['#070b22','#0b1230','#10193f','#16214f','#1d2a5e','#24336b'].forEach((c,i)=>r(0,i*18,W,18,c));r(0,108,W,60,'#24336b');
    for(const s of b.stars){const x=((s[0]-cam*.03)%480+480)%480;if(x<W)r(x,s[1],1,1,((frame/15+s[2]*20)|0)%9?'#fff':'#6677ff');}
    const mx=262-cam*.02;ell(mx,30,11,11,'#fdf2c4');ell(mx-4,27,2,2,'#e6d9a2');ell(mx+4,34,3,2,'#e6d9a2');
    layer(b.far,cam*.25,GY-26,'#151c40','#2c3a78');
    layer(b.near,cam*.55,GY-8,'#1f2550','#f5cf62',(bb,x,base)=>{if(bb.prop>.75){r(x+4,base-bb.h-10,1,10,'#151a3a');if((frame>>4)%2)r(x+3,base-bb.h-12,3,2,'#ff3b3b');}});
    r(0,GY-8,W,14,'#4b5063');for(let x=-(cam%24);x<W;x+=24)r(x,GY-8,1,14,'#3b3f50');r(0,GY-8,W,1,'#6b7084');
    r(0,GY+6,W,2,'#2b2e3a');r(0,GY+8,W,H,'#24252d');for(let x=-(cam%40);x<W;x+=40)r(x,GY+15,18,2,'#d4c15a');
    for(let wx=Math.floor((cam-60)/200)*200+120;wx<cam+W+60;wx+=200){const x=wx-cam;
      ctx.fillStyle='rgba(255,240,150,0.07)';ctx.beginPath();ctx.moveTo(x+4,GY-58);ctx.lineTo(x-14,GY+4);ctx.lineTo(x+26,GY+4);ctx.fill();
      r(x,GY-60,2,62,'#2d3142');r(x-1,GY-62,11,3,'#2d3142');r(x+5,GY-59,4,2,'#fff6c2');}
  }else if(b.theme==='roof'){
    ['#2b1055','#4a1566','#7a1f6e','#b0326c','#e0556a','#f78c5a','#fbb862'].forEach((c,i)=>r(0,i*16,W,16,c));r(0,112,W,60,'#fbb862');
    const sx=170-cam*.03;for(let dy=-26;dy<=26;dy++){const w=Math.round(26*Math.sqrt(1-dy*dy/676));const y=118+dy;if(dy>0&&dy%5<2)continue;r(sx-w,y,w*2,1,'#ffd27a');}
    layer(b.far,cam*.25,GY-22,'#4a1a5e','#6b2a72');
    layer(b.near,cam*.55,GY-8,'#2a1240','#ff9e7a',(bb,x,base)=>{const top=base-bb.h;
      if(bb.prop>.6){const tx=x+bb.w/2-7;r(tx,top-7,2,7,'#1a0a28');r(tx+12,top-7,2,7,'#1a0a28');r(tx-1,top-20,16,13,'#3a1a52');r(tx-2,top-22,18,2,'#1a0a28');r(tx-1,top-15,16,1,'#1a0a28');}
      else if(bb.prop<.25){r(x+5,top-16,1,16,'#1a0a28');r(x+2,top-12,7,1,'#1a0a28');if((frame>>4)%2)r(x+4,top-18,3,2,'#ff3b3b');}});
    r(0,GY-8,W,H,'#3f3a4a');r(0,GY-10,W,3,'#625a72');
    for(let row=0;row<4;row++){const y=GY-6+row*7;const o=row%2?12:0;for(let x=-((cam+o)%24);x<W;x+=24)r(x,y,1,7,'#332f3c');r(0,y,W,1,'#332f3c');}
    for(let wx=Math.floor((cam-60)/170)*170+90;wx<cam+W+60;wx+=170){const x=wx-cam;r(x,GY-24,24,16,'#8a8f9c');r(x,GY-24,24,2,'#a7acb8');ell(x+12,GY-16,5,5,'#5c6070');r(x+7,GY-16,10,1,(frame>>2)%2?'#3c4050':'#8a8f9c');r(x+11,GY-21,1,10,(frame>>2)%2?'#8a8f9c':'#3c4050');}
  }else if(b.theme==='diner'){
    // 67餐厅：复古哥谭风甜品汉堡餐厅
    r(0,0,W,16,'#1c0916');r(0,15,W,2,'#b45309');
    r(0,17,W,79,'#361426');
    const po=cam*.5;
    for(let x=-(po%14);x<W;x+=14)r(x,17,4,79,'#451a30');
    // 拱形哥谭夜景窗
    for(let wx=Math.floor((po-40)/170)*170+32;wx<po+W+40;wx+=170){const x=wx-po;
      r(x-2,24,44,62,'#5c2b12');r(x,26,40,58,'#0a0f24');
      r(x+3,56,9,28,'#1c1836');r(x+14,48,11,36,'#17132e');r(x+27,59,10,25,'#211b3d');
      r(x+16,52,2,2,'#4ade80');r(x+20,58,2,2,'#facc15');r(x+5,62,2,2,'#a855f7');
      ell(x+30,36,5,5,'#d9f99d');
      r(x+19,26,2,58,'#5c2b12');r(x,54,40,2,'#5c2b12');}
    // 霓虹「67 餐厅」大招牌
    for(let wx=Math.floor((po-80)/230)*230+106;wx<po+W+80;wx+=230){const x=wx-po;
      const glow=(frame>>4)%2;
      r(x-2,26,84,30,'#1b0816');r(x-1,27,82,28,glow?'#a855f7':'#7e22ce');r(x+1,29,78,24,'#140714');
      txt('67 餐厅',x+40,41,13,glow?'#4ade80':'#facc15');
      r(x+4,53,72,1,'#f43f5e');}
    // 木质墙裙与腰线
    r(0,96,W,4,'#78350f');r(0,97,W,1,'#d97706');
    r(0,100,W,GY-108,'#2b101d');
    // 餐厅卡座 & 巧克力甜品柜台
    for(let wx=Math.floor((cam-80)/160)*160+18;wx<cam+W+80;wx+=160){const x=wx-cam;
      // 红色复古卡座与餐桌
      r(x,GY-34,12,26,'#7f1d1d');r(x+2,GY-32,8,20,'#dc2626');
      r(x+44,GY-34,12,26,'#7f1d1d');r(x+46,GY-32,8,20,'#dc2626');
      r(x+13,GY-23,30,4,'#f5e6c8');r(x+13,GY-21,30,2,'#dc2626');r(x+26,GY-19,4,11,'#52525b');
      r(x+19,GY-29,4,6,'#5c2b12');r(x+20,GY-30,2,1,'#facc15');r(x+32,GY-27,5,4,'#d97706');
      // 甜品柜台与巧克力酱桶
      const cx=x+74;
      r(cx,GY-30,62,22,'#52525b');r(cx,GY-30,62,3,'#e4e4e7');r(cx+2,GY-25,58,15,'#3f3f46');
      r(cx+6,GY-46,16,16,'#3f1d0b');r(cx+8,GY-44,12,12,'#6b2e13');r(cx+11,GY-42,3,8,'#b46936');r(cx+6,GY-48,16,2,'#d97706');
      r(cx+32,GY-40,22,10,'#991b1b');r(cx+34,GY-38,18,6,'#fde047');txt('67',cx+43,GY-35,6,'#7f1d1d');}
    // 悬挂吊灯与暖光锥
    for(let wx=Math.floor((cam-50)/110)*110+55;wx<cam+W+50;wx+=110){const x=wx-cam;
      ctx.fillStyle='rgba(255,220,130,0.06)';ctx.beginPath();ctx.moveTo(x-5,24);ctx.lineTo(x-34,GY-6);ctx.lineTo(x+34,GY-6);ctx.lineTo(x+5,24);ctx.fill();
      r(x,15,1,4,'#d97706');r(x-6,19,13,4,'#15803d');r(x-7,23,15,2,'#facc15');r(x-2,25,5,2,'#fef08a');}
    // 经典黑白格纹餐厅地板
    r(0,GY-8,W,H,'#2b121e');r(0,GY-9,W,2,'#92400e');
    for(let row=0;row<4;row++){const y=GY-7+row*8;const off=row%2?12:0;
      for(let x=-((cam+off)%24)-24;x<W+24;x+=24){r(x,y,12,8,row===0?'#e7d5b8':'#d6c2a3');r(x+12,y,12,8,row===0?'#3b1c26':'#2d141d');}}
  }else if(b.theme==='plaza'){
    // 67广场：走出67餐厅后的夜色城市广场
    ['#0c1230','#141b42','#1e2454','#2a2a63','#383070','#46377a'].forEach((c,i)=>r(0,i*18,W,18,c));r(0,108,W,52,'#46377a');
    for(const s of b.stars){const x=((s[0]-cam*.03)%480+480)%480;if(x<W)r(x,s[1],1,1,((frame/16+s[2]*20)|0)%8?'#fff':'#93c5fd');}
    const mx=252-cam*.02;ell(mx,28,10,10,'#fef3c7');ell(mx-3,25,2,2,'#fde68a');
    layer(b.far,cam*.22,GY-32,'#191d42','#33417a');
    // 左侧67餐厅正门外立面（刚走出餐厅）
    const dx=-cam;
    if(dx>-150&&dx<W+20){
      r(dx,GY-104,116,96,'#361426');r(dx,GY-104,116,3,'#b45309');r(dx+114,GY-104,3,96,'#1c0916');
      for(let y=GY-96;y<GY-12;y+=10)r(dx,y,114,1,'#4a1c30');
      // 霓虹「67 餐厅」门头招牌
      const gl=(frame>>4)%2;
      r(dx+10,GY-94,88,24,'#140714');r(dx+11,GY-93,86,22,gl?'#a855f7':'#7e22ce');r(dx+13,GY-91,82,18,'#1b0816');
      txt('67 餐厅',dx+54,GY-82,11,gl?'#4ade80':'#facc15');
      // 绿金条纹遮阳棚
      for(let i=0;i<11;i++)r(dx+4+i*10,GY-68,10,7,i%2?'#15803d':'#facc15');
      r(dx+4,GY-61,110,2,'#14532d');
      // 敞开的餐厅大门与暖光橱窗
      r(dx+16,GY-54,42,46,'#78350f');r(dx+19,GY-51,36,43,'#fef08a');r(dx+21,GY-49,32,39,'#7c2d12');r(dx+25,GY-45,24,35,'#fde68a');
      r(dx+66,GY-50,36,28,'#78350f');r(dx+68,GY-48,32,24,'#f59e0b');r(dx+70,GY-46,28,20,'#451a03');
    }
    // 广场行道树、路灯、长椅与「67广场」纪念喷泉
    for(let wx=Math.floor((cam-80)/190)*190+220;wx<cam+W+80;wx+=190){if(wx<155)continue;const x=wx-cam;
      // 广场修剪圆树
      r(x-42,GY-24,4,16,'#5c2b12');ell(x-40,GY-34,12,11,'#14532d');ell(x-42,GY-37,9,8,'#166534');
      // 复古广场双头路灯
      ctx.fillStyle='rgba(255,240,170,0.06)';ctx.beginPath();ctx.moveTo(x+4,GY-58);ctx.lineTo(x-20,GY-4);ctx.lineTo(x+28,GY-4);ctx.fill();
      r(x+3,GY-60,2,52,'#334155');r(x-4,GY-62,16,3,'#334155');r(x-4,GY-59,4,3,'#fef08a');r(x+8,GY-59,4,3,'#fef08a');
      // 石长椅
      r(x+26,GY-17,28,3,'#94a3b8');r(x+28,GY-14,3,6,'#475569');r(x+49,GY-14,3,6,'#475569');
    }
    for(const fx of[480,900]){const x=fx-cam;if(x<-70||x>W+70)continue;
      // 67广场中央地标雕塑喷泉
      r(x-30,GY-18,60,10,'#64748b');r(x-32,GY-20,64,3,'#cbd5e1');r(x-26,GY-17,52,5,'#0284c7');
      r(x-12,GY-44,24,26,'#475569');r(x-14,GY-46,28,3,'#94a3b8');
      r(x-18,GY-66,36,20,'#1e293b');r(x-17,GY-65,34,18,'#38bdf8');r(x-15,GY-63,30,14,'#0f172a');
      txt('67广场',x,GY-56,7,'#fde047');
      for(let i=0;i<5;i++){const phase=(frame*.22+i*1.3)%6;const wy=GY-20-Math.sin(phase/6*Math.PI)*18;r(x-20+i*10,wy,2,3,'#bae6fd');}
    }
    // 广场石砖地面
    r(0,GY-8,W,H,'#44403c');r(0,GY-9,W,2,'#a8a29e');
    for(let row=0;row<4;row++){const y=GY-7+row*8;const off=row%2?14:0;
      for(let x=-((cam+off)%28)-28;x<W+28;x+=28){r(x,y,27,7,row===0?'#57534e':'#44403c');r(x,y,27,1,'#78716c');}}
  }else if(b.theme==='plazaRuins'){
    // 第三章废墟：被 RDJ 爆炸摧毁的 67 广场废墟
    ['#05110a','#081e11','#0d2b18','#15351f','#1e3a28','#26201a'].forEach((c,i)=>r(0,i*18,W,18,c));r(0,108,W,52,'#26201a');
    for(let i=0;i<6;i++){const cx=(((i*80-frame*.1-cam*.05)%440)+440)%440-40,cy=16+(i%3)*12;
      ell(cx,cy,26,7,'rgba(6,24,14,.72)');ell(cx+14,cy+3,18,5,'rgba(16,44,24,.52)');}
    if(frame%150<5){const lx=64+(Math.floor(frame/150)*83)%200;ctx.strokeStyle='#4ade80';ctx.lineWidth=1.6;ctx.beginPath();ctx.moveTo(lx,0);ctx.lineTo(lx-8,28);ctx.lineTo(lx+6,54);ctx.lineTo(lx-5,86);ctx.stroke();}
    layer(b.far,cam*.22,GY-32,'#101915','#1f3b28');
    // 炸毁坍塌的67餐厅残垣
    const dx=-cam;
    if(dx>-150&&dx<W+20){
      r(dx,GY-78,74,70,'#27121b');r(dx+74,GY-48,28,40,'#1f0e16');r(dx,GY-80,62,4,'#44403c');
      r(dx+12,GY-68,54,18,'#140714');r(dx+14,GY-66,50,14,'#14532d');txt('67 废墟',dx+39,GY-59,8,'#4ade80');
      r(dx+16,GY-42,32,34,'#090509');r(dx+26,GY-38,14,10,'#166534');
      ell(dx+62,GY-14,10,5,'rgba(34,197,94,.38)');r(dx+60,GY-22+(frame%4),4,8,'#4ade80');
    }
    // 断裂喷泉、歪斜路灯与废墟碎石堆
    const fx=288-cam;
    if(fx>-60&&fx<W+60){
      r(fx-28,GY-14,54,6,'#3f3c38');r(fx-20,GY-26,18,12,'#57534e');r(fx+2,GY-18,16,8,'#44403c');
      r(fx-16,GY-40,26,14,'#1e293b');txt('67',fx-3,GY-33,7,'#4ade80');
      ell(fx+22,GY-12,9,4,'rgba(249,115,22,.32)');r(fx+20,GY-18+(frame%3),3,6,'#22c55e');
    }
    for(let wx=Math.floor((cam-60)/120)*120+84;wx<cam+W+60;wx+=120){const x=wx-cam;
      r(x,GY-34,3,26,'#334155');r(x-6,GY-34,12,2,'#475569');r(x+8,GY-16,18,8,'#3f3b37');r(x+12,GY-20,10,5,'#57534e');
      r(x+44,GY-22,12,14,'#2d2a26');ell(x+62,GY-8,16,3,'#090d0b');}
    // 绿焰火星与灰烬飘散
    for(let i=0;i<26;i++){
      const ex=(((i*47+frame*(.45+(i%3)*.2)-cam*.4)%W)+W)%W;
      const ey=(((i*29-frame*(.35+(i%2)*.25))%150)+150)%150;
      r(ex,ey,i%4?1:2,1,i%3===0?'#4ade80':i%3===1?'#a3e635':'#64748b');
    }
    // 龟裂带绿火裂缝的广场地面
    r(0,GY-8,W,H,'#1c1917');r(0,GY-9,W,2,'#44403c');
    for(let x=-((cam)%36)-36;x<W+36;x+=36){
      r(x+4,GY-5,14,2,'#292524');r(x+18,GY-2,10,1,'#0c0a09');r(x+9,GY+3,12,2,'#292524');
      if((Math.abs(Math.floor((x+cam)/36)))%3===0)r(x+12,GY+4,6,1,frame%24<12?'#22c55e':'#84cc16');
    }
  }else if(b.theme==='plazaDay'){
    // 白天的67广场：晴空白云、马戏团彩旗、阳光喷泉与67餐厅门头
    ['#0284c7','#0ea5e9','#38bdf8','#7dd3fc','#bae6fd','#e0f2fe'].forEach((c,i)=>r(0,i*18,W,18,c));r(0,108,W,52,'#e0f2fe');
    // 灿烂太阳与白昼流云
    const sx=262-cam*.02;ell(sx,24,11,11,'#fef08a');ell(sx,24,8,8,'#fde047');
    for(let i=0;i<5;i++){const cx=(((i*95+frame*.12-cam*.08)%420)+420)%420-40,cy=18+(i%3)*14;
      ell(cx,cy,14,5,'#fff');ell(cx-8,cy+2,9,4,'#fff');ell(cx+9,cy+2,10,4,'#f1f5f9');}
    layer(b.far,cam*.22,GY-32,'#64748b','#cbd5e1');
    // 左侧67餐厅白天门面
    const dx=-cam;
    if(dx>-150&&dx<W+20){
      r(dx,GY-104,116,96,'#7f1d1d');r(dx,GY-104,116,3,'#d97706');r(dx+114,GY-104,3,96,'#450a0a');
      for(let y=GY-96;y<GY-12;y+=10)r(dx,y,114,1,'#991b1b');
      r(dx+10,GY-94,88,24,'#1b0816');r(dx+11,GY-93,86,22,'#a855f7');r(dx+13,GY-91,82,18,'#2e1065');
      txt('67 餐厅',dx+54,GY-82,11,'#fde047');
      for(let i=0;i<11;i++)r(dx+4+i*10,GY-68,10,7,i%2?'#16a34a':'#facc15');
      r(dx+4,GY-61,110,2,'#15803d');
      r(dx+16,GY-54,42,46,'#78350f');r(dx+19,GY-51,36,43,'#fef3c7');r(dx+21,GY-49,32,39,'#92400e');r(dx+25,GY-45,24,35,'#fde68a');
      r(dx+66,GY-50,36,28,'#78350f');r(dx+68,GY-48,32,24,'#bae6fd');r(dx+70,GY-46,12,20,'#e0f2fe');
    }
    // 马戏团彩色三角旗串（随画面飘动）
    const flagCols=['#ef4444','#facc15','#22c55e','#38bdf8','#a855f7'];
    for(let wx=Math.floor((cam-40)/18)*18;wx<cam+W+40;wx+=18){if(wx<120)continue;const x=wx-cam;
      const sag=Math.round(Math.sin((wx%180)/180*Math.PI)*12);const fy=34+sag;
      r(x,fy,18,1,'#334155');
      ctx.fillStyle=flagCols[((wx/18)|0)%flagCols.length];
      ctx.beginPath();ctx.moveTo(x+2,fy+1);ctx.lineTo(x+14,fy+1);ctx.lineTo(x+8,fy+10+Math.round(Math.sin(frame/10+wx)*1));ctx.fill();
    }
    // 白天广场绿树、路灯与长椅
    for(let wx=Math.floor((cam-80)/190)*190+220;wx<cam+W+80;wx+=190){if(wx<155)continue;const x=wx-cam;
      r(x-42,GY-24,4,16,'#78350f');ell(x-40,GY-34,12,11,'#15803d');ell(x-42,GY-37,9,8,'#22c55e');
      r(x+3,GY-60,2,52,'#475569');r(x-4,GY-62,16,3,'#475569');r(x-4,GY-59,4,3,'#e2e8f0');r(x+8,GY-59,4,3,'#e2e8f0');
      r(x+26,GY-17,28,3,'#b45309');r(x+28,GY-14,3,6,'#475569');r(x+49,GY-14,3,6,'#475569');
    }
    for(const fx of[400,660]){const x=fx-cam;if(x<-70||x>W+70)continue;
      r(x-30,GY-18,60,10,'#94a3b8');r(x-32,GY-20,64,3,'#e2e8f0');r(x-26,GY-17,52,5,'#0ea5e9');
      r(x-12,GY-44,24,26,'#64748b');r(x-14,GY-46,28,3,'#cbd5e1');
      r(x-18,GY-66,36,20,'#991b1b');r(x-17,GY-65,34,18,'#facc15');r(x-15,GY-63,30,14,'#7f1d1d');
      txt('67广场',x,GY-56,7,'#fde047');
      for(let i=0;i<5;i++){const phase=(frame*.24+i*1.3)%6;const wy=GY-20-Math.sin(phase/6*Math.PI)*20;r(x-20+i*10,wy,2,3,'#e0f2fe');}
    }
    // 阳光暖色石砖广场地面
    r(0,GY-8,W,H,'#a8a29e');r(0,GY-9,W,2,'#f5f5f4');
    for(let row=0;row<4;row++){const y=GY-7+row*8;const off=row%2?14:0;
      for(let x=-((cam+off)%28)-28;x<W+28;x+=28){r(x,y,27,7,row===0?'#d6d3d1':'#c7c2bc');r(x,y,27,1,'#e7e5e4');}}
  }else if(b.theme==='endgame'){
    // 复联4决战荒土：焚天焦土、残破复联基地废墟、浓烟闪电与飘浮火星
    ['#180914','#2a0f1d','#441720','#67221f','#8c331c','#b04b20'].forEach((c,i)=>r(0,i*18,W,18,c));r(0,108,W,52,'#7c2d12');
    // 末日乌云与偶发紫红闪电
    for(let i=0;i<6;i++){const cx=(((i*82-frame*.08-cam*.06)%440)+440)%440-40,cy=16+(i%3)*12;
      ell(cx,cy,26,7,'rgba(24,9,20,.65)');ell(cx+14,cy+3,18,5,'rgba(42,15,29,.6)');}
    if(frame%175<5){const lx=80+(Math.floor(frame/175)*97)%190;ctx.strokeStyle='#fde68a';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(lx,0);ctx.lineTo(lx-8,28);ctx.lineTo(lx+5,52);ctx.lineTo(lx-6,84);ctx.stroke();}
    // 远景焦黑山脉与崩塌复联基地剪影
    for(let wx=Math.floor((cam*.2-60)/90)*90;wx<cam*.2+W+90;wx+=90){const x=wx-cam*.2;
      ctx.fillStyle='#241118';ctx.beginPath();ctx.moveTo(x-30,GY-12);ctx.lineTo(x+14,GY-58-(Math.abs(wx)%28));ctx.lineTo(x+62,GY-12);ctx.fill();}
    // 坍塌的复联基地残骸与歪斜钢梁（标志性「A」字废墟）
    const rx=155-cam*.32;
    r(rx-44,GY-54,28,46,'#2b181d');r(rx-38,GY-68,16,16,'#2b181d');r(rx-42,GY-46,6,5,'#f97316');r(rx-26,GY-34,5,4,'#fb923c');
    r(rx+12,GY-64,34,56,'#26141a');r(rx+22,GY-78,12,18,'#26141a');r(rx+16,GY-50,7,6,'#ef4444');
    // 歪斜断掉的“A”徽记废墟
    ctx.strokeStyle='#573030';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(rx-8,GY-18);ctx.lineTo(rx+6,GY-72);ctx.lineTo(rx+14,GY-22);ctx.moveTo(rx-4,GY-38);ctx.lineTo(rx+14,GY-42);ctx.stroke();
    // 废墟冒烟与火焰火光
    for(const fx of[rx-32,rx+26,280-cam*.35]){
      const fy=GY-46+Math.sin(frame/5+fx)*2;
      ell(fx,fy-8-((frame*.4+fx)%18),7,5,'rgba(36,24,28,.45)');
      ell(fx,GY-16,8,4,'rgba(249,115,22,.45)');r(fx-2,GY-21+(frame%4),4,5,'#facc15');
    }
    // 中景碎石、弹坑与歪斜钢柱
    for(let wx=Math.floor((cam-60)/130)*130+40;wx<cam+W+60;wx+=130){const x=wx-cam;
      r(x,GY-20,16,12,'#3f2822');r(x+3,GY-24,9,5,'#57362c');r(x+10,GY-14,12,6,'#2c1b18');
      r(x+58,GY-32,3,24,'#44403c');r(x+56,GY-32,7,2,'#78716c');
      ell(x+90,GY-8,18,3,'#1f110e');ell(x+90,GY-8,12,2,'#451a03');
    }
    // 空中飘散的暗红/橙黄火星灰烬
    for(let i=0;i<26;i++){
      const ex=(((i*47+frame*(.45+(i%3)*.2)-cam*.4)%W)+W)%W;
      const ey=(((i*29-frame*(.35+(i%2)*.25))%150)+150)%150;
      r(ex,ey,i%4?1:2,1,i%3===0?'#fb923c':i%3===1?'#facc15':'#78716c');
    }
    // 焦黑龟裂的荒土地面
    r(0,GY-8,W,H,'#2b1b17');r(0,GY-9,W,2,'#5c3728');
    for(let x=-((cam)%36)-36;x<W+36;x+=36){
      r(x+4,GY-5,14,2,'#3d251e');r(x+18,GY-2,10,1,'#1a0f0c');r(x+9,GY+3,12,2,'#451a03');
      if((Math.abs(Math.floor((x+cam)/36)))%3===0){r(x+12,GY+4,6,1,'#ea580c');}
    }
  }else if(b.theme==='antmaze'){
    // 标题预览：深紫色脉冲通道纹理
    r(0,0,W,H,'#24053d');
    const pulse=Math.round(Math.sin(frame/12)*3);
    r(0,42+pulse,W,96-pulse*2,'#581c87');r(0,50+pulse,W,80-pulse*2,'#7e22ce');r(0,58+pulse,W,64-pulse*2,'#3b0764');
    for(let x=-((cam)%28)-28;x<W+28;x+=28){
      r(x,52+pulse,3,76-pulse*2,'rgba(168,85,247,.25)');
      ell(x+14,90,4,18,'rgba(192,132,252,.12)');
    }
  }else{
    r(0,0,W,GY,'#14303a');
    const po=cam*.6;for(let x=-(po%40);x<W;x+=40)r(x,0,1,GY,'#0d242c');r(0,44,W,1,'#0d242c');r(0,96,W,1,'#0d242c');
    for(let wx=Math.floor((po-60)/120)*120+50;wx<po+W+60;wx+=120){const x=wx-po;
      r(x-2,GY-80,30,5,'#5c6b73');r(x,GY-75,26,62,'#0b3d33');r(x+2,GY-60,22,47,'#16a34a');r(x+2,GY-60,22,2,'#4ade80');
      for(let i=0;i<4;i++){const by=GY-14-((frame*.6+i*13+wx)%46);r(x+5+((i*7+wx)%16),by,2,2,'#bbf7d0');}
      r(x+9,GY-46,8,10,'#14532d');r(x+11,GY-36,1,10,'#14532d');r(x+14,GY-36,1,10,'#14532d');
      r(x-2,GY-13,30,6,'#5c6b73');}
    r(0,8,W,6,'#4b5a61');r(0,8,W,1,'#76868e');for(let x=-(cam%60);x<W;x+=60)r(x,6,6,10,'#36434a');
    r(0,22,W,3,'#3b474d');
    for(let x=-(cam%150)+70;x<W;x+=150){r(x,30,6,4,'#333');r(x+1,34,4,3,(frame>>4)%2?'#ef4444':'#5a1515');}
    r(0,GY-8,W,H,'#2d3a40');for(let x=-((cam*2)%16)-16;x<W;x+=16){ctx.fillStyle='#eab308';ctx.beginPath();ctx.moveTo(x,GY-8);ctx.lineTo(x+8,GY-8);ctx.lineTo(x+4,GY-4);ctx.lineTo(x-4,GY-4);ctx.fill();}
    r(0,GY-4,W,1,'#111');for(let x=-(cam%32);x<W;x+=32)r(x,GY-3,1,30,'#1f292e');r(0,GY+10,W,1,'#1f292e');
  }
}

// ================== 第四关：巧克力酱 & 过场 ==================
function lobChoco(e,tx){const x0=e.x+e.face*22,y0=e.y-36,vy=-4.2,g=.14,t=(-vy+Math.sqrt(vy*vy+2*g*(GY-y0)))/g;
  projs.push({type:'choco',x:x0,y:y0,vx:clamp((tx-x0)/t,-4.4,4.4),vy,g,owner:'e',dmg:14,life:400});SFX.splat();}
function splash(x){for(let i=0;i<8;i++)parts.push({x,y:GY-3,vx:(Math.random()-.5)*3,vy:-Math.random()*2.5,g:.15,life:20,c:i%2?'#5b2a0e':'#7c3f16',s:2});
  puddles.push({x,life:250,w:8+(Math.random()*5|0)});if(puddles.length>12)puddles.shift();SFX.splat();}
function biteChoco(c,n){const p=player;c.bites+=(n||1);c.wob=10;SFX.bite();score+=50;
  for(let i=0;i<(c.giant?14:8);i++)parts.push({x:c.x+(Math.random()-.5)*(c.giant?24:12),y:GY-(c.giant?16:10),vx:(Math.random()-.5)*3.4,vy:-1-Math.random()*2.4,g:.15,life:22,c:i%2?'#5b2a0e':'#7c3f16',s:2});
  if(c.bites<c.maxBites){popText(c.giant?(c.bites===1?'吧唧!好大一坨!':'再啃最后一口!'):'吧唧!好甜!',c.x,GY-(c.giant?40:30),'#fbbf24',8);return;}
  c.eaten=true;p.maxHp+=c.hpBonus;p.hp=Math.min(p.maxHp,p.hp+c.hpBonus+20);p.energy=Math.min(MAX_ENERGY,p.energy+c.energyBonus);SFX.eat();score+=c.giant?500:250;sparks(c.x,GY-14,c.giant?16:10,'#7CFC7C');
  popText('血量上限 +'+c.hpBonus+'!',p.x,p.y-50,'#7CFC7C',c.giant?12:10);
  if(piles.every(q=>q.eaten)){
    if(LEVELS[levelIdx].plazaCut){waitT=45;plazaPending=true;popText('嗝~真撑！',p.x,p.y-66,'#fde047',10);}
    else{waitT=75;popText('全吃光了！血量上限 '+p.maxHp+'！嗝~',p.x,p.y-64,'#fde047',10);}}}
function startCutscene(){state='cutscene';cutMode='joker';cutT=0;projs=[];enemies=[];
  Object.assign(player,{x:Math.min(player.x,camX+92),vx:0,vy:0,y:GY,onGround:true,attackT:0,guard:false,face:1,shootT:0,hurtT:0,inv:0,squash:0,pound:false,special:0,grabbed:false});
  cutActors=[{type:'joker',def:ETYPES.joker,x:camX+W+34,y:GY,vx:-.85,vy:0,face:-1,state:'walk',t:0,flash:0,dead:false,entered:true,webbed:0,seed:0,sayT:0,tentLen:0,laugh:false,domainPose:false}];}
function startPlazaCutscene(){state='cutscene';cutMode='plaza';cutT=0;projs=[];enemies=[];
  Object.assign(player,{x:Math.min(player.x,camX+96),vx:0,vy:0,y:GY,onGround:true,attackT:0,guard:false,face:1,shootT:0,hurtT:0,inv:0,squash:0,pound:false,special:0,grabbed:false});
  cutActors=[
    {type:'narrator',def:ETYPES.narrator,x:camX+W+22,y:GY,vx:-1.1,vy:0,face:-1,state:'walk',t:0,flash:0,dead:false,entered:true,webbed:0,seed:0,sayT:0,tentLen:0},
    {type:'wang',def:ETYPES.wang,x:camX+W+58,y:GY,vx:-1.1,vy:0,face:-1,state:'walk',t:0,flash:0,dead:false,entered:true,webbed:0,seed:7,sayT:0,tentLen:0},
  ];SFX.boss();}
function lobDrink(e,tx){const x0=e.x+e.face*18,y0=e.y-34,vy=-4.3,g=.14,t=(-vy+Math.sqrt(vy*vy+2*g*(GY-y0)))/g;
  projs.push({type:'shibama',x:x0,y:y0,vx:clamp((tx-x0)/t,-4.4,4.4),vy,g,owner:'e',dmg:11,life:400});SFX.splat();}
function splashPoison(x){for(let i=0;i<10;i++)parts.push({x,y:GY-3,vx:(Math.random()-.5)*3.2,vy:-Math.random()*2.6,g:.14,life:22,c:i%2?'#4ade80':'#a3e635',s:2});
  puddles.push({x,life:300,w:12+(Math.random()*5|0),poison:true});if(puddles.length>12)puddles.shift();SFX.splat();}
function lobPotion(e,tg){const x0=e.x+e.face*14,y0=e.y-36,vy=-4.5,g=.14,t=(-vy+Math.sqrt(vy*vy+2*g*(GY-y0)))/g;
  projs.push({type:'potion',x:x0,y:y0,vx:clamp((tg.x-x0)/t,-4.8,4.8),vy,g,owner:'e',dmg:0,target:tg,life:300});SFX.heal();}
function healAnimal(tg,amt){const h=Math.min(amt,tg.maxhp-tg.hp);tg.hp+=h;sparks(tg.x,tg.y-16,12,'#4ade80');SFX.heal();
  popText('+'+(h||amt)+' 药剂回血!',tg.x,tg.y-tg.def.h-10,'#4ade80',9);}
function startPastorIntroCutscene(){state='cutscene';cutMode='pastor1';cutT=0;projs=[];enemies=[];
  Object.assign(player,{x:68,vx:0,vy:0,y:GY,onGround:true,attackT:0,guard:false,face:1,shootT:0,hurtT:0,inv:0,squash:0,pound:false,special:0,grabbed:false,poisonT:0});
  cutActors=[{type:'pastor1',def:ETYPES.pastor1,x:244,y:GY,vx:0,vy:0,face:-1,state:'drink',t:0,flash:0,dead:false,entered:true,webbed:0,seed:0,sayT:0,tentLen:0}];}
function startPastorEscapeCutscene(){state='cutscene';cutMode='pastor2';cutT=0;projs=[];enemies=[];puddles=[];bossRefs=[];activeWave=false;waveIdx=1;
  Object.assign(player,{x:Math.min(player.x,camX+95),vx:0,vy:0,y:GY,onGround:true,attackT:0,guard:false,face:1,shootT:0,hurtT:0,inv:0,squash:0,pound:false,special:0,grabbed:false,poisonT:0});
  cutActors=[{type:'pastor2',def:ETYPES.pastor2,x:camX+220,y:GY,vx:0,vy:0,face:-1,state:'idle',t:0,flash:0,dead:false,entered:true,webbed:0,seed:0,sayT:0,tentLen:0}];
  SFX.honk();shake=5;}
function finishPastorPhase2Cutscene(){
  state='play';camX=240;camLock=240;player.x=300;player.face=1;
  items.push({type:'burger',x:280,y:GY-20,vy:-2},{type:'cola',x:320,y:GY-20,vy:-2});
  startWave(LEVELS[5].waves[1]);
}
function startRaccoonCutscene(){
  state='cutscene';cutMode='raccoon';cutT=0;projs=[];enemies=[];puddles=[];skyPortals=[];
  Object.assign(player,{x:Math.min(player.x,camX+96),vx:0,vy:0,y:GY,onGround:true,attackT:0,guard:false,face:1,shootT:0,hurtT:0,inv:0,squash:0,pound:false,special:0,grabbed:false,poisonT:0,dead:false});
  cutActors=[];
  cutProps={rx:camX+W+24,ry:GY,rface:-1,rpose:'run'};
  SFX.tick();
}
function startThanosLowWinCutscene(th){
  state='cutscene';cutMode='thanosLow';cutT=0;projs=[];enemies=[];puddles=[];skyPortals=[];
  Object.assign(player,{x:camX+46,y:GY,vx:0,vy:0,face:1,onGround:true,dead:true,deadT:0,guard:false,attackT:0,hurtT:0,inv:0,special:0,grabbed:false});
  const ta=Object.assign({},th,{x:camX+234,y:GY,vx:0,vy:0,face:-1,state:'idle',dead:false,flash:0,sayT:0,snapPose:true,noGauntlet:false,excited:false,stomachAche:false,armoredTrap:false});
  cutActors=[ta];
  cutProps={rx:camX-26,ry:GY,rface:1,rpose:'run',rshow:false,gauntletDrop:false,gx:camX+206,
    strangeShow:false,sx:camX+150,sy:GY,spose:'portal',portalT:0,
    ironShow:false,ix:camX-24,iy:26,ipose:'fly',suitOff:false,suitFly:false,fx:0,fy:0,sweat:false};
  SFX.boss();
}
function startThanosSnapLoseCutscene(th){
  state='cutscene';cutMode='thanosSnap';cutT=0;projs=[];enemies=[];puddles=[];skyPortals=[];
  Object.assign(player,{x:camX+72,y:GY,vx:0,vy:0,face:1,onGround:true,dead:true,deadT:0,guard:false,attackT:0,hurtT:0,inv:0,special:0,grabbed:false});
  const ta=Object.assign({},th,{x:camX+224,y:GY,vx:0,vy:0,face:-1,state:'idle',dead:false,flash:0,sayT:0,snapPose:true,noGauntlet:false,excited:false,stomachAche:false,armoredTrap:false});
  cutActors=[ta];
  cutProps={snapped:false,ashFade:0,rx:camX-24,ry:GY,rface:1,rpose:'run',rshow:false};
  SFX.boss();
}
function startThanosBeatWinCutscene(){
  state='cutscene';cutMode='thanosBeat';cutT=0;projs=[];enemies=[];puddles=[];skyPortals=[];
  Object.assign(player,{x:camX+124,y:GY,vx:0,vy:0,face:1,onGround:true,dead:false,deadT:0,guard:false,attackT:0,hurtT:0,inv:0,special:0,grabbed:false});
  const ta={type:'thanos',def:ETYPES.thanos,x:camX+250,y:GY,vx:0,vy:0,face:-1,state:'dead',t:999,flash:0,dead:true,entered:true,webbed:0,seed:0,sayT:0,tentLen:0,noGauntlet:true};
  cutActors=[ta];
  cutProps={rx:camX-24,ry:GY,rface:1,rpose:'run',ix:camX+W+20,iy:24,iface:-1,ipose:'fly',gx:camX+218};
  SFX.win();
}
function startDazhuanLowWinCutscene(th){
  state='cutscene';cutMode='dazhuanLow';cutT=0;projs=[];enemies=[];puddles=[];skyPortals=[];
  Object.assign(player,{x:camX+46,y:GY,vx:0,vy:0,face:1,onGround:true,dead:false,deadT:0,guard:false,attackT:0,hurtT:10,inv:0,special:0,grabbed:false});
  const ta=Object.assign({},th,{x:camX+256,y:GY,vx:0,vy:0,face:-1,state:'idle',dead:false,flash:0,sayT:0,snapPose:true,noGauntlet:false,excited:false,stomachAche:false,armoredTrap:false});
  cutActors=[ta];
  // 预设海量女仆装绿巨人（从传送门涌出占满大半个屏幕！）
  const hulks=[];
  const rows=[
    {y:98,sc:.62,n:9,x0:18,step:22},
    {y:122,sc:.76,n:10,x0:12,step:21},
    {y:146,sc:.88,n:10,x0:16,step:20},
    {y:166,sc:1.0,n:9,x0:24,step:22},
  ];
  let idx=0;
  for(const rw of rows){
    for(let i=0;i<rw.n;i++){
      const tx=camX+rw.x0+i*rw.step+((idx*7)%7)-3;
      const py=rw.y+((idx*5)%5)-2;
      const pid=idx%5;
      hulks.push({px:camX+30+pid*44,py:68+(pid%2)*28,tx,ty:py,x:camX+30+pid*44,y:68+(pid%2)*28,sc:rw.sc,delay:185+idx*3,born:false,seed:idx});
      idx++;
    }
  }
  cutProps={portals:false,portalT:0,hulks,gauntletDrop:false,gx:camX+228,hearts:false};
  SFX.boss();
}
function startDazhuanBeatWinCutscene(){
  state='cutscene';cutMode='dazhuanBeat';cutT=0;projs=[];enemies=[];puddles=[];skyPortals=[];
  Object.assign(player,{x:camX+146,y:GY,vx:0,vy:0,face:1,onGround:true,dead:false,deadT:0,guard:false,attackT:0,hurtT:0,inv:0,special:0,grabbed:false});
  const ta={type:'thanos',def:ETYPES.thanos,x:camX+262,y:GY,vx:0,vy:0,face:-1,state:'dead',t:999,flash:0,dead:true,entered:true,webbed:0,seed:0,sayT:0,tentLen:0,noGauntlet:true};
  cutActors=[ta];
  cutProps={amjx:camX-34,rx:camX-64,ry:GY,rface:1,rpose:'run',ix:camX+W+20,iy:24,iface:-1,ipose:'fly',gx:camX+228};
  SFX.win();
}
function startAntmanWinCutscene(){
  score+=15000;
  state='cutscene';cutMode='antmanWin';cutT=0;projs=[];enemies=[];puddles=[];skyPortals=[];maze=null;
  bg=genBG('endgame',460);camX=0;
  Object.assign(player,{hero:'antman',x:204,y:GY,vx:0,vy:0,face:-1,onGround:true,dead:false,deadT:0,guard:false,attackT:0,hurtT:0,inv:0,special:0,grabbed:false});
  const ta={type:'thanos',def:ETYPES.thanos,x:248,y:GY,vx:0,vy:0,face:-1,state:'idle',t:999,flash:0,dead:false,entered:true,webbed:0,seed:0,sayT:0,tentLen:0,noGauntlet:false,stomachAche:false};
  cutActors=[ta];
  cutProps={antShow:false,antScale:.3,faint:false,gauntletDrop:false,gx:224,cheer:false,amjx:48,rx:90,dzx:126,ix:166,iy:GY-14};
  SFX.boss();
}
function startHulkIntroCutscene(){
  state='cutscene';cutMode='hulkIntro';cutT=0;projs=[];enemies=[];puddles=[];skyPortals=[];
  Object.assign(player,{hero:'hulk',x:camX+82,y:GY,vx:0,vy:0,face:1,onGround:true,dead:false,deadT:0,guard:false,attackT:0,hurtT:0,inv:0,special:0,grabbed:false});
  const ta={type:'thanosRaw',def:ETYPES.thanosRaw,x:camX+236,y:GY,vx:0,vy:0,face:-1,state:'idle',t:999,flash:0,dead:false,entered:true,webbed:0,seed:0,sayT:0,tentLen:0,noGauntlet:false};
  cutActors=[ta];
  cutProps={gauntletDrop:false,gx:camX+206};
  SFX.boss();
}
function startHulkLowWinCutscene(th){
  state='cutscene';cutMode='hulkLowWin';cutT=0;projs=[];enemies=[];puddles=[];skyPortals=[];
  Object.assign(player,{hero:'hulk',x:camX+134,y:GY,vx:0,vy:0,face:-1,onGround:true,dead:false,deadT:0,guard:false,attackT:0,hurtT:10,inv:0,special:0,grabbed:true});
  const ta=Object.assign({},th,{x:camX+196,y:GY,vx:0,vy:0,face:-1,state:'idle',dead:false,flash:0,sayT:0,noGauntlet:true,stomachAche:false,exhausted:false});
  cutActors=[ta];
  cutProps={whitePool:[],sweat:false,exhausted:false,hulkCheer:false,peiHit:0};
  SFX.boss();
}
function startHulkHighLoseCutscene(th){
  state='cutscene';cutMode='hulkHighLose';cutT=0;projs=[];enemies=[];puddles=[];skyPortals=[];
  Object.assign(player,{hero:'hulk',x:camX+134,y:GY,vx:0,vy:0,face:-1,onGround:true,dead:false,deadT:0,guard:false,attackT:0,hurtT:10,inv:0,special:0,grabbed:true});
  const ta=Object.assign({},th,{x:camX+182,y:GY,vx:0,vy:0,face:-1,state:'idle',dead:false,flash:0,sayT:0,noGauntlet:true,stomachAche:false});
  cutActors=[ta];
  cutProps={peiHit:0,ko:false};
  SFX.boss();
}
function startHulkBeatWinCutscene(){
  state='cutscene';cutMode='hulkBeatWin';cutT=0;projs=[];enemies=[];puddles=[];skyPortals=[];
  Object.assign(player,{hero:'hulk',x:camX+128,y:GY,vx:0,vy:0,face:1,onGround:true,dead:false,deadT:0,guard:false,attackT:0,hurtT:0,inv:0,special:0,grabbed:false,peiAnimT:0});
  const ta={type:'thanosRaw',def:ETYPES.thanosRaw,x:camX+166,y:GY,vx:0,vy:0,face:1,state:'idle',t:999,flash:0,dead:false,entered:true,webbed:0,seed:0,sayT:0,tentLen:0,noGauntlet:true,stomachAche:false};
  cutActors=[ta];
  cutProps={peiHit:0,ko:false,cheer:false};
  SFX.win();
}
function startGangdanIntroCutscene(){
  state='cutscene';cutMode='gangdanIntro';cutT=0;projs=[];enemies=[];puddles=[];skyPortals=[];
  Object.assign(player,{hero:'gangdan',x:camX+74,y:GY,vx:0,vy:0,face:1,onGround:true,flying:false,dead:false,deadT:0,guard:false,attackT:0,hurtT:0,inv:0,special:0,grabbed:false});
  const ta={type:'thanos',def:ETYPES.thanos,x:camX+224,y:GY,vx:0,vy:0,face:-1,state:'idle',t:999,flash:0,dead:false,entered:true,webbed:0,seed:0,sayT:0,tentLen:0,noGauntlet:false};
  cutActors=[ta];
  cutProps={rx:camX+282,cage:true};
  SFX.boss();
}
function startGangdanLowWinCutscene(th){
  state='cutscene';cutMode='gangdanLowWin';cutT=0;projs=[];enemies=[];puddles=[];skyPortals=[];
  Object.assign(player,{hero:'gangdan',x:camX+148,y:GY,vx:0,vy:0,face:-1,onGround:true,flying:false,dead:false,deadT:0,guard:false,attackT:0,hurtT:10,inv:0,special:0,grabbed:true});
  const ta=Object.assign({},th,{x:camX+182,y:GY,vx:0,vy:0,face:-1,state:'grabHold',t:999,dead:false,flash:0,sayT:0,noGauntlet:false,stomachAche:false});
  cutActors=[ta];
  cutProps={suitDetached:false,tx:camX+148,sx:camX+148,sface:1,sAnim:0,cage:true,rx:camX+282,rface:-1,rpose:'sweat',thanosKO:false,peiRaccoon:false,peiHit:0};
  SFX.boss();
}
function startGangdanHighLoseCutscene(th){
  state='cutscene';cutMode='gangdanHighLose';cutT=0;projs=[];enemies=[];puddles=[];skyPortals=[];
  Object.assign(player,{hero:'gangdan',x:camX+78,y:GY,vx:0,vy:0,face:1,onGround:true,flying:false,dead:true,deadT:0,guard:false,attackT:0,hurtT:0,inv:0,special:0,grabbed:false});
  const ta=Object.assign({},th,{x:camX+196,y:GY,vx:0,vy:0,face:-1,state:'idle',t:999,dead:false,flash:0,sayT:0,snapPose:true,noGauntlet:false,stomachAche:false});
  cutActors=[ta];
  cutProps={snapped:false,ashFade:0,cage:true,rx:camX+272,rface:-1,rpose:'sweat',rko:false,peiHit:0};
  SFX.boss();
}
function startGangdanBeatWinCutscene(){
  state='cutscene';cutMode='gangdanBeatWin';cutT=0;projs=[];enemies=[];puddles=[];skyPortals=[];
  Object.assign(player,{hero:'gangdan',x:camX+124,y:GY,vx:0,vy:0,face:1,onGround:true,flying:false,dead:false,deadT:0,guard:false,attackT:0,hurtT:0,inv:0,special:0,grabbed:false,peiAnimT:0});
  const ta={type:'thanos',def:ETYPES.thanos,x:camX+156,y:GY,vx:0,vy:0,face:1,state:'idle',t:999,flash:0,dead:false,entered:true,webbed:0,seed:0,sayT:0,tentLen:0,noGauntlet:false,stomachAche:false};
  cutActors=[ta];
  cutProps={cage:true,rx:camX+274,rface:-1,rpose:'cheer',thanosKO:false,peiRaccoon:false,peiHit:0};
  SFX.win();
}
function startRaccoonBossIntroCutscene(){
  state='cutscene';cutMode='raccoonIntro';cutT=0;projs=[];enemies=[];puddles=[];skyPortals=[];
  Object.assign(player,{hero:'raccoon',x:camX+84,y:GY,vx:0,vy:0,face:1,onGround:true,dead:false,deadT:0,guard:false,attackT:0,hurtT:0,inv:0,special:0,sockWearT:0,grabbed:false});
  const ta={type:'thanos',def:ETYPES.thanos,x:camX+234,y:GY,vx:0,vy:0,face:-1,state:'idle',t:999,flash:0,dead:false,entered:true,webbed:0,seed:0,sayT:0,tentLen:0,noGauntlet:false,heartEyes:false};
  cutActors=[ta];
  cutProps={};
  SFX.boss();
}
function startRaccoonLowWinCutscene(th){
  state='cutscene';cutMode='raccoonLowWin';cutT=0;projs=[];enemies=[];puddles=[];skyPortals=[];
  Object.assign(player,{hero:'raccoon',x:camX+88,y:GY,vx:0,vy:0,face:1,onGround:true,dead:false,deadT:0,guard:false,attackT:0,hurtT:10,inv:0,special:0,sockWearT:0,grabbed:false});
  const ta=Object.assign({},th,{x:camX+222,y:GY,vx:0,vy:0,face:-1,state:'idle',t:999,dead:false,flash:0,sayT:0,snapPose:true,noGauntlet:false,stomachAche:false,heartEyes:false});
  cutActors=[ta];
  cutProps={dancing:false,hearts:false,whitePool:[],ko:false,gauntletDrop:false,gx:camX+192};
  SFX.boss();
}
function startRaccoonHighLoseCutscene(th){
  state='cutscene';cutMode='raccoonHighLose';cutT=0;projs=[];enemies=[];puddles=[];skyPortals=[];
  Object.assign(player,{hero:'raccoon',x:camX+134,y:GY,vx:0,vy:0,face:-1,onGround:true,dead:false,deadT:0,guard:false,attackT:0,hurtT:10,inv:0,special:0,sockWearT:0,grabbed:true});
  const ta=Object.assign({},th,{x:camX+166,y:GY,vx:0,vy:0,face:-1,state:'grabHold',t:999,dead:false,flash:0,sayT:0,noGauntlet:false,stomachAche:false,heartEyes:false});
  cutActors=[ta];
  cutProps={peiHit:0,ko:false};
  SFX.boss();
}
function startRaccoonBeatWinCutscene(){
  state='cutscene';cutMode='raccoonBeatWin';cutT=0;projs=[];enemies=[];puddles=[];skyPortals=[];
  Object.assign(player,{hero:'raccoon',x:camX+36,y:GY,vx:0,vy:0,face:1,onGround:true,dead:false,deadT:0,guard:false,attackT:0,hurtT:0,inv:0,special:0,sockWearT:0,grabbed:false});
  const ta={type:'thanos',def:ETYPES.thanos,x:camX+222,y:GY,vx:0,vy:0,face:1,state:'idle',t:999,flash:0,dead:false,entered:true,webbed:0,seed:0,sayT:0,tentLen:0,noGauntlet:true,stomachAche:false,heartEyes:false};
  cutActors=[ta];
  cutProps={amjx:camX-26,hkx:camX-64,dzx:camX+72,dzShow:false,portalT:0,gdx:camX+W+24,gdy:24,antShow:false,antx:camX+288,peiHit:0,ko:false,cheer:false,animT:0,gx:camX+266};
  SFX.win();
}
function startThorIntroCutscene(){
  state='cutscene';cutMode='thorIntro';cutT=0;projs=[];enemies=[];puddles=[];skyPortals=[];
  Object.assign(player,{hero:'thor',x:camX+84,y:GY,vx:0,vy:0,face:1,onGround:true,dead:false,deadT:0,guard:false,attackT:0,hurtT:0,inv:0,special:0,grabbed:false});
  const ta={type:'thanos',def:ETYPES.thanos,x:camX+234,y:GY,vx:0,vy:0,face:-1,state:'idle',t:999,flash:0,dead:false,entered:true,webbed:0,seed:0,sayT:0,tentLen:0,noGauntlet:false,heartEyes:false};
  cutActors=[ta];
  cutProps={spark:false};
  SFX.boss();
}
function startThorLowWinCutscene(th){
  state='cutscene';cutMode='thorLowWin';cutT=0;projs=[];enemies=[];puddles=[];skyPortals=[];
  Object.assign(player,{hero:'thor',x:camX+148,y:GY,vx:0,vy:0,face:1,onGround:true,dead:false,deadT:0,guard:false,attackT:0,hurtT:20,inv:0,special:0,grabbed:false});
  const ta=Object.assign({},th,{x:camX+230,y:GY,vx:0,vy:0,face:-1,state:'idle',t:999,dead:false,flash:0,sayT:0,snapPose:true,noGauntlet:false,stomachAche:false,heartEyes:false});
  cutActors=[ta];
  cutProps={amjx:camX-26,hkx:camX-62,rx:camX-42,dzx:camX+62,dzShow:false,portalT:0,gdx:camX+W+24,gdy:24,antShow:false,antx:camX+286,rally:false,zapping:false,zapHit:0,ko:false,cheer:false,gauntletDrop:false,gx:camX+200};
  SFX.boss();
}
function startThorHighLoseCutscene(th){
  state='cutscene';cutMode='thorHighLose';cutT=0;projs=[];enemies=[];puddles=[];skyPortals=[];
  Object.assign(player,{hero:'thor',x:camX+92,y:GY,vx:0,vy:0,face:1,onGround:true,dead:true,deadT:0,guard:false,attackT:0,hurtT:0,inv:0,special:0,grabbed:false});
  const ta=Object.assign({},th,{x:camX+224,y:GY,vx:0,vy:0,face:-1,state:'idle',t:999,dead:false,flash:0,sayT:0,snapPose:true,noGauntlet:false,stomachAche:false,heartEyes:false});
  cutActors=[ta];
  cutProps={snapped:false,ashFade:0};
  SFX.boss();
}
function startThorBeatWinCutscene(){
  state='cutscene';cutMode='thorBeatWin';cutT=0;projs=[];enemies=[];puddles=[];skyPortals=[];
  Object.assign(player,{hero:'thor',x:camX+150,y:GY,vx:0,vy:0,face:1,onGround:true,dead:false,deadT:0,guard:false,attackT:0,hurtT:0,inv:0,special:0,grabbed:false});
  const ta={type:'thanos',def:ETYPES.thanos,x:camX+256,y:GY-4,vx:0,vy:0,face:-1,state:'dead',t:999,flash:0,dead:true,entered:true,webbed:0,seed:0,sayT:0,tentLen:0,noGauntlet:true,stomachAche:false,heartEyes:false};
  cutActors=[ta];
  cutProps={amjx:camX-24,hkx:camX-60,rx:camX-40,dzx:camX+54,dzShow:false,portalT:0,gdx:camX+W+24,gdy:24,antShow:false,antx:camX+202,cheer:false,ko:true,gx:camX+222};
  SFX.win();
}
// ================== 第三章：67广场 & 废墟决战 ==================
const ALLY_DEFS=[
  {hero:'dazhuan',name:'奇异大专',tag:'传送门 · 魔法',hp:200,col:'#4ade80'},
  {hero:'hulk',name:'绿巨人',tag:'高跳落地 · 赔',hp:280,col:'#22c55e'},
  {hero:'thor',name:'雷神',tag:'闪电飞入 · 雷击',hp:240,col:'#38bdf8'},
  {hero:'raccoon',name:'小浣熊',tag:'雷神肩跳 · 杂口',hp:180,col:'#fb923c'},
];
function initAllyRoster(){return ALLY_DEFS.map(d=>{const hp=Math.round(d.hp*sDiff().pHp);return Object.assign({},d,{hp,maxHp:hp,energy:80,dead:false});});}
function makeAllyObj(r,x,face){return Object.assign(newPlayer(r.energy,r.hero),{x,y:GY,face:face||1,hp:r.hp,maxHp:r.maxHp,isAlly:true,aiCD:20+Math.random()*30|0,aiMode:'fight'});}
function openAllySelect(){
  if(!allyRoster)allyRoster=initAllyRoster();
  allyUsed=true;allySelectT=0;
  const first=allyRoster.findIndex(a=>!a.dead);
  if(first<0){overReason='rdjAlliesDead';state='gameover';overT=0;SFX.die();return;}
  allyCursor=first;clearInputs();state='allySelect';
}
function chooseAlly(idx){
  if(!allyRoster||!allyRoster[idx]||allyRoster[idx].dead)return;
  const pick=allyRoster[idx],rdj=savedRdjRef||bossRefs.find(b=>b&&b.def.rdj);
  const oldX=player?clamp(player.x,camX+36,camX+140):camX+88;
  player=newPlayer(Math.max(50,pick.energy||80),pick.hero);
  Object.assign(player,{x:oldX,y:GY,face:rdj&&rdj.x<oldX?-1:1,hp:pick.hp,maxHp:pick.maxHp,inv:75});
  allies=[];
  allyRoster.forEach((r,i)=>{
    if(i===idx||r.dead)return;
    allies.push(makeAllyObj(r,clamp(camX+54+i*24,camX+24,camX+156),1));
  });
  projs=[];hazards=[];puddles=[];
  if(rdj){
    rdj.dead=false;rdj.grabbing=false;rdj.hulkGrabbed=false;rdj.state='idle';rdj.t=40;rdj.shieldT=0;
    rdj.x=clamp(rdj.x,camX+185,camX+W-40);rdj.y=GY;rdj.vx=0;rdj.vy=0;
    enemies=[rdj];bossRefs=[rdj];savedRdjRef=rdj;
  }
  activeWave=true;clearDelay=0;state='play';paused=false;SFX.portal();
  popText(pick.name+' 出战!',player.x,player.y-52,pick.col,10);
}
function makeAllyCutProps(){
  return{dzShow:false,dzx:camX+66,portalT:0,hkShow:false,hkx:camX+108,hky:-56,hkVy:0,hkLand:false,
    thShow:false,thx:camX-30,thy:12,thLand:false,rcOnShoulder:true,rcShow:false,rcx:camX-30,rcy:12,rcVy:0,rcLand:false,cheer:false,amjAwake:false};
}
function stepAllyEntrance(cp,t){
  // 四位队友按规定方式陆续赶到（钢蛋侠、蚁人不出席）
  if(t===12){cp.dzShow=true;cp.portalT=40;SFX.portal();}
  if(cp.portalT>0)cp.portalT--;
  if(t===52){cp.hkShow=true;cp.hky=-52;cp.hkVy=1.5;SFX.jump();}
  if(cp.hkShow&&!cp.hkLand){cp.hkVy+=.48;cp.hky+=cp.hkVy;if(cp.hky>=GY){cp.hky=GY;cp.hkVy=0;cp.hkLand=true;shake=9;SFX.land();dust(cp.hkx,GY,14);ring(cp.hkx,GY,58,'#4ade80');}}
  if(t===95){cp.thShow=true;cp.rcShow=true;SFX.zap();}
  if(cp.thShow&&!cp.thLand){
    const tx=camX+144,ty=GY;
    cp.thx+=(tx-cp.thx)*.13;cp.thy+=(ty-cp.thy)*.13;
    if(cp.rcOnShoulder){cp.rcx=cp.thx-3;cp.rcy=cp.thy-39;}
    if(t%7===0)sparks(cp.thx,cp.thy-24,4,'#38bdf8');
    if(Math.hypot(tx-cp.thx,ty-cp.thy)<4||t>=145){cp.thx=tx;cp.thy=ty;cp.thLand=true;shake=8;SFX.land();SFX.zap();dust(tx,GY,10);ring(tx,GY,48,'#38bdf8');cp.rcOnShoulder=false;cp.rcVy=-2.6;}
  }
  if(cp.rcShow&&!cp.rcOnShoulder&&!cp.rcLand){
    cp.rcVy+=.28;cp.rcx+=1.1;cp.rcy+=cp.rcVy;
    if(cp.rcy>=GY){cp.rcy=GY;cp.rcVy=0;cp.rcLand=true;SFX.thud();dust(cp.rcx,GY,5);}
  }
}
function startRdj1IntroCutscene(){
  state='cutscene';cutMode='rdj1Intro';cutT=0;projs=[];enemies=[];puddles=[];hazards=[];allies=[];skyPortals=[];
  Object.assign(player,{hero:'amj',scale:1,hasPei:false,giantMode:false,x:camX+74,y:GY,vx:0,vy:0,face:1,onGround:true,dead:false,deadT:0,guard:false,attackT:0,hurtT:0,inv:0,special:0,grabbed:false});
  cutActors=[{type:'rdj1',def:ETYPES.rdj1,scale:1.25,x:camX+242,y:GY,vx:0,vy:0,face:-1,state:'idle',t:999,flash:0,dead:false,entered:true,webbed:0,seed:0,sayT:0,tentLen:0,shieldT:0,maskOff:false}];
  cutProps={};SFX.boss();
}
function startRdjAllyIntroCutscene(rdj){
  state='cutscene';cutMode='rdjAllyIntro';cutT=0;projs=[];enemies=[];puddles=[];hazards=[];allies=[];skyPortals=[];
  allyRoster=initAllyRoster();savedRdjRef=rdj;allyUsed=true;
  amjFallenX=clamp(player.x,camX+28,camX+78);
  Object.assign(player,{hero:'amj',scale:1,x:amjFallenX,y:GY,vx:0,vy:0,face:1,onGround:true,dead:true,deadT:0,guard:false,attackT:0,hurtT:0,inv:0,special:0,grabbed:false});
  const ra=Object.assign({},rdj,{x:camX+246,y:GY,vx:0,vy:0,face:-1,state:'idle',dead:false,flash:0,sayT:0,shieldT:0,maskOff:false});
  cutActors=[ra];cutProps=makeAllyCutProps();SFX.boss();
}
function startRdjWinCutscene(branch){
  ch3WinBranch=branch;state='cutscene';cutMode=branch==='A'?'rdjWinA':'rdjWinB';cutT=0;projs=[];enemies=[];puddles=[];hazards=[];skyPortals=[];
  const ra={type:'rdj1',def:ETYPES.rdj1,scale:1.25,x:camX+252,y:GY-2,vx:0,vy:0,face:-1,state:'dead',t:999,flash:0,dead:true,entered:true,webbed:0,seed:0,sayT:0,tentLen:0,shieldT:0,maskOff:false};
  cutActors=[ra];
  if(branch==='A'){
    const surv=(allyRoster||initAllyRoster()).filter(a=>!a.dead).map((a,i)=>({hero:a.hero,name:a.name,x:clamp(camX+140+i*28,camX+96,camX+220),y:GY,col:a.col}));
    allies=[];
    Object.assign(player,{hero:'amj',scale:1,x:amjFallenX,y:GY,vx:0,vy:0,face:1,onGround:true,dead:true,deadT:0,guard:false,attackT:0,hurtT:0,inv:0,special:0,grabbed:false});
    cutProps={surv,amjAwake:false,cheer:false};
  }else{
    allies=[];
    Object.assign(player,{hero:'amj',scale:1,x:clamp(player.x,camX+72,camX+182),y:GY,vx:0,vy:0,face:1,onGround:true,dead:false,deadT:0,guard:false,attackT:0,hurtT:0,inv:0,special:0,grabbed:false});
    cutProps=makeAllyCutProps();
  }
  SFX.win();
}
function startRdj2IntroCutscene(){
  state='cutscene';cutMode='rdj2Intro';cutT=0;projs=[];enemies=[];puddles=[];hazards=[];allies=[];skyPortals=[];
  bg=genBG('plaza',520);camX=0;
  Object.assign(player,{hero:'amj',scale:1,hasPei:false,giantMode:false,x:82,y:GY,vx:0,vy:0,face:1,onGround:true,dead:false,deadT:0,guard:false,attackT:0,hurtT:0,inv:0,special:0,grabbed:false});
  const ra={type:'rdj2',def:ETYPES.rdj2,scale:1.25,x:244,y:GY,vx:0,vy:0,face:-1,state:'dead',t:999,flash:0,dead:true,entered:true,webbed:0,seed:0,sayT:0,tentLen:0,shieldT:0,maskOff:false};
  cutActors=[ra];
  cutProps={exploded:false,allies:[
    {hero:'dazhuan',x:44,y:GY,vx:0,vy:0,rot:0},
    {hero:'hulk',x:116,y:GY,vx:0,vy:0,rot:0},
    {hero:'thor',x:148,y:GY,vx:0,vy:0,rot:0},
    {hero:'raccoon',x:22,y:GY,vx:0,vy:0,rot:0},
  ],knocked:false,chocoDrops:[],chocoScale:0,eating:false,jokerShow:false,jx:182,jy:GY,jvx:0,jvy:0,jrot:0,jHit:false,jDomain:false};
  SFX.boss();
}
function startRdj2EndingCutscene(rdj){
  state='cutscene';cutMode='rdj2Ending';cutT=0;projs=[];enemies=[];puddles=[];hazards=[];allies=[];skyPortals=[];
  Object.assign(player,{hero:'amj',scale:1.9,hasPei:true,giantMode:true,x:camX+142,y:GY,vx:0,vy:0,face:1,onGround:true,dead:false,deadT:0,guard:false,attackT:0,hurtT:0,inv:0,special:0,grabbed:false});
  const ra=Object.assign({},rdj||{},{type:'rdj2',def:ETYPES.rdj2,scale:1.85,x:camX+216,y:GY,vx:0,vy:0,face:-1,state:'idle',t:999,flash:0,dead:true,entered:true,webbed:0,seed:0,sayT:0,tentLen:0,shieldT:0,maskOff:false});
  cutActors=[ra];
  cutProps={maskDrop:false,mx:camX+182,struggle:false,whitePool:[],leaked:false,antShow:false,antx:camX+228,anty:GY,antVy:0};
  SFX.win();
}
function updateCutscene(){cutT++;
  if(cutMode==='rdj1Intro'){
    if((cutT>25&&(pressed.start||pressed.punch||pressed.jump))||cutT>=255){state='play';player.x=64;startWave(LEVELS[13].waves[0]);return;}
    if(cutT===115){shake=6;SFX.upper();ring(player.x,GY-24,60,'#e63946');popText('MJ!',player.x,GY-56,'#f87171',16);}
    if(cutT===185){shake=8;SFX.domain();ring(cutActors[0].x,GY-28,74,'#22c55e');popText('RDJ!',cutActors[0].x,GY-72,'#4ade80',16);}
    return;
  }
  if(cutMode==='rdjAllyIntro'){
    const cp=cutProps;
    if((cutT>40&&pressed.start)||cutT>=295){openAllySelect();return;}
    stepAllyEntrance(cp,cutT);
    return;
  }
  if(cutMode==='rdjWinA'){
    const cp=cutProps;
    if((cutT>40&&pressed.start)||cutT>=290){levelIdx=14;beginLevel();return;}
    for(const a of cp.surv){if(a.x>amjFallenX+22)a.x-=1.8;}
    if(cutT===110){cp.amjAwake=true;player.dead=false;player.y=GY;SFX.heal();ring(player.x,GY-20,56,'#fde047');popText('谢了兄弟们!',player.x,GY-52,'#fde047',10);}
    if(cutT===150){cp.cheer=true;SFX.win();}
    if(cp.cheer&&cutT%12===0)sparks(camX+30+Math.random()*250,48+Math.random()*42,4,['#fde047','#4ade80','#38bdf8','#f472b6'][cutT%4]);
    return;
  }
  if(cutMode==='rdjWinB'){
    const cp=cutProps;
    if((cutT>40&&pressed.start)||cutT>=330){levelIdx=14;beginLevel();return;}
    stepAllyEntrance(cp,cutT);
    if(cutT===220){cp.cheer=true;SFX.win();popText('牛逼啊!!',player.x,GY-52,'#fde047',12);}
    if(cp.cheer&&cutT%12===0)sparks(camX+30+Math.random()*250,48+Math.random()*42,4,['#fde047','#4ade80','#38bdf8','#f472b6'][cutT%4]);
    return;
  }
  if(cutMode==='rdj2Intro'){
    const ra=cutActors[0],cp=cutProps;
    if((cutT>40&&pressed.start)||cutT>=495){bg=genBG('plazaRuins',520);state='play';player.x=72;player.scale=1.9;player.hasPei=true;player.giantMode=true;player.hp=2500;player.maxHp=2500;startWave(LEVELS[14].waves[0]);return;}
    if(cutT===52){ra.dead=false;ra.state='idle';shake=6;SFX.boss();}
    if(cutT===68){
      // RDJ 引发爆炸，67广场瞬间变为废墟！
      cp.exploded=true;bg=genBG('plazaRuins',520);whiteT=36;shake=18;SFX.boom();SFX.domain();
      boom(ra.x,GY-24);ring(ra.x,GY-24,240,'#4ade80');
      for(let i=0;i<36;i++)parts.push({x:ra.x+(Math.random()-.5)*40,y:GY-20,vx:(Math.random()-.5)*6.8,vy:-2-Math.random()*4.8,g:.18,life:36+Math.random()*20|0,c:i%3?'#4ade80':'#78716c',s:3});
    }
    if(cutT>=82&&cutT<152){ra.scale=1.25+(cutT-82)/70*.6;if(cutT%10===0){shake=Math.max(shake,4);ring(ra.x,GY-30,68,'#22c55e');}}
    if(cutT===152){
      ra.scale=1.85;cp.knocked=true;shake=14;SFX.boom();SFX.hit(true);
      ring(ra.x-24,GY-34,190,'#4ade80');
      cp.allies.forEach((a,i)=>{a.vx=-5.8-i*.8;a.vy=-3.4-(i%2)*1.2;});
      popText('全部飞出去了!',110,84,'#f87171',10);
    }
    if(cp.knocked){for(const a of cp.allies){a.x+=a.vx;a.y+=a.vy;a.vy+=.14;a.rot-=.28;}}
    // 大量巧克力酱从天而降堆成超大巧克力酱堆
    if(cutT>=212&&cutT<272&&cutT%3===0){
      const px=132+(Math.random()-.5)*36;
      cp.chocoDrops.push({x:px,y:-10,vy:2.8+Math.random()*1.8});
      if(cp.chocoDrops.length%2===0)SFX.splat();
    }
    for(const d of cp.chocoDrops){d.y+=d.vy;d.vy+=.22;if(d.y>=GY-6){d.y=-999;cp.chocoScale=Math.min(2.2,cp.chocoScale+.16);sparks(132,GY-12,3,'#7c3f16');}}
    cp.chocoDrops=cp.chocoDrops.filter(d=>d.y>-50);
    if(cutT>=292&&cutT<355){
      cp.eating=true;player.x+=(118-player.x)*.14;
      if(cutT%9===0){SFX.bite();sparks(130,GY-16,6,'#7c3f16');popText('吧唧!',126,GY-42*player.scale,'#fbbf24',8);}
      cp.chocoScale=Math.max(0,cp.chocoScale-.042);
      player.scale=Math.min(1.9,1+(cutT-292)/63*.9);
    }
    if(cutT===355){player.scale=1.9;cp.eating=false;cp.chocoScale=0;SFX.eat();shake=10;ring(player.x,GY-30,90,'#fbbf24');popText('巨型爱慕杰!',player.x,GY-94,'#fde047',12);}
    // 67小丑登场喊“领域展开，67……”被一巴掌打飞！
    if(cutT===372){cp.jokerShow=true;cp.jDomain=true;cp.jx=180;cp.jy=GY;SFX.laugh();ring(cp.jx,GY-26,64,'#a855f7');}
    if(cutT===430){cp.jDomain=false;cp.jHit=true;cp.jvx=9.2;cp.jvy=-4.2;shake=13;SFX.hit(true);SFX.boom();sparks(cp.jx,GY-28,18,'#fde047');popText('啪飞!!',cp.jx,GY-68,'#fde047',14);}
    if(cp.jHit){cp.jx+=cp.jvx;cp.jy+=cp.jvy;cp.jvy+=.12;cp.jrot+=.38;}
    return;
  }
  if(cutMode==='rdj2Ending'){
    const ra=cutActors[0],cp=cutProps;
    if((cutT>40&&pressed.start)||cutT>=355){winEnding='ch3Win';state='win';winT=0;SFX.win();return;}
    if(cutT===35){player.x=camX+166;player.attackT=12;player.moveType='punch';ra.maskOff=true;cp.maskDrop=true;SFX.hit(false);sparks(ra.x-14,GY-34,12,'#cbd5e1');popText('揭开面具!',ra.x,GY-78,'#fde047',10);}
    if(cutT===110){ra.dead=false;ra.y=GY;cp.struggle=true;shake=4;SFX.thud();}
    if(cutT===190){
      cp.leaked=true;cp.struggle=false;ra.dead=true;ra.state='dead';ra.y=GY-2;shake=12;SFX.splat();SFX.die();
      for(let i=0;i<16;i++)cp.whitePool.push({x:camX+182+i*8+(i%3)*2,w:9+(i%4)*3});
      for(let i=0;i<42;i++)parts.push({x:ra.x+(Math.random()-.5)*30,y:GY-26+Math.random()*14,vx:(Math.random()-.5)*6.2,vy:-1.5-Math.random()*4,g:.16,life:36+Math.random()*18|0,c:i%3?'#ffffff':'#e2e8f0',s:3});
    }
    if(cp.leaked&&cutT<270&&cutT%5===0)parts.push({x:ra.x+(Math.random()-.5)*28,y:GY-12,vx:(Math.random()-.5)*3.2,vy:-1.2-Math.random()*2,g:.14,life:22,c:'#fff',s:2});
    if(cutT===225){cp.antShow=true;cp.antx=ra.x-6;cp.anty=GY-18;cp.antVy=-4.2;SFX.jump();ring(ra.x,GY-18,38,'#38bdf8');}
    if(cp.antShow){cp.antVy+=.26;cp.anty=Math.min(GY,cp.anty+cp.antVy);if(cp.anty>=GY)cp.antVy=0;if(cp.antx<ra.x+26)cp.antx+=.8;}
    return;
  }
  if(cutMode==='thorIntro'){
    if((cutT>25&&(pressed.start||pressed.punch||pressed.jump))||cutT>=230){state='play';player.x=64;startWave(LEVELS[12].waves[0]);return;}
    if(cutT===40){cutProps.spark=true;player.shootT=18;shake=5;SFX.zap();ring(player.x,GY-30,54,'#38bdf8');sparks(player.x+10,GY-36,12,'#7dd3fc');popText('轰隆!',player.x,GY-58,'#38bdf8',11);}
    if(cutT===130){cutActors[0].snapPose=true;SFX.portal();}
    return;
  }
  if(cutMode==='thorLowWin'){
    const ta=cutActors[0],cp=cutProps;
    if(ta.flash>0)ta.flash--;
    if((cutT>40&&pressed.start)||cutT>=420){winEnding='thorLow';state='win';winT=0;SFX.win();return;}
    // Beat 1 (0..75): 灭霸举手套准备打响指
    // Beat 2 (75..155): 全员队友火速赶到齐喊“电死灭霸这个萝莉控”！
    if(cutT===75){cp.rally=true;SFX.jet();player.hurtT=0;popText('兄弟们来了!',player.x,GY-56,'#fde047',10);}
    if(cp.rally){
      if(cutT===92){cp.dzShow=true;cp.portalT=40;SFX.portal();}
      if(cp.portalT>0)cp.portalT--;
      if(cutT===112){cp.antShow=true;ring(cp.antx,GY-18,30,'#38bdf8');SFX.zap();}
      if(cp.amjx<camX+96)cp.amjx+=3.2;
      if(cp.hkx<camX+30)cp.hkx+=3.2;
      if(cp.rx<camX+124)cp.rx+=4.0;
      if(cutT<145){cp.gdx+=(camX+184-cp.gdx)*.1;cp.gdy+=(GY-cp.gdy)*.1;}
      else{cp.gdx=camX+184;cp.gdy=GY;}
    }
    // Beat 3 (155..305): 雷神站起高举雷锤，全员高压持续电击灭霸！
    if(cutT===155){
      cp.zapping=true;ta.snapPose=false;player.special=6;player.specialT=150;
      shake=10;SFX.beam();SFX.zap();ring(ta.x,GY-30,86,'#38bdf8');
    }
    if(cp.zapping&&!cp.ko){
      if((cutT-155)%12===0){
        cp.zapHit++;ta.flash=5;shake=8;SFX.zap();
        sparks(ta.x+(Math.random()-.5)*22,GY-28+(Math.random()-.5)*18,12,cp.zapHit%2?'#38bdf8':'#fde047');
        ring(ta.x,GY-26,44,'#7dd3fc');
        popText(cp.zapHit%3===0?'高压电击!!':cp.zapHit%2?'滋啦!!':'电死他!',ta.x+(Math.random()-.5)*18,GY-68,'#38bdf8',11);
      }
      if(cutT%3===0)parts.push({x:ta.x+(Math.random()-.5)*24,y:GY-14-Math.random()*36,vx:(Math.random()-.5)*4,vy:-1.5-Math.random()*2.5,g:.12,life:18,c:cutT%6?'#7dd3fc':'#fff',s:2});
    }
    // Beat 4 (305..420): 灭霸被活活电死倒地，手套掉落，众人欢呼！
    if(cutT===305){
      cp.zapping=false;cp.ko=true;cp.cheer=true;cp.gauntletDrop=true;
      player.special=0;ta.noGauntlet=true;ta.dead=true;ta.state='dead';ta.t=999;ta.x=camX+246;ta.y=GY-4;
      whiteT=18;shake=13;SFX.boom();SFX.die();dust(ta.x,GY,14);
      boom(ta.x,GY-24);
    }
    if(cp.cheer&&cutT%14===0)sparks(camX+30+Math.random()*260,46+Math.random()*40,4,['#38bdf8','#fde047','#4ade80','#f472b6'][cutT%4]);
    return;
  }
  if(cutMode==='thorHighLose'){
    const ta=cutActors[0],cp=cutProps;
    if((cutT>40&&pressed.start)||cutT>=245){overReason='thorSnap';state='gameover';overT=0;SFX.die();return;}
    if(cutT===95){cp.snapped=true;whiteT=28;shake=12;SFX.snap();popText('啪！',ta.x-10,GY-66,'#fde047',15);}
    if(cp.snapped){
      cp.ashFade=Math.min(1,cp.ashFade+.012);
      if(cutT%3===0)parts.push({x:player.x+(Math.random()-.5)*16,y:GY-6-Math.random()*20,vx:.8+Math.random()*1.6,vy:-.8-Math.random()*1.2,g:0,life:34,c:cutT%6?'#9ca3af':'#64748b',s:2});
    }
    return;
  }
  if(cutMode==='thorBeatWin'){
    const cp=cutProps;
    if((cutT>40&&pressed.start)||cutT>=350){winEnding='thorBeat';state='win';winT=0;SFX.win();return;}
    if(cutT===12)SFX.jet();
    if(cutT===34){cp.dzShow=true;cp.portalT=40;SFX.portal();}
    if(cp.portalT>0)cp.portalT--;
    if(cutT===52){cp.antShow=true;ring(cp.antx,GY-18,30,'#38bdf8');SFX.zap();}
    if(cp.amjx<camX+92)cp.amjx+=3.0;
    if(cp.hkx<camX+26)cp.hkx+=3.0;
    if(cp.rx<camX+122)cp.rx+=4.0;
    if(cutT<75){cp.gdx+=(camX+182-cp.gdx)*.1;cp.gdy+=(GY-cp.gdy)*.1;}
    else{cp.gdx=camX+182;cp.gdy=GY;}
    if(cutT===85){cp.cheer=true;SFX.win();SFX.zap();ring(player.x,GY-34,68,'#38bdf8');popText('雷神牛逼!',player.x,GY-60,'#fde047',12);}
    if(cp.cheer&&cutT%12===0)sparks(camX+30+Math.random()*250,44+Math.random()*42,4,['#38bdf8','#fde047','#4ade80','#f87171'][cutT%4]);
    return;
  }
  if(cutMode==='raccoonIntro'){
    if((cutT>25&&(pressed.start||pressed.punch||pressed.jump))||cutT>=230){state='play';player.x=64;startWave(LEVELS[11].waves[0]);return;}
    if(cutT===50){player.shootT=16;SFX.zako();popText('杂口~',player.x+10,GY-36,'#f472b6',10);}
    if(cutT===130){cutActors[0].snapPose=true;SFX.portal();}
    return;
  }
  if(cutMode==='raccoonLowWin'){
    const ta=cutActors[0],cp=cutProps;
    if((cutT>40&&pressed.start)||cutT>=435){winEnding='raccoonLow';state='win';winT=0;SFX.win();return;}
    // Beat 1 (0..85): 灭霸举手套准备打响指
    // Beat 2 (85..200): 小浣熊抓紧穿上白色袜子跳舞且一直喊“杂口”！
    if(cutT===85){
      cp.dancing=true;player.special=5;player.sockWearT=999;player.hurtT=0;
      SFX.dance();ring(player.x,GY-16,120,'#f472b6');
    }
    if(cp.dancing&&cutT<305){
      player.x=camX+92+Math.sin((cutT-85)*.28)*14;
      player.face=Math.cos((cutT-85)*.28)>=0?1:-1;
      if((cutT-85)%22===0){
        const w=['杂口!','杂口~','杂口杂口!'];
        popText(w[((cutT-85)/22|0)%3],player.x+(Math.random()-.5)*16,GY-50,'#f472b6',9.5);
        SFX.zako();
      }
      if(cutT%5===0)parts.push({x:player.x+(Math.random()-.5)*20,y:GY-18-Math.random()*14,vx:(Math.random()-.5)*1.2,vy:-1,g:0,life:20,c:cutT%10?'#f472b6':'#fff',s:2});
    }
    // Beat 3 (200..295): 灭霸双眼冒爱心！
    if(cutT===200){
      ta.snapPose=false;ta.heartEyes=true;cp.hearts=true;SFX.zako();shake=4;
      ring(ta.x,GY-42,64,'#ec4899');
    }
    if(cp.hearts&&!cp.ko&&cutT%6===0){
      parts.push({x:ta.x+(Math.random()-.5)*20,y:GY-44,vx:(Math.random()-.5)*1.4,vy:-1.4-Math.random(),g:0,life:24,c:cutT%12?'#ec4899':'#f43f5e',s:3});
    }
    // Beat 4 (295..435): 灭霸身体出白色液体倒下了！
    if(cutT===295){
      cp.ko=true;cp.gauntletDrop=true;ta.noGauntlet=true;ta.dead=true;ta.state='dead';ta.t=999;ta.x=camX+204;ta.y=GY-4;
      player.special=0;player.face=1;player.x=camX+84;
      shake=11;SFX.splat();SFX.die();
      for(let i=0;i<16;i++)cp.whitePool.push({x:camX+116+i*9+(i%3)*3,w:8+(i%5)*2});
      for(let i=0;i<42;i++)parts.push({x:ta.x+(Math.random()-.5)*26,y:GY-26+Math.random()*14,vx:(Math.random()-.5)*6.2,vy:-1.4-Math.random()*4,g:.16,life:36+Math.random()*18|0,c:i%3?'#ffffff':'#e2e8f0',s:3});
    }
    if(cp.ko&&cutT<380){
      if(cutT%5===0)parts.push({x:ta.x+(Math.random()-.5)*28,y:GY-12,vx:(Math.random()-.5)*3.2,vy:-1.1-Math.random()*2,g:.14,life:22,c:'#fff',s:2});
      if(cutT%20===0)SFX.splat();
    }
    if(cutT===380)SFX.win();
    return;
  }
  if(cutMode==='raccoonHighLose'){
    const ta=cutActors[0],cp=cutProps;
    if((cutT>40&&pressed.start)||cutT>=265){overReason='raccoonPei';state='gameover';overT=0;SFX.die();return;}
    if(cutT>=75&&cutT<200){
      ta.x=camX+166;player.x=camX+134;player.face=-1;ta.face=-1;
      if((cutT-75)%16===0){
        cp.peiHit++;ta.state='grabHold';shake=7;SFX.hit(true);
        sparks(player.x+8,GY-16,10,'#ff5d5d');
        popText(cp.peiHit%2?'赔!!':'活活赔死!',ta.x-12,GY-68,'#ff5d5d',10.5);
      }
    }
    if(cutT===200){cp.ko=true;player.grabbed=false;player.dead=true;player.deadT=0;player.x=camX+118;shake=10;SFX.die();SFX.thud();}
    return;
  }
  if(cutMode==='raccoonBeatWin'){
    const ta=cutActors[0],cp=cutProps;
    if((cutT>40&&pressed.start)||cutT>=370){winEnding='raccoonBeat';state='win';winT=0;SFX.win();return;}
    if(cp.animT>0)cp.animT--;
    // Beat 1 (0..85): 钢蛋侠、奇异大专、爱慕杰、绿巨人、蚁人全员火速赶到！
    if(cutT===10)SFX.jet();
    if(cutT===35){cp.dzShow=true;cp.portalT=40;SFX.portal();}
    if(cp.portalT>0)cp.portalT--;
    if(cutT===55){cp.antShow=true;ring(cp.antx,GY-18,32,'#38bdf8');SFX.zap();}
    if(cp.amjx<camX+108)cp.amjx+=3.2;
    if(cp.hkx<camX+176)cp.hkx+=4.1;
    if(cutT<75){cp.gdx+=(camX+142-cp.gdx)*.1;cp.gdy+=(GY-cp.gdy)*.1;}
    else{cp.gdx=camX+142;cp.gdy=GY;}
    // Beat 2 (85..235): 所有队友围着灭霸轮流狂赔！
    if(cutT>=85&&cutT<235){
      if((cutT-85)%14===0){
        cp.peiHit++;cp.animT=7;shake=7;SFX.hit(true);
        sparks(ta.x-8+(Math.random()-.5)*14,GY-28+(Math.random()-.5)*12,10,['#4ade80','#facc15','#f87171','#38bdf8'][cp.peiHit%4]);
        popText(cp.peiHit%3===0?'全员狂赔!!':cp.peiHit%2?'赔!':'赔!!',ta.x+(Math.random()-.5)*14,GY-64,'#fde047',11.5);
      }
    }
    // Beat 3 (235..370): 灭霸被全员赔趴下，众人齐声说“这下灭霸可惨了”！
    if(cutT===235){
      cp.ko=true;cp.cheer=true;ta.dead=true;ta.state='dead';ta.t=999;ta.x=camX+258;ta.y=GY-4;
      shake=12;SFX.boom();SFX.die();dust(ta.x,GY,14);
    }
    if(cp.cheer&&cutT%12===0)sparks(camX+40+Math.random()*240,48+Math.random()*42,4,['#fde047','#4ade80','#38bdf8','#f472b6'][cutT%4]);
    return;
  }
  if(cutMode==='gangdanIntro'){
    if((cutT>25&&(pressed.start||pressed.punch||pressed.jump))||cutT>=265){state='play';player.x=64;startWave(LEVELS[10].waves[0]);return;}
    if(cutT<85){player.face=Math.floor(cutT/22)%2?1:-1;}else player.face=1;
    if(cutT===85)SFX.zap();
    if(cutT===185){cutActors[0].snapPose=true;SFX.portal();}
    return;
  }
  if(cutMode==='gangdanLowWin'){
    const ta=cutActors[0],cp=cutProps;
    if((cutT>40&&pressed.start)||cutT>=455){winEnding='gangdanLow';state='win';winT=0;SFX.win();return;}
    if(cp.sAnim>0)cp.sAnim--;
    // Beat 1 (0..90): 灭霸抓住钢蛋侠准备赔
    if(cutT<90){
      if(cutT>15&&cutT%24===0){shake=4;SFX.hit(false);sparks(player.x+8,GY-24,6,'#ffd60a');popText('赔!',player.x+6,GY-48,'#ffd60a',11);}
    }
    // Beat 2 (90..175): 钢蛋侠喊「贾维斯去把灭霸赔了」，托尼挣脱到左边！
    if(cutT===145){
      cp.suitDetached=true;player.grabbed=false;ta.state='idle';SFX.jet();
      sparks(cp.sx,GY-24,12,'#38bdf8');ring(cp.sx,GY-24,44,'#facc15');
    }
    if(cp.suitDetached&&cutT<265){
      cp.tx+=(camX+62-cp.tx)*.14;
      cp.sx+=(ta.x-26-cp.sx)*.18;
      if(cutT>=175){
        ta.face=1;ta.x=camX+182;cp.sx=ta.x-26;cp.sface=1;
        if((cutT-175)%15===0){
          cp.peiHit++;cp.sAnim=7;shake=7;SFX.hit(true);
          sparks(ta.x-6,GY-26,10,'#38bdf8');
          popText(cp.peiHit%2?'赔!':'赔!!',ta.x,GY-60,'#fde047',12);
        }
      }
    }
    // Beat 3 (265): 灭霸被分离战甲活活赔死，紫笼碎裂救出小浣熊！
    if(cutT===265){
      cp.thanosKO=true;ta.dead=true;ta.state='dead';ta.t=999;ta.x=camX+156;cp.cage=false;
      shake=12;SFX.boom();SFX.die();sparks(cp.rx,GY-16,14,'#a855f7');ring(cp.rx,GY-16,44,'#fde047');
    }
    // Beat 4 (265..455): 托尼高兴跑向得救的小浣熊，开心地赔小浣熊，小浣熊喊「轻点啊杂口」
    if(cutT>=265){
      if(cp.rx>camX+244){cp.rx-=1.6;cp.rpose='run';}
      if(cp.tx<cp.rx-22){cp.tx+=3.4;}
      else{
        cp.peiRaccoon=true;cp.rface=1;cp.rpose='sweat';
        if(cutT>=300&&cutT<435&&cutT%20===0){
          shake=3;SFX.hit(false);sparks(cp.rx,GY-16,6,'#fde047');
          popText('赔!',cp.rx,GY-46,'#fde047',10);
        }
      }
    }
    return;
  }
  if(cutMode==='gangdanHighLose'){
    const ta=cutActors[0],cp=cutProps;
    if((cutT>40&&pressed.start)||cutT>=300){overReason='gangdanSnap';state='gameover';overT=0;SFX.die();return;}
    if(cutT===85){cp.snapped=true;whiteT=40;shake=14;SFX.snap();ring(ta.x-14,GY-46,180,'#fde047');}
    if(cutT>=90&&cutT<155){
      cp.ashFade=Math.min(1,(cutT-90)/60);
      if(cutT%2===0)parts.push({x:player.x+(Math.random()-.5)*20,y:GY-6-Math.random()*20,vx:1.3+Math.random()*1.2,vy:-.5-Math.random(),g:0,life:24,c:'#9ca3af',s:2});
    }
    if(cutT===155){ta.snapPose=false;cp.cage=false;sparks(cp.rx,GY-16,10,'#a855f7');}
    if(cutT>=155&&cutT<250){
      ta.face=1;ta.x+=(cp.rx-26-ta.x)*.16;
      if(Math.abs(ta.x-(cp.rx-26))<8&&cutT%16===0){
        cp.peiHit++;ta.state='grabHold';shake=6;SFX.hit(true);
        sparks(cp.rx,GY-14,8,'#ff5d5d');popText(cp.peiHit%2?'赔!':'赔!!',cp.rx,GY-36,'#ff5d5d',11);
      }
    }
    if(cutT===250){cp.rko=true;SFX.die();shake=8;}
    return;
  }
  if(cutMode==='gangdanBeatWin'){
    const ta=cutActors[0],cp=cutProps;
    if((cutT>40&&pressed.start)||cutT>=350){winEnding='gangdanBeat';state='win';winT=0;SFX.win();return;}
    if(player.peiAnimT>0)player.peiAnimT--;
    // Beat 1 (0..145): 钢蛋侠先抓着灭霸活活赔死
    if(cutT>=25&&cutT<145){
      player.x=camX+126;ta.x=camX+156;player.face=1;ta.face=1;
      if((cutT-25)%15===0){
        cp.peiHit++;player.peiAnimT=7;shake=7;SFX.hit(true);
        sparks(ta.x-6,GY-26,10,'#38bdf8');
        popText(cp.peiHit%3===0?'狠狠赔死!!':cp.peiHit%2?'赔!':'赔!!',ta.x,GY-60,'#fde047',12);
      }
    }
    if(cutT===145){
      cp.thanosKO=true;ta.dead=true;ta.state='dead';ta.t=999;ta.x=camX+182;cp.cage=false;
      shake=12;SFX.boom();SFX.die();sparks(cp.rx,GY-16,14,'#a855f7');
    }
    // Beat 2 (145..350): 再跑去赔小浣熊，小浣熊说「轻点杂口」
    if(cutT>=145){
      if(cp.rx>camX+244){cp.rx-=1.6;cp.rpose='run';}
      if(player.x<cp.rx-22){player.x+=3.2;player.face=1;}
      else{
        cp.peiRaccoon=true;cp.rface=1;cp.rpose='sweat';
        if(cutT>=190&&cutT<335&&cutT%20===0){
          player.peiAnimT=7;shake=3;SFX.hit(false);sparks(cp.rx,GY-16,6,'#fde047');
          popText('赔!',cp.rx,GY-46,'#fde047',10);
        }
      }
    }
    return;
  }
  if(cutMode==='hulkIntro'){
    const ta=cutActors[0],cp=cutProps;
    if((cutT>25&&(pressed.start||pressed.punch||pressed.jump))||cutT>=225){state='play';player.x=64;startWave(LEVELS[9].waves[0]);return;}
    if(cutT===115){ta.noGauntlet=true;cp.gauntletDrop=true;SFX.thud();sparks(cp.gx,GY-6,10,'#fde047');}
    return;
  }
  if(cutMode==='hulkLowWin'){
    const ta=cutActors[0],cp=cutProps;
    if((cutT>40&&pressed.start)||cutT>=445){winEnding='hulkLow';state='win';winT=0;SFX.win();return;}
    if(cutT<90){ta.x+=(camX+162-ta.x)*.08;}
    else if(cutT<235){
      ta.x=camX+162;player.x=camX+134;player.face=-1;ta.face=-1;
      if(cutT>=170)cp.sweat=true;
      if((cutT-90)%18===0){
        cp.peiHit++;ta.state='grabHold';shake=5;SFX.hit(true);
        sparks(player.x+10,GY-26,8,'#ffd60a');
        popText(cp.peiHit%2?'赔!':'赔!!',player.x+10,GY-54,'#ffd60a',12);
      }
    }else if(cutT===235){
      // 灭霸体力不支倒地，身上一堆白色液体洒满一地！
      cp.exhausted=true;ta.dead=true;ta.state='dead';ta.t=999;ta.x=camX+196;ta.stomachAche=true;player.grabbed=false;player.x=camX+112;
      shake=10;SFX.splat();SFX.die();
      for(let i=0;i<16;i++)cp.whitePool.push({x:camX+72+i*12+(i%3)*4,w:9+(i%5)*2});
      for(let i=0;i<42;i++)parts.push({x:ta.x+(Math.random()-.5)*24,y:GY-26+Math.random()*14,vx:(Math.random()-.5)*6.5,vy:-1.5-Math.random()*4.2,g:.16,life:36+Math.random()*18|0,c:i%3?'#ffffff':'#e2e8f0',s:3});
    }else if(cutT<355){
      if(cutT%5===0)parts.push({x:ta.x+(Math.random()-.5)*28,y:GY-12,vx:(Math.random()-.5)*3.4,vy:-1.2-Math.random()*2.2,g:.14,life:24,c:'#fff',s:2});
      if(cutT%18===0)SFX.splat();
    }else{
      if(cutT===355){cp.hulkCheer=true;player.x=camX+96;player.face=1;player.hurtT=0;SFX.win();}
    }
    return;
  }
  if(cutMode==='hulkHighLose'){
    const ta=cutActors[0],cp=cutProps;
    if((cutT>40&&pressed.start)||cutT>=245){overReason='hulkPei';state='gameover';overT=0;SFX.die();return;}
    if(cutT>=80&&cutT<200){
      ta.x=camX+162;player.x=camX+134;player.face=-1;ta.face=-1;
      if((cutT-80)%16===0){
        cp.peiHit++;ta.state='grabHold';shake=7;SFX.hit(true);
        sparks(player.x+10,GY-26,10,'#ff5d5d');
        popText(cp.peiHit%2?'赔!!':'活活赔死!',player.x+10,GY-54,'#ff5d5d',11);
      }
    }
    if(cutT===200){cp.ko=true;player.grabbed=false;player.dead=true;player.deadT=0;shake=10;SFX.die();SFX.thud();}
    return;
  }
  if(cutMode==='hulkBeatWin'){
    const ta=cutActors[0],cp=cutProps;
    if((cutT>40&&pressed.start)||cutT>=320){winEnding='hulkBeat';state='win';winT=0;SFX.win();return;}
    if(cutT>=75&&cutT<220){
      if(player.peiAnimT>0)player.peiAnimT--;
      player.x=camX+128;ta.x=camX+156;player.face=1;ta.face=1;
      if((cutT-75)%15===0){
        cp.peiHit++;player.peiAnimT=8;shake=8;SFX.hit(true);
        sparks(ta.x-8,GY-28,12,'#4ade80');
        popText(cp.peiHit%3===0?'狠狠赔死!!':cp.peiHit%2?'赔!':'赔!!',ta.x,GY-64,'#fde047',13);
      }
    }
    if(cutT===220){cp.ko=true;ta.dead=true;ta.state='dead';ta.t=999;ta.x=camX+194;shake=12;SFX.boom();SFX.die();dust(ta.x,GY,12);}
    if(cutT===235){cp.cheer=true;SFX.win();}
    if(cutT>=235&&cutT%10===0)sparks(camX+40+Math.random()*240,50+Math.random()*40,4,['#4ade80','#fde047','#38bdf8','#a855f7'][cutT%4]);
    return;
  }
  if(cutMode==='antmanWin'){
    const ta=cutActors[0],cp=cutProps;
    if((cutT>40&&pressed.start)||cutT>=375){winEnding='antmanWin';state='win';winT=0;SFX.win();return;}
    // Beat 1 (0..85): 四人组围攻灭霸，火花四溅
    if(cutT<85&&cutT%12===0){
      sparks(ta.x-14,GY-30+(Math.random()-.5)*20,6,['#f59e0b','#38bdf8','#fff'][cutT%3]);
      SFX.hit(false);
    }
    // Beat 2 (85..175): 灭霸疑惑停手「蚁人去哪了」
    if(cutT===85)SFX.tick();
    // Beat 3 (175..275): 蚁人瞬间变大撑爆，灭霸惨叫直接疼晕过去！
    if(cutT===175){
      ta.stomachAche=true;cp.antShow=true;cp.antScale=.4;shake=14;whiteT=20;SFX.boom();SFX.special();
      ring(ta.x,GY-30,120,'#38bdf8');sparks(ta.x,GY-30,22,'#ef4444');
    }
    if(cp.antShow&&cp.antScale<1.25)cp.antScale=Math.min(1.25,cp.antScale+.08);
    if(cutT===215){
      ta.dead=true;ta.state='dead';ta.noGauntlet=true;cp.faint=true;cp.gauntletDrop=true;
      shake=10;SFX.die();SFX.thud();dust(ta.x,GY,12);
    }
    // Beat 4 (275..375): 众人欢呼胜利
    if(cutT===275){cp.cheer=true;cp.iy=GY;SFX.win();}
    if(cutT>=275&&cutT%10===0)sparks(40+Math.random()*240,50+Math.random()*40,4,['#fde047','#38bdf8','#f87171','#4ade80'][cutT%4]);
    return;
  }
  if(cutMode==='dazhuanLow'){
    const ta=cutActors[0],cp=cutProps;
    if(cutT>40&&pressed.start){winEnding='dazhuanLow';state='win';winT=0;SFX.win();return;}
    if(cutT===10)ring(ta.x-16,GY-48,54,'#fde047');
    if(cutT===185){cp.portals=true;SFX.portal();shake=5;}
    if(cp.portals){
      cp.portalT=Math.min(40,cp.portalT+1);
      if(cutT%22===0&&cutT<320)SFX.portal();
      for(const h of cp.hulks){
        if(cutT>=h.delay){
          if(!h.born){h.born=true;sparks(h.px,h.py,4,'#f59e0b');}
          h.x+=(h.tx-h.x)*.16;h.y+=(h.ty-h.y)*.16;
        }
      }
      if(cutT%6===0&&cutT>=210)parts.push({x:camX+20+Math.random()*190,y:80+Math.random()*70,vx:(Math.random()-.5)*.8,vy:-.9,g:0,life:22,c:'#f472b6',s:3});
    }
    if(cutT===345){ta.snapPose=false;ta.noGauntlet=true;ta.excited=true;cp.gauntletDrop=true;cp.hearts=true;SFX.jump();SFX.heal();sparks(cp.gx,GY-6,12,'#fde047');}
    if(cutT>=350){ta.y=GY-Math.abs(Math.sin(cutT*.28))*6;if(cutT%10===0)parts.push({x:ta.x+(Math.random()-.5)*24,y:GY-56,vx:(Math.random()-.5)*.6,vy:-1,g:0,life:24,c:'#f472b6',s:3});}
    if(cutT>=465){winEnding='dazhuanLow';state='win';winT=0;SFX.win();}
    return;
  }
  if(cutMode==='dazhuanBeat'){
    const cp=cutProps;
    if((cutT>35&&(pressed.start||pressed.punch||pressed.jump))||cutT>=265){winEnding='dazhuanBeat';state='win';winT=0;SFX.win();return;}
    if(cutT===10)SFX.jet();
    if(cp.amjx<camX+62)cp.amjx+=2.6;
    if(cp.rx<camX+104){cp.rx+=2.8;cp.rpose='run';}else cp.rpose='cheer';
    if(cutT<65){cp.ix+=(camX+194-cp.ix)*.1;cp.iy+=(GY-cp.iy)*.09;if(cutT%3===0)parts.push({x:cp.ix+4,y:cp.iy+4,vx:.8,vy:1.2,g:0,life:12,c:'#38bdf8',s:2});}
    else{cp.iy=GY;if(cutT===65){SFX.thud();dust(cp.ix,GY,6);}cp.ipose='cheer';}
    if(cutT>=75&&cutT%10===0){sparks(camX+40+Math.random()*240,50+Math.random()*40,4,['#fde047','#38bdf8','#f87171','#4ade80'][cutT%4]);}
    return;
  }
  if(cutMode==='raccoon'){
    const cp=cutProps;
    if((cutT>25&&(pressed.start||pressed.punch||pressed.jump))||cutT>=310){levelIdx=6;beginLevel();whiteT=28;SFX.portal();return;}
    if(cutT<255){
      if(cp.rx>camX+196){cp.rx-=2.2;cp.rpose='run';}else{cp.rpose='talk';}
      if(cutT===125){player.attackT=12;player.moveType='punch';SFX.swing();}
    }else{
      cp.rface=1;cp.rpose='run';cp.rx+=3.4;player.vx=3.0;player.x+=3.0;
    }
    return;
  }
  if(cutMode==='thanosLow'){
    const ta=cutActors[0],cp=cutProps;
    if(cutT>40&&pressed.start){winEnding='thanosLow';state='win';winT=0;SFX.win();return;}
    if(cutT===10)ring(ta.x-16,GY-48,54,'#fde047');
    // 95: 小浣熊跑进场喊「厕所里有黄金巨蟒」
    if(cutT===95){cp.rshow=true;SFX.tick();}
    if(cp.rshow&&cutT>=95&&cutT<185){if(cp.rx<camX+116){cp.rx+=2.8;cp.rpose='run';}else cp.rpose='talk';}
    // 185: 灭霸扔掉无限手套
    if(cutT===185){ta.snapPose=false;ta.noGauntlet=true;ta.excited=true;cp.gauntletDrop=true;SFX.jump();sparks(cp.gx,GY-6,10,'#fde047');}
    if(cutT>=195&&cutT<270){ta.y=GY-Math.abs(Math.sin(cutT*.28))*6;}else if(cutT<650)ta.y=GY;
    // 280: 奇异博士开传送门出场，时间宝石加速消化系统
    if(cutT===280){cp.strangeShow=true;cp.portalT=40;cp.spose='portal';SFX.portal();}
    if(cp.portalT>0)cp.portalT--;
    if(cutT===310){cp.spose='time';SFX.time();ring(cp.sx+14,GY-34,58,'#4ade80');}
    if(cutT>=315&&cutT<390&&cutT%10===0){
      parts.push({x:cp.sx+16,y:GY-32,vx:2.8,vy:0,g:0,life:24,c:'#4ade80',s:3});
      ring(ta.x,GY-28,36,'#22c55e');
    }
    // 390: 灭霸「我拉裤兜了」
    if(cutT===390){ta.excited=false;ta.stomachAche=true;cp.spose='idle';shake=5;SFX.fart();}
    if(cutT>=390&&cutT<485&&cutT%14===0){parts.push({x:ta.x+10,y:GY-12,vx:.9,vy:-.6,g:0,life:22,c:'#a3e635',s:3});}
    // 485: 钢铁侠穿着战衣飞来喊「贾维斯帮他塞回去」
    if(cutT===485){cp.ironShow=true;cp.ipose='fly';SFX.jet();}
    if(cp.ironShow&&cutT>=485&&cutT<580){
      cp.ix+=(camX+84-cp.ix)*.12;cp.iy+=(GY-38-cp.iy)*.12;
      if(cutT%3===0)parts.push({x:cp.ix-8,y:cp.iy+6,vx:-1.4,vy:.8,g:0,life:12,c:'#38bdf8',s:2});
      if(cutT>=530)cp.ipose='command';
    }
    // 580: 战甲飞出去套到灭霸身上！
    if(cutT===580){cp.suitOff=true;cp.suitFly=true;cp.fx=cp.ix+10;cp.fy=cp.iy;SFX.jet();}
    if(cp.suitFly){
      cp.fx+=(ta.x-cp.fx)*.18;cp.fy+=(GY-26-cp.fy)*.18;
      if(cutT%2===0)parts.push({x:cp.fx-8,y:cp.fy,vx:-2,vy:(Math.random()-.5)*1.2,g:0,life:14,c:cutT%4?'#facc15':'#38bdf8',s:3});
      if(Math.abs(cp.fx-ta.x)<8||cutT>=624){
        cp.suitFly=false;ta.stomachAche=false;ta.armoredTrap=true;shake=9;SFX.boom();sparks(ta.x,GY-28,18,'#facc15');ring(ta.x,GY-26,64,'#ef4444');
      }
    }
    if(cp.suitOff&&cp.iy<GY){cp.iy=Math.min(GY,cp.iy+2.6);if(cp.iy>=GY)cp.ipose='idle';}
    // 650: 灭霸气急败坏「我不跟你们玩了，我要告老师」
    if(cutT>=650&&cutT<750){ta.y=GY-Math.abs(Math.sin(cutT*.4))*5;if(cutT===650)SFX.hurt();}
    // 750: 爱慕杰站起，众人冒冷汗齐喊「完了这下闹大了」
    if(cutT===750){player.dead=false;player.y=GY;cp.sweat=true;cp.rpose='sweat';cp.spose='sweat';cp.ipose='sweat';SFX.thud();}
    if(cutT>=865){winEnding='thanosLow';state='win';winT=0;SFX.win();}
    return;
  }
  if(cutMode==='thanosSnap'){
    const cp=cutProps;
    if((cutT>40&&pressed.start)||cutT>=305){overReason='snap';state='gameover';overT=0;SFX.die();return;}
    if(cutT===95){cp.snapped=true;whiteT=44;shake=14;SFX.snap();ring(cutActors[0].x-14,GY-46,190,'#fde047');}
    if(cutT===135){cp.rshow=true;}
    if(cp.rshow&&cp.rx<camX+118){cp.rx+=2.6;cp.rpose='run';}else if(cp.rshow){cp.rpose='talk';}
    if(cutT>=145){
      cp.ashFade=Math.min(1,(cutT-145)/145);
      if(cutT%2===0){
        parts.push({x:player.x+(Math.random()-.5)*24,y:GY-6-Math.random()*22,vx:1.2+Math.random()*1.4,vy:-.5-Math.random()*1.1,g:0,life:28,c:cutT%4?'#9ca3af':'#4b5563',s:2});
        if(cp.rshow)parts.push({x:cp.rx+(Math.random()-.5)*14,y:GY-6-Math.random()*18,vx:1.1+Math.random()*1.3,vy:-.4-Math.random()*1,g:0,life:26,c:'#cbd5e1',s:2});
      }
    }
    return;
  }
  if(cutMode==='thanosBeat'){
    const cp=cutProps;
    if((cutT>35&&(pressed.start||pressed.punch||pressed.jump))||cutT>=245){winEnding='thanosBeat';state='win';winT=0;SFX.win();return;}
    if(cutT===10)SFX.jet();
    if(cp.rx<camX+74){cp.rx+=2.4;cp.rpose='run';}else cp.rpose='cheer';
    if(cutT<65){cp.ix+=(camX+172-cp.ix)*.1;cp.iy+=(GY-cp.iy)*.09;if(cutT%3===0)parts.push({x:cp.ix+4,y:cp.iy+4,vx:.8,vy:1.2,g:0,life:12,c:'#38bdf8',s:2});}
    else{cp.iy=GY;if(cutT===65){SFX.thud();dust(cp.ix,GY,6);}cp.ipose='cheer';}
    if(cutT>=75&&cutT%10===0){sparks(camX+40+Math.random()*240,50+Math.random()*40,4,['#fde047','#38bdf8','#f87171','#4ade80'][cutT%4]);}
    return;
  }
  if(cutMode==='pastor1'){
    if((cutT>25&&(pressed.start||pressed.punch||pressed.jump))||cutT>=305){state='play';startWave(LEVELS[5].waves[0]);return;}
    if(cutT===95)SFX.laugh();
    if(cutT===220){player.attackT=12;player.moveType='punch';SFX.swing();}
    return;
  }
  if(cutMode==='pastor2'){
    const car=cutActors[0];
    if((cutT>25&&(pressed.start||pressed.punch||pressed.jump))||cutT>=270){finishPastorPhase2Cutscene();return;}
    if(cutT===110)SFX.honk();
    if(cutT>=200){car.face=1;car.vx=4.8;car.x+=car.vx;if(cutT%4===0)dust(car.x-20,GY,2);}
    return;
  }
  if(cutMode==='plaza'){
    const[nar,wang]=cutActors;
    if(cutT>25&&(pressed.start||pressed.punch||pressed.jump)){state='play';goT=140;return;}
    if(cutT<255){
      if(nar.x>camX+W-96)nar.x+=nar.vx;else{nar.vx=0;nar.state='idle';}
      if(wang.x>camX+W-54)wang.x+=wang.vx;else{wang.vx=0;wang.state='idle';}
      if(cutT===115){nar.state='pistolWind';SFX.shoot();}
      if(cutT===135)nar.state='idle';
      if(cutT===215){wang.state='grabWind';SFX.dash();}
    }else{
      nar.face=1;wang.face=1;nar.state='walk';wang.state='walk';nar.vx=2.8;wang.vx=2.8;nar.x+=nar.vx;wang.x+=wang.vx;
    }
    if(cutT>=305){state='play';goT=140;}
    return;
  }
  const j=cutActors[0];
  if(cutT>25&&(pressed.start||pressed.punch||pressed.jump)){levelIdx=3;beginLevel();whiteT=22;SFX.special();return;}
  if(j.x>camX+W-76){j.x+=j.vx;if(cutT%18===0){shake=Math.max(shake,1.5);SFX.thud();dust(j.x,GY,3);}}
  else{j.vx=0;j.state='idle';}
  j.laugh=cutT>=120&&cutT<200;
  j.domainPose=cutT>=200;
  if(cutT===120)SFX.laugh();
  if(cutT===200){shake=8;SFX.boss();ring(j.x,GY-26,180,'#a855f7');}
  if(cutT===225){SFX.domain();shake=12;ring(j.x,GY-26,260,'#22c55e');}
  if(cutT>=225&&cutT%12===0)ring(j.x,GY-26,220,cutT%24===0?'#a855f7':'#22c55e');
  if(cutT>=240)shake=Math.max(shake,2.5);
  if(cutT>=320){levelIdx=3;beginLevel();whiteT=36;SFX.special();}}

const vsDef=(k,o)=>Object.assign({},ETYPES[k],o);
const VSD_CAR=vsDef('pastor2',{scale:1.05,h:44});
// 对战角色池：全 14 角色已完成全面对战数值平衡
const VSC=[
 {id:'amj',name:'爱慕杰',short:'爱慕杰',kind:'hero',hero:'amj',col:'#f87171',hp:280,spd:1.45,jmp:-5.6,w:24,h:40,vh:44,heavy:true,quote:'能力越大，饭量越大！',
  desc:['J 三连拳(8/8/14) · ↑J升龙 · 空J飞踢','K 八向蛛丝(7)：粘住0.57s(CD0.87s)','L 超级肚皮砸：落地冲击波(40)','特性 肉厚：受击硬直 -25%']},
 {id:'dazhuan',name:'奇异大专',short:'奇异大专',kind:'hero',hero:'dazhuan',col:'#4ade80',hp:245,spd:1.45,jmp:-5.6,w:16,h:40,vh:46,ranged:true,quote:'时间宝石在手，大专也有春天！',
  desc:['J 魔法球(5) · ↑J秘法升龙 · ↓J传送背刺','K 大魔法球(17)：高伤击飞(CD1.1s)','L 加速消化：控1s(期间减伤50%)扣14%血','平衡 防止大招期连击秒杀 · 射速平衡']},
 {id:'antman',name:'蚁人',short:'蚁人',kind:'hero',hero:'antman',col:'#38bdf8',hp:255,spd:1.6,jmp:-5.8,w:14,h:38,vh:40,quote:'别小看小个子！',
  desc:['J 皮姆连拳(7/7/12) · ↑J/缩小J 上勾','K 微缩突袭：无敌穿身背后变大(13)','L 巨人化4.5s：×1.35伤 · 减伤25%霸体','重做 按住↓微缩：躲头顶弹幕与光束']},
 {id:'hulk',name:'绿巨人',short:'绿巨人',kind:'hero',hero:'hulk',col:'#22c55e',hp:325,spd:1.22,jmp:-5.4,w:26,h:50,vh:54,heavy:true,quote:'浩克最猛！',
  desc:['J 浩克重拳三连(10/10/16)','K 破防抓背身→狂按攻击「赔!」(上限5下)','L 大地震：全屏地震波(42 · 跳可躲)','特性 高血坦克 · 抓取可被连按挣脱']},
 {id:'gangdan',name:'钢蛋侠',short:'钢蛋侠',kind:'hero',hero:'gangdan',col:'#facc15',hp:265,spd:1.45,jmp:-5.6,w:16,h:40,vh:42,ranged:true,quote:'贾维斯，开战！',
  desc:['J 战甲连拳+掌心炮 · 飞行射追踪弹(6)','K 掌心激光炮(10) · 飞行自动锁敌','空中再按跳：飞行(攻击同步耗能)','L 方舟主炮(30)+4枚追踪导弹(4×4)']},
 {id:'raccoon',name:'小浣熊',short:'小浣熊',kind:'hero',hero:'raccoon',col:'#fb923c',hp:245,spd:1.85,jmp:-5.8,w:16,h:32,vh:36,quote:'杂口！',
  desc:['J 疾速撕咬三连(6/7/11) · ↑J 飞扑','K 喊「杂口」：叠5层弱化(每层±6%)','L 白袜舞：魅惑0.75s+易伤35%+回15血','平衡 生存提升 · 叠伤上限更均衡']},
 {id:'brute',name:'大锤哥',short:'大锤哥',kind:'boss',def:vsDef('brute',{scale:1.3,h:46}),sc:1.3,col:'#e5e7eb',hp:330,spd:1.22,jmp:-5.3,w:22,h:44,vh:46,heavy:true,quote:'这家汉堡店归我了！',
  desc:['J 大锤重拳二连(11/16)','K 蛮牛冲撞：霸体冲锋击倒(18)','L 泰山压顶：大范围跳砸(44)','平衡 移速与冲锋压迫力加强']},
 {id:'volt',name:'电击男·伏特',short:'伏特',kind:'boss',def:vsDef('volt',{scale:1.15,h:42}),sc:1.15,col:'#fde047',hp:260,spd:1.5,jmp:-5.7,w:16,h:40,vh:40,quote:'尝尝十万伏特吧！',
  desc:['J 电击拳二连(8/11)：二段麻痹','K 三向电球散射(6×3)','L 十万伏特：五道追踪落雷(9×5)','特性 双击方向/↓+攻=闪现瞬移']},
 {id:'octo',name:'八爪博士',short:'八爪博士',kind:'boss',def:vsDef('octo',{scale:1.2,h:44}),sc:1.2,col:'#22d3ee',hp:290,spd:1.24,jmp:-5.4,w:18,h:42,vh:42,quote:'你的体重就是你的弱点！',
  desc:['J 机械触手长戳(11 · 射程54)','K 四连追踪能量球(5×4)','L 触手狂舞：远程抓取连打(6+7×5)','平衡 移速与出招手感加强']},
 {id:'joker',name:'67小丑',short:'67小丑',kind:'boss',def:vsDef('joker',{scale:1.05,h:50}),sc:1.05,col:'#4ade80',hp:325,spd:1.2,jmp:-5.3,w:30,h:48,vh:50,heavy:true,quote:'欢迎光临67餐厅！',
  desc:['J 小丑重拳二连(11/15)','K 抛巧克力酱(11)：落地留减速滩','L 领域展开·67餐厅：精准巧克力暴雨','平衡 移速提升 · 暴雨落点更集中']},
 {id:'narrator',name:'讲解师',short:'讲解师',kind:'boss',def:vsDef('narrator',{scale:1.05,h:46}),sc:1.05,col:'#f59e0b',hp:245,spd:1.6,jmp:-5.8,w:14,h:46,vh:46,ranged:true,quote:'别乱动，吃我一枪！',
  desc:['J 手枪点射(7) · ↑J 枪托防贴脸(10)','K 三向扇形射击(6×3)','L 子弹管够：11连发追踪射(4×11)','平衡 血量上调 · 新增近身自保技']},
 {id:'wang',name:'望景伟',short:'望景伟',kind:'boss',def:vsDef('wang',{scale:1.1,h:44}),sc:1.1,col:'#38bdf8',hp:295,spd:1.36,jmp:-5.5,w:18,h:44,vh:44,quote:'没吃完？现在我来赔你！',
  desc:['J 巴掌三连(8/8/13)','K 破防抓「赔!」×3(8×3 · 可挣脱)','L 双倍来赔：霸体冲抓连赔(8×5)','特性 投技专家 · 大招判定更稳定']},
 {id:'pastor',name:'老牧师小丑',short:'老牧师',kind:'boss',def:vsDef('pastor1',{scale:1.05,h:50}),sc:1.05,col:'#a3e635',hp:295,spd:1.18,jmp:-5.3,w:30,h:48,vh:50,heavy:true,quote:'来一口石巴麻饮料！',
  desc:['J 小丑拳二连(10/13)','K 抛石巴麻(8)：命中/毒滩持续中毒','L 马戏团车撞(22)+药剂回血(+22)','平衡 移速提升 · 车撞回血均衡']},
 {id:'thanos',name:'灭霸',short:'灭霸',kind:'boss',def:vsDef('thanos',{scale:1.1,h:62}),sc:1.1,col:'#c084fc',hp:335,spd:1.12,jmp:-5.2,w:30,h:56,vh:62,heavy:true,quote:'我是天命！',
  desc:['J 手套重拳二连(11/15)','K 轮换宝石：光束14/陨石14/现实5×3','L 响指：扣15%血(保底38封顶50·滚可躲)','平衡 移速小升 · 响指封顶避免秒肉盾']},
];
const VS_TNAME={endgame:'终局荒土',plaza:'67广场(夜)',plazaDay:'67广场(白)',street:'午夜街头',roof:'霓虹天台',diner:'67餐厅',lab:'八爪实验室'};
