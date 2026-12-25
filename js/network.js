'use strict';
// ================== 双人 P2P 联机对战（PeerJS · WebRTC DataChannel · 权威房主） ==================
const VS_ICE={iceServers:[
  {urls:'stun:stun.miwifi.com:3478'},{urls:'stun:stun.qq.com:3478'},{urls:'stun:stun.chat.bilibili.com:3478'},
  {urls:'stun:stun.cloudflare.com:3478'},{urls:'stun:global.stun.twilio.com:3478'},
  {urls:'stun:stun.l.google.com:19302'},{urls:'stun:stun1.l.google.com:19302'}]};
const VS_CDNS=[
  'https://cdn.staticfile.net/peerjs/1.5.4/peerjs.min.js',
  'https://cdnjs.cloudflare.com/ajax/libs/peerjs/1.5.4/peerjs.min.js',
  'https://cdn.jsdelivr.net/npm/peerjs@1.5.4/dist/peerjs.min.js',
  'https://unpkg.com/peerjs@1.5.4/dist/peerjs.min.js'];
const net={role:null,peer:null,conn:null,pc:null,lastRx:0,ping:0,remoteHeld:0,remotePr:0,remoteClick:null,pendP:0,pendC:null,sendT:0,joinTimer:null,openTimer:null,
  room:{inWait:false,id:'',guest:false,guestReady:false,theme:'endgame'}};
const r1=v=>Math.round(v*10)/10,r2=v=>Math.round(v*100)/100;

// ---------- 大厅 DOM（创建 / 加入 / 房间等候室 / 免信令直连） ----------
const lobbyEl=document.getElementById('lobby'),lbIdEl=document.getElementById('lb-id'),lbIdCEl=document.getElementById('lb-id-c'),lbInput=document.getElementById('lb-input'),lbStatusEl=document.getElementById('lb-status'),lbAdv=document.getElementById('lb-adv');
const lbStartBtn=document.getElementById('lb-start'),lbReadyBtn=document.getElementById('lb-ready'),lbCancelBtn=document.getElementById('lb-cancel');
if(location.protocol==='file:')document.getElementById('lb-file-tip').style.display='block';
function lobbyOpen(mode){
  lobbyEl.classList.add('show');lobbyEl.dataset.mode=mode;
  document.getElementById('lb-title').textContent=mode==='wait'?'房间等候室 (3v3)':mode==='join'?'加入联机房间':'创建联机房间';
  document.getElementById('lb-sub').textContent=mode==='wait'?(net.role==='client'?'点击「按下准备」后，等待房主点击「开始游戏」':'对方加入并按下「准备」后，房主即可点击「开始游戏」'):'PeerJS 公共信令 · 国内多节点 STUN · WebRTC 直连';
  document.getElementById('lb-file-tip').style.display=(location.protocol==='file:'&&mode!=='wait')?'block':'none';
  document.getElementById('lb-create').style.display=mode==='create'?'block':'none';
  document.getElementById('lb-join').style.display=mode==='join'?'block':'none';
  document.getElementById('lb-wait').style.display=mode==='wait'?'block':'none';
  lbAdv.style.display=mode==='wait'?'none':'block';
  lbCancelBtn.textContent=mode==='wait'?(net.role==='host'?'解散房间':'离开房间'):'取消返回';
  if(mode==='join'){lbInput.value='';setTimeout(()=>lbInput.focus(),30);}
  for(const k in keys)keys[k]=false;
}
function lobbyClose(){lobbyEl.classList.remove('show');net.room.inWait=false;try{lbInput.blur();}catch(e){}}
function lbStatus(s,err){lbStatusEl.textContent=s;lbStatusEl.classList.toggle('err',!!err);}
function vsRenderWaitRoom(){
  const rm=net.room,isHost=net.role==='host';
  lbIdEl.textContent=rm.id||'直连房间';
  document.getElementById('lb-p1-role').textContent=isHost?'P1 · 房主 (你)':'P1 · 房主';
  document.getElementById('lb-p2-role').textContent=isHost?'P2 · 客机':'P2 · 客机 (你)';
  const p2s=document.getElementById('lb-p2-slot'),p2n=document.getElementById('lb-p2-name'),p2b=document.getElementById('lb-p2-badge');
  p2s.className='lb-slot p2 '+(rm.guest?(rm.guestReady?'ready':'joined'):'empty');
  p2n.textContent=rm.guest?'客机 Client':'空位';
  p2b.className='lb-badge '+(rm.guest?(rm.guestReady?'ok':'wait'):'');
  p2b.textContent=rm.guest?(rm.guestReady?'✓ 已准备':'已加入 · 未准备'):'等待加入…';
  document.getElementById('lb-theme-lbl').textContent='对战场景：'+(VS_TNAME[rm.theme]||rm.theme);
  document.getElementById('lb-theme-btn').style.display=isHost?'inline-block':'none';
  lbStartBtn.style.display=isHost?'block':'none';
  lbReadyBtn.style.display=isHost?'none':'block';
  if(isHost){
    const can=rm.guest&&rm.guestReady;
    lbStartBtn.disabled=!can;
    lbStartBtn.textContent=!rm.guest?'等待对手加入…':(!rm.guestReady?'等待对方按下准备…':'开始游戏 → 进入选人！');
  }else{
    lbReadyBtn.classList.toggle('on',rm.guestReady);
    lbReadyBtn.textContent=rm.guestReady?'✓ 已准备（等待房主开始）':'按下准备';
  }
}
function vsGenId(){const A='ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789',b=new Uint32Array(10);(window.crypto||{getRandomValues:a=>{for(let i=0;i<a.length;i++)a[i]=Math.random()*1e9|0;return a;}}).getRandomValues(b);
  let s='MJ-';for(let i=0;i<10;i++)s+=A[b[i]%36];return s;}
function vsNormId(raw){let s=String(raw||'').toUpperCase().replace(/[\s_—–]/g,'');if(/^[A-Z0-9]{10}$/.test(s))s='MJ-'+s;if(/^MJ[A-Z0-9]{10}$/.test(s))s='MJ-'+s.slice(2);return /^MJ-[A-Z0-9]{10}$/.test(s)?s:null;}
function vsKeyGate(e){const tg=e.target;
  if(tg&&(tg.tagName==='INPUT'||tg.tagName==='TEXTAREA')){if(e.key==='Enter'&&tg.id==='lb-input'){e.preventDefault();vsJoin(lbInput.value);}else if(e.key==='Escape'){vsLobbyCancel();}return true;}
  if(lobbyEl.classList.contains('show')){if(e.code==='Escape')vsLobbyCancel();return true;}return false;}
