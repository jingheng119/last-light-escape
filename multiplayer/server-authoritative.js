// Dedicated authoritative rooms + public five-player lobby.
import http from 'node:http';
import { createHash, randomBytes, randomUUID } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { WebSocketServer, WebSocket } from 'ws';
import { createRoomEngine } from './headless-engine.js';
import { createInputGate } from './input-rate.js';
import { makeMatchStore, buildMatchResult, buildFloorProgress } from './match-store.js';
import { makeProfileStore,validProfileKey,profileHash } from './profile-store.js';
import { PerformanceObserver, monitorEventLoopDelay } from 'node:perf_hooks';

const PORT=Number(process.env.PORT||3001);
const HOST=process.env.HOST||'0.0.0.0';
const MAX_ROOMS=16, MAX_PLAYERS=5, MAX_SPECTATORS=24;
const RECONNECT_GRACE_MS=90000;
const CHAT_HISTORY_LIMIT=50,CHAT_MAX_LENGTH=240,CHAT_MIN_INTERVAL_MS=850;
const CHAT_BURST_WINDOW_MS=10000,CHAT_BURST_LIMIT=6;
const QUICK_MESSAGES=new Set(['Help!','Follow!','Relay on!','Hollow!','Healing!','Elevator!']);
const rooms=new Map(),lobbyClients=new Set();
const matchStore=makeMatchStore();
const profileStore=makeProfileStore();
const eventLoopDelay=monitorEventLoopDelay({resolution:20});
eventLoopDelay.enable();
let gcCount=0,gcDurationMs=0,gcMaxMs=0;
const gcObserver=new PerformanceObserver(list=>{
  for(const entry of list.getEntries()){
    gcCount++;
    gcDurationMs+=entry.duration;
    gcMaxMs=Math.max(gcMaxMs,entry.duration);
  }
});
gcObserver.observe({entryTypes:['gc']});
const runtimeProfileTimer=setInterval(()=>{
  const ms=value=>Number.isFinite(value)?Number(value.toFixed(2)):null;
  console.log('[runtime-profile] '+JSON.stringify({
    windowSeconds:10,
    eventLoop:{meanMs:ms(eventLoopDelay.mean/1e6),p99Ms:ms(eventLoopDelay.percentile(99)/1e6),
      maxMs:ms(eventLoopDelay.max/1e6)},
    gc:{count:gcCount,totalMs:ms(gcDurationMs),maxMs:ms(gcMaxMs)}
  }));
  eventLoopDelay.reset();
  gcCount=0;gcDurationMs=0;gcMaxMs=0;
},10000);
runtimeProfileTimer.unref?.();
const MIME={
  '/':'text/html; charset=utf-8','/play':'text/html; charset=utf-8','/play/':'text/html; charset=utf-8','/game.js':'text/javascript; charset=utf-8',
  '/style.css':'text/css; charset=utf-8','/favicon.svg':'image/svg+xml',
  '/how-to-play':'text/html; charset=utf-8','/how-to-play.html':'text/html; charset=utf-8',
  '/images/stages/stage-overview.webp':'image/webp','/images/stages/stage-artwork.webp':'image/webp',
  '/images/stages/stage-1.webp':'image/webp','/images/stages/stage-2.webp':'image/webp','/images/stages/stage-3.webp':'image/webp',
  '/images/stages/stage-4.webp':'image/webp',
  '/images/news/White%20room%20announcement.png':'image/png',
  '/videos/Skill/Skill%20-%20Scout.mp4':'video/mp4',
  '/videos/Skill/Skill%20-%20Anchor.mp4':'video/mp4',
  '/videos/Skill/Skill%20-%20Illusioner.mp4':'video/mp4',
  '/videos/Skill/Skill%20-%20Invisibler.mp4':'video/mp4',
  '/videos/Skill/Skill%20-%20Medic.mp4':'video/mp4',
  '/videos/Skill/Skill%20-%20Rewinder.mp4':'video/mp4',
  '/videos/Skill/Skill%20-%20Symbiote.mp4':'video/mp4',
  '/videos/Skill/Skill%20-%20Teleporter.mp4':'video/mp4',
  '/videos/Enemies/Normal%20Hollow.mp4':'video/mp4',
  '/videos/Enemies/Dasher.mp4':'video/mp4',
  '/videos/Enemies/Hunter.mp4':'video/mp4',
  '/videos/Enemies/Ghost.mp4':'video/mp4',
  '/videos/Enemies/Invisible%20Hollow.mp4':'video/mp4',
  '/videos/Enemies/Lumen.mp4':'video/mp4',
  '/videos/Enemies/Watcher.mp4':'video/mp4',
  '/videos/Objectives/Collecting%20cores.mp4':'video/mp4',
  '/videos/Objectives/Rescue%20help.mp4':'video/mp4',
  '/videos/Objectives/Relay%20activate.mp4':'video/mp4',
  '/videos/Objectives/Exit%20at%20elevator.mp4':'video/mp4'
};
const FILE={
  '/':'index.html','/play':'index.html','/play/':'index.html','/game.js':'game.js','/style.css':'style.css','/favicon.svg':'favicon.svg',
  '/how-to-play':'how-to-play.html','/how-to-play.html':'how-to-play.html',
  '/images/stages/stage-overview.webp':'images/stages/stage-overview.webp','/images/stages/stage-artwork.webp':'images/stages/stage-artwork.webp',
  '/images/stages/stage-1.webp':'images/stages/stage-1.webp','/images/stages/stage-2.webp':'images/stages/stage-2.webp','/images/stages/stage-3.webp':'images/stages/stage-3.webp',
  '/images/stages/stage-4.webp':'images/stages/stage-4.webp',
  '/images/news/White%20room%20announcement.png':'images/news/White room announcement.png',
  '/videos/Skill/Skill%20-%20Scout.mp4':'videos/Skill/Skill - Scout.mp4',
  '/videos/Skill/Skill%20-%20Anchor.mp4':'videos/Skill/Skill - Anchor.mp4',
  '/videos/Skill/Skill%20-%20Illusioner.mp4':'videos/Skill/Skill - Illusioner.mp4',
  '/videos/Skill/Skill%20-%20Invisibler.mp4':'videos/Skill/Skill - Invisibler.mp4',
  '/videos/Skill/Skill%20-%20Medic.mp4':'videos/Skill/Skill - Medic.mp4',
  '/videos/Skill/Skill%20-%20Rewinder.mp4':'videos/Skill/Skill - Rewinder.mp4',
  '/videos/Skill/Skill%20-%20Symbiote.mp4':'videos/Skill/Skill - Symbiote.mp4',
  '/videos/Skill/Skill%20-%20Teleporter.mp4':'videos/Skill/Skill - Teleporter.mp4',
  '/videos/Enemies/Normal%20Hollow.mp4':'videos/Enemies/Normal Hollow.mp4',
  '/videos/Enemies/Dasher.mp4':'videos/Enemies/Dasher.mp4',
  '/videos/Enemies/Hunter.mp4':'videos/Enemies/Hunter.mp4',
  '/videos/Enemies/Ghost.mp4':'videos/Enemies/Ghost.mp4',
  '/videos/Enemies/Invisible%20Hollow.mp4':'videos/Enemies/Invisible Hollow.mp4',
  '/videos/Enemies/Lumen.mp4':'videos/Enemies/Lumen.mp4',
  '/videos/Enemies/Watcher.mp4':'videos/Enemies/Watcher.mp4',
  '/videos/Objectives/Collecting%20cores.mp4':'videos/Objectives/Collecting cores.mp4',
  '/videos/Objectives/Rescue%20help.mp4':'videos/Objectives/Rescue help.mp4',
  '/videos/Objectives/Relay%20activate.mp4':'videos/Objectives/Relay activate.mp4',
  '/videos/Objectives/Exit%20at%20elevator.mp4':'videos/Objectives/Exit at elevator.mp4'
};
// Lightweight bandwidth diagnostics. These counters measure application payload
// bytes accepted by ws.send(), not TLS/TCP framing or Render's billable transfer.
const websocketTraffic=new Map();
const staticAssetTraffic=new Map();
function recordTraffic(map,key,bytes){
  const entry=map.get(key)||{messages:0,bytes:0};
  entry.messages++;
  entry.bytes+=bytes;
  map.set(key,entry);
}
function logBandwidthWindow(){
  const websocket=[...websocketTraffic.entries()]
    .map(([type,value])=>({type,messages:value.messages,bytes:value.bytes}))
    .sort((a,b)=>b.bytes-a.bytes);
  const assets=[...staticAssetTraffic.entries()]
    .map(([path,value])=>({path,requests:value.messages,bytes:value.bytes}))
    .sort((a,b)=>b.bytes-a.bytes);
  const websocketBytes=websocket.reduce((sum,item)=>sum+item.bytes,0);
  const assetBytes=assets.reduce((sum,item)=>sum+item.bytes,0);
  if(websocketBytes||assetBytes){
    console.log('[bandwidth] last 60s '+JSON.stringify({
      windowSeconds:60,
      websocket:{totalMessages:websocket.reduce((sum,item)=>sum+item.messages,0),
        totalBytes:websocketBytes,byType:websocket},
      staticAssets:{requests:assets.reduce((sum,item)=>sum+item.requests,0),
        totalBytes:assetBytes,byPath:assets}
    }));
  }
  websocketTraffic.clear();
  staticAssetTraffic.clear();
}
const bandwidthLogTimer=setInterval(logBandwidthWindow,60000);
bandwidthLogTimer.unref?.();

