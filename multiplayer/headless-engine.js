// Server-authoritative adapter for the existing Last Light simulation.
// Uses the ORIGINAL game rules in a headless Node VM, not a second rewrite.
// The VM runs trusted repository code only; it is not an untrusted-code sandbox.
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

const original=readFileSync(new URL('./game.js',import.meta.url),'utf8');
const cut=original.indexOf('  // Simulation must not depend on requestAnimationFrame:');
if(cut<0)throw new Error('Game source marker missing: simulation bridge must be reviewed');

const bridge=`
  roomRole='host';
  let countdownRemaining=0;
  const safeKeys=(input={})=>({
    up:input.up===true,down:input.down===true,
    left:input.left===true,right:input.right===true
  });
  const safeStick=(value={})=>({
    x:Number.isFinite(value.x)?clamp(value.x,-1,1):0,
    y:Number.isFinite(value.y)?clamp(value.y,-1,1):0
  });
  const perform=(id,action,direction,touch=false,target=null)=>{
    if(state!=='playing')return;
    const run=()=>{
      if(action==='dash')dash(direction,touch);
      else if(action==='decoy')triggerDecoy();
      else if(action==='interact')interact();
      else if(action==='ability')activateAbility(target);
    };
    if(id===1)run();
    else if(id===2&&guestPlayer)asGuest(run);
    else if(id>=3&&id<=5)withExtra(id,run);
  };
  buildLevel(0);
  globalThis.__roomEngine={
    join(id){
      if(id===2&&!guestPlayer)newGuest();
      else if(id>=3&&id<=5&&!extraPlayers[id-3]){
        extraPlayers[id-3]=structuredClone(player);
        extraPlayers[id-3].slot=id;
        extraPlayers[id-3].abilityCharges=SKILL_MAX_CHARGES[extraControls[id-3].role];
        extraPlayers[id-3].x=1.5;extraPlayers[id-3].y=1.5;
        // A new slot must not inherit the host's temporary state or cooldowns.
        // This also holds if a fresh teammate is added after a host ability.
        extraPlayers[id-3].hp=MAX_HEARTS;
        extraPlayers[id-3].invincible=0;
        extraPlayers[id-3].phaseEchoCharge=0;
        extraPlayers[id-3].phaseEchoTime=0;
        extraPlayers[id-3].phaseEchoGranted=false;
        extraPlayers[id-3].bondedOn=null;
        extraPlayers[id-3].dashTime=0;
        extraPlayers[id-3].dashCooldown=0;
        extraPlayers[id-3].decoys=3;
        extraPlayers[id-3].decoyCooldown=0;
        extraPlayers[id-3].abilityCooldown=0;
        extraPlayers[id-3].abilityUseSerial=0;
        extraPlayers[id-3].phaseGuardTime=0;
        extraPlayers[id-3].invisibleTime=0;
        extraPlayers[id-3].ghostTrapped=0;
        extraPlayers[id-3].reviveProgress=0;
        extraPlayers[id-3].anchor=null;
        extraPlayers[id-3].trail=[];
      }
      roomCount=allPlayers().length;
    },
    leave(id){
      if(id===1){player.hp=0;player.disconnected=true;moveHeld=safeKeys();}
      else if(id===2){guestPlayer=null;remoteKeys=safeKeys();}
      else if(id>=3&&id<=5){
        extraPlayers[id-3]=null;
        extraControls[id-3].keys=safeKeys();
      }
      roomCount=allPlayers().length;
    },
    rejoinHost(){
      player.disconnected=false;
      if(player.hp<=0){player.hp=1;player.invincible=2.5;player.x=1.5;player.y=1.5;}
      roomCount=allPlayers().length;
    },
    // Temporary network loss keeps the ORIGINAL character object, hearts,
    // coordinates, role and cooldowns intact. Only inputs are reset.
    suspend(id){
      if(id===1){player.disconnected=true;moveHeld=safeKeys();joystickMove.x=0;joystickMove.y=0;}
      else if(id===2&&guestPlayer){
        guestPlayer.disconnected=true;
        remoteKeys=safeKeys();remoteStick={x:0,y:0};
      }else if(id>=3&&id<=5&&extraPlayers[id-3]){
        extraPlayers[id-3].disconnected=true;
        extraControls[id-3].keys=safeKeys();
        extraControls[id-3].stick={x:0,y:0};
      }
      roomCount=allPlayers().length;
    },
    resume(id){
      const character=id===1?player:id===2?guestPlayer:extraPlayers[id-3];
      if(!character)return false;
      character.disconnected=false;
      // A temporarily disconnected teammate receives the same rescue reward,
      // but never recharges a Phase Echo that was already consumed.
      if(echoAlly?.rescued&&character.hp>0&&!character.phaseEchoGranted){
        character.phaseEchoCharge=1;character.phaseEchoGranted=true;
      }
      // Do not heal or teleport a returning soul.
      character.dashTime=0;
      roomCount=allPlayers().length;
      return true;
    },
    role(id,value){
      const role=['scout','medic','invisibler','teleporter','illusioner','rewinder','anchor','symbiote'].includes(value)?value:'scout';
      if(id===1)classChoice=role;
      else if(id===2)guestClassChoice=role;
      else if(id>=3&&id<=5)extraControls[id-3].role=role;
    },
    start(){
      if(!['menu','dead','victory'].includes(state))return;
      runSeed=Math.floor(Math.random()*1000000);
      overallElapsed=0;developerSkipped=false;buildLevel(0);
      countdownRemaining=5;
      state='countdown';
    },
    next(){
      if(state!=='leveldone')return;
      buildLevel(levelIndex+1);state='playing';
    },
    restart(){if(state==='playing')buildLevel(levelIndex);},
    status(){return state;},
    countdownRemaining(){return state==='countdown'?countdownRemaining:0;},
    floorTimeStatus(){return {state,levelIndex,elapsed};},
    skip(fullStage=false){
      if(state==='playing'||state==='paused'||state==='leveldone')developerSkip(fullStage);
    },
    pause(){
      if(state==='playing'){
        state='paused';setOverlay('BREATHING ROOM','The room is paused until play resumes.','RESUME GAME');
      }else if(state==='paused')state='playing';
    },
    input(id,keys,stick){
      if(id===1){
        moveHeld=safeKeys(keys);
        const j=safeStick(stick);joystickMove.x=j.x;joystickMove.y=j.y;
      }else if(id===2&&guestPlayer){
        remoteKeys=safeKeys(keys);remoteStick=safeStick(stick);
      }else if(id>=3&&id<=5&&extraPlayers[id-3]){
        extraControls[id-3].keys=safeKeys(keys);
        extraControls[id-3].stick=safeStick(stick);
      }
    },
    action:perform,
    // Test-only hooks; never exposed as network commands.
    testRescueEcho(){
      if(!echoAlly||state!=='playing')return false;
      const original={x:player.x,y:player.y};
      player.x=echoAlly.x;player.y=echoAlly.y;
      interact();
      player.x=original.x;player.y=original.y;
      return echoAlly.rescued;
    },
    testApproachWall(id){
      const character=id===1?player:id===2?guestPlayer:extraPlayers[id-3];
      if(!character)return null;
      for(let y=2;y<ROWS-2;y++)for(let x=2;x<COLS-2;x++){
        if(!floorAt(x,y)||floorAt(x+1,y))continue;
        character.x=x+.5;character.y=y+.5;
        character.dashTime=0;character.ghostTrapped=0;
        return {x,y,wallX:x+1};
      }
      return null;
    },
    testPhaseInsideWall(id){
      const character=id===1?player:id===2?guestPlayer:extraPlayers[id-3];
      if(!character||character.phaseEchoTime<=0)return false;
      const point={x:2.5,y:2.5};
      // Find an actual solid interior tile rather than assuming maze layout.
      for(let y=1;y<ROWS-1;y++)for(let x=1;x<COLS-1;x++){
        if(!floorAt(x,y)){character.x=x+.5;character.y=y+.5;return true;}
      }
      return false;
    },
    // Only local regression tests may reposition an authoritative Hollow.
    // This helper is never exposed to WebSocket clients.
    testPlaceHollow(index,x,y,stun=100){
      const h=hollows[index];
      if(!h)return false;
      h.x=x;h.y=y;h.stunned=stun;h.dashTime=0;
      h.mode='patrol';h.target=null;h.path=[];h.repath=0;
      return true;
    },
    // Test-only hook: place the host on an actual emitted light ray and
    // verify that the authoritative Streetlight creates a visible shadow.
    testStreetlightShadow(){
      const lamp=hollows.find(h=>h.variant==='streetlight');
      if(!lamp)return false;
      lamp.streetPhase='shine';lamp.streetlightLightOn=true;
      lamp.streetTimer=10;lamp.lightRadius=7;lamp.lightRecalc=0;
      // The lamp's primary light is its radius/line-of-sight pool; mirror
      // geometry contains only reflected segments, not a 360-degree ray fan.
      let exposedPoint=null;
      for(let y=1;y<ROWS-1&&!exposedPoint;y++)for(let x=1;x<COLS-1;x++){
        const candidate={x:x+.5,y:y+.5};
        if(floorAt(x,y)&&Math.hypot(candidate.x-lamp.x,candidate.y-lamp.y)<=6&&
           streetlightLineClear(lamp,candidate)){exposedPoint=candidate;break;}
      }
      if(!exposedPoint)return false;
      player.x=exposedPoint.x;player.y=exposedPoint.y;
      streetlightShadows=[];lamp.streetShadowSpawned=false;
      updateStreetlight(lamp,2.05,allPlayers());
      return streetlightShadows.length>0;
    },
    // Local regression hook: verify each shadow expires after ten seconds.
    testStreetlightShadowExpiry(){
      if(!streetlightShadows.length)return false;
      updateStreetlightShadow(10.01);
      return streetlightShadows.length===0;
    },
    // Local regression hook: place the host on a Ghost Hollow and process contact.
    // This is never exposed as a WebSocket command.
    testGhostContact(){
      const ghost=hollows.find(h=>h.variant==='ghost');
      if(!ghost)return false;
      player.x=ghost.x;player.y=ghost.y;
      player.invincible=0;player.dashTime=0;
      checkGhostContact();
      return player.ghostTrapped>0;
    },
    // Used only by local/CI engine tests. There is no WebSocket command for it.
    testHit(id){
      const hit=()=>{player.invincible=0;player.dashTime=0;damage();};
      if(id===1)hit();
      else if(id===2&&guestPlayer)asGuest(hit);
      else if(id>=3&&id<=5)withExtra(id,hit);
    },
    tick(dt){
      frameIndex++;
      const step=Math.min(.05,Math.max(0,dt));
      if(state==='countdown'){
        countdownRemaining=Math.max(0,countdownRemaining-step);
        if(countdownRemaining<=0){
          // Holding movement before the countdown finishes must not give a
          // player a head start. Inputs arriving afterwards control movement.
          moveHeld=safeKeys();
          remoteKeys=safeKeys();
          joystickMove.x=0;joystickMove.y=0;
          for(const controls of extraControls){
            controls.keys=safeKeys();controls.stick={x:0,y:0};
          }
          state='playing';
        }
        return;
      }
      if(state==='playing')update(step);
    },
    snapshot(full){
      const value={
        state,levelIndex,runSeed,elapsed,overallElapsed,clock,alertLevel,
        countdownRemaining:state==='countdown'?countdownRemaining:0,
        player,guestPlayer,players:[player.disconnected?null:player,guestPlayer?.disconnected?null:guestPlayer,...extraPlayers.map(p=>p?.disconnected?null:p)],
        playerRoles:[classChoice,guestClassChoice,...extraControls.map(c=>c.role)],
        cores,relay,exit,decoys,illusions,noiseEvents,skillWaves,survivor,technician,echoAlly,sentinelAlly,
        classChoice,guestClassChoice,
        hollows:hollows.map(h=>({
          x:h.x,y:h.y,angle:h.angle,variant:h.variant,
          mode:h.mode,stunned:h.stunned,wobble:h.wobble,dashTime:h.dashTime,
          invisibilityCycle:h.invisibilityCycle,
          // Stage IV lighting is calculated by the authoritative simulation.
          // Include its live state so clients can render the lamp and its rays.
          streetPhase:h.streetPhase,streetTimer:h.streetTimer,
          streetlightLightOn:h.streetlightLightOn,lightRadius:h.lightRadius,
          // Ray geometry changes more slowly than player positions. Send it
          // on full snapshots and every sixth simulation frame (5 Hz), not
          // in every 15 Hz room snapshot.
          lightSegments:full||frameIndex%6===0?h.lightSegments:undefined,
          lightRecalc:h.lightRecalc,
          streetTargetSlot:h.streetTargetSlot,
          // Prism firing state must reach every client so its core flash is visible.
          prismBurstRemaining:h.prismBurstRemaining,
          prismFlashTimer:h.prismFlashTimer
        })),
        streetlightShadows,prismShots,prismFields,
        overlay:{title:ui.title.textContent,text:ui.text.textContent}
      };
      if(full){
        value.grid=grid;value.cells=cells;value.roomTiles=[...roomTiles];
      }
      return value;
    }
  };
})();`;
// In the headless simulation, every action runs locally in the room engine.
// The browser-only guestAction hook must never send WebSocket messages.
const codeText=original.slice(0,cut)
  .replace('function guestAction(name,touch=false,target=null){','function guestAction(name,touch=false,target=null){return false;')
  .replace("function developerSkip(fullStage=false){if(roomRole==='host'){sendRoom({type:'skip',fullStage});return;}","function developerSkip(fullStage=false){")
  +bridge;
