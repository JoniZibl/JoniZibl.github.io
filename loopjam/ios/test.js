/* Nur für den Simulator-Test im Workflow, kommt nicht in die Store-Version. Schreibt Zeilen mit LJTEST ins Protokoll. */
addEventListener('load',()=>setTimeout(async()=>{
  const log=(n,v)=>console.log('LJTEST '+n+': '+v),t=async(n,f)=>{try{log(n,await Promise.race([f(),new Promise((_,no)=>setTimeout(()=>no(Error('Zeit abgelaufen')),15000))]))}catch(e){log(n,'FEHLER '+(e&&e.message||e))}};
  await t('groesse',async()=>innerWidth+'x'+innerHeight+' secure='+isSecureContext);
  await t('store',async()=>window.LJ_PLAY===1?'ok':'FEHLER LJ_PLAY fehlt');
  await t('ton',async()=>{ensureAudio();await new Promise(r=>setTimeout(r,1500));return ctx.state+' '+ctx.sampleRate+' session='+(navigator.audioSession&&navigator.audioSession.type)});
  await t('worklet',async()=>(await workletReady)?'ok':'FEHLER '+workletErr);
  await t('sample',async()=>{const l=await (await fetch('samples/LISTE')).text(),b=await ctx.decodeAudioData(await (await fetch('samples/'+l.trim())).arrayBuffer());return b.duration>0?'ok '+b.duration.toFixed(2)+'s':'FEHLER leer'});
  await t('datenbank',()=>new Promise((ok,no)=>{const r=indexedDB.open('ljtest');r.onsuccess=()=>{r.result.close();ok('ok')};r.onerror=()=>no(r.error)}));
  await t('mikro',async()=>(await enableMic())?'ok session='+(navigator.audioSession&&navigator.audioSession.type):'FEHLER');
  await t('plugin',async()=>{const P=Capacitor.Plugins.SaveFile;await P.begin({});await P.append({data:btoa('Hallo LoopJam')});return 'ok'});
  log('fertig','ja');
  setTimeout(()=>nativeSave(Capacitor.Plugins.SaveFile,new Blob(['x'.repeat(2000000)]),'Mein Song.wav').then(v=>log('gespeichert',v),e=>log('gespeichert','FEHLER '+e.message)),14000);
},2500));
