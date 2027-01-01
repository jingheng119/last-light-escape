import assert from 'node:assert/strict';
import {makeMatchStore,buildMatchResult,achievementsForResult,buildFloorProgress} from './match-store.js';

const mockRoom={
  matchId:'match-123',name:'The Ward',unranked:false,started:true,
  members:new Map([[1,{name:'Captain'}],[2,{name:'Runner'}]]),
  matchParticipants:new Map([[1,{name:'Captain'}],[2,{name:'Runner'}]]),
  floorTimes:new Map([[1,42.5],[4,76]]),
  engine:{snapshot:()=>({
    state:'victory',levelIndex:14,overallElapsed:180.5,
    playerRoles:['medic','symbiote'],players:[{hp:2},{hp:1}]
  })}
};
const result=buildMatchResult(mockRoom);
assert.equal(result.matchId,'match-123');
assert.equal(result.outcome,'victory');
assert.equal(result.floorsCleared,15);
assert.equal(result.elapsedSeconds,180.5);
assert.deepEqual(result.floorTimes,[{floor:1,seconds:42.5},{floor:4,seconds:76}]);
assert.equal(result.competitive,true);
assert.equal(result.isDeveloperRun,false,'Normal victories are not developer runs');
assert.deepEqual(result.players,[
  {slot:1,nickname:'Captain',role:'medic',hearts:2},
  {slot:2,nickname:'Runner',role:'symbiote',hearts:1}
]);
assert.deepEqual(result.achievements.map(a=>a.id),
  ['ward','engine','signal','white_room','team','alive','role_medic','role_symbiote']);
const clearedFloorCheckpoint={...mockRoom,engine:{snapshot:()=>({
  state:'leveldone',levelIndex:6,overallElapsed:90,
  playerRoles:['medic'],players:[{hp:3}]
})}};
assert.equal(buildMatchResult(clearedFloorCheckpoint,{incomplete:true}).floorsCleared,7,
  'A successfully cleared floor is retained in an active-match checkpoint');
mockRoom.members.delete(2);
const disconnected=buildMatchResult(mockRoom);
assert.equal(disconnected.players.length,2,
  'Starting roster prevents a disconnected team becoming a solo leaderboard entry');
