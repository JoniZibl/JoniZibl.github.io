# Loopaloo (früher LoopJam) – Übergabe für Claude Code

Loopaloo ist Jonnys Looper-Musik-App: eine Website für Handys im Querformat, die später eine Handy-App (APK) werden soll.
Live: https://jonizibl.github.io/loopjam/ (GitHub Pages, Branch `main`, dieser Ordner).

## Arbeitsweise (bitte einhalten)
- **Jede Änderung direkt veröffentlichen:** committen und auf `main` pushen. GitHub Pages baut dann automatisch, das dauert 1 bis 10 Minuten.
- **Versionslabel hochzählen** in `index.html` (Suche nach `Version 2026-`), damit Jonny am Handy sieht, ob die neue Version da ist. Das Label steht unter 💾 SPEICHERN.
- Antworten an Jonny auf Deutsch, kurz und ohne Fachjargon. Er testet am Handy.
- Vor dem Push testen, zum Beispiel mit Playwright in einem Handy-Viewport (667×375, `is_mobile`, `has_touch`). Touch-Gesten per CDP `Input.dispatchTouchEvent`. JS-Syntax mit `node --check` prüfen.

## Aufbau
- `index.html`: die ganze App in einer Datei (HTML, CSS und JS, rund 265 KB). Kein Build-Schritt.
- `samples/`: Instrument-Samples (mp3) aus tonejs-instruments (MIT). cgtr = FreePats Spanish Classical Guitar (CC0), egtr = Karoryfer Emily Guitar (CC0), wgtr = Karoryfer Shinyguitar akustisch (CC0). Lautstärke je Instrument: Tabelle TRIM (bei C4 gemessen, Ziel 0.16) - neue Instrumente dort eintragen. Echte Orchester-Aufnahmen (vlns, vla, vcs, vlnpz, cbpz, flt, clar, oboe, fhorn, trp, trb, harp2, mrmb, uprt) aus VSCO-2-CE (CC0; deren Notennamen liegen eine Oktave zu tief, Dateinamen sind schon korrigiert = echte MIDI-Nummer). grand = Salamander Grand Piano (Tonejs/audio, CC BY 3.0). Dazu: epiano, vibes, marimba, strings, choir, organ, nylon, musicbox aus FluidR3_GM (gleitz/midi-js-soundfonts, CC BY 3.0, Namensnennung steht in der App unter der Version). Dazu `samples/drums/<kit>/`: Drum-Kits aus Chris Wilsons web-audio-samples (über Tonejs/audio). Die Samples werden bei Bedarf nachgeladen.
- Design: Schrift Bungee, Palette `#FEF3E2` (paper), `#F4AE52` (bg/orange), `#D4621A` (pink/akzent), `#2A1A0E` (ink). Dicke Konturen, große Tasten, Querformat.

## Wichtige Systeme (Funktionsnamen zum Suchen)
- **Audio und Timing:** `ensureAudio`, Lookahead-Scheduler `tick()` (25 ms, 0,2 s Vorlauf), `timeOf`/`beatAt`. `outLat()` und `tapLat()` gleichen die Lautsprecher-Latenz bei Live-Noten aus. `swingOf`.
- **Spuren:** `tracks[]` (`mkTrack`, `wipe`). Arten: voice (Audio-Buffer), synth (Noten-Events `{t,dur,d,o,v}`, Stufen der Tonleiter), drums (`{t,pad,v}`). Signalweg pro Spur: gain → drv → tone → EQ → `buildFx2`-Kette → scg (Sidechain) → pan → master.
- **Synth-Engine:** `synthOn` mit den Typen smp/syn/fm/org/ks. `PRESETS`, `PGROUPS`, `BASS_SND`, eigene Synths in `S.mySyn`, `glideTo`/Slides.
- **WELLEN-SYNTH** (Wavetable-Synth nach dem Vorbild von Serum, eigener Code, eigene Vorlagen): Patch-Typ `wt`, Klang `wtOn` (über `synthOn` eingehängt), Tabellen `WTT` (im Browser berechnet, `wtWave` → PeriodicWave, Morphen per Überblendung zweier Wellen), Warp `wtWarpTd` + FM/AM/RM zwischen A und B, Filter inkl. Formant, 3 Hüllkurven, 4 LFOs, Matrix `p.mod` `[quelle,ziel,stärke]`, Makros, eigene FX-Kette je Ziel `wtFx`. Oberfläche `openWt`/`renderWt` (⚙ bei gewähltem Wellen-Sound). 76 Vorlagen `WTPRE` (Lautstärke in `WTVOL` gemessen), in `PRESETS` und `PGROUPS` („WELLE · …“) eingetragen. Code steht zwischen den Markern `/*WTD-BEGIN`…`WTD-END*/` und `/*WTE-BEGIN`…`WTE-END*/`. Fehlt noch: Mono/Legato/Portamento im Patch, Wavetable-Editor/Import, verschiebbare FX-Reihenfolge, Makros wirken nur auf neue Töne.
- **Effekte pro Spur** (MIXER → FX, `openFxp`): Profi-EQ (`buildPeq`/`peqDraw`, 7 Bänder), Klang/Raum/Pumpen (Sidechain `duck`, Standard: Kick, Stärke 0,55), Retro-Farbe (`buildRetro`/`updRetro`, 7 Module wie RC-20 nachgebaut, 94 Vorlagen `RPRE`), weitere Effekte (`FXK`: Filter-Welle, Gate, Breite, Phaser, Punch, Lo-Fi).
- **Akkorde:** bekannte Folgen `PL`, Stimmführung `voiceChord`, Farben (7/add9/sus), Grooves inkl. Arpeggios `chArp`, Bass `bassEvents`. ZUFALL würfelt nur Akkorde und Längen, Groove und Bass nur, wenn sie auf ZUFALL stehen.
- **Spielen:** eine Reihe Kategorie-Knöpfe (`srcList`/`applyVal`): tippen = nächster Sound, hoch/runter wischen = blättern, **ohne Vorhören**. Slide-Modi AUS/AN/IMMER mit Gleitzeit (`SLT`), Live-Arpeggiator (`arpTick`), BEAT-Generator (`BEATS`), MELODIE-Generator (`melEvents`).
- **SONG-Ansicht** (wie die FL-Studio-Playlist): `S.arr.clips` `{l,s,n,v}`, `renderSong`. Im Song-Modus lässt `tick` nur Noten innerhalb von Bausteinen durch (`sgClipAt`).
- **Speichern:** `save()` → localStorage `loopjam.v1`. Stimm-Aufnahmen: `voxKeep`/`voxRestore` → IndexedDB `loopjam-auto` (siehe 2026-12-23 a). Jams/Export (WAV, ZIP, MIDI) unter 💾.
- **Piano Roll:** `openRoll`/`renderRoll`. Note antippen = auswählen, nochmal = löschen.

