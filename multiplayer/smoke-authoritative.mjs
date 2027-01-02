import assert from 'node:assert/strict';
import { createRoomEngine } from './headless-engine.js';

// Rewinder maintains a server-only timeline and returns exactly one
// character to its three-seconds-ago position without healing.
function makeRewindRoom(){
  const room=createRoomEngine();
  room.role(1,'rewinder');room.start();
  for(let i=0;i<155;i++)room.tick(.033);
  const snap=room.snapshot(true),p=snap.player;
  for(let y=0;y<snap.grid.length;y++)
    for(let x=0;x<snap.grid[y].length;x++)
      snap.grid[y][x]=y===3&&x>=1&&x<=24?0:1;
  for(let i=0;i<snap.hollows.length;i++)room.testPlaceHollow(i,25,15,100);
  p.x=2.5;p.y=3.5;p.hp=2;p.invincible=100;
  return {room,snap,p};
}
{
  const {room,p}=makeRewindRoom();
  room.input(1,{right:true},{x:0,y:0});
  for(let i=0;i<20;i++)room.tick(.033);
  const oldX=p.x;
  for(let i=0;i<91;i++)room.tick(.033);
  const before=p.x;
  assert(before>oldX+5,'Player must have moved after recorded position');
  assert.equal(room.snapshot(false).playerRoles[0],'rewinder');
  room.input(1,{}, {x:0,y:0});
  room.action(1,'ability',null,false,{kind:'player',slot:1});
  assert(Math.abs(p.x-oldX)<.5,'Targeted Rewinder must return the selected player to their 3-seconds-ago position');
  assert.equal(p.y,3.5,'Rewind should preserve recorded row');
  assert.equal(p.hp,2,'Rewinding must not restore health');
  assert(p.abilityCooldown>12&&p.abilityCooldown<=13,'Rewind starts its 13s sequential recharge');
  assert.equal(p.abilityCharges,1,'First rewind consumes one of two charges');
  room.action(1,'ability',null,false,{kind:'player',slot:1});
  assert.equal(p.abilityCharges,0,'Second valid rewind consumes the remaining charge');
  assert(p.abilityCooldown>12,'Second charge queues behind the first recharge');
}
{
  const {room,p,snap}=makeRewindRoom();
  room.input(1,{right:true},{x:0,y:0});
  for(let i=0;i<20;i++)room.tick(.033);
  const oldX=p.x;
  for(let i=0;i<91;i++)room.tick(.033);
  room.input(1,{}, {x:0,y:0});
  // Current rule: Rewinder restores the actual recorded position even
  // when a Hollow occupies it, and grants the player 2s protection.
  room.testPlaceHollow(0,oldX,3.5,100);
  room.action(1,'ability',null,false,{kind:'player',slot:1});
  assert(Math.abs(p.x-oldX)<.5,'Rewinder returns to recorded location despite Hollow overlap');
  assert.equal(p.y,3.5,'Rewind preserves the recorded row');
  assert(p.invincible>=2,'Rewound player receives two seconds of protection');
  assert.equal(p.hp,2,'Rewinding cannot heal');
}
{
  const room=createRoomEngine();
  for(let id=2;id<=5;id++)room.join(id);
  for(let id=1;id<=5;id++)room.role(id,'rewinder');
  room.start();
  for(let i=0;i<155;i++)room.tick(.033);
  const snap=room.snapshot(false);
  assert.deepEqual(Array.from(snap.playerRoles),Array(5).fill('rewinder'),
    'All five player slots must support Rewinder role selection');
  for(const p of snap.players)p.invincible=100;
  room.action(4,'ability',null,false,{kind:'player',slot:4});
  assert(snap.players[3].abilityCooldown>12,'Fourth player can rewind using explicit target');
  assert.equal(snap.players[0].abilityCooldown,0,'Other player cooldown unaffected');
  assert.equal(snap.players[4].abilityCooldown,0,'Fifth player cooldown unaffected');
  assert(!Object.hasOwn(snap.players[3],'rewindHistory'),
    'History must never be attached to network player snapshots');
}

