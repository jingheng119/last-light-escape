import http from 'node:http';
import { randomBytes } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { WebSocketServer, WebSocket } from 'ws';

const PORT=Number(process.env.PORT || 3001);
const HOST=process.env.HOST || '0.0.0.0';
const rooms=new Map();
const send=(ws,obj)=>{if(ws?.readyState===WebSocket.OPEN)ws.send(JSON.stringify(obj));};
const safeVector=value=>{
  if(!value||typeof value!=='object'||!Number.isFinite(value.x)||!Number.isFinite(value.y))return null;
  return {x:value.x,y:value.y};
};
function makeCode(){let code;do{code=randomBytes(3).toString('hex').toUpperCase();}while(rooms.has(code));return code;}
function broadcast(room,obj,except=null){for(const entry of room.players.values())if(entry.ws!==except)send(entry.ws,obj);}
function join(ws,room){
  if(ws.room)return send(ws,{type:'error',message:'Already in a room'});
  if(!room)return send(ws,{type:'error',message:'Room not found'});
  if(room.players.size>=2)return send(ws,{type:'error',message:'Room is full'});
  const id=room.players.size?2:1;
  room.players.set(id,{id,ws});
  ws.room=room;ws.playerId=id;
  send(ws,{type:'joined',code:room.code,id,host:id===1});
  broadcast(room,{type:'roster',count:room.players.size});
  if(id!==1&&room.lastSnapshot)send(ws,{type:'snapshot',snapshot:room.lastSnapshot});
}
function leave(ws){
  const room=ws.room;if(!room)return;
  room.players.delete(ws.playerId);ws.room=null;
  if(ws.playerId===1){
    for(const other of room.players.values()){send(other.ws,{type:'hostleft'});other.ws.room=null;}
    rooms.delete(room.code);
  }else{
    broadcast(room,{type:'playerleft',id:ws.playerId});
    broadcast(room,{type:'roster',count:room.players.size});
    if(!room.players.size)rooms.delete(room.code);
  }
}
const mime={'index.html':'text/html; charset=utf-8','how-to-play.html':'text/html; charset=utf-8','game.js':'text/javascript; charset=utf-8','style.css':'text/css; charset=utf-8','favicon.svg':'image/svg+xml'};
const paths={'/':'index.html','/how-to-play':'how-to-play.html','/game.js':'game.js','/style.css':'style.css','/favicon.svg':'favicon.svg','/images/stages/stage-1.webp':'images/stages/stage-1.webp','/images/stages/stage-2.webp':'images/stages/stage-2.webp','/images/stages/stage-3.webp':'images/stages/stage-3.webp','/images/stages/stage-4.webp':'images/stages/stage-4.webp','/images/stages/stage-artwork.webp':'images/stages/stage-artwork.webp','/images/stages/stage-overview.webp':'images/stages/stage-overview.webp','/videos/objectives/Collecting%20cores.mp4':'videos/objectives/Collecting cores.mp4','/videos/objectives/Rescue%20help.mp4':'videos/objectives/Rescue help.mp4','/videos/objectives/Relay%20activate.mp4':'videos/objectives/Relay activate.mp4','/videos/objectives/Exit%20at%20elevator.mp4':'videos/objectives/Exit at elevator.mp4'};
const server=http.createServer(async(req,res)=>{
  const pathname=new URL(req.url,'http://localhost').pathname;
  if(pathname==='/health'){
    res.writeHead(200,{'content-type':'application/json; charset=utf-8','cache-control':'no-store'});
    res.end(JSON.stringify({status:'ok',rooms:rooms.size}));return;
  }
  const file=paths[pathname];
  if(!file){res.writeHead(404);res.end('Not found');return;}
  try{
    const buffer=await readFile(new URL(file,import.meta.url));
    const isVideo=file.endsWith('.mp4');
    const headers={'content-type':mime[file]||(isVideo?'video/mp4':file.endsWith('.webp')?'image/webp':'application/octet-stream'),'cache-control':'no-store','x-content-type-options':'nosniff'};
    if(isVideo){
      headers['accept-ranges']='bytes';
      const range=req.headers.range;
      if(range){
        const match=/^bytes=(\\d*)-(\\d*)$/.exec(range);
        if(!match){res.writeHead(416,{'content-range':`bytes */${buffer.length}`});res.end();return;}
        let start=match[1]?Number(match[1]):0;
        let end=match[2]?Number(match[2]):buffer.length-1;
        if(!match[1]&&match[2]){const suffix=Number(match[2]);start=Math.max(0,buffer.length-suffix);end=buffer.length-1;}
        if(!Number.isSafeInteger(start)||!Number.isSafeInteger(end)||start<0||start>=buffer.length||end<start){res.writeHead(416,{'content-range':`bytes */${buffer.length}`});res.end();return;}
        end=Math.min(end,buffer.length-1);
        headers['content-range']=`bytes ${start}-${end}/${buffer.length}`;
        headers['content-length']=String(end-start+1);
        res.writeHead(206,headers);res.end(buffer.subarray(start,end+1));return;
      }
    }
    headers['content-length']=String(buffer.length);
    res.writeHead(200,headers);
    res.end(buffer);
  }catch(e){res.writeHead(500);res.end('Failed to load game asset');}
});
const wss=new WebSocketServer({server,maxPayload:512*1024});
wss.on('connection',(ws,req)=>{
  const origin=req.headers.origin;
  if(origin){try{if(new URL(origin).host!==req.headers.host){ws.close(1008,'Origin disallowed');return;}}catch{ws.close(1008);return;}}
  let lastInput=0,lastSnapshot=0;
  ws.on('message',raw=>{
    let msg;try{msg=JSON.parse(raw.toString());}catch{return;}
    if(!msg||typeof msg!=='object'||typeof msg.type!=='string')return;
    // Keep latency measurement tiny and independent of host game frames.
    if(msg.type==='ping'&&typeof msg.at==='number'&&Number.isFinite(msg.at)){
      send(ws,{type:'pong',at:msg.at});return;
    }
    if(msg.type==='create'&&!ws.room){
      const room={code:makeCode(),players:new Map(),lastSnapshot:null};rooms.set(room.code,room);join(ws,room);return;
    }
    if(msg.type==='join'&&!ws.room){
      if(typeof msg.code!=='string'||!/^[0-9A-F]{6}$/.test(msg.code))return send(ws,{type:'error',message:'Invalid room code'});
      join(ws,rooms.get(msg.code));return;
    }
    const room=ws.room;if(!room)return;
    if(msg.type==='input'&&ws.playerId===2){
      if(Date.now()-lastInput<25)return;lastInput=Date.now();
      const keys=msg.keys;
      if(!keys||typeof keys!=='object')return;
      const safe={};
      for(const key of ['up','down','left','right'])safe[key]=keys[key]===true;
      const joystick=msg.joystick;
      const jx=typeof joystick?.x==='number'&&Number.isFinite(joystick.x)?Math.max(-1,Math.min(1,joystick.x)):0;
      const jy=typeof joystick?.y==='number'&&Number.isFinite(joystick.y)?Math.max(-1,Math.min(1,joystick.y)):0;
      send(room.players.get(1)?.ws,{type:'remoteInput',keys:safe,joystick:{x:jx,y:jy},pos:safeVector(msg.pos)});
    }else if(msg.type==='role'&&ws.playerId===2){
      if(msg.role==='medic'||msg.role==='scout')send(room.players.get(1)?.ws,{type:'remoteRole',role:msg.role});
    }else if(msg.type==='action'&&ws.playerId===2){
      if(['dash','interact','decoy','ability'].includes(msg.name))
        send(room.players.get(1)?.ws,{type:'remoteAction',name:msg.name,pos:safeVector(msg.pos),direction:safeVector(msg.direction)});
    }else if(msg.type==='snapshot'&&ws.playerId===1){
      if(Date.now()-lastSnapshot<40)return;lastSnapshot=Date.now();
      if(!msg.snapshot||typeof msg.snapshot!=='object')return;
      // Keep one complete snapshot for players joining an active room.
      // Real-time packets omit the static maze to save internet bandwidth.
      if(Array.isArray(msg.snapshot.grid)&&Array.isArray(msg.snapshot.cells)){
        room.lastSnapshot=msg.snapshot;
      }else if(room.lastSnapshot&&room.lastSnapshot.levelIndex===msg.snapshot.levelIndex){
        room.lastSnapshot={...room.lastSnapshot,...msg.snapshot};
      }
      const guest=room.players.get(2)?.ws;
      // Never queue a long tail of stale frames on a slow connection.
      // The next snapshot will contain the latest positions.
      if(guest?.readyState===WebSocket.OPEN&&guest.bufferedAmount<192*1024)
        send(guest,{type:'snapshot',snapshot:msg.snapshot});
    }
  });
  ws.on('close',()=>leave(ws));ws.on('error',()=>leave(ws));
});
server.listen(PORT,HOST,()=>console.log('Last Light online room relay listening on '+HOST+':'+PORT));