## Regel: Samples mit Tonhöhe
- Alles, was einen Ton hat (808/Kicks, Toms, tonale Effekte, eigene Samples), wird **in C** erzeugt bzw. in C erwartet und beim Abspielen an die Tonart oben angepasst (`kr()`/`keyShift()`, Verschiebung −5 bis +6 Halbtöne). Neue Sounds immer so bauen, sonst klingt es in anderen Tonarten unrein.
- Drum-Sammlung `DLIB` (im Browser erzeugt, `dGen`), Kits `GKITS`, Pad-Wahl `S.padOv`; Song-Effekte `SFX`/`fxGen` (Faktor `R`).

## Offene Punkte
- **APK:** wird bei jedem Push auf `main` von GitHub Actions gebaut (`.github/workflows/loopjam-apk.yml`, Capacitor 7, Debug-signiert mit `loopjam/android/loopjam-debug.keystore`, damit Updates über die alte Version installiert werden können). Download: Release `loopjam-latest` → https://github.com/JoniZibl/JoniZibl.github.io/releases/download/loopjam-latest/LoopJam.apk. Icon: `loopjam/android/icon.svg`/`icon.png`. Export in der App: siehe 2026-12-19 b.
- **Splice-Samples dürfen nicht in die öffentliche App** (Splice-Bedingungen verbieten das Weitergeben als Samples). Erlaubt: Jonny lädt sie nur für sich als EIGENE SOUNDS. Alternative: frei lizenzierte Bibliotheken (CC0/MIT), Lizenz vorher prüfen.
- Bei Retro-Farbe fehlen im Vergleich zu RC-20 v2 noch: Grains/Pitch beim Echo, Varispeed, verschiebbare Module, und Raum/Digital/Verlust laufen noch nicht im Echo mit.
- Bei verschobenen Slide-Noten in der Piano Roll wandern die Gleit-Ziele nicht mit.

## Akkorde: Griffe und Anschläge (2026-12-13 c)
Aus Jonnys 172 MIDI-Beispielen abgeleitet (breite Lagen, gedoppelte Oberstimme, offene Quinten, Slash-Bässe, wenige Septimen, add9/sus2).
- `S.ch.vo` (Select `#chvo`): n/wide/top/pow/big, Standard `wide`. Umsetzung in `chGrip()`; Lautstärke wird über `nv` an die Tonzahl angepasst.
- `HITS`: Anschlagmuster h_13, h_14, h_push, h_332, h_syn, h_gal (in `#chpat`); GROOVE-ZUFALL nimmt zur Hälfte eines davon.
- Bass `flow` (BASS: FLIESSEND): Notenart 6 in `bassEvents`, nimmt Grundton/Terz/Quinte mit dem kleinsten Schritt.
- Neue Folgen in `PL` mit s:'nach deinen Beispielen'.

## Akkorde: Feinschliff-Zeile (2026-12-13 d)
Zeile `.chrow3` unter AKKORDE, alles in `chordEvents()`:
- `S.ch.roll` 0/s/h/d (Rollen), `S.ch.top` 0/1/2 (Oberstimme, Motive in `TOPR`), `S.ch.orn` 0/sus/run/both (Auflösen sus4→Terz, Lauf zum nächsten Akkord), `S.ch.reg` -1/0/1 (Lage), `S.ch.feel` 0/1/2 (Oberstimme betont, leichte Zeitstreuung, Steigerung).
- `S.ch.seed` + `chRng()`: Oberstimme/Verzierung bleiben gleich, bis ZUFALL, ZAUBER oder die Einstellung selbst neu würfelt.
- `#chmagic` (ZAUBER) mischt nur Griff, Rollen, Oberstimme, Verzierung, Lage, Gefühl. Akkorde, Groove und Bass bleiben.

## Akkord-Reiter fürs Handy (2026-12-13 e)
`#v-chord`: oben die Akkordfelder, darunter `.chbar` mit den vier Seiten `#chseg` (AKKORD, KLANG, SPIELART, BASS) und rechts ZAUBER, ZUFALL, AUF SPUR. Die Einstellungen liegen in `.chpg[data-pg]`, umgeschaltet mit `chPage()`. Neue Akkord-Einstellungen bitte in die passende Seite legen, nicht als weitere Zeile.

## Selbst-Update und Melodien nach Jonnys Beispielen (2026-12-13 f)
- `checkUpd()`: lädt beim Start und beim Zurückkommen die Seite ohne Zwischenspeicher, vergleicht „Version …“ mit `APPV` und zeigt `#updBtn`. Im Web: Cache auffrischen und neu laden. In der APK (`window.Capacitor`): Link zur neuen APK. Deshalb bei JEDER Änderung das Versions-Label hochzählen, sonst merkt die App nichts.
- `melEvents()` hat drei Arten (`melStyle`): `qa` Frage und Antwort (Rhythmen `MQA` aus den Beispielen, Einsatz nach der Eins, Motiv wandert mit den Akkorden), `ped` Pendel (`MPED`, fester Ton kehrt wieder), `frei` (alter Generator). Dazu zufällig Oktav-Dopplung.
- OBERSTIMME: Rhythmen `TOPR` aus den Beispielen, neue Stufe 3 = OKTAVEN.
- Die APK wird nur bei Änderungen unter `loopjam/android/` automatisch gebaut; sonst `gh workflow run loopjam-apk.yml` von Hand.

## SONG BAUEN (2026-12-13 g)
`#sgBuild` → `sgBuild()`: ersetzt Bausteine, Song-Effekte und Automation durch einen fertigen Aufbau (Vorlagen in `SGT`: KLASSISCH, AUFBAU, DROP; jeder Tipp nimmt die nächste). Rollen über `sgRole()` (c/m/v/b/d). Abschnittslänge = kleinstes gemeinsames Vielfaches aus 4 und allen Spurlängen. Abschnittsnamen stehen in `S.arr.mk=[{s,n}]` und werden im Lineal gezeigt; sie sind nur Beschriftung. Das Song-Rückgängig (`sgSnap`) sichert `mk` mit.