// Illusioner spawns exactly one independent, invincible moving Phantom
// Double. Hollows must prioritize it over living players until it expires.
{
  const room=createRoomEngine();
  room.role(1,'illusioner');room.start();
  for(let i=0;i<155;i++)room.tick(.033);
  const snap=room.snapshot(true),p=snap.player;
  p.invincible=100;
  const h=snap.hollows[0];
  p.x=h.x;p.y=h.y;p.facing={x:1,y:0};
  const hp=p.hp;
  room.action(1,'ability');
  let state=room.snapshot(false);
  assert.equal(state.playerRoles[0],'illusioner','Illusioner is selectable');
  assert.equal(state.illusions.length,1,'Phantom Double must spawn once');
  assert.equal(state.illusions[0].life,5,'Phantom lasts five seconds');
  assert(state.player.abilityCooldown>19&&state.player.abilityCooldown<=20,'Phantom begins 20s sequential recharge');
  assert.equal(state.illusions[0].ownerSlot,1,'Phantom has its caster slot');
  const initial={x:state.illusions[0].x,y:state.illusions[0].y};
  room.action(1,'ability');
  assert.equal(room.snapshot(false).illusions.length,2,'Illusioner can use second independent charge');
  room.tick(.033);
  state=room.snapshot(false);
  assert(state.illusions[0].life<5,'Phantom duration must tick down');
  // A Phantom may turn or reverse at a dead end. Verify bounded movement
  // rather than assuming every randomly generated corridor runs east.
  const phantomStep=Math.hypot(state.illusions[0].x-initial.x,state.illusions[0].y-initial.y);
  assert(phantomStep>.001&&phantomStep<=3.5*.033+.001,
    'Phantom must travel at its configured speed without teleporting');
  assert(state.hollows.some(ghost=>ghost.mode==='illusion'),
    'Nearby Hollows must chase an illusion rather than a real survivor');
  assert.equal(p.hp,hp,'Hollow contact with a phantom does not injure its owner');
  for(let i=0;i<155;i++)room.tick(.033);
  state=room.snapshot(false);
  assert.equal(state.illusions.length,0,'Both Phantoms expire after five seconds');
  assert(!state.hollows.some(ghost=>ghost.mode==='illusion'),
    'Hollows must abandon expired phantoms');
}
{
  const room=createRoomEngine();
  for(let id=2;id<=5;id++)room.join(id);
  for(let id=1;id<=5;id++)room.role(id,'illusioner');
  room.start();
  for(let i=0;i<155;i++)room.tick(.033);
  const snap=room.snapshot(false);
  for(const p of snap.players){p.invincible=100;}
  assert.deepEqual(Array.from(snap.playerRoles),Array(5).fill('illusioner'),
    'Illusioner selectable for every multiplayer slot');
  room.action(4,'ability');
  const phantoms=room.snapshot(false).illusions;
  assert.equal(phantoms.length,1,'Fourth player creates one phantom');
  assert.equal(phantoms[0].ownerSlot,4,'Fourth player phantom has correct owner');
  room.action(5,'ability');
  const combined=room.snapshot(false).illusions;
  assert.equal(combined.length,2,'Teammates can each have their own phantom');
  assert.deepEqual(Array.from(combined,p=>p.ownerSlot),[4,5],
    'Each illusion belongs to the correct teammate');
}
{
  const room=createRoomEngine();
  room.role(1,'illusioner');room.start();
  for(let i=0;i<155;i++)room.tick(.033);
  const snap=room.snapshot(true),p=snap.player;
  // A right-angle maze corridor: the phantom must walk forward,
  // then turn down when the corridor bends instead of stopping.
  for(let y=0;y<snap.grid.length;y++)
    for(let x=0;x<snap.grid[y].length;x++)
      snap.grid[y][x]=(y===3&&x>=1&&x<=4)||(x===4&&y>=3&&y<=8)?0:1;
  p.x=2.5;p.y=3.5;p.facing={x:1,y:0};p.invincible=100;
  room.action(1,'ability');
  for(let i=0;i<38;i++)room.tick(.033);
  const phantom=room.snapshot(false).illusions[0];
  assert(phantom,'Phantom stays active after reaching a corner');
  assert(phantom.x>4.4&&phantom.x<4.6,
    'Phantom must align with the corner and turn instead of moving through the wall');
  assert(phantom.y>3.7,
    'Phantom must turn down into the side passage at a corner');
  assert(phantom.life>3,'Phantom remains active for its five-second duration');
  assert.equal(snap.grid[Math.floor(phantom.y)][Math.floor(phantom.x)],0,
    'Phantom must stay on walkable maze tiles');
}

{
  const room=createRoomEngine();
  room.role(1,'illusioner');room.start();
  for(let i=0;i<155;i++)room.tick(.033);
  const snap=room.snapshot(true),p=snap.player;
  for(let y=0;y<snap.grid.length;y++)
    for(let x=0;x<snap.grid[y].length;x++)
      snap.grid[y][x]=y===3&&x>=1&&x<=3?0:1;
  p.x=2.5;p.y=3.5;p.facing={x:1,y:0};p.invincible=100;
  room.action(1,'ability');
  for(let i=0;i<40;i++)room.tick(.033);
  const phantom=room.snapshot(false).illusions[0];
  assert(phantom,'Phantom stays alive after reaching a dead end');
  assert(phantom.x<3.5,'Phantom turns around at a dead end');
  assert(phantom.life>3,'Dead end does not shorten phantom duration');
}