function vsPeerOpts(){
  const o={debug:0,pingInterval:5000,config:VS_ICE};
  const srv=(document.getElementById('lb-srv')&&document.getElementById('lb-srv').value||'').trim().replace(/^https?:\/\//,'');
  if(srv){const parts=srv.split('/'),hp=parts[0].split(':');o.host=hp[0];o.port=hp[1]?parseInt(hp[1],10):443;o.secure=o.port===443||location.protocol==='https:';o.path='/'+(parts.slice(1).join('/')||'');}
  return o;
}
function vsLoadPeer(){if(window.Peer)return Promise.resolve();
  return new Promise((res,rej)=>{let i=0;const next=()=>{if(window.Peer){res();return;}if(i>=VS_CDNS.length){rej(new Error('peerjs'));return;}
    const url=VS_CDNS[i++],s=document.createElement('script');let done=false;
    lbStatus(`正在加载 PeerJS (${i}/${VS_CDNS.length})…`);
    const tm=setTimeout(()=>{if(!done){done=true;s.remove();next();}},4500);
    s.src=url;s.async=true;
    s.onload=()=>{if(done)return;done=true;clearTimeout(tm);window.Peer?res():next();};
    s.onerror=()=>{if(done)return;done=true;clearTimeout(tm);s.remove();next();};
    document.head.appendChild(s);};next();});}
function netCleanup(){
  if(net.joinTimer){clearTimeout(net.joinTimer);net.joinTimer=null;}
  if(net.openTimer){clearTimeout(net.openTimer);net.openTimer=null;}
  const c=net.conn,p=net.peer,pc=net.pc;net.conn=null;net.peer=null;net.pc=null;net.role=null;
  net.room={inWait:false,id:'',guest:false,guestReady:false,theme:'endgame'};
  try{if(c)c.close();}catch(e){}try{if(pc)pc.close();}catch(e){}try{if(p&&!p.destroyed)p.destroy();}catch(e){}
  net.remoteHeld=0;net.remotePr=0;net.remoteClick=null;net.pendP=0;net.pendC=null;net.ping=0;
}
function vsSend(o){const c=net.conn;if(c&&c.open){try{c.send(o);}catch(e){}}}
function vsSyncRoom(){if(net.role==='host'&&net.room.inWait&&net.conn&&net.conn.open)vsSend({t:'room',id:net.room.id,guest:net.room.guest,ready:net.room.guestReady,theme:net.room.theme,v:VS_VER});}
function vsNetErr(err){const t=err&&err.type||'';
  const msg=t==='peer-unavailable'?'找不到该房间：请确认房主 ID 正确且房主仍在等候室'
    :t==='browser-incompatible'?'当前浏览器不支持 WebRTC 联机'
    :t==='webrtc'?'WebRTC 打洞失败（对称型 NAT/防火墙拦截），请换同一 Wi-Fi 或展开下方「免信令直连」'
    :(t==='network'||t==='server-error'||t==='socket-error'||t==='socket-closed')?'无法连接 PeerJS 公共信令服务器（国内可能超时/被拦截），请展开下方「免信令直连」'
    :t==='invalid-id'?'房间 ID 格式无效':'联机出错：'+(t||(err&&err.message)||'未知错误');
  if(vs&&vs.mode==='online'&&state==='vs'&&!['peer-unavailable','network','server-error','socket-error','socket-closed'].includes(t)){vsOnDisconnect('error');return;}
  if(t!=='peer-unavailable')lbAdv.open=true;
  lbStatus(msg,true);}
function vsHostCreate(){netCleanup();lobbyOpen('create');lbIdCEl.textContent='连接信令中…';lbStatus('正在加载 PeerJS…');
  vsLoadPeer().then(()=>{if(!lobbyEl.classList.contains('show'))return;
    lbStatus('正在连接 PeerJS 公共信令服务器…');
    const id=vsGenId(),peer=new Peer(id,vsPeerOpts());net.peer=peer;net.role='host';
    net.openTimer=setTimeout(()=>{if(net.peer===peer&&!net.room.inWait){lbAdv.open=true;lbStatus('连接公共信令超时（12秒）：请展开下方使用「免信令直连」或自定义服务器',true);}},12000);
    peer.on('open',pid=>{if(net.peer!==peer)return;clearTimeout(net.openTimer);net.openTimer=null;
      net.room={inWait:true,id:pid,guest:false,guestReady:false,theme:VS_THEMES[0]};
      lobbyOpen('wait');vsRenderWaitRoom();lbStatus('房间已创建！复制房间 ID 发给好友，等待加入…');SFX.tick();});
    peer.on('connection',c=>{if(net.peer!==peer)return;
      if(net.conn&&net.conn.open){c.on('open',()=>{try{c.send({t:'full'});}catch(e){}setTimeout(()=>{try{c.close();}catch(e){}},400);});return;}
      if(net.room.inWait)lbStatus('检测到对手正在连接，正在建立 WebRTC 直连…');
      vsBindConn(c);});
    peer.on('error',err=>{if(net.peer!==peer)return;clearTimeout(net.openTimer);if(err&&err.type==='unavailable-id'&&!net.conn){setTimeout(vsHostCreate,120);return;}vsNetErr(err);});
    peer.on('disconnected',()=>{if(net.peer!==peer||peer.destroyed)return;if(!net.conn)lbStatus('与信令服务器断开，正在重连…');try{peer.reconnect();}catch(e){}});
  }).catch(()=>{lbAdv.open=true;lbStatus('PeerJS CDN 加载失败，请检查网络或直接使用下方「免信令直连」（无需 CDN）',true);});}
function vsJoin(raw){const id=vsNormId(raw);if(!id){lbStatus('ID 格式应为 MJ- 加 10 位字母数字，例如 MJ-AYFG45EFJ9',true);return;}
  netCleanup();lbInput.value=id;lbStatus('正在加载 PeerJS…');
  vsLoadPeer().then(()=>{if(!lobbyEl.classList.contains('show'))return;
    lbStatus('正在连接信令并寻找房间 '+id+' …');
    const peer=new Peer(vsPeerOpts());net.peer=peer;net.role='client';net.room.id=id;
    net.openTimer=setTimeout(()=>{if(net.peer===peer&&!peer.open){lbAdv.open=true;lbStatus('连接公共信令超时（12秒）：请展开下方「免信令直连」',true);}},12000);
    peer.on('open',()=>{if(net.peer!==peer)return;clearTimeout(net.openTimer);lbStatus('已连上线令，正在呼叫房主 '+id+' …');
      const c=peer.connect(id,{reliable:true,serialization:'json'});vsBindConn(c);
      net.joinTimer=setTimeout(()=>{if(net.peer===peer&&!(net.conn&&net.conn.open)){lbAdv.open=true;lbStatus('连接超时（16秒）：房间不存在、房主已离开，或跨网 NAT 打洞被拦截',true);}},16000);});
    peer.on('error',err=>{if(net.peer!==peer)return;clearTimeout(net.openTimer);vsNetErr(err);});
  }).catch(()=>{lbAdv.open=true;lbStatus('PeerJS CDN 加载失败，请直接使用下方「免信令直连」',true);});}
function vsBindConn(c){net.conn=c;
  const watchIce=()=>{try{const pc=c.peerConnection;if(!pc)return;pc.oniceconnectionstatechange=()=>{if(net.conn!==c)return;const s=pc.iceConnectionState;
    if(s==='checking'&&lobbyEl.classList.contains('show'))lbStatus('已找到对手，正在 WebRTC 打洞（checking）…');
    else if(s==='failed'){if(lobbyEl.classList.contains('show')){lbAdv.open=true;lbStatus('WebRTC 打洞失败（对称型 NAT/防火墙），请尝试同一 Wi-Fi 或更换网络',true);}else vsOnDisconnect('error');}};
  }catch(e){}};
  watchIce();setTimeout(watchIce,300);
  c.on('open',()=>{if(net.conn!==c)return;if(net.joinTimer){clearTimeout(net.joinTimer);net.joinTimer=null;}
    net.lastRx=performance.now();vsSend({t:'hi',v:VS_VER});
    net.room.inWait=true;net.room.guest=true;net.room.guestReady=false;
    lobbyOpen('wait');vsRenderWaitRoom();SFX.boss();
    if(net.role==='host'){vsSyncRoom();lbStatus('对手已加入房间！等待对方按下「准备」即可开始');}
    else lbStatus('已进入房间！请点击上方「按下准备」');});
  c.on('data',d=>{if(net.conn===c)vsOnData(d);});
  c.on('close',()=>{if(net.conn===c)vsOnDisconnect('close');});
  c.on('error',()=>{if(net.conn===c)vsOnDisconnect('error');});}
// 原生 DataChannel 适配器（供免信令手动 WebRTC 直连使用）
function vsMakeDcAdapter(dc,pc){
  const h={};net.pc=pc;
  const ad={get open(){return dc.readyState==='open';},on:(k,fn)=>{h[k]=fn;},
    send:o=>{if(dc.readyState==='open')dc.send(JSON.stringify(o));},
    close:()=>{try{dc.close();}catch(e){}try{pc.close();}catch(e){}},peerConnection:pc};
  dc.onopen=()=>{if(h.open)h.open();};
  dc.onmessage=e=>{if(h.data){try{h.data(JSON.parse(e.data));}catch(err){}}};
  dc.onclose=()=>{if(h.close)h.close();};
  dc.onerror=()=>{if(h.error)h.error();};
  return ad;
}
function vsWaitIce(pc){return new Promise(res=>{if(pc.iceGatheringState==='complete'){res();return;}
  const tm=setTimeout(res,3500);pc.onicegatheringstatechange=()=>{if(pc.iceGatheringState==='complete'){clearTimeout(tm);res();}};});}
async function vsManualOffer(){try{netCleanup();net.role='host';net.room.id=vsGenId();lbStatus('正在收集网络地址生成邀请码…');
  const pc=new RTCPeerConnection(VS_ICE),dc=pc.createDataChannel('mj');net.pc=pc;
  vsBindConn(vsMakeDcAdapter(dc,pc));
  await pc.setLocalDescription(await pc.createOffer());await vsWaitIce(pc);
  document.getElementById('lb-m-box').value=btoa(unescape(encodeURIComponent(JSON.stringify({id:net.room.id,s:pc.localDescription}))));
  lbStatus('邀请码已生成！复制发给好友，再粘贴好友发回的应答码点「房主粘贴应答并连接」');
}catch(e){lbStatus('生成邀请码失败：'+e.message,true);}}
async function vsManualAnswer(){try{const raw=document.getElementById('lb-m-box').value.trim();if(!raw){lbStatus('请先粘贴房主的邀请码',true);return;}
  const pkg=JSON.parse(decodeURIComponent(escape(atob(raw))));netCleanup();net.role='client';net.room.id=pkg.id||'MJ-DIRECT';
  lbStatus('正在生成应答码…');const pc=new RTCPeerConnection(VS_ICE);net.pc=pc;
  pc.ondatachannel=e=>vsBindConn(vsMakeDcAdapter(e.channel,pc));
  await pc.setRemoteDescription(pkg.s);await pc.setLocalDescription(await pc.createAnswer());await vsWaitIce(pc);
  document.getElementById('lb-m-box').value=btoa(unescape(encodeURIComponent(JSON.stringify({s:pc.localDescription}))));
  lbStatus('应答码已生成！请复制发回给房主，房主粘贴后将自动进入等候室');
}catch(e){lbStatus('邀请码无效或解析失败',true);}}
async function vsManualAccept(){try{const raw=document.getElementById('lb-m-box').value.trim();if(!net.pc||!raw){lbStatus('请先生成邀请码并粘贴好友的应答码',true);return;}
  const pkg=JSON.parse(decodeURIComponent(escape(atob(raw))));await net.pc.setRemoteDescription(pkg.s);
  lbStatus('已应用应答码，正在建立 WebRTC 直连…');
}catch(e){lbStatus('应答码无效或解析失败',true);}}
function vsOnData(d){if(!d||typeof d!=='object')return;net.lastRx=performance.now();
  switch(d.t){
    case 'hi':if(net.role==='host'&&net.room.inWait)vsSyncRoom();break;
    case 'room':if(net.role==='client'&&net.room.inWait){net.room.id=d.id||net.room.id;net.room.guest=!!d.guest;net.room.guestReady=!!d.ready;net.room.theme=d.theme||'endgame';vsRenderWaitRoom();}break;
    case 'rdy':if(net.role==='host'&&net.room.inWait&&net.room.guest){net.room.guestReady=!!d.v;vsSyncRoom();vsRenderWaitRoom();SFX.tick();
      lbStatus(net.room.guestReady?'对方已准备！点击「开始游戏」进入选人！':'对方取消了准备，等待中…');}break;
    case 'start':if(net.role==='client'){const th=d.theme||'endgame';lobbyClose();vsStartMatch('online','client',false,th);SFX.boss();}break;
    case 'in':if(net.role==='host'){net.remoteHeld=d.h|0;net.remotePr|=d.p|0;if(d.c!=null)net.remoteClick=d.c;}break;
    case 's':if(net.role==='client'){if(!vs){lobbyClose();vsStartMatch('online','client',false,d.th);}vsApplySnap(d);}break;
    case 'full':lbStatus('该房间已满（已有两名玩家）',true);netCleanup();break;
    case 'bye':vsOnDisconnect('bye');break;
    case 'ping':vsSend({t:'pong',ts:d.ts});break;
    case 'pong':net.ping=Math.round(performance.now()-d.ts);break;
  }}
function vsOnDisconnect(why){
  if(net.room.inWait&&net.role==='host'&&net.peer&&!net.peer.destroyed){
    const c=net.conn;net.conn=null;try{if(c)c.close();}catch(e){}
    net.room.guest=false;net.room.guestReady=false;vsRenderWaitRoom();
    lbStatus('对手已离开房间，房间号保持不变，可继续等待新对手加入',true);SFX.tick();return;
  }
  if(!vs||vs.mode!=='online'||state!=='vs'){
    if(lobbyEl.classList.contains('show'))lbStatus(why==='bye'?'房主已关闭房间或对方已离开':'连接已断开',true);
    netCleanup();return;
  }
  if(!vs.disc){vs.disc=why==='bye'?'对手已离开房间':why==='timeout'?'对手已断开（长时间无响应）':'对手已断开连接';vs.menu=false;SFX.die();}
  netCleanup();}
function vsLobbyCancel(){if(net.conn)vsSend({t:'bye'});netCleanup();lobbyClose();}
function vsCopyText(val,okMsg){const fb=()=>{try{const t=document.createElement('textarea');t.value=val;document.body.appendChild(t);t.select();document.execCommand('copy');t.remove();lbStatus(okMsg);}catch(e){lbStatus('复制失败，请手动选中复制',true);}};
  if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(val).then(()=>lbStatus(okMsg),fb);else fb();}
function vsCopyId(){const id=lbIdEl.textContent;if(!/^MJ-/.test(id))return;vsCopyText(id,'已复制房间 ID：'+id+'（发给好友吧）');}
document.getElementById('lb-copy').addEventListener('click',vsCopyId);
document.getElementById('lb-go').addEventListener('click',()=>vsJoin(lbInput.value));
document.getElementById('lb-cancel').addEventListener('click',vsLobbyCancel);
document.getElementById('lb-theme-btn').addEventListener('click',()=>{if(net.role!=='host'||!net.room.inWait)return;
  net.room.theme=VS_THEMES[(VS_THEMES.indexOf(net.room.theme)+1)%VS_THEMES.length];vsRenderWaitRoom();vsSyncRoom();SFX.tick();});
lbReadyBtn.addEventListener('click',()=>{if(net.role!=='client'||!net.room.inWait||!net.conn||!net.conn.open)return;
  net.room.guestReady=!net.room.guestReady;vsSend({t:'rdy',v:net.room.guestReady});vsRenderWaitRoom();SFX.tick();
  lbStatus(net.room.guestReady?'已准备！等待房主点击「开始游戏」…':'已取消准备');});
lbStartBtn.addEventListener('click',()=>{if(net.role!=='host'||!net.room.inWait||!net.room.guest||!net.room.guestReady)return;
  const th=net.room.theme||'endgame';lobbyClose();vsSend({t:'start',theme:th});vsStartMatch('online','host',false,th);SFX.boss();});
document.getElementById('lb-m-offer').addEventListener('click',vsManualOffer);
document.getElementById('lb-m-ans').addEventListener('click',vsManualAnswer);
document.getElementById('lb-m-acc').addEventListener('click',vsManualAccept);
document.getElementById('lb-m-copy').addEventListener('click',()=>{const v=document.getElementById('lb-m-box').value.trim();if(v)vsCopyText(v,'已复制代码！');});
addEventListener('beforeunload',()=>{if(net.conn)vsSend({t:'bye'});});

// ---------- 对战流程、物理、投射物、AI 与 30Hz 状态同步 ----------
function vsPackBits(src,useJoy){let b=0;for(let i=0;i<VSKEYS.length;i++){const k=VSKEYS[i];let on=!!src[k];
  if(useJoy){if(k==='left'&&joyX<-.28)on=true;if(k==='right'&&joyX>.28)on=true;if(k==='up'&&joyY<-.35)on=true;if(k==='down'&&joyY>.35)on=true;}
  if(on)b|=(1<<i);}return b;}
function vsUnpackIn(hb,pb,click){const h={},p={};for(let i=0;i<VSKEYS.length;i++){const k=VSKEYS[i];h[k]=!!(hb&(1<<i));p[k]=!!(pb&(1<<i));}return{h,p,c:click||null};}
function vsStartMatch(mode,role,keepWins,theme){
  const prevWins=keepWins&&vs?vs.wins.slice():[0,0];
  const prevSeq=keepWins&&vs?vs.seq:0;
  const th=theme||(keepWins&&vs?vs.theme:VS_THEMES[0]);
  state='vs';paused=false;shake=0;whiteT=0;parts=[];texts=[];camX=0;net.room.inWait=false;
  vs={mode:mode||'ai',role:role||'host',phase:'select',pt:0,theme:th,cur:[0,13],picks:[[],[]],ready:[false,false],ti:[0,0],f:[null,null],
    projs:[],puddles:[],items:[],zones:[],ev:[],scores:[0,0],wins:prevWins,kos:[0,0],clock:5940,pid:0,itemT:360,hitstop:0,hbuf:[0,0],swSide:-1,winner:-1,
    rematch:[0,0],disc:null,menu:false,ai:{t:0,dir:0,atkCD:40,skCD:100,ultCD:180,gCD:60,gT:0,paceT:24,burst:0},seq:prevSeq,cProj:{}};
  bg=genBG(vs.theme,320);net.sendT=0;net.remotePr=0;net.remoteClick=null;net.pendP=0;net.pendC=null;vsClickQ=null;
  if(vs.role==='host'&&vs.mode==='online')vsSendSnap(true);
}
function vsBeginBout(keepTeams){
  if(!keepTeams){vs.ti=[0,0];vs.scores=[0,0];vs.kos=[0,0];}
  vs.f=[vsMakeF(vs.picks[0][vs.ti[0]],0),vsMakeF(vs.picks[1][vs.ti[1]],1)];
  vs.projs=[];vs.puddles=[];vs.items=[];vs.zones=[];vs.hitstop=0;vs.hbuf=[0,0];vs.winner=-1;vs.rematch=[0,0];vs.clock=5940;vs.itemT=330;
  vs.ai={t:0,dir:0,atkCD:42,skCD:105,ultCD:190,gCD:65,gT:0,paceT:24,burst:0};
  vs.phase='intro';vs.pt=0;vs.swSide=-1;bg=genBG(vs.theme,320);vsEv('sfx','boss');
}
function vsExitToTitle(){
  if(vs&&vs.mode==='online'&&net.conn)vsSend({t:'bye'});
  netCleanup();lobbyClose();vs=null;state='title';titleMode='vs';parts=[];texts=[];shake=0;whiteT=0;camX=0;
}
function vsFillRandom(s){
  const pool=[];for(let i=0;i<VSC.length;i++)if(!vs.picks[s].includes(i))pool.push(i);
  while(vs.picks[s].length<3&&pool.length){const idx=Math.random()*pool.length|0;vs.picks[s].push(pool.splice(idx,1)[0]);}
  vs.ready[s]=vs.picks[s].length===3;vsEv('sfx','tick');
}
function vsUpdateSelect(ins){
  for(let s=0;s<2;s++){
    const i=ins[s];
    if(i.c){
      if(i.c.k==='pick'&&!vs.ready[s]){const idx=clamp(i.c.i|0,0,VSC.length-1);vs.cur[s]=idx;
        if(!vs.picks[s].includes(idx)&&vs.picks[s].length<3){vs.picks[s].push(idx);vsEv('sfx','hit',0,0);if(vs.picks[s].length===3)vs.ready[s]=true;}}
      else if(i.c.k==='undo'&&vs.picks[s].length>0){vs.picks[s].pop();vs.ready[s]=false;vsEv('sfx','tick');}
      else if(i.c.k==='rand'&&!vs.ready[s]){vsFillRandom(s);}
      else if(i.c.k==='theme'&&s===0){const ni=(VS_THEMES.indexOf(vs.theme)+1)%VS_THEMES.length;vs.theme=VS_THEMES[ni];bg=genBG(vs.theme,320);vsEv('sfx','tick');}
    }
    if(vs.mode==='ai'&&s===1)continue;
    if(!vs.ready[s]){
      if(i.p.left){vs.cur[s]=(vs.cur[s]+VSC.length-1)%VSC.length;vsEv('sfx','tick');}
      if(i.p.right){vs.cur[s]=(vs.cur[s]+1)%VSC.length;vsEv('sfx','tick');}
      if(i.p.up||i.p.down){vs.cur[s]=(vs.cur[s]+7)%VSC.length;vsEv('sfx','tick');}
      if(i.p.punch||i.p.start||i.p.jump){const idx=vs.cur[s];
        if(!vs.picks[s].includes(idx)&&vs.picks[s].length<3){vs.picks[s].push(idx);vsEv('sfx','eat');if(vs.picks[s].length===3)vs.ready[s]=true;}}
    }
    if((i.p.web||i.p.guard||i.p.menu)&&vs.picks[s].length>0){vs.picks[s].pop();vs.ready[s]=false;vsEv('sfx','tick');}
  }
  if(vs.mode==='ai'&&!vs.ready[1]){
    vs.ai.t++;
    if(vs.ai.t%18===0){
      const pool=[];for(let k=0;k<VSC.length;k++)if(!vs.picks[1].includes(k))pool.push(k);
      if(pool.length&&vs.picks[1].length<3){const ch=pool[Math.random()*pool.length|0];vs.cur[1]=ch;vs.picks[1].push(ch);if(vs.picks[1].length===3)vs.ready[1]=true;}}}
  if(vs.ready[0]&&vs.ready[1]){vs.pt++;if(vs.pt>=42)vsBeginBout(false);}else vs.pt=0;
}
function vsUpdateProjs(){
  for(let k=vs.projs.length-1;k>=0;k--){
    const q=vs.projs[k],o=vs.f[1-q.side],a=vs.f[q.side];
    if(q.homing&&o&&!o.dead){
      const dx=o.x-q.x,dy=(o.y-vsVH(o)*.55)-q.y,sp=Math.hypot(q.vx,q.vy)||4,ang=Math.atan2(q.vy,q.vx),ta=Math.atan2(dy,dx);
      let da=ta-ang;while(da>Math.PI)da-=Math.PI*2;while(da<-Math.PI)da+=Math.PI*2;
      const na=ang+clamp(da,-q.homing,q.homing);q.vx=Math.cos(na)*sp;q.vy=Math.sin(na)*sp;
    }
    q.vy+=q.g;q.x+=q.vx;q.y+=q.vy;q.life--;
    if(o&&!o.dead){
      const ob=vsBox(o),pb={x:q.x-q.r,y:q.y-q.r,w:q.r*2,h:q.r*2};
      if(overlap(pb,ob)){
        const res=vsHit(a,o,q.dmg,Object.assign({proj:true,fx:q.x},q.hit));
        if(res===2){q.side=1-q.side;q.vx=-q.vx*1.35;q.vy=-q.vy*.8;q.dmg=Math.round(q.dmg*1.4);q.reflected=true;q.life=120;continue;}
        if(res>0){if(q.boom)vsEv('boom',q.x,q.y);vs.projs.splice(k,1);continue;}
      }
    }
    if(q.y>=GY){
      if(q.pud==='choco'){vs.puddles.push({x:q.x,w:18,life:240,poison:false,side:q.side});vsEv('splat',q.x,GY);}
      else if(q.pud==='poison'){vs.puddles.push({x:q.x,w:20,life:260,poison:true,side:q.side});vsEv('splat',q.x,GY);}
      else if(q.boom){vsEv('boom',q.x,GY);vsEv('shake',5);}
      vs.projs.splice(k,1);continue;
    }
    if(q.life<=0||q.x<-24||q.x>W+24||q.y<-60)vs.projs.splice(k,1);
  }
}
function vsUpdateZones(){
  for(let k=vs.zones.length-1;k>=0;k--){
    const z=vs.zones[k],o=vs.f[1-z.side],a=vs.f[z.side];z.t++;
    if(z.kind==='quake'){
      z.rad+=z.sp;
      if(!z.hit&&o&&!o.dead&&o.y>=GY-(z.maxR>=200?12:20)&&Math.abs(o.x-z.x)<=z.rad+12){
        if(vsHit(a,o,z.dmg,{kb:2.6,up:z.up,stun:26,big:true,word:z.word,fx:z.x})>0)z.hit=true;}
      if(z.rad>=z.maxR)vs.zones.splice(k,1);
    }else if(z.kind==='bolt'){
      if(z.t===z.warn){vsEv('sfx','zap');vsEv('shake',4);vsEv('ring',z.x,GY-4,22,'#fde047');
        if(o&&!o.dead&&Math.abs(o.x-z.x)<18)vsHit(a,o,z.dmg,{kb:1.6,up:2,stun:20,big:true,word:'落雷!',fx:z.x});}
      if(z.t>=z.warn+12)vs.zones.splice(k,1);
    }
  }
  for(let k=vs.puddles.length-1;k>=0;k--){
    const u=vs.puddles[k];u.life--;
    for(const f of vs.f){if(!f||f.dead||f.side===u.side||!f.onGround||f.inv>0||f.rollT>0)continue;
      if(Math.abs(f.x-u.x)<u.w){if(u.poison){if(f.st.poison<=0)vsEv('txt','踩到毒液!',f.x,f.y-vsVH(f)-10,'#4ade80',8);f.st.poison=Math.max(f.st.poison,120);}else f.st.slow=Math.max(f.st.slow,45);}}
    if(u.life<=0)vs.puddles.splice(k,1);
  }
}
function vsUpdateItems(){
  if(vs.phase==='fight'&&vs.items.length<2){
    vs.itemT--;if(vs.itemT<=0){vs.itemT=420+(Math.random()*240|0);
      const tp=Math.random()<.55?'burger':'cola';
      vs.items.push({id:++vs.pid,type:tp,x:64+Math.random()*192,y:34,vy:0});
      vsEv('txt',tp==='burger'?'汉堡空投!':'可乐空投!',160,46,tp==='burger'?'#fde047':'#38bdf8',8);}}
  for(let k=vs.items.length-1;k>=0;k--){
    const it=vs.items[k];if(it.y<GY){it.vy+=.22;it.y=Math.min(GY,it.y+it.vy);}
    let picked=false;
    for(const f of vs.f){if(!f||f.dead)continue;
      if(overlap({x:it.x-8,y:it.y-12,w:16,h:12},vsBox(f))){
        if(it.type==='burger'){f.hp=Math.min(f.maxhp,f.hp+35);f.st.poison=0;vsEv('sfx','eat');vsEv('txt','+35 HP',f.x,f.y-vsVH(f)-10,'#4ade80',9);}
        else{f.energy=Math.min(VS_EMAX,f.energy+35);vsEv('sfx','cola');vsEv('txt','+35 能量',f.x,f.y-vsVH(f)-10,'#38bdf8',9);}
        vs.scores[f.side]+=150;picked=true;break;}}
    if(picked)vs.items.splice(k,1);
  }
}
function vsUpdateHost(locH,locP,locC){
  const i0=vsUnpackIn(locH,locP,locC);
  let i1;
  if(vs.mode==='online'){i1=vsUnpackIn(net.remoteHeld,net.remotePr,net.remoteClick);net.remotePr=0;net.remoteClick=null;}
  else{i1=vs.phase==='fight'?vsBotIn(vs.f[1],vs.f[0]):{h:{},p:{},c:null};}
  if(vs.phase==='select'){vsUpdateSelect([i0,i1]);return;}
  if(vs.phase==='intro'){
    vs.pt++;if(vs.pt===48){vs.phase='fight';vs.pt=0;vsEv('txt','FIGHT!',160,82,'#ffd60a',18);vsEv('sfx','boss');}
    return;}
  if(vs.phase==='switch'){
    vs.pt++;
    if(vs.pt===26){
      const s=vs.swSide;vs.ti[s]++;const nf=vsMakeF(vs.picks[s][vs.ti[s]],s);nf.x=s?266:54;nf.inv=70;vs.f[s]=nf;
      const surv=vs.f[1-s];if(surv&&!surv.dead){const heal=Math.round(surv.maxhp*.15);surv.hp=Math.min(surv.maxhp,surv.hp+heal);surv.energy=Math.min(VS_EMAX,surv.energy+20);
        vsEv('txt','+'+heal+' HP',surv.x,surv.y-vsVH(surv)-10,'#4ade80',8);}
      vsEv('txt',VSC[nf.cid].name+' 登场!',nf.x,GY-60,VSC[nf.cid].col,10);vsEv('sfx','portal');
    }
    if(vs.pt>=58){vs.phase='fight';vs.pt=0;vs.clock=Math.max(vs.clock,1800);}
    return;
  }
  if(vs.phase==='over'){
    vs.pt++;
    for(let s=0;s<2;s++){
      const i=s===0?i0:i1;
      if(i.c&&i.c.k==='rematch'){vs.rematch[s]=i.c.m||1;vsEv('sfx','tick');}
      else if(vs.pt>35&&(i.p.start||i.p.punch)){vs.rematch[s]=1;vsEv('sfx','tick');}
    }
    if(vs.mode==='ai'&&vs.rematch[0]>0)vs.rematch[1]=vs.rematch[0];
    if(vs.rematch[0]>0&&vs.rematch[1]>0){
      const same=vs.rematch[0]===2&&vs.rematch[1]===2;
      if(same)vsBeginBout(false);else vsStartMatch(vs.mode,vs.role,true);
    }
    return;
  }
  // phase === 'fight'
  if(vs.hitstop>0){vs.hitstop--;vs.hbuf=(vs.hbuf||[0,0]);vs.hbuf[0]|=locP;if(vs.mode==='online')vs.hbuf[1]|=vsPackBits(i1.p,false);return;}
  if(vs.hbuf&&(vs.hbuf[0]||vs.hbuf[1])){
    for(let k=0;k<VSKEYS.length;k++){const nm=VSKEYS[k];if(vs.hbuf[0]&(1<<k))i0.p[nm]=true;if(vs.hbuf[1]&(1<<k))i1.p[nm]=true;}
    vs.hbuf=[0,0];
  }
  vs.clock=Math.max(0,vs.clock-1);
  const f0=vs.f[0],f1=vs.f[1];
  vsUpdateFighter(f0,f1,i0);
  vsUpdateFighter(f1,f0,i1);
  // 身体防重叠推开（非微缩、非抓取、非翻滚时）
  if(!f0.dead&&!f1.dead&&!f0.tiny&&!f1.tiny&&f0.grabbedBy<0&&f1.grabbedBy<0&&f0.rollT<=0&&f1.rollT<=0&&Math.abs(f0.y-f1.y)<30){
    const minD=(VSC[f0.cid].w+VSC[f1.cid].w)*.32,d=f1.x-f0.x;
    if(Math.abs(d)<minD){const push=(minD-Math.abs(d))*.5*(d>=0?1:-1);f0.x=clamp(f0.x-push,VS_L,VS_R);f1.x=clamp(f1.x+push,VS_L,VS_R);}
  }
  vsUpdateProjs();vsUpdateZones();vsUpdateItems();
  // 超时结算：血量百分比高者直接击倒对手
  if(vs.clock<=0&&!f0.dead&&!f1.dead){
    const r0=f0.hp/f0.maxhp,r1=f1.hp/f1.maxhp;
    if(r0>=r1)vsKO(f1,f0);else vsKO(f0,f1);
    vsEv('txt','时间到!',160,64,'#fde047',14);
  }
  // 检查击杀与换人 / 结束
  for(let s=0;s<2;s++){
    const f=vs.f[s];
    if(f.dead&&f.deadT===1){vs.kos[1-s]++;vs.scores[1-s]+=1000;}
    if(f.dead&&f.deadT>=68){
      if(vs.ti[s]+1<vs.picks[s].length){vs.phase='switch';vs.pt=0;vs.swSide=s;vs.projs=[];vs.zones=[];return;}
      else{
        const otherDead=vs.f[1-s].dead&&vs.ti[1-s]+1>=vs.picks[1-s].length;
        vs.winner=otherDead?2:(1-s);
        if(vs.winner<2)vs.wins[vs.winner]++;
        vs.phase='over';vs.pt=0;vs.rematch=[0,0];vsEv('sfx','win');return;
      }
    }
  }
}
function vsPackF(f){if(!f)return null;return{cid:f.cid,side:f.side,x:r1(f.x),y:r1(f.y),vx:r2(f.vx),vy:r2(f.vy),fc:f.face,hp:Math.ceil(f.hp),mhp:f.maxhp,en:Math.round(f.energy),kcd:f.kcd,km:f.kcdMax||40,
  og:f.onGround?1:0,ht:f.hurtT,iv:f.inv,gd:f.guard?1:0,gt:f.guardT,bt:f.blockT,rt:f.rollT,dd:f.dead?1:0,dt:f.deadT,fl:f.flying?1:0,gb:f.grabbedBy,
  gr:f.grab?{hits:f.grab.hits,max:f.grab.max,mode:f.grab.mode}:null,pt:f.peiT,st2:f.shootT,sa:r2(f.shootAng),fsh:f.flash,tn:f.tiny?1:0,gn:f.giant,tl:Math.round(f.tentLen),car:f.car?1:0,
  act:f.act?{id:f.act.id,k:f.act.kind,an:f.act.an,mt:f.act.mt,cb:f.act.cb,t:f.act.t,dur:f.act.dur,a0:f.act.a0||0,a1:f.act.a1||0,sp:f.act.sp||0,pd:f.act.pound?1:0}:null,
  st:{po:f.st.poison,rt:f.st.root,wk:f.st.weak,vn:f.st.vuln,sn:f.st.stun,sl:f.st.slow,pp:f.st.poop,ch:f.st.charm}};}
function vsUnpackF(d){if(!d)return null;return{cid:d.cid,side:d.side,x:d.x,y:d.y,rx:d.x,ry:d.y,tx:d.x,ty:d.y,vx:d.vx,vy:d.vy,face:d.fc,hp:d.hp,maxhp:d.mhp,energy:d.en,kcd:d.kcd||0,kcdMax:d.km||40,
  onGround:!!d.og,hurtT:d.ht,inv:d.iv,guard:!!d.gd,guardT:d.gt,blockT:d.bt,rollT:d.rt,dead:!!d.dd,deadT:d.dt,flying:!!d.fl,grabbedBy:d.gb,
  grab:d.gr,peiT:d.pt,shootT:d.st2,shootAng:d.sa,flash:d.fsh,tiny:!!d.tn,giant:d.gn,tentLen:d.tl,car:!!d.car,
  act:d.act?{id:d.act.id,kind:d.act.k,an:d.act.an,mt:d.act.mt,cb:d.act.cb,t:d.act.t,dur:d.act.dur,a0:d.act.a0,a1:d.act.a1,sp:d.act.sp,pound:!!d.act.pd}:null,
  st:{poison:d.st.po,root:d.st.rt,weak:d.st.wk,vuln:d.st.vn,stun:d.st.sn,slow:d.st.sl,poop:d.st.pp,charm:d.st.ch}};}
function vsSendSnap(force){
  if(!vs||vs.mode!=='online'||vs.role!=='host'||!net.conn||!net.conn.open)return;
  if(!force&&(++net.sendT)%VS_SEND_EVERY!==0&&vs.ev.length===0)return;
  vsSend({t:'s',q:++vs.seq,ph:vs.phase,pt:vs.pt,th:vs.theme,cur:vs.cur,pk:vs.picks,rd:vs.ready,ti:vs.ti,sc:vs.scores,wn:vs.wins,ko:vs.kos,ck:vs.clock,
    sw:vs.swSide,w:vs.winner,rm:vs.rematch,hs:vs.hitstop,f:[vsPackF(vs.f[0]),vsPackF(vs.f[1])],
    pr:vs.projs.map(q=>({id:q.id,s:q.side,t:q.type,c:q.c,x:r1(q.x),y:r1(q.y),vx:r2(q.vx),vy:r2(q.vy),r:q.r,rf:q.reflected?1:0})),
    it:vs.items.map(i=>({id:i.id,t:i.type,x:r1(i.x),y:r1(i.y)})),
    pu:vs.puddles.map(u=>({x:r1(u.x),w:u.w,l:u.life,p:u.poison?1:0})),
    zn:vs.zones.map(z=>({k:z.kind,x:r1(z.x),r:r1(z.rad||0),t:z.t,w:z.warn||0})),
    ev:vs.ev});
  vs.ev=[];
}
function vsApplySnap(d){
  if(!vs||vs.role!=='client')return;
  if(d.q<=vs.seq)return;vs.seq=d.q;
  vs.phase=d.ph;vs.pt=d.pt;vs.cur=d.cur;vs.picks=d.pk;vs.ready=d.rd;vs.ti=d.ti;vs.scores=d.sc;vs.wins=d.wn;vs.kos=d.ko;vs.clock=d.ck;
  vs.swSide=d.sw;vs.winner=d.w;vs.rematch=d.rm;vs.hitstop=d.hs;
  if(d.th&&(!bg||bg.theme!==d.th)){vs.theme=d.th;bg=genBG(vs.theme,320);}
  for(let i=0;i<2;i++){
    const nf=vsUnpackF(d.f[i]),prev=vs.f[i];
    if(nf&&prev&&prev.cid===nf.cid&&Math.hypot(nf.x-prev.x,nf.y-prev.y)<72){nf.rx=prev.rx;nf.ry=prev.ry;nf.tx=nf.x;nf.ty=nf.y;nf.x=prev.rx;nf.y=prev.ry;}
    vs.f[i]=nf;
  }
  const nMap={};
  vs.projs=(d.pr||[]).map(p=>{const old=vs.cProj[p.id];
    const q={id:p.id,side:p.s,type:p.t,c:p.c,x:old?old.x:p.x,y:old?old.y:p.y,tx:p.x,ty:p.y,vx:p.vx,vy:p.vy,r:p.r,reflected:!!p.rf};
    nMap[p.id]=q;return q;});
  vs.cProj=nMap;
  vs.items=(d.it||[]).map(i=>({id:i.id,type:i.t,x:i.x,y:i.y}));
  vs.puddles=(d.pu||[]).map(u=>({x:u.x,w:u.w,life:u.l,poison:!!u.p}));
  vs.zones=(d.zn||[]).map(z=>({kind:z.k,x:z.x,rad:z.r,t:z.t,warn:z.w}));
  if(d.ev)for(const e of d.ev)vsDoEv(e);
}
function vsUpdateClient(locH,locP,locC){
  net.pendP|=locP;if(locC)net.pendC=locC;
  if((++net.sendT)%VS_SEND_EVERY===0||net.pendP!==0||net.pendC!==null){
    vsSend({t:'in',h:locH,p:net.pendP,c:net.pendC});net.pendP=0;net.pendC=null;}
  // 客机位置插值平滑（30Hz 快照 → 60fps 丝滑渲染）
  for(let i=0;i<2;i++){const f=vs.f[i];if(!f)continue;
    const dx=f.tx-f.rx,dy=f.ty-f.ry;
    f.rx=Math.abs(dx)<.35?f.tx:f.rx+dx*.48;f.ry=Math.abs(dy)<.35?f.ty:f.ry+dy*.48;
    f.x=f.rx;f.y=f.ry;}
  for(const q of vs.projs){q.x+=(q.tx-q.x)*.55;q.y+=(q.ty-q.y)*.55;}
}
function vsUpdate(){
  if(!vs)return;
  if(tapT>0)tapT--;
  if(vs.disc){
    updateFX();
    if(pressed.start||pressed.punch||pressed.menu||vsClickQ){vsClickQ=null;vsExitToTitle();}
    return;
  }
  if(pressed.pause){vs.menu=!vs.menu;SFX.tick();}
  if(vs.menu){
    if(pressed.menu){vsExitToTitle();return;}
    if(vsClickQ){const c=vsClickQ;vsClickQ=null;if(c.k==='resume')vs.menu=false;else if(c.k==='exit'){vsExitToTitle();return;}}
  }
  const locH=vs.menu?0:vsPackBits(keys,true),locP=vs.menu?0:vsPackBits(pressed,false),locC=vs.menu?null:vsClickQ;
  vsClickQ=null;
  if(vs.mode==='online'&&net.conn&&net.conn.open){
    if(frame%120===0)vsSend({t:'ping',ts:performance.now()});
    if(net.lastRx&&performance.now()-net.lastRx>9500){vsOnDisconnect('timeout');return;}
  }
  if(vs.role==='host'){vsUpdateHost(locH,locP,locC);vsSendSnap(false);}
  else vsUpdateClient(locH,locP,locC);
  updateFX();
}

// ---------- 对战渲染：选人界面、角色绘制、竞技场、HUD、弹窗与点击 ----------
function vsDrawSelect(){
  drawBG(bg,frame*.35%300);r(0,0,W,H,'rgba(6,8,20,.78)');
  // 顶部 P1 / P2 已选 3 人队伍栏
  const mySide=vs.role==='client'?1:0;
  for(let s=0;s<2;s++){
    const col=s===0?'#38bdf8':'#f472b6',x0=s===0?6:212;
    const lbl=s===0?(vs.mode==='online'?(mySide===0?'P1 你(房主)':'P1 房主'):'P1 玩家'):(vs.mode==='online'?(mySide===1?'P2 你(客机)':'P2 客机'):'P2 电脑');
    txt(lbl+(vs.ready[s]?' ✓':''),s===0?6:314,8,5.8,vs.ready[s]?'#4ade80':col,s===0?'left':'right');
    for(let k=0;k<3;k++){
      const sx=x0+k*34,cid=vs.picks[s][k];
      r(sx,13,32,10,cid!=null?'rgba(255,255,255,.14)':'rgba(255,255,255,.04)');
      r(sx,13,32,1,cid!=null?col:'rgba(255,255,255,.2)');
      txt(cid!=null?VSC[cid].short:(k+1)+'',sx+16,18.2,5.1,cid!=null?'#fff':'#64748b');
    }
  }
  txt('3v3 选人',160,9,8.5,'#ffd60a');
  txt(vs.mode==='online'?(net.ping?net.ping+'ms':'已联机'):'人机·'+['简单','普通','困难'][vsAiDiff],160,18.5,5.3,vs.mode==='online'?'#4ade80':'#facc15');
  // 2×7 角色网格
  for(let i=0;i<VSC.length;i++){
    const C=VSC[i],b=vsCellRect(i),c0=vs.cur[0]===i,c1=vs.cur[1]===i;
    const p0=vs.picks[0].indexOf(i),p1=vs.picks[1].indexOf(i);
    r(b.x,b.y,b.w,b.h,C.kind==='hero'?'rgba(22,34,62,.85)':'rgba(40,18,52,.85)');
    r(b.x,b.y,b.w,1,C.kind==='hero'?'rgba(56,189,248,.35)':'rgba(192,132,252,.35)');
    ctx.save();ctx.beginPath();ctx.rect(b.x+1,b.y+1,b.w-2,b.h-9);ctx.clip();
    const psc=C.id==='thanos'?.33:C.id==='hulk'||C.id==='joker'||C.id==='pastor'||C.id==='brute'?.37:C.id==='raccoon'?.6:.46;
    vsDrawPortrait(i,b.x+b.w/2,b.y+21,psc,1);
    ctx.restore();
    r(b.x+1,b.y+b.h-9,b.w-2,8,'rgba(0,0,0,.62)');
    txt(C.short,b.x+b.w/2,b.y+b.h-4.8,5.2,C.col);
    if(c0){ctx.strokeStyle='#38bdf8';ctx.lineWidth=1.5;ctx.strokeRect(b.x+.5,b.y+.5,b.w-1,b.h-1);}
    if(c1){ctx.strokeStyle='#f472b6';ctx.lineWidth=1.5;ctx.strokeRect(b.x+(c0?2:.5),b.y+(c0?2:.5),b.w-(c0?4:1),b.h-(c0?4:1));}
    if(p0>=0){r(b.x+1,b.y+1,9,7,'#0284c7');txt(String(p0+1),b.x+5.5,b.y+4.6,5.2,'#fff');}
    if(p1>=0){r(b.x+b.w-10,b.y+1,9,7,'#db2777');txt(String(p1+1),b.x+b.w-5.5,b.y+4.6,5.2,'#fff');}
  }
  // 底部左右角色详情卡（P1 / P2 当前光标角色）
  for(let s=0;s<2;s++){
    const px=s===0?6:162,pw=152,py=92,ph=65,cid=vs.cur[s],C=VSC[cid],col=s===0?'#38bdf8':'#f472b6';
    r(px,py,pw,ph,'rgba(10,14,28,.86)');r(px,py,pw,1,col);r(px,py+ph-1,pw,1,'rgba(255,255,255,.15)');
    txt((s===0?'P1 ':'P2 ')+C.name,px+4,py+7,6.6,C.col,'left');
    txt((C.kind==='hero'?'主角':'首领')+' · HP '+C.hp,px+pw-4,py+7,5.4,C.kind==='hero'?'#7dd3fc':'#e9d5ff','right');
    ctx.save();ctx.beginPath();ctx.rect(px+2,py+13,34,49);ctx.clip();
    const psc=C.id==='thanos'?.65:C.id==='hulk'||C.id==='joker'||C.id==='pastor'||C.id==='brute'?.72:C.id==='raccoon'?1.1:.88;
    vsDrawPortrait(cid,px+19,py+58,psc,s===0?1:-1);
    ctx.restore();
    C.desc.forEach((ln,k)=>txt(ln,px+37,py+19+k*11,4.7,k===3?'#fde047':'#e2e8f0','left'));
  }
  // 底部快捷按钮条
  const drawBtn=(b,lbl,col,bgc)=>{r(b.x,b.y,b.w,b.h,bgc||'rgba(30,41,59,.85)');r(b.x,b.y,b.w,1,col);r(b.x,b.y+b.h-1,b.w,1,col);txt(lbl,b.x+b.w/2,b.y+b.h/2+.5,5.6,col);};
  drawBtn(VS_SEL_BTNS.rand,'随机补满','#4ade80','rgba(20,83,45,.7)');
  drawBtn(VS_SEL_BTNS.undo,'撤销','#fb923c','rgba(124,45,18,.65)');
  drawBtn(VS_SEL_BTNS.theme,(vs.role==='host'?'场景: ':'')+VS_TNAME[vs.theme],'#fde047','rgba(113,63,18,.6)');
  drawBtn(VS_SEL_BTNS.exit,'返回菜单','#f87171','rgba(127,29,29,.65)');
  txt(vs.ready[0]&&vs.ready[1]?'全员就绪！开战！':'点选/J选3人 · K撤销',225,167.5,5.3,vs.ready[0]&&vs.ready[1]?'#4ade80':'#cbd5e1');
  if(vs.ready[0]&&vs.ready[1]){r(70,66,180,26,'rgba(0,0,0,.86)');r(70,66,180,1,'#ffd60a');r(70,91,180,1,'#ffd60a');txt('全员就绪 · 即将开战!',160,79,10,'#ffd60a');}
}
function vsDrawArena(){
  const sx=shake?(Math.random()-.5)*shake*2:0,sy=shake?(Math.random()-.5)*shake*2:0;
  ctx.setTransform(SC,0,0,SC,Math.round(sx*SC),Math.round(sy*SC));
  camX=0;drawBG(bg,0);
  // 地面水潭（巧克力减速 / 石巴麻毒液）
  for(const u of vs.puddles){ctx.globalAlpha=Math.min(.88,u.life/40);
    if(u.poison){ell(u.x,GY+1,u.w,2,'#15803d');ell(u.x,GY,u.w-3,1,'#4ade80');}
    else{ell(u.x,GY+1,u.w,2,'#4a1d0b');ell(u.x-1,GY,u.w-3,1,'#7c3f16');}ctx.globalAlpha=1;}
  // 地震波 & 伏特落雷区
  for(const z of vs.zones){
    if(z.kind==='quake'){
      const ry=Math.min(8.5,Math.max(3,z.rad*.12)),cy=GY-1;
      if(z.t<16){ctx.fillStyle=`rgba(250,204,21,${((16-z.t)/16*.42).toFixed(2)})`;ctx.beginPath();ctx.ellipse(z.x,cy,z.rad*.7,ry*.85,0,0,Math.PI*2);ctx.fill();}
      ctx.strokeStyle='#f97316';ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(z.x,cy,z.rad,ry,0,0,Math.PI*2);ctx.stroke();
      ctx.strokeStyle='#fef08a';ctx.lineWidth=1.4;ctx.beginPath();ctx.ellipse(z.x,cy,Math.max(2,z.rad-2),Math.max(1.5,ry-1.2),0,0,Math.PI*2);ctx.stroke();
    }
    else if(z.kind==='bolt'){
      if(z.t<z.warn){r(z.x-8,GY-3,16,3,frame%6<3?'#fde047':'#ef4444');txt('⚡',z.x,GY-12,8,'#fde047');}
      else{r(z.x-5,0,10,GY,'rgba(250,204,21,.45)');r(z.x-2,0,4,GY,'#fff');}
    }
  }
  for(const it of vs.items)drawItem(it);
  if(vs.f[0]&&vs.f[0].dead)vsDrawFighter(vs.f[0]);if(vs.f[1]&&vs.f[1].dead)vsDrawFighter(vs.f[1]);
  if(vs.f[0]&&!vs.f[0].dead)vsDrawFighter(vs.f[0]);if(vs.f[1]&&!vs.f[1].dead)vsDrawFighter(vs.f[1]);
  // 顶层挥拳弧光与砸地速度线（绘制在双方受击白闪之上，绝不被遮挡）
  for(const f of vs.f){if(!f||f.dead||!f.act)continue;
    if(f.act.kind==='mel'&&f.act.t>=f.act.a0&&f.act.t<=f.act.a1+2){
      const sx=Math.round(f.x),sy=Math.round(f.y),up=f.act.mt==='upper',fin=f.act.cb>=2&&(VSC[f.cid].kind==='boss'||f.act.cb>=3);
      const rad=(up?18:20)+(VSC[f.cid].heavy?6:0),cx=sx+f.face*(up?6:12),cy=sy-(up?30:24);
      const aA=f.face>0?(up?-2.25:-1.05):(Math.PI+(up?.25:-1.05)),aB=f.face>0?(up?-.15:1.05):(Math.PI+(up?2.25:1.05));
      ctx.save();ctx.strokeStyle=fin?'#f97316':'#38bdf8';ctx.lineWidth=4;ctx.beginPath();ctx.arc(cx,cy,rad,aA,aB);ctx.stroke();
      ctx.strokeStyle=fin?'#fef08a':'#fff';ctx.lineWidth=1.8;ctx.beginPath();ctx.arc(cx,cy,rad,aA,aB);ctx.stroke();ctx.restore();
    }else if(f.act.pound&&!f.onGround){
      const sx=Math.round(f.x),sy=Math.round(f.y);
      for(let k=-1;k<=1;k++){r(sx+k*12,sy-48-Math.abs(k)*6,1.5,14,'rgba(254,240,138,.75)');}
    }
  }
  // 钢蛋侠飞行锁敌准星
  for(let s=0;s<2;s++){const f=vs.f[s],o=vs.f[1-s];
    if(f&&!f.dead&&VSC[f.cid].id==='gangdan'&&f.flying&&o&&!o.dead){
      const lx=Math.round(o.x),ly=Math.round(o.y-vsVH(o)*.55),rad=13+Math.round(Math.sin(frame/4)*2);
      ctx.strokeStyle='#38bdf8';ctx.lineWidth=1.2;ctx.beginPath();ctx.arc(lx,ly,rad,0,Math.PI*2);ctx.stroke();
      txt('LOCK',lx,Math.min(ly-rad-5,Math.round(o.y-vsVH(o)-12)),5,'#38bdf8');
    }}
  for(const q of vs.projs)drawProj(q);
  for(const q of parts){if(q.ring){ctx.strokeStyle=q.c;ctx.globalAlpha=q.life/18;ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(q.x,q.y,q.rad,q.rad*.22,0,0,Math.PI*2);ctx.stroke();ctx.globalAlpha=1;}else r(q.x,q.y,q.s,q.s,q.c);}
  for(const t of texts){ctx.globalAlpha=Math.min(1,t.life/12);txt(t.s,t.x,t.y,t.size,t.c);ctx.globalAlpha=1;}
  ctx.setTransform(SC,0,0,SC,0,0);
}
function vsDrawHUD(){
  if(!vs.f[0]||!vs.f[1])return;
  const mySide=vs.role==='client'?1:0;
  for(let s=0;s<2;s++){
    const f=vs.f[s],C=VSC[f.cid],left=s===0,col=left?'#38bdf8':'#f472b6';
    const bx=left?6:188,bw=126;
    r(bx-2,3,bw+4,26,'rgba(0,0,0,.58)');
    const who=left?(vs.mode==='online'?(mySide===0?'P1(你)':'P1'):'P1'):(vs.mode==='online'?(mySide===1?'P2(你)':'P2'):'电脑');
    txt(who+'·'+C.short,left?bx:bx+bw,8.5,6,col,left?'left':'right');
    txt(Math.ceil(f.hp)+'/'+f.maxhp,left?bx+bw:bx,8.5,5.5,'#e2e8f0',left?'right':'left');
    // HP 条（P1 左起，P2 右起）
    const hr=clamp(f.hp/f.maxhp,0,1),hw=Math.round(bw*hr);
    r(bx,13,bw,5,'#3a0a0a');
    const hcol=f.st.poison>0?'#22c55e':hr>.25?(left?'#38bdf8':'#f43f5e'):(frame%10<5?'#fde047':'#ef4444');
    r(left?bx:(bx+bw-hw),13,hw,5,hcol);r(left?bx:(bx+bw-hw),13,hw,1,'rgba(255,255,255,.45)');
    // 能量条（100 满格可放 L 大招）
    const ew=88,er=clamp(f.energy/VS_EMAX,0,1),fw=Math.round(ew*er),ex=left?bx:(bx+bw-ew);
    r(ex,20,ew,3.5,'#262010');
    r(left?ex:(ex+ew-fw),20,fw,3.5,f.energy>=VS_SUPER?(frame%8<4?'#fff':'#ffd60a'):'#f59e0b');
    // 剩余 3 人队员指示圆点
    for(let k=0;k<3;k++){
      const dx=left?(bx+ew+6+k*9):(bx+bw-ew-10-k*9);
      const alive=k>=vs.ti[s]&&!(k===vs.ti[s]&&f.dead),cur=k===vs.ti[s];
      r(dx,20,6,4,alive?(cur?col:'#94a3b8'):'#27272a');
      if(alive&&cur)r(dx,20,6,1,'#fff');
    }
    const scx=left?bx:bx+bw;
    const kTag=f.kcd>0?'K:'+(f.kcd/60).toFixed(1)+'s · ':'';
    txt((f.energy>=VS_SUPER?'L大招! · ':kTag)+'分 '+vs.scores[s],scx,33,5.4,f.energy>=VS_SUPER&&frame%16<8?'#ffd60a':'#e2e8f0',left?'left':'right');
  }
  // 中央计时器、胜场比与联机延迟（深色外框完整包住延迟，不与背景招牌冲突）
  const ch=vs.mode==='online'?32:25;
  r(138,3,44,ch,'rgba(6,10,22,.94)');r(138,3,44,1,'rgba(255,214,10,.6)');r(138,3+ch-1,44,1,'rgba(255,255,255,.18)');
  const sec=Math.ceil(vs.clock/60);
  txt(String(sec).padStart(2,'0'),160,12,11,sec<=15&&frame%16<8?'#ef4444':'#ffd60a');
  txt(vs.wins[0]+' - '+vs.wins[1],160,22.5,5.5,'#e2e8f0');
  if(vs.mode==='online')txt(net.ping?net.ping+'ms':'P2P',160,30.5,4.9,'#4ade80');
  // 底部极简提示条（根据当前操作的角色动态提示）
  const myF=vs.f[mySide],myId=myF?VSC[myF.cid].id:'amj';
  r(0,H-10,W,10,'rgba(0,0,0,.55)');
  const tip=myId==='antman'?'J连拳 · 空S砸地 · 按住↓微缩躲高弹 · K穿身变大 · L巨人化6s'
    :myId==='gangdan'?'J连拳/炮 · 空S砸地 · 空中再跳飞行 · 飞行K锁敌 · L方舟主炮'
    :'J普攻 · 空S砸地 · K特技 · U盾(弹反) · 双击翻滚 · L大招 · Esc菜单';
  txt(tip,160,H-5,4.9,'#cbd5e1');
}
function vsRender(){
  if(!vs)return;
  if(vs.phase==='select'){vsDrawSelect();}
  else{
    vsDrawArena();vsDrawHUD();
    if(vs.phase==='intro'){
      r(0,58,W,46,'rgba(0,0,0,.74)');r(0,58,W,1,'#ffd60a');r(0,103,W,1,'#ffd60a');
      txt('3v3 角色对战 · ROUND '+(vs.ti[0]+vs.ti[1]+1),160,70,8.5,'#ffd60a');
      txt(VSC[vs.f[0].cid].name+'   VS   '+VSC[vs.f[1].cid].name,160,84,10,'#fff');
      txt(vs.pt>30?'READY...':'准备迎战！',160,96,6.5,'#4ade80');
    }else if(vs.phase==='switch'){
      const s=vs.swSide,nxt=vs.picks[s][Math.min(vs.ti[s]+(vs.pt<26?1:0),2)];
      r(28,62,W-56,40,'rgba(0,0,0,.8)');r(28,62,W-56,1,s===0?'#38bdf8':'#f472b6');r(28,101,W-56,1,s===0?'#38bdf8':'#f472b6');
      txt((s===0?'P1':'P2')+' 换人登场！',160,74,9,s===0?'#38bdf8':'#f472b6');
      txt(VSC[nxt].name+' — “'+VSC[nxt].quote+'”',160,90,7,'#fff');
    }else if(vs.phase==='over'){
      r(0,0,W,H,'rgba(0,0,0,.46)');
      r(18,39,W-36,124,'rgba(8,10,24,.92)');r(18,39,W-36,1,'#ffd60a');r(18,162,W-36,1,'#ffd60a');
      const mySide=vs.role==='client'?1:0;
      const wTxt=vs.winner===2?'双方平局！':(vs.winner===0?'P1 获胜！':'P2 获胜！')+(vs.mode==='online'?(vs.winner===mySide?' (你赢了!)':' (惜败)'):(vs.winner===0?' (你赢了!)':' (电脑胜)'));
      txt(wTxt,160,54,14,vs.winner===2?'#fde047':vs.winner===mySide?'#4ade80':'#f87171');
      txt('总胜场 '+vs.wins[0]+' : '+vs.wins[1]+'   |   得分 '+vs.scores[0]+' : '+vs.scores[1],160,74,7,'#e2e8f0');
      txt('P1 击倒 '+vs.kos[0]+' 人   ·   P2 击倒 '+vs.kos[1]+' 人',160,88,6.8,'#cbd5e1');
      // 展示双方3人阵容回顾
      for(let s=0;s<2;s++){
        const names=vs.picks[s].map(id=>VSC[id].short).join(' / ');
        txt((s===0?'P1 阵容: ':'P2 阵容: ')+names,160,103+s*11,5.6,s===0?'#7dd3fc':'#f9a8d4');
      }
      const myR=vs.rematch[mySide],opR=vs.rematch[1-mySide];
      const stMsg=vs.mode==='online'?(myR&&!opR?'已准备重开，等待对手确认…':!myR&&opR?'对手请求再来一局！点下方按钮确认':'选择重开方式或返回主菜单'):'点击下方按钮或按 Enter 再来一局';
      txt(stMsg,160,126,5.8,'#fde047');
      for(const b of VS_OVER_BTNS){
        const chosen=b.k==='rematch'&&myR===b.m;
        r(b.x,b.y,b.w,b.h,chosen?'rgba(74,222,128,.38)':'rgba(30,41,59,.92)');
        r(b.x,b.y,b.w,1,b.col);r(b.x,b.y+b.h-1,b.w,1,b.col);
        txt(chosen?'✓ '+b.lbl:b.lbl,b.x+b.w/2,b.y+b.h/2+.5,5.8,chosen?'#fff':b.col);
      }
    }
  }
  if(vs.menu&&!vs.disc){
    r(0,0,W,H,'rgba(0,0,0,.62)');
    r(82,58,156,88,'rgba(12,16,32,.95)');r(82,58,156,1,'#ffd60a');r(82,145,156,1,'#ffd60a');
    txt('对战菜单',160,74,11,'#ffd60a');
    for(const b of VS_MENU_BTNS){r(b.x,b.y,b.w,b.h,'rgba(30,41,59,.9)');r(b.x,b.y,b.w,1,b.col);r(b.x,b.y+b.h-1,b.w,1,b.col);txt(b.lbl,b.x+b.w/2,b.y+b.h/2+.5,6.4,b.col);}
  }
  if(vs.disc){
    r(0,0,W,H,'rgba(0,0,0,.74)');
    r(54,52,212,78,'rgba(24,10,16,.95)');r(54,52,212,2,'#ef4444');r(54,128,212,2,'#ef4444');
    txt('⚠ 联机已断开',160,70,12,'#f87171');
    txt(vs.disc,160,90,7.5,'#fff');
    r(VS_DISC_BTN.x,VS_DISC_BTN.y,VS_DISC_BTN.w,VS_DISC_BTN.h,'rgba(127,29,29,.85)');r(VS_DISC_BTN.x,VS_DISC_BTN.y,VS_DISC_BTN.w,1,'#fde047');r(VS_DISC_BTN.x,VS_DISC_BTN.y+VS_DISC_BTN.h-1,VS_DISC_BTN.w,1,'#fde047');
    txt('点击 / Enter 返回主菜单',VS_DISC_BTN.x+VS_DISC_BTN.w/2,VS_DISC_BTN.y+VS_DISC_BTN.h/2+.5,6.8,'#fde047');
  }
}
function vsPointerDown(mx,my){
  if(!vs)return;
  if(vs.disc){if(inRect(mx,my,VS_DISC_BTN))vsClickQ={k:'exit'};return;}
  if(vs.menu){for(const b of VS_MENU_BTNS)if(inRect(mx,my,b)){vsClickQ={k:b.k};return;}return;}
  if(vs.phase==='select'){
    if(inRect(mx,my,VS_SEL_BTNS.exit)){vsExitToTitle();return;}
    if(inRect(mx,my,VS_SEL_BTNS.rand)){vsClickQ={k:'rand'};return;}
    if(inRect(mx,my,VS_SEL_BTNS.undo)){vsClickQ={k:'undo'};return;}
    if(inRect(mx,my,VS_SEL_BTNS.theme)&&vs.role==='host'){vsClickQ={k:'theme'};return;}
    for(let i=0;i<VSC.length;i++)if(inRect(mx,my,vsCellRect(i))){vsClickQ={k:'pick',i};return;}
  }else if(vs.phase==='over'){
    for(const b of VS_OVER_BTNS)if(inRect(mx,my,b)){if(b.k==='exit')vsExitToTitle();else vsClickQ={k:'rematch',m:b.m};return;}
  }
}
function vsPointerMove(mx,my){
  if(!vs){cvs.style.cursor='default';return;}
  let hit=false;
  if(vs.disc)hit=inRect(mx,my,VS_DISC_BTN);
  else if(vs.menu)hit=VS_MENU_BTNS.some(b=>inRect(mx,my,b));
  else if(vs.phase==='select'){hit=Object.values(VS_SEL_BTNS).some(b=>inRect(mx,my,b))||VSC.some((_,i)=>inRect(mx,my,vsCellRect(i)));}
  else if(vs.phase==='over')hit=VS_OVER_BTNS.some(b=>inRect(mx,my,b));
  cvs.style.cursor=hit?'pointer':'default';
}

