import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { setTimeout as sleep } from 'node:timers/promises';
import WebSocket from 'ws';
import { fileURLToPath } from 'node:url';

const PORT=34579;
const processServer=spawn(process.execPath,['server-authoritative.js'],{
  cwd:fileURLToPath(new URL('.',import.meta.url)),
  env:{...process.env,PORT:String(PORT),HOST:'127.0.0.1'},
  stdio:['ignore','pipe','pipe']
});
let logs='';
processServer.stdout.on('data',d=>{logs+=d.toString();});
processServer.stderr.on('data',d=>{logs+=d.toString();});
const sockets=[];
const wsMessages=new Map();
const waitFor=async(ws,predicate,ms=5000)=>{
  const start=Date.now();
  while(Date.now()-start<ms){
    const match=(wsMessages.get(ws)||[]).find(predicate);
    if(match)return match;
    await sleep(25);
  }
  throw new Error('Timed out waiting for server message; logs: '+logs.slice(-500));
};
const open=()=>new Promise((resolve,reject)=>{
  const ws=new WebSocket('ws://127.0.0.1:'+PORT);
  wsMessages.set(ws,[]);sockets.push(ws);
  ws.on('message',raw=>{
    try{wsMessages.get(ws).push(JSON.parse(raw.toString()));}catch{}
  });
  ws.once('open',()=>resolve(ws));ws.once('error',reject);
});
try{
  let ready=false;
  for(let i=0;i<70;i++){
    if(processServer.exitCode!==null)throw Error('Server exited before ready: '+logs);
    try{
      const response=await fetch('http://127.0.0.1:'+PORT+'/health');
      const health=await response.json();
      assert.equal(health.authority,'server');
      ready=true;break;
    }catch{await sleep(100);}
  }
  assert(ready,'Server did not start: '+logs);
  // Static files are cached locally and revalidated by content hash.
  const asset=await fetch('http://127.0.0.1:'+PORT+'/game.js');
  assert.equal(asset.status,200);
  const assetTag=asset.headers.get('etag');
  assert(assetTag,'Static assets expose an ETag');
  assert.match(asset.headers.get('cache-control')||/./,/no-cache/);
  const unchanged=await fetch('http://127.0.0.1:'+PORT+'/game.js',{
    headers:{'if-none-match':assetTag}
  });
  assert.equal(unchanged.status,304,'Unchanged static assets return 304 without retransmitting the body');
  assert.equal(await unchanged.text(),'');
  const one=await open(),two=await open();
  assert.match(one.extensions,/permessage-deflate/,
    'Server and browser-compatible client negotiate WebSocket compression');
  assert.match(two.extensions,/permessage-deflate/,
    'Compression is negotiated independently for each connection');
  one.send(JSON.stringify({type:'create',nickname:'Captain Aurora'}));
  const joined=await waitFor(one,m=>m.type==='joined');
  assert.equal(joined.id,1);
  const hostRoster=await waitFor(one,m=>m.type==='roster'&&m.players?.length===1);
  assert.equal(hostRoster.players[0].name,'Captain Aurora');
  assert.equal(hostRoster.players[0].role,'scout');
  assert.equal(hostRoster.players[0].host,true);
  // Players must join before the first game start. Late arrivals can only
  // spectate; reconnect tokens are the way to reclaim a player slot.
  two.send(JSON.stringify({type:'join',code:joined.code,nickname:'Second Survivor'}));
  const joinedTwo=await waitFor(two,m=>m.type==='joined');
  assert.equal(joinedTwo.id,2);
  two.send(JSON.stringify({type:'profile',nickname:'<Medic> Teammate'}));
  const edited=await waitFor(one,m=>m.type==='roster'&&
    m.players?.find(p=>p.id===2)?.name==='Medic Teammate');
  assert.equal(edited.players.find(p=>p.id===2).name,'Medic Teammate');

  const catalog=await open();
  catalog.send(JSON.stringify({type:'list'}));
  const listing=await waitFor(catalog,m=>m.type==='rooms'&&m.rooms.some(x=>x.code===joined.code));
  assert.equal(listing.rooms.find(x=>x.code===joined.code).capacity,5);
  assert.equal(listing.rooms.find(x=>x.code===joined.code).spectatorOnly,false);
  let fifthPlayer=null,fifthToken=null;
  const extraPlayers=[];
  for(let id=3;id<=5;id++){
    const newcomer=await open();
    extraPlayers.push(newcomer);
    newcomer.send(JSON.stringify({type:'join',code:joined.code}));
    const received=await waitFor(newcomer,m=>m.type==='joined');
    assert.equal(received.id,id);
    if(id===5){fifthPlayer=newcomer;fifthToken=received.reconnectToken;}
    const current=await waitFor(newcomer,m=>m.type==='snapshot'&&
      m.snapshot.players?.filter(Boolean).length===id);
    assert.equal(current.snapshot.players.filter(Boolean).length,id);
  }
  // Symbiote must be accepted through the real WebSocket role protocol,
  // not just by the headless engine's direct role-selection method.
  fifthPlayer.send(JSON.stringify({type:'role',role:'symbiote'}));
  const symbioteRoster=await waitFor(one,m=>m.type==='roster'&&
    m.players?.find(p=>p.id===5)?.role==='symbiote');
  assert.equal(symbioteRoster.players.find(p=>p.id===5).role,'symbiote');

  // The waiting lobby is genuinely capped at five player slots.
  const overflowBeforeStart=await open();
  overflowBeforeStart.send(JSON.stringify({type:'join',code:joined.code}));
  await waitFor(overflowBeforeStart,m=>m.type==='error'&&m.message==='Room is full');

  one.send(JSON.stringify({type:'start'}));
  const countdown=await waitFor(one,m=>m.type==='snapshot'&&m.snapshot.state==='countdown');
  assert.equal(Math.ceil(countdown.snapshot.countdownRemaining),5);
  one.send(JSON.stringify({type:'action',name:'dash',direction:{x:1,y:0}}));
  await sleep(200);
  const starting=await waitFor(one,m=>m.type==='snapshot'&&m.snapshot.state==='countdown'&&m.snapshot.countdownRemaining<4.9);
  assert.equal(starting.snapshot.players?.[0]?.dashCooldown,0);
  await waitFor(one,m=>m.type==='snapshot'&&m.snapshot.state==='playing',9000);

  // Five-player network performance smoke test. Measure *delivered* frames
  // on each connected client, not just server simulation tick counts.
  // Wide thresholds detect severe stalls without making CI machine speed
  // into a competitive gameplay benchmark.
  const activePlayers=[one,two,...extraPlayers];
  const beforeCounts=activePlayers.map(ws=>(wsMessages.get(ws)||[])
    .filter(m=>m.type==='snapshot'&&m.snapshot.state==='playing').length);
  const snapshotStarted=Date.now();
  await sleep(1800);
  const elapsedNetworkMs=Date.now()-snapshotStarted;
  const frameSamples=activePlayers.map((ws,i)=>{
    const frames=(wsMessages.get(ws)||[])
      .filter(m=>m.type==='snapshot'&&m.snapshot.state==='playing')
      .slice(beforeCounts[i]);
    return {
      count:frames.length,
      largestBytes:Math.max(0,...frames.map(frame=>
        Buffer.byteLength(JSON.stringify(frame),'utf8')))
    };
  });
  for(const [i,sample] of frameSamples.entries()){
    assert(sample.count>=5,
      'Player '+(i+1)+' must receive at least five authoritative frames in '+elapsedNetworkMs+' ms');
    assert(sample.largestBytes<300000,
      'Player '+(i+1)+' snapshot exceeds 300 KB and risks congesting mobile connections');
  }
  // WebSocket RTT uses the same ping/pong path displayed in the game HUD.
  const pingMarker=Date.now();
  one.send(JSON.stringify({type:'ping',at:pingMarker}));
  await waitFor(one,m=>m.type==='pong'&&m.at===pingMarker,2000);
  console.log('PERF: five-player snapshot samples '+JSON.stringify({
    elapsedMs:elapsedNetworkMs,players:frameSamples
  }));

  // Classes are locked after starting; names may still be changed.
  two.send(JSON.stringify({type:'role',role:'medic'}));
  await sleep(150);
  const currentRoster=wsMessages.get(one).filter(m=>m.type==='roster').at(-1);
  assert.equal(currentRoster.players.find(p=>p.id===2).role,'scout');
  const snap=await waitFor(two,m=>m.type==='snapshot'&&
    m.snapshot.state==='playing'&&m.snapshot.players?.[1]);
  assert.equal(snap.snapshot.players[0].hp,9);
  assert.equal(snap.snapshot.players[1].hp,9);
  assert.equal(Object.hasOwn(snap.snapshot,'player'),false,'Legacy host alias is omitted from wire snapshots');
  assert.equal(Object.hasOwn(snap.snapshot,'guestPlayer'),false,'Legacy guest alias is omitted from wire snapshots');
  assert(snap.snapshot.hollows?.length>0,'Playing snapshot includes authoritative Hollow states');
  for(const hollow of snap.snapshot.hollows){
    for(const field of ['angle','dashTime','lightRecalc','streetTargetSlot','streetTimer'])
      assert.equal(Object.hasOwn(hollow,field),false,
        'Server-only Hollow field '+field+' is omitted from wire snapshots');
  }
  two.send(JSON.stringify({type:'input',keys:{right:true}}));
  two.send(JSON.stringify({type:'action',name:'dash',direction:{x:1,y:0}}));
  await waitFor(two,m=>m.type==='snapshot'&&m.snapshot.players?.[1]?.dashCooldown>0);
  for(let id=3;id<=5;id++){
    extraPlayers[id-3].send(JSON.stringify({type:'action',name:'dash',direction:{x:1,y:0}}));
    await waitFor(extraPlayers[id-3],m=>m.type==='snapshot'&&m.snapshot.players?.[id-1]?.dashCooldown>0);
  }
  // New joins after start are spectators, not additional players.
  const lateArrival=await open();
  lateArrival.send(JSON.stringify({type:'join',code:joined.code}));
  await waitFor(lateArrival,m=>m.type==='spectator-joined');
  // A full room keeps a brief private reservation for the fifth player.
  // Its return must not create another seat or reset dash health/state.
  // Let the final dash finish before capturing a position to compare
  // across a WebSocket disconnect and reconnect.
  await sleep(500);
  const fifthBefore=wsMessages.get(fifthPlayer)
    .filter(m=>m.type==='snapshot'&&m.snapshot.players?.[4]).at(-1).snapshot;
  fifthPlayer.close();
  await waitFor(two,m=>m.type==='snapshot'&&m.snapshot.players?.[4]===null);
  const fifthBack=await open();
  fifthBack.send(JSON.stringify({type:'resume',code:joined.code,token:fifthToken}));
  const fifthResumed=await waitFor(fifthBack,m=>m.type==='joined'&&m.resumed);
  assert.equal(fifthResumed.id,5);
  const fifthAfter=await waitFor(fifthBack,m=>m.type==='snapshot'&&m.snapshot.players?.[4]);
  assert.equal(fifthAfter.snapshot.players[4].hp,fifthBefore.players[4].hp);
  assert.equal(fifthAfter.snapshot.playerRoles[4],'symbiote',
    'Symbiote role survives a network disconnect');
  assert(fifthBefore.players[4].dashCooldown>0,
    'Fifth player should have a running dash cooldown before disconnect');
  assert(fifthAfter.snapshot.players[4].dashCooldown>0,
    'Reconnect cannot reset the running dash cooldown');
  assert(fifthAfter.snapshot.players[4].dashCooldown<=fifthBefore.players[4].dashCooldown,
    'Reconnection cannot increase the remaining dash cooldown');
  assert.equal(fifthAfter.snapshot.players[4].abilityCharges,fifthBefore.players[4].abilityCharges,
    'Reconnection must preserve remaining Symbiote skill charges');
  assert.equal(fifthAfter.snapshot.players[4].x,fifthBefore.players[4].x);
  assert.equal(fifthAfter.snapshot.playerRoles[4],fifthBefore.playerRoles[4]);
  const beforeDisconnect=wsMessages.get(two).filter(m=>m.type==='snapshot').at(-1).snapshot;
  const originalHost=beforeDisconnect.players[0];
  const hostRole=beforeDisconnect.playerRoles[0];
  one.close();
  // A network interruption reserves the original character and slot, while
  // control of the room immediately transfers to another online player.
  await waitFor(two,m=>m.type==='snapshot'&&m.snapshot.players?.[0]===null&&
    m.snapshot.players?.[1]?.hp>0);
  const transferred=await waitFor(two,m=>m.type==='roster'&&m.hostId===2);
  assert.equal(transferred.players.find(p=>p.id===2).host,true);
  assert.equal(transferred.players.find(p=>p.id===2).name,'Medic Teammate');
  const returning=await open();
  returning.send(JSON.stringify({type:'resume',code:joined.code,token:joined.reconnectToken}));
  const resumed=await waitFor(returning,m=>m.type==='joined'&&m.resumed===true);
  assert.equal(resumed.id,1,'Reconnect must reclaim the original slot');
  assert.equal(resumed.nickname,'Captain Aurora');
  assert.equal(resumed.host,false,'Host should not steal back authority after transfer');
  assert.match(resumed.reconnectToken,/^[a-f0-9]{64}$/);
  assert.notEqual(resumed.reconnectToken,joined.reconnectToken);
  const restored=await waitFor(returning,m=>m.type==='snapshot'&&m.snapshot.players?.[0]);
  assert.equal(restored.snapshot.state,'playing');
  assert.equal(restored.snapshot.playerRoles[0],hostRole);
  assert.equal(restored.snapshot.players[0].hp,originalHost.hp,'Preserve hearts on resume');
  assert.equal(restored.snapshot.players[0].abilityCharges,originalHost.abilityCharges,
    'Host reconnection must preserve ability charges');
  assert(restored.snapshot.players[0].dashCooldown<=originalHost.dashCooldown,
    'Host reconnection cannot reset or lengthen dash cooldown');
  assert.equal(restored.snapshot.players[0].x,originalHost.x,'Preserve x coordinate');
  assert.equal(restored.snapshot.players[0].y,originalHost.y,'Preserve y coordinate');
  const replay=await open();
  replay.send(JSON.stringify({type:'resume',code:joined.code,token:joined.reconnectToken}));
  await waitFor(replay,m=>m.type==='resume-error');
  // Replacing an actively connected socket is legitimate for browser refresh.
  const replacement=await open();
  replacement.send(JSON.stringify({type:'resume',code:joined.code,token:resumed.reconnectToken}));
  const takenOver=await waitFor(replacement,m=>m.type==='joined'&&m.resumed);
  assert.equal(takenOver.id,1);
  const replacementState=await waitFor(replacement,m=>m.type==='snapshot'&&m.snapshot.players?.[0]);
  assert.equal(replacementState.snapshot.players[0].hp,originalHost.hp);

  two.send(JSON.stringify({type:'skip',fullStage:true}));
  await waitFor(two,m=>m.type==='snapshot'&&m.snapshot.levelIndex===3);

  console.log('PASS: five-player multiplayer and 90-second session recovery preserving role, health, position and host handover');
}finally{
  for(const socket of sockets)try{socket.close();}catch{}
  processServer.kill('SIGTERM');
}