// Teleporter: Phase Guard lasts 16 seconds, protects exactly one hit,
// and phases through walls while landing on a safe tile within three cells.
function makeTeleporterRoom(){
  const room=createRoomEngine();
  room.role(1,'teleporter');
  room.start();
  for(let i=0;i<155;i++)room.tick(.033);
  return room;
}
{
  const room=makeTeleporterRoom(),state=room.snapshot(true),p=state.player;
  // Clear a safe horizontal lane and place the caster at its start.
  for(let y=0;y<state.grid.length;y++)
    for(let x=0;x<state.grid[y].length;x++)
      state.grid[y][x]=x>=1&&x<=8&&y===3?0:1;
  p.x=2.5;p.y=3.5;p.facing={x:1,y:0};
  for(let i=0;i<state.hollows.length;i++)room.testPlaceHollow(i,20,15,100);
  room.action(1,'ability');
  assert.equal(p.phaseGuardTime,16,'Phase Guard must last 16 seconds');
  assert(p.abilityCooldown>15&&p.abilityCooldown<=16,'Phase Guard begins 16s cooldown');
  const hp=p.hp;
  room.testHit(1);
  assert.equal(p.hp,hp,'Phase Guard must block the triggering damage');
  assert.equal(p.phaseGuardTime,0,'Phase Guard is consumed by first hit');
  assert(p.x>6.3&&p.x<=6.51,'A clear path teleports forward four cells');
  assert.equal(p.y,3.5,'A straight teleport must preserve the row');
  assert(p.invincible>0,'Landing grants short collision grace');
  assert(p.abilityCooldown>0,'Using protection does not reset cooldown');
}
{
  const room=makeTeleporterRoom(),state=room.snapshot(true),p=state.player;
  for(let y=0;y<state.grid.length;y++)
    for(let x=0;x<state.grid[y].length;x++)
      state.grid[y][x]=x>=1&&x<=4&&y>=2&&y<=5?0:1;
  // A wall lies between the player and the landing tile.
  // Teleport must cross it rather than stopping before it.
  state.grid[3][3]=1;
  p.x=2.5;p.y=3.5;p.facing={x:1,y:0};
  for(let i=0;i<state.hollows.length;i++)room.testPlaceHollow(i,20,15,100);
  room.action(1,'ability');const hp=p.hp;
  room.testHit(1);
  assert.equal(p.hp,hp,'Wall-blocked shield still prevents damage');
  assert.equal(state.grid[Math.floor(p.y)][Math.floor(p.x)],0,
    'Wall-crossing teleport must end on a walkable tile');
  assert(Math.hypot(p.x-2.5,p.y-3.5)<=3.15,
    'Alternate landing must remain within three cells');
  assert(p.x>3.5,
    'Teleport should cross the intervening wall and land beyond it');
}
{
  const room=makeTeleporterRoom(),state=room.snapshot(true),p=state.player;
  for(let y=0;y<state.grid.length;y++)
    for(let x=0;x<state.grid[y].length;x++)
      state.grid[y][x]=x===2&&y===3?0:1;
  p.x=2.5;p.y=3.5;p.facing={x:1,y:0};
  for(let i=0;i<state.hollows.length;i++)room.testPlaceHollow(i,20,15,100);
  room.action(1,'ability');
  const hp=p.hp;
  room.testHit(1);
  assert.equal(p.hp,hp,'Blocked destination still protects from damage');
  assert.equal(state.grid[Math.floor(p.y)][Math.floor(p.x)],0,
    'Fallback destination must land on walkable ground');
  assert(p.x===2.5&&p.y===3.5,
    'With no safe landing within three cells, remain at origin');
}
{
  const room=makeTeleporterRoom(),state=room.snapshot(true),p=state.player;
  for(let y=0;y<state.grid.length;y++)
    for(let x=0;x<state.grid[y].length;x++)
      state.grid[y][x]=x===2&&y===3?0:x===5&&y===3?0:1;
  p.x=2.5;p.y=3.5;p.facing={x:1,y:0};
  for(let i=0;i<state.hollows.length;i++)room.testPlaceHollow(i,20,15,100);
  room.action(1,'ability');room.testHit(1);
  assert.equal(p.x,5.5,'Teleport can cross a sealed wall to reach a clear destination');
  assert.equal(p.y,3.5,'Phase teleport keeps the intended heading');
}
{
  const room=makeTeleporterRoom(),p=room.snapshot(false).player;
  room.action(1,'ability');
  for(let i=0;i<500;i++)room.tick(.033);
  assert.equal(p.phaseGuardTime,0,'Unused shield must expire after 16 seconds');
  assert.equal(p.abilityCooldown,0,'The 16-second skill cooldown expires with the unused shield');
}
{
  const room=createRoomEngine();
  for(let id=2;id<=5;id++)room.join(id);
  for(let id=1;id<=5;id++)room.role(id,'teleporter');
  room.start();
  for(let i=0;i<155;i++)room.tick(.033);
  assert.deepEqual(Array.from(room.snapshot(false).playerRoles),Array(5).fill('teleporter'),
    'Teleporter must be selectable for every multiplayer slot');
  room.action(4,'ability');
  const players=room.snapshot(false).players;
  assert.equal(players[3].phaseGuardTime,16,'Fourth player can activate Phase Guard');
  assert.equal(players[0].phaseGuardTime||0,0,'Shield must not cover teammates');
  assert.equal(players[4].phaseGuardTime||0,0,'Fifth player stays unshielded');
}