## Retro-Farbe sparsamer (2026-12-13 h)
Gemessen per Offline-Rendern (Skripte lagen in /tmp, Methode: `buildRetro` in einem OfflineAudioContext, Renderzeit / Audiolänge):
- Die Ausgangsstufe lief immer komplett mit (6 Filter, Breite, Kompressor, Clip) = etwa so teuer wie ein ganzes Modul. Jetzt entsteht nur, was von der Grundstellung abweicht (`rtOut()`, steckt in `retroSig`, also Neuaufbau beim Überschreiten der Grundstellung).
- Teuerster Baustein ist der Faltungshall (RAUM), vor allem lange Typen (4, 7). `RLITE` (Geräte mit Touch-Bedienung): eine Mono-Faltung (`impulseM`) plus künstliche Verbreiterung (Verzögerung + Allpässe) statt zwei Faltungen; Verzerrung ohne Oversampling mit +1,6 dB Ausgleich. Am Rechner bleibt der Klang wie vorher.
- `updRetro` setzt Kennlinien und Worklet-Nachrichten nur noch bei Änderung (`once()`), wichtig bei Automation (alle 33 ms).
- ALTER FEHLER, bewusst unverändert gelassen: Das Fokus-Band von VERZERRUNG hat den Hochpass fest bei 350 Hz, das von DIGITAL den Tiefpass fest bei 350 Hz (Namenskollision `diHp`/`dgLp` mit den Filtern im Kern). DIGITAL wirkt dadurch nur auf die Tiefen. Beheben würde den Klang aller Vorlagen mit DIGITAL deutlich ändern → erst mit Jonny klären.
- Nächster großer Hebel wäre ein gemeinsamer Hall für alle Spuren mit gleichem Raumtyp (Send-Bus); das ändert aber den Signalweg (Hallfahne ginge an Band/Echo/Ausgang/Sidechain/Pan der Spur vorbei) und betrifft den Stems-Export.

## Stocken auf dem Handy (2026-12-14 a)
Echtzeit-Messung (CPU-Zeit des Chrome-Threads „Realtime AudioWorklet“ aus /proc, nicht Offline-Rendern – Offline unterschätzt alles, was per setTargetAtTime gestellt wird):
- Schon ohne Retro: Leerlauf ≈ 3,5 %, eine gehaltene Piano-Akkordspur ≈ +4,5 % (Stimmen) und der gemeinsame Spur-Hall `trkRev` ≈ +5,6 % eines Desktop-Kerns. Faltungen laufen komplett im Audio-Thread; ihre Kosten wachsen mit der Länge der Hallfahne.
- Der Puffer stand immer auf `latencyHint:0` = 128 Frames (2,9 ms). Das stockt auf Handys schon bei wenig Last. Jetzt `audMode()`: SCHNELL (0), STABIL ('interactive', ~10 ms), SEHR STABIL (0.045). Geräte mit Touch nehmen ohne eigene Wahl STABIL. Die Wahl steht in `S.aud` (das alte `S.audio` war immer 'fast' und wird nur noch für 'stable' gelesen).
- Wächter: `ctx.playbackStats.fallbackFramesEvents` steigt beim Abspielen → Knopf `#glBtn` bietet die nächststabilere Stufe an (speichert und lädt neu).
- `trkRev` auf Handys: Mono-Faltung + Verzögerung/Allpässe. Retro-RAUM auf Handys: Hallfahne höchstens 3 s (`impulseT(ty,dec,3)`).
- Nicht geholfen hat: Filter auf k-rate stellen (gemessen, kein Unterschied, wieder entfernt).
- Rest nach den Änderungen: ein schweres Retro-Preset kostet auf einer durchgehend klingenden Spur noch ≈ +8 % (vorher ≈ +15 %).

## Akkorde ruhiger und „wow“ (2026-12-14 b) – Jonnys Rückmeldung: zu hektisch, zu zufällig, zu viel hin und her
- `PW`: handverlesene Folgen mit von Hand gesetzten Farben `x` und Basstönen `b` (Stufe über dem Grundton). `randProg()` nimmt zu 70 % daraus und lässt deren Farben unangetastet; bei den alten `PL`-Folgen filtert `xOk()` schiefe Farben (kleine None, Tritonus bei sus4).
- `S.ch.sl[i]`: Basston je Akkord (Slash-Akkord). Wirkt auf den Basston der Akkordspur (Linie bleibt zusammenhängend) und auf die Bass-Spur; Anzeige „G/H“. Akkord von Hand wählen setzt ihn zurück.
- `randLens()`: 75 % alle Akkorde gleich lang, sonst nur der letzte etwas früher oder lang–kurz am Ende. Früher waren 90 % verschoben.
- `genRhy()`: immer ein Muster für alle Akkorde.
- ZAUBER = `MOODS` der Reihe nach (abgestimmte Sätze aus Griff, Spielweise, Rollen, Oberstimme, Verzierung, Gefühl), kein Würfel mehr. Setzt auch die Spielweise.
- GEFÜHL: keine Zeitstreuung mehr bei LEICHT. Oberstimme bewegt sich in kleineren Schritten.
- Leitlinie für künftige Änderungen an den Akkorden: lieber auswählen als würfeln; Ruhe und ein durchgehender Gedanke schlagen Abwechslung.

## Akkorde: Anzahl und Form frei (2026-12-14 c)
- `chSlots()`: jede Anzahl von 2 bis 8 ist erlaubt, solange im Schnitt mindestens 2 Schläge je Akkord bleiben (früher nur Takte oder Takte×2).
- ZUFALL wählt zuerst eine Form aus `SHP` (`randShape()`, gewichtete Liste je Taktzahl, die zuletzt gespielte kommt nicht direkt wieder), dann mit `randProg(anzahl)` eine passende Folge. Für 2 und 3 Akkorde gibt es eigene handverlesene Folgen in `PW`.
- `fitProg()`: Beim Wechsel der Taktzahl bleibt die Form im Verhältnis erhalten, wenn das in halben Schlägen aufgeht; sonst Standardzahl mit gleich langen Akkorden.
- Jonny will Abwechslung in Anzahl und Länge, aber nichts Hektisches: keine Formen mit 2-Schlag-Akkorden über 4 Takte.

