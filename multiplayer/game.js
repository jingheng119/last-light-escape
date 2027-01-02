/* LAST LIGHT: THE HOLLOW WARD
 * Original, dependency-free HTML Canvas survival / maze game.
 * All artwork is generated using Canvas primitives. No external assets or requests.
 */
(() => {
  'use strict';
  // Responsive client viewport; world coordinates and tile dimensions stay
  // constant so resizing never stretches the maze or changes collision.
  const TILE=32;
  const MAX_HEARTS=9;
  let W=992,H=672;
  let COLS=31,ROWS=21;
  const STAGE_ONE_FLOORS=3,STAGE_TWO_FLOORS=4,STAGE_THREE_FLOORS=5,STAGE_FOUR_FLOORS=3,STAGE_TWO_SIZE={cols:36,rows:26},STAGE_THREE_SIZE={cols:41,rows:31},STAGE_FOUR_SIZE={cols:46,rows:36};
  const CONFIGS = [
    // Retained original floors: Stage 1 (3, 6, 9), Stage 2 (3, 6, 7, 9), Stage 3 (3, 4, 6, 7, 9).
    { name: 'THE BROKEN WARD', seed: 4207, cores: 2, enemies: 5, loops: 0.21, speed: 1.34,stage:1,stageFloor:1,sourceFloor:3,note: 'The final normally lit floor. Learn to use cover and your class ability.' },
    { name: 'THE SHADOW ENGINE', seed: 7313, cores: 3, enemies: 5, loops: 0.20, speed: 1.43,stage:1,stageFloor:2,sourceFloor:6,note: 'Darkness deepens. Do not dash blindly into corridors.' },
    { name: 'THE FINAL ASCENT', seed: 10867, cores: 4, enemies: 6, loops: 0.22, speed: 1.49,stage:1,stageFloor:3,sourceFloor:9,note: 'Find the last elevator and bring everyone into the light.' },
    { name:'THE COPPER ENGINE',seed:15131,cores:5,enemies:8,loops:0.26,speed:1.54,stage:2,architecture:'engine',enemyVariant:'standard',allyVariant:'survivor',theme:{floor:'#231b18',wall:'#130f10',trim:'#684a36',line:'#735845',glow:'#6f5641'},stageFloor:1,sourceFloor:3,note:'STAGE II · Copper Engine · Sector 03 / 09.' },
    { name:'THE COPPER ENGINE',seed:19937,cores:6,enemies:8,loops:0.26,speed:1.60,stage:2,architecture:'engine',enemyVariant:'standard',allyVariant:'survivor',theme:{floor:'#231b18',wall:'#130f10',trim:'#684a36',line:'#735845',glow:'#6f5641'},stageFloor:2,sourceFloor:6,note:'STAGE II · Copper Engine · Sector 06 / 09.' },
    { name:'THE COPPER ENGINE',seed:21401,cores:6,enemies:9,loops:0.25,speed:1.61,stage:2,architecture:'engine',enemyVariant:'standard',allyVariant:'survivor',theme:{floor:'#231b18',wall:'#130f10',trim:'#684a36',line:'#735845',glow:'#6f5641'},stageFloor:3,sourceFloor:7,note:'STAGE II · Copper Engine · Sector 07 / 09.' },
    { name:'THE COPPER ENGINE',seed:25717,cores:7,enemies:9,loops:0.28,speed:1.65,stage:2,architecture:'engine',enemyVariant:'standard',allyVariant:'survivor',theme:{floor:'#231b18',wall:'#130f10',trim:'#684a36',line:'#735845',glow:'#6f5641'},stageFloor:4,sourceFloor:9,note:'STAGE II · Copper Engine · Sector 09 / 09.' },
    { name:'THE SILENT TRANSMISSION',seed:30033,cores:6,enemies:16,loops:0.252,speed:1.69,stage:3,architecture:'signal',enemyVariant:'standard',allyVariant:'survivor',theme:{floor:'#17232b',wall:'#0c151f',trim:'#36586b',line:'#4f798a',glow:'#6ca9bd'},stageFloor:1,sourceFloor:3,note:'STAGE III · The Lost Signal · Sector 03 / 09.' },
    { name:'THE ECHO CHAMBER',seed:31544,cores:6,enemies:16,loops:0.258,speed:1.71,stage:3,architecture:'signal',enemyVariant:'standard',allyVariant:'survivor',theme:{floor:'#17232b',wall:'#0c151f',trim:'#36586b',line:'#4f798a',glow:'#6ca9bd'},stageFloor:2,sourceFloor:4,note:'STAGE III · The Lost Signal · Sector 04 / 09.' },
    { name:'THE FRACTURED CORE',seed:34566,cores:7,enemies:17,loops:0.270,speed:1.75,stage:3,architecture:'signal',enemyVariant:'standard',allyVariant:'survivor',theme:{floor:'#17232b',wall:'#0c151f',trim:'#36586b',line:'#4f798a',glow:'#6ca9bd'},stageFloor:3,sourceFloor:6,note:'STAGE III · The Lost Signal · Sector 06 / 09.' },
    { name:'THE LOST FREQUENCY',seed:36077,cores:7,enemies:18,loops:0.276,speed:1.77,stage:3,architecture:'signal',enemyVariant:'standard',allyVariant:'survivor',theme:{floor:'#17232b',wall:'#0c151f',trim:'#36586b',line:'#4f798a',glow:'#6ca9bd'},stageFloor:4,sourceFloor:7,note:'STAGE III · The Lost Signal · Sector 07 / 09.' },
    { name:'THE LAST SIGNAL',seed:39099,cores:8,enemies:19,loops:0.288,speed:1.81,stage:3,architecture:'signal',enemyVariant:'standard',allyVariant:'survivor',theme:{floor:'#17232b',wall:'#0c151f',trim:'#36586b',line:'#4f798a',glow:'#6ca9bd'},stageFloor:5,sourceFloor:9,note:'STAGE III · The Lost Signal · Sector 09 / 09.' },
    { name:'THE WHITE ROOM',seed:42109,cores:8,enemies:21,loops:0.30,speed:1.82,stage:4,architecture:'signal',enemyVariant:'standard',allyVariant:'survivor',theme:{floor:'#d9dfe2',wall:'#68747c',trim:'#aab6bc',line:'#eef4f6',glow:'#f5fbff'},stageFloor:1,sourceFloor:10,note:'STAGE IV · The White Room · Floor 01 / 03.' },
    { name:'THE WHITE ROOM',seed:43891,cores:9,enemies:22,loops:0.31,speed:1.82,stage:4,architecture:'signal',enemyVariant:'standard',allyVariant:'survivor',theme:{floor:'#d9dfe2',wall:'#68747c',trim:'#aab6bc',line:'#eef4f6',glow:'#f5fbff'},stageFloor:2,sourceFloor:11,note:'STAGE IV · The White Room · Floor 02 / 03.' },
    { name:'THE WHITE ROOM',seed:45677,cores:10,enemies:23,loops:0.32,speed:1.82,stage:4,architecture:'signal',enemyVariant:'standard',allyVariant:'survivor',theme:{floor:'#d9dfe2',wall:'#68747c',trim:'#aab6bc',line:'#eef4f6',glow:'#f5fbff'},stageFloor:3,sourceFloor:12,note:'STAGE IV · The White Room · Floor 03 / 03.' },
  ];
  const $ = s => document.querySelector(s);
  const canvas = $('#game'), ctx = canvas.getContext('2d');
  const darknessCanvas = document.createElement('canvas');
  darknessCanvas.width = W; darknessCanvas.height = H;
  const darkCtx = darknessCanvas.getContext('2d');
  const ui = {
    health: $('#health'), cores: $('#cores'), relay: $('#relay'), timer: $('#timer'), threat: $('#threat'),
    dash: $('#dashStatus'), decoys: $('#decoys'), skillCD: $('#skillCD'), dashCD: $('#dashCD'), decoyCD: $('#decoyCD'), level: $('#missionLevel'), stageCard: $('#stageInfoCard'), mobileStage: $('#mobileStageInfo'), desktopStage: $('#desktopStageInfo'),
    overlay: $('#overlay'), title: $('#overlayTitle'), text: $('#overlayText'),
    classSelect: $('#classSelect'), classStatus: $('#classStatus'), survivorStatus: $('#survivorStatus'), abilityStatus: $('#abilityStatus'),
    allyLabel: $('#allyStatusLabel'), rescueObjective: $('#rescueObjective'),
    button: $('#primaryBtn'), hint: $('#overlayHint'), toast: $('#toast'), flash: $('#screenFlash'),
    roleOptions: $('#roleOptions'), roleLocked: $('#roleLocked'), lockedRoleText: $('#lockedRoleText'), roleLabel: $('#roleChoiceLabel'), roleSelection: $('#roleSelection')
  };
  // A pointer click on <summary> can leave a persistent neon focus outline
  // in some browsers. Keep focus indicators for keyboard users only.
  for(const summary of document.querySelectorAll('.side-objectives-dropdown > summary, .side-key-guide > summary')){
    summary.addEventListener('click',event=>{
      if(event.detail>0)summary.blur();
    });
  }
  let state = 'menu', levelIndex = 0, grid, cells, player, cores, relay, exit, hollows, decoys, mirrors=[], particles = [];
  let roomTiles = new Set(), noiseEvents = [], illusions = [], survivor = null, technician = null, echoAlly = null, sentinelAlly = null, streetlightShadows = [], prismShots = [], prismFields = [];
  // Stable identity lets visual interpolation track the same shadow across snapshots.
  let nextStreetlightShadowId=1,nextPrismShotId=1,nextIllusionId=1;
  // Slots 3–5 are simulated on the server, with the same original rules.
  // Browser snapshots use remotePlayers to render every teammate.
  let extraPlayers=[null,null,null],remotePlayers=[],roomPlayerId=0;
  let roomIdentity=new Map();
  // Short-lived, client-only speech bubbles for accepted room chat messages.
  const chatBubbles=new Map();
  const CHAT_BUBBLE_MS=3200;
  // The two screens share a single live WebSocket connection. Switching
  // screens never removes a player from their server-side room.
  let activePage='home';
  let lastCountdownNumber=0;
  let newsBulletinCloseTimer=null;
  const NEWS_BULLETIN_ANIMATION_MS=460;
  const NEWS_BULLETIN_SESSION_KEY='lastLightNewsBulletinShown';
  let newsBulletinShownThisSession=false;
  function openNewsBulletinOnFirstEntry(){
    if(newsBulletinShownThisSession)return;
    try{
      if(sessionStorage.getItem(NEWS_BULLETIN_SESSION_KEY)==='1'){
        newsBulletinShownThisSession=true;
        return;
      }
      sessionStorage.setItem(NEWS_BULLETIN_SESSION_KEY,'1');
    }catch{}
    newsBulletinShownThisSession=true;
    openNewsBulletin();
  }
  function setNewsBulletinOrigin(){
    const button=$('.news-home-link');
    const panel=$('.news-bulletin-panel');
    if(!button||!panel)return;
    const buttonRect=button.getBoundingClientRect();
    const panelRect=panel.getBoundingClientRect();
    const x=buttonRect.left+buttonRect.width/2-panelRect.left;
    const y=buttonRect.top+buttonRect.height/2-panelRect.top;
    const safeX=Math.max(0,Math.min(panelRect.width,x));
    const safeY=Math.max(0,Math.min(panelRect.height,y));
    panel.style.setProperty('--news-origin-x',safeX+'px');
    panel.style.setProperty('--news-origin-y',safeY+'px');
  }
  function setNewsBulletinView(view){
    const showUpdates=view==='updates';
    $('#newsView').hidden=showUpdates;
    $('#updatesView').hidden=!showUpdates;
    document.querySelectorAll('[data-news-view]').forEach(button=>{
      const active=button.dataset.newsView===(showUpdates?'updates':'news');
      button.classList.toggle('active',active);
      button.setAttribute('aria-pressed',String(active));
    });
    const panel=$('.news-bulletin-panel');
    if(panel)panel.scrollTop=0;
  }
  function openNewsBulletin(){
    const bulletin=$('#newsBulletin');
    setNewsBulletinView('news');
    if(newsBulletinCloseTimer){clearTimeout(newsBulletinCloseTimer);newsBulletinCloseTimer=null;}
    bulletin.hidden=false;
    setNewsBulletinOrigin();
    document.body.classList.add('news-bulletin-open');
    requestAnimationFrame(()=>requestAnimationFrame(()=>bulletin.classList.add('is-visible')));
  }
  function closeNewsBulletin(){
    const bulletin=$('#newsBulletin');
    if(bulletin.hidden)return;
    setNewsBulletinOrigin();
    bulletin.classList.remove('is-visible');
    document.body.classList.remove('news-bulletin-open');
    if(newsBulletinCloseTimer)clearTimeout(newsBulletinCloseTimer);
    const reducedMotion=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    newsBulletinCloseTimer=setTimeout(()=>{
      bulletin.hidden=true;
      newsBulletinCloseTimer=null;
    },reducedMotion?0:NEWS_BULLETIN_ANIMATION_MS);
  }
  function showPage(target,push=true){
    const validPages=['home','progression','leaderboard','profile','account','lobby','play'];
    const previousPage=activePage;
    const page=validPages.includes(target)?(target==='play'&&roomRole==='none'?'lobby':target):'home';
    if(page==='home'&&previousPage!=='home')openNewsBulletinOnFirstEntry();
    else if(page!=='home')closeNewsBulletin();
    // Start each visit to the game with Objectives collapsed.
    // Players can still expand it manually whenever they want.
    if(page==='play'&&activePage!=='play')$('#objectivesPanel').open=false;
    activePage=page;
    $('#homePage').hidden=page!=='home';
    $('#progressionPage').hidden=page!=='progression';
    $('#leaderboardPage').hidden=page!=='leaderboard';
    $('#profilePage').hidden=page!=='profile';
    $('#accountPage').hidden=page!=='account';
    $('#lobbyPage').hidden=page!=='lobby';
    $('#playPage').hidden=page!=='play';
    $('#lobbyEntranceTop').hidden=page!=='lobby';
    document.body.classList.toggle('show-lobby',page==='lobby');
    document.body.classList.toggle('show-play',page==='play');
    document.body.classList.toggle('show-home',page==='home');
    document.body.classList.toggle('show-records',['progression','leaderboard','profile','account'].includes(page));
    const url=new URL(location.href);
    url.pathname=page==='play'?'/play':'/';
    url.search='';
    if(page==='play')url.searchParams.set('room',$('#joinRoomCode').value.trim().toUpperCase());
    else if(page==='lobby'&&new URLSearchParams(location.search).has('room'))
      url.searchParams.set('room',new URLSearchParams(location.search).get('room'));
    else if(['progression','leaderboard','profile','account'].includes(page))
      url.searchParams.set('view',page);
    const next=url.pathname+url.search;
    if(push&&location.pathname+location.search!==next)history.pushState({screen:page},'',next);
    if(!push&&location.pathname+location.search!==next)history.replaceState({screen:page},'',next);
    const titles={home:'Last Light — The Hollow Ward',progression:'Progression — Last Light',leaderboard:'Leaderboard — Last Light',profile:'Match History — Last Light',account:'Private Survivor Profile — Last Light',lobby:'Survivor Lobby — Last Light',play:'Last Light — The Hollow Ward'};
    document.title=titles[page];
    if(page==='play'){
      $('#gameRoomName').textContent=$('#currentRoomName').textContent;
      $('#gameRoomCount').textContent=roomCount+' / 5 SURVIVORS';
      $('#hudRoomName').textContent=$('#gameRoomName').textContent;
      $('#hudRoomCount').textContent=$('#gameRoomCount').textContent;
      requestAnimationFrame(()=>updateCamera(0,true));
    }else stopMusic();
  }
  let runSeed=0;
  let roomRole='none',roomSocket=null,roomCount=0,guestPlayer=null,lastSync=0,lastInput=0,lastLevel=-1,lastSentStaticLevel=-1,lastFullSnapshot=0,remotePingAt=0,remotePingMs=null,lastGuestUIAt=0;
  let remoteKeys={up:false,down:false,left:false,right:false},remoteStick={x:0,y:0},guestClassChoice='scout',guestContextHost=null;
  let localDashUntil=0,localDashDir=null,hostInputClock=0,hostLastGuestInput=0;
  // Client-side diagnostics only: measure the delivery stream, not server FPS.
  let snapshotWindowStart=0,snapshotWindowCount=0,snapshotRate=null;
  let lastSnapshotArrival=0,maxSnapshotGap=0,reportedSnapshotGap=0;
  let guestPreviousHP=null,guestWasPlaying=false;
  let spectatorReconnectCode=null;
  let clientToastUntil=0,clientHitFlashUntil=0;
  let hollowVisualSample=0,hollowVisualVelocity=[];
  // Visual-only smoothing: authoritative coordinates remain untouched outside
  // the synchronous render pass, so collisions, abilities and objectives keep
  // using the exact server positions.
  // Remote allies are rendered from a short timestamped history. The room
  // server publishes at roughly 30 Hz; a compact adaptive buffer absorbs
  // delivery jitter while capped extrapolation covers brief packet gaps.
  // Diagnostics follow-up: use approximately one 15 Hz snapshot interval
  // so most rendered positions can be interpolated rather than extrapolated.
  const VISUAL_INTERPOLATION_BASE_DELAY=100;
  const VISUAL_INTERPOLATION_MIN_DELAY=100;
  const VISUAL_INTERPOLATION_MAX_DELAY=100;
  const VISUAL_SNAPSHOT_LIMIT=8;
  const VISUAL_MAX_EXTRAPOLATION_MS=50;
  let visualSnapshots=[];
  let visualSnapshotInterval=1000/30;
  let visualSnapshotJitter=0;
  let visualLastSnapshotAt=0;
  let visualDiagnostics={
    windowStartedAt:performance.now(),snapshotCount:0,snapshotIntervalTotal:0,
    snapshotIntervalMin:Infinity,snapshotIntervalMax:0,snapshotJitterTotal:0,
    frameCount:0,frameTimeTotal:0,frameTimeMax:0,slowFrames:0,
    interpolatedFrames:0,extrapolatedFrames:0,bufferUnderruns:0
  };
  const clientSchedulingDiagnostics={
    eventLoopSamples:0,eventLoopDelayTotal:0,eventLoopDelayMax:0,
    longTaskCount:0,longTaskTotal:0,longTaskMax:0,
    messageCount:0,messageParseTotal:0,messageParseMax:0,
    messageHandlerTotal:0,messageHandlerMax:0,snapshotPayloadBytes:0
  };
  if(typeof window!=='undefined'&&typeof setInterval==='function'){
    let eventLoopExpectedAt=performance.now()+250;
    setInterval(()=>{
      const now=performance.now();
      const delay=Math.max(0,now-eventLoopExpectedAt);
      clientSchedulingDiagnostics.eventLoopSamples++;
      clientSchedulingDiagnostics.eventLoopDelayTotal+=delay;
      clientSchedulingDiagnostics.eventLoopDelayMax=Math.max(clientSchedulingDiagnostics.eventLoopDelayMax,delay);
      eventLoopExpectedAt=now+250;
    },250);
    if(typeof PerformanceObserver!=='undefined'){
      try{
        const longTaskObserver=new PerformanceObserver(list=>{
          for(const entry of list.getEntries()){
            clientSchedulingDiagnostics.longTaskCount++;
            clientSchedulingDiagnostics.longTaskTotal+=entry.duration;
            clientSchedulingDiagnostics.longTaskMax=Math.max(clientSchedulingDiagnostics.longTaskMax,entry.duration);
          }
        });
        longTaskObserver.observe({type:'longtask',buffered:true});
      }catch{}
    }
  }
  function visualInterpolationDelay(){
    const adaptive=visualSnapshotInterval*1.25+visualSnapshotJitter*2;
    return clamp(Math.max(VISUAL_INTERPOLATION_BASE_DELAY,adaptive),
      VISUAL_INTERPOLATION_MIN_DELAY,VISUAL_INTERPOLATION_MAX_DELAY);
  }
  function captureVisualSnapshot(snapshot){
    const players=Array.isArray(snapshot.players)
      ?snapshot.players:[snapshot.player,snapshot.guestPlayer];
    const at=performance.now();
    if(visualLastSnapshotAt){
      const interval=at-visualLastSnapshotAt;
      if(interval>250){
        visualSnapshots=[];
        visualSnapshotInterval=1000/15;
        visualSnapshotJitter=0;
        visualDiagnostics.bufferUnderruns++;
      }else if(interval>0){
        const deviation=Math.abs(interval-visualSnapshotInterval);
        visualDiagnostics.snapshotIntervalTotal+=interval;
        visualDiagnostics.snapshotIntervalMin=Math.min(visualDiagnostics.snapshotIntervalMin,interval);
        visualDiagnostics.snapshotIntervalMax=Math.max(visualDiagnostics.snapshotIntervalMax,interval);
        visualDiagnostics.snapshotJitterTotal+=deviation;
        visualDiagnostics.snapshotCount++;
        visualSnapshotInterval+=(interval-visualSnapshotInterval)*.12;
        visualSnapshotJitter+=(deviation-visualSnapshotJitter)*.12;
      }
    }
    visualLastSnapshotAt=at;
    visualSnapshots.push({
      at,
      players:players.map(p=>p&&Number.isFinite(p.x)&&Number.isFinite(p.y)?{x:p.x,y:p.y}:null),
      allies:[snapshot.survivor,snapshot.technician,snapshot.echoAlly,snapshot.sentinelAlly].map(p=>p&&Number.isFinite(p.x)&&Number.isFinite(p.y)?{x:p.x,y:p.y}:null),
      hollows:Array.isArray(snapshot.hollows)?snapshot.hollows.map(p=>({x:p.x,y:p.y})):[],
      shadows:Array.isArray(snapshot.streetlightShadows)?snapshot.streetlightShadows.map(p=>({id:p.id,x:p.x,y:p.y})):[],
      illusions:Array.isArray(snapshot.illusions)?snapshot.illusions.map(p=>({id:p.id,x:p.x,y:p.y})):[],
      prismShots:Array.isArray(snapshot.prismShots)?snapshot.prismShots.map(p=>({id:p.id,x:p.x,y:p.y})):[],
    });
    if(visualSnapshots.length>VISUAL_SNAPSHOT_LIMIT)visualSnapshots.shift();
    if(at-visualDiagnostics.windowStartedAt>=5000){
      const d=visualDiagnostics;
      const avg=(total,count)=>count?Number((total/count).toFixed(2)):null;
      console.info('[visual-diagnostics] '+JSON.stringify({
        windowSeconds:Number(((at-d.windowStartedAt)/1000).toFixed(1)),
        snapshots:d.snapshotCount,
        snapshotIntervalMs:{avg:avg(d.snapshotIntervalTotal,d.snapshotCount),
          min:Number.isFinite(d.snapshotIntervalMin)?Number(d.snapshotIntervalMin.toFixed(2)):null,
          max:Number(d.snapshotIntervalMax.toFixed(2))},
        arrivalJitterMs:avg(d.snapshotJitterTotal,d.snapshotCount),
        frames:d.frameCount,frameMs:{avg:avg(d.frameTimeTotal,d.frameCount),
          max:Number(d.frameTimeMax.toFixed(2)),over25ms:d.slowFrames},
        renderMode:{interpolated:d.interpolatedFrames,extrapolated:d.extrapolatedFrames,
          bufferUnderruns:d.bufferUnderruns},
        clientScheduling:{
          eventLoopDelayMs:{avg:clientSchedulingDiagnostics.eventLoopSamples?
            Number((clientSchedulingDiagnostics.eventLoopDelayTotal/clientSchedulingDiagnostics.eventLoopSamples).toFixed(2)):null,
            max:Number(clientSchedulingDiagnostics.eventLoopDelayMax.toFixed(2))},
          longTasks:{count:clientSchedulingDiagnostics.longTaskCount,
            totalMs:Number(clientSchedulingDiagnostics.longTaskTotal.toFixed(2)),
            maxMs:Number(clientSchedulingDiagnostics.longTaskMax.toFixed(2))},
          websocketMessages:{count:clientSchedulingDiagnostics.messageCount,
            parseAvgMs:clientSchedulingDiagnostics.messageCount?
              Number((clientSchedulingDiagnostics.messageParseTotal/clientSchedulingDiagnostics.messageCount).toFixed(3)):null,
            parseMaxMs:Number(clientSchedulingDiagnostics.messageParseMax.toFixed(3)),
            handlerAvgMs:clientSchedulingDiagnostics.messageCount?
              Number((clientSchedulingDiagnostics.messageHandlerTotal/clientSchedulingDiagnostics.messageCount).toFixed(3)):null,
            handlerMaxMs:Number(clientSchedulingDiagnostics.messageHandlerMax.toFixed(3)),
            snapshotPayloadKB:Number((clientSchedulingDiagnostics.snapshotPayloadBytes/1024).toFixed(2))}
        }
      }));
      clientSchedulingDiagnostics.eventLoopSamples=0;
      clientSchedulingDiagnostics.eventLoopDelayTotal=0;
      clientSchedulingDiagnostics.eventLoopDelayMax=0;
      clientSchedulingDiagnostics.longTaskCount=0;
      clientSchedulingDiagnostics.longTaskTotal=0;
      clientSchedulingDiagnostics.longTaskMax=0;
      clientSchedulingDiagnostics.messageCount=0;
      clientSchedulingDiagnostics.messageParseTotal=0;
      clientSchedulingDiagnostics.messageParseMax=0;
      clientSchedulingDiagnostics.messageHandlerTotal=0;
      clientSchedulingDiagnostics.messageHandlerMax=0;
      clientSchedulingDiagnostics.snapshotPayloadBytes=0;
      visualDiagnostics={windowStartedAt:at,snapshotCount:0,snapshotIntervalTotal:0,
        snapshotIntervalMin:Infinity,snapshotIntervalMax:0,snapshotJitterTotal:0,
        frameCount:0,frameTimeTotal:0,frameTimeMax:0,slowFrames:0,
        interpolatedFrames:0,extrapolatedFrames:0,bufferUnderruns:0};
    }
  }
  function interpolateStreetlightShadowsById(before,after,t){
    if(!Array.isArray(after))return [];
    if(!Array.isArray(before)||!before.length)return after;
    const previousById=new Map();
    for(const shadow of before)if(Number.isInteger(shadow?.id))previousById.set(shadow.id,shadow);
    return after.map(shadow=>{
      const previous=previousById.get(shadow?.id);
      if(!previous||!Number.isFinite(previous.x)||!Number.isFinite(previous.y))return shadow;
      return {id:shadow.id,x:previous.x+(shadow.x-previous.x)*t,y:previous.y+(shadow.y-previous.y)*t};
    });
  }
  function interpolateIllusionsById(before,after,t){
    if(!Array.isArray(after))return [];
    if(!Array.isArray(before)||!before.length)return after;
    const previousById=new Map();
    for(const illusion of before)if(Number.isInteger(illusion?.id))previousById.set(illusion.id,illusion);
    return after.map(illusion=>{
      const previous=previousById.get(illusion?.id);
      if(!previous||!Number.isFinite(previous.x)||!Number.isFinite(previous.y))return illusion;
      return {id:illusion.id,x:previous.x+(illusion.x-previous.x)*t,y:previous.y+(illusion.y-previous.y)*t};
    });
  }
  function interpolatePrismShotsById(before,after,t){
    if(!Array.isArray(after))return [];
    if(!Array.isArray(before)||!before.length)return after;
    const previousById=new Map();
    for(const shot of before)if(Number.isInteger(shot?.id))previousById.set(shot.id,shot);
    return after.map(shot=>{
      const previous=previousById.get(shot?.id);
      if(!previous||!Number.isFinite(previous.x)||!Number.isFinite(previous.y))return shot;
      return {id:shot.id,x:previous.x+(shot.x-previous.x)*t,y:previous.y+(shot.y-previous.y)*t};
    });
  }
  function interpolateVisualArray(a,b,t){
    if(!a||!b)return b||a||[];
    if(a.length!==b.length)return t<.5?a:b;
    const length=a.length;
    return Array.from({length},(_,i)=>{
      const from=a?.[i],to=b?.[i];
      if(from&&to)return {x:from.x+(to.x-from.x)*t,y:from.y+(to.y-from.y)*t};
      return to||from||null;
    });
  }
  function interpolatePlayerPositions(previous,before,after,t){
    const fromPlayers=before?.players, toPlayers=after?.players;
    if(!Array.isArray(fromPlayers)||!Array.isArray(toPlayers)||fromPlayers.length!==toPlayers.length)
      return interpolateVisualArray(fromPlayers,toPlayers,t);
    const span=Math.max(1,after.at-before.at);
    const t2=t*t,t3=t2*t;
    const h00=2*t3-3*t2+1,h10=t3-2*t2+t;
    const h01=-2*t3+3*t2,h11=t3-t2;
    return fromPlayers.map((from,i)=>{
      const to=toPlayers[i];
      if(!from||!to)return to||from||null;
      const prior=previous?.players?.[i];
      const priorSpan=prior?Math.max(1,before.at-previous.at):span;
      const vx0=prior?(from.x-prior.x)/priorSpan:(to.x-from.x)/span;
      const vy0=prior?(from.y-prior.y)/priorSpan:(to.y-from.y)/span;
      // Match the segment's ending velocity to extrapolation beyond the
      // newest snapshot, avoiding a small speed change at the buffer edge.
      const vx1=(to.x-from.x)/span,vy1=(to.y-from.y)/span;
      const x=h00*from.x+h10*span*vx0+h01*to.x+h11*span*vx1;
      const y=h00*from.y+h10*span*vy0+h01*to.y+h11*span*vy1;
      return {x:clamp(x,Math.min(from.x,to.x),Math.max(from.x,to.x)),
        y:clamp(y,Math.min(from.y,to.y),Math.max(from.y,to.y))};
    });
  }
  function extrapolateVisualPlayers(previous,latest,elapsedMs){
    if(!latest)return previous?.players||[];
    if(!previous||previous.players.length!==latest.players.length||elapsedMs<=0)
      return latest.players;
    const interval=Math.max(1,latest.at-previous.at);
    const factor=elapsedMs/interval;
    return latest.players.map((to,i)=>{
      const from=previous.players[i];
      if(!from||!to)return to||from||null;
      return {
        x:to.x+(to.x-from.x)*factor,
        y:to.y+(to.y-from.y)*factor
      };
    });
  }
  function sampleVisualSnapshot(targetTime){
    if(!visualSnapshots.length)return null;
    const latest=visualSnapshots[visualSnapshots.length-1];
    if(targetTime>=latest.at){
      const previous=visualSnapshots.length>1?visualSnapshots[visualSnapshots.length-2]:null;
      const elapsed=Math.min(VISUAL_MAX_EXTRAPOLATION_MS,targetTime-latest.at);
      return {
        players:extrapolateVisualPlayers(previous,latest,elapsed),
        allies:latest.allies,
        hollows:latest.hollows,
        shadows:latest.shadows,
        illusions:latest.illusions,
        prismShots:latest.prismShots
      };
    }
    let before=visualSnapshots[0],after=latest,previous=null;
    if(targetTime<=before.at){
      return {players:before.players,allies:before.allies,hollows:before.hollows,shadows:before.shadows,illusions:before.illusions,prismShots:before.prismShots};
    }
    for(let i=1;i<visualSnapshots.length;i++){
      if(visualSnapshots[i].at>=targetTime){
        previous=visualSnapshots[i-2]||null;
        before=visualSnapshots[i-1];after=visualSnapshots[i];break;
      }
    }
    const span=after.at-before.at;
    const t=span>0?clamp((targetTime-before.at)/span,0,1):1;
    return {
      players:interpolatePlayerPositions(previous,before,after,t),
      allies:interpolateVisualArray(before.allies,after.allies,t),
      hollows:interpolateVisualArray(before.hollows,after.hollows,t),
      shadows:interpolateStreetlightShadowsById(before.shadows,after.shadows,t),
      illusions:interpolateIllusionsById(before.illusions,after.illusions,t),
      prismShots:interpolatePrismShotsById(before.prismShots,after.prismShots,t)
    };
  }
  function renderWithVisualSmoothing(dt,render){
    if(roomRole==='none'||!visualSnapshots.length){render();return;}
    const now=performance.now();
    const frameMs=Number.isFinite(dt)?dt*1000:0;
    visualDiagnostics.frameCount++;
    visualDiagnostics.frameTimeTotal+=frameMs;
    visualDiagnostics.frameTimeMax=Math.max(visualDiagnostics.frameTimeMax,frameMs);
    if(frameMs>25)visualDiagnostics.slowFrames++;
    const targetTime=now-visualInterpolationDelay();
    const latestSnapshot=visualSnapshots[visualSnapshots.length-1];
    if(targetTime>=latestSnapshot.at)visualDiagnostics.extrapolatedFrames++;
    else if(targetTime<visualSnapshots[0].at)visualDiagnostics.bufferUnderruns++;
    else visualDiagnostics.interpolatedFrames++;
    const sample=sampleVisualSnapshot(targetTime);
    const restore=[];
    const setVisualPosition=(entity,position)=>{
      if(!entity||!position||!Number.isFinite(position.x)||!Number.isFinite(position.y))return;
      restore.push([entity,entity.x,entity.y]);
      entity.x=position.x;entity.y=position.y;
    };
    if(player&&roomRole!=='spectator'&&state==='playing'&&localPredictionPosition){
      setVisualPosition(player,{
        x:localPredictionPosition.x+localPredictionCorrection.x,
        y:localPredictionPosition.y+localPredictionCorrection.y
      });
    }
    for(const teammate of remotePlayers)
      setVisualPosition(teammate,sample.players?.[teammate.slot-1]);
    [survivor,technician,echoAlly,sentinelAlly].forEach((ally,i)=>setVisualPosition(ally,sample.allies?.[i]));
    hollows.forEach((h,i)=>setVisualPosition(h,sample.hollows?.[i]));
    const shadowPositions=new Map((sample.shadows||[]).filter(shadow=>Number.isInteger(shadow?.id)).map(shadow=>[shadow.id,shadow]));
    streetlightShadows.forEach(shadow=>setVisualPosition(shadow,shadowPositions.get(shadow.id)));
    const illusionPositions=new Map((sample.illusions||[]).filter(illusion=>Number.isInteger(illusion?.id)).map(illusion=>[illusion.id,illusion]));
    illusions.forEach(illusion=>setVisualPosition(illusion,illusionPositions.get(illusion.id)));
    const prismShotPositions=new Map((sample.prismShots||[]).filter(shot=>Number.isInteger(shot?.id)).map(shot=>[shot.id,shot]));
    prismShots.forEach(shot=>setVisualPosition(shot,prismShotPositions.get(shot.id)));
    try{render();}
    finally{
      for(let i=restore.length-1;i>=0;i--){
        const [entity,x,y]=restore[i];entity.x=x;entity.y=y;
      }
    }
  }
  function guestInputPacket(){
    const packet={type:'input',keys:moveHeld,joystick:joystickMove};
    if(player&&roomRole!=='none'&&state==='playing')
      packet.pos={x:player.x,y:player.y};
    return packet;
  }
  // Small, wall-validated correction lets host-side collisions and abilities
  // stay close to where the remote player actually sees their character.
  function reconcileRemotePosition(pos){
    if(roomRole!=='host'||!guestPlayer||guestPlayer.hp<=0||state!=='playing')return;
    if(!pos||!Number.isFinite(pos.x)||!Number.isFinite(pos.y))return;
    if(!canStand(pos.x,pos.y,.21)||!clearLine(guestPlayer,pos))return;
    const dx=pos.x-guestPlayer.x,dy=pos.y-guestPlayer.y,d=Math.hypot(dx,dy);
    if(d<=.01||d>1.6)return;
    const now=performance.now();
    const delta=hostLastGuestInput?Math.min(.12,(now-hostLastGuestInput)/1000):.05;
    hostLastGuestInput=now;
    const maxStep=(guestPlayer.dashTime>0?9:3.5)*delta+.15;
    const amount=Math.min(d,maxStep);
    moveEntity(guestPlayer,dx/d*amount,dy/d*amount,.21);
  }
  const sendRoom=m=>{if(roomSocket?.readyState===WebSocket.OPEN)roomSocket.send(JSON.stringify(m));};
  function showNetworkStatus(){
    const status=$('#networkStatus');
    if(!status)return;
    const label=remotePingMs===null?'measuring…':Math.round(remotePingMs)+' ms';
    const healthy=remotePingMs!==null&&remotePingMs<180;
    const stream=snapshotRate===null?'SNAP measuring…':'SNAP '+snapshotRate.toFixed(1)+'/s';
    const gaps=reportedSnapshotGap>0?' · GAP '+Math.round(reportedSnapshotGap)+' ms':'';
    status.textContent=(roomRole==='spectator'?'SPECTATOR':roomRole==='host'?'HOST':'PLAYER '+roomPlayerId)+
      ' · PING '+label+' · '+stream+gaps+
      (remotePingMs!==null&&remotePingMs>250?' · HIGH LATENCY':'');
    status.style.color=remotePingMs===null?'#b1d4d0':healthy?'#8ee8d0':'#ffd19b';
    const gameStatus=$('#gameNetworkStatus');
    if(gameStatus){
      gameStatus.textContent='PING '+label+' · '+stream+(reportedSnapshotGap>180?' · GAP '+Math.round(reportedSnapshotGap)+'ms':'');
      gameStatus.style.color=status.style.color;
    }
  }
  function newGuest(){guestPlayer=structuredClone(player);guestPlayer.slot=2;guestPlayer.x=1.5;guestPlayer.y=1.5;guestPlayer.hp=MAX_HEARTS;guestPlayer.invincible=0;guestPlayer.phaseEchoCharge=0;guestPlayer.phaseEchoTime=0;guestPlayer.phaseEchoGranted=false;guestPlayer.dashTime=0;guestPlayer.dashCooldown=0;guestPlayer.decoys=3;guestPlayer.decoyCooldown=0;guestPlayer.abilityCooldown=0;guestPlayer.abilityCharges=SKILL_MAX_CHARGES[guestClassChoice];guestPlayer.abilityUseSerial=0;guestPlayer.phaseGuardTime=0;guestPlayer.invisibleTime=0;guestPlayer.ghostTrapped=0;guestPlayer.reviveProgress=0;guestPlayer.anchor=null;guestPlayer.bondedOn=null;guestPlayer.trail=[];}
  let extraContextGuest=null;
  function allPlayers(){
    // A player action temporarily swaps the global 'player' reference.
    // Preserve the host AND the original second player when actions or
    // collisions are evaluated for slots 2–5. Otherwise the second player's
    // death can incorrectly appear to be the last survivor.
    const originalHost=guestContextHost||player;
    const originalSecond=extraContextGuest||guestPlayer;
    return [...new Set([originalHost,originalSecond,...extraPlayers]
      .filter(p=>p&&!p.disconnected))];
  }
  function withExtra(slot,fn){
    const i=slot-3,extra=extraPlayers[i];
    if(!extra)return;
    const originalGuest=guestPlayer,originalKeys=remoteKeys,originalStick=remoteStick,
      originalRole=guestClassChoice,previousExtraContext=extraContextGuest;
    extraContextGuest=originalGuest;
    guestPlayer=extra;
    remoteKeys=extraControls[i]?.keys||{up:false,down:false,left:false,right:false};
    remoteStick=extraControls[i]?.stick||{x:0,y:0};
    guestClassChoice=extraControls[i]?.role||'scout';
    try{asGuest(fn);}
    finally{
      extraPlayers[i]=guestPlayer;guestPlayer=originalGuest;remoteKeys=originalKeys;
      remoteStick=originalStick;guestClassChoice=originalRole;
      extraContextGuest=previousExtraContext;
    }
  }
  let extraControls=[0,1,2].map(()=>({
    keys:{up:false,down:false,left:false,right:false},stick:{x:0,y:0},role:'scout'
  }));
  function asGuest(fn){
    if(!guestPlayer)return;
    const own=player,keys=moveHeld,jx=joystickMove.x,jy=joystickMove.y,ownClass=classChoice;
    guestContextHost=own;player=guestPlayer;moveHeld=remoteKeys;joystickMove.x=remoteStick.x;joystickMove.y=remoteStick.y;classChoice=guestClassChoice;
    try{fn();}finally{guestPlayer=player;player=own;moveHeld=keys;joystickMove.x=jx;joystickMove.y=jy;classChoice=ownClass;guestContextHost=null;}
  }
  // Local movement is predicted on a visual-only position. The authoritative
  // player object remains untouched for health, collisions, abilities and goals.
  let localPredictionPosition=null;
  let localPredictionCorrection={x:0,y:0};
  let localPredictionHp=null;
  function resetLocalPrediction(authoritative=player){
    if(!authoritative||!Number.isFinite(authoritative.x)||!Number.isFinite(authoritative.y)){
      localPredictionPosition=null;
      localPredictionCorrection={x:0,y:0};
      localPredictionHp=null;
      return;
    }
    localPredictionPosition={x:authoritative.x,y:authoritative.y};
    localPredictionCorrection={x:0,y:0};
    localPredictionHp=authoritative.hp;
  }
  function reconcileLocalPrediction(authoritative,previousState,nextState){
    if(roomRole==='spectator'||!authoritative){
      resetLocalPrediction(null);
      return;
    }
    if(!localPredictionPosition||previousState!==nextState||nextState!=='playing'||
       authoritative.hp!==localPredictionHp||
       authoritative.bondedOn||authoritative.ghostTrapped>0){
      resetLocalPrediction(authoritative);
      return;
    }
    const visibleX=localPredictionPosition.x+localPredictionCorrection.x;
    const visibleY=localPredictionPosition.y+localPredictionCorrection.y;
    const error=Math.hypot(authoritative.x-visibleX,authoritative.y-visibleY);
    // Large differences usually mean a respawn, teleport or collision-state
    // transition. Snap those; blend ordinary network drift without a visible pop.
    if(error>1.25){
      resetLocalPrediction(authoritative);
      return;
    }
    localPredictionPosition={x:authoritative.x,y:authoritative.y};
    localPredictionCorrection={x:visibleX-authoritative.x,y:visibleY-authoritative.y};
  }
  function advanceLocalPrediction(dt){
    if(roomRole==='none'||roomRole==='spectator'||!localPredictionPosition||!player)return;
    if(state!=='playing'||player.hp<=0||player.bondedOn||player.ghostTrapped>0){
      resetLocalPrediction(player);
      return;
    }
    if(player.dashTime>0&&player.dashDir){
      const dx=player.dashDir.x*9*dt,dy=player.dashDir.y*9*dt;
      if(player.phaseEchoTime>0)movePhaseEcho(localPredictionPosition,dx,dy);
      else moveEntity(localPredictionPosition,dx,dy,.21,.32);
      const decay=Math.exp(-Math.max(0,dt)/.10);
      localPredictionCorrection.x*=decay;
      localPredictionCorrection.y*=decay;
      return;
    }
    let vx=(moveHeld.right?1:0)-(moveHeld.left?1:0)+joystickMove.x;
    let vy=(moveHeld.down?1:0)-(moveHeld.up?1:0)+joystickMove.y;
    const magnitude=Math.hypot(vx,vy);
    if(magnitude>1){vx/=magnitude;vy/=magnitude;}
    if(vx||vy){
      const prismSlow=Math.min(5,player.prismSlowStacks||0)*.2;
      const bonded=allPlayers().some(p=>p.hp>0&&!p.disconnected&&p.bondedOn===player.slot);
      const speed=3.5*(1-prismSlow)*(bonded?BOND_WALK_MULTIPLIER:1)*dt;
      if(player.phaseEchoTime>0)
        movePhaseEcho(localPredictionPosition,vx*speed,vy*speed);
      else
        moveEntity(localPredictionPosition,vx*speed,vy*speed,.21,.30);
    }
    // Corrections decay over time instead of snapping the rendered character.
    const decay=Math.exp(-Math.max(0,dt)/.10);
    localPredictionCorrection.x*=decay;
    localPredictionCorrection.y*=decay;
  }
  function guestAction(name,touch=false,target=null){
    if(roomRole==='none')return false;
    // The authoritative server owns movement and dash activation. Do NOT
    // move the character or start a local dash before server confirmation:
    // that created visible desync around walls and Hollow collisions.
    const action={type:'action',name};
    if(name==='dash'){
      const vx=(moveHeld.right?1:0)-(moveHeld.left?1:0)+joystickMove.x;
      const vy=(moveHeld.down?1:0)-(moveHeld.up?1:0)+joystickMove.y;
      const magnitude=Math.hypot(vx,vy);
      const facing=player?.facing||{x:1,y:0};
      // Preserve the exact joystick heading, including diagonal input.
      // Wall contact is resolved by the server's axis-by-axis collision.
      action.direction=magnitude>.08?{x:vx/magnitude,y:vy/magnitude}:{x:facing.x,y:facing.y};
    }
    if(name==='dash'&&touch)action.touch=true;
    if(name==='ability'&&target)action.target=target;
    sendRoom(action);
    return true;
  }

  // Temporary developer shortcut. Skipped runs never enter the best-time record.
  let rewindTargeting=false,rewindTargetIndex=0;
  let anchorTargeting=false,anchorTargetIndex=0,anchorMarkPendingAt=0,bondTargeting=false,bondTargetIndex=0;
  const ANCHOR_RADIUS=5.5,BOND_RADIUS=5.5,BOND_WALK_MULTIPLIER=1.3;
  let developerSkipped=false;
  let classChoice = 'scout';
  let elapsed = 0, overallElapsed = 0, clock = 0, toastUntil = 0, hitFlash = 0, alertLevel = 0;
  let lastFrame = 0, audioCtx = null, soundEnabled = false, best = 0;
  let musicBus=null,musicNextAt=0,musicStep=0,musicStage=0,musicMuted=false;
  let nextAmbientAt = 0, nextWarningAt = 0, previousThreat = 0;
  let CAMERA_ZOOM = 1.65;
  let viewportResizePending=true;
  function sizeGameViewport(){
    // Layout measurements are needed only after a real viewport/container
    // resize. Reading getBoundingClientRect on every animation frame can
    // repeatedly force synchronous layout and slow every stage in solo play.
    if(!viewportResizePending)return;
    viewportResizePending=false;
    // The multiplayer headless engine has no real browser layout; leave its
    // original fixed simulation viewport untouched.
    if(typeof window==='undefined'||typeof window.matchMedia!=='function')return;
    const desktop=window.matchMedia('(min-width:981px) and (pointer:fine)').matches;
    const mobileLandscape=!desktop&&window.innerWidth>window.innerHeight;
    const fitViewport=desktop||mobileLandscape;
    const wrap=$('#gameWrapper');
    if(!wrap)return;
    const rect=wrap.getBoundingClientRect();
    // Landscape touch uses the whole game area, like desktop, instead
    // of rendering a 992x672 canvas into a narrow center column.
    const nextW=fitViewport?Math.max(320,Math.round(rect.width)):992;
    const nextH=fitViewport?Math.max(240,Math.round(rect.height)):672;
    // Landscape phones have a much shorter viewport than desktop.
    // Target ~31 tiles across (the Stage 1 desktop field of view), rather
    // than imposing desktop's 1.65x minimum zoom on a narrower screen.
    const nextZoom=mobileLandscape?
      Math.max(0.75,nextW/(31*TILE)):
      desktop?Math.max(1.65,nextW/(COLS*TILE),nextH/(ROWS*TILE)):1.65;
    if(nextW===W&&nextH===H&&Math.abs(nextZoom-CAMERA_ZOOM)<.001)return;
    W=nextW;H=nextH;CAMERA_ZOOM=nextZoom;
    canvas.width=W;canvas.height=H;
    darknessCanvas.width=W;darknessCanvas.height=H;
    if(player&&grid)updateCamera(0,true);
  }
  // The headless server supplies an empty window stub; only install browser listeners when supported.
  if(typeof window!=='undefined'&&typeof window.addEventListener==='function'){
    const markViewportResize=()=>{viewportResizePending=true;};
    window.addEventListener('resize',markViewportResize,{passive:true});
    window.addEventListener('orientationchange',markViewportResize,{passive:true});
    if(typeof ResizeObserver!=='undefined'){
      const gameWrapper=$('#gameWrapper');
      if(gameWrapper)new ResizeObserver(markViewportResize).observe(gameWrapper);
    }
  }
  const SCOUT_STUN_RADIUS = 5.5;
  const MEDIC_HEAL_RADIUS = 5.5;
  const SKILL_COOLDOWN = {scout:13,medic:26,invisibler:14,teleporter:16,illusioner:20,rewinder:13,anchor:7,symbiote:13};
  const SKILL_MAX_CHARGES = {scout:1,medic:2,invisibler:1,teleporter:1,illusioner:2,rewinder:2,anchor:1,symbiote:1};
  const ROLE_DETAILS={
    scout:{label:'SCOUT',skill:'STUN SHOCKWAVE',ready:'PULSE READY'},
    medic:{label:'MEDIC',skill:'HEALING BURST',ready:'HEAL READY'},
    invisibler:{label:'INVISIBLER',skill:'VANISH',ready:'VANISH READY'},
    teleporter:{label:'TELEPORTER',skill:'PHASE GUARD',ready:'GUARD READY'},
    illusioner:{label:'ILLUSIONER',skill:'PHANTOM DOUBLE',ready:'PHANTOM READY'},
    rewinder:{label:'REWINDER',skill:'TARGET REWIND',ready:'REWIND READY'},
    anchor:{label:'ANCHOR',skill:'TARGET ANCHOR RETURN',ready:'ANCHOR READY'},
    symbiote:{label:'SYMBIOTE',skill:'ATTACH TO TEAMMATE',ready:'BOND READY'}
  };
  const ROLE_DESCRIPTIONS={
    scout: "Release a shockwave that stuns Hollows and Streetlight shadows within 5.5 tiles for 2.5 seconds.",
    medic: "Restore 1 heart to yourself. At full health, heal one randomly chosen injured teammate within 5.5 tiles. No charge is spent if nobody needs healing.",
    invisibler: "Become invisible for 4 seconds, breaking Hollow pursuit and hiding your trail.",
    teleporter: "Activate Phase Guard for 16 seconds. If a Hollow strikes during this period, teleport to safety.",
    illusioner: "Summon an invincible roaming phantom that distracts Hollows and draws Streetlight shadows for 5 seconds. Two phantoms can roam at once without replacing each other.",
    rewinder: "Choose yourself, a teammate, a Hollow, or a Streetlight shadow within 5.5 tiles; return that target to its position 3 seconds ago. Players gain 2 seconds of protection.",
    anchor: "Choose yourself or a living teammate within 5.5 tiles. Marking yourself leaves a fixed anchor at your location; marking a teammate attaches the anchor to them as they move. Press Skill again to teleport to the anchor, or automatically return there when hit by damage without losing a heart. Returning grants 2 seconds of protection and consumes the mark. Hollows cannot be marked.",
    symbiote: "Bond with a teammate within 5.5 tiles to boost their walking speed by 30%. Press Skill again to emerge freely, or emerge automatically at the hit location when the teammate loses a heart (including their final heart). Gain 2 seconds of invincibility and start the 13-second cooldown only on emergence."
};
  function skillDescription(role){
    const charges=SKILL_MAX_CHARGES[role];
    return `${charges} ${charges===1?'CHARGE':'CHARGES'} · ${SKILL_COOLDOWN[role]}s COOLDOWN`;
  }
  function refreshActionDescription(action){
    const details=$('#skillTooltip');
    if(!details)return;
    const role=validRole(classChoice);
    const descriptions={
      skill:{title:ROLE_DETAILS[role].skill.split(' · ')[0],
        body:ROLE_DESCRIPTIONS[role],
        meta:skillDescription(role)},
      dash:{title:'DASH · QUICK ESCAPE',
        body:'Surge in your movement or facing direction for 0.24 seconds at 2.5 tiles. Dashing makes noise unless you are invisible.',
        meta:'3.5s COOLDOWN · DIRECTIONAL'},
      decoy:{title:'DECOY · SOUND DISTRACTION',
        body:'Throw a sound decoy about 3.3 tiles ahead to lure Hollows. It lasts 5 seconds and creates a noise pulse with an 11-tile radius.',
        meta:'3 CHARGES · 2s COOLDOWN · 11-TILE NOISE RADIUS'},
      use:{title:'USE · INTERACT',
        body:'Interact with nearby survivors, the technician, and the relays.',
        meta:'RANGE: ABOUT 1.5 TILES · NO COOLDOWN'}
    };
    const info=descriptions[action]||descriptions.skill;
    details.querySelector('.skill-description-title').textContent=info.title;
    details.querySelector('.skill-description-body').textContent=info.body;
    details.querySelector('.skill-description-meta').textContent=info.meta+
      (technician?.rescued&&action!=='use'?' · TECHNICIAN: 30% FASTER':'');
  }
  const validRole=role=>Object.hasOwn(ROLE_DETAILS,role)?role:'scout';
  const TECHNICIAN_COOLDOWN_FACTOR=.70;
  const cooldownFactor=()=>technician?.rescued?TECHNICIAN_COOLDOWN_FACTOR:1;
  const alliesReady=()=>survivor.rescued&&dist(survivor,exit)<2.0&&(!technician||(technician.rescued&&dist(technician,exit)<2.0))&&(!echoAlly||(echoAlly.rescued&&dist(echoAlly,exit)<2.0))&&(!sentinelAlly||(sentinelAlly.rescued&&dist(sentinelAlly,exit)<2.0));
  // A room with one player has one exit requirement; a room with two
  // players requires BOTH survivors to reach the elevator together.
  // All living players must reach the elevator; a downed player spectates.
  const playersAtExit=()=>allPlayers().every(p=>p.hp<=0||dist(p,exit)<1.1);
  let skillWaves = [];
  // Histories live only on the authoritative simulation, never in network snapshots.
  const rewindHistory=new WeakMap();
  const REWIND_SECONDS=3,REWIND_RADIUS=5.5;
  const hollowRewindHistory=new WeakMap();
  const shadowRewindHistory=new WeakMap();
  const camera = {x:0,y:0};
  let moveHeld = { up: false, down: false, left: false, right: false }, frameIndex = 0;
  const joystickMove={x:0,y:0};
  let rand = () => Math.random();
  try { best = Number(localStorage.getItem('last-light-best') || 0) || 0; } catch (e) { /* storage optional */ }
  const TILE_CENTER = (x, y) => ({ x: x + .5, y: y + .5 });
  const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  const keyOf = (x, y) => y * COLS + x;
  const tileAt = p => ({ x: Math.floor(p.x), y: Math.floor(p.y) });
  const inBounds = (x, y) => x >= 0 && y >= 0 && x < COLS && y < ROWS;
  const floorAt = (x, y) => inBounds(x, y) && grid[y][x] === 0;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const rng = seed => () => { seed = (Math.imul(1664525, seed) + 1013904223) | 0; return (seed >>> 0) / 4294967296; };
  const dirs = [[1,0],[-1,0],[0,1],[0,-1]];
  const shuffle = arr => { for (let i=arr.length-1;i>0;i--) { const j=Math.floor(rand()*(i+1)); [arr[i],arr[j]]=[arr[j],arr[i]]; } return arr; };
  const neighbors = (x,y) => dirs.map(([dx,dy])=>({x:x+dx,y:y+dy})).filter(p=>floorAt(p.x,p.y));

  function buildMaze(seed, extraLoops) {
    // A twisting, interconnected labyrinth with irregular chambers, side paths,
    // occasional two-wide passages and multiple alternate routes.
    rand=rng(seed);
    grid=Array.from({length:ROWS},()=>Array(COLS).fill(1));
    roomTiles=new Set();
    const carve=(x,y,room=false)=>{
      if(x<1||y<1||x>=COLS-1||y>=ROWS-1)return;
      grid[y][x]=0;
      if(room)roomTiles.add(keyOf(x,y));
    };
    // Start with a fully connected depth-first maze, not a sparse chain of rooms.
    const stack=[[1,1]];carve(1,1);
    while(stack.length){
      const [x,y]=stack[stack.length-1];
      const options=shuffle(dirs.map(([dx,dy])=>({x:x+2*dx,y:y+2*dy,mx:x+dx,my:y+dy})))
        .filter(p=>p.x>0&&p.y>0&&p.x<COLS-1&&p.y<ROWS-1&&grid[p.y][p.x]===1);
      if(!options.length){stack.pop();continue;}
      const n=options[0];carve(n.mx,n.my);carve(n.x,n.y);stack.push([n.x,n.y]);
    }
    // Broaden selected passages to create varied junctions and escape routes.
    for(let y=2;y<ROWS-2;y++)for(let x=2;x<COLS-2;x++){
      if(grid[y][x]!==1)continue;
      const horizontal=grid[y][x-1]===0&&grid[y][x+1]===0;
      const vertical=grid[y-1][x]===0&&grid[y+1][x]===0;
      if((horizontal||vertical)&&rand()<extraLoops*.65)carve(x,y);
    }
    // Irregular chambers are carved into the maze without sealing any corridors.
    // Their floors are contiguous but sizes and placements vary by floor/seed.
    const roomCount=levelIndex<STAGE_ONE_FLOORS?3+Math.floor(rand()*3):12+Math.floor(rand()*5);
    const rooms=[];
    for(let attempt=0;attempt<(levelIndex<STAGE_ONE_FLOORS?85:300)&&rooms.length<roomCount;attempt++){
      const w=levelIndex<STAGE_ONE_FLOORS?3+Math.floor(rand()*2):4+Math.floor(rand()*4);
      const h=levelIndex<STAGE_ONE_FLOORS?3+Math.floor(rand()*2):4+Math.floor(rand()*3);
      const x=2+Math.floor(rand()*(COLS-w-4));
      const y=2+Math.floor(rand()*(ROWS-h-4));
      if(x<5&&y<5)continue;
      if(rooms.some(r=>x<r.x+r.w+2&&x+w+2>r.x&&y<r.y+r.h+2&&y+h+2>r.y))continue;
      rooms.push({x,y,w,h});
      for(let yy=y;yy<y+h;yy++)for(let xx=x;xx<x+w;xx++)carve(xx,yy,true);
      // Add a staggered alcove to some rooms for less rectangular layouts.
      if(rand()<.55){
        const side=Math.floor(rand()*4);
        const ax=side===0?x-1:side===1?x+w:x+Math.floor(w/2);
        const ay=side===2?y-1:side===3?y+h:y+Math.floor(h/2);
        carve(ax,ay,true);
      }
    }
    // Short side corridors and extra crossroads add navigational layers.
    for(let i=0;i<(levelIndex<STAGE_ONE_FLOORS?12:42);i++){
      const x=2+Math.floor(rand()*(COLS-4)),y=2+Math.floor(rand()*(ROWS-4));
      if(grid[y][x]!==1)continue;
      const open=dirs.filter(([dx,dy])=>grid[y+dy][x+dx]===0).length;
      if(open>=2&&rand()<.45)carve(x,y);
    }
    // Even-height maps leave an extra inner row below the final odd-row
    // maze passages. Extend each existing passage into that row so it is
    // playable instead of appearing as an unnecessary solid wall strip.
    if(ROWS%2===0){
      for(let x=1;x<COLS-1;x++){
        if(grid[ROWS-3][x]===0)carve(x,ROWS-2);
      }
    }
    // Remove only one-tile isolated pillars inside walkable rooms. Long wall
    // structures and maze branches remain intact.
    for(let pass=0;pass<2;pass++){
      const singles=[];
      for(let y=2;y<ROWS-2;y++)for(let x=2;x<COLS-2;x++){
        if(grid[y][x]!==1)continue;
        if(dirs.every(([dx,dy])=>grid[y+dy][x+dx]===0))singles.push([x,y]);
      }
      for(const [x,y] of singles)carve(x,y);
    }
    cells=[];
    for(let y=1;y<ROWS-1;y++)for(let x=1;x<COLS-1;x++)
      if(grid[y][x]===0)cells.push({x,y});
  }
  function distanceMap(from) {
    const result = new Int16Array(COLS*ROWS).fill(-1), queue=[from], k=keyOf(from.x,from.y);result[k]=0;
    for(let head=0;head<queue.length;head++){
      const p=queue[head];for(const n of neighbors(p.x,p.y)){
        const id=keyOf(n.x,n.y);if(result[id]!==-1)continue;
        result[id]=result[keyOf(p.x,p.y)]+1;queue.push(n);
      }
    }
    return result;
  }
  function selectSpot(avoid, minimum, distances, bias=true, exclusion=null) {
    const outsideExclusion=p=>!exclusion||Math.hypot(p.x-exclusion.x,p.y-exclusion.y)>exclusion.radius;
    const choices=cells.filter(p=>outsideExclusion(p)&&avoid.every(a=>Math.abs(a.x-p.x)+Math.abs(a.y-p.y)>=minimum));
    const pool=choices.length?choices:cells.filter(p=>outsideExclusion(p)&&avoid.every(a=>!(a.x===p.x&&a.y===p.y)));
    if(!pool.length)return exclusion?null:{x:1,y:1};
    const ordered=pool.slice().sort((a,b)=>distances[keyOf(b.x,b.y)]-distances[keyOf(a.x,a.y)]);
    return ordered[Math.floor(rand()*Math.max(1,Math.round(ordered.length*(bias?.28:1))))];
  }
  // Spectator camera selection is local-only; it never changes the server's
  // player state or interferes with teammate revival.
  let spectatorSlot=null,spectatorStickLatch=false;
  function spectatorCandidates(){
    return remotePlayers.filter(p=>p.hp>0&&!p.disconnected)
      .sort((a,b)=>a.slot-b.slot);
  }
  function spectatedPlayer(){
    if(!player||(player.hp>0&&roomRole!=='spectator')||state!=='playing')return null;
    const living=spectatorCandidates();
    if(!living.length){spectatorSlot=null;return null;}
    let selected=living.find(p=>p.slot===spectatorSlot);
    if(!selected){selected=living[0];spectatorSlot=selected.slot;}
    return selected;
  }
  function cycleSpectator(direction){
    if(!player||(player.hp>0&&roomRole!=='spectator')||state!=='playing')return;
    const living=spectatorCandidates();
    if(!living.length)return;
    const current=living.findIndex(p=>p.slot===spectatorSlot);
    const next=current<0?0:(current+(direction<0?-1:1)+living.length)%living.length;
    spectatorSlot=living[next].slot;
    updateCamera(0,true);
  }
  function mobileSideCropPixels(){
    const mobile=typeof window!=='undefined'&&typeof window.matchMedia==='function'&&
      window.matchMedia('(max-width:980px), (hover:none) and (pointer:coarse)').matches;
    return mobile?Math.min(W/2,3.5*TILE*CAMERA_ZOOM):0;
  }
  function cameraTarget(){
    const viewW=W/CAMERA_ZOOM,viewH=H/CAMERA_ZOOM;
    const sideCropWorld=mobileSideCropPixels()/CAMERA_ZOOM;
    // The camera still centres the player in the middle of the canvas.
    // At map edges, clamp against the narrower visible area, not the
    // hidden black side strips, so the player and nearby maze stay visible.
    const minCameraX=-sideCropWorld;
    const maxCameraX=Math.max(minCameraX,COLS*TILE-viewW+sideCropWorld);
    // Downed players may switch between living teammates.
    const focus=player.hp<=0?(spectatedPlayer()||player):player;
    return {
      x:clamp(focus.x*TILE-viewW/2,minCameraX,maxCameraX),
      y:clamp(focus.y*TILE-viewH/2,0,Math.max(0,ROWS*TILE-viewH))
    };
  }
  function updateCamera(dt, snap=false){
    if(!player)return;
    const target=cameraTarget();
    const ease=snap?1:1-Math.exp(-9*dt);
    camera.x+=(target.x-camera.x)*ease;
    camera.y+=(target.y-camera.y)*ease;
  }
  function buildLevel(index) {
    // Hearts carry across floors in the same run. A fresh run (floor 1)
    // always starts with nine hearts. Only the Medic skill restores health.
    // A downed player returns with one heart at the start of the next floor.
    const hostDisconnected=!!player?.disconnected;
    const carriedHealth=index>0&&player?Math.max(1,Math.min(MAX_HEARTS,player.hp)):MAX_HEARTS;
    const guestCarriedHealth=index>0&&guestPlayer?Math.max(1,Math.min(MAX_HEARTS,guestPlayer.hp)):MAX_HEARTS;
    const extraCarriedHealth=extraPlayers.map(p=>index>0&&p?Math.max(1,Math.min(MAX_HEARTS,p.hp)):MAX_HEARTS);
    const extraActive=extraPlayers.map(Boolean);
    levelIndex=index;const cfg=CONFIGS[index];
    spectatorSlot=null;spectatorStickLatch=false;
    COLS=cfg.stage===4?STAGE_FOUR_SIZE.cols:cfg.stage===3?STAGE_THREE_SIZE.cols:cfg.stage===2?STAGE_TWO_SIZE.cols:31;
    ROWS=cfg.stage===4?STAGE_FOUR_SIZE.rows:cfg.stage===3?STAGE_THREE_SIZE.rows:cfg.stage===2?STAGE_TWO_SIZE.rows:21;
    buildMaze(cfg.seed+runSeed,cfg.loops);
    const start={x:1,y:1}, distances=distanceMap(start), reserved=[start];
    mirrors=[];
    if(cfg.stage===4){
      // Place diagonal mirrors throughout Stage 4 corridor corners.
      const mirrorSpots=[];
      for(const p of cells){
        const up=grid[p.y-1]?.[p.x]!==0,right=grid[p.y]?.[p.x+1]!==0;
        const down=grid[p.y+1]?.[p.x]!==0,left=grid[p.y]?.[p.x-1]!==0;
        // Orient each mirror so incoming corridor light reflects into
        // the other open corridor, rather than back into the corner wall.
        if(up&&left)mirrorSpots.push({x:p.x+.18,y:p.y+.18,orientation:'\\'});
        if(up&&right)mirrorSpots.push({x:p.x+.82,y:p.y+.18,orientation:'/'});
        if(down&&left)mirrorSpots.push({x:p.x+.18,y:p.y+.82,orientation:'/'});
        if(down&&right)mirrorSpots.push({x:p.x+.82,y:p.y+.82,orientation:'\\'});
      }
      // Use every eligible diagonal corner, with at most one mirror per tile.
      const mirrorPool=mirrorSpots.filter(p=>reserved.every(a=>
        Math.abs(a.x-Math.floor(p.x))+Math.abs(a.y-Math.floor(p.y))>=1));
      for(const p of mirrorPool){
        const tile={x:Math.floor(p.x),y:Math.floor(p.y)};
        if(reserved.some(a=>a.x===tile.x&&a.y===tile.y))continue;
        reserved.push(tile);
        mirrors.push(p);
      }
    }
    exit=selectSpot(reserved,cfg.stage>=2?35:18,distances);reserved.push(exit);
    cores=[];
    for(let i=0;i<cfg.cores;i++) {const p=selectSpot(reserved,cfg.stage>=2?13:8,distances,i===0);reserved.push(p);cores.push({...TILE_CENTER(p.x,p.y),collected:false});}
    const switchSpot=selectSpot(reserved,cfg.stage>=2?13:7,distances,false);reserved.push(switchSpot);
    relay={...TILE_CENTER(switchSpot.x,switchSpot.y),active:false};
    exit={...TILE_CENTER(exit.x,exit.y)};
    const survivorSpot=selectSpot(reserved,cfg.stage>=2?13:7,distances,false);reserved.push(survivorSpot);
    survivor={...TILE_CENTER(survivorSpot.x,survivorSpot.y),variant:cfg.allyVariant||'survivor',rescued:false,extracted:false,followPath:[],followIndex:0,repath:0};
    technician=null;
    if(cfg.stage>=2){
      const techSpot=selectSpot(reserved,13,distances,false);reserved.push(techSpot);
      technician={...TILE_CENTER(techSpot.x,techSpot.y),variant:'technician',rescued:false,extracted:false,followPath:[],followIndex:0,repath:0};
    }
    echoAlly=null;
    if(cfg.stage>=3){
      const echoSpot=selectSpot(reserved,13,distances,false);reserved.push(echoSpot);
      echoAlly={...TILE_CENTER(echoSpot.x,echoSpot.y),variant:'echo',rescued:false,extracted:false,followPath:[],followIndex:0,repath:0};
    }
    sentinelAlly=null;
    if(cfg.stage===4){
      const sentinelSpot=selectSpot(reserved,13,distances,false);reserved.push(sentinelSpot);
      sentinelAlly={...TILE_CENTER(sentinelSpot.x,sentinelSpot.y),variant:'sentinel',rescued:false,extracted:false,followPath:[],followIndex:0,repath:0};
    }
    player={slot:1,bondedOn:null,...TILE_CENTER(1,1),sanctuaryIdle:0,sanctuaryActive:false,hp:hostDisconnected?0:carriedHealth,disconnected:hostDisconnected,invincible:0,phaseEchoCharge:0,phaseEchoTime:0,phaseEchoGranted:false,dashCooldown:0,dashTime:0,dashDir:{x:1,y:0},decoys:3,decoyCooldown:0,facing:{x:1,y:0},trail:[],abilityCooldown:0,abilityCharges:SKILL_MAX_CHARGES[classChoice],anchor:null};
    if(roomRole==='host'&&guestPlayer){newGuest();guestPlayer.hp=guestCarriedHealth;}
    for(let i=0;i<3;i++){
      if(extraActive[i]){
        extraPlayers[i]=structuredClone(player);
        extraPlayers[i].slot=i+3;
        extraPlayers[i].abilityCharges=SKILL_MAX_CHARGES[extraControls[i].role];
        extraPlayers[i].hp=extraCarriedHealth[i];
      }
    }
    hollows=[];
    // Stage III: double normal and Ghost Hollows, and add five Invisible Hollows.
    const baseEnemies=cfg.stage===3?cfg.enemies-3:cfg.enemies;
    const baseStandardCount=Math.max(1,Math.round(baseEnemies*.10));
    const baseInvisibleCount=Math.round(baseEnemies*.40)+(cfg.stage===3?1:0);
    const baseGhostCount=cfg.stage===3?Math.max(0,cfg.enemies-baseStandardCount-baseInvisibleCount):0;
    const standardCount=cfg.stage===3?baseStandardCount:baseStandardCount;
    const stageThreeInvisibleCounts=[6,6,6,6,7,7,7,7,7];
    const invisibleCount=cfg.stage===3?stageThreeInvisibleCounts[cfg.sourceFloor-1]:baseInvisibleCount;
    const stageThreeGhostCounts=[18,18,19,19,20];
    const ghostCount=cfg.stage===3?stageThreeGhostCounts[cfg.stageFloor-1]:0;
    const stageFourLumenCount=cfg.stage===4?[9,12,15][cfg.stageFloor-1]:0;
    const stageFourWatcherCount=cfg.stage===4?3:0;
    const stageFourNormalCount=cfg.stage===4?cfg.stageFloor+2:0;
    const totalEnemies=cfg.stage===3?standardCount+invisibleCount+ghostCount:cfg.stage===4?stageFourLumenCount+stageFourWatcherCount+stageFourNormalCount:cfg.enemies;
    // Stage 4 streetlights use farthest-point placement so they cover the
    // maze instead of clustering around the same central region.
    const streetlightSpots=[];
    if(cfg.stage===4){
      // Keep Streetlights outside the initial survivor spawn's 7-tile light radius.
      const available=cells.filter(p=>!reserved.some(a=>a.x===p.x&&a.y===p.y)
        &&Math.hypot(p.x-start.x,p.y-start.y)>7);
      while(streetlightSpots.length<stageFourLumenCount&&available.length){
        let bestIndex=0,bestScore=-Infinity;
        for(let k=0;k<available.length;k++){
          const p=available[k];
          const score=streetlightSpots.length
            ?Math.min(...streetlightSpots.map(q=>Math.hypot(p.x-q.x,p.y-q.y)))
            :Math.hypot(p.x-(COLS/2),p.y-(ROWS/2));
          if(score>bestScore){bestScore=score;bestIndex=k;}
        }
        streetlightSpots.push(available.splice(bestIndex,1)[0]);
      }
    }
    // Give each Streetlight its own local patrol loop. Waypoints are
    // unique across lamps, stay outside the spawn exclusion zone, and remain
    // close to that lamp's initial position to prevent the lamps converging.
    const streetlightPatrolRoutes=[];
    if(cfg.stage===4){
      const patrolPool=cells.filter(p=>
        Math.hypot(p.x-start.x,p.y-start.y)>7&&
        !streetlightSpots.some(q=>q.x===p.x&&q.y===p.y));
      for(const home of streetlightSpots){
        const route=[];
        while(route.length<4&&patrolPool.length){
          let bestIndex=-1,bestScore=Infinity;
          for(let k=0;k<patrolPool.length;k++){
            const p=patrolPool[k];
            const distance=Math.hypot(p.x-home.x,p.y-home.y);
            if(distance>5)continue;
            const score=distance+(route.length
              ?Math.max(0,2.5-Math.min(...route.map(q=>Math.hypot(p.x-q.x,p.y-q.y))))*3
              :0);
            if(score<bestScore){bestScore=score;bestIndex=k;}
          }
          if(bestIndex<0)break;
          route.push(patrolPool.splice(bestIndex,1)[0]);
        }
        streetlightPatrolRoutes.push(route.map(q=>TILE_CENTER(q.x,q.y)));
      }
    }
    for(let i=0;i<totalEnemies;i++) {
      const isStageTwoHunter=cfg.stage===2&&i===0;
      const hunterCorner={x:COLS-2,y:ROWS-2};
      const hunterSpot=isStageTwoHunter
        ?cells.filter(q=>Math.hypot(q.x-start.x,q.y-start.y)>7&&reserved.every(a=>Math.abs(a.x-q.x)+Math.abs(a.y-q.y)>=8))
          .sort((a,b)=>Math.hypot(a.x-hunterCorner.x,a.y-hunterCorner.y)-Math.hypot(b.x-hunterCorner.x,b.y-hunterCorner.y))[0]
        :null;
      const p=hunterSpot||(cfg.stage===4&&i<stageFourLumenCount&&streetlightSpots[i]
        ?streetlightSpots[i]:selectSpot(reserved,cfg.stage>=2?8:5,distances,false,{x:start.x,y:start.y,radius:7}));
      // If the map has no remaining valid tile, skip the spawn rather than
      // violating the seven-tile safe zone around the player's start.
      if(!p)continue;
      reserved.push(p);
      const variant=cfg.stage===3?(i<standardCount?'standard':i<standardCount+invisibleCount?'invisible':'ghost'):
        cfg.stage===2?(i===0?'hunter':i<=3?'dasher':'standard'):
        cfg.stage===4?(i<stageFourLumenCount?'streetlight':i<stageFourLumenCount+stageFourWatcherCount?'prism':'standard'):(cfg.enemyVariant||'standard');
      hollows.push({x:p.x+.5,y:p.y+.5,variant,home:{x:p.x,y:p.y},speed:cfg.speed*(.9+rand()*.18)*(variant==='hunter' ? 1.15 : variant==='streetlight' ? 0.4 : 1),
        path:[],pathIndex:0,repath:0,mode:'patrol',chaseUntil:0,target:null,angle:rand()*6.28,
        wobble:rand()*10,patrolWait:rand()*1.6,searchPoints:0,heardAt:-100,stunned:0,hunterPauseTimer:0,
        dashCooldown:variant==='dasher'?2+rand()*1.5:0,dashTime:0,dashDir:{x:0,y:0},
        invisibilityCycle:variant==='invisible'?rand()*6:0,
        ghostAngle:variant==='ghost'?rand()*Math.PI*2:0,
        streetPhase:'move',streetTimer:variant==='streetlight'?20+rand()*12:0,
        streetPatrolPoints:variant==='streetlight'?(streetlightPatrolRoutes[i]||[]):[],streetPatrolIndex:0,
        streetlightLightOn:false,lightRadius:0,lightSegments:[],lightRecalc:0,streetTargetSlot:null,
        streetExposure:{},streetShadowSpawnedSlots:[],prismCooldown:2+rand()*2,prismBurstRemaining:0,prismBurstTimer:0,prismWobble:rand()*6.28});
    }
    decoys=[];illusions=[];noiseEvents=[];skillWaves=[];streetlightShadows=[];prismShots=[];prismFields=[];elapsed=0;alertLevel=0;hitFlash=0;particles=[];
    nextAmbientAt=clock+2;nextWarningAt=clock;previousThreat=0;
    updateCamera(0,true);
    // Keep the current stage and floor visible on desktop and mobile.
    const stageFloorLabel=`STAGE ${String(cfg.stage).padStart(2,'0')} · FLOOR ${String(cfg.stageFloor).padStart(2,'0')} / ${String(cfg.stage===1?STAGE_ONE_FLOORS:cfg.stage===2?STAGE_TWO_FLOORS:cfg.stage===3?STAGE_THREE_FLOORS:STAGE_FOUR_FLOORS).padStart(2,'0')}`;
    if(ui.mobileStage)ui.mobileStage.textContent=stageFloorLabel;
    if(ui.desktopStage)ui.desktopStage.textContent=stageFloorLabel;
    ui.allyLabel.textContent=cfg.stage>=2?'ALLIES':'SURVIVOR';
    ui.rescueObjective.textContent=cfg.stage===4?'✚ Rescue all four allies':cfg.stage>=2?'✚ Rescue both allies':'✚ Rescue the survivor';
    const gameShell=$('.game-shell');
    gameShell.classList.toggle('stage-two',cfg.stage===2);
    gameShell.classList.toggle('stage-three',cfg.stage===3);
    gameShell.classList.toggle('stage-four',cfg.stage===4);
    gameShell.style.setProperty('--stage-accent',cfg.theme?.glow||'#7ae3c5');
    updateUI();
  }
  // Reuse path-search memory across calls. Many active Stage 4 shadows can
  // request paths in the same simulation window; allocating and clearing a
  // full maze-sized array and queue for every request creates avoidable GC work.
  let pathSearchVisited=null,pathSearchPrevious=null,pathSearchQueue=null;
  let pathSearchSize=0,pathSearchStamp=0;
  function pathToImpl(from,to) {
    const start=tileAt(from), end=tileAt(to);
    if(!floorAt(end.x,end.y) || !floorAt(start.x,start.y))return [];
    const size=COLS*ROWS;
    if(pathSearchSize!==size||!pathSearchVisited){
      pathSearchSize=size;
      pathSearchVisited=new Uint32Array(size);
      pathSearchPrevious=new Int32Array(size);
      pathSearchQueue=new Int32Array(size);
      pathSearchStamp=0;
    }
    pathSearchStamp=(pathSearchStamp+1)>>>0;
    if(pathSearchStamp===0){
      pathSearchVisited.fill(0);
      pathSearchStamp=1;
    }
    const stamp=pathSearchStamp;
    const startKey=keyOf(start.x,start.y),endKey=keyOf(end.x,end.y);
    let head=0,tail=0;
    pathSearchQueue[tail++]=startKey;
    pathSearchVisited[startKey]=stamp;
    pathSearchPrevious[startKey]=startKey;
    while(head<tail){
      const k=pathSearchQueue[head++];
      if(k===endKey)break;
      const x=k%COLS,y=Math.floor(k/COLS);
      for(const [dx,dy] of dirs){
        const nx=x+dx,ny=y+dy;
        if(!floorAt(nx,ny))continue;
        const nextKey=keyOf(nx,ny);
        if(pathSearchVisited[nextKey]===stamp)continue;
        pathSearchVisited[nextKey]=stamp;
        pathSearchPrevious[nextKey]=k;
        pathSearchQueue[tail++]=nextKey;
      }
    }
    if(pathSearchVisited[endKey]!==stamp)return [];
    const result=[];let current=endKey;
    while(current!==startKey){
      result.push(TILE_CENTER(current%COLS,Math.floor(current/COLS)));
      current=pathSearchPrevious[current];
    }
    return result.reverse();
  }
  function pathTo(from,to){return profileEngineCall('pathTo',()=>pathToImpl(from,to));}
  function profileEngineCall(name,fn){
    const hook=globalThis.__roomProfile;
    if(typeof hook!=='function')return fn();
    const started=performance.now();
    try{return fn();}finally{hook(name,performance.now()-started);}
  }
  function profileEngineGauge(name,value){
    const hook=globalThis.__roomProfileGauge;
    if(typeof hook==='function')hook(name,Number(value)||0);
  }
  function canStand(x,y,r=.26) {
    for(const dx of [-r,r])for(const dy of [-r,r])if(!floorAt(Math.floor(x+dx),Math.floor(y+dy)))return false;
    return true;
  }
  function sanctuaryBlocksEnemyStep(entity,x,y){
    const enemy=entity?.variant==='streetlight'||entity?.variant==='standard'||entity?.source==='player'||entity?.source==='hollow';
    if(!enemy||CONFIGS[levelIndex]?.stage!==4||!sentinelAlly?.rescued)return false;
    return allPlayers().some(p=>p&&p.hp>0&&!p.disconnected&&p.sanctuaryActive&&Math.hypot(entity.x-p.x,entity.y-p.y)>=1&&Math.hypot(x-p.x,y-p.y)<1);
  }
  function moveEntity(e,dx,dy,r=.26,assist=0){
    // Continuous short steps preserve solid-wall collision even at dash speed.
    // Sliding keeps the free axis moving; doorway assist smoothly centers the
    // player into an open lane instead of requiring pixel-perfect steering.
    const steps=Math.max(1,Math.ceil(Math.max(Math.abs(dx),Math.abs(dy))/.07));
    const sx=dx/steps,sy=dy/steps;
    let stalled=0;
    // Limit automatic sideways steering per frame so controls still feel manual.
    let correctionBudget=Math.min(assist*.28,.075);
    function moveAxis(axis,delta) {
      if(!delta)return false;
      if(canStand(e.x+(axis==='x'?delta:0),e.y+(axis==='y'?delta:0),r)&&!sanctuaryBlocksEnemyStep(e,e.x+(axis==='x'?delta:0),e.y+(axis==='y'?delta:0))){
        e[axis]+=delta;return true;
      }
      let lo=0,hi=1;
      for(let k=0;k<9;k++){
        const mid=(lo+hi)/2;
        if(canStand(e.x+(axis==='x'?delta*mid:0),
                    e.y+(axis==='y'?delta*mid:0),r)&&!sanctuaryBlocksEnemyStep(e,e.x+(axis==='x'?delta*mid:0),e.y+(axis==='y'?delta*mid:0)))lo=mid;
        else hi=mid;
      }
      if(lo>.001){e[axis]+=delta*lo;return true;}
      return false;
    }
    function enterOpenLane() {
      if(assist<=0||correctionBudget<=.001)return false;
      const alongX=Math.abs(sx)>=Math.abs(sy);
      const forward=alongX?sx:sy;
      if(!forward)return false;
      const major=alongX?'x':'y',sideAxis=alongX?'y':'x';
      // Only help when forward motion is blocked, and no strong steering
      // toward a different corridor was requested.
      const secondary=alongX?sy:sx;
      if(Math.abs(secondary)>Math.abs(forward)*.70)return false;
      const initial=e[sideAxis],ahead=Math.sign(forward)*.12;
      let target=null;
      for(let offset=.04;offset<=assist+.0001;offset+=.04){
        for(const dir of [1,-1]){
          if(secondary && Math.sign(secondary)!==dir)continue;
          const candidate=initial+dir*offset;
          // The side movement and the forward opening must both be clear.
          let safe=true;
          for(let d=.04;d<=offset+.00001;d+=.04){
            const t=initial+dir*Math.min(d,offset);
            if(!canStand(alongX?e.x:t,alongX?t:e.y,r)){safe=false;break;}
          }
          if(!safe)continue;
          if(!canStand(alongX?e.x+ahead:candidate,
                        alongX?candidate:e.y+ahead,r))continue;
          target=candidate;break;
        }
        if(target!==null)break;
      }
      if(target===null)return false;
      // Gradual nudge, capped per substep, avoids snapping through corners.
      const delta=Math.sign(target-initial)*Math.min(Math.abs(target-initial),.025,correctionBudget);
      const before=e[sideAxis];
      const moved=moveAxis(sideAxis,delta);
      correctionBudget-=Math.abs(e[sideAxis]-before);
      return moved;
    }
    for(let i=0;i<steps;i++){
      const beforeX=e.x,beforeY=e.y;
      if(canStand(e.x+sx,e.y+sy,r)&&!sanctuaryBlocksEnemyStep(e,e.x+sx,e.y+sy)){e.x+=sx;e.y+=sy;continue;}
      const majorX=Math.abs(sx)>=Math.abs(sy);
      const first=majorX?'x':'y',second=majorX?'y':'x';
      const forward=majorX?sx:sy;
      const advanced=moveAxis(first,forward);
      moveAxis(second,majorX?sy:sx);
      if(!advanced){
        // When a doorway is slightly off-center, gently steer toward the
        // nearest collision-free entrance while preserving the intended heading.
        if(enterOpenLane())moveAxis(first,forward);
      }
      if(Math.hypot(e.x-beforeX,e.y-beforeY)<.001)stalled++;
    }
    return stalled>=Math.max(1,Math.ceil(steps*.70));
  }
  function clearLineImpl(a,b) {
    const len=dist(a,b), steps=Math.max(1,Math.ceil(len*7));
    for(let i=1;i<steps;i++) {const t=i/steps;if(!floorAt(Math.floor(a.x+(b.x-a.x)*t),Math.floor(a.y+(b.y-a.y)*t)))return false;}
    return true;
  }
  function clearLine(a,b){return profileEngineCall('clearLine',()=>clearLineImpl(a,b));}
  function beep(freq=440,duration=.12,type='sine',volume=.035) {
    if(!soundEnabled)return;
    try {audioCtx=audioCtx||new(window.AudioContext||window.webkitAudioContext)();const osc=audioCtx.createOscillator(),g=audioCtx.createGain();osc.type=type;osc.frequency.setValueAtTime(freq,audioCtx.currentTime);g.gain.setValueAtTime(volume,audioCtx.currentTime);g.gain.exponentialRampToValueAtTime(.0001,audioCtx.currentTime+duration);osc.connect(g).connect(audioCtx.destination);osc.start();osc.stop(audioCtx.currentTime+duration);}catch(e){}
  }
  // One short cue per server-confirmed countdown number, not per render
  // frame or snapshot. A brighter final tone signals the start is imminent.
  function countdownBeep(number){
    if(!soundEnabled||activePage!=='play'||number<1||number>5)return;
    const frequency=[0,880,740,660,587,523][number];
    beep(frequency,number===1?.32:.16,number===1?'triangle':'sine',
      number===1?.065:.045);
  }
  // Stage I has The Hollow Ward original ambient score. Stage II uses a
  // browser-synthesized arrangement of the original Gentle Clockwork demo:
  // Cmaj7–Fmaj9–Am7–G6, 108 BPM, warm pads, soft keys and chimes.
  // Music starts only after the player explicitly starts/resumes the game.
  const MUSIC_SCALE={
    1:{bass:[55.00,55.00,51.91,48.99],notes:[164.81,146.83,155.56,130.81],beat:.88},
    2:{bass:[65.41,61.74,58.27,61.74],notes:[196.00,207.65,174.61,185.00],beat:.70}
  };
  function stopMusic(){
    if(!musicBus)return;
    try{
      const t=audioCtx.currentTime;
      musicBus.gain.cancelScheduledValues(t);
      musicBus.gain.setTargetAtTime(0,t,.045);
    }catch(e){}
    musicBus=null;musicNextAt=0;musicMuted=false;
  }
  function musicTone(freq,at,duration,type,volume,filterFrequency=0){
    if(!audioCtx||!musicBus)return;
    const o=audioCtx.createOscillator(),g=audioCtx.createGain();
    o.type=type;
    o.frequency.setValueAtTime(freq,at);
    g.gain.setValueAtTime(.0001,at);
    g.gain.linearRampToValueAtTime(volume,at+Math.min(.18,duration*.22));
    g.gain.exponentialRampToValueAtTime(.0001,at+duration);
    if(filterFrequency){
      const f=audioCtx.createBiquadFilter();
      f.type='lowpass';f.frequency.value=filterFrequency;
      o.connect(f);f.connect(g);
    }else o.connect(g);
    g.connect(musicBus);
    o.start(at);o.stop(at+duration+.03);
  }
  const COPPER_CHORDS=[[48,52,55,59],[53,57,60,64],[57,60,64,67],[55,59,62,64]];
  const COPPER_BASS=[[36,43],[41,48],[45,52],[43,50]];
  const COPPER_MELODY=[
    [76,79,76,74],[77,76,72,76],[79,76,72,74],[74,76,79,74],
    [76,79,81,79],[77,76,74,72],[76,79,76,72],[74,72,76,79]
  ];
  function copperVoice(midi,at,duration,volume,kind,pan=0){
    if(!musicBus)return;
    const hz=440*Math.pow(2,(midi-69)/12);
    const out=audioCtx.createGain();
    const stereo=typeof audioCtx.createStereoPanner==='function'?audioCtx.createStereoPanner():null;
    if(stereo){stereo.pan.value=pan;out.connect(stereo);stereo.connect(musicBus);}
    else out.connect(musicBus);
    const end=at+duration;
    out.gain.setValueAtTime(.0001,at);
    if(kind==='pad'){
      out.gain.linearRampToValueAtTime(volume,at+Math.min(.44,duration*.27));
      out.gain.setValueAtTime(volume,Math.max(at+.45,end-.5));
      out.gain.linearRampToValueAtTime(.0001,end);
    }else{
      const attack=kind==='bass'?.028:.011;
      out.gain.linearRampToValueAtTime(volume,at+attack);
      out.gain.exponentialRampToValueAtTime(.0001,end);
    }
    const harmonics=kind==='pad'?[1,1.002,2]:kind==='bass'?[1,2]:kind==='plucks'?[1,2,3]:[1,2.002];
    const levels=kind==='pad'?[1,.24,.10]:kind==='bass'?[1,.13]:kind==='plucks'?[1,.22,.05]:[1,.12];
    for(let i=0;i<harmonics.length;i++){
      const osc=audioCtx.createOscillator(),mix=audioCtx.createGain();
      osc.type='sine';osc.frequency.setValueAtTime(hz*harmonics[i],at);
      mix.gain.value=levels[i];
      osc.connect(mix).connect(out);
      osc.start(at);osc.stop(end+.02);
    }
  }
  function copperPercussion(at,type){
    // Very light mechanical rhythm; deliberately soft and non-threatening.
    const duration=type==='kick'?.19:type==='brush'?.14:.07;
    const osc=audioCtx.createOscillator(),envelope=audioCtx.createGain();
    osc.type=type==='kick'?'sine':'triangle';
    const freq=type==='kick'?106:type==='brush'?730:1600;
    osc.frequency.setValueAtTime(freq,at);
    if(type==='kick')osc.frequency.exponentialRampToValueAtTime(60,at+duration);
    envelope.gain.setValueAtTime(type==='kick'?.017:type==='brush'?.0045:.0025,at);
    envelope.gain.exponentialRampToValueAtTime(.0001,at+duration);
    osc.connect(envelope).connect(musicBus);osc.start(at);osc.stop(at+duration+.02);
  }
  function scheduleCopperBar(t,beat,bar){
    const chord=COPPER_CHORDS[bar%4],basses=COPPER_BASS[bar%4],melody=COPPER_MELODY[bar%8];
    // Warm, legato copper pads and lightly pulsing midrange keys.
    for(let i=0;i<4;i++)
      copperVoice(chord[i],t,beat*4,.012,'pad',-.5+i/3);
    for(let i=0;i<2;i++)
      copperVoice(basses[i],t+i*beat*2,beat*1.55,.025,'bass',-.12);
    for(let i=0;i<8;i++)
      copperVoice(chord[i%4]+12,t+i*beat*.5,beat*.38,.015,'plucks',i%2?.36:-.36);
    const offsets=[0,.75,2,3];
    for(let i=0;i<4;i++)
      copperVoice(melody[i],t+offsets[i]*beat,beat*.82,.031,'chime',i%2?.16:-.16);
    for(let i=0;i<4;i++){
      copperPercussion(t+i*beat,i%2?'brush':'kick');
      copperPercussion(t+(i+.5)*beat,'tick');
    }
  }
  // Stage III: THE LOST SIGNAL (original, procedural ambient score).
  // 80 BPM, D minor/add9 and cold suspended intervals; a 16-bar / 48-second
  // repeating maze soundscape. Its sparse texture leaves room for footsteps,
  // warning sounds and teammate communication.
  const SIGNAL_CHORDS=[
    [38,45,52,62],[34,41,50,57],[36,43,48,55],[33,40,50,57],
    [38,45,53,60],[36,43,50,57],[34,41,48,55],[33,40,45,52]
  ];
  const SIGNAL_NOTES=[74,69,77,72,81,76,72,69,77,74,72,65,69,72,64,62];
  function signalVoice(midi,at,duration,volume,kind,pan=0){
    if(!musicBus)return;
    const hz=440*Math.pow(2,(midi-69)/12),end=at+duration;
    const env=audioCtx.createGain(),stereo=typeof audioCtx.createStereoPanner==='function'?
      audioCtx.createStereoPanner():null;
    if(stereo){stereo.pan.value=pan;env.connect(stereo);stereo.connect(musicBus);}
    else env.connect(musicBus);
    const attack=kind==='drone'?Math.min(1.2,duration*.22):
      kind==='mist'?Math.min(.85,duration*.24):.012;
    env.gain.setValueAtTime(.0001,at);
    env.gain.linearRampToValueAtTime(volume,at+attack);
    if(kind==='drone'||kind==='mist'){
      env.gain.setValueAtTime(volume,Math.max(at+attack,end-.9));
      env.gain.linearRampToValueAtTime(.0001,end);
    }else env.gain.exponentialRampToValueAtTime(.0001,end);
    const partials=kind==='drone'?[1,1.004,2,3.002]:
      kind==='mist'?[1,1.007,1.5,2.003]:
      kind==='bell'?[1,2.01,3.98]:[1,2];
    const amplitudes=kind==='drone'?[1,.34,.15,.045]:
      kind==='mist'?[1,.24,.095,.055]:kind==='bell'?[1,.21,.06]:[1,.12];
    const filter=audioCtx.createBiquadFilter();filter.type='lowpass';
    filter.frequency.value=kind==='drone'?550:kind==='mist'?1250:kind==='bell'?3100:700;
    filter.connect(env);
    for(let i=0;i<partials.length;i++){
      const osc=audioCtx.createOscillator(),level=audioCtx.createGain();
      osc.type=kind==='heartbeat'?'triangle':'sine';
      osc.frequency.setValueAtTime(hz*partials[i],at);
      level.gain.value=amplitudes[i];osc.connect(level).connect(filter);
      osc.start(at);osc.stop(end+.025);
    }
  }
  function scheduleSignalBar(t,beat,bar){
    const chord=SIGNAL_CHORDS[Math.floor(bar/2)%SIGNAL_CHORDS.length];
    const pan=bar%2===0?-.34:.34;
    // Continuous low-frequency foundation; shimmering, detuned upper air.
    signalVoice(chord[0]-12,t,beat*4,.024,'drone',-.1);
    signalVoice(chord[1],t,beat*4,.009,'mist',pan);
    signalVoice(chord[2],t,beat*3.85,.007,'mist',-pan);
    if(bar%2===0)
      signalVoice(chord[3],t+beat*.8,beat*2.6,.006,'mist',.50);
    // Unpredictable distant signals, not a conventional hummable melody.
    if(bar%4!==3){
      const note=SIGNAL_NOTES[bar%SIGNAL_NOTES.length];
      signalVoice(note,t+beat*(bar%2===0?1.5:2.5),beat*2.1,.022,'bell',pan);
      signalVoice(note-12,t+beat*(bar%2===0?1.65:2.65),beat*1.7,.008,'bell',-pan);
    }
    // Occasional submerged sonar taps, intentionally spacious.
    if(bar%4===0||bar%4===2)
      signalVoice(38,t+beat*.05,beat*.48,.028,'heartbeat',0);
    if(bar%4===2)
      signalVoice(38,t+beat*3.02,beat*.28,.012,'heartbeat',0);
  }
  // Stage I: THE HOLLOW WARD — original six-eight music-box lament.
  // Different from Stage III's sustained electronic drones: a recognizable
  // 16-bar E minor melody in 6/8, with felt-piano arpeggios and cello.
  // A 72 BPM quarter-note pulse makes the full loop 40 seconds.
  const WARD_CHORDS=[
    [40,47,52,55],[36,43,48,52],[43,50,55,59],[38,45,50,54],
    [40,47,52,55],[36,43,48,52],[45,52,57,60],[38,45,50,54],
    [40,47,52,55],[36,43,48,52],[43,50,55,59],[38,45,50,54],
    [45,52,57,60],[36,43,48,52],[38,45,50,54],[40,47,52,55]
  ];
  // Explicit melody phrases (MIDI, six eighth-note slots per bar).
  // Nulls are breaths; repeated motifs give the opening ward its identity.
  const WARD_MELODY=[
    [76,null,74,71,72,null],[74,null,72,71,67,null],
    [71,74,79,null,78,76],[74,null,71,null,69,null],
    [76,null,79,78,76,74],[72,null,71,69,67,null],
    [69,72,76,null,74,72],[71,null,69,null,66,null],
    [76,null,74,71,72,74],[76,null,72,71,67,null],
    [71,74,79,78,76,null],[74,null,71,69,66,null],
    [69,72,76,74,72,null],[67,72,76,null,74,72],
    [71,null,69,66,69,71],[76,null,71,null,64,null]
  ];
  function wardVoice(midi,at,duration,volume,kind,pan=0){
    if(!musicBus)return;
    const hz=440*Math.pow(2,(midi-69)/12),end=at+duration;
    const env=audioCtx.createGain();
    const stereo=typeof audioCtx.createStereoPanner==='function'?
      audioCtx.createStereoPanner():null;
    if(stereo){stereo.pan.value=pan;env.connect(stereo);stereo.connect(musicBus);}
    else env.connect(musicBus);
    const plucked=kind==='musicbox'||kind==='felt';
    const attack=plucked?.007:kind==='cello'?.42:.025;
    env.gain.setValueAtTime(.0001,at);
    env.gain.linearRampToValueAtTime(volume,at+attack);
    if(plucked)env.gain.exponentialRampToValueAtTime(.0001,end);
    else{
      env.gain.setValueAtTime(volume,Math.max(at+attack,end-.55));
      env.gain.linearRampToValueAtTime(.0001,end);
    }
    const partials=kind==='musicbox'?[1,2.002,3.98,6.03]:
      kind==='felt'?[1,2,3.005]:kind==='cello'?[1,2.004,3.01]:[1,2];
    const levels=kind==='musicbox'?[1,.20,.09,.025]:
      kind==='felt'?[1,.20,.055]:kind==='cello'?[1,.26,.07]:[1,.16];
    const filter=audioCtx.createBiquadFilter();filter.type='lowpass';
    filter.frequency.value=kind==='musicbox'?3500:kind==='felt'?1600:
      kind==='cello'?680:450;
    filter.connect(env);
    for(let i=0;i<partials.length;i++){
      const osc=audioCtx.createOscillator(),level=audioCtx.createGain();
      osc.type=kind==='pulse'?'triangle':'sine';
      osc.frequency.setValueAtTime(hz*partials[i],at);
      level.gain.value=levels[i];
      osc.connect(level).connect(filter);osc.start(at);osc.stop(end+.025);
    }
  }
  function scheduleWardBar(t,beat,bar){
    const chord=WARD_CHORDS[bar%16],notes=WARD_MELODY[bar%16];
    const eighth=beat/2,pan=bar%2===0?-.22:.22;
    // A steady six-eight cradle pulse rather than Stage III's sonar drones.
    wardVoice(chord[0]-12,t,beat*2.95,.022,'cello',-.16);
    for(let i=0;i<6;i++){
      const index=[0,2,3,1,2,3][i];
      wardVoice(chord[index]+12,t+i*eighth,eighth*.88,
        i===0||i===3?.012:.008,'felt',i%2?-.30:.30);
      if(notes[i]!==null)
        wardVoice(notes[i],t+i*eighth,eighth*(i===0||i===3?2.0:1.24),
          i===0?.030:.022,'musicbox',pan);
    }
    // Soft two-beat heartbeat marking the compound meter.
    wardVoice(52,t+eighth*.05,eighth*.28,.007,'pulse',0);
    wardVoice(52,t+eighth*3.05,eighth*.23,.005,'pulse',0);
  }
  function updateMusic(){
    // Once a run starts, keep the stage soundtrack playing through pauses,
    // the elevator/floor-complete screen. The countdown is silent, but the
    // soundtrack timeline keeps moving so it never starts over afterward.
    // Only exit/menu, game over, or disabled audio should stop it.
    const musicActive=['playing','paused','leveldone','countdown'].includes(state);
    if(!soundEnabled||!musicActive||!player){
      stopMusic();return;
    }
    try{
      audioCtx=audioCtx||new(window.AudioContext||window.webkitAudioContext)();
      if(audioCtx.state==='suspended')return;
      const stage=CONFIGS[levelIndex].stage||1;
      if(!musicBus||musicStage!==stage){
        stopMusic();
        musicBus=audioCtx.createGain();
        // Use a normal master gain. Individual score voices are mixed
        // audibly at the source, rather than amplifying a near-silent mix.
        musicMuted=state==='countdown';
        musicBus.gain.value=musicMuted?0:1;
        musicBus.connect(audioCtx.destination);
        musicStage=stage;musicStep=0;musicNextAt=audioCtx.currentTime+.07;
      }
      const shouldMute=state==='countdown';
      if(musicMuted!==shouldMute){
        musicMuted=shouldMute;
        const t=audioCtx.currentTime;
        musicBus.gain.cancelScheduledValues(t);
        musicBus.gain.setTargetAtTime(shouldMute?0:1,t,.015);
      }
      const score=MUSIC_SCALE[stage]||MUSIC_SCALE[1];
      // Schedule only a short look-ahead. No accumulating timers or intervals.
      let scheduled=0;
      while(musicNextAt<audioCtx.currentTime+.12&&scheduled++<3){
        const beat=stage===1?60/72:stage===3?60/80:stage===2?60/108:score.beat,step=musicStep++,t=musicNextAt;
        if(stage===1){
          // Six-eight music-box lament: 16 bars, 40 seconds per loop.
          if(step%6===0)scheduleWardBar(t,beat,Math.floor(step/6)%16);
          musicNextAt+=beat*.5;
          continue;
        }
        if(stage===3){
          // Sixteen bars at 80 BPM, naturally repeating every 48 seconds.
          if(step%8===0)scheduleSignalBar(t,beat,Math.floor(step/8)%16);
          musicNextAt+=beat*.5;
          continue;
        }
        if(stage===2){
          // Eight-bar Gentle Clockwork arrangement, loops continuously.
          if(step%8===0)scheduleCopperBar(t,beat,Math.floor(step/8)%8);
          musicNextAt+=beat*.5;
          continue;
        }
        const group=Math.floor(step/8)%score.bass.length;
        if(step%8===0){
          // The low bass (49–65 Hz) is hard to hear on phone speakers.
          // Give it audible harmonics without losing the dark foundation.
          musicTone(score.bass[group],t,beat*7.9,'sine',.060,420);
          musicTone(score.bass[group]*2,t+.04,beat*6.6,'triangle',.042,700);
          musicTone(score.bass[group]*4,t+.08,beat*5.2,'sine',.020,1100);
        }
        // Soft pulsing rhythm that becomes more urgent when Hollows pursue.
        const pulse=alertLevel===2?.045:alertLevel===1?.035:.025;
        musicTone(stage===1?146.84:196,t,beat*.36,'triangle',pulse,620);
        if(step%4===2){
          const note=score.notes[(Math.floor(step/4)+group)%score.notes.length];
          musicTone(note,t,beat*3.3,'triangle',stage===1?.065:.070,1250);
          musicTone(note*2,t+.08,beat*2.6,'sine',.030,1800);
          musicTone(note*.5,t+.12,beat*3.1,'sine',.018,560);
        }
        musicNextAt+=beat*(alertLevel===2?.88:1);
      }
      if(musicNextAt<audioCtx.currentTime-.5)musicNextAt=audioCtx.currentTime+.05;
    }catch(e){stopMusic();}
  }
  function ambientAudio() {
    // All audio is generated locally with Web Audio and remains off by default.
    if(!soundEnabled||state!=='playing')return;
    if(clock>=nextAmbientAt){
      // Sparse low-frequency pulses create a distant industrial ambience.
      beep(67+Math.random()*15,.7,'sine',.009);
      nextAmbientAt=clock+5+Math.random()*4;
    }
    if(alertLevel>0&&clock>=nextWarningAt){
      const severe=alertLevel===2;
      beep(severe?105:165,severe?.17:.12,'triangle',severe?.035:.019);
      nextWarningAt=clock+(severe?.75:1.9);
    }
    if(alertLevel===2&&previousThreat<2)beep(380,.12,'square',.017);
    previousThreat=alertLevel;
  }
  function notify(msg,seconds=2.7) {
    ui.toast.textContent=msg;
    toastUntil=clock+seconds;
    if(roomRole!=='none')clientToastUntil=performance.now()+seconds*1000;
    ui.toast.classList.add('show');
  }
  function refreshRoleSelection(){
    // Only the initial/new-run menu permits choosing a class. Paused and
    // cleared floors display the locked role instead of editable choices.
    const choosing=state==='menu'||state==='dead'||state==='victory';
    ui.roleOptions.hidden=!choosing;
    ui.roleLocked.hidden=choosing;
    ui.roleLabel.firstChild.textContent=choosing?'CHOOSE YOUR ROLE ':'YOUR ROLE ';
    ui.lockedRoleText.textContent=ROLE_DETAILS[classChoice].label+' · '+ROLE_DETAILS[classChoice].skill;
    if($('#lobbyClass'))$('#lobbyClass').value=classChoice;
    document.querySelectorAll('.role-option').forEach(card=>{
      const selected=card.dataset.role===classChoice;
      card.classList.toggle('is-selected',selected);
      card.setAttribute('aria-pressed',String(selected));
    });
  }
  function setOverlay(title,text,button,hint='WASD / ARROWS TO MOVE · SPACE TO DASH') {
    refreshRoleSelection();
    if(ui.roleSelection)ui.roleSelection.hidden=title==='FLOOR CLEARED'||title.endsWith(' COMPLETE');
    ui.title.textContent=title;ui.text.textContent=text;ui.button.firstChild.textContent=button+' ';if(ui.hint)ui.hint.textContent=hint;
    ui.overlay.classList.remove('hidden');
  }
  function hideOverlay(){ui.overlay.classList.add('hidden');}
  function unlockGameAudio(){
    // Only initiate audio on a player-initiated Start / Resume action.
    // Browser autoplay policies require an actual user gesture.
    soundEnabled=true;
    if(!audioCtx){try{audioCtx=new(window.AudioContext||window.webkitAudioContext)();}catch(e){soundEnabled=false;return;}}
    try{if(audioCtx.state==='suspended')audioCtx.resume();}catch(e){}
    nextAmbientAt=clock+.5;nextWarningAt=clock;
  }
  function startGame(){if(roomRole==='none'){notify('Create a room first.');return;}unlockGameAudio();sendRoom({type:'start'});return;developerSkipped=false;runSeed=Math.floor(Math.random()*1000000);overallElapsed=0;buildLevel(0);state='playing';hideOverlay();notify('Rescue the survivor, collect cores, and reach the elevator.');beep(560,.16);}
  function advance() {
    if(roomRole!=='none'){
      unlockGameAudio();
      if(roomRole!=='host')return;
      if(state==='menu'||state==='victory'||state==='dead')sendRoom({type:'start'});
      else if(state==='leveldone')sendRoom({type:'next'});
      else if(state==='paused')sendRoom({type:'pause'});
      return;
    }
    if(roomRole!=='host'){notify('Create a room first.');return;}
    unlockGameAudio();
    if(state==='menu'||state==='victory'||state==='dead'){startGame();return;}
    if(state==='leveldone') {buildLevel(levelIndex+1);state='playing';hideOverlay();notify('New floor. Stay quiet.');return;}
    if(state==='paused') {state='playing';hideOverlay();return;}
  }
  function developerSkip(fullStage=false){if(roomRole==='host'){sendRoom({type:'skip',fullStage});return;}if(roomRole!=='host')return;
    if(state!=='playing'&&state!=='paused'&&state!=='leveldone')return;
    developerSkipped=true;
    // M advances one floor; Shift+M jumps to the next stage,
    // or the final floor from Stage III for endgame testing.
    const stageTwoStart=STAGE_ONE_FLOORS;
    const stageThreeStart=STAGE_ONE_FLOORS+STAGE_TWO_FLOORS;
    const stageFourStart=STAGE_ONE_FLOORS+STAGE_TWO_FLOORS+STAGE_THREE_FLOORS;
    const target=fullStage?(levelIndex<stageTwoStart?stageTwoStart:levelIndex<stageThreeStart?stageThreeStart:levelIndex<stageFourStart?stageFourStart:CONFIGS.length-1):levelIndex+1;
    if(target>=CONFIGS.length){
      state='victory';
      setOverlay('DEVELOPER TEST COMPLETE','You reached the end using the test shortcut. This run will not record a best time.','PLAY AGAIN','TEST MODE · PROGRESSION CHECK');
      return;
    }
    buildLevel(target);
    state='playing';hideOverlay();
    notify(fullStage?'DEV · Stage jump':'DEV · Floor skipped');
  }
  function pause(){if(roomRole!=='none'){if(roomRole==='host')sendRoom({type:'pause'});return;}if(state==='playing'){state='paused';setOverlay('BREATHING ROOM','The ward is silent. Your position is safe until you resume.','RESUME GAME');}else if(state==='paused'){unlockGameAudio();state='playing';hideOverlay();}}
  function triggerDecoy(){if(roomRole!=='none'&&(player?.hp<=0||player?.bondedOn||player?.ghostTrapped>0))return;if(guestAction('decoy'))return;
    if(state!=='playing'||player.hp<=0||player.bondedOn||player.ghostTrapped>0||player.decoys<=0||player.decoyCooldown>0)return;
    player.decoys--;const p={x:player.x+player.facing.x*3.3,y:player.y+player.facing.y*3.3};
    const nearest=cells.filter(c=>dist({x:c.x+.5,y:c.y+.5},p)<4).sort((a,b)=>dist({x:a.x+.5,y:a.y+.5},p)-dist({x:b.x+.5,y:b.y+.5},p))[0];
    if(!nearest){player.decoys++;return;}
    player.decoyCooldown=2*cooldownFactor();
    decoys.push({...TILE_CENTER(nearest.x,nearest.y),life:5,age:0});
    noiseEvents.push({x:nearest.x+.5,y:nearest.y+.5,radius:11,expires:clock+1.7});
    notify('Sound decoy deployed — they heard it!');beep(850,.22,'square',.016);
    updateUI();
  }
  function dash(directionOverride=null,touch=false){if(roomRole!=='none'&&(player?.hp<=0||player?.bondedOn))return;if(guestAction('dash',touch))return;if(state!=='playing'||player.hp<=0||player.bondedOn||player.ghostTrapped>0||player.dashCooldown>0)return;player.dashCooldown=3.5*cooldownFactor();player.dashTime=.24;
    // Keep the mobile collision radius for the whole dash, even if the
    // joystick's next input packet arrives after the DASH action.
    player.dashTouch=touch===true;
    const vx=(moveHeld.right?1:0)-(moveHeld.left?1:0)+joystickMove.x;
    const vy=(moveHeld.down?1:0)-(moveHeld.up?1:0)+joystickMove.y;
    if(directionOverride&&Number.isFinite(directionOverride.x)&&Number.isFinite(directionOverride.y)&&Math.hypot(directionOverride.x,directionOverride.y)>.1){
      const len=Math.hypot(directionOverride.x,directionOverride.y);
      player.dashDir={x:directionOverride.x/len,y:directionOverride.y/len};
    }else if(vx||vy){const len=Math.hypot(vx,vy);player.dashDir={x:vx/len,y:vy/len};}else player.dashDir={...player.facing};
    if(!(player.invisibleTime>0))
      noiseEvents.push({x:player.x,y:player.y,radius:8,expires:clock+.45});
    beep(220,.17,'sawtooth',.019);updateUI();
  }
  function interact(){if(roomRole!=='none'&&(player?.hp<=0||player?.bondedOn||player?.ghostTrapped>0||player?.phaseEchoTime>0))return;if(guestAction('interact'))return;if(state!=='playing'||player.hp<=0||player.bondedOn||player.ghostTrapped>0||player.phaseEchoTime>0)return;
    // Teammates free Ghost-trapped survivors with USE / E at close range.
    const trapped=allPlayers().filter(p=>p!==player&&p.hp>0&&p.ghostTrapped>0&&
      !p.disconnected&&dist(p,player)<=1.5)
      .sort((a,b)=>dist(a,player)-dist(b,player))[0];
    if(trapped){
      trapped.ghostTrapped=0;
      beep(1040,.25);updateUI();return;
    }
    if(!survivor.rescued&&dist(player,survivor)<1.5){survivor.rescued=true;survivor.repath=0;notify('SURVIVOR RESCUED — guide them to the elevator!');beep(730,.22);updateUI();return;}
    if(technician&&!technician.rescued&&dist(player,technician)<1.5){
      technician.rescued=true;technician.repath=0;
      // Existing timers shrink immediately; future uses get 30% shorter cooldowns.
      player.dashCooldown*=TECHNICIAN_COOLDOWN_FACTOR;
      player.abilityCooldown*=TECHNICIAN_COOLDOWN_FACTOR;
      player.decoyCooldown*=TECHNICIAN_COOLDOWN_FACTOR;
      notify('TECHNICIAN RESCUED — ALL COOLDOWNS 30% FASTER!',2.3);
      beep(970,.24);updateUI();return;
    }
    if(echoAlly&&!echoAlly.rescued&&dist(player,echoAlly)<1.5){
      echoAlly.rescued=true;echoAlly.repath=0;
      for(const teammate of allPlayers())if(teammate.hp>0){
        teammate.phaseEchoCharge=1;teammate.phaseEchoGranted=true;
      }
      notify('ECHO RESCUED — EVERY SURVIVOR GAINS ONE PHASE ECHO!',3);
      beep(1160,.26);updateUI();return;
    }
    if(sentinelAlly&&!sentinelAlly.rescued&&dist(player,sentinelAlly)<1.5){
      sentinelAlly.rescued=true;sentinelAlly.repath=0;
      for(const teammate of allPlayers())if(teammate){teammate.sanctuaryIdle=0;teammate.sanctuaryActive=false;}
      notify('SENTINEL RESCUED — STOP FOR 1 SECOND TO CREATE A 1-TILE BARRIER!',3.2);
      beep(1240,.28);updateUI();return;
    }
    if(dist(player,relay)<1.55){if(!relay.active){relay.active=true;notify('Relay activated! Emergency elevator online if all cores are found.');beep(740,.21);beep(920,.23);}else notify('Relay already active.');updateUI();return;}
    if(dist(player,exit)<1.45){
      if(cores.every(c=>c.collected)&&relay.active&&alliesReady()&&playersAtExit())completeLevel();
      else notify(!survivor.rescued?'RESCUE THE SURVIVOR FIRST':technician&&!technician.rescued?'RESCUE THE TECHNICIAN FIRST':echoAlly&&!echoAlly.rescued?'RESCUE THE ECHO FIRST':sentinelAlly&&!sentinelAlly.rescued?'RESCUE THE SENTINEL FIRST':!alliesReady()?'WAIT FOR ALL ALLIES':!cores.every(c=>c.collected)||!relay.active?'ELEVATOR LOCKED — collect cores and activate the relay.':'WAIT FOR YOUR TEAMMATE AT THE ELEVATOR');
      return;
    }
    notify('Get closer to an ally, relay, or elevator.');
  }
  function recordPosition(historyMap,entity){
    let samples=historyMap.get(entity);
    if(!samples){samples=[];historyMap.set(entity,samples);}
    samples.push({t:clock,x:entity.x,y:entity.y});
    while(samples.length>1&&samples[1].t<clock-REWIND_SECONDS-.15)
      samples.shift();
  }
  function recordRewindPosition(p){recordPosition(rewindHistory,p);}
  function recordShadowRewindPosition(shadow){
    // Shadow rewind history is only needed for a short recent-position trail.
    // Sampling at 10 Hz avoids allocating a new history object for every
    // shadow on every 30 Hz simulation tick when many shadows are active.
    if(clock-(shadow.rewindRecordAt??-Infinity)<.1)return;
    shadow.rewindRecordAt=clock;
    recordPosition(shadowRewindHistory,shadow);
  }
  function rewindDestination(p,historyMap=rewindHistory){
    const history=historyMap.get(p)||[];
    const cutoff=clock-REWIND_SECONDS;
    const prior=[...history].reverse().find(sample=>sample.t<=cutoff)||
      history[0]||{x:p.x,y:p.y};
    // Return to the recorded position even when another entity occupies it.
    return {x:prior.x,y:prior.y};
  }
  function rewindChoices(){
    if(!player||state!=='playing')return [];
    const self={kind:'player',slot:roomPlayerId||1,entity:player,label:'SELF'};
    const allies=remotePlayers.filter(p=>p.hp>0&&!p.disconnected&&!p.bondedOn&&dist(p,player)<=REWIND_RADIUS)
      .map(p=>({kind:'player',slot:p.slot,entity:p,label:'ALLY '+p.slot}));
    const enemies=hollows.map((h,index)=>({kind:'hollow',index,entity:h,label:'HOLLOW'}))
      .filter(t=>dist(t.entity,player)<=REWIND_RADIUS);
    const shadows=streetlightShadows.map((shadow,index)=>({kind:'shadow',index,entity:shadow,label:'SHADOW'}))
      .filter(t=>dist(t.entity,player)<=REWIND_RADIUS);
    // Desktop TAB order: self, nearest eligible entity, then outward.
    // Sort teammates and Hollows together so type does not affect priority.
    // Equal distances use a deterministic slot/index ordering.
    const nearby=[...allies,...enemies,...shadows].sort((a,b)=>{
      const difference=dist(a.entity,player)-dist(b.entity,player);
      if(Math.abs(difference)>1e-7)return difference;
      if(a.kind!==b.kind)return a.kind==='player'?-1:1;
      return (a.kind==='player'?a.slot:a.index)-(b.kind==='player'?b.slot:b.index);
    });
    return [self,...nearby];
  }
  function chosenRewindTarget(){
    const choices=rewindChoices();
    if(!choices.length)return null;
    rewindTargetIndex=((rewindTargetIndex%choices.length)+choices.length)%choices.length;
    return choices[rewindTargetIndex];
  }
  function anchorChoices(){
    if(!player||state!=='playing')return [];
    const self={kind:'player',slot:roomPlayerId||1,entity:player};
    const allies=remotePlayers.filter(p=>p.hp>0&&!p.disconnected&&!p.bondedOn&&dist(p,player)<=ANCHOR_RADIUS)
      .map(p=>({kind:'player',slot:p.slot,entity:p}));
    allies.sort((a,b)=>dist(a.entity,player)-dist(b.entity,player)||a.slot-b.slot);
    return [self,...allies];
  }
  function chosenAnchorTarget(){
    const choices=anchorChoices();
    if(!choices.length)return null;
    anchorTargetIndex=((anchorTargetIndex%choices.length)+choices.length)%choices.length;
    return choices[anchorTargetIndex];
  }
  function markAnchorTarget(target){
    if(!target||anchorMarkPendingAt)return;
    // Network actions are authoritative. Do not close targeting until a
    // snapshot actually confirms a placed anchor; otherwise a rejected mark
    // looks like the mobile player's second tap just cancelled the skill.
    if(roomRole!=='none')anchorMarkPendingAt=performance.now()||0.001;
    else anchorTargeting=false;
    activateAbility({kind:'player',slot:target.slot});
  }
  function bondChoices(){
    if(!player||state!=='playing')return [];
    return remotePlayers.filter(p=>p.hp>0&&!p.disconnected&&!p.bondedOn&&dist(p,player)<=BOND_RADIUS)
      .map(p=>({slot:p.slot,entity:p}))
      .sort((a,b)=>dist(a.entity,player)-dist(b.entity,player)||a.slot-b.slot);
  }
  function chosenBondTarget(){
    const choices=bondChoices();
    if(!choices.length)return null;
    bondTargetIndex=((bondTargetIndex%choices.length)+choices.length)%choices.length;
    return choices[bondTargetIndex];
  }
  function commitBondTarget(target){
    if(!target)return;
    bondTargeting=false;
    activateAbility({kind:'player',slot:target.slot});
  }
  function cancelRewindTarget(){rewindTargeting=false;}
  function commitRewindTarget(choice){
    if(!choice)return;
    rewindTargeting=false;
    activateAbility({kind:choice.kind,...(choice.kind==='hollow'||choice.kind==='shadow'?{index:choice.index}:{slot:choice.slot})});
  }
  function maxSkillCharges(role=classChoice){return SKILL_MAX_CHARGES[role]||1;}
  function skillCharges(p=player,role=classChoice){
    return Number.isFinite(p.abilityCharges)?
      Math.max(0,Math.min(maxSkillCharges(role),p.abilityCharges)):maxSkillCharges(role);
  }
  function canUseSkill(){return player&&skillCharges()>0;}
  function consumeSkillCharge(){
    const before=skillCharges();
    if(before<=0)return false;
    player.abilityCharges=before-1;
    // Server-authoritative activation counter for reliable sound playback,
    // including second charges while the first recharge is running.
    player.abilityUseSerial=(player.abilityUseSerial||0)+1;
    // Sequential recharge: a second use queues behind the first timer.
    if(before===maxSkillCharges())player.abilityCooldown=SKILL_COOLDOWN[classChoice]*cooldownFactor();
    return true;
  }
  // Targeting touch taps should reach the maze even behind Objectives/Chat.
  // Keep chat buttons and inputs interactive while their background passes taps.
  function syncTouchTargeting(){
    const shell=$('.game-shell');
    if(!shell)return;
    // Desktop mouse targeting works through panels too. No browser APIs
    // required here, as this function also runs in the headless server.
    shell.classList.toggle('skill-targeting',state==='playing'&&(
      rewindTargeting&&classChoice==='rewinder'||
      anchorTargeting&&classChoice==='anchor'||
      bondTargeting&&classChoice==='symbiote'));
  }
  function requestAbility(){
    if(classChoice==='symbiote'){
      if(state!=='playing'||!player||player.hp<=0)return;
      // While attached, the second press always releases the Symbiote.
      // The server decides the emergence location and starts the cooldown.
      if(player.bondedOn){activateAbility();return;}
      if(!canUseSkill())return;
      if(!bondTargeting){bondTargeting=true;bondTargetIndex=0;
        notify('SYMBIOTE — select a living teammate within 5.5 tiles.',3);
        syncTouchTargeting();
      }else commitBondTarget(chosenBondTarget());
      return;
    }
    if(classChoice==='anchor'){
      if(state!=='playing'||!player||player.hp<=0)return;
      if(player.anchor){
        anchorMarkPendingAt=0;anchorTargeting=false;activateAbility();return;
      }
      // A new, deliberate third press may arrive before the placement
      // snapshot. Queue return after the already-sent placement request;
      // blocking it made the Skill button seem unresponsive on mobile.
      if(anchorMarkPendingAt){activateAbility();return;}
      if(!canUseSkill())return;
      if(!anchorTargeting){anchorTargeting=true;anchorTargetIndex=0;
        notify('ANCHOR — select yourself or a teammate within 5.5 tiles.',3);
        syncTouchTargeting();
      }else markAnchorTarget(chosenAnchorTarget());
      return;
    }
    if(classChoice!=='rewinder'){activateAbility();return;}
    if(state!=='playing'||!player||player.hp<=0||!canUseSkill())return;
    if(!rewindTargeting){
      rewindTargeting=true;rewindTargetIndex=0;
      notify('REWINDER — tap a target to rewind, or tap outside the ring to cancel.',3);
      syncTouchTargeting();
    }else commitRewindTarget(chosenRewindTarget());
  }
  function activateAbility(rewindTarget=null){if(roomRole!=='none'&&player?.hp<=0)return;if(guestAction('ability',false,rewindTarget))return;
    if(state!=='playing'||player.hp<=0||player.ghostTrapped>0||
       (player.bondedOn&&classChoice!=='symbiote')||
       (!canUseSkill()&&!(classChoice==='anchor'&&player.anchor)&&!(classChoice==='symbiote'&&player.bondedOn)))return;
    if(classChoice==='symbiote'){
      if(player.bondedOn){
        const carrier=allPlayers().find(p=>p.slot===player.bondedOn);
        // Voluntary emergence uses the same release path as a carrier death.
        // Release at the carrier's current position, not the initial attachment.
        releaseSymbiote(player,carrier);
        updateUI();
        return;
      }
      const host=rewindTarget?.kind==='player'&&Number.isInteger(rewindTarget.slot)?
        allPlayers().find(p=>p.slot===rewindTarget.slot):null;
      if(!host||host===player||host.hp<=0||host.disconnected||host.bondedOn||
         dist(host,player)>BOND_RADIUS){
        notify('SYMBIOTE — select a living teammate in range.');return;
      }
      player.bondedOn=host.slot;player.x=host.x;player.y=host.y;
      player.dashTime=0;player.trail=[];
      // Do not consume a charge here; the cooldown starts on emergence.
      notify('SYMBIOTE — attached! Press Skill to emerge · teammate speed +30%.');
      beep(780,.25,'sine',.025);
    }else if(classChoice==='medic'){
      // Self-healing always takes priority. When healthy, heal exactly one
      // randomly selected injured, connected, living teammate in range.
      const target=player.hp<MAX_HEARTS?player:(()=>{
        const candidates=allPlayers().filter(p=>p!==player&&p.hp>0&&p.hp<MAX_HEARTS&&
          !p.bondedOn&&dist(p,player)<=MEDIC_HEAL_RADIUS);
        return candidates.length?candidates[Math.floor(Math.random()*candidates.length)]:null;
      })();
      if(!target){notify('MEDIC — no injured teammate within range.');return;}
      target.hp=Math.min(MAX_HEARTS,target.hp+1);
      consumeSkillCharge();
      skillWaves.push({x:player.x,y:player.y,healX:target.x,healY:target.y,
        radius:MEDIC_HEAL_RADIUS,age:0,duration:.7,color:'medic'});
      notify(target===player?'MEDIC — one health restored!':
        'MEDIC — teammate healed for one heart!');
      beep(880,.25);
    }else if(classChoice==='invisibler'){
      player.invisibleTime=4;
      consumeSkillCharge();
      // Break pursuit immediately: Hollows must not retain the caster's
      // prior position as a target while invisibility is active.
      for(const h of hollows){
        if(h.mode==='chase'&&h.chasedPlayer===player){
          h.mode='search';h.target=null;h.chasedPlayer=null;
          h.path=[];h.pathIndex=0;
          h.repath=0;h.chaseUntil=clock;
          if(h.variant==='dasher')h.dashTime=0;
        }
      }
      notify('INVISIBLER — Hollows lost your trail for 4 seconds!');
      beep(1040,.24,'triangle',.024);
    }else if(classChoice==='teleporter'){
      player.phaseGuardTime=16;
      consumeSkillCharge();
      notify('TELEPORTER — Phase Guard active for 16 seconds!');
      beep(700,.24,'triangle',.025);
    }else if(classChoice==='rewinder'){
      // A single explicitly chosen target. The authoritative simulation checks
      // distance again so clients cannot target out-of-range enemies or allies.
      const isHollow=rewindTarget?.kind==='hollow';
      const isShadow=rewindTarget?.kind==='shadow';
      const chosen=isHollow&&Number.isInteger(rewindTarget.index)?hollows[rewindTarget.index]:
        isShadow&&Number.isInteger(rewindTarget.index)?streetlightShadows[rewindTarget.index]:
        rewindTarget?.kind==='player'&&Number.isInteger(rewindTarget.slot)?
          allPlayers().find(p=>p.slot===rewindTarget.slot):null;
      if(!chosen||chosen.disconnected||chosen.hp===0||
         chosen.bondedOn||dist(chosen,player)>REWIND_RADIUS){
        notify('REWINDER — select a valid target within range.');return;
      }
      const destination=rewindDestination(chosen,isHollow?hollowRewindHistory:isShadow?shadowRewindHistory:rewindHistory);
      const from={x:chosen.x,y:chosen.y};
      chosen.x=destination.x;chosen.y=destination.y;
      chosen.dashTime=0;
      if(isHollow){
        chosen.path=[];chosen.pathIndex=0;chosen.repath=0;
        chosen.target=null;chosen.chasedPlayer=null;chosen.chaseUntil=clock;
        chosen.mode='search';
        hollowRewindHistory.set(chosen,[{t:clock,x:chosen.x,y:chosen.y}]);
      }else if(isShadow){
        chosen.path=[];chosen.pathIndex=0;chosen.repath=0;
        shadowRewindHistory.set(chosen,[{t:clock,x:chosen.x,y:chosen.y}]);
      }else{
        chosen.invincible=Math.max(chosen.invincible,2);
        rewindHistory.set(chosen,[{t:clock,x:chosen.x,y:chosen.y}]);
      }
      consumeSkillCharge();
      skillWaves.push({x:from.x,y:from.y,radius:.8,age:0,duration:.5,color:'rewinder'});
      skillWaves.push({x:chosen.x,y:chosen.y,radius:1.3,age:0,duration:.55,color:'rewinder'});
      notify('REWINDER — target returned 3 seconds!'+(isHollow||isShadow?'':' 2s protection.'));
      beep(1080,.22,'triangle',.028);
    }else if(classChoice==='anchor'){
      if(!player.anchor){
        let position=null,targetSlot=null;
        if(rewindTarget?.kind==='player'&&Number.isInteger(rewindTarget.slot)){
          const target=allPlayers().find(p=>p.slot===rewindTarget.slot);
          if(target&&target.hp>0&&!target.disconnected&&!target.bondedOn){
            position={x:target.x,y:target.y};
            // Teammate anchor travels with that player. Self stays fixed
            // at the marked position, like a ground anchor.
            if(target!==player)targetSlot=target.slot;
          }
        }
        // Self placement uses the same 0.18 clearance as touch movement.
        // The older 0.21 check intermittently rejected otherwise valid
        // positions beside walls, especially while moving on mobile.
        const anchorClearance=targetSlot === null ? 0.18 : 0.21;
        if(!position||dist(position,player)>ANCHOR_RADIUS||!canStand(position.x,position.y,anchorClearance)){
          notify('ANCHOR — choose yourself or a living teammate in range.');return;
        }
        player.anchor={...position,...(targetSlot!==null?{slot:targetSlot}:{})};
        notify(targetSlot!==null?'ANCHOR — attached to teammate! Skill teleports to their current location.':
          'ANCHOR — position marked! Press Skill again to teleport.');
        beep(760,.18,'triangle',.024);
      }else{
        // A teammate-bound mark follows their current authoritative location.
        // Self marks remain fixed at the original position.
        const destination=resolveAnchorDestination(player.anchor,player);
        if(!destination){
          notify('ANCHOR — marked teammate is unavailable.');return;
        }
        // The mark was placed at an already-valid player coordinate.
        // Use the same 0.18 movement clearance for return as for placement,
        // otherwise tight corridors allow marking but reject teleporting.
        if(!canStand(destination.x,destination.y,.18)){
          notify('ANCHOR — marked destination is blocked.');return;
        }
        // Teleportation bypasses walls; invincibility prevents an instant hit.
        player.x=destination.x;player.y=destination.y;
        player.anchor=null;
        player.invincible=Math.max(player.invincible,2);
        player.dashTime=0;
        consumeSkillCharge();
        skillWaves.push({x:player.x,y:player.y,radius:1.6,age:0,duration:.6,color:'teleporter'});
        notify('ANCHOR — returned! Invincible for 2 seconds.');
        beep(1040,.23,'triangle',.03);
      }
    }else if(classChoice==='illusioner'){
      // The illusion is independent of its caster: it never takes damage,
      // collects objectives, or blocks real survivors.
      const heading=Math.hypot(player.facing.x,player.facing.y)||1;
      const ownerSlot=allPlayers().indexOf(player)+1;
      // Each charge summons its own phantom; existing phantoms keep moving
      // and expire individually after their original five seconds.
      const axisX=Math.abs(player.facing.x)>=Math.abs(player.facing.y);
      const facing=axisX?{x:Math.sign(player.facing.x)||1,y:0}:
        {x:0,y:Math.sign(player.facing.y)||1};
      illusions.push({id:nextIllusionId++,x:player.x,y:player.y,
        direction:facing,waypoint:null,life:5,ownerSlot});
      consumeSkillCharge();
      notify('ILLUSIONER — Phantom Double deployed!');
      beep(920,.25,'triangle',.026);
    }else{
      const stunned=hollows.filter(h=>dist(h,player)<SCOUT_STUN_RADIUS);
      for(const h of stunned){h.stunned=2.5;h.mode='search';h.target=null;h.path=[];h.repath=0;h.chaseUntil=clock+3;}
      const stunnedShadows=streetlightShadows.filter(shadow=>dist(shadow,player)<SCOUT_STUN_RADIUS);
      for(const shadow of stunnedShadows)shadow.stunned=2.5;
      consumeSkillCharge();
      skillWaves.push({x:player.x,y:player.y,radius:SCOUT_STUN_RADIUS,age:0,duration:.62,color:'scout'});
      notify('SCOUT — '+(stunned.length+stunnedShadows.length)+' enemies stunned!');beep(1160,.23);
    }
    updateUI();
  }
  function followAlly(ally,dt){
    if(!ally)return;
    const living=allPlayers().filter(p=>p.hp>0);
    const target=living.sort((a,b)=>dist(a,ally)-dist(b,ally))[0];
    if(!target||!ally.rescued||ally.extracted||dist(ally,target)<1.05)return;
    ally.repath-=dt;
    if(ally.repath<=0){ally.followPath=pathTo(ally,target);ally.followIndex=0;ally.repath=.32;}
    if(ally.followIndex<ally.followPath.length){
      const stepTo=ally.followPath[ally.followIndex],d=dist(ally,stepTo);
      if(d<.08)ally.followIndex++;
      else{const speed=Math.min(3.1*dt,d);moveEntity(ally,(stepTo.x-ally.x)/d*speed,(stepTo.y-ally.y)/d*speed,.22);}
    }
  }
  function updateSurvivor(dt){followAlly(survivor,dt);followAlly(technician,dt);followAlly(echoAlly,dt);followAlly(sentinelAlly,dt);}
  function completeLevel(){
    beep(950,.4,'sine',.06);beep(1180,.48,'sine',.03);
    if(levelIndex===CONFIGS.length-1){state='victory';if(!developerSkipped&&(best===0||overallElapsed<best)){best=overallElapsed;try{localStorage.setItem('last-light-best',String(best));}catch(e){}}setOverlay('YOU FOUND THE LIGHT',`All ${CONFIGS.length} floors escaped in ${formatTime(overallElapsed)}. The elevator doors close behind you. Best escape: ${formatTime(best)}.`,'PLAY AGAIN','THE WARD WILL BE WAITING');}
    else {state='leveldone';
      if(levelIndex===STAGE_ONE_FLOORS-1){
        setOverlay('STAGE ONE COMPLETE',`You survived all three floors of the Hollow Ward. Your ${player.hp} remaining ${player.hp===1?'heart carries':'hearts carry'} into a much larger outer complex.`,'ENTER STAGE TWO','FOUR EXPANDED SECTORS AWAIT');
      }else if(levelIndex===STAGE_ONE_FLOORS+STAGE_TWO_FLOORS-1){
        setOverlay('STAGE TWO COMPLETE','You escaped all four sectors of The Copper Engine. Your remaining hearts carry into the Lost Signal.','ENTER STAGE THREE','FIVE NEW FLOORS AWAIT');
      }else if(levelIndex===STAGE_ONE_FLOORS+STAGE_TWO_FLOORS+STAGE_THREE_FLOORS-1){
        setOverlay('STAGE THREE COMPLETE','You cleared The Lost Signal. Your remaining hearts carry into The White Room.','ENTER STAGE FOUR','THREE FINAL FLOORS AWAIT');
      }else setOverlay('FLOOR CLEARED',`You restored the relay, collected every core, and escaped ${CONFIGS[levelIndex].name.toLowerCase()} in ${formatTime(elapsed)}.`,'DESCEND DEEPER','THE NEXT FLOOR IS MORE DANGEROUS');
    }
  }
  const REVIVE_SECONDS=5;
  const REVIVE_RADIUS=1.5; // Measured in maze tiles, not pixels.
  // Both voluntary release and carrier death emerge at the carrier's last
  // authoritative location. Bondation consumes a charge only on emergence.
  function symbioteEmergencePoint(carrier){
    // The carrier may stand against a wall with the smaller mobile hitbox.
    // Reusing their exact coordinates can trap the emerged Symbiote at a
    // corner. Use a safe offset near the carrier, or the tile centre.
    const tile=tileAt(carrier),center=TILE_CENTER(tile.x,tile.y);
    const offsets=[
      // When space permits, emerge visibly apart from the carrier so skills
      // such as Anchor can select the Symbiote independently of the host.
      [.82,0],[-.82,0],[0,.82],[0,-.82],
      [.82,.82],[-.82,.82],[.82,-.82],[-.82,-.82],
      [.34,0],[-.34,0],[0,.34],[0,-.34],
      [.34,.34],[-.34,.34],[.34,-.34],[-.34,-.34],[0,0]
    ];
    const candidates=offsets.map(([dx,dy])=>({x:center.x+dx,y:center.y+dy}))
      .filter(p=>canStand(p.x,p.y,.25)&&dist(p,carrier)<1.25);
    // Use the farthest safe landing first if it gives a clearly separate
    // target. Retain the original near-carrier fallback in tight corridors.
    candidates.sort((a,b)=>{
      const da=dist(a,carrier),db=dist(b,carrier);
      const preferred=d=>d>=.7?Math.abs(d-.82):2+Math.abs(d-.42);
      return preferred(da)-preferred(db);
    });
    return candidates[0]||center;
  }
  function resolveAnchorDestination(anchor,owner){
    if(!anchor)return null;
    if(!Number.isInteger(anchor.slot))return {x:anchor.x,y:anchor.y};
    const players=allPlayers();
    let target=players.find(p=>p!==owner&&p.slot===anchor.slot&&p.hp>0&&!p.disconnected);
    if(!target)return null;
    // If the marked Symbiote is inside another player, follow the carrier
    // directly instead of the passenger's separately synchronised position.
    const visited=new Set();
    while(target?.bondedOn&&!visited.has(target.slot)){
      visited.add(target.slot);
      const carrier=players.find(p=>p.slot===target.bondedOn&&p.hp>0&&!p.disconnected);
      if(!carrier)return null;
      target=carrier;
    }
    return target?{x:target.x,y:target.y}:null;
  }
  function releaseSymbiote(passenger,carrier=null){
    if(!passenger?.bondedOn)return false;
    if(carrier){
      const landing=symbioteEmergencePoint(carrier);
      passenger.x=landing.x;passenger.y=landing.y;
    }
    passenger.bondedOn=null;
    passenger.dashTime=0;
    passenger.invincible=Math.max(passenger.invincible,2);
    consumeSymbioteCharge(passenger);
    notify('SYMBIOTE — emerged! Invincible for 2 seconds.',3);
    return true;
  }
  function consumeSymbioteCharge(passenger){
    // A release may occur during another player's damage() context. Use the
    // Symbiote's own charge/cooldown, not the damaged player's role.
    if((passenger.abilityCharges??1)<=0)return;
    passenger.abilityCharges--;
    passenger.abilityUseSerial=(passenger.abilityUseSerial||0)+1;
    passenger.abilityCooldown=SKILL_COOLDOWN.symbiote*cooldownFactor();
  }
  function releaseSymbiotesFor(host){
    for(const passenger of allPlayers()){
      if(passenger.bondedOn===host.slot)releaseSymbiote(passenger,host);
    }
  }
  function syncSymbiotes(){
    const players=allPlayers();
    for(const passenger of players){
      if(!passenger.bondedOn||passenger.hp<=0)continue;
      const carrier=players.find(p=>p.slot===passenger.bondedOn);
      if(!carrier||carrier.hp<=0||carrier.disconnected){
        if(carrier)releaseSymbiotesFor(carrier);
        else releaseSymbiote(passenger);
      }else{
        passenger.x=carrier.x;passenger.y=carrier.y;passenger.dashTime=0;
      }
    }
  }
  function updateSoulRevival(dt){
    if(state!=='playing')return;
    const alive=allPlayers().filter(p=>p.hp>0);
    for(const soul of allPlayers()){
      if(soul.hp>0)continue;
      const nearby=alive.some(rescuer=>!rescuer.bondedOn&&dist(soul,rescuer)<=REVIVE_RADIUS&&clearLine(soul,rescuer));
      if(!nearby){soul.reviveProgress=0;continue;}
      soul.reviveProgress=Math.min(REVIVE_SECONDS,(soul.reviveProgress||0)+dt);
      if(soul.reviveProgress>=REVIVE_SECONDS){
        soul.hp=1;soul.invincible=2.5;soul.dashTime=0;soul.dashCooldown=0;
        soul.reviveProgress=0;soul.trail=[];
        notify('SOUL REVIVED — ONE HEART RESTORED!',3);
        beep(930,.35,'sine',.038);updateUI();
      }
    }
  }
  function drawSoul(soul){
    const x=soul.x*TILE,y=soul.y*TILE,progress=Math.min(1,(soul.reviveProgress||0)/REVIVE_SECONDS);
    const bob=Math.sin(clock*3)*4;
    halo(x,y,52,'#8ef5ff55');
    ctx.save();
    ctx.translate(x,y+bob);
    ctx.globalAlpha=.75+.15*Math.sin(clock*4);
    ctx.fillStyle='#a9f8ff';
    ctx.beginPath();
    ctx.arc(0,-5,9,Math.PI,0);
    ctx.quadraticCurveTo(12,8,6,15);
    ctx.quadraticCurveTo(3,10,0,14);
    ctx.quadraticCurveTo(-3,10,-6,15);
    ctx.quadraticCurveTo(-12,8,-9,-5);
    ctx.fill();
    ctx.fillStyle='#123742';
    ctx.beginPath();ctx.arc(-3,-5,1.8,0,Math.PI*2);ctx.arc(3,-5,1.8,0,Math.PI*2);ctx.fill();
    ctx.restore();
    ctx.strokeStyle='#6b929d';ctx.lineWidth=2;
    ctx.beginPath();ctx.arc(x,y,18,0,Math.PI*2);ctx.stroke();
    if(progress>0){
      ctx.strokeStyle='#a9fff3';ctx.lineWidth=3.5;
      ctx.beginPath();ctx.arc(x,y,18,-Math.PI/2,-Math.PI/2+progress*Math.PI*2);ctx.stroke();
    }
    ctx.font='bold 10px monospace';ctx.fillStyle='#e6fbff';ctx.textAlign='center';
    // The soul artwork stays visible; only show a timer during an active revive.
    if(progress>0)ctx.fillText('REVIVING '+(REVIVE_SECONDS-(soul.reviveProgress||0)).toFixed(1)+'s',x,y-28);
  }
  // Phase Guard prefers 4 tiles forward, then nearby tiles around that
  // destination. If none are available, repeat the same search 3 tiles forward.
  function phaseGuardDestination(origin,direction){
    const size=Math.hypot(direction?.x||0,direction?.y||0);
    const facing=size>.01?{x:direction.x/size,y:direction.y/size}:{x:1,y:0};
    const clear=(p)=>canStand(p.x,p.y,.21);

    function nearbyDestination(target){
      const blockedTile=tileAt(target);
      const candidates=[];
      for(let oy=-1;oy<=1;oy++){
        for(let ox=-1;ox<=1;ox++){
          if(ox===0&&oy===0)continue;
          const x=blockedTile.x+ox,y=blockedTile.y+oy;
          if(!inBounds(x,y))continue;
          const p=TILE_CENTER(x,y);
          if(!clear(p))continue;
          candidates.push(p);
        }
      }
      // Prefer a safe neighbouring tile, then the closest to the target.
      const safe=candidates.filter(p=>hollows.every(h=>dist(p,h)>.85));
      const pool=safe.length?safe:candidates;
      pool.sort((a,b)=>dist(a,target)-dist(b,target));
      return pool[0]||null;
    }

    const fourTileTarget={x:origin.x+facing.x*4,y:origin.y+facing.y*4};
    if(clear(fourTileTarget))return fourTileTarget;
    const fourTileFallback=nearbyDestination(fourTileTarget);
    if(fourTileFallback)return fourTileFallback;

    const threeTileTarget={x:origin.x+facing.x*3,y:origin.y+facing.y*3};
    if(clear(threeTileTarget))return threeTileTarget;
    return nearbyDestination(threeTileTarget)||{x:origin.x,y:origin.y};
  }
  // End every shadow chase targeting a survivor through one shared path.
  // The same 1.5-second dissolve applies regardless of the damage source.
  function dissolveChasingShadows(targetPlayer){
    if(!targetPlayer)return;
    for(const shadow of streetlightShadows){
      if(shadow.targetSlot!==targetPlayer.slot)continue;
      shadow.dissolving=true;
      shadow.dissolveRemaining=1.5;
      shadow.path=[];
      shadow.pathIndex=0;
      shadow.repath=0;
    }
  }
  function damage(source='hollow'){if(player.hp<=0||player.disconnected||player.bondedOn||player.invincible>0||player.phaseEchoTime>0||player.dashTime>0||state!=='playing')return;
    // A direct Streetlight-shadow/contact hit also ends every chase.
    if(source==='streetlight-shadow'||source==='streetlight-contact')
      dissolveChasingShadows(player);
    if(player.phaseGuardTime>0){
      dissolveChasingShadows(player);
      player.phaseGuardTime=0;
      const from={x:player.x,y:player.y};
      const to=phaseGuardDestination(from,player.facing);
      player.x=to.x;player.y=to.y;
      // A short arrival grace prevents the same Hollow from immediately
      // inflicting damage on the next server tick.
      player.invincible=Math.max(player.invincible,2);
      player.dashTime=0;
      skillWaves.push({x:from.x,y:from.y,radius:1.2,age:0,duration:.45,color:'teleporter'});
      skillWaves.push({x:to.x,y:to.y,radius:1.2,age:0,duration:.45,color:'teleporter'});
      notify('TELEPORTER — Phase Guard triggered!');
      beep(1320,.23,'triangle',.035);
      updateUI();
      return;
    }
    // An active Anchor mark is an automatic escape on the next accepted hit.
    // Teammate-bound marks resolve to that teammate's current position.
    let anchorReturn=null;
    if(classChoice==='anchor'&&player.anchor){
      const destination=resolveAnchorDestination(player.anchor,player);
      if(destination&&canStand(destination.x,destination.y,.18))
        anchorReturn={x:destination.x,y:destination.y};
    }
    // Anchor automatically prevents this hit by returning to its active mark.
    // The hit does not remove a heart; the mark is consumed and protection is granted.
    if(anchorReturn){
      player.x=anchorReturn.x;player.y=anchorReturn.y;
      player.anchor=null;
      player.dashTime=0;
      player.invincible=Math.max(player.invincible,2);
      consumeSkillCharge();
      skillWaves.push({x:player.x,y:player.y,radius:1.6,age:0,duration:.6,color:'teleporter'});
      notify('ANCHOR — damage avoided! Automatically returned with 2 seconds of protection.',2.5);
      beep(1040,.23,'triangle',.03);
      updateUI();
      return;
    }
    if(player.phaseEchoCharge>0){
      dissolveChasingShadows(player);
      player.phaseEchoCharge=0;player.phaseEchoTime=5;
      player.dashTime=0;player.ghostTrapped=0;
      // Phase Echo cleanses all active player debuffs on transformation.
      player.prismSlowTimer=0;player.prismSlowStacks=0;
      // Damage is negated: hearts remain unchanged for the whole transformation.
      notify('PHASE ECHO — 5 SECONDS OF GHOST FORM!',3);
      skillWaves.push({x:player.x,y:player.y,radius:1.6,age:0,duration:.65,color:'teleporter'});
      beep(1180,.3,'triangle',.034);updateUI();return;
    }
    // Release the attached Symbiote at the impact position before taking damage.
    releaseSymbiotesFor(player);
    player.hp--;
    // A Stage II Hunter freezes for five seconds whenever any survivor loses a heart.
    if(CONFIGS[levelIndex].stage===2){
      const hunter=hollows.find(h=>h.variant==='hunter');
      if(hunter)hunter.hunterPauseTimer=5;
    }
    // Any accepted hit that removes a heart ends every shadow chase,
    // whether the survivor respawns or reaches zero hearts.
    dissolveChasingShadows(player);
    // Every lost life is a death: clear all active debuffs before either
    // returning the survivor to spawn or leaving them down as a soul.
    player.ghostTrapped=0;
    player.prismSlowTimer=0;
    player.prismSlowStacks=0;
    player.invincible=1.8;hitFlash=.45;beep(100,.3,'sawtooth',.048);
    notify('A Hollow touched you! Keep moving.',1.5);
    // On the final hit, keep the soul at the exact place the player fell.
    // Surviving players are still teleported to start as in the original game.
    player.dashTime=0;
    if(player.hp>0){
      player.x=1.5;player.y=1.5;
      hollows.forEach(h=>{h.mode='patrol';h.chaseUntil=0;h.path=[];h.repath=0;h.target=null;h.searchPoints=0;});
      noiseEvents=[];
    }
    if(player.hp<=0){
      player.hp=0;
      player.reviveProgress=0;
      const others=allPlayers().filter(p=>p!==player&&p.hp>0);
      if(!others.length){
        state='dead';
        setOverlay('SIGNAL LOST','All players have lost their hearts. Try again together.','TRY AGAIN','THE MAZE REMAINS THE SAME — YOU CAN LEARN IT');
      }else{
        notify('A PLAYER IS DOWN — TEAMMATE STILL ALIVE!',3);
      }
    }
    updateUI();
  }
  // Restore a phasing player to open space before solid collisions resume.
  function finishPhaseEcho(p){
    if(canStand(p.x,p.y,.21))return;
    const origin={x:Math.floor(p.x),y:Math.floor(p.y)};
    const cells=[];
    for(let y=1;y<ROWS-1;y++)for(let x=1;x<COLS-1;x++){
      if(!floorAt(x,y))continue;
      const point=TILE_CENTER(x,y);
      if(canStand(point.x,point.y,.21))cells.push(point);
    }
    cells.sort((a,b)=>Math.hypot(a.x-p.x,a.y-p.y)-Math.hypot(b.x-p.x,b.y-p.y));
    const destination=cells[0]||TILE_CENTER(1,1);
    p.x=destination.x;p.y=destination.y;
  }
  function movePhaseEcho(p,dx,dy){
    p.x=clamp(p.x+dx,.5,COLS-.5);
    p.y=clamp(p.y+dy,.5,ROWS-.5);
  }
  function updatePlayer(dt){
    if(player.hp<=0||player.disconnected)return;
    const sanctuaryStartX=player.x,sanctuaryStartY=player.y;
    const ghostTrappedAtStart=player.ghostTrapped>0;
    if(ghostTrappedAtStart)
      player.ghostTrapped=Math.max(0,player.ghostTrapped-dt);
    if(player.phaseEchoTime>0&&!ghostTrappedAtStart){
      player.phaseEchoTime=Math.max(0,player.phaseEchoTime-dt);
      if(player.phaseEchoTime===0){
        finishPhaseEcho(player);
        player.invincible=0;
        notify('PHASE ECHO ENDED — HUMAN FORM RESTORED',2);
      }
    }
    player.invincible=Math.max(0,player.invincible-dt);player.dashCooldown=Math.max(0,player.dashCooldown-dt);
    // Recharge one charge at a time, preserving elapsed progress if a large
    // simulation step finishes a charge mid-frame.
    if(!Number.isFinite(player.abilityCharges))
      player.abilityCharges=SKILL_MAX_CHARGES[classChoice];
    const maximum=maxSkillCharges();
    if(player.abilityCharges<maximum){
      player.abilityCooldown-=dt;
      const recharge=SKILL_COOLDOWN[classChoice]*cooldownFactor();
      while(player.abilityCooldown<=0&&player.abilityCharges<maximum){
        player.abilityCharges++;
        player.abilityCooldown+=recharge;
      }
      if(player.abilityCharges===maximum)player.abilityCooldown=0;
    }else player.abilityCooldown=0;
    player.invisibleTime=Math.max(0,(player.invisibleTime||0)-dt);
    player.phaseGuardTime=Math.max(0,(player.phaseGuardTime||0)-dt);
    player.decoyCooldown=Math.max(0,player.decoyCooldown-dt);
    if(ghostTrappedAtStart){
      player.sanctuaryIdle=0;player.sanctuaryActive=false;
      // Ghost Curse immobilises the survivor, but cooldowns continue recharging.
      player.dashTime=0;player.trail=[];
      if(player.ghostTrapped===0){
        player.invincible=0;
        damage();
      }
      recordRewindPosition(player);
      return;
    }
    if(player.bondedOn){
      player.sanctuaryIdle=0;player.sanctuaryActive=false;
      player.dashTime=0;player.trail=[];
      recordRewindPosition(player);
      return;
    }
    let vx=(moveHeld.right?1:0)-(moveHeld.left?1:0)+joystickMove.x;
    let vy=(moveHeld.down?1:0)-(moveHeld.up?1:0)+joystickMove.y;
    const magnitude=Math.hypot(vx,vy);
    if(magnitude>1){vx/=magnitude;vy/=magnitude;}
    if(magnitude>.08)player.facing={x:vx/magnitude,y:vy/magnitude};
    if(player.dashTime>0){
      player.dashTime=Math.max(0,player.dashTime-dt);
      const beforeX=player.x,beforeY=player.y;
      const hitWall=player.phaseEchoTime>0
        ?(movePhaseEcho(player,player.dashDir.x*9*dt,player.dashDir.y*9*dt),false)
        :moveEntity(player,player.dashDir.x*9*dt,player.dashDir.y*9*dt,.21,.32);
      // When dashing diagonally into a wall, the open axis should keep
      // moving along the wall. Stop only when both axes are blocked.
      // Straight-on wall collisions still end the dash immediately.
      const diagonal=Math.abs(player.dashDir.x)>.08&&Math.abs(player.dashDir.y)>.08;
      const stuck=Math.hypot(player.x-beforeX,player.y-beforeY)<.001;
      if(hitWall&&(!diagonal||stuck))player.dashTime=0;
      if(Math.random()<.8)player.trail.push({x:player.x,y:player.y,life:.36});
    }
    else if(vx||vy){
      // Use the same collision radius and corner assistance on touch and keyboard.
      const prismSlow=Math.min(5,player.prismSlowStacks||0)*.2;
      const moveSpeed=3.5*(1-prismSlow)*(allPlayers().some(p=>p.hp>0&&!p.disconnected&&p.bondedOn===player.slot)?BOND_WALK_MULTIPLIER:1)*dt;
      if(player.phaseEchoTime>0)
        movePhaseEcho(player,vx*moveSpeed,vy*moveSpeed);
      else
        moveEntity(player,vx*moveSpeed,vy*moveSpeed,.21,.30);
    }
    player.trail=player.trail.filter(p=>(p.life-=dt)>0);
    if(CONFIGS[levelIndex]?.stage===4&&sentinelAlly?.rescued&&player.hp>0){
      const moved=Math.hypot(player.x-sanctuaryStartX,player.y-sanctuaryStartY)>.001;
      player.sanctuaryIdle=moved?0:Math.min(1.05,(player.sanctuaryIdle||0)+dt);
      player.sanctuaryActive=player.sanctuaryIdle>=1;
    }else{player.sanctuaryIdle=0;player.sanctuaryActive=false;}
    recordRewindPosition(player);
    for(const c of cores)if(player.phaseEchoTime<=0&&!c.collected&&dist(player,c)<.58){c.collected=true;notify('POWER CORE RECOVERED');beep(660,.17);setTimeout(()=>beep(990,.19),90);updateUI();}
  }
  function checkGhostContact(){
    if(state!=='playing'||player.hp<=0||player.disconnected||player.bondedOn||player.ghostTrapped>0||player.phaseEchoTime>0)return;
    // A phasing Ghost can freeze even an invincible or dashing survivor.
    // There is no Ghost retrapping grace after teammate rescue.
    // Shadows can damage only after their separate 1.5-second grace period.
    const shadow=streetlightShadows.find(s=>(s.damageAge||0)>=2&&
      (s.source==='hollow'||s.targetSlot===player.slot)&&
      dist(player,s)<.80&&clearLine(player,s));
    if(shadow){damage('streetlight-shadow');return;}
    const ghost=hollows.find(h=>h.variant==='ghost'&&dist(player,h)<.80);
    if(ghost){
      // Ghost Hollow's 30-second curse takes priority over an unused Phase Echo.
      // The saved charge remains available and activates when the curse expires.
      player.ghostTrapped=30;player.dashTime=0;player.trail=[];
      // Forget any cached pursuit of this player immediately. Frozen players
      // are also excluded from future target acquisition below.
      for(const h of hollows){
        if(h.chasedPlayer!==player)continue;
        h.chasedPlayer=null;h.mode='patrol';h.target=null;
        h.path=[];h.pathIndex=0;h.repath=0;h.chaseUntil=0;
      }
      updateUI();return;
    }
    // Ordinary Hollows still respect invincibility and active dashes.
    if(player.invincible>0||player.dashTime>0)return;
    const touchingHollow=hollows.find(h=>h.variant!=='ghost'&&!(h.stunned>0)&&dist(player,h)<.80&&clearLine(player,h));
    if(touchingHollow)damage(touchingHollow.variant==='streetlight'?'streetlight-contact':'hollow');
  }
  function updateIllusions(dt){
    for(const illusion of illusions){
      illusion.life=Math.max(0,illusion.life-dt);
      if(illusion.life<=0)continue;
      let remaining=3.5*dt;
      // Follow tile centres so a phantom can turn 90 degrees at corners.
      // Continue forward at intersections whenever possible, then choose
      // a side passage; reverse only at a dead end.
      for(let steps=0;steps<8&&remaining>.0001;steps++){
        if(!illusion.waypoint){
          const tile=tileAt(illusion);
          const middle=TILE_CENTER(tile.x,tile.y);
          if(dist(illusion,middle)>.04){
            illusion.waypoint=middle;
          }else{
            const forward=illusion.direction;
            const options=dirs.filter(([dx,dy])=>floorAt(tile.x+dx,tile.y+dy));
            const straight=options.find(([dx,dy])=>dx===forward.x&&dy===forward.y);
            const nonReverse=options.filter(([dx,dy])=>dx!==-forward.x||dy!==-forward.y);
            const sideways=nonReverse.length?nonReverse:options;
            const chosen=straight||sideways[Math.floor(rand()*sideways.length)];
            if(!chosen)break;
            illusion.direction={x:chosen[0],y:chosen[1]};
            illusion.waypoint=TILE_CENTER(tile.x+chosen[0],tile.y+chosen[1]);
          }
        }
        const target=illusion.waypoint,d=dist(illusion,target);
        if(d<.001){illusion.x=target.x;illusion.y=target.y;illusion.waypoint=null;continue;}
        const move=Math.min(remaining,d);
        illusion.x+=(target.x-illusion.x)/d*move;
        illusion.y+=(target.y-illusion.y)/d*move;
        remaining-=move;
        if(move>=d-.0001){illusion.x=target.x;illusion.y=target.y;illusion.waypoint=null;}
      }
    }
    illusions=illusions.filter(illusion=>illusion.life>0);
  }
  function pointSegmentDistance(point,a,b){
    const dx=b.x-a.x,dy=b.y-a.y,len=dx*dx+dy*dy;
    const t=len?Math.max(0,Math.min(1,((point.x-a.x)*dx+(point.y-a.y)*dy)/len)):0;
    return Math.hypot(point.x-(a.x+t*dx),point.y-(a.y+t*dy));
  }
  function buildStreetlightMirrorLights(monster){
    const segments=[],radius=monster.lightRadius||7;
    const maxDistance=Math.hypot(COLS,ROWS)+2;
    const mirrorByTile=new Map();
    for(const mirror of mirrors){
      const tx=Math.floor(mirror.x),ty=Math.floor(mirror.y);
      mirrorByTile.set(`${tx},${ty}`,mirror);
    }
    // Diagonal mirror reflection in tile coordinates (y increases downward).
    // Each directly illuminated mirror starts a path with its first reflection.
    // Match the actual rendered mirror faces: '/' is the positive-slope
    // diagonal (y=x), while '\\' is the negative-slope diagonal (y=-x).
    const reflect=(dx,dy,orientation)=>orientation==='/'?{x:dy,y:dx}:
      orientation===String.fromCharCode(92)?{x:-dy,y:-dx}:null;
    const trace=(origin,dx,dy,visited,reflectionCount)=>{
      // Begin every reflected segment at the exact tile centre.
      let x=origin.x,y=origin.y;
      if(!floorAt(Math.floor(x),Math.floor(y)))return;
      let segmentStart={x,y},distance=0;
      while(distance<maxDistance){
        const step=Math.min(.12,maxDistance-distance);
        const nx=x+dx*step,ny=y+dy*step;
        if(!floorAt(Math.floor(nx),Math.floor(ny))){
          if(distance>.08)segments.push({a:segmentStart,b:{x,y},reflected:true,halfWidth:0.5});
          return;
        }
        x=nx;y=ny;distance+=step;
        const tx=Math.floor(x),ty=Math.floor(y),key=`${tx},${ty}`;
        const hit=mirrorByTile.get(key);
        if(!hit||visited.has(key))continue;
        if(distance>.08)segments.push({a:segmentStart,b:TILE_CENTER(tx,ty),reflected:true,halfWidth:0.5});
        const nextDirection=reflect(dx,dy,hit.orientation);
        if(!nextDirection)return;
        const nextVisited=new Set(visited);nextVisited.add(key);
        const nextCount=reflectionCount+1;
        // The fourth mirror still reflects; after its outgoing beam, stop at
        // the next wall rather than allowing a fifth mirror reflection.
        if(nextCount>=4){
          let ox=tx+.5,oy=ty+.5;
          if(!floorAt(Math.floor(ox),Math.floor(oy)))return;
          let outDistance=0;
          while(outDistance<maxDistance){
            const outStep=Math.min(.12,maxDistance-outDistance);
            const qx=ox+nextDirection.x*outStep,qy=oy+nextDirection.y*outStep;
            if(!floorAt(Math.floor(qx),Math.floor(qy))||
               mirrorByTile.has(`${Math.floor(qx)},${Math.floor(qy)}`))break;
            ox=qx;oy=qy;outDistance+=outStep;
          }
          if(outDistance>.08)segments.push({
            a:{x:tx+.5,y:ty+.5},
            b:{x:ox,y:oy},reflected:true,halfWidth:0.5
          });
          return;
        }
        trace(TILE_CENTER(tx,ty),nextDirection.x,nextDirection.y,nextVisited,nextCount);
        return;
      }
      if(distance>.08)segments.push({a:segmentStart,b:{x,y},reflected:true,halfWidth:0.5});
    };
    for(const mirror of mirrors){
      // Reflected beams originate from the centre of the mirror's tile,
      // not the diagonal mirror's visual offset within that tile.
      const mirrorTile=TILE_CENTER(Math.floor(mirror.x),Math.floor(mirror.y));
      const incomingX=mirrorTile.x-monster.x,incomingY=mirrorTile.y-monster.y;
      const lampDistance=Math.hypot(incomingX,incomingY);
      if(lampDistance>radius||lampDistance<.001||
         !streetlightLineClear(monster,mirrorTile))continue;
      // Reflect the actual incoming lamp ray; do not invent four cardinal
      // directions, which can send the beam away from the next mirror.
      // Streetlight mirror beams travel only on the horizontal or
      // vertical axis. Snap the lamp-to-mirror direction to its dominant
      // axis before reflecting, so diagonal rays are never emitted.
      const incoming=Math.abs(incomingX)>=Math.abs(incomingY)
        ?{x:Math.sign(incomingX),y:0}
        :{x:0,y:Math.sign(incomingY)};
      const outgoing=reflect(incoming.x,incoming.y,mirror.orientation);
      if(!outgoing)continue;
      const firstVisited=new Set([`${Math.floor(mirror.x)},${Math.floor(mirror.y)}`]);
      trace(mirrorTile,outgoing.x,outgoing.y,firstVisited,1);
    }
    monster.lightSegments=segments;
    // A Lumen remains stationary throughout its sustained shine, so the
    // reflected beam geometry stays valid until the next shine begins.
    // Avoid rebuilding the same mirror paths every 0.35 seconds.
    monster.lightRecalc=999;
    return segments;
  }
  function streetlightLineClear(from,to){
    const dx=to.x-from.x,dy=to.y-from.y,distance=Math.hypot(dx,dy);
    const steps=Math.max(1,Math.ceil(distance/.12));
    for(let i=1;i<steps;i++){
      const t=i/steps;
      if(!floorAt(Math.floor(from.x+dx*t),Math.floor(from.y+dy*t)))return false;
    }
    return true;
  }
  function playerInStreetlight(player,monster){
    if(!player||player.hp<=0||player.disconnected||player.bondedOn||
       player.ghostTrapped>0||player.phaseEchoTime>0)return false;
    const distance=Math.hypot(player.x-monster.x,player.y-monster.y);
    if(distance<=(monster.lightRadius||7)&&streetlightLineClear(monster,player))return true;
    return (monster.lightSegments||[]).some(segment=>
      pointSegmentDistance(player,segment.a,segment.b)<1.15);
  }
  function hollowInStreetlight(hollow,monster){
    const distance=Math.hypot(hollow.x-monster.x,hollow.y-monster.y);
    if(distance<=(monster.lightRadius||7)&&streetlightLineClear(monster,hollow))return true;
    return (monster.lightSegments||[]).some(segment=>
      pointSegmentDistance(hollow,segment.a,segment.b)<1.15);
  }
  function updateStreetlight(monster,dt,activePlayers){
    monster.wobble+=dt*2.4;
    if(monster.streetPhase==='move'){
      monster.streetTimer-=dt;
      if(!monster.path?.length||monster.pathIndex>=monster.path.length){
        const route=monster.streetPatrolPoints||[];
        if(route.length){
          const target=route[monster.streetPatrolIndex%route.length];
          monster.path=pathTo(monster,target);
          monster.pathIndex=0;
          monster.streetPatrolIndex=(monster.streetPatrolIndex+1)%route.length;
        }else{
          const target=monster.home||monster;
          monster.path=pathTo(monster,TILE_CENTER(target.x,target.y));
          monster.pathIndex=0;
        }
      }
      let waypoint=monster.path?.[monster.pathIndex];
      if(waypoint&&dist(monster,waypoint)<.10){
        monster.pathIndex++;
        waypoint=monster.path?.[monster.pathIndex];
      }
      if(waypoint){
        const d=dist(monster,waypoint);
        monster.angle=Math.atan2(waypoint.y-monster.y,waypoint.x-monster.x);
        moveEntity(monster,Math.cos(monster.angle)*Math.min(monster.speed*dt,d),
          Math.sin(monster.angle)*Math.min(monster.speed*dt,d),.16);
      }
      // Keep the light off for the full randomized movement interval.
      // Reaching the end of a patrol path must not trigger illumination early.
      if(monster.streetTimer<=0){
        // Two short warning flashes before the sustained bright phase.
        monster.streetPhase='warning';monster.streetlightLightOn=true;
        monster.streetTimer=.35;monster.streetFlashCount=0;monster.streetFlashOn=true;
        monster.lightRadius=7;monster.lightRecalc=0;
        monster.streetTargetSlot=null;monster.lightSegments=[];monster.streetExposure={};monster.streetShadowSpawnedSlots=[];monster.streetShadowCooldowns={};
      }
      return;
    }
    if(monster.streetPhase==='pause'){
      // Remain stationary for two seconds after the light shuts off.
      monster.streetTimer-=dt;
      if(monster.streetTimer<=0){
        monster.streetPhase='move';
        monster.streetTimer=20+rand()*12;
      }
      return;
    }
    if(monster.streetPhase==='warning'){
      // Two visible 0.35-second flashes, separated by 0.35-second dark gaps.
      monster.streetTimer-=dt;
      if(monster.streetFlashOn){
        // Warning flashes are only a tiny indicator at the lamp; keep the
        // full pool and reflected mirror beams off until the sustained shine.
        monster.lightSegments=[];
      }
      if(monster.streetTimer<=0){
        if(monster.streetFlashOn){
          monster.streetFlashCount=(monster.streetFlashCount||0)+1;
          monster.streetFlashOn=false;monster.streetlightLightOn=false;
          monster.lightSegments=[];monster.streetTimer=.35;
        }else if((monster.streetFlashCount||0)<2){
          monster.streetFlashOn=true;monster.streetlightLightOn=true;
          monster.lightRecalc=0;monster.streetTimer=.35;
        }else{
          monster.streetPhase='shine';monster.streetlightLightOn=true;monster.streetTimer=10;
          monster.lightRadius=7;monster.lightRecalc=0;
          monster.streetExposure={};monster.streetShadowSpawnedSlots=[];monster.streetShadowCooldowns={};
        }
      }
    }
    if(monster.streetPhase==='shine'){
      monster.streetTimer-=dt;
      monster.lightRecalc=(monster.lightRecalc||0)-dt;
      if(monster.lightRecalc<=0)profileEngineCall('mirrorLightBuild',()=>buildStreetlightMirrorLights(monster));
      monster.streetExposure ||= {};
      monster.streetShadowSpawnedSlots ||= [];
      monster.streetShadowCooldowns ||= {};
      for(const survivor of activePlayers){
        const slotKey=String(survivor.slot);
        const exposureKey=`${monster.x.toFixed(2)},${monster.y.toFixed(2)}`;
        survivor.streetlightExposureByLamp ||= {};
        if(!playerInStreetlight(survivor,monster)){
          monster.streetExposure[slotKey]=0;
          survivor.streetlightExposureByLamp[exposureKey]=0;
          continue;
        }
        monster.streetExposure[slotKey]=(monster.streetExposure[slotKey]||0)+dt;
        const shadowCooldown=monster.streetShadowCooldowns[slotKey]||0;
        if(shadowCooldown>0){
          monster.streetShadowCooldowns[slotKey]=Math.max(0,shadowCooldown-dt);
          continue;
        }
        survivor.streetlightExposureByLamp[exposureKey]=Math.min(2,monster.streetExposure[slotKey]);
        const dx=survivor.x-monster.x,dy=survivor.y-monster.y,length=Math.hypot(dx,dy)||1;
        const away={x:dx/length,y:dy/length};
        const beside=[
          {x:survivor.x+away.x*2,y:survivor.y+away.y*2},
          {x:survivor.x-away.y*2,y:survivor.y+away.x*2},
          {x:survivor.x+away.y*2,y:survivor.y-away.x*2},
          {x:survivor.x-away.x*2,y:survivor.y-away.y*2}
        ];
        const spawn=beside.find(point=>canStand(point.x,point.y,.21));
        if(!spawn)continue;
        monster.streetTargetSlot=survivor.slot;
        streetlightShadows.push({id:nextStreetlightShadowId++,source:'player',x:spawn.x,y:spawn.y,targetSlot:survivor.slot,
          life:7,spawnAge:0,damageAge:0,moveAge:0,path:[],pathIndex:0,repath:0,wobble:0,stunned:0,facing:{x:away.x,y:away.y}});
        monster.streetShadowCooldowns[slotKey]=1;
      }
      // An illuminated normal Hollow creates the same shadow object used
      // by the survivor shadow system. It therefore shares the same updater,
      // movement, appearance, lifetime, collision and damage handling.
      const lampKey=`${monster.x.toFixed(2)},${monster.y.toFixed(2)}`;
      for(const source of hollows){
        if(source.variant!=='standard')continue;
        source.streetShadowCooldowns ||= {};
        const cooldown=source.streetShadowCooldowns[lampKey]||0;
        if(cooldown>0){
          source.streetShadowCooldowns[lampKey]=Math.max(0,cooldown-dt);
          continue;
        }
        if(!hollowInStreetlight(source,monster))continue;
        // Use the same four-position, two-tile placement as survivor shadows.
        const dx=source.x-monster.x,dy=source.y-monster.y,length=Math.hypot(dx,dy)||1;
        const away={x:dx/length,y:dy/length};
        const beside=[
          {x:source.x+away.x*2,y:source.y+away.y*2},
          {x:source.x-away.y*2,y:source.y+away.x*2},
          {x:source.x+away.y*2,y:source.y-away.x*2},
          {x:source.x-away.x*2,y:source.y-away.y*2}
        ];
        const spawn=beside.find(point=>canStand(point.x,point.y,.21));
        if(!spawn)continue;
        streetlightShadows.push({id:nextStreetlightShadowId++,x:spawn.x,y:spawn.y,targetSlot:null,
          life:7,spawnAge:0,damageAge:0,moveAge:0,path:[],pathIndex:0,repath:0,wobble:rand()*6,
          stunned:0,facing:{x:Math.cos(source.angle),y:Math.sin(source.angle)},
          angle:source.angle,speed:source.speed,home:{x:spawn.x,y:spawn.y},
          mode:'patrol',target:null,chaseUntil:0,searchPoints:0,source:'hollow'});
        source.streetShadowCooldowns[lampKey]=1;
      }
      if(monster.streetTimer<=0){
        const exposureKey=`${monster.x.toFixed(2)},${monster.y.toFixed(2)}`;
        for(const survivor of activePlayers){
          if(survivor.streetlightExposureByLamp)survivor.streetlightExposureByLamp[exposureKey]=0;
        }
        monster.streetPhase='pause';monster.streetlightLightOn=false;monster.streetTimer=2;
        monster.lightRadius=0;monster.lightSegments=[];monster.streetTargetSlot=null;
      }
    }
  }
  // Reuse each floor's static nearby-cell pool for Hollow-born shadow patrols.
  // The final filters retain the original candidate rules and random distribution,
  // while avoiding a full-map scan whenever a shadow chooses a new patrol route.
  const streetlightPatrolCellCache=new WeakMap();
  function streetlightShadowPatrolCandidates(shadow,pos){
    let byHome=streetlightPatrolCellCache.get(cells);
    if(!byHome){
      byHome=new Map();
      streetlightPatrolCellCache.set(cells,byHome);
    }
    const home=shadow.home||shadow;
    const homeTileX=Math.floor(home.x),homeTileY=Math.floor(home.y);
    const key=homeTileX+','+homeTileY;
    let nearby=byHome.get(key);
    if(!nearby){
      nearby=cells.filter(cell=>
        Math.abs(cell.x-homeTileX)+Math.abs(cell.y-homeTileY)<14);
      byHome.set(key,nearby);
    }
    return nearby.filter(cell=>
      Math.abs(cell.x-home.x)+Math.abs(cell.y-home.y)<12&&
      Math.abs(cell.x-pos.x)+Math.abs(cell.y-pos.y)>4);
  }
  function nearestStreetlightShadowIllusionImpl(shadow){
    let nearest=null,nearestDistance=8.000001;
    for(const illusion of illusions){
      const distance=dist(shadow,illusion);
      if(distance<nearestDistance){nearest=illusion;nearestDistance=distance;}
    }
    return nearest;
  }
  function nearestStreetlightShadowIllusion(shadow){
    return profileEngineCall('streetlightShadowIllusionScan',()=>nearestStreetlightShadowIllusionImpl(shadow));
  }
  function updateStreetlightShadow(dt){
    profileEngineGauge('streetlightShadowsBefore',streetlightShadows.length);
    return profileEngineCall('streetlightShadowUpdate',()=>updateStreetlightShadowImpl(dt));
  }
  function updateStreetlightShadowImpl(dt){
    // Reuse the same participant list for every shadow in this simulation tick.
    // Avoid allocating and sorting fresh target arrays once per shadow.
    const activePlayers=allPlayers();
    streetlightShadows=streetlightShadows.filter(shadow=>{
      // A killed target triggers a short dissolve, including after the match ends.
      if(shadow.dissolving){
        shadow.dissolveRemaining=Math.max(0,(shadow.dissolveRemaining??1.5)-dt);
        return shadow.dissolveRemaining>0;
      }
      if(state!=='playing')return true;
      shadow.life-=dt;
      if(shadow.life<=0)return false;
      shadow.wobble=(shadow.wobble||0)+dt*5;
      shadow.spawnAge=Math.min(2,(shadow.spawnAge||0)+dt);
      shadow.damageAge=Math.min(2,(shadow.damageAge||0)+dt);
      shadow.moveAge=Math.min(2,(shadow.moveAge||0)+dt);
      shadow.stunned=Math.max(0,(shadow.stunned||0)-dt);
      if(shadow.stunned>0)return true;
      if(shadow.source==='hollow')recordShadowRewindPosition(shadow);

      // Hollow-born shadows prioritise the nearest Illusioner phantom,
      // using the same 8-tile attraction rule as normal Hollows.
      if(shadow.source==='hollow'){
        const phantom=nearestStreetlightShadowIllusion(shadow);
        if(phantom){
          shadow.mode='illusion';shadow.targetSlot=null;
          shadow.target={x:phantom.x,y:phantom.y};
          const targetTile=tileAt(phantom),prior=shadow.targetTile;
          const changed=!prior||prior.x!==targetTile.x||prior.y!==targetTile.y;
          if(changed)shadow.repath=0;
          shadow.targetTile=targetTile;
          if(dist(shadow,phantom)<1.5&&clearLine(shadow,phantom)){
            const distance=dist(shadow,phantom);
            if(distance>.13){
              shadow.angle=Math.atan2(phantom.y-shadow.y,phantom.x-shadow.x);
              const step=Math.min(shadow.speed*1.55*dt,distance-.13);
              moveEntity(shadow,Math.cos(shadow.angle)*step,Math.sin(shadow.angle)*step,.13);
            }
            return true;
          }
          if(shadow.repath<=0){
            shadow.path=pathTo(shadow,phantom);shadow.pathIndex=0;shadow.repath=.42;
          }else shadow.repath=Math.max(0,shadow.repath-dt);
          let waypoint=shadow.path?.[shadow.pathIndex];
          if(waypoint&&dist(shadow,waypoint)<.07){shadow.pathIndex++;waypoint=shadow.path[shadow.pathIndex];}
          if(waypoint){
            const distance=dist(shadow,waypoint);
            if(distance>.001){
              shadow.angle=Math.atan2(waypoint.y-shadow.y,waypoint.x-shadow.x);
              const step=Math.min(shadow.speed*1.55*dt,distance);
              moveEntity(shadow,Math.cos(shadow.angle)*step,Math.sin(shadow.angle)*step,.13);
            }
          }
          return true;
        }
        if(shadow.mode==='illusion'){
          shadow.mode='patrol';shadow.target=null;shadow.targetSlot=null;
          shadow.targetTile=null;shadow.path=[];shadow.pathIndex=0;
          shadow.repath=0;shadow.searchPoints=0;
        }
        // Without a nearby illusion, retain the existing forward-vision
        // survivor detection and pursuit behaviour.
        let target=activePlayers.find(p=>p.slot===shadow.targetSlot&&p.hp>0&&
          !p.disconnected&&!p.bondedOn&&!(p.invisibleTime>0)&&
          !(p.ghostTrapped>0)&&!(p.phaseEchoTime>0))||null;
        if(!target){
          shadow.targetSlot=null;
          if(shadow.mode==='chase'){
            shadow.mode='search';shadow.chaseUntil=clock+4.5;
            shadow.path=[];shadow.pathIndex=0;shadow.repath=0;
          }
        }
        let seen=null,nearestVisibleDistance=6.6;
        const facingX=Math.cos(shadow.angle),facingY=Math.sin(shadow.angle);
        profileEngineCall('streetlightShadowPlayerVisibility',()=>{
          for(const candidate of activePlayers){
            if(!candidate||candidate.hp<=0||candidate.disconnected||candidate.bondedOn||
               candidate.invisibleTime>0||candidate.ghostTrapped>0||candidate.phaseEchoTime>0)continue;
            const distance=dist(shadow,candidate);
            if(distance>=nearestVisibleDistance)continue;
            const dx=candidate.x-shadow.x,dy=candidate.y-shadow.y;
            const dot=distance>0?(dx*facingX+dy*facingY)/distance:0;
            if(dot>.12&&clearLine(shadow,candidate)){
              seen=candidate;nearestVisibleDistance=distance;
            }
          }
        });
        const currentlyVisible=!!seen;
        if(seen){
          const changed=shadow.targetSlot!==seen.slot;
          shadow.targetSlot=seen.slot;
          shadow.mode='chase';
          shadow.target={x:seen.x,y:seen.y};
          shadow.chaseUntil=clock+2.8;
          shadow.searchPoints=0;
          if(changed)shadow.repath=0;
        }else if(shadow.mode==='chase'&&clock>shadow.chaseUntil){
          shadow.mode='search';shadow.target=shadow.target||null;
          shadow.targetSlot=null;shadow.chaseUntil=clock+4.5;
          shadow.searchPoints=0;shadow.repath=0;
        }
        if(shadow.mode==='search'&&clock>shadow.chaseUntil){
          shadow.mode='patrol';shadow.target=null;shadow.targetSlot=null;
          shadow.repath=0;shadow.searchPoints=0;
        }
        if(shadow.mode==='search'&&shadow.target&&dist(shadow,shadow.target)<.6){
          shadow.mode='patrol';shadow.target=null;shadow.targetSlot=null;
          shadow.repath=0;
        }
        const destination=shadow.mode==='chase'||shadow.mode==='search'?shadow.target:null;
        if(shadow.mode==='patrol'&&(!shadow.path?.length||shadow.pathIndex>=shadow.path.length)){
          const pos=tileAt(shadow);
          const options=profileEngineCall('streetlightShadowPatrolCandidates',()=>
            streetlightShadowPatrolCandidates(shadow,pos));
          const chosen=options[Math.floor(rand()*options.length)]||shadow.home;
          shadow.target=TILE_CENTER(chosen.x,chosen.y);
          shadow.path=pathTo(shadow,shadow.target);shadow.pathIndex=0;
          shadow.repath=1.25;
        }else if(destination){
          const targetTile=tileAt(destination),prior=shadow.targetTile;
          const changed=!prior||prior.x!==targetTile.x||prior.y!==targetTile.y;
          if(changed)shadow.repath=0;
          shadow.targetTile=targetTile;
        }
        if(shadow.mode==='chase'&&currentlyVisible&&seen&&dist(shadow,seen)<1.5&&clearLine(shadow,seen)){
          const distance=dist(shadow,seen);
          if(distance>.13){
            shadow.angle=Math.atan2(seen.y-shadow.y,seen.x-shadow.x);
            const step=Math.min(shadow.speed*1.55*dt,distance-.13);
            moveEntity(shadow,Math.cos(shadow.angle)*step,Math.sin(shadow.angle)*step,.13);
          }
          return true;
        }
        if(shadow.repath<=0){
          if(shadow.target)shadow.path=pathTo(shadow,shadow.target);
          shadow.pathIndex=0;
          shadow.repath=shadow.mode==='chase'?.42:shadow.mode==='search'?.65:1.25;
        }else shadow.repath=Math.max(0,shadow.repath-dt);
        let waypoint=shadow.path?.[shadow.pathIndex];
        if(waypoint&&dist(shadow,waypoint)<.07){shadow.pathIndex++;waypoint=shadow.path[shadow.pathIndex];}
        if(waypoint){
          const distance=dist(shadow,waypoint);
          if(distance>.001){
            shadow.angle=Math.atan2(waypoint.y-shadow.y,waypoint.x-shadow.x);
            const chasing=shadow.mode==='chase';
            const step=Math.min(shadow.speed*(chasing?1.55:1)*dt,distance);
            moveEntity(shadow,Math.cos(shadow.angle)*step,Math.sin(shadow.angle)*step,.13);
          }
        }
        return true;
      }

      // Survivor-born shadows retain their existing direct pursuit behaviour.
      const target=activePlayers.find(p=>p.slot===shadow.targetSlot&&p.hp>0&&!p.disconnected);
      if(!target){
        shadow.dissolving=true;
        shadow.dissolveRemaining=Math.max(0,(shadow.dissolveRemaining??1.5)-dt);
        return shadow.dissolveRemaining>0;
      }
      if(target.invisibleTime>0){
        shadow.path=[];shadow.pathIndex=0;shadow.repath=0;
        return true;
      }
      recordShadowRewindPosition(shadow);
      const phantom=nearestStreetlightShadowIllusion(shadow);
      const destinationTarget=phantom||target;
      if(dist(shadow,destinationTarget)<=.72)return true;
      if(shadow.repath<=0||!shadow.path?.length||shadow.pathIndex>=shadow.path.length){
        shadow.path=pathTo(shadow,destinationTarget);shadow.pathIndex=0;shadow.repath=.35;
      }else shadow.repath=Math.max(0,shadow.repath-dt);
      let waypoint=shadow.path?.[shadow.pathIndex];
      if(waypoint&&dist(shadow,waypoint)<.12){shadow.pathIndex++;waypoint=shadow.path[shadow.pathIndex];}
      const shadowTile=tileAt(shadow),targetTile=tileAt(destinationTarget);
      const sameTile=shadowTile.x===targetTile.x&&shadowTile.y===targetTile.y;
      const destination=waypoint||(sameTile?destinationTarget:null);
      if(!destination)return true;
      const distance=dist(shadow,destination);
      if(distance<=.001)return true;
      shadow.facing={x:(destination.x-shadow.x)/distance,y:(destination.y-shadow.y)/distance};
      const progress=Math.max(0,Math.min(1,(shadow.moveAge||0)/2));
      const acceleration=progress*progress*(3-2*progress);
      const step=Math.min(3.5*acceleration*dt,distance);
      moveEntity(shadow,(destination.x-shadow.x)/distance*step,
        (destination.y-shadow.y)/distance*step,.21,0);
      return true;
    });
    profileEngineGauge('streetlightShadowsAfter',streetlightShadows.length);
  }
  function updatePrismHazards(dt){
    for(const p of allPlayers()){
      p.prismSlowTimer=Math.max(0,(p.prismSlowTimer||0)-dt);
      if(p.prismSlowTimer<=0)p.prismSlowStacks=0;
    }
    for(const field of prismFields){field.life-=dt;field.age=(field.age||0)+dt;}
    prismFields=prismFields.filter(field=>field.life>0);
    // Each expanding field applies at most one stack to each survivor.
    for(const field of prismFields){
      if(!Array.isArray(field.hitSlots))field.hitSlots=[];
      for(const p of allPlayers()){
        if(p.hp<=0||p.disconnected||p.bondedOn)continue;
        if(dist(p,field)<2.5){
          // Apply a stack only once per field, but refresh the slow timer
          // every update while the survivor remains inside the active field.
          if(!field.hitSlots.includes(p.slot)){
            p.prismSlowStacks=Math.min(5,(p.prismSlowStacks||0)+1);
            field.hitSlots.push(p.slot);
          }
          p.prismSlowTimer=1;
        }
      }
    }
    prismShots=prismShots.filter(shot=>{
      shot.life-=dt;
      if(shot.life<=0)return false;
      const dx=shot.tx-shot.x,dy=shot.ty-shot.y,length=Math.hypot(dx,dy)||1;
      const step=Math.min(shot.speed*dt,length);
      const nx=shot.x+dx/length*step,ny=shot.y+dy/length*step;
      // Prism projectiles phase through walls and other solid map geometry.
      shot.x=nx;shot.y=ny;
      if(Math.hypot(shot.tx-shot.x,shot.ty-shot.y)<.16){
        prismFields.push({x:shot.x,y:shot.y,life:2.8,maxLife:2.8,age:0,hitSlots:[]});return false;
      }
      return true;
    });
  }
  function updatePrismEnemy(h,dt){
    h.prismWobble=(h.prismWobble||0)+dt*2.1;
    h.prismFlashTimer=Math.max(0,(h.prismFlashTimer||0)-dt);
    h.prismCooldown=Math.max(0,(h.prismCooldown||0)-dt);

    // Prism selects a random eligible survivor for each burst, with no
    // preference for the host or the nearest player. Keep that target fixed
    // for all five shots so a burst does not jump between survivors.
    const eligibleTargets=allPlayers().filter(p=>p&&p.hp>0&&!p.disconnected&&
      !p.bondedOn&&!(p.invisibleTime>0)&&!(p.phaseEchoTime>0));
    let target=h.prismBurstRemaining>0
      ?eligibleTargets.find(p=>p.slot===h.prismTargetSlot)||null
      :null;

    // The Watcher roams independently and phases straight through walls.
    // Pick destinations from all floor tiles, including disconnected areas;
    // its movement deliberately bypasses normal wall collision/pathfinding.
    h.mode='patrol';
    h.target=null;
    if(!h.prismPatrolTarget||dist(h,h.prismPatrolTarget)<.12){
      const pool=cells.filter(cell=>
        Math.hypot(cell.x+.5-h.x,cell.y+.5-h.y)>5);
      const choice=pool[Math.floor(rand()*pool.length)];
      if(choice)h.prismPatrolTarget=TILE_CENTER(choice.x,choice.y);
    }
    const waypoint=h.prismPatrolTarget;
    if(waypoint){
      const distance=dist(h,waypoint);
      h.angle=Math.atan2(waypoint.y-h.y,waypoint.x-h.x);
      const step=Math.min(h.speed*.65*dt,distance);
      h.x=clamp(h.x+Math.cos(h.angle)*step,.5,COLS-.5);
      h.y=clamp(h.y+Math.sin(h.angle)*step,.5,ROWS-.5);
      if(distance<=step+.02)h.prismPatrolTarget=null;
    }

    // Fire the existing five-shot burst at detected survivors without moving
    // toward them. Projectiles retain their wall-phasing behaviour.
    if(h.prismBurstRemaining>0){
      if(!target){
        // Any interrupted burst consumes the Watcher's full firing cooldown.
        h.prismBurstRemaining=0;
        h.prismTargetSlot=null;
        h.prismCooldown=30;
        return;
      }
      h.prismBurstTimer-=dt;
      if(h.prismBurstTimer>0)return;
    }else{
      if(!eligibleTargets.length||h.prismCooldown>0)return;
      target=eligibleTargets[Math.floor(rand()*eligibleTargets.length)];
      h.prismTargetSlot=target.slot;
      h.prismBurstRemaining=5;
      h.prismBurstTimer=0;
    }
    const angle=Math.atan2(target.y-h.y,target.x-h.x);
    // Spread the five-shot burst around the survivor instead of stacking
    // every impact on their exact position. Each shot targets a point on a
    // ring around the survivor, with the ring rotated toward the Prism.
    const burstIndex=5-h.prismBurstRemaining;
    const spreadAngle=angle+burstIndex*(Math.PI*2/5);
    const spreadRadius=rand()*5;
    const tx=Math.max(.5,Math.min(COLS-.5,target.x+Math.cos(spreadAngle)*spreadRadius));
    const ty=Math.max(.5,Math.min(ROWS-.5,target.y+Math.sin(spreadAngle)*spreadRadius));
    const shotAngle=Math.atan2(ty-h.y,tx-h.x);
    const shotDistance=Math.hypot(tx-h.x,ty-h.y);
    const projectileSpeed=14;
    prismShots.push({id:nextPrismShotId++,x:h.x+Math.cos(shotAngle)*.25,y:h.y+Math.sin(shotAngle)*.25,
      tx,ty,speed:projectileSpeed,life:Math.max(1.2,shotDistance/projectileSpeed+.35),angle:shotAngle});
    h.prismFlashTimer=.48;
    h.prismBurstRemaining--;
    if(h.prismBurstRemaining>0){
      h.prismBurstTimer=.5;
    }else{
      h.prismCooldown=30;
    }
  }
  function updateHollows(dt){
    let danger=0;
    const activePlayers=allPlayers();
    for(const h of hollows){
      if(h.variant==='prism'){
        updatePrismEnemy(h,dt);
        continue;
      }
      if(h.variant==='streetlight'){
        updateStreetlight(h,dt,activePlayers);
        continue;
      }
      // Ghost Hollows only follow their own looping patrol. Skip player,
      // illusion and noise target searches that they never use.
      if(h.variant==='ghost'){
        h.ghostAngle=(h.ghostAngle+dt*.32)%(Math.PI*2);
        h.x=Math.max(.5,Math.min(COLS-.5,h.home.x+.5+Math.cos(h.ghostAngle)*3.3));
        h.y=Math.max(.5,Math.min(ROWS-.5,h.home.y+.5+Math.sin(h.ghostAngle)*2.3));
        h.angle=h.ghostAngle+Math.PI/2;
        h.mode='patrol';h.target=null;h.path=[];h.wobble+=dt*2;
        continue;
      }
      // Find the closest eligible illusion and survivor without allocating
      // and sorting temporary arrays for every Hollow on every frame.
      let phantom=null,phantomDistance=Infinity;
      profileEngineCall('hollowIllusionScan',()=>{
        for(const illusion of illusions){
          const distance=dist(h,illusion);
          if(distance<=8&&distance<phantomDistance){
            phantom=illusion;phantomDistance=distance;
          }
        }
      });
      let nearest=null,nearestDistance=Infinity;
      profileEngineCall('hollowPlayerScan',()=>{
        for(const candidate of activePlayers){
          if(!candidate||candidate.hp<=0||candidate.bondedOn||
             candidate.invisibleTime>0||candidate.ghostTrapped>0||
             candidate.phaseEchoTime>0)continue;
          const distance=dist(h,candidate);
          if(distance<nearestDistance){nearest=candidate;nearestDistance=distance;}
        }
      });
      if(!phantom&&h.mode==='illusion'){
        h.mode='search';h.target=null;h.path=[];h.pathIndex=0;
        h.chaseUntil=clock;h.repath=0;
      }
      if(h.variant==='invisible')h.invisibilityCycle=(h.invisibilityCycle+dt)%6;
      if(h.variant==='hunter'&&h.hunterPauseTimer>0){
        h.hunterPauseTimer=Math.max(0,h.hunterPauseTimer-dt);
        h.dashTime=0;
        continue;
      }
      if(h.stunned>0){h.stunned=Math.max(0,h.stunned-dt);h.dashTime=0;h.wobble+=dt*5;continue;}
      // Three Stage II Dashers lunge along their movement/chase direction.
      if(h.variant==='dasher'){
        if(h.dashTime>0){
          const step=Math.min(h.dashTime,dt)*9;
          h.dashTime=Math.max(0,h.dashTime-dt);
          const x=h.x,y=h.y;
          moveEntity(h,h.dashDir.x*step,h.dashDir.y*step,.13);
          h.angle=Math.atan2(h.dashDir.y,h.dashDir.x);
          if(Math.hypot(h.x-x,h.y-y)<step*.75)h.dashTime=0;
          if(h.dashTime===0){
            // Rebuild patrol/chase navigation from the new position.
            h.path=[];h.pathIndex=0;h.repath=0;
          }
          h.wobble+=dt*10;
          if(nearest&&dist(h,nearest)<3)danger=Math.max(danger,1);
          continue;
        }
        h.dashCooldown-=dt;
        // Start any burst only after the chase/patrol route is updated below,
        // so the lunge follows the Hollow's actual movement direction.
      }
      const distance=nearest?dist(h,nearest):Infinity;
      const lookX=Math.cos(h.angle),lookY=Math.sin(h.angle);
      const dot=nearest&&distance>0?((nearest.x-h.x)*lookX+(nearest.y-h.y)*lookY)/distance:1;
      // A Hollow can notice a nearby nearest in any direction, but sees further ahead.
      const visible=profileEngineCall('hollowVisibility',()=>!!nearest&&(h.variant==='hunter'||distance<1.7||
        (distance<(h.mode==='chase'?8:6.6)&&dot>.12&&clearLine(h,nearest))));
      let heard=null,heardDistance=Infinity;
      profileEngineCall('hollowNoiseScan',()=>{
        for(const noise of noiseEvents){
          if(noise.expires<=clock)continue;
          const distance=dist(h,noise);
          if(distance<noise.radius&&distance<heardDistance){
            heard=noise;heardDistance=distance;
          }
        }
      });
      if(phantom){
        const prior=h.target;
        const tileChanged=!prior||Math.floor(prior.x)!==Math.floor(phantom.x)||
          Math.floor(prior.y)!==Math.floor(phantom.y);
        h.mode='illusion';h.chasedPlayer=null;
        h.target={x:phantom.x,y:phantom.y};
        h.chaseUntil=clock+1;
        h.searchPoints=0;
        if(tileChanged)h.repath=0;
      }else if(visible){
        // Repath when the nearest changes tile, not every animation frame:
        // resetting pathIndex every frame leaves chasing ghosts circling.
        const prior=h.target;
        const tileChanged=!prior||Math.floor(prior.x)!==Math.floor(nearest.x)||
          Math.floor(prior.y)!==Math.floor(nearest.y);
        h.mode='chase';h.target={x:nearest.x,y:nearest.y};
        h.chasedPlayer=nearest;
        h.chaseUntil=clock+2.8;
        if(tileChanged)h.repath=0;
        h.searchPoints=0;
      } else if(h.mode==='chase'&&clock>h.chaseUntil){
        // Investigate the last seen location rather than knowing where the nearest moved.
        h.mode='search';h.chasedPlayer=null;
        h.chaseUntil=clock+4.5;h.searchPoints=0;h.repath=0;
      }
      if(!phantom&&!visible&&heard&&h.mode!=='chase'&&(h.mode!=='lure'||h.heardAt<clock-0.65)){
        h.mode='lure';h.chasedPlayer=null;h.target={x:heard.x,y:heard.y};h.heardAt=clock;
        h.chaseUntil=clock+3.5;h.repath=0;h.searchPoints=0;
      }
      if(h.mode==='lure'&&(clock>h.chaseUntil||h.target&&dist(h,h.target)<.5)){
        h.mode='search';h.chaseUntil=clock+3.3;h.searchPoints=0;h.repath=0;
      }
      if(h.mode==='search'&&clock>h.chaseUntil){
        h.mode='patrol';h.target=null;h.chasedPlayer=null;h.repath=0;
      }
      if(h.mode==='search'&&h.target&&dist(h,h.target)<.6&&h.searchPoints<2){
        // Check neighboring passages before returning to patrol.
        const pos=tileAt(h), candidates=profileEngineCall('hollowSearchCandidates',()=>cells.filter(p=>Math.abs(p.x-pos.x)+Math.abs(p.y-pos.y)>=2&&Math.abs(p.x-pos.x)+Math.abs(p.y-pos.y)<=5));
        const chosen=candidates[Math.floor(rand()*candidates.length)];
        if(chosen){h.target=TILE_CENTER(chosen.x,chosen.y);h.repath=0;h.searchPoints++;}
      }
      if(h.mode==='chase')danger=Math.max(danger,distance<3.5?2:1);
      if(h.mode==='lure'&&distance<5)danger=Math.max(danger,1);
      if(h.mode==='illusion'&&phantom&&dist(h,phantom)<1.5&&clearLine(h,phantom)){
        const d=dist(h,phantom);
        const step=Math.min(h.speed*1.55*dt,Math.max(0,d-.13));
        h.angle=Math.atan2(phantom.y-h.y,phantom.x-h.x);
        moveEntity(h,Math.cos(h.angle)*step,Math.sin(h.angle)*step,.13);
        h.wobble+=dt*5;
        continue;
      }
      if(h.mode==='chase'&&distance<1.5&&clearLine(h,nearest)){
        // When a Hollow reaches the nearest's tile, navigate to the nearest,
        // not just the tile centre. This also works when the nearest is still.
        const speed=h.speed*1.55;
        h.angle=Math.atan2(nearest.y-h.y,nearest.x-h.x);
        const step=Math.min(speed*dt,Math.max(0,distance-.13));
        moveEntity(h,Math.cos(h.angle)*step,Math.sin(h.angle)*step,.13);
        h.wobble+=dt*5;
        continue;
      }
      if(h.repath<=0){
        let target=h.mode==='patrol'?null:h.target;
        if(!target){
          const pos=tileAt(h);
          const opts=profileEngineCall('hollowPatrolCandidates',()=>cells.filter(p=>Math.abs(p.x-pos.x)+Math.abs(p.y-pos.y)>4&&Math.abs(p.x-h.home.x)+Math.abs(p.y-h.home.y)<12));
          const chosen=opts[Math.floor(rand()*opts.length)]||h.home;
          target=TILE_CENTER(chosen.x,chosen.y);
        }
        if(target)h.path=pathTo(h,target);
        h.pathIndex=0;h.repath=h.mode==='chase'||h.mode==='illusion'?.23:(h.mode==='lure'?.65:1.25);
      }else h.repath-=dt;
      if(h.variant==='dasher'&&h.dashCooldown<=0){
        // If the nearest is visible, dash right at them; otherwise lunge along
        // the next path waypoint (including around corners rather than walls).
        const canAimAtPlayer=!!nearest&&h.mode==='chase'&&clearLine(h,nearest);
        const dashTarget=canAimAtPlayer?nearest:h.path[h.pathIndex];
        if(dashTarget){
          const distanceToTarget=dist(h,dashTarget);
          if(distanceToTarget>.28){
            const nx=(dashTarget.x-h.x)/distanceToTarget;
            const ny=(dashTarget.y-h.y)/distanceToTarget;
            // Walk speed remains identical to a Standard Hollow. Dashing is
            // the only burst of speed. Extend the lunge beyond a nearby path
            // waypoint, but never across solid walls or diagonal corners.
            const maxDash=canAimAtPlayer?Math.min(2.16,distanceToTarget):2.16;
            let clearance=0;
            for(let check=.15;check<maxDash+.15;check+=.15){
              const distance=Math.min(check,maxDash);
              if(!canStand(h.x+nx*distance,h.y+ny*distance,.13))break;
              clearance=distance;
            }
            if(clearance>=.6){
              h.dashDir={x:nx,y:ny};h.dashTime=Math.min(.24,clearance/9);
              h.dashCooldown=2.5+rand()*1.0;
              h.angle=Math.atan2(ny,nx);
              // Rebuild path after the dash; no random steering.
            }else h.dashCooldown=.35;
          }else h.dashCooldown=.35;
        }else h.dashCooldown=.35;
      }
      if(h.pathIndex<h.path.length){
        const p=h.path[h.pathIndex],delta=dist(h,p);
        if(delta<.07)h.pathIndex++;
        else{
          const speed=h.speed*((h.mode==='chase'||h.mode==='illusion')?1.55:1)*(h.mode==='lure'?1.20:1);
          const step=Math.min(speed*dt,delta);
          h.angle=Math.atan2(p.y-h.y,p.x-h.x);
          if(h.variant==='dasher'){
            const x=h.x,y=h.y;
            moveEntity(h,Math.cos(h.angle)*step,Math.sin(h.angle)*step,.13,.25);
            // Recover from a blocked waypoint instead of pushing into its wall.
            if(Math.hypot(h.x-x,h.y-y)<.001){h.repath=0;h.path=[];h.pathIndex=0;}
          }else{
        const nextX=h.x+Math.cos(h.angle)*step,nextY=h.y+Math.sin(h.angle)*step;
        if(!sanctuaryBlocksEnemyStep(h,nextX,nextY)){h.x=nextX;h.y=nextY;}
      }
        }
      } else if(h.repath>.2&&h.mode==='patrol')h.repath=.2;
      h.wobble+=dt*5;
    }
    alertLevel=danger;
  }
  function formatTime(seconds){const n=Math.floor(seconds);return `${String(Math.floor(n/60)).padStart(2,'0')}:${String(n%60).padStart(2,'0')}`;}
  function updateUI(){
    syncTouchTargeting();
    if(!player)return;
    ui.health.textContent=Array.from({length:MAX_HEARTS},(_,i)=>i<player.hp?'♥':'♡').join(' ');
    ui.cores.textContent=`${cores.filter(c=>c.collected).length} / ${cores.length}`;
    ui.relay.textContent=relay.active?'ACTIVE':'OFFLINE';ui.relay.style.color=relay.active?'#78e8bc':'#d6f4ee';
    ui.decoys.textContent=`DECOYS × ${player.decoys}`;ui.timer.textContent=formatTime(elapsed);
    ui.classStatus.textContent=ROLE_DETAILS[classChoice].label;
    const allyList=[survivor,technician,echoAlly,sentinelAlly].filter(Boolean);
    ui.survivorStatus.textContent=allyList.length>1?`${allyList.filter(ally=>ally.rescued).length} / ${allyList.length} ALLIES`:(survivor.rescued?'FOLLOWING':'TRAPPED');
    // Glow the entire Objectives group only after every mission goal has
    // been completed. Stage 2 requires both rescued allies.
    const allAlliesRescued=!!survivor?.rescued&&(!technician||!!technician.rescued)&&(!echoAlly||!!echoAlly.rescued)&&(!sentinelAlly||!!sentinelAlly.rescued);
    const allCoresCollected=cores.length>0&&cores.every(core=>core.collected);
    const objectivesComplete=allAlliesRescued&&allCoresCollected&&!!relay.active;
    $('#objectivesPanel').classList.toggle('all-complete',objectivesComplete);
    // Glow the OUTER Objectives / Controls HUD only once every objective
    // is finished. Keep individual rows and the inner dropdown unlit.
    $('.side-objectives').classList.toggle('all-objectives-complete',objectivesComplete);
    const available=skillCharges();
    const maximum=maxSkillCharges();
    ui.abilityStatus.textContent=player.phaseEchoTime>0?'PHASE ECHO · '+Math.ceil(player.phaseEchoTime)+'s LEFT':player.phaseEchoCharge>0?'PHASE ECHO READY · ONE AUTO-SAVE':player.bondedOn?'BONDED TO TEAMMATE '+player.bondedOn+' · F TO EMERGE':
      bondTargeting&&classChoice==='symbiote'?'SELECT TEAMMATE · TAB / F':
      rewindTargeting&&classChoice==='rewinder'?'SELECT TARGET · TAB / F':
      anchorTargeting&&classChoice==='anchor'?'MARK ANCHOR · TAB / F':
      player.phaseGuardTime>0?'PHASE GUARD · '+player.phaseGuardTime.toFixed(1)+'s':
      player.invisibleTime>0?'VANISH ACTIVE · '+player.invisibleTime.toFixed(1)+'s':
      classChoice==='anchor'&&player.anchor?'ANCHOR PLACED · F TO RETURN':
      classChoice==='illusioner'&&illusions.some(i=>i.ownerSlot===allPlayers().indexOf(player)+1)?
        'PHANTOM DOUBLE ACTIVE':
      available>0?ROLE_DETAILS[classChoice].ready:'ABILITY RECHARGING';
    if(technician?.rescued)ui.abilityStatus.textContent+=' · CD -30%';
    ui.dash.textContent=player.dashCooldown<=0?'DASH READY':`DASH ${player.dashCooldown.toFixed(1)}s`;
    const skillTotal=SKILL_COOLDOWN[classChoice]*cooldownFactor();
    const refill=Math.max(0,Math.min(1,1-player.abilityCooldown/skillTotal));
    // Inner ring = first charge; outer ring = second charge.
    // 0 charge: inner refills; 1 charge: outer refills.
    const inner=available>0?1:refill;
    const outer=maximum===2?(available===2?1:available===1?refill:0):0;
    const skillButton=$('#touchAbility');
    skillButton.style.setProperty('--skill-charge',`${inner.toFixed(3)}turn`);
    skillButton.style.setProperty('--skill-charge-outer',`${outer.toFixed(3)}turn`);
    skillButton.classList.toggle('two-charges',maximum===2);
    ui.skillCD.textContent='';
    skillButton.querySelector('.action-name').textContent='SKILL';
    skillButton.setAttribute('aria-label',rewindTargeting?'Confirm rewind target':anchorTargeting?'Confirm anchor mark':bondTargeting?'Confirm bondation target':
      classChoice==='symbiote'&&player.bondedOn?'Emerge from teammate':
      available===0&&!(classChoice==='anchor'&&player.anchor)?
      'Skill recharging':classChoice==='anchor'&&player.anchor?'Return to anchor':'Use skill');
    const dashCharge=Math.max(0,Math.min(1,1-player.dashCooldown/(3.5*cooldownFactor())));
    const decoyCharge=Math.max(0,Math.min(1,1-player.decoyCooldown/(2*cooldownFactor())));
    $('#touchDash').style.setProperty('--skill-charge',`${dashCharge.toFixed(3)}turn`);
    $('#touchDecoy').style.setProperty('--skill-charge',`${decoyCharge.toFixed(3)}turn`);
    ui.dashCD.textContent='';
    ui.decoyCD.textContent=`×${player.decoys}`;
    $('#touchDash').setAttribute('aria-label',player.dashCooldown>0?'Dash recharging':'Dash ready');
    $('#touchDecoy').setAttribute('aria-label',player.decoyCooldown>0?'Decoy recharging':`Decoy, ${player.decoys} remaining`);
    $('#touchAbility').classList.toggle('on-cooldown',available===0&&!(classChoice==='anchor'&&player.anchor));
    $('#touchDash').classList.toggle('on-cooldown',player.dashCooldown>0);
    $('#touchDecoy').classList.toggle('on-cooldown',player.decoyCooldown>0||player.decoys===0);
    ui.threat.textContent=['LOW','ALERT','PURSUIT'][alertLevel];ui.threat.className=['threat-calm','threat-alert','threat-danger'][alertLevel];
  }
  function update(dt){
    clock+=dt;if(toastUntil<clock)ui.toast.classList.remove('show');
    updatePrismHazards(dt);
    hitFlash=Math.max(0,hitFlash-dt);ui.flash.style.opacity=(hitFlash*.4).toFixed(2);
    // Keep killed-player shadows dissolving even after the match ends.
    profileEngineCall('streetlightShadow',()=>updateStreetlightShadow(dt));
    if(state!=='playing')return;
    elapsed+=dt;overallElapsed+=dt;
    updatePlayer(dt);
    if(guestPlayer)asGuest(()=>updatePlayer(dt));
    for(let slot=3;slot<=5;slot++)withExtra(slot,()=>updatePlayer(dt));
    syncSymbiotes();
    if(state!=='playing')return;
    profileEngineCall('survivorAllies',()=>updateSurvivor(dt));
    profileEngineCall('illusions',()=>updateIllusions(dt));
    profileEngineCall('hollows',()=>updateHollows(dt));
    // Record Hollow histories on the authoritative simulation each frame.
    for(const h of hollows)recordPosition(hollowRewindHistory,h);
    for(const wave of skillWaves)wave.age+=dt;
    skillWaves=skillWaves.filter(wave=>wave.age<wave.duration);
    // Check AFTER ghosts move, including when the player is stationary.
    checkGhostContact();
    if(guestPlayer)asGuest(()=>checkGhostContact());
    for(let slot=3;slot<=5;slot++)withExtra(slot,()=>checkGhostContact());
    if(state!=='playing')return;
    updateSoulRevival(dt);
    ambientAudio();
    for(const d of decoys){d.life-=dt;d.age+=dt;}decoys=decoys.filter(d=>d.life>0);
    noiseEvents=noiseEvents.filter(n=>n.expires>clock);
    if(playersAtExit()&&relay.active&&cores.every(c=>c.collected)&&alliesReady())completeLevel();
    if(frameIndex%8===0)updateUI();
  }
  function roundedRect(x,y,w,h,r,fill){ctx.fillStyle=fill;ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fill();}
  function drawOuterFloor(x,y){
    // Stage II: colored technical panels, not the brickwork of the Ward.
    const theme=CONFIGS[levelIndex].theme,kind=CONFIGS[levelIndex].architecture;
    const px=x*TILE,py=y*TILE,room=roomTiles.has(keyOf(x,y));
    const code=(x*13+y*23+levelIndex*17)%11;
    // Walkable tiles are always the same visibly lighter surface. Room
    // metadata adds only subtle markings, never another apparent wall type.
    ctx.fillStyle=theme.floor;ctx.fillRect(px,py,TILE,TILE);
    ctx.fillStyle=theme.glow;ctx.globalAlpha=room?.065:.025;
    ctx.fillRect(px+2,py+2,TILE-4,TILE-4);
    ctx.globalAlpha=1;
    ctx.strokeStyle=theme.line;ctx.globalAlpha=.12;ctx.lineWidth=.75;
    ctx.strokeRect(px+2.5,py+2.5,TILE-5,TILE-5);
    ctx.globalAlpha=.30;ctx.strokeStyle=theme.trim;ctx.lineWidth=.9;
    ctx.beginPath();
    if(kind==='circuit'||kind==='network'){
      ctx.moveTo(px+4,py+16);ctx.lineTo(px+17,py+16);ctx.lineTo(px+17,py+5);
      ctx.moveTo(px+22,py+27);ctx.lineTo(px+22,py+18);ctx.lineTo(px+29,py+18);
    }else if(kind==='vault'||kind==='sanctum'){
      ctx.moveTo(px+5,py+5);ctx.lineTo(px+27,py+5);
      ctx.moveTo(px+5,py+27);ctx.lineTo(px+27,py+27);
      if(code%3===0){ctx.moveTo(px+16,py+9);ctx.lineTo(px+16,py+23);}
    }else if(kind==='reactor'||kind==='engine'){
      ctx.moveTo(px+3,py+9);ctx.lineTo(px+29,py+9);
      ctx.moveTo(px+3,py+24);ctx.lineTo(px+29,py+24);
      if(code%2===0){ctx.moveTo(px+12,py+9);ctx.lineTo(px+12,py+24);}
    }else if(kind==='array'||kind==='prism'){
      ctx.moveTo(px+16,py+5);ctx.lineTo(px+27,py+16);ctx.lineTo(px+16,py+27);ctx.lineTo(px+5,py+16);ctx.closePath();
    }else if(kind==='foundry'){
      ctx.moveTo(px+6,py+8);ctx.lineTo(px+26,py+8);
      ctx.moveTo(px+6,py+16);ctx.lineTo(px+26,py+16);
      ctx.moveTo(px+6,py+24);ctx.lineTo(px+26,py+24);
    }else{
      ctx.moveTo(px+4,py+4);ctx.lineTo(px+28,py+28);
      ctx.moveTo(px+28,py+4);ctx.lineTo(px+4,py+28);
    }
    ctx.stroke();ctx.globalAlpha=1;
    if(code===1||code===8){
      ctx.fillStyle=theme.glow;ctx.globalAlpha=.39;
      ctx.fillRect(px+14,py+14,4,4);ctx.globalAlpha=1;
    }
  }
  function drawOuterWall(x,y){
    const theme=CONFIGS[levelIndex].theme,kind=CONFIGS[levelIndex].architecture;
    const px=x*TILE,py=y*TILE,pattern=(x*7+y*11+levelIndex)%5;
    // Solid walls have one continuous dark material; bright outlines only
    // face corridors, avoiding false-looking wall blocks inside open rooms.
    ctx.fillStyle=theme.wall;ctx.fillRect(px,py,TILE,TILE);
    ctx.fillStyle='#000';ctx.globalAlpha=.12;ctx.fillRect(px+3,py+3,26,26);
    ctx.globalAlpha=1;
    ctx.strokeStyle=theme.trim;ctx.lineWidth=.7;
    ctx.globalAlpha=.12;
    ctx.strokeRect(px+3.5,py+3.5,25,25);
    ctx.beginPath();
    if(kind==='circuit'||kind==='array'||kind==='network'){
      ctx.moveTo(px+16,py+3);ctx.lineTo(px+16,py+29);
      if(pattern%2===0){ctx.moveTo(px+3,py+16);ctx.lineTo(px+29,py+16);}
    }else if(kind==='reactor'||kind==='foundry'||kind==='engine'){
      const yy=py+(pattern%2?11:20);
      ctx.moveTo(px+3,yy);ctx.lineTo(px+29,yy);
      ctx.moveTo(px+8,py+3);ctx.lineTo(px+8,py+29);
    }else if(kind==='prism'){
      ctx.moveTo(px+3,py+3);ctx.lineTo(px+29,py+29);
      ctx.moveTo(px+29,py+3);ctx.lineTo(px+3,py+29);
    }else{
      ctx.moveTo(px+4,py+16);ctx.lineTo(px+28,py+16);
      ctx.moveTo(px+16,py+4);ctx.lineTo(px+16,py+28);
    }
    ctx.stroke();ctx.globalAlpha=1;
    // Brighter edges make collision boundaries readable in every palette.
    ctx.strokeStyle=theme.line;ctx.lineWidth=2;
    ctx.beginPath();
    if(floorAt(x,y-1)){ctx.moveTo(px,py+1);ctx.lineTo(px+TILE,py+1);}
    if(floorAt(x,y+1)){ctx.moveTo(px,py+TILE-1);ctx.lineTo(px+TILE,py+TILE-1);}
    if(floorAt(x-1,y)){ctx.moveTo(px+1,py);ctx.lineTo(px+1,py+TILE);}
    if(floorAt(x+1,y)){ctx.moveTo(px+TILE-1,py);ctx.lineTo(px+TILE-1,py+TILE);}
    ctx.stroke();
  }
  function drawFloor(x,y){
    if(CONFIGS[levelIndex].stage>=2){drawOuterFloor(x,y);return;}
    const px=x*TILE,py=y*TILE;
    const isRoom=roomTiles.has(keyOf(x,y));
    // Walkable areas are clearly brighter than solid walls.
    ctx.fillStyle='#244048';
    ctx.fillRect(px,py,TILE,TILE);
    ctx.strokeStyle='rgba(139,190,196,.08)';
    ctx.lineWidth=.5;
    ctx.strokeRect(px+.5,py+.5,TILE-1,TILE-1);
    if((x*7+y*13)%19===0){
      ctx.fillStyle='rgba(161,219,211,.10)';
      ctx.fillRect(px+7,py+22,9,1);
    }
  }
  function drawWall(x,y){
    if(CONFIGS[levelIndex].stage>=2){drawOuterWall(x,y);return;}
    const px=x*TILE,py=y*TILE;
    ctx.fillStyle='#142831';ctx.fillRect(px,py,TILE,TILE);
    ctx.save();ctx.beginPath();ctx.rect(px,py,TILE,TILE);ctx.clip();
    ctx.strokeStyle='rgba(112,157,164,.17)';ctx.lineWidth=.75;ctx.beginPath();
    for(let row=Math.floor(py/8);row<=Math.floor((py+TILE)/8)+1;row++){
      const yy=row*8+.5;
      if(yy>=py&&yy<=py+TILE){ctx.moveTo(px,yy);ctx.lineTo(px+TILE,yy);}
      const offset=(row%2)*8;
      for(let col=Math.floor((px-offset)/16)-1;col<=Math.ceil((px+TILE-offset)/16)+1;col++){
        const xx=col*16+offset+.5;
        if(xx>=px&&xx<=px+TILE){
          ctx.moveTo(xx,Math.max(py,row*8));
          ctx.lineTo(xx,Math.min(py+TILE,(row+1)*8));
        }
      }
    }
    ctx.stroke();ctx.restore();
    ctx.strokeStyle='rgba(109,184,187,.46)';ctx.lineWidth=2;ctx.beginPath();
    if(floorAt(x,y-1)){ctx.moveTo(px,py+1);ctx.lineTo(px+TILE,py+1);}
    if(floorAt(x,y+1)){ctx.moveTo(px,py+TILE-1);ctx.lineTo(px+TILE,py+TILE-1);}
    if(floorAt(x-1,y)){ctx.moveTo(px+1,py);ctx.lineTo(px+1,py+TILE);}
    if(floorAt(x+1,y)){ctx.moveTo(px+TILE-1,py);ctx.lineTo(px+TILE-1,py+TILE);}
    ctx.stroke();
  }
  function halo(x,y,r,color){const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,'transparent');ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();}
  // Streetlight Shadows share one pre-rendered glow sprite. Rebuilding a radial
  // gradient for every shadow on every animation frame caused avoidable canvas
  // work as the shadow count increased.
  let streetlightShadowGlowCanvas=null;
  function drawStreetlightShadowGlow(){
    if(!streetlightShadowGlowCanvas){
      const glowCanvas=document.createElement('canvas');
      glowCanvas.width=84;glowCanvas.height=84;
      const glowCtx=glowCanvas.getContext('2d');
      if(!glowCtx)return;
      const gradient=glowCtx.createRadialGradient(42,42,0,42,42,42);
      gradient.addColorStop(0,'#aeb8c522');
      gradient.addColorStop(1,'transparent');
      glowCtx.fillStyle=gradient;
      glowCtx.beginPath();glowCtx.arc(42,42,42,0,Math.PI*2);glowCtx.fill();
      streetlightShadowGlowCanvas=glowCanvas;
    }
    if(streetlightShadowGlowCanvas)ctx.drawImage(streetlightShadowGlowCanvas,-42,-42);
  }
  function diamond(x,y,r,color){ctx.fillStyle=color;ctx.beginPath();ctx.moveTo(x,y-r);ctx.lineTo(x+r,y);ctx.lineTo(x,y+r);ctx.lineTo(x-r,y);ctx.closePath();ctx.fill();}
  function drawItems(){
    let t=clock;
    for(const mirror of mirrors){
      const x=mirror.x*TILE,y=mirror.y*TILE;
      ctx.save();ctx.translate(x,y);
      const straight=mirror.orientation==='|'||mirror.orientation==='—';
      if(straight){
        // Straight mirrors read as a translucent reflective strip against the wall,
        // rather than a solid block occupying the corridor.
        ctx.lineCap='butt';ctx.beginPath();
        if(mirror.orientation==='|'){ctx.moveTo(0,-TILE*.46);ctx.lineTo(0,TILE*.46);}
        else{ctx.moveTo(-TILE*.46,0);ctx.lineTo(TILE*.46,0);}
        ctx.strokeStyle='rgba(160,170,178,.48)';ctx.lineWidth=5;ctx.stroke();
        ctx.strokeStyle='rgba(218,224,229,.82)';ctx.lineWidth=2;ctx.stroke();
        ctx.strokeStyle='rgba(124,140,151,.72)';ctx.lineWidth=1;ctx.stroke();
      }else{
        // Diagonal mirrors use the same translucent reflective-strip finish
        // as straight mirrors; only the orientation of the strip differs.
        ctx.lineCap='butt';ctx.beginPath();
        // Rotate diagonal mirror faces 90 degrees so the reflective face points into the corner.
        if(mirror.orientation==='/'){ctx.moveTo(-TILE*.34,-TILE*.34);ctx.lineTo(TILE*.34,TILE*.34);}
        else{ctx.moveTo(-TILE*.34,TILE*.34);ctx.lineTo(TILE*.34,-TILE*.34);}
        ctx.strokeStyle='rgba(160,170,178,.48)';ctx.lineWidth=5;ctx.stroke();
        ctx.strokeStyle='rgba(218,224,229,.82)';ctx.lineWidth=2;ctx.stroke();
        ctx.strokeStyle='rgba(124,140,151,.72)';ctx.lineWidth=1;ctx.stroke();
      }
      ctx.restore();
    }
    // Elevator, red before the power and green when ready.
    {const ready=relay.active&&cores.every(c=>c.collected);const x=exit.x*TILE,y=exit.y*TILE;
      halo(x,y,54,ready?'#6cf5af3a':'#fa7c7c18');roundedRect(x-12,y-14,24,28,4,'#05161c');ctx.strokeStyle=ready?'#7cfed1':'#cf6971';ctx.lineWidth=3;ctx.strokeRect(x-10,y-12,20,24);ctx.fillStyle=ready?'#82ffd0':'#d26e75';ctx.fillRect(x-2,y-10,4,20);ctx.fillRect(x-7,y-17,14,3);
      if(ready){ctx.fillStyle='#91ffe2';ctx.font='bold 11px monospace';ctx.textAlign='center';ctx.fillText('EXIT',x,y-26);}}
    // Relay switch.
    {const x=relay.x*TILE,y=relay.y*TILE;halo(x,y,47,relay.active?'#54f2c32c':'#eabc5320');roundedRect(x-11,y-11,22,22,5,'#07171d');ctx.strokeStyle=relay.active?'#74f5c2':'#e9b864';ctx.lineWidth=2;ctx.strokeRect(x-10,y-10,20,20);ctx.fillStyle=relay.active?'#63e6b7':'#d5a14b';ctx.fillRect(x-4,y-5,8,10);ctx.fillStyle='#d0e7df';ctx.font='bold 9px monospace';ctx.textAlign='center';ctx.fillText(relay.active?'ON':'E',x,y-16);}
    cores.forEach((c,i)=>{if(c.collected)return;const x=c.x*TILE,y=c.y*TILE+Math.sin(t*2+i)*3;halo(x,y,60,'#56f2dd3b');ctx.save();ctx.translate(x,y);ctx.rotate(t*.7);diamond(0,0,10,'#67f7df');diamond(0,0,5,'#d9fff5');ctx.restore();});
    if(survivor){const x=survivor.x*TILE,y=survivor.y*TILE;halo(x,y,54,survivor.rescued?'#5ac9ff28':'#ffc86d30');ctx.fillStyle=survivor.rescued?'#79ccff':'#ffc66a';ctx.beginPath();ctx.arc(x,y,9,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#172b38';ctx.lineWidth=2;ctx.strokeRect(x-4,y-3,8,5);ctx.font='bold 10px monospace';ctx.textAlign='center';ctx.fillStyle='#e8fbff';ctx.fillText(survivor.rescued?'ALLY':'HELP',x,y-18);}
    if(technician){const x=technician.x*TILE,y=technician.y*TILE;
      halo(x,y,62,technician.rescued?'#9ffe9538':'#ffd56a38');
      ctx.fillStyle=technician.rescued?'#a5fcb0':'#ffe182';ctx.beginPath();ctx.arc(x,y,10,0,Math.PI*2);ctx.fill();
      ctx.fillStyle='#15372d';ctx.fillRect(x-6,y-2,12,4);ctx.fillRect(x-2,y-6,4,12);
    }
    if(echoAlly){const x=echoAlly.x*TILE,y=echoAlly.y*TILE;
      halo(x,y,62,echoAlly.rescued?'#80a9ff40':'#a78bfa35');
      ctx.strokeStyle='#9fb7ff';ctx.lineWidth=2.5;ctx.beginPath();ctx.arc(x,y,12,0,Math.PI*2);ctx.stroke();
      ctx.fillStyle=echoAlly.rescued?'#93dfff':'#c4afff';ctx.beginPath();ctx.arc(x,y,7,0,Math.PI*2);ctx.fill();
      ctx.font='bold 9px monospace';ctx.textAlign='center';ctx.fillText(echoAlly.rescued?'ECHO':'HELP',x,y-20);
    }
    if(sentinelAlly){const x=sentinelAlly.x*TILE,y=sentinelAlly.y*TILE;halo(x,y,66,sentinelAlly.rescued?'#73e5d040':'#7fd8e638');ctx.strokeStyle='#8ce7df';ctx.lineWidth=2.5;ctx.beginPath();ctx.arc(x,y,12,0,Math.PI*2);ctx.stroke();ctx.fillStyle=sentinelAlly.rescued?'#a8fff0':'#78cfc9';ctx.beginPath();ctx.arc(x,y,7,0,Math.PI*2);ctx.fill();ctx.font='bold 9px monospace';ctx.textAlign='center';ctx.fillText(sentinelAlly.rescued?'SENTINEL':'HELP',x,y-20);}
    for(const d of decoys){const x=d.x*TILE,y=d.y*TILE,rad=(d.age*50)%80;ctx.strokeStyle=`rgba(244,191,101,${Math.min(.7,d.life/5)})`;ctx.lineWidth=2;ctx.beginPath();ctx.arc(x,y,rad,0,Math.PI*2);ctx.stroke();ctx.beginPath();ctx.arc(x,y,Math.max(0,rad-24),0,Math.PI*2);ctx.stroke();diamond(x,y,7,'#ffd179');}
  }
  function drawSanctuaryBarriers(){
    if(!sentinelAlly?.rescued||CONFIGS[levelIndex]?.stage!==4)return;
    const people=roomRole==='none'?[player]:[player,...remotePlayers];
    for(const p of people){if(!p||p.hp<=0||!p.sanctuaryActive)continue;
      const x=p.x*TILE,y=p.y*TILE,r=1*TILE,pulse=1+Math.sin(clock*3+(p.slot||1))*.025;
      ctx.save();ctx.fillStyle='rgba(94,218,207,.045)';ctx.beginPath();ctx.arc(x,y,r*pulse,0,Math.PI*2);ctx.fill();
      ctx.strokeStyle='rgba(127,239,225,.76)';ctx.lineWidth=2.2;ctx.setLineDash([9,6]);ctx.beginPath();ctx.arc(x,y,r*pulse,0,Math.PI*2);ctx.stroke();ctx.setLineDash([]);ctx.restore();
    }
  }
  function drawAnchors(){
    const people=roomRole==='none'?[player]:[player,...remotePlayers];
    for(const p of people){
      if(!p?.anchor||p.hp<=0)continue;
      // Draw teammate-bound marks at the same resolved position used by
      // manual and automatic Anchor returns. This also follows a Symbiote's
      // carrier after the marked player becomes bonded.
      const point=Number.isInteger(p.anchor.slot)?
        resolveAnchorDestination(p.anchor,p):p.anchor;
      if(!point)continue;
      const x=point.x*TILE,y=point.y*TILE;
      const pulse=1+Math.sin(clock*4)*.12;
      ctx.save();halo(x,y,40,'#6be7ff3f');ctx.translate(x,y);ctx.rotate(Math.PI/4);
      ctx.strokeStyle='#80eaff';ctx.lineWidth=2.5;ctx.strokeRect(-9*pulse,-9*pulse,18*pulse,18*pulse);
      ctx.fillStyle='#a9f9ff';ctx.fillRect(-4,-4,8,8);ctx.restore();
    }
  }
  // Fade the blue Hollow at the boundaries of its 3s hidden / 3s
  // visible cycle. The server remains authoritative for the phase timer.
  function invisibleHollowAlpha(h){
    if(h.variant!=='invisible')return 1;
    const cycle=((h.invisibilityCycle||0)%6+6)%6,fade=.35;
    if(cycle<3)return 0;
    if(cycle<3+fade)return (cycle-3)/fade;
    if(cycle<6-fade)return 1;
    return (6-cycle)/fade;
  }
  function drawHollows(){for(let i=0;i<hollows.length;i++){const h=hollows[i];
    // Streetlight and its spawned shadows are drawn by drawStreetlightEffects
    // above the darkness overlay.
    if(h.variant==='streetlight'||h.variant==='prism')continue;
    if(h.variant==='ghost'){
      const x=h.x*TILE,y=h.y*TILE;
      ctx.save();
      // Ghosts can phase through walls, but only the portion inside floor
      // tiles remains visible. Clip the glow and body to nearby walkable tiles.
      const clipRadius=55;
      const minX=Math.max(0,Math.floor((x-clipRadius)/TILE));
      const maxX=Math.min(COLS-1,Math.floor((x+clipRadius)/TILE));
      const minY=Math.max(0,Math.floor((y-clipRadius)/TILE));
      const maxY=Math.min(ROWS-1,Math.floor((y+clipRadius)/TILE));
      ctx.beginPath();
      for(let ty=minY;ty<=maxY;ty++)for(let tx=minX;tx<=maxX;tx++){
        if(grid[ty]?.[tx]!==1)ctx.rect(tx*TILE,ty*TILE,TILE,TILE);
      }
      ctx.clip();
      ctx.translate(x,y);ctx.globalAlpha=.73;
      halo(0,0,50,'#d9ecff48');
      ctx.fillStyle='#d5dce5';ctx.beginPath();ctx.arc(0,-2,11,Math.PI,0);
      ctx.lineTo(11,12);ctx.quadraticCurveTo(5,7,0,12);
      ctx.quadraticCurveTo(-5,7,-11,12);ctx.closePath();ctx.fill();
      ctx.fillStyle='#465160';ctx.fillRect(-6,-3,3,4);ctx.fillRect(3,-3,3,4);
      ctx.restore();continue;
    }
    const alpha=invisibleHollowAlpha(h);
    if(alpha<=0)continue;
    let x=h.x*TILE,y=h.y*TILE,red=h.mode==='chase'&&!(h.stunned>0);
    const hunter=h.variant==='hunter',dasher=h.variant==='dasher',invisible=h.variant==='invisible';
    const glow=h.stunned>0?'#6dbeff3f':invisible?'#163c8b60':hunter?'#fa4c8c48':dasher?'#edaa3540':red?'#ff465b35':'#fa8f6a16';
    ctx.save();
    ctx.globalAlpha*=alpha;
    halo(x,y,hunter?70:dasher?52:red?62:38,glow);
    ctx.translate(x,y);
    ctx.fillStyle=h.stunned>0?'#79c2e7':invisible?'#173b88':hunter?'#ee5e9d':dasher?'#ffc064':red?'#ff5767':'#b87c83';
    ctx.beginPath();ctx.ellipse(0,1+Math.sin(h.wobble)*1.5,hunter?12:10,hunter?14:12,0,0,Math.PI*2);ctx.fill();
    ctx.fillStyle=invisible?'#0a1b47':hunter?'#602245':dasher?'#633b1b':'#4c202d';
    ctx.beginPath();ctx.arc(0,-2,7,0,Math.PI*2);ctx.fill();
    ctx.fillStyle=red||hunter||dasher?'#fff2dd':'#ffc4bd';ctx.fillRect(-5,-4,3,3);ctx.fillRect(3,-4,3,3);
    ctx.strokeStyle=invisible?'#3e66bc':hunter?'#ff8fc1':dasher?'#ffce70':red?'#f66f78':'#92535b';
    ctx.lineWidth=3;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(-8,6);ctx.lineTo(-12,11+Math.sin(h.wobble)*3);ctx.moveTo(8,6);ctx.lineTo(12,11-Math.sin(h.wobble)*3);ctx.stroke();
    if(red||hunter){ctx.strokeStyle=hunter?'#ff5caa':dasher?'#efad4c':'#ff546c';ctx.lineWidth=2;
      ctx.beginPath();ctx.arc(0,0,hunter?17:15,0,Math.PI*2);ctx.stroke();}
    ctx.restore();}}
  // Stable server slot colors: everyone sees the same player in the same color.
  // Mint, amber, blue, pink and gold are distinguishable on both stage themes.
  const PLAYER_COLORS=['#76f2d1','#ffb36e','#91b7ff','#f49edb','#f5d778'];
  const colorForPlayer=slot=>PLAYER_COLORS[Math.max(0,Math.min(4,(slot||1)-1))];
  // During a 30-second Ghost curse the survivor steadily fades away.
  // Keep a faint silhouette until the timer expires so teammates can find them.
  function ghostFadeOpacity(p){
    return p.ghostTrapped>0?Math.max(.08,Math.min(1,p.ghostTrapped/30)):1;
  }
  // Phase Echo uses a distinct luminous ghost sprite rather than a faded
  // survivor. Draw it after darkness so walls cannot visually hide the spirit.
  function drawPhaseEchoSprite(p){
    if(!p||p.hp<=0||!(p.phaseEchoTime>0)||p.bondedOn)return;
    const x=p.x*TILE,y=p.y*TILE+Math.sin(clock*8+(p.slot||1)) * 2.2;
    const pulse=.8+.2*Math.sin(clock*10);
    ctx.save();
    ctx.globalAlpha=.92;
    ctx.shadowColor='#78dfff';ctx.shadowBlur=19*pulse;
    halo(x,y,47,'#67cfff60');
    ctx.fillStyle='#b7f6ff';
    ctx.beginPath();
    ctx.moveTo(x-10,y+3);
    ctx.bezierCurveTo(x-13,y-8,x-10,y-16,x,y-17);
    ctx.bezierCurveTo(x+10,y-16,x+13,y-8,x+10,y+3);
    ctx.lineTo(x+10,y+12);
    ctx.quadraticCurveTo(x+5,y+7,x+2,y+14);
    ctx.quadraticCurveTo(x-2,y+9,x-5,y+14);
    ctx.quadraticCurveTo(x-9,y+8,x-10,y+12);
    ctx.closePath();ctx.fill();
    ctx.shadowBlur=0;
    ctx.fillStyle='#163f60';
    ctx.beginPath();ctx.ellipse(x-4,y-4,1.8,3,0,0,Math.PI*2);
    ctx.ellipse(x+4,y-4,1.8,3,0,0,Math.PI*2);ctx.fill();
    ctx.strokeStyle='#e3fcff';ctx.lineWidth=1.8;
    ctx.beginPath();ctx.arc(x,y,20+Math.sin(clock*7)*1.5,0,Math.PI*2);ctx.stroke();
    ctx.restore();
  }
  function drawPhaseEchoPlayers(){
    if(roomRole!=='spectator')drawPhaseEchoSprite(player);
    for(const teammate of remotePlayers)drawPhaseEchoSprite(teammate);
  }
  function drawPlayer(){
    if(roomRole==='spectator')return;
    if(player.hp<=0){
      drawSoul(player);
      return;
    }
    // Phase Echo is rendered separately above the maze's darkness layer.
    if(player.phaseEchoTime>0)return;
    if(player.bondedOn){
      ctx.save();ctx.strokeStyle='#a1f1be';ctx.lineWidth=2;
      ctx.beginPath();ctx.arc(player.x*TILE,player.y*TILE,17+Math.sin(clock*5)*2,0,Math.PI*2);ctx.stroke();
      ctx.restore();return;
    }
    for(const p of player.trail){ctx.fillStyle=`rgba(110,255,218,${p.life*.55})`;ctx.beginPath();ctx.arc(p.x*TILE,p.y*TILE,8,0,Math.PI*2);ctx.fill();}
    const x=player.x*TILE,y=player.y*TILE,flicker=!(player.ghostTrapped>0)&&player.invincible>0&&Math.sin(clock*31)>0;
    const color=colorForPlayer(roomPlayerId);
    if(flicker)return;
    ctx.save();
    ctx.globalAlpha=player.phaseEchoTime>0?.36:Math.min(player.invisibleTime>0?.28:1,ghostFadeOpacity(player));
    if(player.phaseEchoTime>0){ctx.strokeStyle='#9bd8ff';ctx.lineWidth=3;ctx.beginPath();ctx.arc(x,y,19+Math.sin(clock*9)*2,0,Math.PI*2);ctx.stroke();}
    if(player.phaseGuardTime>0){
      ctx.strokeStyle='#a1baff';ctx.lineWidth=2.5;
      ctx.beginPath();ctx.arc(x,y,18+Math.sin(clock*10)*1.5,0,Math.PI*2);ctx.stroke();
    }
    if(remotePlayers.some(p=>p.bondedOn===player.slot)){
      ctx.strokeStyle='#a2f4bd';ctx.lineWidth=2;
      ctx.beginPath();ctx.arc(x,y,19+Math.sin(clock*5)*2,0,Math.PI*2);ctx.stroke();
    }
    const streetExposure=Math.max(0,...Object.values(player.streetlightExposureByLamp||{}).map(value=>Math.min(2,Number(value)||0)));
    const streetGlow=streetExposure>0?streetExposure/2:0;
    // Keep the survivor's exposure glow steady; the old 10 Hz pulse caused visible flicker.
    const streetPulse=streetGlow>0?1:0;
    halo(x,y,70,color+'25');
    ctx.save();
    if(streetGlow>0){
      // The survivor itself brightens progressively; no warning ring or orbiting particles.
      ctx.shadowColor='#d9f3ff';
      ctx.shadowBlur=(4+streetGlow*16)*streetPulse;
    }
    ctx.fillStyle='#061d23';ctx.beginPath();ctx.ellipse(x,y+6,12,6,0,0,Math.PI*2);ctx.fill();
    ctx.fillStyle=color;ctx.beginPath();ctx.arc(x,y,10,0,Math.PI*2);ctx.fill();
    ctx.fillStyle='#0d3940';ctx.beginPath();ctx.arc(x,y-2,5,0,Math.PI*2);ctx.fill();
    if(streetGlow>0){
      ctx.shadowBlur=0;
      ctx.globalAlpha=.08+streetGlow*.34;
      ctx.fillStyle='#e8f8ff';ctx.beginPath();ctx.arc(x,y,9,0,Math.PI*2);ctx.fill();
      ctx.globalAlpha=.05+streetGlow*.22;
      ctx.fillStyle='#ffffff';ctx.beginPath();ctx.arc(x,y-2,4.5,0,Math.PI*2);ctx.fill();
      ctx.globalAlpha=1;
    }
    const fx=player.facing.x,fy=player.facing.y;ctx.strokeStyle='#e6fff7';ctx.lineWidth=2.7;ctx.beginPath();ctx.moveTo(x+fx*6,y+fy*6);ctx.lineTo(x+fx*14,y+fy*14);ctx.stroke();
    ctx.strokeStyle=color;ctx.lineWidth=player.dashTime>0?3:1.7;ctx.beginPath();ctx.arc(x,y,13,0,Math.PI*2);ctx.stroke();
    ctx.restore();
    ctx.restore();
  }
  function drawIllusions(){
    for(const illusion of illusions){
      const x=illusion.x*TILE,y=illusion.y*TILE;
      const color=colorForPlayer(illusion.ownerSlot);
      ctx.save();
      ctx.globalAlpha=Math.min(.54,.2+illusion.life*.065);
      halo(x,y,50,color+'50');
      ctx.setLineDash([3,4]);
      ctx.strokeStyle='#b9c7ff';ctx.lineWidth=2;
      ctx.beginPath();ctx.arc(x,y,14,0,Math.PI*2);ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle=color;
      ctx.beginPath();ctx.arc(x,y,10,0,Math.PI*2);ctx.fill();
      ctx.fillStyle='#122d45';
      ctx.beginPath();ctx.arc(x,y-2,5,0,Math.PI*2);ctx.fill();
      ctx.strokeStyle='#e7f5ff';ctx.lineWidth=2.5;
      ctx.beginPath();ctx.moveTo(x+illusion.direction.x*6,y+illusion.direction.y*6);
      ctx.lineTo(x+illusion.direction.x*14,y+illusion.direction.y*14);ctx.stroke();
      ctx.restore();
    }
  }
  function drawOtherPlayer(){
    for(let i=0;i<remotePlayers.length;i++){
      const teammate=remotePlayers[i];
      if(!teammate)continue;
      if(teammate.hp<=0){drawSoul(teammate);continue;}
      if(teammate.bondedOn||teammate.phaseEchoTime>0)continue;
      const x=teammate.x*TILE,y=teammate.y*TILE,color=colorForPlayer(teammate.slot);
      ctx.save();
      ctx.globalAlpha=teammate.phaseEchoTime>0?.36:Math.min(teammate.invisibleTime>0?.28:1,ghostFadeOpacity(teammate));
      if(teammate.phaseEchoTime>0){ctx.strokeStyle='#9bd8ff';ctx.lineWidth=3;ctx.beginPath();ctx.arc(x,y,18+Math.sin(clock*9)*2,0,Math.PI*2);ctx.stroke();}
      if(teammate.phaseGuardTime>0){
        ctx.strokeStyle='#a1baff';ctx.lineWidth=2.5;
        ctx.beginPath();ctx.arc(x,y,17+Math.sin(clock*10)*1.5,0,Math.PI*2);ctx.stroke();
      }
      if(remotePlayers.some(p=>p.bondedOn===teammate.slot)||player.bondedOn===teammate.slot){
        ctx.strokeStyle='#a2f4bd';ctx.lineWidth=2;
        ctx.beginPath();ctx.arc(x,y,19+Math.sin(clock*5)*2,0,Math.PI*2);ctx.stroke();
      }
      halo(x,y,30,color+'36');
      ctx.fillStyle=color;ctx.beginPath();ctx.arc(x,y,10,0,Math.PI*2);ctx.fill();
      ctx.restore();
    }
  }
  function drawNameplates(){
    // Unboxed names in the same stable color as their respective character.
    // No (YOU) suffix: the local player is already centered by the camera.
    if(roomRole==='none')return;
    for(const person of [...(roomRole==='spectator'?[]:[{...player,slot:roomPlayerId}]),...remotePlayers]){
      if(!person||!person.slot||person.bondedOn)continue;
      const identity=roomIdentity.get(person.slot);
      const name=(identity?.name||'Survivor '+person.slot).slice(0,20);
      const x=person.x*TILE,y=person.y*TILE-29;
      ctx.save();
      ctx.font='bold 11px monospace';
      ctx.textAlign='center';ctx.textBaseline='middle';
      ctx.shadowColor='rgba(0,8,13,.95)';
      ctx.shadowBlur=5;
      ctx.shadowOffsetY=1;
      ctx.fillStyle=colorForPlayer(person.slot);
      // Keep the name readable while the survivor sprite fades under Ghost Curse.
      ctx.globalAlpha=person.invisibleTime>0?.40:1;
      ctx.fillText(name,x,y);
      const curseRemaining=Math.max(0,Number(person.ghostTrapped)||0);
      if(curseRemaining>.05){
        // Ghost curse countdown: the violet arc drains anticlockwise over 30 seconds.
        const progress=Math.max(0,Math.min(1,curseRemaining/30));
        const ringY=person.y*TILE-20;
        // Keep the countdown visible independently of the survivor's fade.
        ctx.globalAlpha=person.invisibleTime>0?.82:1;
        ctx.lineWidth=2;
        ctx.lineCap='round';
        ctx.strokeStyle='rgba(8,20,31,.78)';
        ctx.beginPath();
        ctx.arc(x,ringY,4.2,0,Math.PI*2);
        ctx.stroke();
        ctx.strokeStyle='#c9a8ff';
        ctx.beginPath();
        ctx.arc(x,ringY,4.2,-Math.PI/2,-Math.PI/2+Math.PI*2*progress,false);
        ctx.stroke();
      }
      const slowRemaining=Math.max(0,Number(person.prismSlowTimer)||0);
      const slowStacks=Math.min(5,Number(person.prismSlowStacks)||0);
      if(slowRemaining>.05&&slowStacks>0){
        // Tiny four-point star twinkles flash in fixed positions; no plus signs or orbiting.
        const sparkFade=Math.min(1,slowRemaining/.45);
        ctx.save();
        [0,1,2].forEach(spark=>{
          // Three glowing stars slowly circle above the survivor, like a dizzy effect.
          const angle=clock*1.8+spark*(Math.PI*2/3);
          const sx=x+Math.cos(angle)*11;
          const sy=person.y*TILE-20+Math.sin(angle)*5;
          // Keep the glow gentle, with occasional brighter twinkles.
          const pulse=.5+.5*Math.sin(clock*2+spark*2.2);
          const flash=Math.pow(pulse,5);
          const length=2+flash*1.5;
          const width=.55+flash*.3;
          ctx.globalAlpha=(person.invisibleTime>0?.58:1)*sparkFade*(.28+.62*flash);
          ctx.fillStyle=spark===1?'#ffffff':'#8ffcff';
          ctx.shadowColor=spark===1?'#ffffff':'#72faff';
          ctx.shadowBlur=2+flash*5;
          ctx.beginPath();
          ctx.moveTo(sx,sy-length);
          ctx.quadraticCurveTo(sx+width*.35,sy-width*.35,sx+length*.72,sy);
          ctx.quadraticCurveTo(sx+width*.35,sy+width*.35,sx,sy+length);
          ctx.quadraticCurveTo(sx-width*.35,sy+width*.35,sx-length*.72,sy);
          ctx.quadraticCurveTo(sx-width*.35,sy-width*.35,sx,sy-length);
          ctx.closePath();
          ctx.fill();
          ctx.shadowBlur=0;
        });
        ctx.restore();
        // Circular countdown ring: the bright arc drains clockwise as the
        // five-second Prism slow debuff approaches expiration.
        const progress=Math.max(0,Math.min(1,slowRemaining/1));
        // Offset the Prism ring slightly when the Ghost curse ring is present.
        const ringY=person.y*TILE-(curseRemaining>.05?29:20);
        ctx.globalAlpha=person.invisibleTime>0?.72:1;
undefined
        ctx.lineWidth=1.8;
        ctx.lineCap='round';
        ctx.strokeStyle='rgba(8,20,31,.72)';
        ctx.beginPath();
        ctx.arc(x,ringY,3,0,Math.PI*2);
        ctx.stroke();
        ctx.strokeStyle='#bceaff';
        ctx.beginPath();
        ctx.arc(x,ringY,3,-Math.PI/2,-Math.PI/2+Math.PI*2*progress);
        ctx.stroke();
      }
      ctx.restore();
    }
  }
  function drawChatBubbles(){
    if(roomRole==='none'||!player)return;
    const now=performance.now();
    for(const [slot,bubble] of chatBubbles){
      if(now>=bubble.until){chatBubbles.delete(slot);continue;}
      const character=slot===roomPlayerId?player:remotePlayers.find(p=>p.slot===slot);
      if(!character||character.hp<=0)continue;
      const x=character.x*TILE,y=character.y*TILE-51;
      const fade=Math.min(1,(bubble.until-now)/450);
      ctx.save();
      ctx.globalAlpha=fade;
      ctx.font='10px system-ui, sans-serif';
      ctx.textAlign='center';ctx.textBaseline='middle';
      const padding=9,boxH=23;
      const boxW=Math.min(196,Math.max(43,ctx.measureText(bubble.text).width+padding*2));
      const left=x-boxW/2,top=y-boxH/2,r=7;
      // One continuous outline with an integrated V-shaped speech tail.
      // Crucially, no bottom border crosses behind the tail.
      ctx.fillStyle='#061d26';
      ctx.strokeStyle=colorForPlayer(slot);
      ctx.lineWidth=1.3;
      ctx.beginPath();
      ctx.moveTo(left+r,top);ctx.lineTo(left+boxW-r,top);
      ctx.quadraticCurveTo(left+boxW,top,left+boxW,top+r);
      ctx.lineTo(left+boxW,top+boxH-r);
      ctx.quadraticCurveTo(left+boxW,top+boxH,left+boxW-r,top+boxH);
      ctx.lineTo(x+6,top+boxH);
      ctx.lineTo(x,top+boxH+7);
      ctx.lineTo(x-6,top+boxH);
      ctx.lineTo(left+r,top+boxH);
      ctx.quadraticCurveTo(left,top+boxH,left,top+boxH-r);
      ctx.lineTo(left,top+r);ctx.quadraticCurveTo(left,top,left+r,top);
      ctx.closePath();ctx.fill();ctx.stroke();
      ctx.fillStyle='#e9fff6';ctx.fillText(bubble.text,x,y,boxW-padding*2);
      ctx.restore();
    }
  }
  function drawDarkness(){
    const c=darkCtx;
    c.clearRect(0,0,W,H);
    // Stage 1 keeps its original three-tier curve; Stages 2 and 3
    // progress darkness evenly across their retained floor counts.
    const cfg=CONFIGS[levelIndex]||CONFIGS[0];
    const floorWithinStage=(cfg.sourceFloor||1)-1;
    const darkness=cfg.stage===4
      ?[.63,.76,.90][cfg.stageFloor-1]
      :cfg.stage===2
        ?[.63,.72,.81,.90][cfg.stageFloor-1]
        :cfg.stage===3
          ?[.63,.70,.77,.84,.90][cfg.stageFloor-1]
          :floorWithinStage<3?.63:floorWithinStage<6?.76:.90;
    c.fillStyle=`rgba(0,8,13,${darkness})`;c.fillRect(0,0,W,H);
    c.globalCompositeOperation='destination-out';
    const lights=[
      ...[player,...remotePlayers].filter(Boolean).map(p=>({
        x:p.x*TILE,y:p.y*TILE,r:p.hp>0?(p===player?(cfg.stage===4?102.5:205):155):72,
        alpha:p.hp>0?(p===player?(cfg.stage===4?.5:1):.90):.58
      })),
      ...cores.filter(c=>!c.collected).map(c=>({x:c.x*TILE,y:c.y*TILE,r:72,alpha:.42})),
      {x:relay.x*TILE,y:relay.y*TILE,r:58,alpha:.30},
      {x:exit.x*TILE,y:exit.y*TILE,r:52,alpha:.30},
      ...(technician?[{x:technician.x*TILE,y:technician.y*TILE,r:68,alpha:.42}]:[]),
      ...decoys.map(d=>({x:d.x*TILE,y:d.y*TILE,r:145,alpha:.70})),
    ];
    for(const l of lights){
      // The darkness buffer uses screen pixels. Convert world positions and
      // light radii into that space before cutting visibility holes.
      const lx=(l.x-camera.x)*CAMERA_ZOOM;
      const ly=(l.y-camera.y)*CAMERA_ZOOM;
      const radius=l.r*CAMERA_ZOOM;
      const g=c.createRadialGradient(lx,ly,0,lx,ly,radius);
      g.addColorStop(0,`rgba(0,0,0,${l.alpha})`);
      g.addColorStop(.35,`rgba(0,0,0,${l.alpha*.85})`);
      g.addColorStop(1,'rgba(0,0,0,0)');
      c.fillStyle=g;
      c.fillRect(lx-radius,ly-radius,radius*2,radius*2);
    }
    c.globalCompositeOperation='source-over';
    // Copy the complete screen-sized darkness buffer into the visible world
    // viewport. Use the 9-argument form: the first rectangle is the source
    // canvas (screen pixels), the second is the destination (world space).
    // Passing camera.x/y as source coordinates incorrectly cropped the light
    // buffer and could hide the Streetlight Monster's reveal area.
    ctx.drawImage(darknessCanvas,0,0,W,H,
      camera.x,camera.y,W/CAMERA_ZOOM,H/CAMERA_ZOOM);
  }
  function streetlightVisibilityPolygon(originX,originY,radius){
    const points=[];
    const rays=36,step=.32;
    for(let i=0;i<rays;i++){
      const angle=i*Math.PI*2/rays,dx=Math.cos(angle),dy=Math.sin(angle);
      let distance=0;
      while(distance<radius){
        const next=Math.min(radius,distance+step);
        const x=originX+dx*next,y=originY+dy*next;
        if(!floorAt(Math.floor(x),Math.floor(y)))break;
        distance=next;
      }
      points.push({x:(originX+dx*distance)*TILE,y:(originY+dy*distance)*TILE});
    }
    return points;
  }
  function drawStreetlightPool(originX,originY,radius,brightness){
    const points=streetlightVisibilityPolygon(originX,originY,radius);
    if(points.length<3)return;
    const x=originX*TILE,y=originY*TILE,r=radius*TILE;
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(points[0].x,points[0].y);
    for(let i=1;i<points.length;i++)ctx.lineTo(points[i].x,points[i].y);
    ctx.closePath();
    ctx.clip();
    const glow=ctx.createRadialGradient(x,y,0,x,y,r);
    glow.addColorStop(0,`rgba(250,253,255,${.90*brightness})`);
    glow.addColorStop(.18,`rgba(244,250,255,${.68*brightness})`);
    glow.addColorStop(.42,`rgba(232,244,252,${.44*brightness})`);
    glow.addColorStop(.68,`rgba(218,235,248,${.22*brightness})`);
    glow.addColorStop(.88,`rgba(205,226,244,${.07*brightness})`);
    glow.addColorStop(1,'rgba(195,220,242,0)');
    ctx.fillStyle=glow;
    ctx.fillRect(x-r,y-r,r*2,r*2);
    ctx.restore();
  }
  function drawPrismEnemy(){
    // Ethereal Watcher-like presence: a small living light with soft, irregular
    // watchers trailing from it. No shell, rings, or hard graphic outlines.
    hollows.filter(h=>h.variant==='prism').forEach((prism,index)=>{
      const x=prism.x*TILE,y=prism.y*TILE;
      const seed=prism.prismWobble||index;
      const phase=clock*1.35+seed;
      const pulse=.5+.5*Math.sin(clock*2.1+seed);
      const flash=prism.prismBurstRemaining>0?1:Math.max(0,Math.min(1,(prism.prismFlashTimer||0)/.48));
      const glowFlash=flash*.5;
      const drift=Math.sin(clock*1.7+seed)*1.2;

      ctx.save();
      ctx.translate(x+drift,y+Math.sin(phase)*1.5);

      // Faint atmospheric presence, kept close to the entity.
      const haze=ctx.createRadialGradient(0,0,0,0,0,13);
      haze.addColorStop(0,`rgba(111,220,246,${.008+glowFlash*.10})`);
      haze.addColorStop(.5,`rgba(86,194,230,${.003+glowFlash*.035})`);
      haze.addColorStop(1,'rgba(86,194,230,0)');
      ctx.fillStyle=haze;
      ctx.beginPath();ctx.arc(0,0,13,0,Math.PI*2);ctx.fill();

      // A few soft, drifting sparks break up the silhouette.
      for(let mote=0;mote<4;mote++){
        const a=phase*(.72+mote*.035)+mote*2.1;
        const distance=7+(mote%2)*4+Math.sin(clock*2+mote+seed)*1.2;
        const mx=Math.cos(a)*distance;
        const my=Math.sin(a)*distance*.68;
        const spark=ctx.createRadialGradient(mx,my,0,mx,my,2.1);
        spark.addColorStop(0,`rgba(224,250,255,${.10+glowFlash*.60})`);
        spark.addColorStop(1,'rgba(113,218,244,0)');
        ctx.fillStyle=spark;
        ctx.beginPath();ctx.arc(mx,my,2.1,0,Math.PI*2);ctx.fill();
      }

      // Radial core glow: strongest at the centre, fading smoothly to transparency.
      const coreHalo=ctx.createRadialGradient(0,0,0,0,0,16);
      coreHalo.addColorStop(0,`rgba(190,245,255,${glowFlash*.42})`);
      coreHalo.addColorStop(.22,`rgba(145,231,250,${glowFlash*.30})`);
      coreHalo.addColorStop(.55,`rgba(105,213,240,${glowFlash*.11})`);
      coreHalo.addColorStop(1,'rgba(105,213,240,0)');
      ctx.fillStyle=coreHalo;
      ctx.beginPath();ctx.arc(0,0,16,0,Math.PI*2);ctx.fill();

      // Small white-blue heart of light; no opaque body around it.
      const coreRadius=6.8+pulse*.7+flash*2.4;
      const core=ctx.createRadialGradient(-.35,-.45,.1,0,0,coreRadius);
      core.addColorStop(0,`rgba(255,255,255,${.10+glowFlash*.90})`);
      core.addColorStop(.35,`rgba(213,250,255,${.08+glowFlash*.92})`);
      core.addColorStop(.72,`rgba(126,225,246,${.04+glowFlash*.62})`);
      core.addColorStop(1,'rgba(126,225,246,0)');
      ctx.fillStyle=core;
      ctx.beginPath();ctx.arc(0,0,coreRadius,0,Math.PI*2);ctx.fill();
      if(flash>.15){
        ctx.fillStyle=`rgba(255,255,255,${glowFlash*.95})`;
        ctx.beginPath();ctx.arc(0,0,3.3+flash*1.1,0,Math.PI*2);ctx.fill();
      }

      ctx.restore();
    });
  }
  function drawPrismEffects(){
    for(const field of prismFields){
      const x=field.x*TILE,y=field.y*TILE;
      const age=field.age||0;
      const maxRadius=2.5*TILE;
      const progress=Math.min(1,age/.9);
      const eased=1-Math.pow(1-progress,2);
      const front=maxRadius*eased;
      const fade=Math.min(1,field.life/.8);

      ctx.save();
      ctx.translate(x,y);

      // Light blooms from the impact point and travels outward as one continuous
      // radial front. The wake is soft and translucent; there are no drawn rings,
      // outlines, spokes, or geometric surface markings.
      if(front>1){
        const glow=ctx.createRadialGradient(0,0,0,0,0,Math.max(1,front));
        const frontStart=Math.max(0,(front-14)/front);
        const frontPeak=Math.max(frontStart,(front-5)/front);
        const frontEnd=Math.min(1,(front+10)/front);
        glow.addColorStop(0,'rgba(229,249,255,.025)');
        glow.addColorStop(Math.max(0,frontStart-.12),'rgba(220,246,255,.045)');
        glow.addColorStop(frontStart,'rgba(220,249,255,.10)');
        glow.addColorStop(frontPeak,'rgba(245,253,255,.42)');
        glow.addColorStop(frontEnd,'rgba(204,241,255,.12)');
        glow.addColorStop(1,'rgba(190,232,255,0)');
        ctx.globalAlpha=fade;
        ctx.fillStyle=glow;
        ctx.beginPath();
        ctx.arc(0,0,front,0,Math.PI*2);
        ctx.fill();
      }

      // A small, bright origin flare softens as the wave moves away.
      const centreRadius=Math.max(2,10*(1-progress));
      const centre=ctx.createRadialGradient(0,0,0,0,0,centreRadius);
      centre.addColorStop(0,`rgba(255,255,255,${.7*(1-progress*.65)})`);
      centre.addColorStop(1,'rgba(218,247,255,0)');
      ctx.globalAlpha=fade;
      ctx.fillStyle=centre;
      ctx.beginPath();
      ctx.arc(0,0,centreRadius,0,Math.PI*2);
      ctx.fill();
      ctx.restore();
    }
    for(const shot of prismShots){
      const x=shot.x*TILE,y=shot.y*TILE;
      ctx.save();ctx.translate(x,y);
      ctx.rotate(shot.angle||0);
      // A broader trail, now twice the previous 60px length.
      const trail=ctx.createLinearGradient(-119,0,1,0);
      trail.addColorStop(0,'rgba(72,205,255,0)');
      trail.addColorStop(.5,'rgba(91,220,255,.06)');
      trail.addColorStop(.82,'rgba(176,246,255,.18)');
      trail.addColorStop(1,'rgba(220,250,255,.32)');
      ctx.shadowBlur=0;
      ctx.fillStyle=trail;
      ctx.beginPath();
      ctx.moveTo(-120,-1.8);
      ctx.quadraticCurveTo(-60,-1.3,-2,-2.1);
      ctx.quadraticCurveTo(0,0,-2,2.1);
      ctx.quadraticCurveTo(-60,1.3,-120,1.8);
      ctx.closePath();ctx.fill();
      // Render the projectile as a shaded sphere, with an upper-left
      // highlight and a cooler, darker lower-right edge to give it depth.
      ctx.shadowColor='#dffcff';ctx.shadowBlur=13;
      const orb=ctx.createRadialGradient(-1.275,-1.35,.18,.375,.45,3.375);
      orb.addColorStop(0,'#ffffff');
      orb.addColorStop(.22,'#f5ffff');
      orb.addColorStop(.5,'#bcefff');
      orb.addColorStop(.78,'#579fca');
      orb.addColorStop(.94,'#245875');
      orb.addColorStop(1,'rgba(36,88,117,.18)');
      ctx.fillStyle=orb;
      ctx.beginPath();ctx.arc(0,0,3.15,0,Math.PI*2);ctx.fill();
      // Small specular glint scales with the sphere to preserve its rounded-glass look.
      ctx.shadowBlur=0;
      ctx.fillStyle='rgba(255,255,255,.88)';
      ctx.beginPath();ctx.ellipse(-1.08,-1.17,.72,.45,-.55,0,Math.PI*2);ctx.fill();
      ctx.restore();
    }
  }
  // The walkable-floor layout is static for a floor. Reuse its clipping
  // geometry instead of rebuilding thousands of tile rectangles every frame.
  const streetlightFloorClipCache=new WeakMap();
  function getStreetlightFloorClipPath(){
    let path=streetlightFloorClipCache.get(grid);
    if(path)return path;
    path=new Path2D();
    for(let gy=0;gy<ROWS;gy++)for(let gx=0;gx<COLS;gx++){
      if(grid[gy][gx]===0)path.rect(gx*TILE,gy*TILE,TILE,TILE);
    }
    streetlightFloorClipCache.set(grid,path);
    return path;
  }
  function drawStreetlightEffects(){
    const activeStreetlights=hollows.filter(h=>h.variant==='streetlight');
    // Build the static floor clip only once per generated floor.
    const needsFloorClip=activeStreetlights.some(monster=>
      monster.streetlightLightOn===true&&monster.streetPhase!=='warning');
    const floorClipPath=needsFloorClip?getStreetlightFloorClipPath():null;
    activeStreetlights.forEach((monster,index)=>{
        const x=monster.x*TILE,y=monster.y*TILE;
        const phase=clock*3.2+index*.81;
        const jellyfishLit=monster.streetlightLightOn===true;
        const pulse=.5+.5*Math.sin(phase);
        const bob=Math.sin(clock*2.4+index*.73)*2;
        const drift=Math.sin(clock*1.35+index*1.9)*1.2;
        const bellWidth=12.5+pulse*1.1;
        const bellHeight=10.5+pulse*.9;
        const sway=Math.sin(clock*2.7+index)*2.4;
        ctx.save();
        ctx.translate(x+drift,y+bob);
        // Keep a faint bioluminescent outline while idle; bloom strongly only when the lamp is on.
        if(jellyfishLit)halo(0,-2,43,'rgba(104,245,255,.48)');
        if(jellyfishLit)halo(0,-5,24,'rgba(178,255,255,.32)');
        // Delicate tentacles trail below the bell and sway independently.
        ctx.lineCap='round';
        for(let t=0;t<7;t++){
          const side=(t-3)/3;
          const length=18+(t%3)*4;
          const wave=Math.sin(clock*3.1+t*1.17+index)*3.2;
          ctx.beginPath();
          ctx.moveTo(side*5,5);
          ctx.bezierCurveTo(side*8+wave,12,side*5-wave,length*.72,side*8+sway+wave,length);
          ctx.strokeStyle=jellyfishLit?(t%2===0?'rgba(137,230,237,.76)':'rgba(194,244,246,.58)'):(t%2===0?'rgba(104,145,151,.12)':'rgba(124,157,161,.10)');
          ctx.lineWidth=t===3?1.65:1.05;
          ctx.stroke();
        }
        // Four short oral arms beneath the bell.
        for(let arm=0;arm<4;arm++){
          const side=arm-1.5;
          ctx.beginPath();
          ctx.moveTo(side*2.2,4);
          ctx.quadraticCurveTo(side*3.5+Math.sin(phase+arm)*2,11,side*2.8+Math.sin(phase*.8+arm)*2,16);
          ctx.strokeStyle=jellyfishLit?'rgba(207,250,249,.8)':'rgba(112,147,151,.12)';
          ctx.lineWidth=1.45;
          ctx.stroke();
        }
        // Glass-like bell dome with a softly glowing rim.
        ctx.beginPath();
        ctx.moveTo(-bellWidth,1);
        ctx.bezierCurveTo(-bellWidth-1,-8,-bellWidth*.55,-bellHeight-5,0,-bellHeight-5);
        ctx.bezierCurveTo(bellWidth*.55,-bellHeight-5,bellWidth+1,-8,bellWidth,1);
        ctx.quadraticCurveTo(0,5,-bellWidth,1);
        ctx.closePath();
        const bell=ctx.createLinearGradient(0,-bellHeight-5,0,5);
        bell.addColorStop(0,jellyfishLit?'rgba(211,255,255,.82)':'rgba(145,170,173,.22)');
        bell.addColorStop(.42,jellyfishLit?'rgba(89,190,207,.48)':'rgba(78,111,117,.16)');
        bell.addColorStop(1,jellyfishLit?'rgba(42,116,144,.34)':'rgba(42,68,77,.12)');
        ctx.fillStyle=bell;
        ctx.shadowColor='#70faff';ctx.shadowBlur=jellyfishLit?22+12*pulse:0;
        ctx.fill();
        ctx.shadowBlur=0;
        ctx.strokeStyle=jellyfishLit?'rgba(232,255,255,1)':'rgba(112,143,148,.2)';ctx.lineWidth=1.15;ctx.stroke();
        // Radial canals and a warm central organ give the bell a living,
        // recognisably jellyfish-like structure rather than a generic watcher.
        ctx.strokeStyle=jellyfishLit?'rgba(218,255,255,.62)':'rgba(103,132,137,.12)';ctx.lineWidth=.8;
        for(let ray=-2;ray<=2;ray++){
          ctx.beginPath();
          ctx.moveTo(0,-bellHeight+1);
          ctx.quadraticCurveTo(ray*4,-5,ray*7,1);
          ctx.stroke();
        }
        // The central light blooms bright teal and fades into a soft, weak white.
        const coreGlow=ctx.createRadialGradient(0,-4,0,0,-4,15);
        coreGlow.addColorStop(0,jellyfishLit?'rgba(34,255,224,.95)':'rgba(34,125,120,.12)');
        coreGlow.addColorStop(.28,jellyfishLit?'rgba(74,244,226,.55)':'rgba(115,155,153,.07)');
        coreGlow.addColorStop(1,'rgba(245,255,255,0)');
        ctx.fillStyle=coreGlow;
        ctx.beginPath();ctx.arc(0,-4,15,0,Math.PI*2);ctx.fill();
        ctx.shadowColor='#28ffe0';ctx.shadowBlur=jellyfishLit?14:0;
        ctx.fillStyle=jellyfishLit?'rgba(34,255,224,.95)':'rgba(125,185,180,.14)';
        ctx.beginPath();ctx.ellipse(0,-4,2.2,3.1,0,0,Math.PI*2);ctx.fill();
        ctx.shadowBlur=0;
        // Small bioluminescent point beneath the bell.
        ctx.fillStyle='rgba(225,255,255,'+(jellyfishLit?(.55+.35*pulse):.025)+')';
        ctx.beginPath();ctx.arc(0,2,1.35,0,Math.PI*2);ctx.fill();
        ctx.restore();
  
      if(monster.streetlightLightOn!==true)return;
      ctx.save();
      // Reset canvas state: the pools are drawn above the darkness overlay.
      ctx.globalAlpha=1;
      ctx.globalCompositeOperation='source-over';
      ctx.filter='none';
      if(monster.streetPhase==='warning'){
        // Two tiny lamp-indicator flashes, not a room-wide illumination.
        const x=monster.x*TILE,y=monster.y*TILE;
        const glow=ctx.createRadialGradient(x,y,0,x,y,8);
        glow.addColorStop(0,'rgba(255,255,255,.98)');
        glow.addColorStop(.28,'rgba(235,246,255,.72)');
        glow.addColorStop(1,'rgba(220,238,255,0)');
        ctx.fillStyle=glow;
        ctx.beginPath();ctx.arc(x,y,8,0,Math.PI*2);ctx.fill();
        ctx.fillStyle='rgba(255,255,255,.98)';
        ctx.beginPath();ctx.arc(x,y,2,0,Math.PI*2);ctx.fill();
      }else{
        // The sustained lamp pool is clipped against walls.
        drawStreetlightPool(monster.x,monster.y,monster.lightRadius||7,1);
      }
      // Reflected beams must remain entirely inside walkable floor.
      // Clip the full beam width (including its glow and square caps) to the
      // floor-tile union so no light can spill through or beyond a wall.
      ctx.save();
      if(floorClipPath)ctx.clip(floorClipPath);
      // Activated mirrors emit beams only during the sustained shine.
      for(const segment of (monster.streetPhase==='shine'?(monster.lightSegments||[]):[])){
        const ax=segment.a.x*TILE,ay=segment.a.y*TILE;
        const bx=segment.b.x*TILE,by=segment.b.y*TILE;
        const beamWidth=TILE*(segment.halfWidth??1.15)*2;
        const glow=ctx.createLinearGradient(ax,ay,bx,by);
        glow.addColorStop(0,'rgba(241,249,255,.04)');
        glow.addColorStop(.18,'rgba(241,249,255,.18)');
        glow.addColorStop(.82,'rgba(241,249,255,.18)');
        glow.addColorStop(1,'rgba(241,249,255,.04)');
        // Square caps still join cleanly at mirror centres; wall clipping
        // trims their full width exactly at the walkable-floor boundary.
        ctx.strokeStyle=glow;
        ctx.lineWidth=beamWidth;
        ctx.lineCap='square';
        ctx.lineJoin='miter';
        ctx.beginPath();
        ctx.moveTo(ax,ay);
        ctx.lineTo(bx,by);
        ctx.stroke();
      }
      ctx.restore();
      ctx.restore();
    });
    for(const streetlightShadow of streetlightShadows){
      const x=streetlightShadow.x*TILE,y=streetlightShadow.y*TILE;
      const facing=streetlightShadow.facing||{x:0,y:-1};
      ctx.save();
      ctx.translate(x,y);
      const materialize=Math.max(0,Math.min(1,(streetlightShadow.spawnAge||0)/2));
      const appearEase=materialize*materialize*(3-2*materialize);
      const fadeOut=Math.max(0,Math.min(1,streetlightShadow.life/2));
      const dissolveProgress=streetlightShadow.dissolving
        ?Math.max(0,Math.min(1,(streetlightShadow.dissolveRemaining||0)/1.5)):1;
      const dissolveEase=dissolveProgress*dissolveProgress*(3-2*dissolveProgress);
      const dissolveOpacity=dissolveProgress;
      ctx.scale(.18+.82*appearEase,.18+.82*appearEase);
      // Hollow-born shadows use a visible mid-grey silhouette rather than
      // near-black, while remaining distinct from the softer player shadows.
      ctx.globalAlpha=(streetlightShadow.source==='hollow' ? .82 : .52)*appearEase*fadeOut*dissolveOpacity;
      ctx.globalCompositeOperation='source-over';
      ctx.filter='none';
      if(streetlightShadow.source==='hollow'){
        // Use the same charcoal-grey palette as player-generated shadows.
        drawStreetlightShadowGlow();
        ctx.fillStyle='#11151b';
        ctx.beginPath();ctx.ellipse(0,1+Math.sin(streetlightShadow.wobble||0)*1.5,10,12,0,0,Math.PI*2);ctx.fill();
        ctx.beginPath();ctx.arc(0,-2,7,0,Math.PI*2);ctx.fill();
        ctx.strokeStyle='#555d67';ctx.lineWidth=3;ctx.lineCap='round';
        ctx.beginPath();
        ctx.moveTo(-8,6);ctx.lineTo(-12,11+Math.sin(streetlightShadow.wobble||0)*3);
        ctx.moveTo(8,6);ctx.lineTo(12,11-Math.sin(streetlightShadow.wobble||0)*3);
        ctx.stroke();
        ctx.fillStyle='#737b85';ctx.fillRect(-5,-4,3,2);ctx.fillRect(3,-4,3,2);
        if(streetlightShadow.mode==='chase'&&!(streetlightShadow.stunned>0)){
          ctx.strokeStyle='#555d67';ctx.lineWidth=1.8;
          ctx.beginPath();ctx.arc(0,0,15,0,Math.PI*2);ctx.stroke();
        }
      }else{
        drawStreetlightShadowGlow();
        ctx.fillStyle='#11151b';
        ctx.beginPath();ctx.ellipse(0,6,12,6,0,0,Math.PI*2);ctx.fill();
        ctx.fillStyle='#252a31';
        ctx.beginPath();ctx.arc(0,0,10,0,Math.PI*2);ctx.fill();
        ctx.fillStyle='#737b85';
        ctx.beginPath();ctx.arc(0,-2,5,0,Math.PI*2);ctx.fill();
        ctx.strokeStyle='#aeb5bf';ctx.lineWidth=2.7;
        ctx.beginPath();ctx.moveTo(facing.x*6,facing.y*6);ctx.lineTo(facing.x*14,facing.y*14);ctx.stroke();
        ctx.strokeStyle='#555d67';ctx.lineWidth=1.7;
        ctx.beginPath();ctx.arc(0,0,13,0,Math.PI*2);ctx.stroke();
      }
      ctx.restore();
    }
  }
  function drawMarker(x,y,clr,label){const a=clock*2;ctx.save();ctx.translate(x,y);ctx.strokeStyle=clr;ctx.lineWidth=2;ctx.beginPath();ctx.arc(0,0,12+Math.sin(a)*2,0,Math.PI*2);ctx.stroke();ctx.fillStyle=clr;ctx.font='bold 10px monospace';ctx.textAlign='center';ctx.fillText(label,0,-19);ctx.restore();}
  function objectiveDirection(){const candidates=[...cores.filter(c=>!c.collected),...(!survivor.rescued?[survivor]:[]),...(technician&&!technician.rescued?[technician]:[]),...(echoAlly&&!echoAlly.rescued?[echoAlly]:[]),...(sentinelAlly&&!sentinelAlly.rescued?[sentinelAlly]:[]),...(!relay.active?[relay]:[])];return candidates.length?candidates.reduce((nearest,target)=>!nearest||dist(player,target)<dist(player,nearest)?target:nearest, null):exit;}
  function directionLabel(){
    const target=objectiveDirection();
    if(cores.includes(target))return 'FIND THE CORES';
    if(target===survivor)return 'RESCUE THE ALLY';
    if(target===technician)return 'FIND TECHNICIAN';
    if(target===echoAlly)return 'RESCUE ECHO';
    if(target===sentinelAlly)return 'RESCUE SENTINEL';
    return target===relay?'ACTIVATE RELAY':'REACH THE EXIT';
  }
  function drawDirectionalHUD(){
    if(!player)return;
    const target=objectiveDirection(),angle=Math.atan2(target.y-player.y,target.x-player.x),x=W-52,y=53;
    if(typeof window!=='undefined'&&typeof window.matchMedia==='function'&&
      (window.matchMedia('(min-width:981px) and (pointer:fine)').matches||
       window.matchMedia('(orientation:landscape) and (pointer:coarse)').matches)){
      // In desktop and mobile landscape, the compass sits beneath Objectives.
      const task=$('#sideDirectionTask'),distance=$('#sideDirectionDistance'),arrow=$('#sideDirectionArrow');
      if(task&&distance&&arrow){
        const next=directionLabel(),meters=Math.round(dist(player,target))+'m away';
        if(task.textContent!==next)task.textContent=next;
        if(distance.textContent!==meters)distance.textContent=meters;
        arrow.style.transform='rotate('+angle+'rad)';
      }
      return;
    }
    roundedRect(W-168,12,156,73,11,'#07191fd9');ctx.strokeStyle='#2e5f61';ctx.lineWidth=1;ctx.strokeRect(W-168+.5,12.5,155,72);
    ctx.fillStyle='#81deca';ctx.font='bold 10px monospace';ctx.textAlign='left';ctx.fillText(directionLabel(),W-158,33);
    ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.fillStyle='#a5ffe3';ctx.beginPath();ctx.moveTo(19,0);ctx.lineTo(-7,-8);ctx.lineTo(-2,0);ctx.lineTo(-7,8);ctx.closePath();ctx.fill();ctx.restore();
    ctx.fillStyle='#7aadb0';ctx.font='10px monospace';ctx.textAlign='left';ctx.fillText(`${Math.round(dist(player,target))}m away`,W-158,60);
  }
  // World-to-screen teammate tracking. The server already broadcasts all
  // player positions and souls, so these markers need no additional packets.
  function getTeammateIndicators(teammates=remotePlayers){
    if(roomRole==='none'||!teammates.length||!grid)return [];
    // Keep markers just inside the four game-window borders (the arrow tip
    // extends up to 14 px, so 18 px prevents clipping).
    const view={left:18,top:18,right:W-18,bottom:H-18};
    const center={x:W/2,y:H/2};
    const markers=[];
    for(const teammate of teammates){
      if(!teammate||!Number.isFinite(teammate.x)||!Number.isFinite(teammate.y))continue;
      const screenX=(teammate.x*TILE-camera.x)*CAMERA_ZOOM;
      const screenY=(teammate.y*TILE-camera.y)*CAMERA_ZOOM;
      // Only mark teammates who are genuinely outside the game viewport,
      // not those merely hidden by darkness or close to the HUD edge.
      if(screenX>=0&&screenX<=W&&screenY>=0&&screenY<=H)continue;
      const dx=screenX-center.x,dy=screenY-center.y;
      if(!dx&&!dy)continue;
      const factor=Math.min(
        dx>0?(view.right-center.x)/dx:dx<0?(view.left-center.x)/dx:Infinity,
        dy>0?(view.bottom-center.y)/dy:dy<0?(view.top-center.y)/dy:Infinity
      );
      markers.push({
        slot:teammate.slot,dead:teammate.hp<=0,
        name:(roomIdentity.get(teammate.slot)?.name||'Survivor '+teammate.slot).slice(0,12),
        color:colorForPlayer(teammate.slot),
        x:center.x+dx*factor,y:center.y+dy*factor,
        angle:Math.atan2(dy,dx),
        edge:Math.abs(center.x+dx*factor-view.left)<1?'left':
          Math.abs(center.x+dx*factor-view.right)<1?'right':
          dy<0?'top':'bottom'
      });
    }
    // Spread nearby arrows on the same edge so up to four remain distinct.
    for(const edge of ['left','right','top','bottom']){
      const group=markers.filter(m=>m.edge===edge)
        .sort((a,b)=>edge==='left'||edge==='right'?a.y-b.y:a.x-b.x);
      const vertical=edge==='left'||edge==='right';
      const axis=vertical?'y':'x';
      const min=vertical?view.top:view.left,max=vertical?view.bottom:view.right;
      const spacing=42;
      for(let i=0;i<group.length;i++){
        const desired=group[i][axis];
        group[i][axis]=Math.max(min+i*spacing,Math.min(max-(group.length-1-i)*spacing,desired));
        if(i&&group[i][axis]<group[i-1][axis]+spacing)
          group[i][axis]=group[i-1][axis]+spacing;
      }
      if(group.length&&group[group.length-1][axis]>max){
        const shift=group[group.length-1][axis]-max;
        for(const m of group)m[axis]-=shift;
      }
    }
    return markers;
  }

  function drawTeammateIndicators(){
    for(const m of getTeammateIndicators()){
      ctx.save();
      ctx.translate(m.x,m.y);
      ctx.rotate(m.angle);
  
      ctx.fillStyle = m.color;
      ctx.beginPath();
      ctx.moveTo(14,0);
      ctx.lineTo(-8,-7);
      ctx.lineTo(-2,0);
      ctx.lineTo(-8,7);
      ctx.closePath();
      ctx.fill();
  
      // optional small soul dot if teammate is dead
      if(m.dead){
        ctx.fillStyle = '#e8fdff';
        ctx.beginPath();
        ctx.arc(-12,0,3.5,0,Math.PI*2);
        ctx.fill();
      }
  
      ctx.restore();
    }
  }
  
  function drawInteractPrompts(){ctx.font='bold 11px monospace';ctx.textAlign='center';
    let message='';
    const fallen=remotePlayers.find(p=>p.hp<=0&&dist(player,p)<=REVIVE_RADIUS&&clearLine(player,p));
    const frozen=remotePlayers.find(p=>p.ghostTrapped>0&&p.hp>0&&dist(player,p)<=1.5);
    if(player.hp>0&&frozen)message='[ E ] RESCUE FROZEN TEAMMATE';
    if(!message&&player.hp>0&&fallen)
      message='REVIVING TEAMMATE · '+Math.max(0,REVIVE_SECONDS-(fallen.reviveProgress||0)).toFixed(1)+'s';
    if(player.hp<=0&&remotePlayers.some(p=>p.hp>0))
      message='SOUL DOWN · WAIT FOR TEAMMATE';
    if(!message){if(!survivor.rescued&&dist(player,survivor)<1.5)message='[ E ] RESCUE SURVIVOR';else if(technician&&!technician.rescued&&dist(player,technician)<1.5)message='[ E ] RESCUE TECHNICIAN';else if(echoAlly&&!echoAlly.rescued&&dist(player,echoAlly)<1.5)message='[ E ] RESCUE ECHO';else if(sentinelAlly&&!sentinelAlly.rescued&&dist(player,sentinelAlly)<1.5)message='[ E ] RESCUE SENTINEL';else if(dist(player,relay)<1.55&&!relay.active)message='[ E ] ACTIVATE RELAY';else if(dist(player,exit)<1.5)message=relay.active&&cores.every(c=>c.collected)&&alliesReady()?(playersAtExit()?'[ E ] ESCAPE':'WAIT FOR TEAMMATE'):'ELEVATOR / ALLIES NOT READY';
    }
    if(message){roundedRect(W/2-111,H-54,222,30,7,'#071c23e8');ctx.strokeStyle='#43786e';ctx.strokeRect(W/2-111,H-54,222,30);ctx.fillStyle='#d4fff2';ctx.fillText(message,W/2,H-35);}
  }
  function drawSkillWaves(){
    // Render in world space after darkness so the full skill radius is visible.
    for(const wave of skillWaves){
      const renderAge=Number.isFinite(wave._renderReceivedAt)
        ?wave._renderAge+Math.max(0,(performance.now()-wave._renderReceivedAt)/1000)
        :wave.age;
      const t=Math.min(1,renderAge/wave.duration);
      const x=wave.x*TILE,y=wave.y*TILE;
      if(wave.color==='medic'){
        // Show the full actual healing range around the Medic, with the
        // healing-cross animation on the character who receives the heart.
        ctx.save();
        const ease=1-Math.pow(1-t,2);
        const opacity=Math.pow(1-t,1.1);
        const ringRadius=wave.radius*TILE*(.05+.95*ease);
        ctx.globalAlpha=opacity;
        ctx.fillStyle='rgba(118,255,202,.09)';
        ctx.strokeStyle='#7dffd0';ctx.lineWidth=3.5-t*2;
        ctx.beginPath();ctx.arc(x,y,ringRadius,0,Math.PI*2);
        ctx.fill();ctx.stroke();
        ctx.globalAlpha=1;
        const healX=(wave.healX??wave.x)*TILE;
        const healY=(wave.healY??wave.y)*TILE;
        const cross=(px,py,size,alpha)=>{
          ctx.save();
          ctx.globalAlpha=alpha;
          ctx.shadowColor='#8fffd0';ctx.shadowBlur=size*.9;
          ctx.fillStyle='#a5ffda';
          const thick=Math.max(2,size*.34);
          ctx.fillRect(px-thick/2,py-size/2,thick,size);
          ctx.fillRect(px-size/2,py-thick/2,size,thick);
          ctx.restore();
        };
        const centerSize=(25+13*Math.sin(Math.min(1,t*2)*Math.PI/2))*(1-.18*t);
        cross(healX,healY-7*t,centerSize,opacity);
        for(let i=0;i<6;i++){
          const angle=i*Math.PI/3-Math.PI/2;
          const distance=(18+i%2*8)+ease*(38+i%3*10);
          const px=healX+Math.cos(angle)*distance;
          const py=healY+Math.sin(angle)*distance-14*ease;
          cross(px,py,9+(i%2)*3,opacity*(.74-.17*(i%3)/2));
        }
        ctx.restore();
        continue;
      }
      const radius=wave.radius*TILE*(.035+.965*(1-Math.pow(1-t,2)));
      const alpha=Math.pow(1-t,.8);
      const rgb=wave.color==='rewinder'?'170,153,255':'110,255,223';
      ctx.save();
      ctx.globalAlpha=alpha;
      ctx.fillStyle=`rgba(${rgb},.075)`;
      ctx.beginPath();ctx.arc(x,y,radius,0,Math.PI*2);ctx.fill();
      ctx.strokeStyle=`rgba(${rgb},.93)`;
      ctx.lineWidth=3.5-t*2;
      ctx.beginPath();ctx.arc(x,y,radius,0,Math.PI*2);ctx.stroke();
      ctx.strokeStyle=`rgba(${rgb},.25)`;
      ctx.lineWidth=10-t*6;
      ctx.beginPath();ctx.arc(x,y,radius,0,Math.PI*2);ctx.stroke();
      ctx.restore();
    }
  }
  function drawAtmosphere(){
    // Deterministic dust specks drift gently across the existing labyrinth.
    // They are visual only; movement and collision rules are untouched.
    ctx.save();
    for(let i=0;i<22;i++){
      const x=((i*179+Math.sin(clock*.16+i*2.1)*17)%W+W)%W;
      const y=((i*97+clock*(1.4+i%3))%H+H)%H;
      const alpha=.045+.025*(1+Math.sin(clock*.6+i));
      ctx.fillStyle='rgba(155,214,207,'+alpha.toFixed(3)+')';
      ctx.fillRect(x,y,i%4===0?2:1,i%4===0?2:1);
    }
    if(state==='playing'&&alertLevel===2){
      const pulse=.035+.025*(1+Math.sin(clock*8));
      ctx.fillStyle='rgba(205,46,68,'+pulse.toFixed(3)+')';
      ctx.fillRect(0,0,W,H);
    }
    ctx.restore();
  }
  function draw(){
    const sideCrop=mobileSideCropPixels();
    ctx.clearRect(0,0,W,H);
    ctx.fillStyle='#000';ctx.fillRect(0,0,W,H);
    if(!grid)return;
    // On mobile, hide 3.5 tiles on each side while keeping the camera
    // centred. This changes only the visible viewport, never the world.
    // Render the world through a smoothly moving, clamped follow camera.
    // Controls, collisions and lighting remain in world coordinates.
    ctx.save();
    if(sideCrop>0){
      ctx.beginPath();ctx.rect(sideCrop,0,W-sideCrop*2,H);ctx.clip();
    }
    ctx.fillStyle=CONFIGS[levelIndex]?.stage===3?'#09131d':CONFIGS[levelIndex]?.stage===2?'#101928':'#07171d';
    ctx.fillRect(sideCrop,0,W-sideCrop*2,H);
    ctx.scale(CAMERA_ZOOM,CAMERA_ZOOM);
    ctx.translate(-camera.x,-camera.y);
    const x0=Math.max(0,Math.floor((camera.x+sideCrop/CAMERA_ZOOM)/TILE)-1);
    const y0=Math.max(0,Math.floor(camera.y/TILE)-1);
    const x1=Math.min(COLS,Math.ceil((camera.x+(W-sideCrop)/CAMERA_ZOOM)/TILE)+1);
    const y1=Math.min(ROWS,Math.ceil((camera.y+H/CAMERA_ZOOM)/TILE)+1);
    for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++)
      (grid[y][x]===1?drawWall:drawFloor)(x,y);
    drawItems();drawAnchors();drawHollows();drawIllusions();drawPlayer();drawOtherPlayer();drawDarkness();drawSanctuaryBarriers();drawPrismEnemy();drawPrismEffects();drawStreetlightEffects();drawPhaseEchoPlayers();drawSkillWaves();drawAtmosphere();drawNameplates();drawChatBubbles();
    if(bondTargeting&&classChoice==='symbiote'){
      const selected=chosenBondTarget(),cx=player.x*TILE,cy=player.y*TILE;
      ctx.save();ctx.strokeStyle='rgba(152,245,183,.83)';ctx.lineWidth=2;
      ctx.beginPath();ctx.arc(cx,cy,BOND_RADIUS*TILE,0,Math.PI*2);ctx.stroke();
      for(const choice of bondChoices()){
        const on=selected?.slot===choice.slot;
        ctx.strokeStyle=on?'#fff0a2':'#a0efb1';ctx.lineWidth=on?4:2;
        ctx.beginPath();ctx.arc(choice.entity.x*TILE,choice.entity.y*TILE,on?18:14,0,Math.PI*2);ctx.stroke();
      }ctx.restore();
    }
    if(anchorTargeting&&classChoice==='anchor'){
      const selected=chosenAnchorTarget(),cx=player.x*TILE,cy=player.y*TILE;
      ctx.save();ctx.strokeStyle='rgba(126,238,255,.85)';ctx.lineWidth=2;
      ctx.beginPath();ctx.arc(cx,cy,ANCHOR_RADIUS*TILE,0,Math.PI*2);ctx.stroke();
      for(const choice of anchorChoices()){
        const on=choice.slot===selected?.slot;
        ctx.strokeStyle=on?'#fff0a2':'#8feeff';ctx.lineWidth=on?4:2;
        ctx.beginPath();ctx.arc(choice.entity.x*TILE,choice.entity.y*TILE,on?18:14,0,Math.PI*2);ctx.stroke();
      }
      ctx.restore();
    }
    if(rewindTargeting&&classChoice==='rewinder'){
      const selected=chosenRewindTarget(),cx=player.x*TILE,cy=player.y*TILE;
      ctx.save();ctx.strokeStyle='rgba(175,153,255,.86)';ctx.lineWidth=2;
      ctx.beginPath();ctx.arc(cx,cy,REWIND_RADIUS*TILE,0,Math.PI*2);ctx.stroke();
      for(const choice of rewindChoices()){
        const x=choice.entity.x*TILE,y=choice.entity.y*TILE;
        ctx.strokeStyle=selected&&choice.kind===selected.kind&&choice.slot===selected.slot&&choice.index===selected.index?'#fff3ac':'#b9a7ff';
        ctx.lineWidth=selected&&choice.kind===selected.kind&&choice.slot===selected.slot&&choice.index===selected.index?4:2;
        ctx.beginPath();ctx.arc(x,y,choice===selected?18:14,0,Math.PI*2);ctx.stroke();
      }
      ctx.restore();
    }
    ctx.restore();
    // Fixed screen-space HUD must never drift with the camera.
    drawDirectionalHUD();drawInteractPrompts();drawTeammateIndicators();
    if((player.hp<=0||roomRole==='spectator')&&state==='playing'){
      const watched=spectatedPlayer();
      if(watched){
        const name=roomIdentity.get(watched.slot)?.name||'Survivor '+watched.slot;
        ctx.save();ctx.textAlign='center';ctx.font='bold 12px monospace';
        const display='SPECTATING · '+name.slice(0,20);
        const bw=Math.max(230,ctx.measureText(display).width+30);
        roundedRect((W-bw)/2,12,bw,44,9,'#071b26e8');
        ctx.fillStyle='#b9f5e2';ctx.fillText(display,W/2,31);
        ctx.font='10px monospace';ctx.fillStyle='#8cbbb2';
        ctx.fillText('ARROW KEYS / JOYSTICK · SWITCH VIEW',W/2,47);
        ctx.restore();
      }
    }
    if(alertLevel>0&&state==='playing'){
      ctx.fillStyle=alertLevel===2?'#e44d6411':'#ffc17c07';
      ctx.fillRect(0,0,W,H);
    }
    ctx.fillStyle='#0000000a';
    for(let y=0;y<H;y+=4)ctx.fillRect(0,y,W,1);
  }
  // Simulation must not depend on requestAnimationFrame: browsers throttle
  // inactive tabs, which previously froze the host whenever the guest tab
  // was being controlled on the same computer.
  let simulationLast=performance.now();
  let lastControlPacket='',lastControlSentAt=0;
  setInterval(()=>{
    const now=performance.now();
    simulationLast=now;
    if(roomRole!=='none'&&now-remotePingAt>2000){
      remotePingAt=now;sendRoom({type:'ping',at:now});
    }
    if(roomRole!=='none'&&roomRole!=='spectator'&&now-lastInput>=20){
      lastInput=now;
      // Send a changed joystick/key state immediately. Keep an occasional
      // control heartbeat; do not transmit identical held input ~29 times/s.
      // The server owns movement and collision, so this is not prediction.
      const packet=guestInputPacket();
      const signature=JSON.stringify([packet.keys,packet.joystick]);
      if(signature!==lastControlPacket||now-lastControlSentAt>=250){
        lastControlPacket=signature;lastControlSentAt=now;
        sendRoom(packet);
      }
    }
  },20);
  function tick(timestamp){
    const dt=Math.min(.045,Math.max(0,(timestamp-lastFrame)/1000||0));
    lastFrame=timestamp;frameIndex++;
    // Keep the local player on the authoritative server position.
    // Re-applying client prediction before each snapshot caused visible rollback
    // and forward correction on short press-and-release inputs.
    if(roomRole!=='none'){
      const now=performance.now();
      if(clientToastUntil&&now>=clientToastUntil){
        clientToastUntil=0;ui.toast.classList.remove('show');
      }
      if(clientHitFlashUntil){
        const left=Math.max(0,(clientHitFlashUntil-now)/450);
        ui.flash.style.opacity=(left*.18).toFixed(2);
        if(left<=0)clientHitFlashUntil=0;
      }
    }
    if(activePage==='play'){
      // Resize on the next animation frame when the room or fullscreen
      // layout changes, without recreating the game or losing player state.
      sizeGameViewport();
      updateMusic();
      if(roomRole!=='none')ambientAudio();
      if(roomRole!=='none')advanceLocalPrediction(dt);
      renderWithVisualSmoothing(dt,()=>{
        if(state==='playing')updateCamera(dt);
        draw();
      });
    }
    requestAnimationFrame(tick);
  }
  const keyMap={w:'up',arrowup:'up',s:'down',arrowdown:'down',a:'left',arrowleft:'left',d:'right',arrowright:'right'};
  document.addEventListener('keydown', e => {
    if(activePage!=='play')return;
    if(e.target instanceof HTMLElement&&e.target.closest('input, textarea, select, [contenteditable="true"]'))return;
    if(!soundEnabled)unlockGameAudio();
    const k=e.key.toLowerCase();if(keyMap[k]||[' ','e','q','f','p','escape','enter','r','m'].includes(k)||((rewindTargeting||anchorTargeting||bondTargeting)&&k==='tab'))e.preventDefault();
    if((player?.hp<=0||roomRole==='spectator')&&state==='playing'&&k.startsWith('arrow')){
      // Arrow keys switch teammate cameras instead of controlling a dead soul.
      if(!e.repeat)cycleSpectator(k==='arrowleft'||k==='arrowup'?-1:1);
      return;
    }
    if(keyMap[k]){moveHeld[keyMap[k]]=true;if(roomRole!=='none')sendRoom(guestInputPacket());}
    if(e.repeat)return;
    if(rewindTargeting&&k==='escape'){cancelRewindTarget();return;}
    if(anchorTargeting&&k==='escape'){anchorTargeting=false;return;}
    if(bondTargeting&&k==='escape'){bondTargeting=false;return;}
    // Escape dismisses keyboard-focused action help before handling pause.
    if(k==='escape'&&actionTooltip.classList.contains('is-visible')){
      const helpButton=activeActionHelp;
      hideActionTooltip();
      if(helpButton===document.activeElement)helpButton.blur();
      return;
    }
    if(bondTargeting&&k==='tab'){bondTargetIndex++;return;}
    if(bondTargeting&&k==='enter'){commitBondTarget(chosenBondTarget());return;}
    if(anchorTargeting&&k==='tab'){anchorTargetIndex++;return;}
    if(anchorTargeting&&k==='enter'){markAnchorTarget(chosenAnchorTarget());return;}
    if(rewindTargeting&&k==='tab'){rewindTargetIndex++;return;}
    if(rewindTargeting&&k==='enter'){commitRewindTarget(chosenRewindTarget());return;}
    if(k==='m'){if(roomRole==='host')developerSkip(e.shiftKey);return;}
    if(k===' ')dash();else if(k==='q')triggerDecoy();else if(k==='e')interact();else if(k==='f')requestAbility();else if(k==='p'||k==='escape')pause();else if(k==='enter'&&state!=='playing')advance();
  });
  document.addEventListener('keyup', e => {const dir=keyMap[e.key.toLowerCase()];if(dir){moveHeld[dir]=false;if(roomRole!=='none')sendRoom(guestInputPacket());}});
  window.addEventListener('blur',()=>{moveHeld={up:false,down:false,left:false,right:false};if(state==='playing'&&roomRole==='none')pause();});
  $('#primaryBtn').addEventListener('click',advance);
  document.querySelectorAll('.role-option').forEach(card=>{
    card.addEventListener('click',()=>{
      if(state!=='menu'&&state!=='dead'&&state!=='victory')return;
      classChoice=validRole(card.dataset.role);
      refreshRoleSelection();
      if(roomRole!=='none'&&roomRole!=='spectator')sendRoom({type:'role',role:classChoice});
    });
  });
  refreshRoleSelection();
  // Touch games need independent pointerdown actions: mobile browsers may
  // suppress click on a second finger while the joystick finger remains held.
  // Never require isPrimary here, since action taps are usually secondary touches.
  function bindGameAction(selector,action){
    const button=$(selector);
    let lastTouchAt=-Infinity;
    button.addEventListener('pointerdown',e=>{
      if(e.pointerType==='mouse')return;
      e.preventDefault();
      lastTouchAt=Date.now();
      action();
    });
    // Keep mouse and keyboard activation, without double-triggering touch taps.
    button.addEventListener('click',e=>{
      if(e.detail!==0 && Date.now()-lastTouchAt<650)return;
      action();
    });
  }
  // Tooltip for all four actions: mouse hover or one-second touch hold.
  // Short touches activate on release. Long holds never spend resources.
  const actionTooltip=$('#skillTooltip');
  let activeActionHelp=null;
  const hideActionTooltip=(button=null)=>{
    if(button&&activeActionHelp!==button)return;
    activeActionHelp=null;
    actionTooltip.classList.remove('is-visible');
    actionTooltip.setAttribute('aria-hidden','true');
  };
  const showActionTooltip=(button,actionName)=>{
    if(activePage!=='play'||state!=='playing')return;
    activeActionHelp=button;
    refreshActionDescription(actionName);
    actionTooltip.classList.add('is-visible');
    actionTooltip.setAttribute('aria-hidden','false');
  };
  function bindDescribedAction(selector,actionName,activate){
    const button=$(selector);
    let touchPointer=null,holdTimer=null,held=false,suppressClickUntil=0;
    const clearHold=()=>{
      if(holdTimer!==null){clearTimeout(holdTimer);holdTimer=null;}
    };
    button.addEventListener('pointerenter',e=>{
      if(e.pointerType==='mouse')showActionTooltip(button,actionName);
    });
    button.addEventListener('pointerleave',e=>{
      if(e.pointerType==='mouse')hideActionTooltip(button);
    });
    button.addEventListener('focus',()=>showActionTooltip(button,actionName));
    button.addEventListener('blur',()=>hideActionTooltip(button));
    button.addEventListener('pointerdown',e=>{
      if(e.pointerType==='mouse')return;
      e.preventDefault();
      if(touchPointer!==null)return;
      touchPointer=e.pointerId;
      held=false;
      suppressClickUntil=Date.now()+1500;
      try{button.setPointerCapture(e.pointerId);}catch(_){}
      clearHold();
      holdTimer=setTimeout(()=>{
        holdTimer=null;
        if(touchPointer===e.pointerId){
          held=true;
          showActionTooltip(button,actionName);
        }
      },500);
    });
    const finish=(e,cancelled=false)=>{
      if(touchPointer!==e.pointerId)return;
      const wasHeld=held;
      touchPointer=null;held=false;
      clearHold();hideActionTooltip(button);
      suppressClickUntil=Date.now()+800;
      // A long hold is tooltip-only. Short Anchor presses should still count
      // if mobile Safari cancels the pointer while the joystick is active.
      // Each gesture is handled once because touchPointer is cleared here.
      if(!wasHeld&&(!cancelled||(actionName==='skill'&&classChoice==='anchor')))
        activate();
    };
    button.addEventListener('pointerup',e=>finish(e));
    button.addEventListener('pointercancel',e=>finish(e,true));
    button.addEventListener('lostpointercapture',e=>finish(e,true));
    button.addEventListener('click',e=>{
      // Touch release already activates the action on pointerup. Some mobile
      // browsers synthesize a click with detail=0 afterward; do not interpret
      // that as another Skill press (Anchor would mark then instantly return).
      if(Date.now()<suppressClickUntil)return;
      activate();
    });
  }
  bindDescribedAction('#touchAbility','skill',requestAbility);
  bindDescribedAction('#touchDash','dash',()=>dash(null,true));
  bindDescribedAction('#touchDecoy','decoy',triggerDecoy);
  bindDescribedAction('#touchInteract','use',interact);
  // Rewinder can target players/Hollows. Anchor can target only self/teammates.
  // Tap outside either ring to cancel; account for object-fit:contain letterboxing.
  canvas.addEventListener('pointerdown',event=>{
    if(state!=='playing'||!(rewindTargeting&&classChoice==='rewinder')&&!(anchorTargeting&&classChoice==='anchor')&&!(bondTargeting&&classChoice==='symbiote'))return;
    event.preventDefault();
    const rect=canvas.getBoundingClientRect();
    const scale=Math.min(rect.width/W,rect.height/H);
    if(scale<=0)return;
    const px=(event.clientX-rect.left-(rect.width-W*scale)/2)/scale;
    const py=(event.clientY-rect.top-(rect.height-H*scale)/2)/scale;
    const wx=(px/CAMERA_ZOOM+camera.x)/TILE;
    const wy=(py/CAMERA_ZOOM+camera.y)/TILE;
    if(bondTargeting&&classChoice==='symbiote'){
      if(Math.hypot(wx-player.x,wy-player.y)>BOND_RADIUS){bondTargeting=false;return;}
      const nearest=bondChoices().slice().sort((a,b)=>
        Math.hypot(a.entity.x-wx,a.entity.y-wy)-Math.hypot(b.entity.x-wx,b.entity.y-wy))[0];
      if(nearest&&Math.hypot(nearest.entity.x-wx,nearest.entity.y-wy)<.65)
        commitBondTarget(nearest);
      return;
    }
    if(anchorTargeting&&classChoice==='anchor'){
      if(Math.hypot(wx-player.x,wy-player.y)>ANCHOR_RADIUS){anchorTargeting=false;return;}
      const nearest=anchorChoices().slice().sort((a,b)=>
        Math.hypot(a.entity.x-wx,a.entity.y-wy)-Math.hypot(b.entity.x-wx,b.entity.y-wy))[0];
      if(nearest&&Math.hypot(nearest.entity.x-wx,nearest.entity.y-wy)<.65){
        markAnchorTarget(nearest);return;
      }
      // Empty ground never creates an anchor; only a selected player does.
      return;
    }
    if(Math.hypot(wx-player.x,wy-player.y)>REWIND_RADIUS){
      cancelRewindTarget();
      return;
    }
    const choices=rewindChoices();
    const closest=choices.sort((a,b)=>
      Math.hypot(a.entity.x-wx,a.entity.y-wy)-
      Math.hypot(b.entity.x-wx,b.entity.y-wy))[0];
    if(closest&&Math.hypot(closest.entity.x-wx,closest.entity.y-wy)<.65)
      commitRewindTarget(closest);
  });
  const joystick=$('#joystick'),stick=$('#joystickKnob');
  let joystickPointer=null,joystickOrigin=null;
  function resetJoystick(){
    const hadInput=joystickPointer!==null||joystickMove.x!==0||joystickMove.y!==0;
    joystickPointer=null;joystickOrigin=null;joystickMove.x=0;joystickMove.y=0;
    spectatorStickLatch=false;
    stick.style.transform='translate(0px,0px)';
    joystick.classList.remove('is-active');
    // Send the neutral state immediately so a multiplayer host cannot keep
    // applying the last joystick direction while waiting for the next tick.
    if(hadInput&&roomRole!=='none'&&roomRole!=='spectator'){
      lastControlPacket='';
      sendRoom(guestInputPacket());
    }
  }
  function moveJoystick(e){
    if(e.pointerId!==joystickPointer)return;
    const bounds=joystick.getBoundingClientRect();
    const maxRange=Math.max(1,(Math.min(bounds.width,bounds.height)-stick.offsetWidth)/2-5);
    // Measure thumb travel from where the finger first touched the pad.
    // Touches commonly begin off-centre; measuring from the pad centre makes
    // a tiny drag inherit the initial touch offset and steer in the wrong way.
    const origin=joystickOrigin||{x:bounds.left+bounds.width/2,y:bounds.top+bounds.height/2};
    const dx=e.clientX-origin.x,dy=e.clientY-origin.y;
    const length=Math.hypot(dx,dy);
    const factor=length>maxRange?maxRange/length:1;
    const x=dx*factor,y=dy*factor;
    stick.style.transform=`translate(${x}px,${y}px)`;
    // Restore the previously stable thumb filtering: ignore tiny drift and
    // keep near-cardinal pushes on their intended axis.
    // Keep the joystick responsive to short, deliberate movements while
    // filtering only the small amount of touch jitter around its origin.
    const deadZone=.04;
    const strength=Math.hypot(x,y)/maxRange;
    const normalizedStrength=strength<deadZone?0:(strength-deadZone)/(1-deadZone);
    // Slightly soften mobile joystick sensitivity while preserving full-speed input.
    const amount=Math.pow(normalizedStrength,1.3);
    let ux=length?dx/length:0,uy=length?dy/length:0;
    if(Math.abs(ux)<.18){ux=0;uy=Math.sign(uy);}
    else if(Math.abs(uy)<.18){uy=0;ux=Math.sign(ux);}
    if((player?.hp<=0||roomRole==='spectator')&&state==='playing'){
      // Each deliberate stick push switches one living teammate. Returning
      // toward the center resets the latch; no rapid cycling while held.
      const pushed=strength>.48;
      if(!pushed)spectatorStickLatch=false;
      else if(!spectatorStickLatch){
        spectatorStickLatch=true;
        cycleSpectator(Math.abs(ux)>Math.abs(uy)?(ux<0?-1:1):(uy<0?-1:1));
      }
      joystickMove.x=0;joystickMove.y=0;
      return;
    }
    spectatorStickLatch=false;
    joystickMove.x=ux*amount;
    joystickMove.y=uy*amount;
  }
  joystick.addEventListener('pointerdown',e=>{
    if(joystickPointer!==null)return;
    e.preventDefault();joystickPointer=e.pointerId;
    joystickOrigin={x:e.clientX,y:e.clientY};
    joystick.classList.add('is-active');
    joystick.setPointerCapture(e.pointerId);
    moveJoystick(e);
  });
  joystick.addEventListener('pointermove',e=>{if(e.pointerId===joystickPointer){e.preventDefault();moveJoystick(e);}});
  for(const eventName of ['pointerup','pointercancel','lostpointercapture']){
    joystick.addEventListener(eventName,e=>{if(e.pointerId===joystickPointer)resetJoystick();});
  }
  window.addEventListener('blur',resetJoystick);
  const fullscreenButton=$('#touchFullscreen');
  const gamePanel=$('.game-shell');
  const syncFullscreenButton=()=>{
    const active=document.fullscreenElement===gamePanel;
    fullscreenButton.textContent='⛶';
    fullscreenButton.setAttribute('aria-label',active?'Exit fullscreen':'Enter fullscreen');
    fullscreenButton.setAttribute('aria-pressed',String(active));
  };
  fullscreenButton.addEventListener('click',()=>{
    if(document.fullscreenElement===gamePanel){
      if(document.exitFullscreen)document.exitFullscreen().catch(()=>notify('Could not exit fullscreen.'));
      return;
    }
    if(!gamePanel.requestFullscreen){
      notify('This browser does not support in-game fullscreen. Try Add to Home Screen.');
      return;
    }
    try{
      const result=gamePanel.requestFullscreen();
      if(result&&typeof result.catch==='function')result.catch(()=>notify('Fullscreen unavailable here. Try Add to Home Screen.'));
    }catch(e){
      notify('Fullscreen unavailable here. Try Add to Home Screen.');
    }
  });
  document.addEventListener('fullscreenchange',syncFullscreenButton);
  // Prototype authority: the host runs the full original game.
  // Guests render synced state and send only controls and actions.
  function sendSnapshot(){
    if(roomRole!=='host'||!grid||!player)return;
    // Static map data changes only when the floor changes; sending it
    // 20 times a second wastes bandwidth for remote internet players.
    const full=lastSentStaticLevel!==levelIndex||performance.now()-lastFullSnapshot>5000;
    const snapshot={
      state,levelIndex,runSeed,elapsed,overallElapsed,clock,alertLevel,
      player,guestPlayer,cores,relay,exit,
      // Only visual, mutable Hollow fields are needed by the remote renderer.
      // Paths/targets/home and navigation arrays remain inside the host AI.
      hollows:hollows.map(h=>({x:h.x,y:h.y,angle:h.angle,variant:h.variant,
        mode:h.mode,stunned:h.stunned,wobble:h.wobble,dashTime:h.dashTime,
        streetPhase:h.streetPhase,streetTimer:h.streetTimer,streetlightLightOn:h.streetlightLightOn,lightRadius:h.lightRadius,
        lightSegments:h.lightSegments,lightRecalc:h.lightRecalc,streetTargetSlot:h.streetTargetSlot,prismWobble:h.prismWobble,prismBurstRemaining:h.prismBurstRemaining,prismFlashTimer:h.prismFlashTimer})),
      streetlightShadows,prismShots,prismFields,
      decoys,skillWaves,survivor,technician,
      overlay:{title:ui.title.textContent,text:ui.text.textContent}
    };
    if(full){
      snapshot.grid=grid;snapshot.cells=cells;snapshot.roomTiles=[...roomTiles];
      lastSentStaticLevel=levelIndex;lastFullSnapshot=performance.now();
    }
    sendRoom({type:'snapshot',snapshot});
  }
  function applySnapshot(d){
    if(roomRole==='none'||!d)return;
    if(!Number.isInteger(d.levelIndex)||d.levelIndex<0||d.levelIndex>=CONFIGS.length)return;
    if(lastLevel!==d.levelIndex||runSeed!==d.runSeed){
      anchorMarkPendingAt=0;anchorTargeting=false;
      // A fresh run can restart on the SAME floor with a new maze seed.
      // Do not apply movement or objectives until the matching map arrives.
      if(!Array.isArray(d.grid)||!Array.isArray(d.cells))return;
      lastLevel=d.levelIndex;runSeed=d.runSeed;buildLevel(d.levelIndex);
      visualSnapshots=[];resetLocalPrediction(null);
    }
    const previous=state;
    const priorAudioPlayer=previous==='playing'&&player&&
      lastLevel===d.levelIndex?player:null;
    if(Array.isArray(d.grid))grid=d.grid;
    if(Array.isArray(d.cells))cells=d.cells;
    if(Array.isArray(d.roomTiles))roomTiles=new Set(d.roomTiles);
    // One true position, generated by the dedicated room simulation.
    // Never overwrite incoming server coordinates with client estimates.
    // Every browser has its own assigned slot (1–5) in the SAME server room.
    const occupants=Array.isArray(d.players)?d.players:[d.player,d.guestPlayer];
    const authoritative=roomRole==='spectator'
      ?{...player,slot:0,hp:0,invincible:0,disconnected:true,bondedOn:null}
      :occupants[roomPlayerId-1];
    if(!authoritative)return;
    // Decode compact Hollow tuples before visual history or rendering reads them.
    // Object-form snapshots remain accepted for compatibility with older clients.
    if(Array.isArray(d.hollows)){
      d.hollows=d.hollows.map(h=>Array.isArray(h)?{
        x:h[0],y:h[1],variant:h[2],mode:h[3],stunned:h[4],wobble:h[5],
        invisibilityCycle:h[6],streetPhase:h[7],streetlightLightOn:h[8],
        lightRadius:h[9],lightSegments:h[10],
        prismBurstRemaining:h[11],prismFlashTimer:h[12]
      }:h);
    }
    // Decode compact Streetlight Shadow tuples before visual history,
    // selection, interpolation and rendering read their fields.
    // Keep this order in sync with server-authoritative.js:
    // id, x, y, source, facingX, facingY, spawnAge, life, dissolving,
    // dissolveRemaining, wobble, mode, stunned.
    if(Array.isArray(d.streetlightShadows)){
      d.streetlightShadows=d.streetlightShadows.map(shadow=>Array.isArray(shadow)?{
        id:shadow[0],x:shadow[1],y:shadow[2],source:shadow[3],
        facing:{x:shadow[4],y:shadow[5]},spawnAge:shadow[6],life:shadow[7],
        dissolving:shadow[8],dissolveRemaining:shadow[9],
        wobble:shadow[10],mode:shadow[11],stunned:shadow[12]
      }:shadow);
    }
    captureVisualSnapshot(d);
    if(guestPreviousHP!==null&&authoritative.hp<guestPreviousHP){
      clientHitFlashUntil=performance.now()+450;
      beep(100,.24,'sawtooth',.038);
      notify(authoritative.hp>0?'A HOLLOW HIT YOU!':'SIGNAL LOST — WAIT FOR RESCUE',1.5);
    }
    guestPreviousHP=roomRole==='spectator'?null:authoritative.hp;
    // In multiplayer the server executes actions, so browser-side dash(),
    // interact() and skill() return before their sound effects. Play local
    // feedback only after the server confirms the action in a snapshot.
    // Never predict cooldowns or movement here.
    if(priorAudioPlayer&&d.state==='playing'&&soundEnabled&&activePage==='play'){
      if(authoritative.dashTime>0&&priorAudioPlayer.dashTime<=0&&
         authoritative.dashCooldown>priorAudioPlayer.dashCooldown+.05)
        beep(220,.17,'sawtooth',.019);
      if((authoritative.abilityUseSerial||0)>(priorAudioPlayer.abilityUseSerial||0))
        beep(classChoice==='medic'?740:620,.20,'triangle',.018);
      if(authoritative.decoys<priorAudioPlayer.decoys)
        beep(850,.22,'square',.016);
    }
    const wasDown=player?.hp<=0;
    player=authoritative;
    if(anchorMarkPendingAt){
      if(player.anchor){
        anchorMarkPendingAt=0;
        anchorTargeting=false;
      }else if(performance.now()-anchorMarkPendingAt>650){
        // The server did not accept the mark. Keep target selection open
        // rather than silently turning the second tap into a cancellation.
        anchorMarkPendingAt=0;
        if(state==='playing'&&classChoice==='anchor'&&player.hp>0)
          notify('ANCHOR — position not marked. Tap Skill again to retry.',2.5);
        else anchorTargeting=false;
      }
    }
    remotePlayers=occupants.map((p,i)=>p&&(roomRole==='spectator'||i!==roomPlayerId-1)?{...p,slot:i+1}:null).filter(Boolean);
    if(player.hp>0){
      spectatorSlot=null;spectatorStickLatch=false;
    }else if(!wasDown){
      // Choose the first living teammate on initial death.
      spectatorSlot=null;spectatorStickLatch=false;
    }
    guestPlayer=remotePlayers[0]||null;
    if(Array.isArray(d.playerRoles)){
      const actualRole=roomRole==='spectator'?null:d.playerRoles[roomPlayerId-1];
      if(Object.hasOwn(ROLE_DETAILS,actualRole))classChoice=actualRole;
    }
    cores=d.cores;relay=d.relay;exit=d.exit;
    // Hollows must be drawn where the server checks their collisions.
    // No visual extrapolation that can put their sprites ahead of the hitbox.
    if(Array.isArray(d.hollows)){
      const previousHollows=hollows;
      // Keep the last received ray geometry between the 5 Hz lighting updates.
      // Position, phase, collision state and shadow still update every snapshot.
      hollows=d.hollows.map((h,i)=>Array.isArray(h.lightSegments)?h:{
        ...h,lightSegments:previousHollows[i]?.variant===h.variant
          ?(previousHollows[i].lightSegments||[]):[]
      });
    }
    streetlightShadows=Array.isArray(d.streetlightShadows)?d.streetlightShadows:[];
    prismShots=Array.isArray(d.prismShots)?d.prismShots:[];prismFields=Array.isArray(d.prismFields)?d.prismFields:[];
    illusions=Array.isArray(d.illusions)?d.illusions:[];
    decoys=d.decoys;
    noiseEvents=Array.isArray(d.noiseEvents)?d.noiseEvents:[];
    // Snapshots arrive at a capped network rate; locally advance visual-only
    // wave age between packets so short skill effects still render at display FPS.
    const waveReceivedAt=performance.now();
    skillWaves=Array.isArray(d.skillWaves)?d.skillWaves.map(wave=>({
      ...wave,_renderAge:Number(wave.age)||0,_renderReceivedAt:waveReceivedAt
    })):[];
    survivor=d.survivor;technician=d.technician;echoAlly=d.echoAlly||null;sentinelAlly=d.sentinelAlly||null;
    elapsed=d.elapsed;overallElapsed=d.overallElapsed;clock=d.clock;alertLevel=d.alertLevel;
    state=d.state;
    reconcileLocalPrediction(player,previous,state);
    if(state==='countdown'){
      const number=Math.max(1,Math.ceil(d.countdownRemaining||0));
      if(number!==lastCountdownNumber||previous!=='countdown'){
        lastCountdownNumber=number;
        countdownBeep(number);
        setOverlay(''+number,'GET READY · THE WARD OPENS SOON','STARTING…',
          'ALL SURVIVORS BEGIN TOGETHER');
      }
      ui.overlay.classList.add('countdown-active');
      ui.button.disabled=true;
    }else{
      lastCountdownNumber=0;
      ui.overlay.classList.remove('countdown-active');
      ui.button.disabled=false;
    }
    if(state==='playing')hideOverlay();
    else if(state==='menu'&&previous!=='menu')setOverlay('THE HOLLOW WARD','Ready to begin a new run.','START GAME');
    else if(state!=='menu'&&state!=='countdown'&&state!==previous){
      // The server owns floor progression, but only the room creator can
      // advance. Show that player the actual action instead of WAIT FOR HOST.
      const host=roomRole==='host';
      let button='WAIT FOR HOST';
      if(host){
        if(state==='leveldone')
          button=levelIndex===STAGE_ONE_FLOORS-1?'ENTER STAGE TWO':levelIndex===STAGE_ONE_FLOORS+STAGE_TWO_FLOORS-1?'ENTER STAGE THREE':levelIndex===STAGE_ONE_FLOORS+STAGE_TWO_FLOORS+STAGE_THREE_FLOORS-1?'ENTER STAGE FOUR':'ENTER NEXT FLOOR';
        else if(state==='paused')button='RESUME GAME';
        else if(state==='dead'||state==='victory')button='PLAY AGAIN';
      }
      setOverlay(d.overlay?.title||'THE HOLLOW WARD',
        d.overlay?.text||'Waiting for the next floor.',button);
    }
    // UI updates are costly when snapshots arrive 20 times per second.
    const now=performance.now();
    if(now-lastGuestUIAt>120||previous!==state){
      lastGuestUIAt=now;updateUI();
    }
    // Smooth camera motion in the render loop, not per network packet.
  }
  function setupRoomChat(){
    const panel=$('#roomChat'),log=$('#chatMessages');
    const input=$('#chatInput'),form=$('#chatForm'),feedback=$('#chatFeedback');
    let messages=[];
    // The chat is in the empty right gutter, outside the centered maze.
    // Measure that gutter because the canvas size changes with aspect ratio,
    // screen height, and fullscreen mode.
    const positionChat=()=>{
      const shell=$('.game-shell'),canvas=$('#game');
      if(!shell||!canvas)return;
      const sr=shell.getBoundingClientRect(),cr=canvas.getBoundingClientRect();
      // Keep the undragged desktop chat below the full status header.
      // Measure dynamically so browser zoom, fullscreen and HUD wrapping work.
      const chatHeader=$('.game-shell .statusbar');
      if(chatHeader){
        panel.style.setProperty('--chat-safe-top',
          Math.max(8,Math.round(chatHeader.getBoundingClientRect().bottom-sr.top+8))+'px');
      }
      // In landscape touch mode, grow chat downward only as far as the
      // uppermost action button (Decoy/Use/Skill/Dash), leaving 10px clearance.
      const mobileLandscape=window.matchMedia('(orientation:landscape) and (pointer:coarse), (orientation:landscape) and (max-width:980px)').matches;
      if(mobileLandscape){
        const controls=['#touchDecoy','#touchInteract','#touchAbility','#touchDash']
          .map(selector=>$(selector)).filter(Boolean);
        const actionTop=Math.min(...controls.map(el=>el.getBoundingClientRect().top));
        panel.style.setProperty('--chat-bottom-clearance',
          Math.max(10,Math.round(sr.bottom-actionTop+10))+'px');
      }else{
        panel.style.removeProperty('--chat-bottom-clearance');
      }
      sizeGameViewport();
      // Mobile retains its original object-fit/letterbox treatment.
      // Desktop canvas now matches its container and fills the game shell.
      const paintedWidth=Math.min(cr.width,cr.height*(canvas.width/canvas.height));
      const mazeLeft=cr.left+(cr.width-paintedWidth)/2;
      const mazeRight=cr.left+(cr.width+paintedWidth)/2;
      const gap=Math.max(0,sr.right-mazeRight);
      // Use the ACTUAL painted maze edge to fit objectives in the left
      // gutter. The canvas element can be wider than its rendered contents.
      const objectives=$('.side-objectives');
      if(objectives){
        const leftInset=10,safetyGap=12;
        const freeWidth=Math.max(0,Math.floor(mazeLeft-sr.left-leftInset-safetyGap));
        objectives.style.setProperty('--objectives-gutter-width',freeWidth+'px');
        const statusbar=$('.game-shell .statusbar');
        if(statusbar){
          const top=Math.max(0,Math.round(statusbar.getBoundingClientRect().bottom-sr.top+8));
          objectives.style.setProperty('--objectives-top',top+'px');
        }
        objectives.classList.toggle('objectives-narrow',freeWidth<110);
      }
      // On touch/mobile the chat sits 8px from the right edge. Reserve another
      // 0px before the painted maze (with an 8px right offset); desktop retains wider clearance.
      const mobileChat=window.matchMedia('(max-width:650px), (hover:none) and (pointer:coarse)').matches;
      panel.style.setProperty('--chat-gutter-width',Math.max(0,Math.floor(gap-(mobileChat?8:24)))+'px');
      panel.classList.toggle('chat-no-gutter',gap<180);
      // The desktop action dock is fixed relative to the visible game shell,
      // not the narrow canvas. This lets it occupy the empty right gutter
      // without being clipped by .canvas-wrap { overflow: hidden }.
      const dock=$('.mobile-controls');
      if(dock){
        const isDesktop=window.matchMedia('(min-width:981px) and (pointer:fine)').matches;
        if(isDesktop){
          const inset=10;
          dock.style.setProperty('--dock-viewport-right',Math.max(0,Math.round(window.innerWidth-sr.right+inset))+'px');
          dock.style.setProperty('--dock-viewport-bottom',Math.max(0,Math.round(window.innerHeight-sr.bottom+inset))+'px');
        }else{
          dock.style.removeProperty('--dock-viewport-right');
          dock.style.removeProperty('--dock-viewport-bottom');
        }
      }
    };
    // Both desktop mouse and mobile touch can drag the chat by its heading.
    // Other chat content (messages, quick replies and input) stays untouched.
    const dragHandle=panel.querySelector('#chatDragHandle');
    const chatCollapseToggle=panel.querySelector('#chatCollapseToggle');
    const chatContent=panel.querySelector('#chatContent');
    chatCollapseToggle.addEventListener('pointerdown',event=>event.stopPropagation());
    chatCollapseToggle.addEventListener('click',event=>{
      event.stopPropagation();
      const collapsed=panel.classList.toggle('chat-collapsed');
      chatCollapseToggle.setAttribute('aria-expanded',String(!collapsed));
      chatCollapseToggle.setAttribute('aria-label',collapsed?'Expand team chat':'Collapse team chat');
      chatCollapseToggle.title=collapsed?'Expand team chat':'Collapse team chat';
      chatCollapseToggle.textContent=collapsed?'+':'−';
      chatContent.hidden=collapsed;
      requestAnimationFrame(()=>{
        if(panel.classList.contains('chat-is-dragged')){
          const x=parseFloat(panel.style.getPropertyValue('--chat-drag-left'))||8;
          const y=parseFloat(panel.style.getPropertyValue('--chat-drag-top'))||8;
          positionDraggedChat(x,y);
        }
      });
    });
    let dragged=false,dragPointer=null,dragOrigin=null;
    const positionDraggedChat=(left,top)=>{
      const shell=$('.game-shell'),bounds=shell.getBoundingClientRect();
      const width=panel.offsetWidth,height=panel.offsetHeight;
      const minTop=$('.game-shell .statusbar')?.offsetHeight||0;
      const x=Math.min(Math.max(8,left),Math.max(8,bounds.width-width-8));
      const y=Math.min(Math.max(minTop+8,top),Math.max(minTop+8,bounds.height-height-8));
      panel.style.setProperty('--chat-drag-left',x+'px');
      panel.style.setProperty('--chat-drag-top',y+'px');
    };
    dragHandle.addEventListener('pointerdown',event=>{
      if(event.pointerType==='mouse'&&event.button!==0)return;
      const bounds=$('.game-shell').getBoundingClientRect();
      const rect=panel.getBoundingClientRect();
      dragged=true;dragPointer=event.pointerId;
      dragOrigin={x:event.clientX,y:event.clientY,left:rect.left-bounds.left,top:rect.top-bounds.top};
      // Freeze the current size, avoiding jumps from top/bottom CSS constraints.
      panel.style.setProperty('--chat-drag-height',rect.height+'px');
      panel.classList.add('chat-is-dragged','chat-dragging');
      try{dragHandle.setPointerCapture(event.pointerId);}catch(_){}
      positionDraggedChat(dragOrigin.left,dragOrigin.top);
      event.preventDefault();
    });
    dragHandle.addEventListener('pointermove',event=>{
      if(!dragged||event.pointerId!==dragPointer)return;
      positionDraggedChat(dragOrigin.left+event.clientX-dragOrigin.x,
        dragOrigin.top+event.clientY-dragOrigin.y);
    });
    const endDrag=event=>{
      if(!dragged||event.pointerId!==dragPointer)return;
      dragged=false;dragPointer=null;dragOrigin=null;
      panel.classList.remove('chat-dragging');
    };
    dragHandle.addEventListener('pointerup',endDrag);
    dragHandle.addEventListener('pointercancel',endDrag);
    // Preserve the chosen chat location across mobile orientation changes,
    // window resizing and fullscreen, but clamp it within the game frame.
    const resizePositionChat=()=>{
      positionChat();
      if(panel.classList.contains('chat-is-dragged')){
        const x=parseFloat(panel.style.getPropertyValue('--chat-drag-left'))||8;
        const y=parseFloat(panel.style.getPropertyValue('--chat-drag-top'))||8;
        positionDraggedChat(x,y);
      }
    };
    window.addEventListener('resize',resizePositionChat,{passive:true});
    document.addEventListener('fullscreenchange',resizePositionChat);
    if(typeof ResizeObserver!=='undefined'){
      const observer=new ResizeObserver(positionChat);
      observer.observe($('#gameWrapper'));
      observer.observe($('.game-shell'));
    }
    requestAnimationFrame(positionChat);
    const clear=()=>{
      messages=[];chatBubbles.clear();feedback.textContent='';input.value='';render();
    };
    const render=()=>{
      const nearBottom=log.scrollHeight-log.scrollTop-log.clientHeight<35;
      log.replaceChildren();
      if(!messages.length){
        const empty=document.createElement('p');
        empty.className='chat-placeholder';
        empty.textContent='Chat with your teammates in this room.';
        log.appendChild(empty);
      }
      for(const message of messages){
        const item=document.createElement('div');
        item.className='chat-item'+(message.playerId===0?' chat-countdown':'')+
          (message.playerId>0&&message.playerId===roomPlayerId?' is-self':'');
        const author=document.createElement('span');
        author.className='chat-author';
        author.textContent=message.name+(message.playerId>0&&message.playerId===roomPlayerId?' (you)':'');
        const body=document.createElement('span');
        body.className='chat-text';
        body.textContent=message.text;
        item.append(author,body);log.appendChild(item);
      }
      if(nearBottom)log.scrollTop=log.scrollHeight;
    };
    const validMessage=m=>m&&Number.isInteger(m.id)&&
      Number.isInteger(m.playerId)&&typeof m.name==='string'&&
      typeof m.text==='string'&&m.text.length<=240;
    const receive=message=>{
      if(!validMessage(message)||messages.some(m=>m.id===message.id))return;
      messages.push(message);
      // Show the first five words only; full text remains in the chat log.
      const words=message.text.trim().split(/\s+/).filter(Boolean);
      if(words.length&&message.playerId>=1&&message.playerId<=5){
        const text=words.slice(0,5).map(word=>word.slice(0,24)).join(' ')+
          (words.length>5?'…':'');
        chatBubbles.set(message.playerId,{text,until:performance.now()+CHAT_BUBBLE_MS});
      }
      if(messages.length>50)messages.shift();
      render();
    };
    const send=(text,quick=false)=>{
      const value=String(text||'').replace(/\s+/g,' ').trim();
      if(!value||value.length>240||roomRole==='none')return;
      if(roomSocket?.readyState!==WebSocket.OPEN){
        feedback.textContent='Not connected. Reconnecting…';return;
      }
      feedback.textContent='';
      sendRoom({type:'chat',text:value,quick});
      input.value='';
    };
    form.addEventListener('submit',e=>{e.preventDefault();send(input.value);});
    for(const button of panel.querySelectorAll('[data-quick-chat]')){
      button.addEventListener('click',()=>send(button.dataset.quickChat,true));
    }
    input.addEventListener('focus',()=>{
      moveHeld={up:false,down:false,left:false,right:false};
      if(roomRole!=='none')sendRoom(guestInputPacket());
    });
    return {
      clear,
      history:entries=>{
        messages=Array.isArray(entries)?entries.filter(validMessage).slice(-50):[];
        feedback.textContent='';render();
        log.scrollTop=log.scrollHeight;
      },
      receive,
      error:text=>{feedback.textContent=String(text||'Please slow down.').slice(0,120)}
    };
  }
  function connectRoom(){
    const chat=setupRoomChat();
    const status=$('#roomStatus'),invite=$('#roomInvite'),
      create=$('#createRoom'),join=$('#joinRoom'),code=$('#joinRoomCode'),
      roomName=$('#roomName'),directory=$('#roomList'),roomBrowser=$('#roomBrowser'),
      myRoomCard=$('#myRoomCard'),roomCountLabel=$('#roomCount'),
      nicknameInput=$('#playerNickname'),lobbyClass=$('#lobbyClass'),
      rosterCountLabel=$('#rosterCount');
    nicknameInput.value=localStorage.getItem('lastLightNickname')||'';
    let savedPlayers=[];
    const SESSION_KEY='lastLightPlayerSession';
    let reconnectAttempts=0,reconnectTimer=null;
    let invited=new URLSearchParams(location.search).get('room');
    const readSession=()=>{
      try{
        const value=JSON.parse(sessionStorage.getItem(SESSION_KEY)||'null');
        return value&&/^[0-9A-F]{6}$/.test(value.code)&&
          /^[0-9a-f]{64}$/.test(value.token)?value:null;
      }catch{return null;}
    };
    const saveSession=(code,token)=>{
      if(/^[0-9A-F]{6}$/.test(code)&&/^[0-9a-f]{64}$/.test(token))
        sessionStorage.setItem(SESSION_KEY,JSON.stringify({code,token}));
    };
    const clearSession=()=>sessionStorage.removeItem(SESSION_KEY);
    const nameForServer=()=>nicknameInput.value.trim().slice(0,20);
    const joinRequest=code=>sendRoom({type:'join',code,nickname:nameForServer()});
    // Public ranking data is read-only; build DOM nodes with textContent so
    // player-submitted nicknames can never render as HTML.
    let leaderboardCategory='solo',leaderboardRequest=0;
    const LEADERBOARD_BADGES={
      ward:'Ward Escape',engine:'Copper Survivor',signal:'Last Light',white_room:'White Room Survivor',
      solo:'Lone Survivor',team:'Together Through Darkness',
      alive:'Everyone Made It',
      role_scout:'First Responder',role_medic:'Lifeline',
      role_invisibler:'Unseen Survivor',role_teleporter:'Beyond the Walls',
      role_illusioner:'Master of Deception',role_rewinder:'Timekeeper',
      role_anchor:'Unbreakable',role_symbiote:'One With the Team'
    };
    const setLeaderboardCategory=category=>{
      if(!['solo','team'].includes(category))return;
      leaderboardCategory=category;
      for(const [id,option] of [['leaderboardSolo','solo'],['leaderboardTeam','team']]){
        const button=$('#'+id);
        button.classList.toggle('active',category===option);
        button.setAttribute('aria-pressed',String(category===option));
      }
      void loadLeaderboard();
    };
    const loadLeaderboard=async()=>{
      const root=$('#leaderboardEntries'),request=++leaderboardRequest;
      if(!root)return;
      try{
        const response=await fetch('/api/leaderboard?category='+leaderboardCategory,
          {cache:'no-store'});
        if(!response.ok)throw Error('Records database unavailable');
        const data=await response.json();
        if(request!==leaderboardRequest)return;
        root.replaceChildren();
        if(!Array.isArray(data.entries)||!data.entries.length){
          const empty=document.createElement('p');empty.className='room-empty';
          empty.textContent='No verified '+(leaderboardCategory==='solo'?'solo':'team')+
            ' full-game victories yet. Be the first!';
          root.appendChild(empty);return;
        }
        for(const entry of data.entries){
          const row=document.createElement('div');row.className='leaderboard-entry';
          const rank=document.createElement('strong');
          rank.textContent='#'+String(entry.rank||'?');
          const team=document.createElement('div');
          const name=document.createElement('strong');
          name.textContent=String(entry.roomName||'Survivors');
          const players=Array.isArray(entry.players)?entry.players:[];
          const details=document.createElement('span');
          details.textContent=players.map(p=>
            String(p.nickname||'Survivor')+' ('+
            String(p.role||'scout').replace(/^./,c=>c.toUpperCase())+')'
          ).join(' · ');
          team.append(name,details);
          const badgeRow=document.createElement('div');
          badgeRow.className='leaderboard-achievements';
          for(const achievement of Array.isArray(entry.achievements)?entry.achievements:[]){
            const title=LEADERBOARD_BADGES[achievement?.id];
            if(!title)continue;
            const badge=document.createElement('span');
            badge.textContent='★ '+title;
            badgeRow.appendChild(badge);
          }
          if(badgeRow.childElementCount)team.appendChild(badgeRow);
          const time=document.createElement('b');
          const seconds=Math.max(0,Math.floor(Number(entry.seconds)||0));
          time.textContent=String(Math.floor(seconds/3600)).padStart(2,'0')+':'+
            String(Math.floor(seconds/60)%60).padStart(2,'0')+':'+
            String(seconds%60).padStart(2,'0');
          row.append(rank,team,time);root.appendChild(row);
        }
      }catch{
        if(request!==leaderboardRequest)return;
        root.replaceChildren();
        const error=document.createElement('p');error.className='room-empty';
        error.textContent='Rankings are unavailable until the results database is connected.';
        root.appendChild(error);
      }
    };
    $('#leaderboardSolo')?.addEventListener('click',()=>setLeaderboardCategory('solo'));
    $('#leaderboardTeam')?.addEventListener('click',()=>setLeaderboardCategory('team'));
    $('#refreshLeaderboard')?.addEventListener('click',loadLeaderboard);
    void loadLeaderboard();
    const PROGRESS_KEY='lastLightProgressV1';
    // A legacy record predates PostgreSQL profile synchronization. Back up
    // this browser's original history once, without treating it as verified.
    let pendingLegacyImport=null,legacyImportAttempted=false;
    const PROFILE_KEY_STORAGE='lastLightRecoveryKeyV1';
    const recoveryInput=$('#profileRecoveryKey'),syncStatus=$('#profileSyncStatus');
    const validRecoveryKey=key=>typeof key==='string'&&/^[a-f0-9]{64}$/.test(key);
    const generateRecoveryKey=()=>{
      const bytes=new Uint8Array(32);
      crypto.getRandomValues(bytes);
      return [...bytes].map(b=>b.toString(16).padStart(2,'0')).join('');
    };
    let recoveryKey=(()=>{try{
      const saved=localStorage.getItem(PROFILE_KEY_STORAGE);
      if(validRecoveryKey(saved))return saved;
      const fresh=generateRecoveryKey();
      localStorage.setItem(PROFILE_KEY_STORAGE,fresh);return fresh;
    }catch{return generateRecoveryKey();}})();
    recoveryInput.value=recoveryKey;
    const syncProfile=()=>{
      if(roomSocket?.readyState===WebSocket.OPEN)
        sendRoom({type:'profile-key',key:recoveryKey});
    };
    const profileHistoryStatus=$('#profileHistoryStatus');
    const profileHistoryEntries=$('#profileHistoryEntries');
    const renderProfileHistory=data=>{
      profileHistoryEntries.replaceChildren();
      if(!data?.available){
        profileHistoryStatus.textContent='Match history is unavailable right now. Your profile will sync again when the server reconnects.';
        return;
      }
      const entries=Array.isArray(data.entries)?data.entries.slice(0,20):[];
      profileHistoryStatus.textContent=entries.length?
        entries.length+' recent '+(entries.length===1?'run':'runs')+' found.':
        'No match history yet. Complete a run to record it here.';
      for(const entry of entries){
        const card=document.createElement('article');card.className='profile-history-entry';
        const idRow=document.createElement('div');idRow.className='profile-history-id-row';
        const matchId=document.createElement('span');matchId.className='profile-history-id';
        matchId.textContent='MATCH ID: '+String(entry.matchId||'Unavailable');
        const details=document.createElement('div');
        const date=document.createElement('small');
        const stamp=new Date(entry.completedAt);
        date.textContent=(Number.isNaN(stamp.getTime())?'Recorded match':stamp.toLocaleString())+
          ' · '+(entry.partySize>1?'TEAM':'SOLO')+' · '+String(entry.role||'scout').toUpperCase();
        const floors=Math.max(0,Number(entry.floorsCleared)||0);
        const stage=floors>=13?'STAGE 4 · THE WHITE ROOM':floors>=8?'STAGE 3 · THE LOST SIGNAL':floors>=4?'STAGE 2 · THE COPPER ENGINE':'STAGE 1 · THE HOLLOW WARD';
        const duration=Math.max(0,Math.floor(Number(entry.elapsedSeconds)||0));
        const time=Math.floor(duration/60)+'m '+String(duration%60).padStart(2,'0')+'s';
        const progress=document.createElement('small');
        progress.textContent=stage+' · '+floors+' floors cleared · '+time;
        details.append(date,progress);
        const result=document.createElement('span');
        result.className='profile-history-result '+(entry.outcome||'incomplete');
        result.textContent=entry.outcome==='victory'?'VICTORY':entry.outcome==='dead'?'DEATH':'ABANDONED';
        idRow.append(matchId,result);
        card.append(idRow,details);profileHistoryEntries.appendChild(card);
      }
    };
    document.querySelectorAll('[data-profile-view]').forEach(button=>
      button.addEventListener('click',()=>{
        const view=button.dataset.profileView;
        document.querySelectorAll('[data-profile-view]').forEach(tab=>{
          const active=tab===button;tab.classList.toggle('active',active);
          tab.setAttribute('aria-selected',String(active));
        });
        $('#profileHistoryView').hidden=view!=='history';
        $('#profileAccountView').hidden=view!=='account';
      }));
    $('#copyProfileKey').addEventListener('click',async()=>{
      try{
        await navigator.clipboard.writeText(recoveryKey);
        syncStatus.textContent='Recovery key copied. Keep it secret!';
      }catch{syncStatus.textContent='Unable to copy automatically. Select and copy your key.';}
    });
    $('#restoreProfileKey').addEventListener('click',()=>{
      if(roomRole!=='none'){
        syncStatus.textContent='Leave the current room before changing profiles.';
        recoveryInput.value=recoveryKey;return;
      }
      const key=recoveryInput.value.trim().toLowerCase();
      if(!validRecoveryKey(key)){
        syncStatus.textContent='Enter a valid 64-character recovery key.';return;
      }
      if(key===recoveryKey){syncProfile();return;}
      recoveryKey=key;
      pendingLegacyImport=null;legacyImportAttempted=true;
      try{localStorage.setItem(PROFILE_KEY_STORAGE,key);
          localStorage.removeItem(PROGRESS_KEY);}catch{}
      renderProgress();syncStatus.textContent='Restoring profile from server…';
      syncProfile();
    });
    const ACHIEVEMENTS={
      ward:{name:'Ward Escape',icon:'✦',description:'Clear Stage 1'},
      engine:{name:'Copper Survivor',icon:'⚙',description:'Clear Stage 2'},
      signal:{name:'The Lost Signal',icon:'★',description:'Clear Stage 3'},
      white_room:{name:'White Room Survivor',icon:'◇',description:'Clear Stage 4'},
      solo:{name:'Lone Survivor',icon:'♟',description:'Complete the full game alone'},
      team:{name:'Together Through Darkness',icon:'✧',description:'Complete the full game with a team'},
      alive:{name:'Everyone Made It',icon:'♥',description:'Finish with every teammate alive'},
      role_scout:{name:'First Responder',icon:'◎',description:'Complete the full game as Scout'},
      role_medic:{name:'Lifeline',icon:'✚',description:'Complete the full game as Medic'},
      role_invisibler:{name:'Unseen Survivor',icon:'◌',description:'Complete the full game as Invisibler'},
      role_teleporter:{name:'Beyond the Walls',icon:'✧',description:'Complete the full game as Teleporter'},
      role_illusioner:{name:'Master of Deception',icon:'◈',description:'Complete the full game as Illusioner'},
      role_rewinder:{name:'Timekeeper',icon:'↶',description:'Complete the full game as Rewinder'},
      role_anchor:{name:'Unbreakable',icon:'⌖',description:'Complete the full game as Anchor'},
      role_symbiote:{name:'One With the Team',icon:'✿',description:'Complete the full game as Symbiote'}
    };
    const unlockQueue=[];
    let unlockTimer=null;
    function showNextAchievement(){
      const host=$('#achievementNotifications');
      if(!host)return;
      if(!unlockQueue.length){host.replaceChildren();unlockTimer=null;return;}
      const id=unlockQueue.shift(),info=ACHIEVEMENTS[id];
      if(!info){showNextAchievement();return;}
      host.replaceChildren();
      const card=document.createElement('div');card.className='achievement-unlock-card';
      const icon=document.createElement('span');icon.className='achievement-unlock-icon';
      icon.textContent=info.icon;icon.setAttribute('aria-hidden','true');
      const description=document.createElement('div');
      const label=document.createElement('span');label.textContent='ACHIEVEMENT UNLOCKED';
      const heading=document.createElement('strong');heading.textContent=info.name;
      const detail=document.createElement('small');detail.textContent=info.description;
      description.append(label,heading,detail);card.append(icon,description);
      host.appendChild(card);
      unlockTimer=setTimeout(showNextAchievement,3900);
    }
    function announceAchievements(ids){
      const valid=[...new Set(ids)].filter(id=>Object.hasOwn(ACHIEVEMENTS,id));
      unlockQueue.push(...valid);
      if(!unlockTimer&&valid.length)showNextAchievement();
    }
    const readProgress=()=>{
      try{
        const saved=JSON.parse(localStorage.getItem(PROGRESS_KEY)||'null');
        return saved&&typeof saved==='object'?saved:{runs:0,bestFloors:0,bestTime:null,badges:[]};
      }catch{return {runs:0,bestFloors:0,bestTime:null,badges:[]};}
    };
    const renderProgress=()=>{
      const progress=readProgress();
      const count=Number(progress.runs)||0,best=Number(progress.bestFloors)||0;
      const gallery=$('#myAchievements');
      gallery.replaceChildren();
      const earned=new Set(Array.isArray(progress.badges)?progress.badges:[]);
      let unlocked=0;
      for(const [id,info] of Object.entries(ACHIEVEMENTS)){
        const isUnlocked=earned.has(id);
        if(isUnlocked)unlocked++;
        const tile=document.createElement('article');
        tile.className='achievement-tile '+(isUnlocked?'is-unlocked':'is-locked');
        const glyph=document.createElement('span');glyph.className='achievement-glyph';
        glyph.textContent=isUnlocked?info.icon:'🔒';
        glyph.setAttribute('aria-hidden','true');
        const body=document.createElement('div');
        const name=document.createElement('strong');name.textContent=info.name;
        const detail=document.createElement('span');detail.textContent=info.description;
        const state=document.createElement('small');state.textContent=isUnlocked?'UNLOCKED':'LOCKED';
        body.append(name,detail,state);tile.append(glyph,body);
        tile.setAttribute('aria-label',info.name+', '+(isUnlocked?'unlocked':'locked')+'. '+info.description);
        gallery.appendChild(tile);
      }
      $('#achievementCount').textContent=unlocked+' / '+Object.keys(ACHIEVEMENTS).length+' unlocked';
    };
    const recordFloorProgress=result=>{
      if(!result||result.eligible!==true||
         !Number.isInteger(result.floorsCleared)||
         result.floorsCleared<1||result.floorsCleared>12)return;
      const current=readProgress();
      const badgeIds=(Array.isArray(result.achievements)?result.achievements:[])
        .map(b=>b.id).filter(id=>ACHIEVEMENTS[id]);
      const next={
        runs:Math.max(0,Number(current.runs)||0),
        bestFloors:Math.max(Number(current.bestFloors)||0,result.floorsCleared),
        bestTime:current.bestTime==null?null:current.bestTime,
        badges:[...new Set([...(current.badges||[]),...badgeIds])]
      };
      try{localStorage.setItem(PROGRESS_KEY,JSON.stringify(next));}catch{}
      renderProgress();
      const unlocked=badgeIds.filter(id=>!(current.badges||[]).includes(id));
      if(unlocked.length)announceAchievements(unlocked);
    };
    const recordProgress=result=>{
      if(!result||!Number.isFinite(result.floorsCleared))return;
      if(result.eligible!==true)return;
      const current=readProgress(),won=result.outcome==='victory'&&result.floorsCleared===13;
      const seconds=Number(result.elapsedSeconds);
      const bestTime=won&&Number.isFinite(seconds)&&seconds>0?
        (current.bestTime==null?seconds:Math.min(current.bestTime,seconds)):
        current.bestTime;
      const badgeIds=(result.achievements||[]).map(b=>b.id).filter(id=>ACHIEVEMENTS[id]);
      const next={
        runs:Math.max(0,Number(current.runs)||0)+1,
        bestFloors:Math.max(Number(current.bestFloors)||0,result.floorsCleared),
        bestTime,badges:[...new Set([...(current.badges||[]),...badgeIds])]
      };
      try{localStorage.setItem(PROGRESS_KEY,JSON.stringify(next));}catch{}
      renderProgress();
      const newBadges=badgeIds.filter(id=>!(current.badges||[]).includes(id));
      if(newBadges.length)announceAchievements(newBadges);
      void loadLeaderboard();
    };
    const existingLocal=readProgress();
    if((Number(existingLocal.runs)||0)>0||
       (Number(existingLocal.bestFloors)||0)>0||
       existingLocal.bestTime!=null||
       (Array.isArray(existingLocal.badges)&&existingLocal.badges.length))
      pendingLegacyImport=existingLocal;
    renderProgress();
    const renderRoster=players=>{
      savedPlayers=players;
      roomIdentity=new Map(players.map(person=>[person.id,person]));
      // Only show classes currently represented by a room participant.
      for(const [role,countId] of [
        ['scout','scoutCount'],['medic','medicCount'],
        ['invisibler','invisiblerCount'],['teleporter','teleporterCount'],
        ['illusioner','illusionerCount'],['rewinder','rewinderCount'],
        ['anchor','anchorCount'],['symbiote','symbioteCount']
      ]){
        const count=players.filter(person=>person.role===role).length;
        const label=$('#'+countId);
        label.textContent=String(count);
        label.closest('.class-summary-item').hidden=count===0;
      }
      $('#rosterCount').textContent=players.length+' / 5 players';
    };
    nicknameInput.addEventListener('change',()=>{
      nicknameInput.value=nameForServer();
      localStorage.setItem('lastLightNickname',nicknameInput.value);
      if(roomRole!=='none')sendRoom({type:'profile',nickname:nicknameInput.value});
    });
    nicknameInput.addEventListener('blur',()=>{
      if(roomRole!=='none'){
        nicknameInput.value=nameForServer();
        sessionStorage.setItem('lastLightNickname',nicknameInput.value);
        sendRoom({type:'profile',nickname:nicknameInput.value});
      }
    });
    lobbyClass.addEventListener('change',()=>{
      if(!['menu','dead','victory'].includes(state)){
        lobbyClass.value=classChoice;return;
      }
      classChoice=validRole(lobbyClass.value);
      refreshRoleSelection();
      if(roomRole!=='none'&&roomRole!=='spectator')sendRoom({type:'role',role:classChoice});
    });
    const setJoined=joined=>{
      // A host still needs to browse other active rooms. Keep the directory
      // visible; only hide room creation / code-entry while already joined.
      roomBrowser.hidden=false;
      roomBrowser.classList.toggle('has-active-room',joined);
      myRoomCard.hidden=!joined;
      $('#leaveRoom').disabled=!joined;
      $('#returnToGame').disabled=!joined;
      create.disabled=joined;
      join.disabled=joined;
      code.disabled=joined;
      // Refresh labels such as YOUR ROOM and JOIN (after leaving).
      if(joined)renderRoster(savedPlayers);
      else{renderRoster([]);}
      sendRoom({type:'list'});
    };
    const drawRooms=rooms=>{
      directory.replaceChildren();
      roomCountLabel.textContent=rooms.length+' '+(rooms.length===1?'room':'rooms');
      // Our room already has its pinned card above the list: never duplicate it.
      const others=rooms.filter(entry=>!(roomRole!=='none'&&entry.code===code.value));
      if(!others.length){
        const p=document.createElement('p');
        p.className='room-empty';
        p.textContent=roomRole!=='none'?'No other rooms available.':'No rooms yet. Create one and invite your friends!';
        directory.appendChild(p);return;
      }
      for(const entry of others){
        const card=document.createElement('div');
        card.className='room-entry';
        const description=document.createElement('div');
        description.className='room-description';
        const title=document.createElement('strong');
        title.textContent=entry.name||'Hollow Ward';
        const metadata=document.createElement('span');
        metadata.textContent=entry.code+' · '+entry.players+' / 5 players · '+
          (entry.status==='waiting'?'Waiting for players':'In progress');
        description.append(title,metadata);
        const button=document.createElement('button');
        button.type='button';
        button.textContent=!entry.joinable?'Full':roomRole!=='none'?'Leave to join':entry.spectatorOnly?'Watch room':'Join room';
        button.disabled=!entry.joinable||roomRole!=='none';
        button.title=roomRole!=='none'?'Leave your current room before joining another':'';
        button.addEventListener('click',()=>joinRequest(entry.code));
        card.append(description,button);directory.appendChild(card);
      }
    };
    const connectSocket=()=>{
      if(reconnectTimer){clearTimeout(reconnectTimer);reconnectTimer=null;}
      const socket=new WebSocket((location.protocol==='https:'?'wss://':'ws://')+location.host);
      roomSocket=socket;
    socket.addEventListener('open',()=>{
      if(socket!==roomSocket)return;
      reconnectAttempts=0;
      snapshotWindowStart=0;snapshotWindowCount=0;snapshotRate=null;
      lastSnapshotArrival=0;maxSnapshotGap=0;reportedSnapshotGap=0;
      visualSnapshots=[];resetLocalPrediction(null);
      showNetworkStatus();
      sendRoom({type:'list'});sendRoom({type:'ping',at:performance.now()});
      syncProfile();
      const saved=readSession();
      if(saved){
        status.textContent='Restoring your last room and character…';
        sendRoom({type:'resume',code:saved.code,token:saved.token});
      }else if(spectatorReconnectCode){
        joinRequest(spectatorReconnectCode);
      }else if(invited&&/^[0-9A-F]{6}$/i.test(invited)){
        joinRequest(invited.toUpperCase());
        invited=null;
      }else{
        status.textContent='Connected · Choose an available room or create one.';
      }
    });
    socket.addEventListener('close',()=>{
      if(socket!==roomSocket)return;
      status.textContent='Connection interrupted. Reconnecting automatically…';
      remotePingMs=null;snapshotRate=null;lastSnapshotArrival=0;
      snapshotWindowStart=0;snapshotWindowCount=0;reportedSnapshotGap=0;
      visualSnapshots=[];resetLocalPrediction(null);
      showNetworkStatus();
      $('#gameRoomCount').textContent='RECONNECTING…';
      const delay=Math.min(8000,600*Math.pow(2,Math.min(4,reconnectAttempts++)));
      reconnectTimer=setTimeout(connectSocket,delay);
    });
    socket.addEventListener('message',event=>{
      if(socket!==roomSocket)return;
      const handlerStartedAt=performance.now();
      const payloadBytes=typeof event.data==='string'?event.data.length:0;
      let parseMs=0;
      let m;try{
        const parseStartedAt=performance.now();
        m=JSON.parse(event.data);
        parseMs=performance.now()-parseStartedAt;
      }catch{return;}
      clientSchedulingDiagnostics.messageCount++;
      clientSchedulingDiagnostics.messageParseTotal+=parseMs;
      clientSchedulingDiagnostics.messageParseMax=Math.max(clientSchedulingDiagnostics.messageParseMax,parseMs);
      if(m.type==='snapshot')clientSchedulingDiagnostics.snapshotPayloadBytes+=payloadBytes;
      if(m.type==='snapshot'&&roomRole!=='none'){
        const now=performance.now();
        if(!snapshotWindowStart)snapshotWindowStart=now;
        if(lastSnapshotArrival)maxSnapshotGap=Math.max(maxSnapshotGap,now-lastSnapshotArrival);
        lastSnapshotArrival=now;
        snapshotWindowCount++;
        const windowMs=now-snapshotWindowStart;
        if(windowMs>=2000){
          snapshotRate=snapshotWindowCount*1000/windowMs;
          reportedSnapshotGap=maxSnapshotGap;
          snapshotWindowStart=now;snapshotWindowCount=0;maxSnapshotGap=0;
          showNetworkStatus();
        }
      }
      if(m.type==='pong'&&typeof m.at==='number'){
        const ms=Math.max(0,performance.now()-m.at);
        remotePingMs=remotePingMs===null?ms:remotePingMs*.72+ms*.28;
        showNetworkStatus();
      }
      if(m.type==='error')status.textContent=m.message;
      if(m.type==='chat-history')chat.history(m.messages);
      if(m.type==='chat-message')chat.receive(m.message);
      if(m.type==='chat-error')chat.error(m.message);
      if(m.type==='resume-error'){
        const previousSession=readSession();
        chat.clear();clearSession();spectatorReconnectCode=null;roomRole='none';roomPlayerId=0;roomCount=0;
        setJoined(false);state='menu';showPage('lobby',true);
        status.textContent=m.message+'. Rejoining as spectator if the match has started.';
        // An expired playing slot cannot be reclaimed. The server will admit
        // the visitor as a viewer, never create a replacement player mid-run.
        if(previousSession?.code)joinRequest(previousSession.code);
      }
      if(m.type==='floor-progress')recordFloorProgress(m);
      if(m.type==='match-result'&&m.result)recordProgress(m.result);
      if(m.type==='profile-history')renderProfileHistory(m);
      if(m.type==='profile-data'){
        const cloud=m.progress||{runs:0,bestFloors:0,bestTime:null,badges:[]};
        if(m.available&&!legacyImportAttempted&&pendingLegacyImport&&!m.legacyProgress){
          legacyImportAttempted=true;
          syncStatus.textContent='Backing up earlier browser progress…';
          sendRoom({type:'profile-import-legacy',progress:pendingLegacyImport});
        }else{
          syncStatus.textContent=!m.available?
            'Cloud records unavailable — progress stays on this browser.':
            m.legacyProgress?
            'Profile synchronized. Earlier browser history restored (unverified).':
            'Profile synchronized with PostgreSQL.';
        }
        if(m.available){
          const local=readProgress(),legacy=m.legacyProgress||{};
          const sources=[local,cloud,legacy];
          const times=sources.map(p=>p.bestTime)
            .filter(v=>v!==null&&v!==undefined&&Number.isFinite(Number(v))&&Number(v)>0)
            .map(Number);
          const next={
            runs:Math.max(0,...sources.map(p=>Number(p.runs)||0)),
            bestFloors:Math.max(0,...sources.map(p=>Number(p.bestFloors)||0)),
            bestTime:times.length?Math.min(...times):null,
            badges:[...new Set(sources.flatMap(p=>Array.isArray(p.badges)?p.badges:[]))]
          };
          try{localStorage.setItem(PROGRESS_KEY,JSON.stringify(next));}catch{}
          renderProgress();
        }
      }
      if(m.type==='profile-error')syncStatus.textContent=String(m.message||'Profile unavailable.');
      if(m.type==='rooms'&&Array.isArray(m.rooms))drawRooms(m.rooms);
      if(m.type==='joined'){
        chat.clear();roomPlayerId=m.id;roomRole=m.host?'host':'guest';roomCount=1;
        if(m.reconnectToken)saveSession(m.code,m.reconnectToken);
        code.value=m.code;showNetworkStatus();
        if(m.resumed&&typeof m.nickname==='string')nicknameInput.value=m.nickname;
        nicknameInput.value=nicknameInput.value.trim().slice(0,20);
        sessionStorage.setItem('lastLightNickname',nicknameInput.value);
        const url=new URL(location.origin);
        url.pathname='/play';url.searchParams.set('room',m.code);
        invite.textContent='ROOM '+m.code+' · Invite link: '+url.href;
        $('#currentRoomName').textContent=(m.name||'Hollow Ward')+' · ROOM '+m.code;
        setJoined(true);showPage('play');
        sendRoom({type:'list'});
        status.textContent=m.resumed?'Reconnected to your original character.':
          m.host?'Room created. Press START GAME to begin!':'Room joined. Waiting for host.';
        // The browser requires a gesture for audio; don't initialize it during
        // an unsolicited network message. The player can enable it by clicking.
        if(!m.resumed)sendRoom({type:'role',role:classChoice});
        if(roomRole==='guest'&&!m.resumed)
          setOverlay('JOINED THE WARD','Waiting for the room host to start.','WAIT FOR HOST');
      }else if(m.type==='spectator-joined'){
        chat.clear();clearSession();
        roomRole='spectator';roomPlayerId=0;spectatorReconnectCode=m.code;
        guestPreviousHP=null;spectatorSlot=null;spectatorStickLatch=false;
        code.value=m.code;
        $('#currentRoomName').textContent=(m.name||'Hollow Ward')+' · ROOM '+m.code;
        invite.textContent='ROOM '+m.code+' · Spectator view';
        setJoined(true);showPage('play');showNetworkStatus();
        status.textContent='Watching live match · Arrows / joystick switch views.';
        sendRoom({type:'list'});
      }else if(m.type==='roster'&&(roomPlayerId||roomRole==='spectator')){
        roomCount=m.count;
        if(roomRole!=='spectator')roomRole=m.hostId===roomPlayerId?'host':'guest';
        if(Array.isArray(m.players))renderRoster(m.players);
        showNetworkStatus();
        status.textContent=roomCount+' / 5 players connected'+
          (roomRole==='host'?' · You are the host':roomRole==='spectator'?' · Spectating':'');
        $('#gameRoomCount').textContent=roomCount+' / 5 SURVIVORS';
        $('#hudRoomName').textContent=$('#gameRoomName').textContent;
        $('#hudRoomCount').textContent=$('#gameRoomCount').textContent;
        lobbyClass.disabled=roomRole==='spectator'||!['menu','dead','victory'].includes(state);
        if(roomRole!=='spectator'&&state==='menu'){
          ui.button.firstChild.textContent=roomRole==='host'?'START GAME ':'WAIT FOR HOST ';
        }else if(roomRole!=='spectator'&&state==='leveldone'){
          ui.button.firstChild.textContent=roomRole==='host'?
            (levelIndex===STAGE_ONE_FLOORS-1?'ENTER STAGE TWO ':levelIndex===STAGE_ONE_FLOORS+STAGE_TWO_FLOORS-1?'ENTER STAGE THREE ':levelIndex===STAGE_ONE_FLOORS+STAGE_TWO_FLOORS+STAGE_THREE_FLOORS-1?'ENTER STAGE FOUR ':'ENTER NEXT FLOOR '):
            'WAIT FOR HOST ';
        }
      }else if(m.type==='left'){
        chat.clear();clearSession();spectatorReconnectCode=null;roomRole='none';roomPlayerId=0;roomCount=0;
        guestPlayer=null;remotePlayers=[];
        lastLevel=-1;guestPreviousHP=null;
        setJoined(false);
        status.textContent='You left the room. Join another or create your own.';
        invite.textContent='';
        showPage('lobby',true);
        state='menu';
        setOverlay('THE HOLLOW WARD','Choose a room to play with your team.','START GAME');
        showNetworkStatus();sendRoom({type:'list'});
      }else if(m.type==='snapshot'&&roomRole!=='none')applySnapshot(m.snapshot);
      const handlerMs=performance.now()-handlerStartedAt;
      clientSchedulingDiagnostics.messageHandlerTotal+=handlerMs;
      clientSchedulingDiagnostics.messageHandlerMax=Math.max(clientSchedulingDiagnostics.messageHandlerMax,handlerMs);
    });
    };
    connectSocket();
    create.addEventListener('click',()=>{
      if(roomRole!=='none')return;
      unlockGameAudio();
      sendRoom({type:'create',name:roomName.value.trim()||'Hollow Ward',
        nickname:nameForServer()});
    });
    join.addEventListener('click',()=>{
      unlockGameAudio();
      const value=code.value.trim().toUpperCase();
      if(!/^[0-9A-F]{6}$/.test(value)){
        status.textContent='Enter a valid six-character room code.';return;
      }
      joinRequest(value);
    });
    $('#refreshRooms').addEventListener('click',()=>sendRoom({type:'list'}));
    $('#leaveRoom').addEventListener('click',()=>{clearSession();spectatorReconnectCode=null;sendRoom({type:'leave'});});
    $('#leaveGameRoom').addEventListener('click',()=>{clearSession();spectatorReconnectCode=null;sendRoom({type:'leave'});});
    $('#enterLobby').addEventListener('click',()=>showPage('lobby'));
    document.querySelectorAll('[data-open-page]').forEach(button=>
      button.addEventListener('click',()=>{
        if(button.dataset.openPage==='news')openNewsBulletin();
        else if(button.dataset.openPage!=='analytics'){
          showPage(button.dataset.openPage);
          if(button.dataset.openPage==='profile'&&roomSocket?.readyState===WebSocket.OPEN)
            sendRoom({type:'profile-history'});
        }
      }));
    document.querySelectorAll('[data-close-news]').forEach(button=>
      button.addEventListener('click',closeNewsBulletin));
    document.querySelectorAll('[data-news-view]').forEach(button=>
      button.addEventListener('click',()=>setNewsBulletinView(button.dataset.newsView)));
    document.querySelectorAll('[data-back-home]').forEach(button=>
      button.addEventListener('click',()=>showPage('home')));
    $('#backToLobby').addEventListener('click',()=>showPage('lobby'));
    $('#returnToGame').addEventListener('click',()=>{unlockGameAudio();showPage('play');});
    // Room cards and invitation links may join directly without using the
    // Join by Code button. Unlock sound on their actual click gesture too.
    directory.addEventListener('click',event=>{
      if(event.target.closest('button'))unlockGameAudio();
    });
    // Direct invite/reconnect visitors can unlock sound with their first
    // in-game input. Do not attempt autoplay on unsolicited socket messages.
    document.addEventListener('pointerdown',()=>{
      if(activePage==='play'&&!soundEnabled)unlockGameAudio();
    },{capture:true});
    window.addEventListener('popstate',()=>{
      showPage(location.pathname==='/play'?'play':new URLSearchParams(location.search).has('room')?'lobby':(['progression','leaderboard','profile','account'].includes(new URLSearchParams(location.search).get('view'))?new URLSearchParams(location.search).get('view'):'home'),false);
    });
    setJoined(false);
    showPage(location.pathname==='/play'?'play':new URLSearchParams(location.search).has('room')?'lobby':(['progression','leaderboard','profile','account'].includes(new URLSearchParams(location.search).get('view'))?new URLSearchParams(location.search).get('view'):'home'),false);
    if(activePage==='home')openNewsBulletinOnFirstEntry();
  }
  connectRoom();
  // Build the first level behind the menu so the player sees the environment before starting.
  buildLevel(0);requestAnimationFrame(tick);
  // Expose read-only diagnostics for smoke tests, not used by gameplay.
  // Read-only geometry diagnostic used by five-player browser regression tests.
  window.__lastLightPreviewIndicators=teammates=>getTeammateIndicators(teammates)
    .map(m=>({slot:m.slot,dead:m.dead,x:m.x,y:m.y,edge:m.edge,color:m.color}));
  window.__lastLightDiagnostics=()=>({state,roomPlayerId,roomRole,roomCount,visibleTeammates:remotePlayers.length,teammateIndicators:getTeammateIndicators().map(m=>({slot:m.slot,dead:m.dead,x:m.x,y:m.y,angle:m.angle,edge:m.edge})),level:levelIndex,mazeSize:[COLS,ROWS],floorTiles:cells.length,roomTiles:roomTiles.size,cores:cores.length,enemies:hollows.length,playerHP:player.hp,playerPosition:{x:player.x,y:player.y},allyPosition:guestPlayer?{x:guestPlayer.x,y:guestPlayer.y}:null,dashCooldown:player.dashCooldown,characterClass:classChoice,survivorRescued:survivor.rescued,abilityCooldown:player.abilityCooldown});
})();