const fakeElement=()=>({
  textContent:'',dataset:{},getContext:()=>({}),children:[{textContent:''},{textContent:''}],
  firstChild:{textContent:''},
  classList:{add(){},remove(){},toggle(){},contains(){return false;}},
  style:{setProperty(){},getPropertyValue(){return '';}},
  setAttribute(){},addEventListener(){},querySelector(){return fakeElement();}
});
const fakeDocument={
  querySelector:()=>fakeElement(),
  querySelectorAll:()=>[],
  createElement:()=>({getContext:()=>({}),width:992,height:672})
};
export function createRoomEngine(){
  const profileStats=new Map();
  const profileGauges=new Map();
  let profileWindowTicks=0;
  const context={
    document:fakeDocument,window:{},
    localStorage:{getItem:()=>null,setItem(){}},
    performance:{now:()=>globalThis.performance.now()},
     __roomProfile:(name,elapsed)=>{const metric=profileStats.get(name)||{calls:0,totalMs:0,maxMs:0};metric.calls++;metric.totalMs+=elapsed;metric.maxMs=Math.max(metric.maxMs,elapsed);profileStats.set(name,metric);},
     __roomProfileGauge:(name,value)=>{const metric=profileGauges.get(name)||{samples:0,total:0,max:0,last:0};metric.samples++;metric.total+=value;metric.max=Math.max(metric.max,value);metric.last=value;profileGauges.set(name,metric);},
    setTimeout:()=>0,clearTimeout(){},
    console,Math,Date,Number,String,Boolean,JSON,Array,Object,Set,Map,
    structuredClone,
  };
  runInNewContext(codeText,context,{filename:'headless-original-game.js',timeout:4000});
  const engine=context.__roomEngine;
  const originalTick=engine.tick.bind(engine);
  engine.tick=(dt)=>{
    profileStats.clear();
    try{return originalTick(dt);}
    finally{
      for(const [name,metric] of profileStats){
        if(metric.totalMs>=5)console.warn('[engine-profile-total] '+name+
          ' calls='+metric.calls+' totalMs='+metric.totalMs.toFixed(2)+
          ' maxMs='+metric.maxMs.toFixed(2));
      }
      if(++profileWindowTicks>=300){
        for(const [name,metric] of profileGauges){
          console.log('[engine-profile-gauge] '+name+' samples='+metric.samples+
            ' avg='+ (metric.total/metric.samples).toFixed(2)+
            ' max='+metric.max+' last='+metric.last);
        }
        profileGauges.clear();
        profileWindowTicks=0;
      }
    }
  };
  return engine;
}