## DRUMS 2 und BEAT 2 (2026-12-14 d) – Jonny: Beats müssen professioneller, mehr Stile, mehr Sounds, pro Stil viele Variationen
- Sounds: neue Einträge mit `v:2` am ENDE jeder `DLIB`-Liste (alte Indizes bleiben gültig, alte Projekte klingen wie vorher). Erzeugt von `dGen2()` (Schichten, Sättigung, Klangformung, eingebauter Raum bei Snare/Clap), Länge über `d2Len()`, danach `dNorm()` auf festen Spitzenpegel je Art (`D2PK`). Alles wird einmal offline gerendert – beim Abspielen kostet es nichts extra.
- Neue Percussion in Kategorie 5 (Pads 6–8): RIM, COWBELL, CLAVE, HOLZBLOCK, CONGA, CONGA SLAP, BONGO, SHAKER, TAMBURIN, LOG DRUM, TOM 2, TOM TIEF 2, PERC KLICK. `padName()` zeigt auf den Pads den echten Namen statt „TOM …“.
- Kits `g2_*` in `GKITS` (über Namen mit `dIdx()` aufgelöst). Sie werden nach dem Laden im Hintergrund vorbereitet.
- `BEATS`: 24 Stile aus Bausteinen je Instrument (k s c h o a b d, je 16 Zeichen). `beatEvents()` zieht je Stapel einen Baustein, nie dieselbe Kombination zweimal hintereinander, zweiter Takt mit anderer Kick, Swing/Lay-back je Stil, Hi-Hat-Rolls (32stel, Triolen, Wirbel) bei `trap`, Fills je Stil. Neue Stile = einfach einen Eintrag ergänzen (Test: alle Muster müssen 16 Zeichen haben).
- `needKit()` lädt für `g_`/`g2_`-Kits nichts mehr (vorher liefen dafür vergebliche Datei-Anfragen).
- Offen/Ideen: Drum-Bus (Kompressor, Sättigung, „Punch“-Regler) pro Drum-Spur; echte aufgenommene Samples nur mit geklärter Lizenz (Splice-Sounds dürfen nicht in die öffentliche App).

## Start auf dem Handy (2026-12-14 e)
Version d hat Handys beim Start sekundenlang blockiert: Eine ältere Zeile hat 0,6 s nach dem Laden ALLE Drum-Sounds auf einmal erzeugt, und mit den 60 neuen (aufwendigeren) Sounds wurde das zu teuer (gemessen mit 6-fach gebremster CPU: eine Aufgabe von 2,6–2,9 s).
Jetzt: aktuelles Kit sofort, der Rest einzeln im Leerlauf (alle 180 ms einer, nie während Musik läuft). `dGen2` nutzt ein gemeinsames Rauschen (`d2Nz`) und gemerkte Raum-Antworten (`d2Rm`). BEAT wartet bis zu 2 s, bis das Kit fertig ist (`kitReady()`), statt mit Ersatzklängen zu starten.
Regel: Nichts Schweres beim Start auf einen Schlag. Vor dem Veröffentlichen /tmp-Messung „lange Aufgaben beim Start“ mit CPU-Bremse laufen lassen.

## Finger halten und über die Töne ziehen (2026-12-15 a)
Im globalen `pointermove`: Ohne SLIDE wird jeder Ton, über den der gehaltene Finger fährt, frisch angeschlagen (alter Ton aus, neuer an, Kennung `'pt'+pointerId`), auf Pads, Tasten und Bünden. Mit ARP wandert der gehaltene Ton mit. Mit SLIDE bleibt das Gleiten wie bisher. Drum-Pads sind ausgenommen (dort wechselt Hoch-/Runterwischen den Sound).

## Master und Auto-Mix (2026-12-15 b) – Jonny: „so automatisch wie möglich“
- MASTER (`MST`, in `ensureAudio`): master → Hochpass 28 Hz → Tiefen +1,2 dB → Höhen +1,8 dB → Kompressor (−18 dB, 2,2:1) → `mk` → Begrenzer. Zweiter direkter Weg `by` zum Ausschalten. `S.mst` (Standard an), `mstApply()`.
- Automatische Lautstärke: alle 0,5 s misst ein Analyser hinter `mk` den Pegel; `MST.lv` wandert Richtung Zielpegel 0,15 (schnell leiser, langsam lauter, 0,25–2,4). Gemessen: Ohne das lief die Summe mit 4 Spuren bei Pegel ≈ 0,35 dauerhaft in den weichen Begrenzer.
- `outLat()` rechnet 5,8 ms Vorausschau des Kompressors mit ein; Drum-Spuren mit Spur-Kompressor (`fx.pu`) werden 5,8 ms früher angesetzt.
- AUTO-MIX: `AMIX` je Rolle (`sgRole`), `autoTrack()` für jede NEUE Spur, wenn ihr Mix noch unberührt ist (`mixClean`), Merker `t.am`. Beim Start und beim Laden eines Projekts werden vorhandene Spuren nur markiert, nicht verändert. `S.autoMix` schaltet das ab. Knopf ✨ AUTO-MIX im Mixer (`autoMixAll`) setzt alle Spuren neu, mit Rückgängig.

## Noten-Ansicht (Piano Roll): Vor/Zurück, Mehrfach-Auswahl, Lautstärke je Note (2026-12-15 c)
- Eigenes Vor/Zurück: `roll.hist`/`roll.redo` mit Schnappschüssen von `t.ev` und Taktzahl; `prSnap()` läuft in `rollTouch()` vor jeder Änderung. Knöpfe `#prUndo`/`#prRedo`. Wird beim Öffnen geleert.
- Auswahl: `roll.set` (Set von Noten), `setSel()`; `roll.sel` bleibt für „genau eine“. Finger 0,33 s halten und ziehen = Auswahlrahmen `#prMarq` (verhindert dabei das Scrollen per touchmove). Eine ausgewählte Note ziehen = alle zusammen (`D.group`). `#prDel` löscht die Auswahl. Tippen ins Leere hebt eine Mehrfach-Auswahl nur auf.
- Lautstärke unten: liegt an der Stelle eine ausgewählte Note, ändert sich nur sie (bei Mehrfach-Auswahl alle ausgewählten); ohne Auswahl alle Noten an der Stelle, mit einmaligem Hinweis.

