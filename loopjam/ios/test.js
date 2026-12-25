/* Nur für den Simulator-Test im Workflow, kommt nicht in die Store-Version. Schreibt Zeilen mit LJTEST ins Protokoll. */
addEventListener('load',()=>setTimeout(async()=>{
  const log=(n,v)=>console.log('LJTEST '+n+': '+v),t=async(n,f,ms=15000)=>{try{log(n,await Promise.race([f(),new Promise((_,no)=>setTimeout(()=>no(Error('Zeit abgelaufen')),ms))]))}catch(e){log(n,'FEHLER '+(e&&e.message||e))}};
  await t('groesse',async()=>innerWidth+'x'+innerHeight+' secure='+isSecureContext);
  await t('store',async()=>window.LJ_PLAY===1?'ok':'FEHLER LJ_PLAY fehlt');
  await t('ton',async()=>{ensureAudio();await new Promise(r=>setTimeout(r,1500));return ctx.state+' '+ctx.sampleRate+' session='+(navigator.audioSession&&navigator.audioSession.type)});
  await t('worklet',async()=>(await workletReady)?'ok':'FEHLER '+workletErr);
  await t('status',async()=>{const r=await fetch('samples/grand/36.mp3'),a=await r.arrayBuffer();return r.status+' ok='+r.ok+' '+a.byteLength+' Bytes'});
  await t('sample',async()=>{const b=await dec().decodeAudioData(await (await fetch('samples/grand/36.mp3')).arrayBuffer());return b.duration>0?'ok '+b.duration.toFixed(2)+'s':'FEHLER leer'});
  await t('instrumente',async()=>{const f=[];for(const k of Object.keys(SMAN)){needSet(k);await smpLoad[k];if(!SMP[k])f.push(k+' '+SMP.err)}return f.length?'FEHLER '+f.join(', '):'ok '+Object.keys(SMAN).length},90000);
  await t('drums',async()=>{const f=[];for(const k of ['80er','akustik','elektro','hiphop','lofi','techno','vintage']){needKit(k);await kbLoad[k];if(!KB[k])f.push(k)}return f.length?'FEHLER '+f.join(', '):'ok'},60000);
  await t('datenbank',()=>new Promise((ok,no)=>{const r=indexedDB.open('ljtest');r.onsuccess=()=>{r.result.close();ok('ok')};r.onerror=()=>no(r.error)}));
  // Verbindung zur Datenbank kappen, danach muss Speichern trotzdem gehen (Fehler vom 2026-12-25)
  await t('speichern',async()=>{let d0=null;const tx=IDBDatabase.prototype.transaction;IDBDatabase.prototype.transaction=function(...a){d0=this;return tx.apply(this,a)};const id='ljtest';await jtx('readwrite',s=>s.put({id,name:'a'}));d0.close();await jtx('readwrite',s=>s.put({id,name:'b'}));d0.close();const v=await jtx('readonly',s=>s.get(id));await jtx('readwrite',s=>s.delete(id));IDBDatabase.prototype.transaction=tx;return v&&v.name==='b'?'ok':'FEHLER '+JSON.stringify(v)});
  await t('mikro',async()=>(await enableMic())?'ok session='+(navigator.audioSession&&navigator.audioSession.type):'FEHLER');
  await t('plugin',async()=>{const P=Capacitor.Plugins.SaveFile;await P.begin({});await P.append({data:btoa('Hallo LoopJam')});return 'ok'});
  await t('kopfzeile',async()=>{const k=document.querySelector('.top');return (k.scrollWidth<=k.clientWidth+1?'ok ':'FEHLER ')+k.scrollWidth+'/'+k.clientWidth+' '+k.className});
  try{document.querySelectorAll('#tour,.tour').forEach(e=>e.remove())}catch(e){}
  log('fertig','ja');
  setTimeout(()=>nativeSave(Capacitor.Plugins.SaveFile,new Blob(['x'.repeat(2000000)]),'Mein Song.wav').then(v=>log('gespeichert',v),e=>log('gespeichert','FEHLER '+e.message)),14000);
},2500));