// Vanish is owned by the authoritative simulation. It affects only the
// caster, expires after four seconds, and prevents Hollows selecting them.
{
  const room=createRoomEngine();
  room.role(1,'invisibler');
  room.start();
  for(let i=0;i<155;i++)room.tick(.033);
  const active=room.snapshot(false);
  const caster=active.player;
  assert.equal(active.playerRoles[0],'invisibler');
  room.action(1,'ability');
  assert.equal(caster.invisibleTime,4,'Vanish lasts exactly four seconds');
  assert(caster.abilityCooldown>13&&caster.abilityCooldown<=14,'Vanish begins 14s cooldown');
  assert.equal(caster.hp,9,'Vanish does not heal the caster');
  room.action(1,'ability');
  assert.equal(caster.invisibleTime,4,'Cannot refresh invisibility on cooldown');
  for(let i=0;i<29;i++)room.tick(.033);
  assert(caster.invisibleTime>2.9&&caster.invisibleTime<3.1,
    'Four-second Vanish timer must advance using game simulation time');
  assert.equal(room.snapshot(false).hollows.filter(h=>h.mode==='chase').length,0,
    'A solo invisible player cannot be acquired as a Hollow chase target');
  for(let i=0;i<95;i++)room.tick(.033);
  assert.equal(caster.invisibleTime,0,'Vanish must end automatically after four seconds');
  assert(caster.abilityCooldown>0,'Cooldown continues after Vanish expires');
}
{
  const room=createRoomEngine();
  room.join(2);room.join(3);room.join(4);room.join(5);
  for(let id=1;id<=5;id++)room.role(id,'invisibler');
  room.start();
  for(let i=0;i<155;i++)room.tick(.033);
  assert.deepEqual(Array.from(room.snapshot(false).playerRoles),Array(5).fill('invisibler'),
    'Invisibler can be selected by every multiplayer slot');
  room.action(4,'ability');
  const players=room.snapshot(false).players;
  assert.equal(players[3].invisibleTime,4,'Fourth player can activate Vanish');
  assert.equal(players[0].invisibleTime||0,0,'Vanish does not apply to teammates');
  assert.equal(players[4].invisibleTime||0,0,'Fifth player remains visible');
}
// Medic heals the caster first, then exactly one random injured teammate
// within 5.5 cells. Failed heals must not consume the skill cooldown.
function readyMedicRoom(){
  const room=createRoomEngine();
  room.join(2);room.join(3);room.join(4);room.join(5);
  room.role(2,'medic');room.start();
  for(let i=0;i<155;i++)room.tick(.033);
  const players=room.snapshot(false).players;
  for(const p of players){p.x=3.5;p.y=3.5;p.invincible=100;}
  return {room,players};
}
{
  const {room,players}=readyMedicRoom();
  players[1].hp=2;players[0].hp=1;players[2].hp=2;
  room.action(2,'ability');
  assert.equal(players[1].hp,3,'Medic must heal themselves before teammates');
  assert.equal(players[0].hp,1,'Self-heal must not also heal a teammate');
  assert.equal(players[2].hp,2,'One activation must heal exactly one heart');
  assert(players[1].abilityCooldown>0,'Successful self-heal consumes cooldown');
}
{
  const {room,players}=readyMedicRoom();
  players[0].hp=2;players[2].hp=1;players[3].hp=2;
  players[4].hp=2;players[4].x=100;players[4].y=100;
  room.action(2,'ability');
  const newlyHealed=[players[0],players[2],players[3]].filter((p,i)=>
    p.hp>[2,1,2][i]);
  assert.equal(newlyHealed.length,1,'Only one injured teammate may be healed');
  assert.equal(players[1].hp,9,'Healthy Medic stays at full health');
  assert.equal(players[4].hp,2,'Out-of-range teammate must not be healed');
  assert(players[1].abilityCooldown>0,'Healing teammate consumes cooldown');
}
{
  const {room,players}=readyMedicRoom();
  players[0].hp=2;players[0].x=100;
  players[2].hp=0;
  room.action(2,'ability');
  assert.equal(players[0].hp,2,'Out-of-range teammate is unchanged');
  assert.equal(players[2].hp,0,'Medic skill must not revive downed players');
  assert.equal(players[1].abilityCooldown,0,'Failed heal must not consume cooldown');
  players[0].x=3.5;
  room.action(2,'ability');
  assert.equal(players[0].hp,3,'Medic can heal after an unsuccessful attempt');
}

// Symbiote remains untargetable to support skills only while attached.
// Existing Anchor marks may still return to a Symbiote after attachment.
function makeSymbioteSupportRoom(role){
  const room=createRoomEngine();
  room.join(2);room.join(3);
  room.role(1,role);room.role(2,'symbiote');room.role(3,'scout');
  room.start();
  for(let i=0;i<155;i++)room.tick(.033);
  const players=room.snapshot(false).players;
  for(const p of players.filter(Boolean)){p.x=1.5;p.y=1.5;p.invincible=100;}
  return {room,players};
}
{
  const {room,players}=makeSymbioteSupportRoom('anchor');
  room.action(2,'ability',null,false,{kind:'player',slot:3});
  assert.equal(players[1].bondedOn,3,'Symbiote attaches to their carrier');
  room.action(1,'ability',null,false,{kind:'player',slot:2});
  assert.equal(players[0].anchor,null,'Attached Symbiote cannot receive a new Anchor mark');
  room.action(2,'ability');
  assert.equal(players[1].bondedOn,null,'Emerging immediately clears attached state');
  room.action(1,'ability',null,false,{kind:'player',slot:2});
  assert.equal(players[0].anchor?.slot,2,'Emerged Symbiote can be marked by Anchor');
  room.action(1,'ability');
  assert.equal(players[0].anchor,null,'Anchor can teleport back to emerged teammate');
}
{
  const {room,players}=makeSymbioteSupportRoom('anchor');
  room.action(1,'ability',null,false,{kind:'player',slot:2});
  assert.equal(players[0].anchor?.slot,2,'Mark the Symbiote before they attach');
  room.action(2,'ability',null,false,{kind:'player',slot:3});
  assert.equal(players[1].bondedOn,3);
  room.action(1,'ability');
  assert.equal(players[0].anchor,null,
    'An existing Anchor mark can still return while its Symbiote is attached');
}
{
  const {room,players}=makeSymbioteSupportRoom('rewinder');
  room.action(2,'ability',null,false,{kind:'player',slot:3});
  room.action(1,'ability',null,false,{kind:'player',slot:2});
  assert.equal(players[0].abilityCharges,2,
    'Rewinder must not consume a charge targeting an attached Symbiote');
  room.action(2,'ability');
  room.action(1,'ability',null,false,{kind:'player',slot:2});
  assert.equal(players[0].abilityCharges,1,
    'Rewinder can target a Symbiote after emergence');
}
{
  const {room,players}=makeSymbioteSupportRoom('medic');
  players[1].hp=2;
  room.action(2,'ability',null,false,{kind:'player',slot:3});
  room.action(1,'ability');
  assert.equal(players[1].hp,2,'Medic cannot heal attached Symbiote');
  assert.equal(players[0].abilityCharges,2,'Failed Medic heal does not use a charge');
  room.action(2,'ability');
  room.action(1,'ability');
  assert.equal(players[1].hp,3,'Medic can heal Symbiote after emergence');
}