## SPAREN – Spuren zu Ton rechnen (2026-12-15 d) – Jonny: Performance muss immer stabil bleiben, das ist das Mindeste
- Fertige Synth- und Drum-Spuren werden im Hintergrund offline gerendert (`fzRender`, zwei Durchläufe; der zweite enthält die Ausklänge vom Ende am Anfang = nahtlose Schleife `fz.b`, der erste `fz.a` ist für den allerersten Durchlauf) und dann nur noch als Tondatei abgespielt (`fzStart`, im Song `fzVoice` mit Baustein-Blenden). Gemessen: 4 Spuren mit 2 schweren Retro-Vorlagen 22,7 % → 5,0 % eines Desktop-Kerns, Pegel praktisch gleich.
- Eingespeist wird vor `t.scg`: Pumpen, Pan, Hall/Echo-Anteil, Song-Automation, Stems-Export wirken weiter live. Lautstärke/Stumm/Solo über `t.fzG` (Verhältnis zur Lautstärke beim Rendern). Die echte Kette hängt dann nicht mehr am Ausgang (`t.pre.disconnect()`), sonst liefe z. B. Retro-Rauschen doppelt.
- Gültigkeit: `fzSig(t)` (Noten, Klang, Kit, Effekte ohne Pan/Hall/Echo/Pumpen, Tempo, Tonart, Swing). Alle 0,3 s geprüft, zusätzlich in `applyTrackFx`. Bei Änderung sofort wieder echt, nach 2,5 s Ruhe neu rechnen. Nicht gespart: Stimm-Spuren, Spuren mit offener Noten-Ansicht, mit Effekt-Automation im Song, über 24 s Schleifenlänge.
- Offline-Rendern tauscht kurz und ohne Unterbrechung die globale `ctx` gegen einen OfflineAudioContext. Was am echten Ton hängt, wird gemerkt und zurückgestellt: `wkOK`, `RLITE` (offline = volle Qualität), `orgWave`, `wtWvC` (PeriodicWave ist an den Kontext gebunden), `VOICES` (nach jedem Ton leeren, sonst frisst die Stimmen-Obergrenze die Noten), `T.playing`. WER NEUE KONTEXT-GEBUNDENE ZWISCHENSPEICHER EINBAUT, MUSS SIE HIER MIT AUFNEHMEN – sonst schlägt das Rendern fehl (die Spur bleibt dann echt, `t._fzBad`, Warnung in der Konsole).
- `S.perf`: auto (an auf Touch-Geräten) / on / off, Knopf SPAREN im Mixer.
- Jonny testet meist im Claude-Artefakt auf dem Handy; dort ist die Leistung schlechter als im normalen Browser.

## 2026-12-16 a — Stimme: STUDIO-Kette, De-Esser, Autotune auf Akkord, Platz im Mix
- `S.fx.des` (DE-ESSER) neu in `FXDEF`: Höhen über 5,2 kHz = Signal minus Tiefpass, nur dieser Anteil durch tanh-Kennlinie (`desPre/desWs/desPost/desOut`), ohne Verzögerung; aus = Kennlinie null.
- `VPRE.STUDIO` neu; wird beim ersten Mikro-Einschalten automatisch gesetzt, wenn die Stimm-Effekte noch im Werkszustand sind (`S.vAuto`).
- AUTOTUNE hat zwei Ziele (`S.fx.tune.div`: 0 Tonart, 1 Akkord). `curChord()` + Timer (70 ms) schicken bei Akkordwechsel eine neue `mask()` an das Worklet. Ohne laufende Akkord-Spur gilt die Tonart.
- Auto-Mix: Rolle `v` bekommt etwas Höhen und Kompression; `vocalPocket()` nimmt Akkorde/Melodie bei 1 kHz um 2,5 dB zurück, sobald eine Stimm-Spur existiert (Marker `t.vp`).
- Nur mit falschem Mikro (Testton) im Headless-Chrome geprüft, nie mit echter Stimme.

## 2026-12-16 b — Mastering beim Export
- Block „Mastering beim Export" vor `expBlob`: `mxK`/`mxBlocks`/`mxLufs` (BS.1770-Lautheit mit Gate), `mxLimit` (5 ms voraus, gleitendes Minimum + 120 ms Loslassen + Mittelwert, Stereo gekoppelt), `mxTruePeak` (4-fach), `masterAudio(L,R,sr,mode)`.
- Ziele `MSTX`: stream −14 LUFS, loud −9,5 LUFS; Spitzen höchstens −1 dB. Auswahl `#expMst`, gemerkt in `S.xm`. Nur für LIED ALS WAV, nicht für einzelne Spuren.
- Bricht ab, wenn der Begrenzer über 8 dB absenken müsste (dann bleibt es leiser als das Ziel; die Meldung sagt den erreichten Wert).
- Kein automatischer Klang-Ausgleich (EQ) im Export; der Klang kommt weiter aus der Live-Master-Kette `MST`.

## 2026-12-16 c — Eigene Icons statt Emojis
- Alle Emojis entfernt. Icons liegen als SVG in `const IC` (spark, dice, save, phone, gear, play, undo, redo, x, mic, drum, knobs, note), Klasse `.ic`, Farbe = Schriftfarbe (`currentColor`).
- Regel: keine Emojis in Knöpfen, Meldungen oder der Einführung. Neues Icon = Eintrag in `IC`, im HTML als fertiges `<svg class="ic">`.
- Pfeile ↔ ↕ ▶ tragen U+FE0E, damit Handys sie nicht bunt zeichnen.

## 2026-12-16 d — Einstellungen: Farbwelten
- `THEMES` (8 Farbwelten: orig, sand, rose, past, polar, retro, neon, mitt) + `applyTheme(id)`; gilt pro Gerät (`localStorage 'loopjam.theme'`), nicht pro Jam. Auswahl unter SPEICHERN → EINSTELLUNGEN · FARBEN (`#thList`, `.thb`).
- Vier Rollen je Farbwelt (Grund, Papier, Tinte, Akzent), Rest abgeleitet: `--paper2/3`, `--mut`, `--bg2`, `--hl` (Hervorhebung), `--dk`/`--lt` (immer dunkel/immer hell, z. B. Klaviertasten und dunkle Synth-Fläche), Tripel `--inkc/--accc/--bgc/--hlc` für rgba().
- Regel: in Styles keine festen Farben mehr, nur Variablen. Canvas-Zeichnungen nehmen `THC.hlc/accc/inkc`.
- Paletten nach Solarized, Rosé Pine (Dawn), Catppuccin (Latte, Mocha), Nord, Gruvbox, Dracula; in der App eigene Namen. Kontraste per Skript geprüft (Tinte/Papier ≥ 7, Papier/Akzent ≥ 3,3).
- Nur Hauptansichten per Bildschirmfoto geprüft (Spielen, Akkorde, Mixer, Song, Speichern); Piano Roll, FX-Fenster und Synth-Editor in dunklen Farbwelten nicht einzeln angeschaut.

## 2026-12-16 e — Tastatur am PC
- Block „Tastatur am PC" ersetzt die alten `KEYS`-Handler: `KB_ROWS`, `KB_PIANO`, `kbTarget(code)`; Tasten laufen über `press('kb'+code,…)`/`release`, also mehrstimmig, mit ARP, SLIDE und Aufnahme wie beim Tippen.
- Belegung nach Tastenlage (`e.code`). Klavier-Ansicht: A–Ä weiß, W E T Z U O P schwarz, Y/X Oktave. Pads/Saiten: mittlere Reihe Stufen, obere +1 Oktave, untere −1 (bei Saiten gesperrt). Drums: A–K und Q–I = Pad 1–8. Pfeile = Oktave, Leertaste = Start/Stopp.
- Klaviertasten tragen jetzt `data-m` (MIDI-Nummer).