const send=(ws,m)=>{
  if(ws?.readyState===WebSocket.OPEN&&ws.bufferedAmount<192000){
    const packet=JSON.stringify(m);
    ws.send(packet);
    recordTraffic(websocketTraffic,typeof m?.type==='string'?m.type:'unknown',
      Buffer.byteLength(packet,'utf8'));
  }
};
const safeKeys=input=>Object.fromEntries(['up','down','left','right'].map(k=>[k,input?.[k]===true]));
const safeStick=input=>({
  x:Number.isFinite(input?.x)?Math.max(-1,Math.min(1,input.x)):0,
  y:Number.isFinite(input?.y)?Math.max(-1,Math.min(1,input.y)):0
});
const safeDirection=input=>Number.isFinite(input?.x)&&Number.isFinite(input?.y)
  ?{x:Math.max(-1,Math.min(1,input.x)),y:Math.max(-1,Math.min(1,input.y))}:null;
const safeRoomName=input=>typeof input==='string'
  ?input.replace(/[<>\u0000-\u001f]/g,'').trim().slice(0,32)||'Hollow Ward': 'Hollow Ward';
const safeNickname=(input,id)=>{
  const clean=typeof input==='string'
    ?input.replace(/[<>\u0000-\u001f\u007f]/g,'').trim().slice(0,20):'';
  return clean||'Survivor '+id;
};
const cleanChatText=input=>typeof input==='string'
  ?input.replace(/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/g,' ').replace(/\s+/g,' ').trim()
  : '';