mockRoom.members.set(2,{name:'Runner'});
mockRoom.engine.snapshot=()=>({
  state:'playing',levelIndex:4,overallElapsed:14,
  playerRoles:['medic','scout'],players:[{hp:2},{hp:0}]
});
assert.equal(buildMatchResult(mockRoom),null,'Never record in-progress matches');
mockRoom.engine.snapshot=()=>({
  state:'dead',levelIndex:8,overallElapsed:140,
  playerRoles:['medic','scout'],players:[{hp:0},{hp:0}]
});
assert.equal(buildMatchResult(mockRoom).floorsCleared,8);
assert.equal(buildMatchResult(mockRoom).isDeveloperRun,false,'A normal loss must not be flagged as developer');
mockRoom.unranked=true;
mockRoom.engine.snapshot=()=>({
  state:'victory',levelIndex:14,overallElapsed:18,
  playerRoles:['medic','scout'],players:[{hp:3},{hp:3}]
});
const skipped=buildMatchResult(mockRoom);
assert.equal(skipped.competitive,false,'Developer skip must never qualify for ranking');
assert.equal(skipped.isDeveloperRun,true,'Developer skip must be explicitly identifiable in Neon');
assert.deepEqual(skipped.achievements,[],'Developer skip cannot earn achievements');
assert.deepEqual(achievementsForResult({...result,competitive:false}),[]);
// Floor-by-floor progression survives runs that never reach the ending.
const progressRoom={
  unranked:false,
  engine:{snapshot:()=>({state:'leveldone',levelIndex:2})}
};
assert.deepEqual(buildFloorProgress(progressRoom).achievements.map(a=>a.id),['ward']);
progressRoom.engine.snapshot=()=>({state:'leveldone',levelIndex:6});
assert.deepEqual(buildFloorProgress(progressRoom).achievements.map(a=>a.id),['engine']);
progressRoom.engine.snapshot=()=>({state:'leveldone',levelIndex:10});
assert.deepEqual(buildFloorProgress(progressRoom).achievements,[]);
progressRoom.unranked=true;
progressRoom.engine.snapshot=()=>({state:'leveldone',levelIndex:2});
assert.equal(buildFloorProgress(progressRoom).eligible,false);
assert.deepEqual(buildFloorProgress(progressRoom).achievements,[]);
progressRoom.engine.snapshot=()=>({state:'playing',levelIndex:2});
assert.equal(buildFloorProgress(progressRoom),null);
progressRoom.engine.snapshot=()=>({state:'leveldone',levelIndex:14});
assert.equal(buildFloorProgress(progressRoom),null,'Final floor completes as a victory, not leveldone');
// Release regression: solo and five-player records must remain distinct,
// and only genuine 15-floor victories may earn the final achievement.
{
  const roster=new Map([[1,{name:'Solo Pilot'}]]);
  const soloRoom={
    matchId:'solo-record',name:'Solo Run',unranked:false,
    members:roster,matchParticipants:new Map(roster),
    engine:{snapshot:()=>({
      state:'victory',levelIndex:14,overallElapsed:432.75,
      playerRoles:['symbiote'],players:[{hp:1}]
    })}
  };
  const soloResult=buildMatchResult(soloRoom);
  assert.equal(soloResult.competitive,true);
  assert.equal(soloResult.players.length,1);
  assert.equal(soloResult.players[0].role,'symbiote');
  assert.deepEqual(soloResult.achievements.map(a=>a.id),
    ['ward','engine','signal','white_room','solo','alive','role_symbiote']);
  assert(!soloResult.achievements.some(a=>a.id==='team'),
    'Solo victory must never receive the team achievement');

  const teamRoster=new Map(Array.from({length:5},(_,i)=>
    [i+1,{name:'Teammate '+(i+1)}]));
  const fiveRoom={
    matchId:'five-record',name:'Five Player Run',unranked:false,
    members:teamRoster,matchParticipants:new Map(teamRoster),
    engine:{snapshot:()=>({
      state:'victory',levelIndex:14,overallElapsed:815,
      playerRoles:['scout','medic','invisibler','anchor','symbiote'],
      players:[{hp:3},{hp:2},{hp:1},{hp:0},{hp:2}]
    })}
  };
  const fiveResult=buildMatchResult(fiveRoom);
  assert.equal(fiveResult.competitive,true);
  assert.equal(fiveResult.players.length,5);
  assert.deepEqual(fiveResult.players.map(p=>p.role),
    ['scout','medic','invisibler','anchor','symbiote']);
  assert.deepEqual(fiveResult.players.map(p=>p.hearts),[3,2,1,0,2]);
  assert.deepEqual(fiveResult.achievements.map(a=>a.id),
    ['ward','engine','signal','white_room','team','role_scout','role_medic','role_invisibler','role_anchor','role_symbiote'],
    'Everyone Made It requires all five teammates alive');

  // Ranking eligibility is determined by the server's level and skip
  // marker, not by a client's claimed completion time or name.
  fiveRoom.unranked=true;
  const unrankedFive=buildMatchResult(fiveRoom);
  assert.equal(unrankedFive.competitive,false);
  assert.deepEqual(unrankedFive.achievements,[]);
  fiveRoom.unranked=false;
  fiveRoom.engine.snapshot=()=>({
    state:'dead',levelIndex:14,overallElapsed:815,
    playerRoles:['scout','medic','invisibler','anchor','symbiote'],
    players:[{hp:0},{hp:0},{hp:0},{hp:0},{hp:0}]
  });
  const failedFinalFloor=buildMatchResult(fiveRoom);
  assert.equal(failedFinalFloor.competitive,false,
    'Reaching the last floor without winning must not count as a victory');
  assert(failedFinalFloor.achievements.some(a=>a.id==='signal'),
    'A loss after clearing Stage 3 retains the Stage 3 progress badge');
  assert(!failedFinalFloor.achievements.some(a=>['white_room','team','alive','role_scout','role_medic','role_invisibler','role_anchor','role_symbiote'].includes(a.id)),
    'A loss cannot earn final-stage or victory-only achievements');
}