## 2026-12-16 f — Tastatur: Buchstaben auf den Tasten
- Sobald eine Tastatur benutzt wurde (`kbOn`, `localStorage 'loopjam.kb'`), zeigt `kbLabels()` auf jeder Taste/jedem Pad/Bund den Buchstaben (`.kbl`). Buchstaben lernen aus `e.key` (`KB_LBL`), Start = deutsche Belegung. `renderPlay/renderKeys/renderPads/renderFret` sind dafür umhüllt.
- SLIDE und ARP mit Tastatur geprüft (laufen seit Version e über `press/release`).

## 2026-12-16 g — Acht weitere Farbwelten
- `THEMES` jetzt 16: neu rhell (Gruvbox hell), gold (Gruvbox, gelb), wald (Everforest), kino (Monokai), welle (Kanagawa), tinte = „TIEFSEE“ (Solarized dunkel), tokio (Tokyo Night), abend (Rosé Pine). Jonny gefällt RETRO NACHT besonders.

## 2026-12-16 h — Triolen im Piano Roll
- `#prGrid` hat jetzt Schlüssel statt Zahlen: 16, 8, 4, 16t, 8t, 4t (`PRG`, Werte in Schlägen: 1/6, 1/3, 2/3 für Triolen). `prSetGrid(k)` setzt `roll.g`, merkt die Wahl in `S.prG` und stellt die Standard-Notenlänge passend.
- Alle Zeiten im Roll werden mit `prR()` auf 1/48 Schlag gerundet (gerade und Triolen-Noten mischbar, keine Rundungsfehler beim Ziehen). Feine Rasterlinien folgen dem gewählten Raster.
- Swing greift nur bei Noten nahe am 1/16-Raster (±0,07 Schlag), Triolen bleiben davon unberührt. MIDI-Export (PPQ 480) ist durch 3 teilbar.

## 2026-12-17 a — Handy-Leistung (gemessen mit 6-fach gedrosselter CPU)
- FX-Fenster-Scrollgriff `upd` löste sich selbst endlos aus (hidden neu gesetzt → MutationObserver → rAF → upd), 60×/s mit erzwungenem Layout. Jetzt nur ändern, was sich ändert; bei verstecktem Fenster sofort raus.
- Bild-Schleife `frame`: in Ruhe 4 Bilder/s (setTimeout 250), beim Abspielen Handy 30, PC 60. Vorher immer 60 angefordert.
- Planungs-Vorlauf in `tick`: Handy 0,4 s statt 0,2 s (kurze Hänger reißen keine Lücken).
- Echo-Bus `trkEcho`: Rückkopplung und Weg zum Master nur verbunden, solange eine Spur Echo nutzt oder Echo-Automation existiert (`echoSync`, 6 s Ausklingen). Die geschlossene Schleife rechnete sonst immer.
- Drum-Vorrendern im Hintergrund: auf Handys aus (Sounds entstehen beim Gebrauch), am PC Pause bei Eingaben (`lastAct`) und gehaltenen Tönen.
- Ergebnis Hauptthread: gestoppt 33 % → 3 %, spielend 31 % → 24 %. Audio-Thread gestoppt mit 4 Spuren 5,3 % → 3,7 % (Desktop-Kern).

## 2026-12-18 a — Stimme neu: roh aufnehmen, danach Studio-Bearbeitung
- Vorher wurde `voiceBus` aufgenommen (Live-Autotune, Hall, Echo, Echo-Schutz eingebrannt) und die Spur bekam Kick-Sidechain. Jonny: „klingt absolut nicht gut", „nichts herausrechnen, Stimme so lassen und nur sehr gut bearbeiten".
- Mikro immer mit `echoCancellation:false, noiseSuppression:false, autoGainControl:false`. ECHO-SCHUTZ-Knopf entfernt, `S.aec` wird beim Laden auf false gesetzt. MICH HÖREN standardmäßig aus (ohne Echo-Schutz pfeift es über Lautsprecher).
- Aufnahme tappt `micHp` (nur 70-Hz-Hochpass). `t.raw` (Float32Array) + `t.rawSr` bleiben immer erhalten; `t.buf` = bearbeitete Fassung.
- Studio-Kette in `VOXW` (Quelle: /home/claude/tools/vox.js, als Blob-Worker): Hochpass 80 Hz 24 dB → Tonhöhe (YIN auf 12 kHz + TD-PSOLA, SANFT = Mitte des Tons 85 %, Vibrato bleibt; STARK = harter Effekt) → Clip-Gain-Angleichen (Stille wird nie angehoben) → EQ je Stil → De-Esser → Kompressor schnell + langsam → Sättigung → aktiv −16 dBFS, Begrenzer −1 dBFS.
- Stile `VOXS`: natur, pop (Standard), rap, rnb, radio. Hall/Echo nicht eingebrannt, sondern über die Spur (`VOXSP` → t.fx.rev/echo, nur solange `t.voxFx`). Sidechain der Stimm-Spur aus, kein Punch im Auto-Mix.
- Auswahl `#voxSt`/`#voxPc` im STIMME-Bereich: `S.vox` für neue Aufnahmen; ist eine Stimm-Spur ausgewählt, wird sie aus `t.raw` neu gerechnet (`voxRedo`, mit Rückgängig).
- Gespeichert/geladen/Rückgängig: raw, rawSr, vox, voxFx.
- Geprüft: PSOLA ohne Verschiebung −150 dB Fehler (verlustfrei), echte Chorstimme 38 Cent zu hoch → STARK 0, SANFT 6 Cent; Aufnahme mit falschem Mikro, Stilwechsel, Rückgängig, Speichern/Laden. Nicht mit echter Stimme angehört.
- Live-Effekte (STIMM-EFFEKTE) wirken nur noch aufs Mithören, nicht auf die Aufnahme.

## 2026-12-19 a — Play-Store-Version
- Im Play Store darf die App sich nicht selbst aktualisieren: Der AAB-Schritt im Workflow setzt `window.LJ_PLAY=1` in die verpackte `index.html`; `PLAY` schaltet `checkUpd()` ab. Die APK von GitHub bietet Updates weiter an.
- Datenschutz-Knopf `#privBtn` unter SPEICHERN (neben EINFÜHRUNG) → `datenschutz.html`.
- Ziel ist Android 16 (API 36, Pflicht für neue Apps seit 31.08.2026), gesetzt per `sed` in `variables.gradle`. Mindestens Android 7 (API 24), sonst lehnt die Play Console das AAB ab (automatischer Schutz).
- Das AAB entsteht nur, wenn die Secrets `LOOPJAM_KS_B64` und `LOOPJAM_KS_PASS` hinterlegt sind (Alias `loopjam`). Schlüssel und Passwort nie ins Projekt legen.