function sendChatHistory(room,ws){
  send(ws,{type:'chat-history',messages:room.chatHistory});
}
function receiveChat(room,ws,input){
  if(room.clients.get(ws.playerId)!==ws)return;
  const text=cleanChatText(input.text);
  if(!text||text.length>CHAT_MAX_LENGTH){
    send(ws,{type:'chat-error',message:'Message must be 1–240 characters.'});return;
  }
  if(input.quick===true&&!QUICK_MESSAGES.has(text)){
    send(ws,{type:'chat-error',message:'Invalid quick message.'});return;
  }
  const now=Date.now();
  const recent=Array.isArray(ws.chatTimes)?ws.chatTimes.filter(t=>now-t<CHAT_BURST_WINDOW_MS):[];
  if(now-(ws.lastChatAt||0)<CHAT_MIN_INTERVAL_MS||recent.length>=CHAT_BURST_LIMIT){
    send(ws,{type:'chat-error',message:'Slow down — wait before sending another message.'});return;
  }
  ws.chatTimes=[...recent,now];ws.lastChatAt=now;
  const message={id:++room.chatSerial,playerId:ws.playerId,
    name:room.members.get(ws.playerId)?.name||safeNickname(ws.nickname,ws.playerId),
    text,at:now,quick:input.quick===true};
  room.chatHistory.push(message);
  if(room.chatHistory.length>CHAT_HISTORY_LIMIT)room.chatHistory.shift();
  for(const client of room.clients.values())send(client,{type:'chat-message',message});
}
function postSystemChat(room,text){
  const message={id:++room.chatSerial,playerId:0,name:'SYSTEM',text,at:Date.now(),quick:false};
  room.chatHistory.push(message);
  if(room.chatHistory.length>CHAT_HISTORY_LIMIT)room.chatHistory.shift();
  for(const ws of [...room.clients.values(),...room.spectators])
    send(ws,{type:'chat-message',message});
}
function syncCountdownChat(room){
  const status=room.engine.status();
  if(status==='countdown'){
    const number=Math.max(1,Math.min(5,Math.ceil(room.engine.countdownRemaining()||0)));
    if(room.chatCountdown!==number){
      const first=room.chatCountdown===null?5:room.chatCountdown-1;
      for(let n=first;n>=number;n--)postSystemChat(room,'GAME STARTS IN '+n+'…');
      room.chatCountdown=number;
    }
  }else if(room.chatCountdown!==null){
    if(status==='playing')postSystemChat(room,'GAME START!');
    room.chatCountdown=null;
  }
}
function makeCode(){
  let value;
  do{value=randomBytes(3).toString('hex').toUpperCase();}while(rooms.has(value));
  return value;
}
function listRooms(){
  return [...rooms.values()].map(room=>({
    code:room.code,name:room.name,players:room.clients.size,
    spectators:room.spectators.size,
    capacity:MAX_PLAYERS,status:room.started?'in-progress':'waiting',
    joinable:room.started?room.spectators.size<MAX_SPECTATORS:room.members.size<MAX_PLAYERS,
    spectatorOnly:room.started
  })).sort((a,b)=>Number(b.status==='waiting')-Number(a.status==='waiting'));
}
function broadcastLobby(){
  const msg={type:'rooms',rooms:listRooms()};
  for(const client of lobbyClients)send(client,msg);
}
function recordProfile(room,name,elapsed){
  const metric=room.performanceProfile[name]||(room.performanceProfile[name]={count:0,totalMs:0,maxMs:0});
  metric.count++;
  metric.totalMs+=elapsed;
  metric.maxMs=Math.max(metric.maxMs,elapsed);
}
let snapshotSizeSampleCounter=0;
function publish(room,full=false,{scheduled=false}={}){
  const publishStarted=performance.now();
  const diagnosticNow=performance.now();
  const diagnostics=room.snapshotDiagnostics;
  if(scheduled){
    if(diagnostics.lastPublishAt){
      const interval=diagnosticNow-diagnostics.lastPublishAt;
      diagnostics.intervalCount++;
      diagnostics.intervalTotalMs+=interval;
      diagnostics.intervalMinMs=Math.min(diagnostics.intervalMinMs,interval);
      diagnostics.intervalMaxMs=Math.max(diagnostics.intervalMaxMs,interval);
      diagnostics.intervalJitterTotalMs+=Math.abs(interval-(1000/15));
    }
    diagnostics.lastPublishAt=diagnosticNow;
  }
  const snapshotStarted=performance.now();
  const snapshot=room.engine.snapshot(full);
  recordProfile(room,'snapshot',performance.now()-snapshotStarted);
  // Clients render shadows and may select one for Rewinder, but never run
  // their navigation AI. Keep pathfinding/target state server-side instead
  // of broadcasting it to every player and spectator 15 times per second.
  // The client consumes the five-slot players array. These two legacy
  // aliases duplicate slot 1 and slot 2 on every 15 Hz snapshot.
  // Keep them in the engine's internal snapshot, but omit them on the wire.
  const wireSnapshot={...snapshot};
  delete wireSnapshot.player;
  delete wireSnapshot.guestPlayer;
  // Compact Hollow tuples avoid repeating JSON property names 15 times/sec.
  // Keep this wire order in sync with the decoder in multiplayer/game.js:
  // x, y, variant, mode, stunned, wobble, invisibilityCycle, streetPhase,
  // streetlightLightOn, lightRadius, lightSegments, prismBurstRemaining,
  // prismFlashTimer. Undefined lightSegments becomes null in JSON and is
  // retained client-side from the previous snapshot (the rays update at 5 Hz).
  // Server simulation continues to use the complete object-form engine state.
  wireSnapshot.hollows=Array.isArray(snapshot.hollows)
    ?snapshot.hollows.map(h=>[
      h.x,h.y,h.variant,h.mode,h.stunned,h.wobble,h.invisibilityCycle,
      h.streetPhase,h.streetlightLightOn,h.lightRadius,h.lightSegments??null,
      h.prismBurstRemaining,h.prismFlashTimer
    ])
    :snapshot.hollows;
  // Compact Streetlight Shadow tuples avoid repeating JSON property names
  // for dozens of shadows in every 15 Hz snapshot. Keep this order in sync
  // with the decoder in multiplayer/game.js. Navigation/target state stays
  // server-side; these are the fields required by client rendering and IDs.
  // id, x, y, source, facingX, facingY, spawnAge, life, dissolving,
  // dissolveRemaining, wobble, mode, stunned.
  wireSnapshot.streetlightShadows=Array.isArray(snapshot.streetlightShadows)
    ?snapshot.streetlightShadows.map(shadow=>[
      shadow.id,shadow.x,shadow.y,shadow.source,
      shadow.facing?.x??0,shadow.facing?.y??-1,
      shadow.spawnAge,shadow.life,shadow.dissolving,
      shadow.dissolveRemaining,shadow.wobble,shadow.mode,shadow.stunned
    ])
    :snapshot.streetlightShadows;
  const serializeStarted=performance.now();
  // A single authoritative snapshot is identical for every room participant.
  // Serialize once instead of repeating expensive JSON work up to 29 times
  // for five players and 24 spectators. Skip a congested socket rather than
  // queue old positions that would turn into visible movement lag.
  const packet=JSON.stringify({type:'snapshot',snapshot:wireSnapshot});
  recordProfile(room,'serialize',performance.now()-serializeStarted);
  const packetBytes=Buffer.byteLength(packet,'utf8');
  // Sample component sizes once per second per active room (30 publishes).
  // This is diagnostics-only and does not alter the transmitted snapshot.
  snapshotSizeSampleCounter++;
  if(snapshotSizeSampleCounter%30===0){
    const componentSizes=Object.entries(wireSnapshot).map(([key,value])=>({
      key,bytes:Buffer.byteLength(JSON.stringify(value),'utf8')
    })).sort((a,b)=>b.bytes-a.bytes).slice(0,12);
    console.log('[snapshot-size] '+JSON.stringify({
      packetBytes,full,components:componentSizes
    }));
  }
  const sendStarted=performance.now();
  let queuedBytesTotal=0,queuedBytesSamples=0,queuedBytesMax=0;
  let sentClients=0,skippedClients=0,sendCallTotalMs=0,sendCallMaxMs=0;
  for(const ws of [...room.clients.values(),...room.spectators]){
    if(ws.readyState!==WebSocket.OPEN)continue;
    const queuedBytes=ws.bufferedAmount;
    queuedBytesTotal+=queuedBytes;queuedBytesSamples++;
    queuedBytesMax=Math.max(queuedBytesMax,queuedBytes);
    if(queuedBytes<96000){
      const socketSendStarted=performance.now();
      ws.send(packet);
      const socketSendMs=performance.now()-socketSendStarted;
      sendCallTotalMs+=socketSendMs;sendCallMaxMs=Math.max(sendCallMaxMs,socketSendMs);
      sentClients++;
      recordTraffic(websocketTraffic,full?'snapshot-full':'snapshot',packetBytes);
    }else skippedClients++;
  }
  if(scheduled){
    diagnostics.publishCount++;
    diagnostics.sentClients+=sentClients;
    diagnostics.skippedClients+=skippedClients;
    diagnostics.queueSamples+=queuedBytesSamples;
    diagnostics.queueBytesTotal+=queuedBytesTotal;
    diagnostics.queueBytesMax=Math.max(diagnostics.queueBytesMax,queuedBytesMax);
    diagnostics.sendCallTotalMs+=sendCallTotalMs;
    diagnostics.sendCallMaxMs=Math.max(diagnostics.sendCallMaxMs,sendCallMaxMs);
  }
  recordProfile(room,'send',performance.now()-sendStarted);
  recordProfile(room,'publishTotal',performance.now()-publishStarted);
}
function notifyRoom(room){
  const roles=room.engine.snapshot(false).playerRoles;
  const players=[...room.clients.entries()].map(([id,ws])=>({
    id,name:ws.nickname||'Survivor '+id,role:roles[id-1]||'scout',
    host:id===room.hostId
  })).sort((a,b)=>a.id-b.id);
  const update={type:'roster',count:room.clients.size,
    capacity:MAX_PLAYERS,hostId:room.hostId,players};
  for(const ws of room.clients.values())send(ws,update);
  for(const ws of room.spectators)send(ws,update);
  broadcastLobby();
}
function publishFloorProgress(room){
  if(!room.started||room.engine.status()!=='leveldone')return;
  const progress=buildFloorProgress(room);
  if(!progress||progress.floorsCleared<=room.progressLastFloor)return;
  room.progressLastFloor=progress.floorsCleared;
  for(const ws of room.clients.values()){
    send(ws,progress);
    if(progress.eligible&&ws.profileKey)
      void profileStore.award(ws.profileKey,{eventId:room.matchId+':'+ws.playerId+':floor:'+progress.floorsCleared,
        floorsCleared:progress.floorsCleared,achievements:progress.achievements});
  }
  persistActiveMatch(room,true);
}
function recordFloorTime(room){
  const status=room.engine.status();
  if(status!=='leveldone'&&status!=='victory')return;
  const progress=room.engine.floorTimeStatus();
  const floor=Number(progress.levelIndex)+1;
  const cleared=status==='leveldone'||(status==='victory'&&floor===15);
  if(!cleared||room.floorTimes.has(floor))return;
  const seconds=Number(progress.elapsed);
  if(!Number.isInteger(floor)||floor<1||floor>15||!Number.isFinite(seconds)||seconds<0)return;
  if(!room.floorTimes.has(floor))room.floorTimes.set(floor,seconds);
}
function persistCompletedMatch(room,incomplete=false){
  const status=room.engine.status();
  if(!incomplete&&status!=='victory'&&status!=='dead')return;
  if(!incomplete&&room.matchAnnounced&&
    (room.unranked||!matchStore.enabled||room.matchRecorded||room.matchRecording||
      Date.now()<(room.matchRetryAt||0)))return;
  recordFloorTime(room);
  const result=buildMatchResult(room,{incomplete});
  if(!result)return;
  result.profileHashes=[...(room.matchParticipants||new Map()).entries()]
    .filter(([,member])=>typeof member.profileHash==='string')
    .map(([slot,member])=>({slot,hash:member.profileHash}));
  // Player progression stays available even without DATABASE_URL. Each
  // browser stores only its own run result; public rankings use PostgreSQL.
  if(!room.matchAnnounced){
    room.matchAnnounced=true;
    for(const [slot,ws] of room.clients){
      const playerRole=result.players.find(player=>player.slot===slot)?.role;
      const personalAchievements=result.achievements.filter(badge=>
        !badge.id.startsWith('role_')||badge.id==='role_'+playerRole);
      send(ws,{type:'match-result',result:{
        floorsCleared:result.floorsCleared,outcome:result.outcome,
        elapsedSeconds:result.elapsedSeconds,
        competitive:result.competitive,eligible:!room.unranked,
        achievements:personalAchievements,slot
      }});
      if(!room.unranked&&ws.profileKey)
        void profileStore.award(ws.profileKey,{eventId:room.matchId+':'+slot+':final',
          floorsCleared:result.floorsCleared,achievements:personalAchievements,
          finished:true,winTime:result.competitive?result.elapsedSeconds:null});
    }
  }
  // Developer shortcuts are testing only: never persist them to Neon.
  if(room.unranked||result.isDeveloperRun)return;
  if(!matchStore.enabled||room.matchRecorded||room.matchRecording||
    Date.now()<(room.matchRetryAt||0))return;
  room.matchRecording=true;
  void matchStore.save(result).then(saved=>{
    if(saved)room.matchRecorded=true;
    else room.matchRetryAt=Date.now()+30000;
  }).finally(()=>{room.matchRecording=false;});
}
function persistActiveMatch(room,force=false){
  if(!room.started||room.unranked||!matchStore.enabled)return;
  const now=Date.now();
  if(!force&&now-(room.activeCheckpointAt||0)<30000)return;
  room.activeCheckpointAt=now;
  const result=buildMatchResult(room,{incomplete:true});
  if(!result)return;
  result.outcome='active';
  result.competitive=false;
  result.profileHashes=[...(room.matchParticipants||new Map()).entries()]
    .filter(([,member])=>typeof member.profileHash==='string')
    .map(([slot,member])=>({slot,hash:member.profileHash}));
  void matchStore.saveActive(result);
}
function createRoom(name){
  const room={code:makeCode(),name:safeRoomName(name),engine:createRoomEngine(),
    clients:new Map(),members:new Map(),spectators:new Set(),started:false,hostId:1,ticks:0,
    chatHistory:[],chatSerial:0,chatCountdown:null,matchParticipants:null,
    matchId:randomUUID(),matchRecorded:false,matchRecording:false,matchRetryAt:0,matchAnnounced:false,progressLastFloor:0,slowTickLogAt:0,
    floorTimes:new Map(),unranked:false,performanceProfile:{},performanceLogAt:Date.now(),
    snapshotDiagnostics:{lastPublishAt:0,intervalCount:0,intervalTotalMs:0,
      intervalMinMs:Infinity,intervalMaxMs:0,intervalJitterTotalMs:0,
      publishCount:0,sentClients:0,skippedClients:0,queueSamples:0,
      queueBytesTotal:0,queueBytesMax:0,sendCallTotalMs:0,sendCallMaxMs:0}};
  rooms.set(room.code,room);
  let last=performance.now();
  room.timer=setInterval(()=>{
    const tickStarted=performance.now();
    const now=tickStarted,dt=Math.min(.05,(now-last)/1000);
    last=now;
    try{
      if(!room.clients.size)return;
      const engineStarted=performance.now();
      room.engine.tick(dt);
      recordProfile(room,'engineTick',performance.now()-engineStarted);
      const bookkeepingStarted=performance.now();
      syncCountdownChat(room);
      recordFloorTime(room);
      publishFloorProgress(room);
      persistActiveMatch(room);
      persistCompletedMatch(room);
      recordProfile(room,'bookkeeping',performance.now()-bookkeepingStarted);
      room.ticks++;
      // Keep the authoritative simulation at 30 Hz, but publish visual state
      // at 15 Hz. This avoids serializing and broadcasting the full Stage IV
      // shadow/light state on every simulation tick.
      // Publish at 10 Hz while keeping the authoritative simulation at 30 Hz.
      // Full map snapshots remain available every 15 seconds as a recovery
      // path; room lifecycle events (join/start/next/reconnect) still force one.
      // Restore 15 Hz visual updates while investigating server tick cost.
      // Keep the existing 30 Hz authoritative simulation and 5-second full snapshot cadence.
      if(room.ticks%2===0)publish(room,room.ticks%150===0,{scheduled:true});
      const tickDuration=performance.now()-tickStarted;
      recordProfile(room,'tickTotal',tickDuration);
      if(Date.now()-room.performanceLogAt>=10000){
        const profile=Object.fromEntries(Object.entries(room.performanceProfile).map(([name,m])=>
          [name,{samples:m.count,avgMs:Number((m.totalMs/m.count).toFixed(2)),maxMs:Number(m.maxMs.toFixed(2))}]));
        console.log('[performance] room '+room.code+' '+JSON.stringify(profile));
        const d=room.snapshotDiagnostics;
        if(d.publishCount){
          const ms=value=>Number.isFinite(value)?Number(value.toFixed(2)):null;
          console.log('[snapshot-server-diagnostics] room '+room.code+' '+JSON.stringify({
            windowSeconds:10,publishes:d.publishCount,
            publishIntervalMs:{samples:d.intervalCount,avg:ms(d.intervalCount?d.intervalTotalMs/d.intervalCount:null),
              min:ms(d.intervalCount?d.intervalMinMs:null),max:ms(d.intervalMaxMs),
              avgJitter:ms(d.intervalCount?d.intervalJitterTotalMs/d.intervalCount:null)},
            recipients:{sent:d.sentClients,skippedBackpressure:d.skippedClients},
            socketQueueBytes:{samples:d.queueSamples,avg:ms(d.queueSamples?d.queueBytesTotal/d.queueSamples:null),
              max:d.queueBytesMax},
            wsSendCallMs:{avg:ms(d.sentClients?d.sendCallTotalMs/d.sentClients:null),max:ms(d.sendCallMaxMs)}
          }));
        }
        room.snapshotDiagnostics={lastPublishAt:d.lastPublishAt,intervalCount:0,intervalTotalMs:0,
          intervalMinMs:Infinity,intervalMaxMs:0,intervalJitterTotalMs:0,
          publishCount:0,sentClients:0,skippedClients:0,queueSamples:0,
          queueBytesTotal:0,queueBytesMax:0,sendCallTotalMs:0,sendCallMaxMs:0};
        room.performanceProfile={};room.performanceLogAt=Date.now();
      }
      if(tickDuration>25&&Date.now()-room.slowTickLogAt>10000){
        room.slowTickLogAt=Date.now();
        console.warn('Slow room tick',room.code,Math.round(tickDuration)+'ms',
          'status='+room.engine.status(),'players='+room.clients.size);
      }
    }catch(error){
      console.error('Room simulation failed',room.code,error);
      for(const ws of [...room.clients.values(),...room.spectators]){
        send(ws,{type:'error',message:'Room simulation stopped'});
        ws.room=null;ws.playerId=null;ws.isSpectator=false;
      }
      for(const member of room.members.values())clearTimeout(member.timer);
      clearInterval(room.timer);rooms.delete(room.code);broadcastLobby();
    }
  },33);
  return room;
}
function destroyRoom(room){
  // If every player abandons an active run, save its partial result once the room ends.
  persistCompletedMatch(room,true);
  for(const member of room.members.values())clearTimeout(member.timer);
  for(const ws of room.spectators){
    send(ws,{type:'left',message:'The room has closed.'});
    ws.room=null;ws.playerId=null;ws.isSpectator=false;
  }
  room.spectators.clear();
  clearInterval(room.timer);rooms.delete(room.code);broadcastLobby();
}
function expireMember(room,id){
  const member=room.members.get(id);
  if(!member||room.clients.has(id))return;
  room.members.delete(id);room.engine.leave(id);
  if(room.hostId===id)
    room.hostId=room.clients.keys().next().value||room.members.keys().next().value||1;
  if(!room.members.size)destroyRoom(room);
  else notifyRoom(room);
}
function joinSpectator(ws,room){
  if(ws.room)return send(ws,{type:'error',message:'Leave your current room first'});
  if(!room)return send(ws,{type:'error',message:'Room not found'});
  if(room.spectators.size>=MAX_SPECTATORS)
    return send(ws,{type:'error',message:'Spectator seats are full'});
  ws.room=room;ws.playerId=null;ws.isSpectator=true;
  room.spectators.add(ws);
  send(ws,{type:'spectator-joined',code:room.code,name:room.name});
  sendChatHistory(room,ws);
  notifyRoom(room);publish(room,true);
}
function join(ws,room){
  if(ws.room)return send(ws,{type:'error',message:'Leave your current room first'});
  if(!room)return send(ws,{type:'error',message:'Room not found'});
  // After first start, every new arrival is a spectator, even a former player.
  if(room.started)return joinSpectator(ws,room);
  if(room.members.size>=MAX_PLAYERS)return send(ws,{type:'error',message:'Room is full'});
  const id=[1,2,3,4,5].find(id=>!room.members.has(id));
  if(!id)return send(ws,{type:'error',message:'Room is full'});
  const token=randomBytes(32).toString('hex');
  ws.nickname=safeNickname(ws.pendingNickname,id);
  room.members.set(id,{token,name:ws.nickname,timer:null});
  room.clients.set(id,ws);ws.room=room;ws.playerId=id;ws.isSpectator=false;
  if(id===1&&room.members.size>1)room.engine.rejoinHost();
  else if(id!==1)room.engine.join(id);
  if(room.members.size===1)room.hostId=id;
  send(ws,{type:'joined',code:room.code,name:room.name,id,
    host:id===room.hostId,nickname:ws.nickname,reconnectToken:token,resumed:false});
  sendChatHistory(room,ws);
  notifyRoom(room);publish(room,true);
}
function resume(ws,code,token){
  if(ws.room)return send(ws,{type:'error',message:'Already in a room'});
  if(typeof code!=='string'||!/^[0-9A-F]{6}$/.test(code)||
    typeof token!=='string'||!/^[a-f0-9]{64}$/.test(token))
    return send(ws,{type:'resume-error',message:'Invalid reconnect session'});
  const room=rooms.get(code);
  const match=room&&[...room.members.entries()]
    .find(([,member])=>member.token===token);
  if(!match)return send(ws,{type:'resume-error',message:'Session expired or game server restarted'});
  const [id,member]=match;
  clearTimeout(member.timer);member.timer=null;
  const previous=room.clients.get(id);
  if(previous&&previous!==ws){
    previous.room=null;previous.playerId=null;
    previous.close(4000,'Session resumed elsewhere');
  }
  ws.nickname=member.name;
  room.clients.set(id,ws);ws.room=room;ws.playerId=id;ws.isSpectator=false;
  if(!room.engine.resume(id)){
    room.clients.delete(id);ws.room=null;ws.playerId=null;
    expireMember(room,id);
    return send(ws,{type:'resume-error',message:'Character is no longer available'});
  }
  member.token=randomBytes(32).toString('hex');
  send(ws,{type:'joined',code:room.code,name:room.name,id,
    host:id===room.hostId,nickname:ws.nickname,reconnectToken:member.token,resumed:true});
  sendChatHistory(room,ws);
  notifyRoom(room);publish(room,true);
}
function leave(ws,temporary=false){
  const room=ws.room;
  if(!room)return;
  if(ws.isSpectator){
    room.spectators.delete(ws);
    ws.room=null;ws.playerId=null;ws.isSpectator=false;
    if(!temporary)send(ws,{type:'left'});
    notifyRoom(room);
    return;
  }
  if(room.clients.get(ws.playerId)!==ws)return;
  const id=ws.playerId;
  ws.room=null;ws.playerId=null;
  room.clients.delete(id);
  const member=room.members.get(id);
  if(temporary&&member){
    room.engine.suspend(id);
    member.timer=setTimeout(()=>expireMember(room,id),RECONNECT_GRACE_MS);
    member.timer.unref?.();
  }else{
    if(member)clearTimeout(member.timer);
    room.members.delete(id);room.engine.leave(id);
    send(ws,{type:'left'});
  }
  if(id===room.hostId&&room.clients.size)
    room.hostId=room.clients.keys().next().value;
  else if(id===room.hostId&&!room.members.has(id))
    room.hostId=room.clients.keys().next().value||room.members.keys().next().value||1;
  if(!room.members.size)destroyRoom(room);
  else{notifyRoom(room);publish(room,true);}
}
const server=http.createServer(async(req,res)=>{
  const pathname=new URL(req.url,'http://localhost').pathname;
  if(pathname==='/health'){
    res.writeHead(200,{'content-type':'application/json','cache-control':'no-store'});
    res.end(JSON.stringify({status:'ok',authority:'server',rooms:rooms.size,
      maxPlayers:MAX_PLAYERS,lobby:true}));return;
  }
  if(pathname==='/api/analytics'&&req.method==='GET'){
    const result=await matchStore.analytics();
    res.writeHead(result.available?200:503,{
      'content-type':'application/json; charset=utf-8',
      'cache-control':'no-store','x-content-type-options':'nosniff'});
    res.end(JSON.stringify(result));return;
  }
  if(pathname==='/api/leaderboard'&&req.method==='GET'){
    const category=new URL(req.url,'http://localhost').searchParams.get('category')||'solo';
    if(!['solo','team'].includes(category)){
      res.writeHead(400,{'content-type':'application/json','cache-control':'no-store'});
      res.end(JSON.stringify({available:false,entries:[],error:'Invalid leaderboard category'}));return;
    }
    const result=await matchStore.leaderboard(category);
    res.writeHead(result.available?200:503,{
      'content-type':'application/json; charset=utf-8',
      'cache-control':'no-store','x-content-type-options':'nosniff'});
    res.end(JSON.stringify(result));return;
  }
  const file=FILE[pathname];
  if(!file){res.writeHead(404);res.end('Not found');return;}
  try{
    const data=await readFile(new URL(file,import.meta.url));
    const isVideo=file.endsWith('.mp4');
    // Keep static assets in the browser cache, but revalidate every visit.
    // Content-derived ETags ensure a deployment always invalidates changed files.
    const etag='"'+createHash('sha1').update(data).digest('hex')+'"';
    const headers={'content-type':MIME[pathname]||(isVideo?'video/mp4':'application/octet-stream'),
      'cache-control':'no-cache','etag':etag,'x-content-type-options':'nosniff'};
    const ifNoneMatch=req.headers['if-none-match'];
    if(ifNoneMatch&&ifNoneMatch.split(',').some(value=>value.trim()==='*'||value.trim()===etag)){
      res.writeHead(304,headers);res.end();recordTraffic(staticAssetTraffic,pathname,0);return;
    }
    if(isVideo){
      headers['accept-ranges']='bytes';
      const range=req.headers.range;
      if(range){
        const match=/^bytes=(\d*)-(\d*)$/.exec(range);
        if(!match){res.writeHead(416,{'content-range':`bytes */${data.length}`});res.end();return;}
        let start,end;
        if(match[1]===''){
          const suffix=Number(match[2]);
          start=Math.max(0,data.length-suffix);end=data.length-1;
        }else{
          start=Number(match[1]);
          end=match[2]===''?data.length-1:Math.min(Number(match[2]),data.length-1);
        }
        if(!Number.isSafeInteger(start)||!Number.isSafeInteger(end)||start<0||start>=data.length||end<start){
          res.writeHead(416,{'content-range':`bytes */${data.length}`});res.end();return;
        }
        headers['content-range']=`bytes ${start}-${end}/${data.length}`;
        headers['content-length']=end-start+1;
        res.writeHead(206,headers);
        const responseBytes=end-start+1;
        res.end(data.subarray(start,end+1));
        recordTraffic(staticAssetTraffic,pathname,responseBytes);
        return;
      }
      headers['content-length']=data.length;
    }
    res.writeHead(200,headers);res.end(data);
    recordTraffic(staticAssetTraffic,pathname,data.length);
  }catch{res.writeHead(500);res.end('Asset error');}
});
// Compression disabled for the diagnostics A/B test to compare movement latency.
const wss=new WebSocketServer({server,maxPayload:32768});
wss.on('connection',(ws,req)=>{
  const origin=req.headers.origin;
  try{
    if(origin&&new URL(origin).host!==req.headers.host)
      return ws.close(1008,'Origin invalid');
  }catch{return ws.close(1008,'Origin invalid');}
  lobbyClients.add(ws);send(ws,{type:'rooms',rooms:listRooms()});
  const acceptInput=createInputGate(20);
  ws.on('message',raw=>{
    if(raw.length>16000)return;
    let m;try{m=JSON.parse(raw.toString());}catch{return;}
    if(!m||typeof m.type!=='string')return;
    if(m.type==='ping'&&Number.isFinite(m.at))
      return send(ws,{type:'pong',at:m.at});
    if(m.type==='list')return send(ws,{type:'rooms',rooms:listRooms()});
    if(m.type==='profile-key'){
      if(!validProfileKey(m.key))return send(ws,{type:'profile-error',message:'Invalid recovery key.'});
      if(ws.room?.started&&ws.profileKey&&ws.profileKey!==m.key)
        return send(ws,{type:'profile-error',message:'Change recovery keys between matches, not during a run.'});
      ws.profileKey=m.key;
      // Never send the secret back in a server response or room broadcast.
      void profileStore.read(m.key).then(data=>{
        if(ws.profileKey===m.key)send(ws,{
          type:'profile-data',available:data.available,progress:data.progress,
          legacyProgress:data.legacyProgress||null});
      });
      void matchStore.history(profileHash(m.key)).then(data=>{
        if(ws.profileKey===m.key)send(ws,{type:'profile-history',...data});
      });
      return;
    }
    if(m.type==='profile-history'){
      if(!ws.profileKey)return send(ws,{type:'profile-history',available:false,entries:[]});
      void matchStore.history(profileHash(ws.profileKey)).then(data=>{
        if(ws.profileKey)send(ws,{type:'profile-history',...data});
      });
      return;
    }
    if(m.type==='profile-import-legacy'){
      // The payload is player-controlled, so never convert imported history
      // into competitive ranking, verified attempts or earned server badges.
      if(!ws.profileKey)return send(ws,{type:'profile-error',message:'Connect a survivor profile first.'});
      void profileStore.importLegacy(ws.profileKey,m.progress).then(async saved=>{
        const key=ws.profileKey;
        const data=await profileStore.read(key);
        if(key===ws.profileKey)send(ws,{type:'profile-data',
          available:data.available,progress:data.progress,
          legacyProgress:data.legacyProgress||null,imported:saved});
      });
      return;
    }
    if(m.type==='resume')return resume(ws,m.code,m.token);
    if(m.type==='create'){
      if(ws.room)return send(ws,{type:'error',message:'Leave your current room first'});
      if(rooms.size>=MAX_ROOMS)return send(ws,{type:'error',message:'All room slots are occupied'});
      ws.pendingNickname=m.nickname;
      return join(ws,createRoom(m.name));
    }
    if(m.type==='join'){
      if(typeof m.code!=='string'||!/^[0-9A-F]{6}$/.test(m.code))
        return send(ws,{type:'error',message:'Invalid room code'});
      ws.pendingNickname=m.nickname;
      return join(ws,rooms.get(m.code));
    }
    if(m.type==='leave')return leave(ws);
    const room=ws.room,id=ws.playerId;
    if(!room)return;
    if(ws.isSpectator)return; // Read-only: no character commands, chat, or host controls.
    if(m.type==='chat')return receiveChat(room,ws,m);
    if(m.type==='input'){
      const now=Date.now();
      const keys=safeKeys(m.keys),stick=safeStick(m.joystick);
      const signature=JSON.stringify([keys.up,keys.down,keys.left,keys.right,stick.x,stick.y]);
      // Do not drop a quick key release or joystick direction change.
      // Only suppress identical packets within the existing 20 ms window.
      if(!acceptInput(signature,now))return;
      room.engine.input(id,keys,stick);
    }else if(m.type==='action'&&['dash','interact','decoy','ability'].includes(m.name))
      room.engine.action(id,m.name,safeDirection(m.direction),m.name==='dash'&&m.touch===true,
         m.name==='ability'&&m.target&&typeof m.target==='object'&&(
           (m.target.kind==='player'&&Number.isInteger(m.target.slot)&&m.target.slot>=1&&m.target.slot<=5)||
           (m.target.kind==='hollow'&&Number.isInteger(m.target.index)&&m.target.index>=0&&m.target.index<100)
         )?{kind:m.target.kind,...(m.target.kind==='player'?{slot:m.target.slot}:{index:m.target.index})}:null);
    else if(m.type==='role'&&['scout','medic','invisibler','teleporter','illusioner','rewinder','anchor','symbiote'].includes(m.role)){
      if(['menu','dead','victory'].includes(room.engine.status())){
        room.engine.role(id,m.role);
        notifyRoom(room);
      }
    }else if(m.type==='profile'){
      ws.nickname=safeNickname(m.nickname,id);
      const member=room.members.get(id);
      if(member)member.name=ws.nickname;
      notifyRoom(room);
    }else if(id===room.hostId){
      if(m.type==='start'){
        const previous=room.engine.status();
        room.engine.start();
        if(room.engine.status()==='countdown'&&previous!=='countdown'){
          room.started=true;
          room.matchParticipants=new Map([...room.members.entries()].map(([slot,member])=>
            [slot,{name:member.name,profileHash:profileHash(room.clients.get(slot)?.profileKey)}]));
          room.chatCountdown=null;
          syncCountdownChat(room);
          room.matchId=randomUUID();room.matchRecorded=false;room.matchRetryAt=0;room.matchAnnounced=false;room.progressLastFloor=0;room.unranked=false;room.floorTimes=new Map();room.activeCheckpointAt=0;
          persistActiveMatch(room,true);
        }
        publish(room,true);broadcastLobby();
      }
      else if(m.type==='next'){room.engine.next();publish(room,true);broadcastLobby();}
      else if(m.type==='restart'){room.engine.restart();publish(room,true);}
      else if(m.type==='skip'){room.unranked=true;void matchStore.discardActive(room.matchId);room.engine.skip(m.fullStage===true);publish(room,true);}
      else if(m.type==='pause'){room.engine.pause();publish(room,true);}
    }
  });
  ws.on('close',()=>{lobbyClients.delete(ws);leave(ws,true);});
  ws.on('error',()=>{lobbyClients.delete(ws);leave(ws,true);});
});
void matchStore.abandonInterrupted().finally(()=>
  server.listen(PORT,HOST,()=>console.log('Last Light lobby: '+MAX_PLAYERS+' players/room on '+HOST+':'+PORT))
);