// Stage III contains only standard, invisible, and wall-phasing Ghost Hollows.
{
  const room=createRoomEngine();
  room.join(2);
  room.start();
  for(let i=0;i<155;i++)room.tick(.033);
  room.skip(true);room.skip(true);
  const state=room.snapshot(true);
  assert.equal(state.levelIndex,7);
  const counts={};
  for(const h of state.hollows)counts[h.variant]=(counts[h.variant]||0)+1;
  assert.deepEqual(Object.keys(counts).sort(),['ghost','invisible','standard']);
  assert.equal(counts.standard,1);
  assert.equal(counts.invisible,6);
  assert.equal(counts.ghost,18);
  assert(!state.hollows.some(h=>h.variant==='hunter'||h.variant==='dasher'));
  const invisibleIndex=state.hollows.findIndex(h=>h.variant==='invisible');
  const initialCycle=state.hollows[invisibleIndex].invisibilityCycle;
  assert(Number.isFinite(initialCycle)&&initialCycle>=0&&initialCycle<6,
    'Multiplayer snapshots must include the Invisible Hollow visibility cycle');
  for(let i=0;i<110;i++)room.tick(.033);
  const laterCycle=room.snapshot(false).hollows[invisibleIndex].invisibilityCycle;
  assert(Number.isFinite(laterCycle)&&laterCycle>=0&&laterCycle<6,
    'Visibility timer remains available in later multiplayer snapshots');
  const cycleElapsed=(laterCycle-initialCycle+6)%6;
  assert(Math.abs(cycleElapsed-3.63)<.05,
    'Invisible Hollow changes its visibility phase on the authoritative server');
  const ghostIndex=state.hollows.findIndex(h=>h.variant==='ghost');
  assert(ghostIndex>=0,'Stage III spawns ghosts');
  // Engine snapshots copy enemy objects, so read the position anew after ticking.
  for(let i=0;i<state.hollows.length;i++){
    if(i!==ghostIndex)room.testPlaceHollow(i,48.5,38.5,999);
  }
  room.tick(.033);
  const ghost=room.snapshot(true).hollows[ghostIndex];
  const startX=ghost.x,startY=ghost.y;
  const victim=state.players[0],rescuer=state.players[1];
  victim.invincible=100; // Ghost contact must bypass the player's invincible state.
  victim.x=ghost.x;victim.y=ghost.y;
  rescuer.x=1.5;rescuer.y=1.5;rescuer.invincible=100;
  room.tick(.033);
  assert.equal(victim.ghostTrapped,30,'Ghost touch freezes a survivor for 30 seconds');
  assert.equal(victim.hp,9,'Ghost contact does not immediately take a heart');
  assert(victim.invincible>0,'Ghost curse is effective even with active invincibility');
  room.input(1,{right:true},{x:0,y:0});
  const beforeX=victim.x,beforeY=victim.y;
  room.tick(.033);
  assert.equal(victim.x,beforeX,'Trapped survivor cannot move horizontally');
  assert.equal(victim.y,beforeY,'Trapped survivor cannot move vertically');
  assert(victim.ghostTrapped<30,'Ghost curse progresses toward expiry');
  assert(!room.snapshot(true).hollows.some(h=>h.mode==='chase'&&h.chasedPlayer?.slot===1),
    'Other Hollows cannot keep targeting a Ghost-trapped player');
  const movedGhost=room.snapshot(true).hollows[ghostIndex];
  assert(movedGhost.x!==startX||movedGhost.y!==startY,'Ghost patrol keeps moving instead of chasing');
  rescuer.x=victim.x;rescuer.y=victim.y;
  room.action(2,'interact');
  assert.equal(victim.ghostTrapped,0,'Another player rescues frozen survivor using USE/E');
  assert(victim.invincible>0,'Ordinary Hollow damage protection remains after rescue');
  room.tick(.033);
  assert(victim.ghostTrapped>0,
    'Ghost can immediately freeze the rescued survivor again despite ordinary invincibility');
}
// A diagonal mobile dash must slide along an impassable wall instead of
// reversing direction or stopping on contact. Straight-on dashes still stop.
function testWallDash(direction,{touch=false,atWall=false}={}){
  const room=createRoomEngine();
  room.start();
  for(let i=0;i<155;i++)room.tick(.033);
  const map=room.snapshot(true);
  for(let y=0;y<map.grid.length;y++)
    for(let x=0;x<map.grid[y].length;x++)
      map.grid[y][x]=x===1&&y>=1&&y<=10?0:1;
  map.player.x=atWall?1.21:1.5;map.player.y=3.5;
  room.action(1,'dash',direction,touch);
  for(let i=0;i<3;i++)room.tick(.033);
  return room.snapshot(false).player;
}
const diagonalWallDash=testWallDash({x:-1,y:1});
assert(diagonalWallDash.y>3.65,
  'Diagonal dash against a vertical wall must keep moving along its free axis');
assert(diagonalWallDash.x>=1.20,
  'Diagonal dash must not go through the wall');