## 2026-12-19 b — Export in der Android-App
- `<a download>` geht in der Android-App nicht. `#expDl` ruft dort `nativeSave()` auf: Datei in 768-KB-Stücken (base64) an das eigene Plugin `SaveFile` (`loopjam/android/java/…/SaveFilePlugin.java`), das den Speichern-Dialog von Android öffnet. Keine Berechtigung nötig. Im Browser bleibt alles wie vorher.
- `MainActivity.java` liegt jetzt auch dort (meldet das Plugin an); der Workflow kopiert `loopjam/android/java/` ins Projekt.
- TEILEN erscheint in der App nicht (kein `navigator.canShare` in der WebView). Wer es einbaut, muss die Antwort zur Altersfreigabe in der Play Console neu prüfen.

## 2026-12-19 c — Hilfe für neue Nutzer (Jonny: „wenn ich es noch nie gesehen hätte, hätte ich gar nichts verstanden“)
- Block „HILFE“ am Ende von `index.html`, ersetzt die alte Text-Einführung (`INTRO`).
- Mitmach-Tour `TOUR`: startet beim ersten Öffnen ohne Spuren (`localStorage 'loopjam.tour'`), später über ? → TOUR STARTEN oder SPEICHERN. Jeder Schritt wartet, bis man es getan hat (`ok`). Vorhandene Spuren werden nicht überschrieben (`skip`). Während der Tour reagiert nur das gezeigte Ziel (`guardOk`).
- ?-Knopf (`#helpBtn`, auch in Noten und FX): `HELP` = Liste je Ansicht, `WHAT` = Texte für „WAS IST DAS?“ (Antippen erklärt, ohne auszulösen).
- REGEL: Wer eine Funktion oder Geste ändert oder ergänzt, passt `HELP` und `WHAT` mit an, und die Tour, falls ein Ziel-Knopf betroffen ist.
- Zurück-Taste des Handys: `MainActivity.java` ruft `ljBack()` auf, das schließt das oberste Fenster; ist nichts offen, geht die App in den Hintergrund. Neue Fenster dort eintragen. Am PC macht Esc dasselbe.

## 2026-12-23 a — Stimm-Spuren bleiben beim Schließen erhalten
- Fehler (Jonny): Nach dem Neuöffnen waren alle Loops da, nur die Stimmen nicht, erst nach LADEN. Grund: `save()` ließ `kind:'voice'` aus.
- Jetzt merkt `save()` die Einstellungen der Stimm-Spur samt Nummer `aid`; der Ton (`buf` + `raw`) liegt in der eigenen Datenbank `loopjam-auto`. `voxKeep` schreibt nur neue Aufnahmen und räumt danach unbenutzte weg. `voxRestore` setzt sie beim Start ein, ohne dass der Ton schon laufen muss.
- Gespeichert wird gleich nach Aufnahme, Bearbeitung und Loop-Laden, außerdem wenn die App in den Hintergrund geht.
- `voxWake` (sobald der Ton läuft): Tonhöhe ans Tempo anpassen, abgebrochene Bearbeitung nachholen (`vRedo`).
- REGEL: Neue Felder einer Stimm-Spur in `save()`, `saveJam`/`loadJam` und `snapTrk` eintragen.
- Geprüft mit Testton statt Mikrofon: Neuöffnen (Ton identisch), Abspielen, anderes Tempo, Löschen/Rückgängig, Jam laden, NEU, zwei Runden.

## 2026-12-23 b — Eigene Drum-Sounds gehören zum offenen Projekt
- Fehler: Nach dem Laden eines Jams und Neuöffnen lagen wieder die Geräte-Sounds (`snd`, `persistDrums`) auf den Pads statt der des Jams.
- `save()` merkt jetzt `dr` (Nummer je Pad) und `dn` (Namen), der Ton liegt wie bei den Stimmen in `loopjam-auto`. `drRestore` setzt ihn beim Start ein und geht vor; die Geräte-Sounds kommen nur, wenn das Projekt noch kein `dr` hat, und nach NEU (vorher waren die Pads nach NEU bis zum Neuöffnen leer).
- Jams speichern auch die Dateinamen (`dn`). Eigene Sounds werden im Jam weiterhin in Mono abgelegt.

## 2026-12-23 c — iPhone-Version (App Store)
- Eigener Ablauf `.github/workflows/loopjam-ios.yml` (Mac von GitHub, Capacitor 7), startet nur bei Änderungen unter `loopjam/ios/**` oder am Ablauf selbst. Versionsnummer steht in `loopjam/ios/VERSION`, die Build-Nummer ist die Laufnummer.
- `loopjam/ios/LoopJam.swift` wird an `AppDelegate.swift` angehängt: Plugin `SaveFile` (gleiche Aufrufe wie auf Android, öffnet den Dateien-Dialog) und `LoopViewController`. Nur iPhone, nur Querformat, ab iOS 16.4.
- Simulator-Test: `loopjam/ios/test.js` kommt nur in den Test, nie in die Store-Version. Bilder und Ergebnis liegen im Release `loopjam-ios-test`.
- 2026-12-23 d: Kopfzeile passt sich mit `fitTop()` dem freien Platz an (Klassen `k1`, `k2`), weil @media die Notch-Ränder nicht kennt. Klang-Lader akzeptieren Status 0 (App-Hülle liefert Tondateien ohne HTTP-Status). Dateien ohne Endung liefert die App-Hülle als Startseite aus. Der Bau bricht vor dem Hochladen ab, wenn `ios/test.js` FEHLER meldet.
- 2026-12-23 e: Spuren schalten mit mehreren Fingern gleichzeitig. Browser senden bei Mehrfach-Berührung kein `click`, deshalb merkt sich `fingers`/`lastUp`, ob mehrere Finger lagen; dann schaltet `mkTrkEl` bei `pointerup`. Ein Finger läuft weiter über `click` (Doppeltipp = Noten). Leere Spuren starten bei mehreren Fingern keine Aufnahme.
- 2026-12-23 f: RETRO NACHT ist die Standard-Farbwelt (eigene Wahl bleibt erhalten, frühe Farben setzt ein kleines Skript im Kopf). Fenster dunkeln über `--scr` ab (dunkle Farbwelten: schwarz), nicht über `--inkc`. Neues Icon in Retro-Nacht mit fließendem Pfeil: `android/icon.py` erzeugt `icon.svg`, daraus alle PNG-Größen, `store/play-icon-512.png` und `ios/splash.png`.
- 2026-12-23 g: Die App heißt jetzt LOOPALOO (LoopJam war mehrfach vergeben, u. a. LoopJam.io im App Store). Geändert ist nur der sichtbare Name. Technisch bleibt `loopjam`: Ordner, Webadresse, Paketname `de.jonizibl.loopjam`, `localStorage`-Schlüssel, Datenbanken, Dateinamen `LoopJam.apk`/`LoopJam.aab`, Secrets. NICHT umbenennen, sonst gehen gespeicherte Songs und Updates verloren.
- App Store Connect: App-ID 6851357599, Bundle-ID `de.jonizibl.loopjam`, kostenlos, 174 Länder (ohne Festlandchina, dort verlangt Apple Zusatznachweise), nicht für Mac. Support-Seite: `loopjam/hilfe.html`.
- FRIST: Ab April 2027 nimmt Apple nur noch Uploads an, die mit Xcode 27 (iOS 27 SDK) gebaut sind (Hinweis ITMS-90725 bei Build 4, gebaut mit iOS 26.5 SDK). Bis dahin im Ablauf `loopjam-ios.yml` auf einen Mac mit Xcode 27 umstellen.
- Hochladen zu App Store Connect passiert nur, wenn die Secrets `ASC_KEY_ID`, `ASC_ISSUER_ID` und `ASC_KEY_P8` hinterlegt sind.
- `audSess()` in `index.html`: Ton auch bei eingeschaltetem Stummschalter, mit Mikro auf Aufnahme und Wiedergabe.