// Public beta gate: incomplete legitimate runs can retain stage badges,
// but may never receive victory-only achievements or ranked times.
{
  const roster=new Map([[1,{name:'Stage Tester'}]]);
  const room={
    matchId:'failed-after-stage',name:'Trial',unranked:false,
    members:roster,matchParticipants:new Map(roster),
    engine:{snapshot:()=>({
      state:'dead',levelIndex:8,overallElapsed:509,
      playerRoles:['anchor'],players:[{hp:0}]
    })}
  };
  const failed=buildMatchResult(room);
  assert.equal(failed.competitive,false);
  assert.equal(failed.floorsCleared,8);
  assert.deepEqual(failed.achievements.map(a=>a.id),['ward','engine'],
    'Legitimate failed runs retain stage achievements, not victory awards');
  room.unranked=true;
  assert.deepEqual(buildMatchResult(room).achievements,[],
    'Developer skip disqualifies every achievement');
  room.unranked=false;
  room.engine.snapshot=()=>({
    state:'victory',levelIndex:14,overallElapsed:625,
    playerRoles:['anchor'],players:[{hp:0}]
  });
  const finish=buildMatchResult(room);
  assert.equal(finish.competitive,true);
  assert.deepEqual(finish.achievements.map(a=>a.id),
    ['ward','engine','signal','white_room','solo','role_anchor'],
    'Finishing with zero hearts must not grant Everyone Made It');
}

const queries=[];
let ended=false;
const fakePool=class {
  constructor(opts){assert.equal(opts.connectionString,'postgres://test:pass@localhost/test');}
  async query(sql,args){
    queries.push({sql,args});
    if(sql.includes('floor_time_rows'))return {rows:[{
      total_matches:1,total_selections:2,average_duration_seconds:180,
      roles:[],role_win_rates:[],stages:[],
      floor_times:[{floor:1,stage:1,floorInStage:1,stageName:'The Hollow Ward',averageSeconds:42.5,highestSeconds:58}]
    }]};
    if(sql.includes('SELECT room_name')){
      assert(sql.includes("competitive=TRUE"));
      assert(sql.includes('is_developer_run=FALSE'));
      assert(sql.includes("outcome='victory'"));
      assert(sql.includes('floors_cleared=15'));
      assert(sql.includes('jsonb_array_length(players)'));
      assert(sql.includes('ORDER BY elapsed_seconds ASC,completed_at ASC'));
      if(sql.includes('= 1'))return {rows:[{
        room_name:'Solo Escape',elapsed_seconds:120.5,
        players:[{slot:1,nickname:'Soloist',role:'rewinder',hearts:1}],
        floors_cleared:15,achievements:[{id:'solo',title:'Lone Survivor'}],
        completed_at:'2026-11-09T12:01:00Z'
      }]};
      assert(sql.includes('BETWEEN 2 AND 5'));
      return {rows:[{
        room_name:'The Ward',elapsed_seconds:180.5,players:result.players,
        floors_cleared:15,achievements:result.achievements,
        completed_at:'2026-11-09T12:00:00Z'
      }]};
    }
    return {rowCount:1};
  }
  async end(){ended=true;}
};
const store=makeMatchStore({databaseUrl:'postgres://test:pass@localhost/test',
  loadDriver:async()=>({Pool:fakePool})});
assert.equal(store.enabled,true);
assert.equal(await store.save(result),true);
assert.equal(queries.length,12,'Schema upgrades and insert run once');
assert(queries[2].sql.includes("'active','abandoned'"), 'Schema accepts active and abandoned states');
assert(queries[0].sql.includes('CREATE TABLE IF NOT EXISTS'));
assert(queries[1].sql.includes('DROP CONSTRAINT IF EXISTS'));
assert(queries[4].sql.includes('BETWEEN 0 AND 27'));
assert(queries[7].sql.includes('is_developer_run BOOLEAN NOT NULL DEFAULT FALSE'));
assert(queries[9].sql.includes('floor_times JSONB NOT NULL DEFAULT'));
assert(queries[10].sql.includes('floor_times_version SMALLINT NOT NULL DEFAULT 0'));
assert(queries[11].sql.includes('ON CONFLICT (match_id) DO UPDATE SET'));
assert(queries[11].sql.includes("WHERE last_light_matches.outcome='active'"),
  'A final result may replace only its own active checkpoint');