// Reproduce real phone movement: walking places the character at the
// 0.21-tile collision radius from a wall. DASH must preserve that clearance.
const contactDiagonalDash=testWallDash({x:-1,y:1},{touch:true,atWall:true});
assert(contactDiagonalDash.y>3.65,
  'Mobile diagonal dash must slide when already flush against a wall');
assert(contactDiagonalDash.x>=1.20,
  'Mobile dash must not cross a solid wall at zero gap');
const contactStraightDash=testWallDash({x:-1,y:0},{touch:true,atWall:true});
assert(Math.abs(contactStraightDash.y-3.5)<.001,
  'Mobile straight wall dash must stop, never reverse direction');
const straightWallDash=testWallDash({x:-1,y:0});
assert(Math.abs(straightWallDash.y-3.5)<.001,
  'Straight wall dash must not reverse or slide sideways');
assert(straightWallDash.x>=1.20,
  'Straight dash must stop at a solid wall');

const game=createRoomEngine();
let state=game.snapshot(true);
assert.equal(state.state,'menu');
assert.equal(state.grid.length,21);
assert.equal(state.hollows.length,5,'Stage 1 floor one spawns five Hollows');
game.role(1,'medic');
game.start();
state=game.snapshot(true);
assert.equal(state.state,'countdown');
assert.equal(Math.ceil(state.countdownRemaining),5);
assert.equal(state.classChoice,'medic');
const startPosition={x:state.player.x,y:state.player.y};
game.input(1,{right:true},{x:0,y:0});
game.action(1,'dash',{x:1,y:0});
for(let i=0;i<120;i++)game.tick(.033);
state=game.snapshot(false);
assert.equal(state.state,'countdown');
assert.equal(Math.ceil(state.countdownRemaining),2);
assert.deepEqual({x:state.player.x,y:state.player.y},startPosition,
  'No player may move during countdown');
assert.equal(state.player.dashCooldown,0,'Dashing before countdown must be ignored');
for(let i=0;i<34;i++)game.tick(.033);
state=game.snapshot(false);
assert.equal(state.state,'playing');
assert.equal(state.player.dashCooldown,0);

game.input(1,{right:true},{x:0,y:0});
for(let i=0;i<12;i++)game.tick(.033);
state=game.snapshot(false);
assert(state.elapsed>0);
assert(state.player.hp>0);
assert(state.hollows.length>0);

// A player entering an in-progress run starts with nine hearts even if
// the host has taken damage. This must not heal the host or copy cooldowns.
const lateRoom=createRoomEngine();
lateRoom.start();
for(let i=0;i<155;i++)lateRoom.tick(.033);
const lateHost=lateRoom.snapshot(false).player;
lateHost.hp=1;
lateHost.dashCooldown=2.5;
lateHost.abilityCooldown=4;
lateRoom.join(2);
const lateJoined=lateRoom.snapshot(false);
assert.equal(lateJoined.players[0].hp,1,'Joining must not heal the host');
assert.equal(lateJoined.players[1].hp,9,'Late joining slot 2 starts with full hearts');
assert.equal(lateJoined.players[1].dashCooldown,0,'New teammate must not inherit host dash cooldown');
assert.equal(lateJoined.players[1].abilityCooldown,0,'New teammate must not inherit host ability cooldown');
for(let slot=3;slot<=5;slot++)lateRoom.join(slot);
assert.deepEqual(Array.from(lateRoom.snapshot(false).players.slice(1),p=>p.hp),[9,9,9,9],
  'Every late-joining teammate starts with independent full hearts');
lateRoom.snapshot(false).players[1].hp=2;
assert.equal(lateRoom.snapshot(false).players[0].hp,1,
  'Taking damage to a teammate must not change host hearts');

game.join(2);
game.join(3);
game.join(4);
game.join(5);
game.role(2,'scout');
game.input(2,{down:true},{x:0,y:0});
for(let i=0;i<12;i++)game.tick(.033);
state=game.snapshot(false);
assert(state.guestPlayer);
assert.equal(state.players.filter(Boolean).length,5,'Five players must have independent bodies');
for(let slot=3;slot<=5;slot++){
  game.role(slot,slot===4?'medic':'scout');
  game.input(slot,{right:true},{x:0,y:0});
  game.action(slot,'dash',{x:1,y:0});
}
state=game.snapshot(false);
assert(state.players.slice(2).every(p=>p?.dashCooldown>0));
assert.equal(state.playerRoles[3],'medic');

game.action(1,'dash',{x:1,y:0});
game.action(2,'dash',{x:0,y:1});
state=game.snapshot(false);
assert(state.player.dashCooldown>0);
assert(state.guestPlayer.dashCooldown>0);