## 2026-12-25 a — Speichern ging nach einer Weile nicht mehr
- Fehler (Jonny, Android): „Speichern geht in dieser Ansicht nicht“. Die gemerkte Datenbank-Verbindung wurde geschlossen (vermutlich vom Handy im Hintergrund), danach schlug jeder Zugriff fehl, bis die App neu startete.
- `dbKeep()` öffnet die Verbindung bei einem Fehler neu und wiederholt den Zugriff genau einmal. Gilt für `jtx`, `stx` (Datenbank `loopjam`) und `voxTx` (`loopjam-auto`). REGEL: Datenbank nur darüber benutzen.
- `noStore(e)` nennt den echten Grund (Speicher voll oder Fehlername). Die Jam-Liste lädt nur noch die Angaben, den Ton erst bei LADEN.

## 2026-12-28 a — Aufgeräumt (Jonny: „zu überladen, man weiß nicht, wo man hinklicken soll, der Zurück-Button ist oft weg“)
- REGEL Zurück: Jede Ansicht, die man öffnet, hat oben links `‹ ZURÜCK` (Klasse `.zrk`). Der Knopf liegt nie in einem Bereich, der scrollt. In Leisten scrollt nur die Mitte (`.barmid`), rechts bleiben START/STOPP und Größe stehen. `.bk` ist vergeben (schwarze Klaviertasten).
- REGEL Farbe: Farbig (`--pink`) ist je Ansicht nur, was als Nächstes dran ist (BEAT, MELODIE, AUF SPUR, SONG BAUEN). Schalter, die an sind, sind hell gefüllt.
- Scrollt eine Reihe seitlich, zeigt `edge1()` einen weichen Rand. Neue Reihen in `EDGE` eintragen.
- Song: ein Paar Pfeile (oben), bei gewähltem Baustein oder Effekt zeigt die Leiste nur dessen Regler und OK. Seltenes steckt zum Aufklappen in `details.mehr` (SPUR: TIMING UND TON, Speichern: EINSTELLUNGEN UND INFOS).
- Bis 760 px Breite zeigen nicht gewählte Sound-Knöpfe nur ihren Namen. Geprüft bei 568×320, 640×360, 667×375, 780×360, 874×402, 1024×768.

## 2026-12-28 b — Sechs Punkte für bessere Bedienung (Jonny: „Ja, 1 bis 6“)
- Spur antippen öffnet `#trkbar` (`trkBar(i)`: STUMM, NOTEN, EFFEKTE, LÖSCHEN), statt sofort stumm zu schalten. Weiter gültig: 2× tippen = Noten, halten = löschen, hoch/runter = Lautstärke, mehrere Finger zugleich = stumm (`tapTrack(i,true)`).
- Leere Spur zeigt roten Punkt und AUFNEHMEN, in AKKORDE dagegen WÄHLEN (dort nimmt Tippen nicht auf). Leerer Song zeigt `#sgEmpty`.
- Wörter: STUMM/SOLO, EINBLENDEN/AUSBLENDEN, ANDERS SPIELEN, NEUE AKKORDE, SPIELT: LOOPS/SONG, AKKU SPAREN, IM TAKT, GLEITEN, TONFOLGE. Nicht wieder abkürzen. Namen im Code (slide, arp, quant) bleiben.
- Effekte: oben Hall, Echo, Bass, Höhen und fertige Effekte, alles andere in `#fxMehr`. Der Knopf dazu ist groß und farbig (Version c), weil Jonny ihn übersah und die Effekte für weg hielt. Ob aufgeklappt, merkt sich die App (`lj-fxmehr`).
- `gBtns()` läuft beim Start, damit die Pfeile ohne Inhalt blass sind.

## 2026-12-30 a — Spur antippen schaltet wieder sofort (Jonny: „Das ist wirklich das Wichtigste“)
- Ein Tipp auf eine volle Spur = sofort stumm oder an, damit man live Beats bauen kann. NIE wieder etwas davor schalten. Auch schnelle Tipps hintereinander schalten jedes Mal, deshalb gibt es auf vollen Spuren keinen Doppeltipp mehr (auf leeren: 2× = Noten).
- 0,4 Sekunden halten öffnet `#trkbar` (STUMM, NOTEN, EFFEKTE, LÖSCHEN). Löschen durch langes Halten ist weg, das geht nur noch über den Knopf. Ersetzt den ersten Punkt von 2026-12-28 b.
- `haltTip()` verrät das Halten einmalig nach dem ersten Stummschalten (`lj-halt`).

## Store-Bilder und Video
- Texte und Bilderliste in `store/TEXTE.md`. Aufnahmen entstehen mit Chrome ohne Fenster: Song über die App-Funktionen bauen (`writeChords`, `makeBeat`, `makeMelody`), Hinweise (`#toast`) und `#apkbtn` ausblenden, dann fotografieren. In Apple-Bildern darf nichts von Android stehen.
- Das Vorschau-Video zeigt nur echte App-Bilder mit echtem App-Ton. Der Ton läuft in Echtzeit, die Bilder werden mit angehaltener Uhr einzeln aufgenommen und danach zusammengesetzt.