assert(queries[10].sql.includes('is_developer_run'));
assert(queries[11].sql.includes('floor_times'));
assert(queries[11].sql.includes('floor_times_version'));
assert.equal(queries[11].args[0],'match-123');
assert.equal(JSON.parse(queries[11].args[5])[0].nickname,'Captain');
assert.equal(queries[11].args[6],true);
assert.equal(queries[11].args[8],false);
assert.deepEqual(JSON.parse(queries[11].args[10]),[{floor:1,seconds:42.5},{floor:4,seconds:76}]);
assert.equal(queries[11].args[11],1,'New successful-clear timing records are versioned');
const solo=await store.leaderboard('solo');
assert.equal(solo.category,'solo');
assert.equal(solo.entries[0].seconds,120.5);
assert.equal(solo.entries[0].players[0].role,'rewinder');
assert.equal(solo.entries[0].achievements[0].id,'solo');
const team=await store.leaderboard('team');
assert.equal(team.category,'team');
assert.equal(team.entries[0].seconds,180.5);
assert.equal(team.entries[0].players.length,2);
assert.equal(team.entries[0].achievements[4].id,'team');
const analytics=await store.analytics();
assert.equal(analytics.available,true);
assert.deepEqual(analytics.floorTimes,[{
  floor:1,stage:1,floorInStage:1,stageName:'The Hollow Ward',averageSeconds:42.5,highestSeconds:58
}]);
assert(queries.at(-1).sql.includes('floor_time_rows'));
assert(queries.at(-1).sql.includes("outcome<>'active'"), 'Ongoing matches are excluded from analytics');
assert(queries.at(-1).sql.includes('averageSeconds'));
assert(queries.at(-1).sql.includes('highestSeconds'));
assert(queries.at(-1).sql.includes('MAX(seconds) AS highest_seconds'));
assert(queries.at(-1).sql.includes('m.floor_times_version=1'), 'Legacy timing records are excluded');
assert(queries.at(-1).sql.includes('highestSeconds'));
assert(queries.at(-1).sql.includes('MAX(seconds) AS highest_seconds'));
assert(queries.at(-1).sql.includes('m.floor_times_version=1'), 'Ignore legacy timing records from the earlier partial-attempt metric');
assert(queries.at(-1).sql.includes("(entry.item->>'floor')::int <= m.floors_cleared"), 'Only successfully cleared floors contribute to timing averages');
assert.equal((await store.leaderboard('invalid')).available,false);
assert.equal(await store.save(result),true);
assert.equal(queries.length,16,'Repeated save does not recreate schema');
const queriesBeforeDevSave=queries.length;
assert.equal(await store.save(skipped),false,'Developer match must never be saved to Neon');
assert.equal(queries.length,queriesBeforeDevSave,'Developer save must issue no database queries');
const activeResult={...result,matchId:'active-match',outcome:'active',floorsCleared:7};
assert.equal(await store.saveActive(activeResult),true);
assert(queries.at(-1).sql.includes("VALUES ($1,$2,'active'"), 'Started matches are checkpointed');
assert(queries.at(-1).sql.includes("WHERE last_light_matches.outcome='active'"), 'Checkpoints cannot overwrite a completed result');
assert.equal(await store.abandonInterrupted(),true);
assert(queries.at(-1).sql.includes("SET outcome='abandoned'"), 'Startup marks active matches abandoned');
assert(queries.at(-1).sql.includes("WHERE outcome='active'"));
await store.close();
assert.equal(ended,true);
const disabled=makeMatchStore({databaseUrl:''});
assert.equal(disabled.enabled,false);
assert.equal(await disabled.save(result),false);
assert.equal((await disabled.leaderboard()).available,false);
assert.equal((await disabled.leaderboard('team')).available,false);
console.log('PASS: solo/team leaderboards, original roster integrity, role and achievement details, and ranked-run exclusion.');
