// Optional PostgreSQL-backed public trial records. No account is required.
// Rankings are team runs, not verified identities. Developer skips are unranked.
export const MATCH_OUTCOMES=new Set(['victory','dead','incomplete']);
const VALID_ROLES=new Set(['scout','medic','invisibler','teleporter','illusioner','rewinder','anchor','symbiote']);
const ROLE_ACHIEVEMENTS={scout:'role_scout',medic:'role_medic',invisibler:'role_invisibler',teleporter:'role_teleporter',illusioner:'role_illusioner',rewinder:'role_rewinder',anchor:'role_anchor',symbiote:'role_symbiote'};
const ROLE_ACHIEVEMENT_TITLES={scout:'First Responder',medic:'Lifeline',invisibler:'Unseen Survivor',teleporter:'Beyond the Walls',illusioner:'Master of Deception',rewinder:'Timekeeper',anchor:'Unbreakable',symbiote:'One With the Team'};
export function achievementsForResult(result){
  if(!result?.competitive)return [];
  const badges=[];
  if(result.floorsCleared>=3)badges.push({id:'ward',title:'Ward Escape',description:'Clear Stage 1'});
  if(result.floorsCleared>=7)badges.push({id:'engine',title:'Copper Survivor',description:'Clear Stage 2'});
  if(result.floorsCleared>=12)
    badges.push({id:'signal',title:'The Lost Signal',description:'Clear Stage 3'});
  if(result.outcome==='victory'&&result.floorsCleared===15)
    badges.push({id:'white_room',title:'White Room Survivor',description:'Clear Stage 4'});
  if(result.outcome==='victory'&&result.players.length===1)
    badges.push({id:'solo',title:'Lone Survivor',description:'Complete the game alone'});
  if(result.outcome==='victory'&&result.players.length>=2)
    badges.push({id:'team',title:'Together Through Darkness',description:'Complete the game as a team'});
  if(result.outcome==='victory'&&result.players.every(p=>p.hearts>0))
    badges.push({id:'alive',title:'Everyone Made It',description:'Finish with every teammate alive'});
  if(result.outcome==='victory'&&result.floorsCleared===15){
    for(const role of new Set(result.players.map(p=>p.role).filter(role=>VALID_ROLES.has(role))))
      badges.push({id:ROLE_ACHIEVEMENTS[role],title:ROLE_ACHIEVEMENT_TITLES[role],description:'Complete the full game as '+role});
  }
  return badges;
}
export function buildFloorProgress(room){
  const snapshot=room.engine.snapshot(false);
  if(snapshot.state!=='leveldone')return null;
  const floorsCleared=snapshot.levelIndex+1;
  if(!Number.isInteger(floorsCleared)||floorsCleared<1||floorsCleared>=15)return null;
  const eligible=!room.unranked;
  const achievements=eligible&&floorsCleared===3?
    [{id:'ward',title:'Ward Escape',description:'Clear Stage 1'}]:
    eligible&&floorsCleared===7?
    [{id:'engine',title:'Copper Survivor',description:'Clear Stage 2'}]:
    eligible&&floorsCleared===12?
    [{id:'signal',title:'The Lost Signal',description:'Clear Stage 3'}]:[];
  return {type:'floor-progress',floorsCleared,eligible,achievements};
}
export function buildMatchResult(room,{incomplete=false}={}){
  const snapshot=room.engine.snapshot(false);
  if(!MATCH_OUTCOMES.has(snapshot.state)&&(!incomplete||!room.started))return null;
  const isIncomplete=incomplete&&!MATCH_OUTCOMES.has(snapshot.state);
  // Preserve the original party size even if a teammate disconnects later.
  const players=[...(room.matchParticipants||room.members).entries()].map(([slot,member])=>{
    const role=snapshot.playerRoles?.[slot-1];
    return {
      slot,nickname:String(member.name||'Survivor '+slot).slice(0,20),
      role:VALID_ROLES.has(role)?role:'scout',
      hearts:Math.max(0,Math.min(3,Number(snapshot.players?.[slot-1]?.hp)||0))
    };
  }).sort((a,b)=>a.slot-b.slot);
  const result={
    matchId:room.matchId,
    roomName:String(room.name||'Hollow Ward').slice(0,32),
    outcome:isIncomplete?'incomplete':snapshot.state,
    floorsCleared:Math.max(0,Math.min(15,Number(snapshot.levelIndex)||0))+
      (snapshot.state==='victory'||snapshot.state==='leveldone'?1:0),
    elapsedSeconds:Math.max(0,Number(snapshot.overallElapsed)||0),
    competitive:!room.unranked&&snapshot.state==='victory'&&snapshot.levelIndex===14,
    isDeveloperRun:Boolean(room.unranked),
    players,
    floorTimes:[...(room.floorTimes||new Map()).entries()]
      .filter(([floor,seconds])=>Number.isInteger(Number(floor))&&Number(floor)>=1&&Number(floor)<=15&&Number.isFinite(Number(seconds))&&Number(seconds)>=0)
      .map(([floor,seconds])=>({floor:Number(floor),seconds:Number(seconds)}))
      .sort((a,b)=>a.floor-b.floor)
  };
  // Progress badges are recorded even on incomplete legitimate runs.
  result.achievements=achievementsForResult({...result,
    competitive:!room.unranked});
  return result;
}
export function makeMatchStore({databaseUrl=process.env.DATABASE_URL,loadDriver=()=>import('pg'),log=console}={}){
  let pool=null,enabled=Boolean(databaseUrl),setupPromise=null;
  const ensure=async()=>{
    if(!enabled)return null;
    if(!setupPromise)setupPromise=(async()=>{
      const {Pool}=await loadDriver();
      const created=new Pool({connectionString:databaseUrl,max:3,
        connectionTimeoutMillis:5000,idleTimeoutMillis:30000});
      try{
        await created.query(`CREATE TABLE IF NOT EXISTS last_light_matches (
          match_id TEXT PRIMARY KEY,
          room_name VARCHAR(32) NOT NULL,
          outcome VARCHAR(12) NOT NULL CHECK (outcome IN ('victory','dead','incomplete','active','abandoned')),
          floors_cleared SMALLINT NOT NULL CHECK (floors_cleared BETWEEN 0 AND 27),
          elapsed_seconds DOUBLE PRECISION NOT NULL CHECK (elapsed_seconds >= 0),
          players JSONB NOT NULL,
          completed_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )`);
        // Upgrade installations created when the game had only 18 floors.
        await created.query(`ALTER TABLE last_light_matches
          DROP CONSTRAINT IF EXISTS last_light_matches_outcome_check`);
        await created.query(`ALTER TABLE last_light_matches ADD CONSTRAINT
          last_light_matches_outcome_check
          CHECK (outcome IN ('victory','dead','incomplete','active','abandoned'))`);
        await created.query(`ALTER TABLE last_light_matches
          DROP CONSTRAINT IF EXISTS last_light_matches_floors_cleared_check`);
        await created.query(`ALTER TABLE last_light_matches ADD CONSTRAINT
          last_light_matches_floors_cleared_check
          CHECK (floors_cleared BETWEEN 0 AND 27)`);
        await created.query(`ALTER TABLE last_light_matches
          ADD COLUMN IF NOT EXISTS competitive BOOLEAN NOT NULL DEFAULT FALSE`);
        await created.query(`ALTER TABLE last_light_matches
          ADD COLUMN IF NOT EXISTS achievements JSONB NOT NULL DEFAULT '[]'::jsonb`);
        // Past records cannot be classified retroactively from competitive alone.
        await created.query(`ALTER TABLE last_light_matches
          ADD COLUMN IF NOT EXISTS is_developer_run BOOLEAN NOT NULL DEFAULT FALSE`);
        await created.query(`ALTER TABLE last_light_matches
          ADD COLUMN IF NOT EXISTS profile_hashes JSONB NOT NULL DEFAULT '[]'::jsonb`);
        await created.query(`ALTER TABLE last_light_matches
          ADD COLUMN IF NOT EXISTS floor_times JSONB NOT NULL DEFAULT '[]'::jsonb`);
        // Only versioned floor timings were recorded after successful-clear-only tracking was introduced.
        await created.query(`ALTER TABLE last_light_matches
          ADD COLUMN IF NOT EXISTS floor_times_version SMALLINT NOT NULL DEFAULT 0`);
        pool=created;
        return pool;
      }catch(error){await created.end();throw error;}
    })();
    try{return await setupPromise;}
    catch(error){setupPromise=null;throw error;}
  };
  return {
    get enabled(){return enabled;},
    async save(result){
      if(!enabled||!result||result.isDeveloperRun===true)return false;
      try{
        const db=await ensure();
        await db.query(
          `INSERT INTO last_light_matches
           (match_id,room_name,outcome,floors_cleared,elapsed_seconds,players,competitive,achievements,is_developer_run,profile_hashes,floor_times,floor_times_version)
           VALUES ($1,$2,$3,$4,$5,$6::jsonb,$7,$8::jsonb,$9,$10::jsonb,$11::jsonb,$12)
           ON CONFLICT (match_id) DO UPDATE SET
             room_name=EXCLUDED.room_name,outcome=EXCLUDED.outcome,
             floors_cleared=EXCLUDED.floors_cleared,elapsed_seconds=EXCLUDED.elapsed_seconds,
             players=EXCLUDED.players,competitive=EXCLUDED.competitive,
             achievements=EXCLUDED.achievements,is_developer_run=EXCLUDED.is_developer_run,
             profile_hashes=EXCLUDED.profile_hashes,floor_times=EXCLUDED.floor_times,
             floor_times_version=EXCLUDED.floor_times_version,completed_at=NOW()
           WHERE last_light_matches.outcome='active'`,
          [result.matchId,result.roomName,result.outcome,result.floorsCleared,
            result.elapsedSeconds,JSON.stringify(result.players),result.competitive,
            JSON.stringify(result.achievements||[]),result.isDeveloperRun===true,
            JSON.stringify(result.profileHashes||[]),JSON.stringify(result.floorTimes||[]),1]
        );
        return true;
      }catch(error){
        log.error('Match database save failed:',error?.message||error);
        return false;
      }
    },
    async saveActive(result){
      if(!enabled||!result||result.isDeveloperRun===true)return false;
      try{
        const db=await ensure();
        await db.query(
          `INSERT INTO last_light_matches
           (match_id,room_name,outcome,floors_cleared,elapsed_seconds,players,competitive,achievements,is_developer_run,profile_hashes,floor_times,floor_times_version)
           VALUES ($1,$2,'active',$3,$4,$5::jsonb,FALSE,$6::jsonb,FALSE,$7::jsonb,$8::jsonb,1)
           ON CONFLICT (match_id) DO UPDATE SET
             room_name=EXCLUDED.room_name,floors_cleared=EXCLUDED.floors_cleared,
             elapsed_seconds=EXCLUDED.elapsed_seconds,players=EXCLUDED.players,
             achievements=EXCLUDED.achievements,profile_hashes=EXCLUDED.profile_hashes,
             floor_times=EXCLUDED.floor_times,completed_at=NOW()
           WHERE last_light_matches.outcome='active'`,
          [result.matchId,result.roomName,result.floorsCleared,result.elapsedSeconds,
            JSON.stringify(result.players),JSON.stringify(result.achievements||[]),
            JSON.stringify(result.profileHashes||[]),JSON.stringify(result.floorTimes||[])]
        );
        return true;
      }catch(error){
        log.error('Active match checkpoint failed:',error?.message||error);
        return false;
      }
    },
    async discardActive(matchId){
      if(!enabled||typeof matchId!=='string')return false;
      try{
        const db=await ensure();
        await db.query("DELETE FROM last_light_matches WHERE match_id=$1 AND outcome='active'",[matchId]);
        return true;
      }catch(error){
        log.error('Active match cleanup failed:',error?.message||error);
        return false;
      }
    },
    async abandonInterrupted(){
      if(!enabled)return false;
      try{
        const db=await ensure();
        await db.query(`UPDATE last_light_matches
          SET outcome='abandoned',completed_at=NOW()
          WHERE outcome='active' AND is_developer_run=FALSE`);
        return true;
      }catch(error){
        log.error('Interrupted match recovery failed:',error?.message||error);
        return false;
      }
    },
    async history(profileHash){
      const empty={available:false,entries:[]};
      if(!enabled||typeof profileHash!=='string'||!/^[a-f0-9]{64}$/.test(profileHash))return empty;
      try{
        const db=await ensure();
        const {rows}=await db.query(`
          SELECT m.match_id,m.room_name,m.outcome,m.floors_cleared,m.elapsed_seconds,
            m.completed_at,jsonb_array_length(m.players) AS party_size,
            COALESCE((
              SELECT p.player FROM jsonb_array_elements(m.players) AS p(player)
              WHERE (p.player->>'slot')::int=(
                SELECT (entry.item->>'slot')::int
                FROM jsonb_array_elements(m.profile_hashes) AS entry(item)
                WHERE entry.item->>'hash'=$1 LIMIT 1
              ) LIMIT 1
            ),'{}'::jsonb) AS survivor
          FROM last_light_matches AS m
          WHERE m.outcome<>'active' AND EXISTS (
            SELECT 1 FROM jsonb_array_elements(m.profile_hashes) AS entry(item)
            WHERE entry.item->>'hash'=$1
          )
          ORDER BY m.completed_at DESC LIMIT 20
        `,[profileHash]);
        return {available:true,entries:rows.map(row=>({
          matchId:row.match_id,roomName:row.room_name,outcome:row.outcome,
          floorsCleared:Number(row.floors_cleared)||0,
          elapsedSeconds:Number(row.elapsed_seconds)||0,
          completedAt:row.completed_at,
          partySize:Number(row.party_size)||1,
          role:row.survivor?.role||'scout',
          nickname:row.survivor?.nickname||'Survivor'
        }))};
      }catch(error){
        log.error('Match history query failed:',error?.message||error);
        return empty;
      }
    },
    async analytics(){
      const empty={available:false,totalMatches:0,totalSelections:0,
        averageDurationSeconds:0,roles:[],roleWinRates:[],stages:[],floorTimes:[]};
      if(!enabled)return empty;
      try{
        const db=await ensure();
        const {rows}=await db.query(`
          WITH recorded AS (
            SELECT * FROM last_light_matches WHERE is_developer_run=FALSE AND outcome<>'active'
          ),
          player_rows AS (
            SELECT lower(player->>'role') AS role,m.outcome
            FROM recorded AS m
            CROSS JOIN LATERAL jsonb_array_elements(
              CASE WHEN jsonb_typeof(m.players)='array' THEN m.players ELSE '[]'::jsonb END
            ) AS player_entry(player)
          ),
          role_stats AS (
            SELECT role,COUNT(*)::int AS selections,
              COUNT(*) FILTER (WHERE outcome='victory')::int AS wins
            FROM player_rows GROUP BY role
          ),
          floor_time_rows AS (
            SELECT m.outcome,(entry.item->>'floor')::int AS floor,
              (entry.item->>'seconds')::double precision AS seconds
            FROM recorded AS m
            CROSS JOIN LATERAL jsonb_array_elements(
              CASE WHEN jsonb_typeof(m.floor_times)='array' THEN m.floor_times ELSE '[]'::jsonb END
            ) AS entry(item)
            WHERE m.floor_times_version=1
              AND entry.item ? 'floor' AND entry.item ? 'seconds'
              AND (entry.item->>'floor')::int <= m.floors_cleared
          ),
          role_list(role) AS (
            VALUES ('scout'),('medic'),('invisibler'),('teleporter'),
                   ('illusioner'),('rewinder'),('anchor'),('symbiote')
          ),
          floor_list(global_floor,stage,floor_in_stage,stage_name) AS (
            VALUES
              (1,1,1,'The Hollow Ward'),(2,1,2,'The Hollow Ward'),(3,1,3,'The Hollow Ward'),
              (4,2,1,'The Copper Engine'),(5,2,2,'The Copper Engine'),
              (6,2,3,'The Copper Engine'),(7,2,4,'The Copper Engine'),
              (8,3,1,'The Lost Signal'),(9,3,2,'The Lost Signal'),
              (10,3,3,'The Lost Signal'),(11,3,4,'The Lost Signal'),
              (12,3,5,'The Lost Signal'),(13,4,1,'The White Room'),
              (14,4,2,'The White Room'),(15,4,3,'The White Room')
          ),
          stage_list(stage,name,min_floors) AS (
            VALUES (1,'Hollow Ward',0),(2,'The Copper Engine',3),
                  (3,'The Lost Signal',7),(4,'The White Room',12)
          )
          SELECT
            (SELECT COUNT(*)::int FROM recorded) AS total_matches,
            (SELECT COUNT(*)::int FROM player_rows) AS total_selections,
            COALESCE((SELECT AVG(seconds) FROM floor_time_rows),0) AS average_floor_duration_seconds,
            COALESCE((
              SELECT jsonb_agg(jsonb_build_object(
                'role',role_list.role,'selections',COALESCE(role_stats.selections,0)
              ) ORDER BY COALESCE(role_stats.selections,0) DESC,role_list.role)
              FROM role_list LEFT JOIN role_stats USING(role)
            ),'[]'::jsonb) AS roles,
            COALESCE((
              SELECT jsonb_agg(jsonb_build_object(
                'role',role_list.role,
                'matches',COALESCE(role_stats.selections,0),
                'wins',COALESCE(role_stats.wins,0),
                'winRate',CASE WHEN COALESCE(role_stats.selections,0)=0 THEN 0
                  ELSE ROUND(role_stats.wins::numeric*100/role_stats.selections,1) END
              ) ORDER BY
                CASE WHEN COALESCE(role_stats.selections,0)=0 THEN -1
                  ELSE role_stats.wins::numeric/role_stats.selections END DESC,
                role_list.role)
              FROM role_list LEFT JOIN role_stats USING(role)
            ),'[]'::jsonb) AS role_win_rates,
            COALESCE((
              SELECT jsonb_agg(jsonb_build_object(
                'stage',stage_list.stage,'name',stage_list.name,'matches',stage_counts.matches
              ) ORDER BY stage_list.stage)
              FROM stage_list
              CROSS JOIN LATERAL (
                SELECT COUNT(*)::int AS matches FROM recorded
                WHERE floors_cleared>=stage_list.min_floors
              ) AS stage_counts
            ),'[]'::jsonb) AS stages,
            COALESCE((
              SELECT jsonb_agg(jsonb_build_object(
                'floor',floor_list.global_floor,
                'stage',floor_list.stage,
                'floorInStage',floor_list.floor_in_stage,
                'stageName',floor_list.stage_name,
                'averageSeconds',floor_stats.average_seconds,
                'fastestSeconds',floor_stats.fastest_seconds
              ) ORDER BY floor_list.global_floor)
              FROM floor_list
              LEFT JOIN LATERAL (
                SELECT AVG(seconds) AS average_seconds,MIN(seconds) AS fastest_seconds
                FROM floor_time_rows
                WHERE floor=floor_list.global_floor
              ) AS floor_stats ON TRUE
            ),'[]'::jsonb) AS floor_times
        `);
        const row=rows[0]||{};
        return {available:true,totalMatches:Number(row.total_matches)||0,
          totalSelections:Number(row.total_selections)||0,
          averageFloorDurationSeconds:Number(row.average_floor_duration_seconds)||0,
          roles:row.roles||[],roleWinRates:row.role_win_rates||[],stages:row.stages||[],
          floorTimes:row.floor_times||[]};
      }catch(error){
        log.error('Analytics query failed:',error?.message||error);
        return empty;
      }
    },
    async leaderboard(category='solo'){
      // Always filter by the party that STARTED the run. This is enforced
      // against the stored original roster; clients cannot supply scores.
      if(!['solo','team'].includes(category))return {available:false,entries:[]};
      if(!enabled)return {available:false,entries:[]};
      try{
        const db=await ensure();
        const condition=category==='solo'?'= 1':'BETWEEN 2 AND 5';
        const {rows}=await db.query(`SELECT room_name,elapsed_seconds,players,
             floors_cleared,achievements,completed_at
          FROM last_light_matches
          WHERE competitive=TRUE AND is_developer_run=FALSE
            AND outcome='victory' AND floors_cleared=15
            AND jsonb_typeof(players)='array'
            AND jsonb_array_length(players) ${condition}
          ORDER BY elapsed_seconds ASC,completed_at ASC LIMIT 20`);
        return {available:true,category,entries:rows.map((row,i)=>({
          rank:i+1,roomName:row.room_name,seconds:Number(row.elapsed_seconds),
          players:row.players,achievements:row.achievements,completedAt:row.completed_at
        }))};
      }catch(error){
        log.error('Leaderboard query failed:',error?.message||error);
        return {available:false,category,entries:[]};
      }
    },
    async close(){if(pool)await pool.end();}
  };
}