game.skip(true);
state=game.snapshot(true);
assert.equal(state.levelIndex,3);
assert.equal(state.grid.length,26,'Stage II map is 26 tiles tall');
assert.equal(state.hollows.length,8,'Stage II floor one spawns eight Hollows');
assert.equal(state.grid[0].length,36,'Stage II map is 36 tiles wide');
game.skip(true);
state=game.snapshot(true);
assert.equal(state.levelIndex,7,'Stage II leads into Stage III');
assert.equal(state.grid.length,31,'Stage III is 31 tiles tall');
assert.equal(state.grid[0].length,41,'Stage III is 41 tiles wide');
assert.equal(state.hollows.length,25,'Stage III starts with 25 Hollows');
assert.equal(state.players.filter(Boolean).length,5);
game.skip(true);
state=game.snapshot(true);
assert.equal(state.levelIndex,12,'Stage III leads into Stage IV after five floors');
assert.equal(state.grid.length,36,'Stage IV is 36 tiles tall');
assert.equal(state.grid[0].length,46,'Stage IV is 46 tiles wide');
// Five-player revival: a nearby teammate can restore a downed teammate.
for(let slot=1;slot<=5;slot++)game.input(slot,{}, {x:0,y:0});
for(const h of state.hollows)h.stunned=999;
const soul=state.players[4],rescuer=state.players[3];
soul.hp=0;soul.x=rescuer.x;soul.y=rescuer.y;
for(let i=0;i<165;i++)game.tick(.033);
state=game.snapshot(false);
assert.equal(state.players[4].hp,1,'Teammates should revive a fifth player');
// Every living player must reach the exit, not just the room creator.
const exitSpot=state.exit;
for(const p of state.players.filter(Boolean)){p.x=exitSpot.x;p.y=exitSpot.y;}
state.players[4].x=1.5;state.players[4].y=1.5;
state.relay.active=true;state.cores.forEach(c=>{c.collected=true;});
state.survivor.rescued=true;state.survivor.x=exitSpot.x;state.survivor.y=exitSpot.y;
state.technician.rescued=true;state.technician.x=exitSpot.x;state.technician.y=exitSpot.y;
// Stage III and Stage IV add mandatory allies; mark every ally present as rescued.
assert(state.echoAlly,'Stage III Echo ally exists');
state.echoAlly.rescued=true;state.echoAlly.x=exitSpot.x;state.echoAlly.y=exitSpot.y;
if(state.sentinelAlly){
  state.sentinelAlly.rescued=true;
  state.sentinelAlly.x=exitSpot.x;state.sentinelAlly.y=exitSpot.y;
}
game.tick(.033);
assert.equal(game.snapshot(false).state,'playing','Fifth player must be at elevator');
state.players[4].x=exitSpot.x;state.players[4].y=exitSpot.y;
game.tick(.033);
assert.equal(game.snapshot(false).state,'leveldone','All five players should clear the current Stage IV floor together');

game.leave(1);
state=game.snapshot(false);
assert.equal(state.player.hp,0);
assert(state.guestPlayer.hp>0);
game.leave(2);
assert.equal(game.snapshot(false).guestPlayer,null);
assert.equal(game.snapshot(false).players.filter(Boolean).length,3);

// A non-host player reaching zero hearts must become a revivable soul,
// not end the room while any other connected teammate is alive.
for(const downedSlot of [2,3,4,5]){
  const room=createRoomEngine();
  room.join(2);room.join(3);room.join(4);room.join(5);room.start();
  for(let i=0;i<155;i++)room.tick(.033);
  for(let hit=0;hit<9;hit++)room.testHit(downedSlot);
  const snap=room.snapshot(false);
  assert.equal(snap.state,'playing','Player '+downedSlot+' death must not end a living team run');
  assert.equal(snap.players[downedSlot-1].hp,0,'Player '+downedSlot+' must become a soul');
  assert(snap.players[0].hp>0,'Host must remain alive');
  // Host can also become a soul while a teammate remains active.
  for(let hit=0;hit<9;hit++)room.testHit(1);
  assert.equal(room.snapshot(false).state,'playing','Host death must not end team while others remain');
}
const duet=createRoomEngine();
duet.join(2);duet.start();
for(let i=0;i<155;i++)duet.tick(.033);
for(let hit=0;hit<9;hit++)duet.testHit(2);
assert.equal(duet.snapshot(false).state,'playing','Second player down, first alive');
assert.equal(duet.snapshot(false).guestPlayer.hp,0);
for(let hit=0;hit<9;hit++)duet.testHit(1);
assert.equal(duet.snapshot(false).state,'dead','Only end when all connected players are down');


// Stability regression: newcomers must not inherit host buffs, cooldowns or
// depleted consumables, even if they join while a run is active.
{
  const room=createRoomEngine();
  room.role(1,'teleporter');
  room.start();
  for(let i=0;i<155;i++)room.tick(.033);
  const host=room.snapshot(false).players[0];
  // The host is intentionally in an unusual state at the join boundary.
  host.hp=1;
  host.dashCooldown=2.1;
  host.decoys=0;
  host.decoyCooldown=1.2;
  host.abilityCooldown=9.5;
  host.abilityCharges=0;
  host.invincible=7;
  host.phaseGuardTime=4;
  host.invisibleTime=2;
  host.ghostTrapped=10;
  host.reviveProgress=3;
  host.anchor={x:2.5,y:2.5};
  host.bondedOn=2;
  for(let slot=2;slot<=5;slot++)room.join(slot);
  const state=room.snapshot(false);
  assert.equal(state.players[0].hp,1,'Late joins must not heal the host');
  assert.equal(state.players[0].dashCooldown,2.1,'Late joins must not reset host cooldown');
  for(let slot=2;slot<=5;slot++){
    const newcomer=state.players[slot-1];
    assert.equal(newcomer.slot,slot,'Newcomer must own their own player slot');
    assert.equal(newcomer.hp,9,'Newcomer must start with nine hearts');
    assert.equal(newcomer.invincible,0,'Newcomer must not inherit host invincibility');
    assert.equal(newcomer.dashCooldown,0,'Newcomer must not inherit host dash cooldown');
    assert.equal(newcomer.decoys,3,'Newcomer must start with three decoys');
    assert.equal(newcomer.decoyCooldown,0,'Newcomer must not inherit host decoy cooldown');
    assert.equal(newcomer.abilityCooldown,0,'Newcomer must not inherit host skill cooldown');
    assert.equal(newcomer.abilityCharges,1,'Newcomer must get their own starting skill charge');
    assert.equal(newcomer.phaseGuardTime,0,'Newcomer must not inherit Phase Guard');
    assert.equal(newcomer.invisibleTime,0,'Newcomer must not inherit invisibility');
    assert.equal(newcomer.ghostTrapped,0,'Newcomer must not inherit a Ghost curse');
    assert.equal(newcomer.bondedOn,null,'Newcomer must not spawn attached to another player');
    assert.equal(newcomer.anchor,null,'Newcomer must not inherit an Anchor');
  }
}

// Stability regression: suspended players keep their character state but
// cannot remain visible or move using stale network input.
{
  const room=createRoomEngine();
  room.join(2);
  room.role(2,'symbiote');
  room.start();
  for(let i=0;i<155;i++)room.tick(.033);
  const before=room.snapshot(false).players[1];
  before.hp=2;
  before.dashCooldown=2;
  before.abilityCharges=0;
  before.abilityCooldown=8;
  const position={x:before.x,y:before.y};
  room.input(2,{right:true},{x:0,y:0});
  room.suspend(2);
  assert.equal(room.snapshot(false).players[1],null,'Suspended player must disappear from active snapshots');
  for(let i=0;i<6;i++)room.tick(.033);
  assert.deepEqual({x:before.x,y:before.y},position,'Suspended player cannot move on stale input');
  assert(room.resume(2),'Reserved player slot can resume');
  const restored=room.snapshot(false);
  assert.equal(restored.playerRoles[1],'symbiote','Resume must preserve Symbiote role');
  assert.equal(restored.players[1].hp,2,'Resume must preserve hearts');
  assert.equal(restored.players[1].abilityCharges,0,'Resume must preserve spent skill charges');
  assert(restored.players[1].abilityCooldown>0,'Resume must not clear skill cooldown');
  assert.equal(restored.players[1].dashCooldown,2,'Suspended player dash cooldown must not reset');
  assert.deepEqual({x:restored.players[1].x,y:restored.players[1].y},position,
    'Resume must retain the original position');
}

// Stage IV regression: the authoritative snapshot must carry the Streetlight
// lamp state, reflected ray segments and pursuing shadow to every browser.
{
  const room=createRoomEngine();
  room.start();
  for(let i=0;i<155;i++)room.tick(.033);
  room.skip(true); // Stage II
  room.skip(true); // Stage III
  room.skip(true); // Stage IV
  let snapshot=room.snapshot(true);
  assert.equal(snapshot.levelIndex,12,'Stage IV begins at overall floor 13');
  const lamps=snapshot.hollows.filter(h=>h.variant==='streetlight');
  assert.equal(lamps.length,9,'Stage IV floor one must contain nine Lumen');
  assert(Array.isArray(snapshot.streetlightShadows),
    'The authoritative snapshot must expose the pursuing shadow list');
  assert(lamps.every(h=>typeof h.streetlightLightOn==='boolean'),
    'Every Streetlight snapshot must include its on/off state');
  assert(lamps.every(h=>Array.isArray(h.lightSegments)),
    'Every Streetlight snapshot must include its reflected light rays');
  // Lumen begin with a randomized 20–32 second movement phase before lighting.
  // Sample during that interval rather than expecting illumination after 8.6 seconds.
  let illuminatedSnapshot=null;
  for(let i=0;i<1200&&!illuminatedSnapshot;i++){
    room.tick(.033);
    if(i%5===0){
      const sample=room.snapshot(true);
      if(sample.hollows.some(h=>h.variant==='streetlight'&&h.streetPhase==='shine'))
        illuminatedSnapshot=sample;
    }
  }
  assert(illuminatedSnapshot,'At least one Streetlight must enter its illumination phase');
  snapshot=illuminatedSnapshot;
  const illuminated=snapshot.hollows.filter(h=>h.variant==='streetlight'&&h.streetPhase==='shine');
  assert(illuminated.length>0,'At least one Streetlight must enter its illumination phase');
  assert(illuminated.every(h=>h.lightSegments.every(segment=>
    segment.reflected===true&&Number.isFinite(segment.a?.x)&&Number.isFinite(segment.a?.y)&&
    Number.isFinite(segment.b?.x)&&Number.isFinite(segment.b?.y))),
    'An active Streetlight must publish valid reflected mirror segments');
  let compactSnapshot=room.snapshot(false);
  // A normal snapshot on the scheduled sixth frame may include ray geometry;
  // sample the next frame if necessary to test the between-update payload.
  for(let i=0;i<6&&compactSnapshot.hollows.some(h=>Array.isArray(h.lightSegments));i++){
    room.tick(.033);compactSnapshot=room.snapshot(false);
  }
  assert(compactSnapshot.hollows.every(h=>h.lightSegments===undefined),
    'Routine snapshots must omit expensive ray geometry between 5 Hz lighting updates');
  assert(room.testStreetlightShadow(),
    'A survivor exposed to the Streetlight beam for two seconds must acquire a visible shadow');
  assert(room.snapshot(false).streetlightShadows.length>0,
    'The pursuing shadows must be present in the authoritative snapshot');
  assert(room.testStreetlightShadowExpiry(),
    'Every pursuing shadow must disappear after ten seconds');
}

console.log('PASS: authoritative simulation through Stage 4, including Streetlight light, mirror rays, shadow sync and five-player co-op.');
