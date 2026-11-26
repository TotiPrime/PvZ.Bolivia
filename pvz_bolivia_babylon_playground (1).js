// =========================================================================
// PLANTAS VS. ZOMBIS: EDICIÓN BOLIVIA 3D ULTRA — BABYLON.JS (PLAYGROUND & WEB)
// Texturas procedurales HD (512x512 DynamicTexture) para césped, piedra,
// ladrillo, aguayo, rostros expresivos y monumentos reales de los 6
// departamentos, iluminación 3 puntos + sombras suaves 2048px + GlowLayer,
// cúpula de cielo andino, Jefe Final Evo Morales Ayma (invoca 3 Cocaleros),
// Poder Tricolor del Inti y Gran Final con fuegos artificiales 3D y música.
// =========================================================================

var createScene = function () {
  const scene = new BABYLON.Scene(engine);
  scene.clearColor = new BABYLON.Color4(0.12, 0.28, 0.52, 1);
  scene.fogMode = BABYLON.Scene.FOGMODE_EXP2;
  scene.fogDensity = 0.011;
  scene.fogColor = new BABYLON.Color3(0.55, 0.72, 0.88);

  // =======================================================================
  // 1. AUDIO SINTETIZADO ANDINO + SOUNDTRACK REGIONAL SUAVE POR DEPARTAMENTO
  // =======================================================================
  const SoundFX = {
    ctx: null, muted: false, anthemTimer: null, bgmTimer: null, bgmLvl: null,
    init() {
      try {
        if (!this.ctx) {
          const AC = window.AudioContext || window.webkitAudioContext;
          if (AC) this.ctx = new AC();
        }
        if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
      } catch (e) {}
    },
    tone(freq, type, dur, gainVal = 0.1, endFreq = null, delay = 0) {
      if (this.muted) return;
      this.init();
      if (!this.ctx) return;
      try {
        const start = this.ctx.currentTime + delay;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, start);
        if (endFreq !== null) osc.frequency.exponentialRampToValueAtTime(Math.max(25, endFreq), start + dur);
        gain.gain.setValueAtTime(0.0008, start);
        gain.gain.linearRampToValueAtTime(gainVal, start + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.0008, start + dur);
        osc.connect(gain); gain.connect(this.ctx.destination);
        osc.start(start); osc.stop(start + dur + 0.03);
      } catch (e) {}
    },
    zampona(notes, step = 0.09, vol = 0.095) {
      notes.forEach((f, i) => {
        this.tone(f, 'triangle', 0.2, vol, f * 0.995, i * step);
        this.tone(f * 2, 'sine', 0.14, vol * 0.2, null, i * step);
      });
    },
    talkBlip() { const f = 155 + Math.random() * 110; this.tone(f, 'triangle', 0.05, 0.05, f * 1.1); },
    collectSun() { this.zampona([587.3, 880, 1174.6], 0.045, 0.095); },
    plant() { this.tone(230, 'triangle', 0.075, 0.14, 430); this.tone(340, 'sine', 0.075, 0.1, 510, 0.04); },
    shoot() { this.tone(540, 'square', 0.045, 0.045, 220); },
    cornShoot() { this.tone(680, 'triangle', 0.045, 0.07, 340); },
    iceShoot() { this.tone(960, 'sine', 0.08, 0.06, 520); },
    hit() { this.tone(195, 'sawtooth', 0.04, 0.055, 95); },
    armorBreak() { this.tone(420, 'square', 0.08, 0.095, 140); this.tone(260, 'triangle', 0.1, 0.08, 90, 0.045); },
    chomp() { this.tone(135, 'sawtooth', 0.065, 0.048, 72); },
    explode() { this.tone(125, 'sawtooth', 0.34, 0.18, 28); this.tone(85, 'square', 0.26, 0.13, 24, 0.045); },
    waveHorn() { this.zampona([329.6, 392.0, 440.0, 587.3], 0.095, 0.1); },
    bossSummon() { this.zampona([220, 293.7, 329.6, 220, 440], 0.07, 0.13); },
    bossDefeatCry() { this.tone(360, 'sawtooth', 0.35, 0.12, 290, 0); this.tone(290, 'sawtooth', 0.45, 0.12, 195, 0.32); this.tone(195, 'sawtooth', 0.75, 0.13, 95, 0.72); },
    powerBlast() { this.zampona([440, 554.37, 659.25, 880, 1108.7], 0.055, 0.13); this.tone(110, 'sawtooth', 0.42, 0.14, 55); },
    mower() { this.tone(105, 'sawtooth', 0.38, 0.12, 250); },
    error() { this.tone(180, 'square', 0.095, 0.07, 115); },
    win() { this.zampona([440, 523.25, 587.3, 659.25, 784, 880, 1046.5], 0.085, 0.11); },
    lose() { this.zampona([440, 392, 329.6, 293.7, 220], 0.13, 0.1); },
    // Instrumentos folklóricos sintetizados suaves (charango, zampoña, banda de bronces, violín chapaco, bombo)
    pluck(freq, vol = 0.028, dur = 0.22, delay = 0) {
      if (this.muted || !freq) return;
      this.tone(freq, 'triangle', dur, vol, freq * 0.996, delay);
      this.tone(freq * 2, 'sine', dur * 0.55, vol * 0.35, null, delay);
    },
    flute(freq, vol = 0.032, dur = 0.32, delay = 0) {
      if (this.muted || !freq) return;
      this.tone(freq, 'sine', dur, vol, freq * 1.003, delay);
      this.tone(freq * 2, 'triangle', dur * 0.7, vol * 0.14, null, delay);
    },
    brass(freq, vol = 0.022, dur = 0.24, delay = 0) {
      if (this.muted || !freq) return;
      this.tone(freq, 'sawtooth', dur, vol * 0.55, freq * 0.998, delay);
      this.tone(freq * 1.25, 'triangle', dur, vol * 0.45, null, delay); // armonía en tercera típica de banda orureña
    },
    bombo(strong = true, vol = 0.036) {
      if (this.muted) return;
      if (strong) this.tone(82, 'sine', 0.14, vol, 36);
      else this.tone(148, 'triangle', 0.075, vol * 0.55, 72);
    },
    // Canciones regionales tradicionales auténticas por departamento (volumen suave para no desconcentrar)
    startLevelBGM(lvlId) {
      this.stopLevelBGM();
      this.stopAnthem();
      this.init();
      this.bgmLvl = lvlId;
      // Notas en Hz para melodías tradicionales reconocibles de cada región boliviana
      const N = {
        R:0, G3:196, A3:220, Bb3:233.1, B3:246.9, C4:261.6, Cs4:277.2, D4:293.7, Eb4:311.1, E4:329.6, F4:349.2, Fs4:370, G4:392, Gs4:415.3, A4:440, Bb4:466.2, B4:493.9,
        C5:523.3, Cs5:554.4, D5:587.3, Eb5:622.3, E5:659.3, F5:698.5, Fs5:740, G5:784, A5:880, Bb5:932.3
      };
      const tracks = {
        // 1. COCHABAMBA — Cueca Cochabambina tradicional (6/8, aire de "Viva Cochabamba" con charango y quena)
        cochabamba: {
          tempo: 225, lead: 'flute',
          mel: [
            N.A4, N.D5, N.F5, N.E5, N.D5, N.Cs5, N.D5, N.R, N.A4, N.F5, N.E5, N.D5,
            N.C5, N.R, N.A4, N.C5, N.E5, N.G5, N.F5, N.E5, N.D5, N.R, N.R, N.R,
            N.A5, N.A5, N.G5, N.F5, N.E5, N.D5, N.F5, N.R, N.E5, N.D5, N.C5, N.A4,
            N.Bb4, N.D5, N.E5, N.Cs5, N.A4, N.E5, N.D5, N.R, N.D5, N.R, N.R, N.R
          ],
          chords: [
            [N.D4, N.A4], [N.R], [N.F4, N.A4], [N.A3, N.E4], [N.R], [N.Cs4, N.A4],
            [N.D4, N.F4], [N.R], [N.A3, N.F4], [N.C4, N.G4], [N.R], [N.E4, N.G4]
          ],
          drum: [1, 0, 2, 1, 0, 2]
        },
        // 2. LA PAZ — Morenada / Cullaguada Paceña (pulso grave cadencioso + zampoña andina paceña)
        lapaz: {
          tempo: 245, lead: 'flute',
          mel: [
            N.E5, N.E5, N.G5, N.E5, N.D5, N.C5, N.D5, N.R, N.C5, N.D5, N.E5, N.D5, N.C5, N.A4, N.R, N.R,
            N.G5, N.G5, N.A5, N.G5, N.E5, N.D5, N.E5, N.R, N.D5, N.E5, N.D5, N.C5, N.A4, N.A4, N.R, N.R
          ],
          chords: [
            [N.A3, N.E4], [N.R], [N.C4, N.E4], [N.R], [N.G3, N.D4], [N.R], [N.G3, N.D4], [N.R],
            [N.C4, N.G4], [N.R], [N.G3, N.D4], [N.R], [N.A3, N.E4], [N.R], [N.A3, N.E4], [N.R]
          ],
          drum: [1, 2, 0, 2, 1, 0, 2, 2]
        },
        // 3. ORURO — Diablada Orureña (marcha de banda de bronces armonizada + bombo y platillo de Carnaval)
        oruro: {
          tempo: 195, lead: 'brass',
          mel: [
            N.D5, N.D5, N.G5, N.G5, N.F5, N.Eb5, N.D5, N.R, N.C5, N.D5, N.Eb5, N.C5, N.D5, N.R, N.R, N.R,
            N.Bb5, N.A5, N.G5, N.F5, N.G5, N.F5, N.Eb5, N.D5, N.C5, N.Eb5, N.D5, N.C5, N.Bb4, N.A4, N.G4, N.R
          ],
          chords: [
            [N.G3, N.D4], [N.R], [N.Bb3, N.D4], [N.R], [N.C4, N.G4], [N.R], [N.D4, N.A4], [N.R]
          ],
          drum: [1, 0, 2, 2, 1, 2, 2, 0]
        },
        // 4. SANTA CRUZ — Taquirari / Carnavalito Cruceño (alegre 2/4 sincopado del Oriente Boliviano)
        santacruz: {
          tempo: 190, lead: 'flute',
          mel: [
            N.B4, N.D5, N.G5, N.G5, N.Fs5, N.E5, N.D5, N.R, N.E5, N.G5, N.Fs5, N.E5, N.D5, N.B4, N.R, N.R,
            N.A5, N.G5, N.Fs5, N.E5, N.D5, N.E5, N.G5, N.R, N.Fs5, N.E5, N.D5, N.B4, N.G4, N.G4, N.R, N.R
          ],
          chords: [
            [N.G3, N.D4], [N.B3, N.G4], [N.R], [N.D4, N.G4], [N.C4, N.G4], [N.E4, N.G4], [N.D4, N.A4], [N.R]
          ],
          drum: [1, 0, 2, 1, 2, 0, 2, 0]
        },
        // 5. TARIJA — Cueca Chapaca / Chacarera Tarijeña (violín chapaco lírico + guitarra 6/8 de valle)
        tarija: {
          tempo: 215, lead: 'violin',
          mel: [
            N.B4, N.E5, N.G5, N.Fs5, N.E5, N.D5, N.E5, N.R, N.G5, N.A5, N.G5, N.Fs5,
            N.E5, N.D5, N.B4, N.D5, N.Fs5, N.E5, N.D5, N.B4, N.E5, N.R, N.R, N.R,
            N.G5, N.G5, N.A5, N.G5, N.Fs5, N.E5, N.D5, N.R, N.Fs5, N.Fs5, N.G5, N.Fs5,
            N.E5, N.D5, N.B4, N.E5, N.Fs5, N.D5, N.E5, N.R, N.E5, N.R, N.R, N.R
          ],
          chords: [
            [N.E4, N.B4], [N.R], [N.G4, N.B4], [N.D4, N.A4], [N.R], [N.Fs4, N.A4],
            [N.C4, N.G4], [N.R], [N.B3, N.Fs4], [N.E4, N.B4], [N.R], [N.B3, N.E4]
          ],
          drum: [1, 0, 2, 0, 1, 2]
        },
        // 6. POTOSÍ — Huayño Minero / Tinku Potosino (charango tremolado rápido + zampoña minera + bombo profundo)
        potosi: {
          tempo: 185, lead: 'charango_lead',
          mel: [
            N.E5, N.E5, N.G5, N.E5, N.D5, N.B4, N.D5, N.E5, N.G5, N.A5, N.G5, N.E5, N.D5, N.B4, N.R, N.R,
            N.B4, N.D5, N.E5, N.G5, N.E5, N.D5, N.B4, N.A4, N.B4, N.D5, N.E5, N.D5, N.B4, N.E4, N.R, N.R
          ],
          chords: [
            [N.E4, N.B4], [N.E4, N.B4], [N.G4, N.D5], [N.R], [N.D4, N.A4], [N.D4, N.A4], [N.B3, N.Fs4], [N.R]
          ],
          drum: [1, 0, 2, 1, 1, 0, 2, 0]
        }
      };
      const tr = tracks[lvlId] || tracks.cochabamba;
      let step = 0;
      const playStep = () => {
        if (this.muted || state.mode !== 'playing') { step = (step + 1) % tr.mel.length; return; }
        const m = tr.mel[step];
        const ch = tr.chords[step % tr.chords.length];
        const d = tr.drum[step % tr.drum.length];
        if (m > 0) {
          if (tr.lead === 'brass') this.brass(m, 0.026, 0.2);
          else if (tr.lead === 'violin') {
            this.tone(m, 'sawtooth', 0.26, 0.015, m * 1.004);
            this.tone(m, 'triangle', 0.28, 0.022, m * 1.002);
          } else if (tr.lead === 'charango_lead') {
            this.pluck(m, 0.03, 0.16, 0);
            this.pluck(m, 0.02, 0.14, 0.085); // rasgueo/trémolo potosino
          } else {
            this.flute(m, 0.032, 0.28);
          }
        }
        if (ch && ch[0] > 0) {
          ch.forEach((f, ci) => this.pluck(f, 0.014, 0.18, ci * 0.018));
        }
        if (d === 1) this.bombo(true, 0.034);
        else if (d === 2) this.bombo(false, 0.022);
        step = (step + 1) % tr.mel.length;
      };
      playStep();
      this.bgmTimer = setInterval(playStep, tr.tempo);
    },
    stopLevelBGM() { if (this.bgmTimer) { clearInterval(this.bgmTimer); this.bgmTimer = null; } },
    startAnthem() {
      this.stopLevelBGM();
      this.stopAnthem();
      this.init();
      const melody = [
        587.3, 659.25, 698.46, 880, 783.99, 698.46, 659.25, 587.3,
        523.25, 587.3, 659.25, 783.99, 698.46, 659.25, 587.3, 0,
        880, 880, 987.77, 1046.5, 987.77, 880, 783.99, 698.46,
        659.25, 698.46, 783.99, 659.25, 587.3, 523.25, 587.3, 0
      ];
      const bass = [
        293.66, 0, 220, 293.66, 261.63, 0, 220, 293.66,
        261.63, 0, 196, 261.63, 293.66, 0, 220, 293.66,
        349.23, 0, 261.63, 349.23, 293.66, 0, 220, 293.66,
        261.63, 0, 220, 261.63, 293.66, 220, 293.66, 0
      ];
      let step = 0;
      const playStep = () => {
        if (this.muted) { step = (step + 1) % melody.length; return; }
        const m = melody[step], b = bass[step];
        if (m > 0) { this.tone(m, 'triangle', 0.27, 0.085, m * 0.996); this.tone(m * 2, 'sine', 0.19, 0.02); }
        if (b > 0) this.tone(b, 'sine', 0.18, 0.055);
        if (step % 4 === 0 || step % 4 === 2) this.tone(step % 4 === 0 ? 92 : 122, 'sine', 0.13, 0.085, 38);
        step = (step + 1) % melody.length;
      };
      playStep();
      this.anthemTimer = setInterval(playStep, 265);
    },
    menuTimer: null,
    startMenuTheme() {
      this.stopMenuTheme();
      this.stopLevelBGM();
      this.stopAnthem();
      this.init();
      // Tema exclusivo del Menú Principal: vals juguetón estilo PvZ clásico con charango, zampoña y bajo saltarín!
      const N = { R:0, D3:146.8, A3:220, Bb3:233.1, C4:261.6, Cs4:277.2, D4:293.7, E4:329.6, F4:349.2, G4:392, A4:440, Bb4:466.2, C5:523.3, Cs5:554.4, D5:587.3, E5:659.3, F5:698.5, G5:784, A5:880 };
      const mel = [
        N.D5, N.R, N.F5, N.E5, N.D5, N.A4, N.Bb4, N.R, N.G4, N.A4, N.R, N.R,
        N.C5, N.R, N.E5, N.D5, N.C5, N.A4, N.D5, N.R, N.F5, N.A5, N.R, N.R,
        N.G5, N.F5, N.E5, N.F5, N.E5, N.D5, N.Cs5, N.R, N.A4, N.E5, N.R, N.R,
        N.D5, N.F5, N.A5, N.G5, N.F5, N.E5, N.D5, N.R, N.R, N.R, N.R, N.R
      ];
      const bas = [
        N.D3, N.A3, N.F4, N.D3, N.A3, N.F4, N.Bb3, N.F4, N.D4, N.A3, N.E4, N.Cs4,
        N.C4, N.G4, N.E4, N.C4, N.G4, N.E4, N.D3, N.A3, N.F4, N.D3, N.A3, N.F4
      ];
      let step = 0;
      const playStep = () => {
        if (this.muted || state.mode !== 'menu') { step = (step + 1) % mel.length; return; }
        const m = mel[step], b = bas[step % bas.length];
        if (m > 0) {
          this.pluck(m, 0.036, 0.24);
          if (step % 3 === 0) this.flute(m, 0.022, 0.34);
        }
        if (b > 0) this.tone(b, 'triangle', 0.16, 0.024);
        if (step % 3 === 0) this.bombo(step % 6 === 0, 0.026);
        step = (step + 1) % mel.length;
      };
      playStep();
      this.menuTimer = setInterval(playStep, 230);
    },
    stopMenuTheme() { if (this.menuTimer) { clearInterval(this.menuTimer); this.menuTimer = null; } },
    stopAnthem() { if (this.anthemTimer) { clearInterval(this.anthemTimer); this.anthemTimer = null; } }
  };

  // =======================================================================
  // 2. DATOS DE LOS 6 DEPARTAMENTOS, PLANTAS Y ZOMBIS
  // =======================================================================
  const LEVEL_ORDER = ['cochabamba', 'lapaz', 'oruro', 'santacruz', 'tarija', 'potosi'];
  const LEVELS = {
    cochabamba: {
      id: 'cochabamba', num: 1, name: '1. Cochabamba', landmark: 'Cristo de la Concordia',
      tag: 'Fácil • 3 carriles', activeRows: [1, 2, 3],
      unlocked: ['kantuta', 'locoto', 'saltena'], startSun: 150, totalZombies: 10,
      initialDelay: 6.0, baseDelay: 7.2, minDelay: 4.0, speedMult: 0.82,
      skyTop: '#0369a1', skyMid: '#38bdf8', skyBot: '#fef3c7', fog: [0.55, 0.78, 0.92],
      doubleWave: false, hasBoss: false,
      hostKey: 'manfred', hostName: 'Manfred Reyes Villa', hostColor: '#5b21b6',
      lines: [
        '¡Hola vecino! Soy Manfred Reyes Villa desde Cochabamba, a los pies del Cristo de la Concordia en 3D.',
        'Empezamos tranquilo con 3 carriles: planta Kantutas para juntar soles Inti, Locotos picantes y Salteñas escudo.',
        '¡Recoge los soles haciendo clic sobre ellos y defendamos la llajta!'
      ]
    },
    lapaz: {
      id: 'lapaz', num: 2, name: '2. La Paz', landmark: 'Mi Teleférico',
      tag: 'Normal • 5 carriles', activeRows: [0, 1, 2, 3, 4],
      unlocked: ['kantuta', 'locoto', 'saltena', 'illimani'], startSun: 150, totalZombies: 16,
      initialDelay: 5.0, baseDelay: 5.6, minDelay: 2.7, speedMult: 0.94,
      skyTop: '#172554', skyMid: '#1d4ed8', skyBot: '#bae6fd', fog: [0.35, 0.58, 0.85],
      doubleWave: false, hasBoss: false,
      hostKey: 'presidente', hostName: 'Pdte. Rodrigo Paz Pereira', hostColor: '#1e3a8a',
      lines: [
        '¡Saludos compatriota! Te habla el presidente Rodrigo Paz Pereira desde la estación de Mi Teleférico en La Paz.',
        'Aquí se abren los 5 carriles y llegan Zombis Sombrero Saó y Ekekos muy rápidos.',
        'Usa el Nevado Illimani 3D para congelarlos y frenar su avance. ¡Adelante Bolivia!'
      ]
    },
    oruro: {
      id: 'oruro', num: 3, name: '3. Oruro', landmark: 'Santuario del Socavón',
      tag: 'Medio • Carnaval', activeRows: [0, 1, 2, 3, 4],
      unlocked: ['kantuta', 'locoto', 'saltena', 'illimani', 'choclo'], startSun: 175, totalZombies: 20,
      initialDelay: 4.5, baseDelay: 4.9, minDelay: 2.2, speedMult: 1.0,
      skyTop: '#1e3a8a', skyMid: '#c2410c', skyBot: '#fde68a', fog: [0.56, 0.44, 0.36],
      doubleWave: false, hasBoss: false,
      hostKey: 'diablo', hostName: 'Diablo del Carnaval', hostColor: '#991b1b',
      lines: [
        '¡Buaaajaja! ¡Bienvenido al Carnaval de Oruro, frente al Santuario de la Virgen del Socavón!',
        'Estos zombis quieren arruinar nuestra entrada folklórica y traen Mineros y Diabladas.',
        '¡Te desbloqueé el Choclo Doble 3D de ráfaga rápida! Que suene la banda.'
      ]
    },
    santacruz: {
      id: 'santacruz', num: 4, name: '4. Santa Cruz', landmark: 'Catedral Metropolitana',
      tag: 'Medio-Alto • Trópico', activeRows: [0, 1, 2, 3, 4],
      unlocked: ['kantuta', 'locoto', 'saltena', 'illimani', 'choclo', 'aji'], startSun: 175, totalZombies: 24,
      initialDelay: 4.2, baseDelay: 4.5, minDelay: 1.9, speedMult: 1.06,
      skyTop: '#0284c7', skyMid: '#38bdf8', skyBot: '#fde68a', fog: [0.58, 0.82, 0.88],
      doubleWave: true, hasBoss: false,
      hostKey: 'mamen', hostName: 'Mamen Saavedra', hostColor: '#15803d',
      lines: [
        '¡Qué belleza, pariente! Soy Mamen Saavedra frente a la Catedral Metropolitana de Santa Cruz de la Sierra.',
        'Aquí hay que poner orden porque se vienen oleadas rápidas con Ekekos, Saós y Mineros.',
        'Ya tienes el Ají Bomba 3D explosivo 3x3 y el Poder Tricolor del Inti. ¡A defender Santa Cruz!'
      ]
    },
    tarija: {
      id: 'tarija', num: 5, name: '5. Tarija', landmark: 'Bodega de Vinos',
      tag: 'Difícil • Viñedos', activeRows: [0, 1, 2, 3, 4],
      unlocked: ['kantuta', 'locoto', 'saltena', 'illimani', 'choclo', 'aji'], startSun: 200, totalZombies: 28,
      initialDelay: 4.0, baseDelay: 4.2, minDelay: 1.65, speedMult: 1.1,
      skyTop: '#7c2d12', skyMid: '#ea580c', skyBot: '#fde68a', fog: [0.68, 0.45, 0.34],
      doubleWave: true, hasBoss: false,
      hostKey: 'chapaco', hostName: 'Chapaco Tarijeño', hostColor: '#7e22ce',
      lines: [
        '¡Aro, aro, aro! Bienvenido a Tarija, tierra del buen vino, singani y viñedos soleados.',
        'Los zombis quieren meterse a nuestra bodega colonial con doble oleada de Mineros y Diabladas.',
        '¡Combina Illimani, Choclo Doble y Ají Bomba para salvar la cosecha! ¡Salud!'
      ]
    },
    potosi: {
      id: 'potosi', num: 6, name: '6. Potosí (FINAL)', landmark: 'Casa de la Moneda',
      tag: 'JEFE FINAL • Experto', activeRows: [0, 1, 2, 3, 4],
      unlocked: ['kantuta', 'locoto', 'saltena', 'illimani', 'choclo', 'aji'], startSun: 275, totalZombies: 22,
      initialDelay: 5.0, baseDelay: 4.8, minDelay: 2.2, speedMult: 1.0,
      skyTop: '#0f172a', skyMid: '#431407', skyBot: '#f59e0b', fog: [0.32, 0.24, 0.28],
      doubleWave: true, hasBoss: true,
      hostKey: 'minero', hostName: 'Minero del Cerro Rico', hostColor: '#b45309',
      lines: [
        '¡Compañero! Estamos en Potosí protegiendo la histórica Casa Nacional de la Moneda con el Cerro Rico de fondo.',
        '¡Alerta máxima! En la oleada final llega el Jefe Final: EVO MORALES AYMA, capaz de invocar 3 Cocaleros.',
        '¡Usa tu Poder Tricolor del Inti (ESPACIO), Choclos e Illimani para derrotarlo y ver el Gran Final!'
      ]
    }
  };

  const PLANTS = {
    kantuta: { key: 'kantuta', name: 'Kantuta', cost: 50, hp: 100, cd: 3.8, emoji: '🌺' },
    locoto: { key: 'locoto', name: 'Locoto', cost: 100, hp: 115, cd: 4.2, emoji: '🌶️' },
    saltena: { key: 'saltena', name: 'Salteña', cost: 50, hp: 430, cd: 7.5, emoji: '🥟' },
    illimani: { key: 'illimani', name: 'Illimani', cost: 150, hp: 115, cd: 5.5, emoji: '🏔️' },
    choclo: { key: 'choclo', name: 'Choclo', cost: 200, hp: 125, cd: 6.5, emoji: '🌽' },
    aji: { key: 'aji', name: 'Ají Bomba', cost: 150, hp: 999, cd: 12.0, emoji: '💣' }
  };

  const ZOMBIES = {
    chullo: { key: 'chullo', name: 'Zombi Chullo', hp: 110, speed: 0.78, dmg: 22, score: 100 },
    sao: { key: 'sao', name: 'Zombi Saó', hp: 225, speed: 0.74, dmg: 25, score: 180, armorHp: 110 },
    ekeko: { key: 'ekeko', name: 'Zombi Ekeko', hp: 105, speed: 1.32, dmg: 22, score: 160 },
    minero: { key: 'minero', name: 'Zombi Minero', hp: 380, speed: 0.66, dmg: 30, score: 300, armorHp: 145 },
    diablada: { key: 'diablada', name: 'Zombi Diablada', hp: 520, speed: 0.86, dmg: 38, score: 480 },
    cocalero: { key: 'cocalero', name: 'Cocalero', hp: 105, speed: 0.92, dmg: 22, score: 160 },
    boss_evo: { key: 'boss_evo', name: 'EVO MORALES AYMA', hp: 1150, speed: 0.36, dmg: 45, score: 2500, isBoss: true }
  };

  // =======================================================================
  // 3. CÁMARA 3D, ILUMINACIÓN 3 PUNTOS, SOMBRAS 2048px Y GLOW LAYER
  // =======================================================================
  const camera = new BABYLON.ArcRotateCamera('cam', -Math.PI / 2, 0.98, 26.5, new BABYLON.Vector3(-0.8, 1.1, 0.3), scene);
  camera.attachControl(canvas, true);
  camera.lowerAlphaLimit = -Math.PI / 2 - 0.38;
  camera.upperAlphaLimit = -Math.PI / 2 + 0.38;
  camera.lowerBetaLimit = 0.52;
  camera.upperBetaLimit = 1.18;
  camera.lowerRadiusLimit = 16;
  camera.upperRadiusLimit = 34;
  camera.panningSensibility = 0;

  // =========================================================================
  // MODO ALTO RENDIMIENTO (45-60 FPS EN CELULARES Y LAPTOPS):
  // - Sin GlowLayer ni ShadowGenerator multipasada (ahorra 2 renders completos/frame!)
  // - 2 luces optimizadas + sombras de contacto rápidas bajo plantas y zombis
  // - skipPointerMovePicking + escala adaptativa GPU
  // =========================================================================
  scene.skipPointerMovePicking = true;
  scene.autoClear = false; // El SkyDome cubre el 100% del lienzo; ahorra limpiar el buffer de color cada frame
  scene.autoClearDepthAndStencil = true;
  scene.blockMaterialDirtyMechanism = true;
  try {
    if (BABYLON.ScenePerformancePriority) {
      scene.performancePriority = BABYLON.ScenePerformancePriority.Intermediate;
    }
  } catch (e) {}
  try {
    const dpr = window.devicePixelRatio || 1;
    engine.setHardwareScalingLevel(Math.max(1.0, dpr / 1.1));
  } catch (e) {}

  const hemi = new BABYLON.HemisphericLight('hemi', new BABYLON.Vector3(0.2, 1, 0.3), scene);
  hemi.intensity = 0.86;
  hemi.diffuse = new BABYLON.Color3(0.96, 0.98, 1.0);
  hemi.groundColor = new BABYLON.Color3(0.28, 0.32, 0.22);

  const sunLight = new BABYLON.DirectionalLight('sunLight', new BABYLON.Vector3(-0.42, -1, 0.32), scene);
  sunLight.position = new BABYLON.Vector3(12, 24, -10);
  sunLight.intensity = 1.05;
  sunLight.diffuse = new BABYLON.Color3(1.0, 0.96, 0.88);

  function addShadow(mesh) { return mesh; }

  // =======================================================================
  // 4. GENERADOR DE TEXTURAS PROCEDURALES HD (512x512 DynamicTexture)
  // =======================================================================
  const texCache = {};
  const matCache = {};

  function makeDynTex(key, size, drawFn) {
    if (texCache[key]) return texCache[key];
    const dt = new BABYLON.DynamicTexture(key, size, scene, true);
    const ctx = dt.getContext();
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    drawFn(ctx, size);
    dt.update();
    texCache[key] = dt;
    return dt;
  }

  function getMat(hex, spec = 0.25, emissiveHex = null, alpha = 1) {
    const k = `m_${hex}_${spec}_${emissiveHex}_${alpha}`;
    if (matCache[k]) return matCache[k];
    const m = new BABYLON.StandardMaterial(k, scene);
    m.diffuseColor = BABYLON.Color3.FromHexString(hex);
    m.specularColor = new BABYLON.Color3(spec, spec, spec);
    if (emissiveHex) m.emissiveColor = BABYLON.Color3.FromHexString(emissiveHex);
    if (alpha < 1) m.alpha = alpha;
    m.freeze();
    matCache[k] = m;
    return m;
  }

  function getTexMat(key, size, drawFn, spec = 0.15, uScale = 1, vScale = 1, emissive = null) {
    const mk = `tm_${key}_${uScale}_${vScale}`;
    if (matCache[mk]) return matCache[mk];
    const tex = makeDynTex(key, size, drawFn);
    tex.uScale = uScale; tex.vScale = vScale;
    const m = new BABYLON.StandardMaterial(mk, scene);
    m.diffuseTexture = tex;
    m.specularColor = new BABYLON.Color3(spec, spec, spec);
    if (emissive) m.emissiveColor = BABYLON.Color3.FromHexString(emissive);
    matCache[mk] = m;
    return m;
  }

  // Textura de Césped Pintado HD (512x512 con luz orgánica, tréboles y profundidad)
  function getGrassMat(c1, c2, bladeHi, bladeLo, key) {
    return getTexMat(key, 512, (ctx, s) => {
      const g = ctx.createRadialGradient(s * 0.45, s * 0.4, 20, s * 0.5, s * 0.5, s * 0.78);
      g.addColorStop(0, c1); g.addColorStop(1, c2);
      ctx.fillStyle = g; ctx.fillRect(0, 0, s, s);
      let seed = key.length * 1337 + 41;
      const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
      // Manchas de luz y sombra suaves
      for (let i = 0; i < 16; i++) {
        ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,210,0.09)' : 'rgba(10,50,10,0.07)';
        ctx.beginPath(); ctx.ellipse(rnd() * s, rnd() * s, 45 + rnd() * 55, 28 + rnd() * 36, rnd(), 0, Math.PI * 2); ctx.fill();
      }
      // 380 briznas finas pintadas en 2 capas
      for (let i = 0; i < 380; i++) {
        const x = rnd() * s, y = rnd() * s, h = 10 + rnd() * 18, lean = (rnd() - 0.5) * 12;
        ctx.strokeStyle = i % 3 === 0 ? bladeHi : bladeLo;
        ctx.globalAlpha = i % 3 === 0 ? 0.38 : 0.3;
        ctx.lineWidth = i % 4 === 0 ? 2.6 : 1.8;
        ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + lean * 0.5, y - h * 0.5, x + lean, y - h); ctx.stroke();
      }
      ctx.globalAlpha = 1;
      // Pequeñas flores silvestres
      for (let i = 0; i < 4; i++) {
        const fx = 40 + rnd() * (s - 80), fy = 40 + rnd() * (s - 80);
        ctx.fillStyle = 'rgba(254,249,195,0.88)'; ctx.beginPath(); ctx.arc(fx, fy, 4.5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#facc15'; ctx.beginPath(); ctx.arc(fx, fy, 2.0, 0, Math.PI * 2); ctx.fill();
      }
    }, 0.06);
  }

  // Helper para letreros 3D nítidos sin deformación (Plane + DynamicTexture 512x128)
  function makeSignPlane(name, text, bgHex, txtHex, borderHex, w, h, parent) {
    const dt = new BABYLON.DynamicTexture(`sign_${name}_${text}`, { width: 512, height: 128 }, scene, true);
    const ctx = dt.getContext();
    ctx.fillStyle = bgHex; ctx.fillRect(0, 0, 512, 128);
    ctx.strokeStyle = borderHex; ctx.lineWidth = 10; ctx.strokeRect(5, 5, 502, 118);
    ctx.fillStyle = txtHex; ctx.font = 'bold 52px Arial, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(text, 256, 68);
    dt.update();
    const m = new BABYLON.StandardMaterial(`sm_${name}`, scene);
    m.diffuseTexture = dt;
    m.emissiveColor = new BABYLON.Color3(0.25, 0.25, 0.25);
    m.specularColor = new BABYLON.Color3(0.1, 0.1, 0.1);
    const p = BABYLON.MeshBuilder.CreatePlane(name, { width: w, height: h, sideOrientation: BABYLON.Mesh.DOUBLESIDE }, scene);
    p.material = m;
    p.rotation.y = -Math.PI / 2;
    p.parent = parent;
    return p;
  }

  // Textura de Lajas de Piedra Clara (Patio)
  const patioMat = getTexMat('patio_stone', 256, (ctx, s) => {
    ctx.fillStyle = '#d6cbb3'; ctx.fillRect(0, 0, s, s);
    for (let y = 0; y < s; y += 64) {
      for (let x = 0; x < s; x += 64) {
        const shade = ((x + y) / 64) % 2 === 0 ? '#ebe3d0' : '#dfd5be';
        ctx.fillStyle = shade;
        ctx.fillRect(x + 3, y + 3, 58, 58);
        ctx.strokeStyle = 'rgba(100,85,65,0.45)'; ctx.lineWidth = 2;
        ctx.strokeRect(x + 2, y + 2, 60, 60);
      }
    }
  }, 0.14, 1, 4);

  // Textura de Ladrillo Visto Cruceño (Catedral SCZ)
  const brickMat = getTexMat('scz_brick', 256, (ctx, s) => {
    ctx.fillStyle = '#7c2d12'; ctx.fillRect(0, 0, s, s);
    for (let r = 0; r < 16; r++) {
      const off = (r % 2) * 16;
      for (let c = -1; c < 9; c++) {
        ctx.fillStyle = (r + c) % 3 === 0 ? '#c2410c' : ((r + c) % 2 === 0 ? '#b45309' : '#9a3412');
        ctx.fillRect(c * 32 + off + 2, r * 16 + 2, 28, 12);
      }
    }
  }, 0.1, 2, 2);

  // Textura de Piedra Sillar Labrada (Casa de la Moneda Potosí)
  const ashlarMat = getTexMat('potosi_stone', 256, (ctx, s) => {
    ctx.fillStyle = '#786850'; ctx.fillRect(0, 0, s, s);
    for (let r = 0; r < 8; r++) {
      const off = (r % 2) * 32;
      for (let c = -1; c < 5; c++) {
        ctx.fillStyle = (r + c) % 2 === 0 ? '#d8c9ad' : '#c7b595';
        ctx.fillRect(c * 64 + off + 2, r * 32 + 2, 60, 28);
      }
    }
  }, 0.12, 2, 2);

  // Textura de Tejas Coloniales
  const roofTileMat = getTexMat('roof_tiles', 256, (ctx, s) => {
    ctx.fillStyle = '#5c1f0a'; ctx.fillRect(0, 0, s, s);
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const g = ctx.createLinearGradient(c * 32, r * 32, c * 32 + 32, r * 32);
        g.addColorStop(0, '#c2410c'); g.addColorStop(0.5, '#ea580c'); g.addColorStop(1, '#7c2d12');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.roundRect(c * 32 + 2, r * 32 + 2, 28, 30, [4, 4, 12, 12]); ctx.fill();
      }
    }
  }, 0.18, 2, 2);

  // Textura de Aguayo Boliviano para ponchos de zombis
  function getAguayoMat(baseHex, s1, s2, key) {
    return getTexMat(`ag_${key}`, 128, (ctx, s) => {
      ctx.fillStyle = baseHex; ctx.fillRect(0, 0, s, s);
      ctx.fillStyle = s1; ctx.fillRect(0, 48, s, 16);
      ctx.fillStyle = s2; ctx.fillRect(0, 68, s, 12);
      ctx.fillStyle = '#ffffff';
      for (let x = 8; x < s; x += 20) {
        ctx.beginPath(); ctx.moveTo(x, 51); ctx.lineTo(x + 5, 56); ctx.lineTo(x, 61); ctx.lineTo(x - 5, 56); ctx.closePath(); ctx.fill();
      }
    }, 0.12);
  }

  // Textura de Granos de Choclo
  const cornMat = getTexMat('corn_tex', 128, (ctx, s) => {
    ctx.fillStyle = '#ca8a04'; ctx.fillRect(0, 0, s, s);
    for (let y = 8; y < s; y += 16) {
      for (let x = 8; x < s; x += 16) {
        ctx.fillStyle = '#fde047'; ctx.beginPath(); ctx.ellipse(x, y, 6.5, 5.5, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#fef9c3'; ctx.beginPath(); ctx.arc(x - 2, y - 1.5, 2, 0, Math.PI * 2); ctx.fill();
      }
    }
  }, 0.25, 2, 2);

  // Textura de Rostro HD 256x256 expresivo y detallado para TODOS los Zombis y Jefe Final Evo
  function getFaceMat(skinHex, isBoss = false, isDiablada = false, key = 'z') {
    return getTexMat(`face_v2_${key}`, 256, (ctx, s) => {
      // Sombreado tridimensional de rostro
      const g = ctx.createRadialGradient(s * 0.48, s * 0.44, 18, s * 0.5, s * 0.5, s * 0.52);
      g.addColorStop(0, skinHex); g.addColorStop(1, isBoss ? '#9c6644' : (isDiablada ? '#7f1d1d' : '#4a6b48'));
      ctx.fillStyle = g; ctx.fillRect(0, 0, s, s);
      const cx = s * 0.5, cy = s * 0.5;
      if (isBoss) {
        // Caricatura expresiva y reconocible de Evo Morales Ayma
        ctx.fillStyle = '#09090b';
        ctx.beginPath(); ctx.roundRect(cx - 50, cy - 34, 38, 10, 4); ctx.fill();
        ctx.beginPath(); ctx.roundRect(cx + 12, cy - 34, 38, 10, 4); ctx.fill();
        [cx - 31, cx + 31].forEach((ex) => {
          ctx.fillStyle = '#fff'; ctx.strokeStyle = '#3b1f0e'; ctx.lineWidth = 3;
          ctx.beginPath(); ctx.ellipse(ex, cy - 10, 15, 10, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#111'; ctx.beginPath(); ctx.arc(ex, cy - 10, 6.5, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(ex - 2, cy - 12, 2.2, 0, Math.PI * 2); ctx.fill();
        });
        // Nariz y líneas de expresión
        ctx.strokeStyle = '#6b3416'; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.moveTo(cx, cy - 12); ctx.lineTo(cx + 5, cy + 12); ctx.lineTo(cx - 4, cy + 14); ctx.stroke();
        ctx.fillStyle = '#450a0a'; ctx.strokeStyle = '#291007'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.roundRect(cx - 26, cy + 24, 52, 17, 7); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#fff'; ctx.fillRect(cx - 20, cy + 26, 40, 6);
      } else if (isDiablada) {
        // Máscara barroca de la Diablada de Oruro con filigrana dorada, ojos saltones y colmillos
        ctx.strokeStyle = '#facc15'; ctx.lineWidth = 5;
        ctx.beginPath(); ctx.moveTo(cx - 55, cy - 32); ctx.lineTo(cx, cy - 16); ctx.lineTo(cx + 55, cy - 32); ctx.stroke();
        [cx - 34, cx + 34].forEach((ex) => {
          ctx.fillStyle = '#fef08a'; ctx.strokeStyle = '#450a0a'; ctx.lineWidth = 5;
          ctx.beginPath(); ctx.arc(ex, cy - 10, 22, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#dc2626'; ctx.beginPath(); ctx.arc(ex, cy - 10, 11, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#111'; ctx.beginPath(); ctx.arc(ex, cy - 10, 5.5, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(ex - 3, cy - 13, 3, 0, Math.PI * 2); ctx.fill();
        });
        ctx.fillStyle = '#1f0404'; ctx.strokeStyle = '#facc15'; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.ellipse(cx, cy + 30, 38, 17, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#fff';
        ctx.beginPath(); ctx.moveTo(cx - 26, cy + 17); ctx.lineTo(cx - 17, cy + 37); ctx.lineTo(cx - 8, cy + 17); ctx.fill();
        ctx.beginPath(); ctx.moveTo(cx + 8, cy + 17); ctx.lineTo(cx + 17, cy + 37); ctx.lineTo(cx + 26, cy + 17); ctx.fill();
      } else {
        // Rostro Zombi HD estilo PvZ: ojeras profundas, ojos asimétricos con brillo, cicatriz, nariz y dientes chuecos
        ctx.fillStyle = 'rgba(30,15,40,0.42)';
        ctx.beginPath(); ctx.ellipse(cx - 30, cy - 10, 24, 20, -0.1, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.ellipse(cx + 30, cy - 10, 19, 17, 0.1, 0, Math.PI * 2); ctx.fill();
        // Cejas fruncidas expresivas
        ctx.strokeStyle = '#1f2937'; ctx.lineWidth = 6;
        ctx.beginPath(); ctx.moveTo(cx - 48, cy - 30); ctx.lineTo(cx - 12, cy - 22); ctx.moveTo(cx + 46, cy - 28); ctx.lineTo(cx + 14, cy - 22); ctx.stroke();
        // Ojos asimétricos
        ctx.fillStyle = '#fef9c3'; ctx.strokeStyle = '#111827'; ctx.lineWidth = 3.5;
        ctx.beginPath(); ctx.arc(cx - 30, cy - 9, 18, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.arc(cx + 30, cy - 9, 13.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#111';
        ctx.beginPath(); ctx.arc(cx - 28, cy - 9, 6.5, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(cx + 29, cy - 9, 5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#fff';
        ctx.beginPath(); ctx.arc(cx - 31, cy - 12, 2.5, 0, Math.PI * 2); ctx.arc(cx + 27, cy - 11, 2, 0, Math.PI * 2); ctx.fill();
        // Fosas nasales y boca gruñona con dientes
        ctx.fillStyle = '#2d4a2b';
        ctx.beginPath(); ctx.arc(cx - 5, cy + 10, 3.2, 0, Math.PI * 2); ctx.arc(cx + 5, cy + 10, 3.2, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#3b0712'; ctx.strokeStyle = '#1f2937'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.ellipse(cx, cy + 31, 30, 15, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#fef08a';
        ctx.fillRect(cx - 20, cy + 18, 10, 11); ctx.fillRect(cx - 4, cy + 18, 9, 8); ctx.fillRect(cx + 9, cy + 18, 10, 12);
      }
    }, 0.14);
  }

  // Coordenadas del tablero 3D (5x9)
  const ROWS = 5, COLS = 9, CELL = 2.0;
  const cellToWorld = (row, col) => ({ x: (col - 4) * CELL + 1.0, z: (2 - row) * CELL });

  // =======================================================================
  // 5. ESTADO GLOBAL DEL JUEGO 3D
  // =======================================================================
  const state = {
    mode: 'menu',
    levelCfg: LEVELS.cochabamba,
    sun: 150, score: 0, intiPower: 0, gameSpeed: 1,
    selectedPlant: null, shovelMode: false,
    cooldowns: { kantuta: 0, locoto: 0, saltena: 0, illimani: 0, choclo: 0, aji: 0 },
    grid: [], plants: [], zombies: [], dyingZombies: [], projectiles: [], suns: [], mowers: [], particles: [], scorchMarks: [],
    stageRoot: null, telefericoCabin: null, deptFlag: null, mineCart: null, hoverTile: null, menuActors: null,
    zombiesSpawned: 0, zombiesKilled: 0,
    midWaveDone: false, finalWaveDone: false, bossSpawned: false, bossRef: null,
    waveTimer: 0, nextSpawnDelay: 5, skySunTimer: 0, fireworkTimer: 0
  };
  function resetGrid() { state.grid = []; for (let r = 0; r < ROWS; r++) state.grid[r] = new Array(COLS).fill(null); }
  resetGrid();

  function clearStage() {
    [...state.plants].forEach((p) => p.root && p.root.dispose());
    [...state.zombies].forEach((z) => z.root && z.root.dispose());
    [...state.dyingZombies].forEach((z) => z.root && z.root.dispose());
    [...state.projectiles].forEach((pr) => { if (pr.mesh && !pr.mesh.isDisposed()) { pr.mesh.isVisible = false; projPool.push(pr.mesh); } });
    [...state.suns].forEach((s) => s.root && s.root.dispose());
    [...state.mowers].forEach((m) => m.root && m.root.dispose());
    [...state.particles].forEach((pt) => { if (pt.mesh && !pt.mesh.isDisposed()) { pt.mesh.isVisible = false; partPool.push(pt.mesh); } });
    [...state.scorchMarks].forEach((sc) => { if (sc.mesh) sc.mesh.dispose(); if (sc.mat) sc.mat.dispose(); });
    state.plants = []; state.zombies = []; state.dyingZombies = []; state.projectiles = [];
    state.suns = []; state.mowers = []; state.particles = []; state.scorchMarks = [];
    state.bossRef = null; state.telefericoCabin = null; state.deptFlag = null; state.mineCart = null; state.menuActors = null;
    if (state.stageRoot) state.stageRoot.dispose();
    resetGrid();
  }

  // =======================================================================
  // 6. ESCENARIOS 3D DE ALTA CALIDAD (CÚPULA DE CIELO + 6 MONUMENTOS REALES)
  // =======================================================================
  function buildStage3D(lvl) {
    clearStage();
    scene.fogColor = new BABYLON.Color3(lvl.fog[0], lvl.fog[1], lvl.fog[2]);
    const root = new BABYLON.TransformNode('stageRoot', scene);
    state.stageRoot = root;
    const activeSet = new Set(lvl.activeRows);

    // Cúpula de cielo andino pintado (SkyDome con degradado y nubes suaves!)
    const skyDome = BABYLON.MeshBuilder.CreateSphere('skyDome', { diameter: 155, segments: 20, sideOrientation: BABYLON.Mesh.BACKSIDE }, scene);
    scene.fogStart = 42; scene.fogEnd = 105;
    const skyMat = getTexMat(`sky_${lvl.id}`, 512, (ctx, s) => {
      const g = ctx.createLinearGradient(0, 0, 0, s);
      g.addColorStop(0, lvl.skyTop); g.addColorStop(0.5, lvl.skyMid); g.addColorStop(1, lvl.skyBot);
      ctx.fillStyle = g; ctx.fillRect(0, 0, s, s);
      ctx.fillStyle = 'rgba(255,255,255,0.22)';
      for (let i = 0; i < 10; i++) {
        ctx.beginPath(); ctx.ellipse((i * 73) % s, 140 + (i % 4) * 35, 55, 14, 0, 0, Math.PI * 2); ctx.fill();
      }
    }, 0, 1, 1, '#ffffff');
    skyMat.disableLighting = true;
    skyMat.emissiveTexture = skyMat.diffuseTexture;
    skyDome.material = skyMat;
    skyDome.isPickable = false;
    skyDome.parent = root;

    // Terreno expansivo 140x140 hasta el horizonte (NUNCA más una losa flotando en el vacío!)
    const groundPalette = {
      1: ['#4d8c37', '#3c7329'], // Valle verde de Cochabamba
      2: ['#7a6d56', '#5e5340'], // Altiplano paceño
      3: ['#6b5a49', '#4f4134'], // Meseta de Oruro
      4: ['#4a9435', '#367525'], // Llanura tropical cruceña
      5: ['#6a8e36', '#537326'], // Valles soleados de Tarija
      6: ['#7c5840', '#5e412e']  // Tierra rojiza minera de Potosí
    }[lvl.num];

    const worldGroundMat = getTexMat(`wg_${lvl.id}`, 256, (ctx, sz) => {
      const g = ctx.createLinearGradient(0, 0, sz, sz);
      g.addColorStop(0, groundPalette[0]); g.addColorStop(1, groundPalette[1]);
      ctx.fillStyle = g; ctx.fillRect(0, 0, sz, sz);
      for (let i = 0; i < 60; i++) {
        ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.06)';
        ctx.beginPath(); ctx.ellipse((i * 47) % sz, (i * 83) % sz, 22, 12, i, 0, Math.PI * 2); ctx.fill();
      }
    }, 0.04, 10, 10);

    const worldGround = BABYLON.MeshBuilder.CreateGround('worldGround', { width: 150, height: 150 }, scene);
    worldGround.position.set(0, -0.09, 0);
    worldGround.material = worldGroundMat;
    worldGround.receiveShadows = true;
    worldGround.isPickable = false;
    worldGround.parent = root;

    // 5x9 Baldosas de césped 3D con texturas pintadas HD!
    const grassL = getGrassMat('#74db47', '#58bc33', '#bef264', '#266916', `gL_${lvl.id}`);
    const grassD = getGrassMat('#56b832', '#3f9624', '#86efac', '#1d5412', `gD_${lvl.id}`);
    const dirtMat = getTexMat('dirt_tile', 256, (ctx, sz) => {
      ctx.fillStyle = '#bda88a'; ctx.fillRect(0, 0, sz, sz);
      for (let i = 0; i < 40; i++) {
        ctx.fillStyle = i % 2 === 0 ? 'rgba(90,70,45,0.2)' : 'rgba(255,255,255,0.12)';
        ctx.beginPath(); ctx.ellipse((i * 53) % sz, (i * 89) % sz, 10, 6, i, 0, Math.PI * 2); ctx.fill();
      }
    }, 0.05);

    for (let r = 0; r < ROWS; r++) {
      const isAct = activeSet.has(r);
      for (let c = 0; c < COLS; c++) {
        const { x, z } = cellToWorld(r, c);
        const tile = BABYLON.MeshBuilder.CreateBox(`tile_${r}_${c}`, { width: CELL - 0.02, height: 0.18, depth: CELL - 0.02 }, scene);
        tile.position.set(x, 0, z);
        if (isAct) {
          tile.material = (r + c) % 2 === 0 ? grassL : grassD;
          tile.metadata = { isTile: true, row: r, col: c };
        } else {
          tile.material = dirtMat;
        }
        tile.receiveShadows = true;
        tile.parent = root;
      }
    }

    // Borde de ladrillo/piedra rodeando el jardín frontal y trasero (aspecto diorama cuidado!)
    const frontCurb = BABYLON.MeshBuilder.CreateBox('fCurb', { width: 22.8, height: 0.22, depth: 0.35 }, scene);
    frontCurb.position.set(0.5, 0.04, -5.2); frontCurb.material = patioMat; frontCurb.receiveShadows = true; frontCurb.parent = root;

    // Acera de piedra clara texturizada (Patio izquierdo)
    const patio = BABYLON.MeshBuilder.CreateBox('patio', { width: 2.6, height: 0.22, depth: 10.6 }, scene);
    patio.position.set(-9.3, 0.02, 0); patio.material = patioMat; patio.receiveShadows = true; patio.parent = root;

    for (let gz = -4.6; gz <= 4.6; gz += 0.65) {
      const tuft = BABYLON.MeshBuilder.CreateSphere('tuft', { diameter: 0.42 }, scene);
      tuft.position.set(-8.02, 0.12, gz); tuft.scaling.y = 0.45;
      tuft.material = getMat('#5ec436', 0.05); tuft.isPickable = false; tuft.parent = root;
    }

    // Acera derecha empedrada SOLO del largo exacto del jardín (depth: 10.6, NUNCA invade casas ni el fondo!)
    const curb = BABYLON.MeshBuilder.CreateBox('curb', { width: 0.35, height: 0.24, depth: 10.6 }, scene);
    curb.position.set(10.18, 0.04, 0); curb.material = getMat('#dfd5be', 0.1); curb.receiveShadows = true; curb.parent = root;
    const roadMat = getTexMat('cobble_road_v3', 256, (ctx, sz) => {
      ctx.fillStyle = '#57534e'; ctx.fillRect(0, 0, sz, sz);
      for (let row = 0; row < 8; row++) {
        const y = row * 32;
        const ox = (row % 2) * 32;
        for (let col = -1; col < 5; col++) {
          const x = col * 64 + ox;
          ctx.fillStyle = (row + col) % 2 === 0 ? '#6b655f' : '#4b4742';
          ctx.fillRect(x + 2, y + 2, 60, 28);
        }
      }
    }, 0.05, 1, 3);
    const road = BABYLON.MeshBuilder.CreateGround('road', { width: 3.4, height: 10.6 }, scene);
    road.position.set(12.05, 0.05, 0); road.material = roadMat; road.receiveShadows = true; road.isPickable = false; road.parent = root;
    const roadCurbR = BABYLON.MeshBuilder.CreateBox('curbR', { width: 0.28, height: 0.2, depth: 10.6 }, scene);
    roadCurbR.position.set(13.85, 0.02, 0); roadCurbR.material = getMat('#dfd5be', 0.1); roadCurbR.parent = root;

    // Texturas orgánicas reales de follaje, corteza, casas coloniales y palmera
    const makeFoliageMat = (key, darkHex, midHex, hiHex) => getTexMat(key, 128, (ctx, sz) => {
      ctx.fillStyle = darkHex; ctx.fillRect(0, 0, sz, sz);
      for (let i = 0; i < 90; i++) {
        ctx.fillStyle = i % 3 === 0 ? hiHex : (i % 2 === 0 ? midHex : darkHex);
        ctx.beginPath();
        ctx.ellipse((i * 37) % sz, (i * 53) % sz, 11 + (i % 5), 7 + (i % 4), i * 0.7, 0, Math.PI * 2);
        ctx.fill();
      }
    }, 0.05, 2, 2);

    const leafGreenMat = makeFoliageMat('lf_green', '#14532d', '#15803d', '#22c55e');
    const leafOliveMat = makeFoliageMat('lf_olive', '#365314', '#4d7c0f', '#65a30d');
    const leafPurpleMat = makeFoliageMat('lf_purple', '#6b21a8', '#9333ea', '#c084fc');
    const leafPinkMat = makeFoliageMat('lf_pink', '#be185d', '#ec4899', '#f9a8d4');
    const leafGoldMat = makeFoliageMat('lf_gold', '#b45309', '#eab308', '#fde047');
    const leafCypressMat = makeFoliageMat('lf_cypress', '#064e3b', '#14532d', '#166534');
    const barkMat = getTexMat('bark_tex', 128, (ctx, sz) => {
      ctx.fillStyle = '#5c3a21'; ctx.fillRect(0, 0, sz, sz);
      ctx.fillStyle = '#3f2412';
      for (let x = 0; x < sz; x += 12) ctx.fillRect(x, 0, 4, sz);
    }, 0.04, 1, 2);

    // Textura realista de fachada colonial con puerta de madera, ventanas con postigos y zócalo de piedra
    const makeColonialHouseMat = (key, wallHex, trimHex) => getTexMat(key, 256, (ctx, sz) => {
      ctx.fillStyle = wallHex; ctx.fillRect(0, 0, sz, sz);
      // Zócalo de piedra
      ctx.fillStyle = '#948673'; ctx.fillRect(0, sz - 44, sz, 44);
      ctx.strokeStyle = '#6b5e4d'; ctx.lineWidth = 2;
      for (let x = 0; x < sz; x += 32) ctx.strokeRect(x, sz - 44, 32, 22);
      // Puerta central arqueada de madera con marco
      ctx.fillStyle = '#4a1f0b';
      ctx.beginPath(); ctx.roundRect(102, 134, 52, 86, [24, 24, 0, 0]); ctx.fill();
      ctx.strokeStyle = trimHex; ctx.lineWidth = 4; ctx.stroke();
      ctx.fillStyle = '#facc15'; ctx.beginPath(); ctx.arc(142, 180, 3.5, 0, Math.PI * 2); ctx.fill();
      // 4 Ventanas coloniales con luz cálida y postigos
      [[24, 42], [176, 42], [24, 138], [176, 138]].forEach(([wx, wy]) => {
        ctx.fillStyle = trimHex; ctx.fillRect(wx - 6, wy - 4, 64, 58);
        ctx.fillStyle = '#fef08a'; ctx.fillRect(wx, wy, 52, 50);
        ctx.strokeStyle = '#451a03'; ctx.lineWidth = 3;
        ctx.strokeRect(wx, wy, 52, 50);
        ctx.beginPath(); ctx.moveTo(wx + 26, wy); ctx.lineTo(wx + 26, wy + 50); ctx.moveTo(wx, wy + 25); ctx.lineTo(wx + 52, wy + 25); ctx.stroke();
      });
      // Cornisa superior
      ctx.fillStyle = trimHex; ctx.fillRect(0, 0, sz, 14);
    }, 0.08);

    const shrubMat = (lvl.num === 6 || lvl.num === 3 || lvl.num === 2) ? leafOliveMat : leafGreenMat;

    // Arbusto suave y frondoso (optimizado para 60 FPS)
    const addNaturalShrub = (sx, sz, sc = 1.0, flowerHex = null) => {
      const sh = new BABYLON.TransformNode('sh', scene);
      sh.position.set(sx, 0, sz); sh.parent = root;
      [[0, 0.42, 0, 0.78, 0.56, 0.68], [-0.46, 0.3, 0.1, 0.52, 0.4, 0.48], [0.46, 0.32, -0.08, 0.54, 0.42, 0.5]].forEach(([px, py, pz, rx, ry, rz]) => {
        const m = BABYLON.MeshBuilder.CreateSphere('lf', { diameter: 2, segments: 7 }, scene);
        m.position.set(px * sc, py * sc, pz * sc); m.scaling.set(rx * sc, ry * sc, rz * sc);
        m.material = shrubMat; m.isPickable = false; m.parent = sh;
      });
      if (flowerHex) {
        [[-0.3, 0.65, 0.35], [0.25, 0.72, 0.3], [0, 0.85, 0.15]].forEach(([fx, fy, fz]) => {
          const fl = BABYLON.MeshBuilder.CreateSphere('fl', { diameter: 0.16 * sc, segments: 6 }, scene);
          fl.position.set(fx * sc, fy * sc, fz * sc);
          fl.material = getMat(flowerHex, 0.1, flowerHex); fl.isPickable = false; fl.parent = sh;
        });
      }
    };

    // Macetero colonial de terracota para el borde frontal (ordenado y limpio, sin rocas pegadas a arbustos)
    const addPlanter = (px, pz, flowerHex) => {
      const pl = new BABYLON.TransformNode('pl', scene);
      pl.position.set(px, 0, pz); pl.parent = root;
      const pot = addShadow(BABYLON.MeshBuilder.CreateCylinder('pot', { diameterTop: 0.78, diameterBottom: 0.55, height: 0.52, tessellation: 10 }, scene));
      pot.position.y = 0.26; pot.material = getMat('#b45309', 0.12); pot.isPickable = false; pot.parent = pl;
      const rim = BABYLON.MeshBuilder.CreateTorus('prim', { diameter: 0.78, thickness: 0.09, tessellation: 12 }, scene);
      rim.position.y = 0.52; rim.material = getMat('#9a3412', 0.15); rim.isPickable = false; rim.parent = pl;
      const bush = BABYLON.MeshBuilder.CreateSphere('pb', { diameter: 0.76, segments: 10 }, scene);
      bush.position.y = 0.74; bush.scaling.set(1.05, 0.78, 1.05); bush.material = shrubMat; bush.isPickable = false; bush.parent = pl;
      if (flowerHex) {
        [[-0.18, 0.98, 0.12], [0.2, 0.94, 0.14], [0, 1.06, -0.05]].forEach(([fx, fy, fz]) => {
          const f = BABYLON.MeshBuilder.CreateSphere('pf', { diameter: 0.16, segments: 6 }, scene);
          f.position.set(fx, fy, fz); f.material = getMat(flowerHex, 0.1, flowerHex); f.isPickable = false; f.parent = pl;
        });
      }
    };

    // Árboles 3D estilizados y realistas (copas cohesivas de un solo tono armonioso, tronco con ramas, palmeras arqueadas)
    const addTree = (tx, tz, height = 3.6, crownMat = leafGreenMat, type = 'broad') => {
      const tr = new BABYLON.TransformNode('tree', scene);
      tr.position.set(tx, 0, tz); tr.parent = root;
      if (type === 'cypress') {
        const trunk = BABYLON.MeshBuilder.CreateCylinder('tk', { diameterTop: 0.24, diameterBottom: 0.36, height: 1.1, tessellation: 8 }, scene);
        trunk.position.y = 0.55; trunk.material = barkMat; trunk.isPickable = false; trunk.parent = tr;
        // Ciprés multicapa suave (3 copas ovaladas superpuestas en vez de un pincho rígido)
        [[1.7, 1.35, 1.6], [2.85, 1.05, 1.5], [3.85, 0.68, 1.3]].forEach(([cy, rad, sy]) => {
          const tier = BABYLON.MeshBuilder.CreateSphere('cy', { diameter: rad, segments: 10 }, scene);
          tier.position.y = cy; tier.scaling.set(1, sy, 1); tier.material = leafCypressMat; tier.isPickable = false; tier.parent = tr;
        });
      } else if (type === 'palm') {
        // Palmera Motacú realista con tronco anillado levemente curvado, cocos y hojas arqueadas en 2 tramos!
        let curX = 0, curY = 0;
        const lean = Math.sin(tx * 0.8) * 0.14;
        for (let s = 0; s < 5; s++) {
          const seg = BABYLON.MeshBuilder.CreateCylinder('ps', { diameterTop: 0.36 - s * 0.03, diameterBottom: 0.42 - s * 0.03, height: 0.85, tessellation: 8 }, scene);
          seg.position.set(curX, curY + 0.4, 0); seg.rotation.z = -lean * (s + 1) * 0.25;
          seg.material = barkMat; seg.isPickable = false; seg.parent = tr;
          curX += lean * 0.22; curY += 0.78;
        }
        // Cocos bajo la copa
        for (let c = 0; c < 3; c++) {
          const coco = BABYLON.MeshBuilder.CreateSphere('cc', { diameter: 0.28, segments: 8 }, scene);
          coco.position.set(curX + Math.cos(c * 2.1) * 0.24, curY - 0.12, Math.sin(c * 2.1) * 0.24);
          coco.material = getMat('#5c2810', 0.15); coco.isPickable = false; coco.parent = tr;
        }
        // 8 hojas arqueadas elegantes en 2 segmentos (suben y luego caen con gracia)
        for (let a = 0; a < 8; a++) {
          const ang = (a / 8) * Math.PI * 2 + tx * 0.3;
          const fPivot = new BABYLON.TransformNode('fp', scene);
          fPivot.position.set(curX, curY + 0.05, 0); fPivot.rotation.y = ang; fPivot.parent = tr;
          const inner = BABYLON.MeshBuilder.CreateBox('fi', { width: 1.35, height: 0.07, depth: 0.44 }, scene);
          inner.position.set(0.62, 0.22, 0); inner.rotation.z = 0.28; inner.material = leafGreenMat; inner.isPickable = false; inner.parent = fPivot;
          const outer = BABYLON.MeshBuilder.CreateBox('fo', { width: 1.25, height: 0.06, depth: 0.32 }, scene);
          outer.position.set(1.72, 0.04, 0); outer.rotation.z = -0.45; outer.material = leafGreenMat; outer.isPickable = false; outer.parent = fPivot;
        }
      } else {
        // Árbol frondoso realista: tronco con textura de corteza + 3 ramas + copa armoniosa de 7 esferas suaves
        const trunk = BABYLON.MeshBuilder.CreateCylinder('tk', { diameterTop: 0.26, diameterBottom: 0.48, height: height * 0.62, tessellation: 10 }, scene);
        trunk.position.y = height * 0.31; trunk.material = barkMat; trunk.isPickable = false; trunk.parent = tr;
        [-0.45, 0.45].forEach((ang) => {
          const br = BABYLON.MeshBuilder.CreateCylinder('br', { diameterTop: 0.14, diameterBottom: 0.22, height: 1.1, tessellation: 7 }, scene);
          br.position.set(ang * 0.65, height * 0.56, 0); br.rotation.z = -ang; br.material = barkMat; br.isPickable = false; br.parent = tr;
        });
        const crownY = height * 0.78;
        [[0, crownY + 0.2, 0, 2.25], [-0.95, crownY - 0.1, 0.35, 1.65], [0.95, crownY - 0.05, -0.3, 1.7], [0.1, crownY - 0.15, 0.85, 1.55], [-0.15, crownY - 0.1, -0.82, 1.55], [0, crownY + 0.82, 0, 1.5]].forEach(([cx, cy, cz, d]) => {
          const c = BABYLON.MeshBuilder.CreateSphere('tc', { diameter: d, segments: 10 }, scene);
          c.position.set(cx, cy, cz); c.scaling.y = 0.82;
          c.material = crownMat; c.isPickable = false; c.parent = tr;
        });
      }
    };

    // Helper de techo colonial a dos aguas 100% hermético (hastiales triangulares exactos + faldones de teja con alero!)
    const addGablePrism = (name, w, d, rh, mat, parent, yBase) => {
      const hw = w / 2, hd = d / 2;
      const pos = [
        // Triángulo izquierdo (-hw)
        -hw, 0, -hd,  -hw, 0, hd,  -hw, rh, 0,
        // Triángulo derecho (+hw)
         hw, 0,  hd,   hw, 0, -hd,  hw, rh, 0
      ];
      const idx = [0, 1, 2, 3, 4, 5];
      const norm = [];
      BABYLON.VertexData.ComputeNormals(pos, idx, norm);
      const vd = new BABYLON.VertexData();
      vd.positions = pos; vd.indices = idx; vd.normals = norm;
      const m = new BABYLON.Mesh(name, scene);
      vd.applyToMesh(m);
      m.position.y = yBase;
      m.material = mat; m.isPickable = false; m.parent = parent;
      return m;
    };

    const addColonialHouse = (hx, hz, w, h, d, wallMat, roofHex = null) => {
      const hs = new BABYLON.TransformNode('chouse', scene);
      hs.position.set(hx, 0, hz); hs.parent = root;
      const body = BABYLON.MeshBuilder.CreateBox('hb', { width: w, height: h, depth: d }, scene);
      body.position.y = h / 2; body.material = wallMat; body.isPickable = false; body.parent = hs;

      const rh = 1.05; // altura exacta de la cumbrera
      const ov = 0.28; // alero sobresaliente
      const run = d / 2 + ov;
      const rise = rh + 0.14;
      const slopeLen = Math.hypot(run, rise);
      const ang = Math.atan2(rise, run);
      const rMat = roofHex ? getMat(roofHex, 0.2) : roofTileMat;
      const gableMat = getMat('#e7dcc8', 0.06);

      // Hastiales triangulares sólidos a izquierda y derecha (CERO huecos!)
      addGablePrism('hgab', w - 0.02, d - 0.02, rh, gableMat, hs, h);

      // Faldón delantero (-Z mirando hacia la cámara) y trasero (+Z), unidos matemáticamente en la cumbrera
      const midY = h + rh - rise / 2 + 0.04;
      const midZ = run / 2;
      const sFront = BABYLON.MeshBuilder.CreateBox('hrF', { width: w + 0.44, height: 0.14, depth: slopeLen }, scene);
      sFront.position.set(0, midY, -midZ); sFront.rotation.x = -ang; sFront.material = rMat; sFront.isPickable = false; sFront.parent = hs;
      const sBack = BABYLON.MeshBuilder.CreateBox('hrB', { width: w + 0.44, height: 0.14, depth: slopeLen }, scene);
      sBack.position.set(0, midY, midZ); sBack.rotation.x = ang; sBack.material = rMat; sBack.isPickable = false; sBack.parent = hs;

      // Cumbrera redondeada de teja sellando la unión superior
      const ridge = BABYLON.MeshBuilder.CreateCylinder('hrg', { diameter: 0.24, height: w + 0.48, tessellation: 8 }, scene);
      ridge.rotation.z = Math.PI / 2; ridge.position.set(0, h + rh + 0.08, 0);
      ridge.material = getMat(roofHex || '#9a3412', 0.18); ridge.isPickable = false; ridge.parent = hs;
    };

    const addStreetLamp = (lx, lz) => {
      const lp = new BABYLON.TransformNode('sl', scene);
      lp.position.set(lx, 0, lz); lp.parent = root;
      const pole = addShadow(BABYLON.MeshBuilder.CreateCylinder('slp', { diameterTop: 0.1, diameterBottom: 0.18, height: 3.1, tessellation: 8 }, scene));
      pole.position.y = 1.55; pole.material = getMat('#1f2937', 0.35); pole.isPickable = false; pole.parent = lp;
      const cap = BABYLON.MeshBuilder.CreateCylinder('slc', { diameterTop: 0.06, diameterBottom: 0.5, height: 0.22, tessellation: 8 }, scene);
      cap.position.y = 3.25; cap.material = getMat('#111827', 0.4); cap.isPickable = false; cap.parent = lp;
      const bulb = BABYLON.MeshBuilder.CreateSphere('slb', { diameter: 0.32, segments: 8 }, scene);
      bulb.position.y = 3.05; bulb.material = getMat('#fef08a', 0, '#f59e0b'); bulb.isPickable = false; bulb.parent = lp;
    };

    const addRock = (rx, rz, sc = 1) => {
      const rk = addShadow(BABYLON.MeshBuilder.CreateIcoSphere('rk', { radius: 0.52 * sc, subdivisions: 2, flat: true }, scene));
      rk.position.set(rx, 0.22 * sc, rz); rk.scaling.set(1.35, 0.68, 1.05); rk.rotation.y = rx * 1.4;
      rk.material = getMat(lvl.num === 6 ? '#78350f' : '#64748b', 0.08); rk.isPickable = false; rk.parent = root;
    };

    // ZONA 2: Cerca de madera limpia en z = 5.32 (termina antes de la calle en x = 10.0!)
    const fRailTop = BABYLON.MeshBuilder.CreateBox('fRailT', { width: 19.6, height: 0.14, depth: 0.1 }, scene);
    fRailTop.position.set(0.3, 0.92, 5.32); fRailTop.material = getMat('#92400e', 0.1); fRailTop.parent = root;
    const fRailBot = BABYLON.MeshBuilder.CreateBox('fRailB', { width: 19.6, height: 0.14, depth: 0.1 }, scene);
    fRailBot.position.set(0.3, 0.42, 5.32); fRailBot.material = getMat('#78350f', 0.1); fRailBot.parent = root;
    for (let cx = -9.2; cx <= 9.8; cx += 1.9) {
      const post = BABYLON.MeshBuilder.CreateBox('fPost', { width: 0.18, height: 1.15, depth: 0.18 }, scene);
      post.position.set(cx, 0.56, 5.32); post.material = getMat('#78350f', 0.1); post.parent = root;
    }

    // ZONA 3: Setos naturales frondosos detrás de la cerca (z = 6.55, x = -8.6..9.0 — CERO superposición con calle o casas!)
    const flHex = { 1: '#c084fc', 2: '#facc15', 3: '#ef4444', 4: '#f472b6', 5: '#a855f7', 6: null }[lvl.num];
    for (let bx = -8.4; bx <= 9.0; bx += 2.45) {
      const sc = 0.88 + Math.abs(Math.sin(bx * 1.2)) * 0.25;
      addNaturalShrub(bx, 6.55, sc, Math.abs(Math.sin(bx * 2)) > 0.4 ? flHex : null);
    }

    // ZONA 0: Borde frontal elegante con maceteros coloniales y faroles (ordenado y limpio!)
    [-7.2, -2.2, 2.8, 7.8].forEach((fx) => addPlanter(fx, -6.0, flHex));
    addStreetLamp(-8.2, 5.65); addStreetLamp(9.8, 5.65); addStreetLamp(10.0, -5.65);

    // =======================================================================
    // ZONA 4 (z = 10.5..15.0): AMBIENTACIÓN REALISTA Y ORDENADA POR DEPARTAMENTO
    // (Cero objetos tocando montañas [z>=24] y cero objetos invadiendo la calle [x=10.2..15.0]!)
    // =======================================================================
    if (lvl.num === 1) {
      // COCHABAMBA: Casitas coloniales vallunas con puertas/ventanas + Jacarandás frondosos bien espaciados
      const cbaHouse1 = makeColonialHouseMat('cba_h1', '#fef3c7', '#92400e');
      const cbaHouse2 = makeColonialHouseMat('cba_h2', '#fed7aa', '#78350f');
      [-6.5, 0.5, 7.2].forEach((hx, hi) => addColonialHouse(hx, 12.2, 3.6, 2.5, 2.6, hi % 2 === 0 ? cbaHouse1 : cbaHouse2));
      [-10.5, -2.8, 4.0, 17.5].forEach((tx, ti) => addTree(tx, 10.6 + (ti % 2) * 1.4, 3.8, ti % 2 === 0 ? leafPurpleMat : leafGreenMat, 'broad'));
      addTree(17.5, -2.5, 3.5, leafPurpleMat, 'broad');
    } else if (lvl.num === 2) {
      // LA PAZ: Laderas paceñas ordenadas con ventanas iluminadas y cholets + Torre de Mi Teleférico al costado derecho
      const lpWinMat = getTexMat('lp_house_v2', 256, (ctx, sz) => {
        ctx.fillStyle = '#b45309'; ctx.fillRect(0, 0, sz, sz);
        ctx.fillStyle = '#7c2d12'; for (let y = 0; y < sz; y += 22) ctx.fillRect(0, y, sz, 3);
        [[28, 30], [104, 30], [180, 30], [28, 110], [104, 110], [180, 110]].forEach(([wx, wy]) => {
          ctx.fillStyle = '#fef08a'; ctx.fillRect(wx, wy, 44, 52);
          ctx.strokeStyle = '#451a03'; ctx.lineWidth = 4; ctx.strokeRect(wx, wy, 44, 52);
        });
        ctx.fillStyle = '#451a03'; ctx.fillRect(102, 192, 52, 64);
      }, 0.1);
      const choletMat = getTexMat('lp_cholet_v2', 256, (ctx, sz) => {
        ctx.fillStyle = '#0284c7'; ctx.fillRect(0, 0, sz, sz);
        ctx.fillStyle = '#facc15'; ctx.fillRect(0, 0, sz, 22); ctx.fillRect(0, 110, sz, 16);
        ctx.fillStyle = '#bae6fd'; ctx.fillRect(24, 34, 208, 62); ctx.fillRect(24, 140, 208, 62);
      }, 0.35);
      for (let i = 0; i < 6; i++) {
        const hx = -9.5 + i * 3.8, hh = 3.0 + (i % 3) * 0.75;
        addColonialHouse(hx, 11.4, 3.1, hh, 2.4, i === 3 ? choletMat : lpWinMat, i % 2 === 0 ? '#991b1b' : '#475569');
      }
      for (let i = 0; i < 5; i++) {
        const hx = -7.5 + i * 4.2, hh = 4.2 + (i % 2) * 0.85;
        addColonialHouse(hx, 15.8, 3.3, hh, 2.5, i === 1 ? choletMat : lpWinMat, '#334155');
      }
      // Torre metálica del Teleférico al lado derecho fuera de la calle (x = 16.5)
      const pylon = addShadow(BABYLON.MeshBuilder.CreateCylinder('pylon', { diameterTop: 0.3, diameterBottom: 0.65, height: 7.2 }, scene));
      pylon.position.set(16.5, 3.6, 4.4); pylon.material = getMat('#cbd5e1', 0.5); pylon.parent = root;
      const crossArm = BABYLON.MeshBuilder.CreateBox('pArm', { width: 0.3, height: 0.25, depth: 2.6 }, scene);
      crossArm.position.set(16.5, 6.4, 4.4); crossArm.material = getMat('#dc2626', 0.4); crossArm.parent = root;
    } else if (lvl.num === 3) {
      // ORURO: Casas coloniales de la Avenida del Carnaval CON puertas, ventanas y balcones + arco sobre la calle
      const orMats = [
        makeColonialHouseMat('or_h1', '#fef3c7', '#7c2d12'),
        makeColonialHouseMat('or_h2', '#fed7aa', '#991b1b'),
        makeColonialHouseMat('or_h3', '#e0f2fe', '#1e3a8a'),
        makeColonialHouseMat('or_h4', '#fde68a', '#78350f')
      ];
      for (let i = 0; i < 6; i++) {
        addColonialHouse(-9.2 + i * 3.7, 11.8, 3.2, 3.2 + (i % 2) * 0.5, 2.5, orMats[i % 4]);
      }
      // Arco festivo sobre la calle derecha (x = 12.6, columnas en bordes de la calle sin estorbar zombis)
      [-2.8, 2.8].forEach((az) => {
        const col = addShadow(BABYLON.MeshBuilder.CreateCylinder('oac', { diameter: 0.34, height: 4.8 }, scene));
        col.position.set(15.2, 2.4, az); col.material = getMat('#d52b1e', 0.2); col.parent = root;
      });
      const archTop = BABYLON.MeshBuilder.CreateBox('oat', { width: 0.42, height: 0.65, depth: 6.2 }, scene);
      archTop.position.set(15.2, 4.8, 0); archTop.material = getMat('#facc15', 0.25); archTop.parent = root;
    } else if (lvl.num === 4) {
      // SANTA CRUZ: Palmeras Motacú arqueadas + Tajibos en flor (rosado/dorado cohesivos) + Galería cruceña al fondo
      [-9.5, -3.5, 2.5, 8.2, 17.2].forEach((px, pi) => addTree(px, 10.2 + (pi % 2) * 1.4, 4.4, leafGreenMat, 'palm'));
      [-6.5, 5.5, 17.5].forEach((tx, ti) => addTree(tx, 13.6, 3.8, ti % 2 === 0 ? leafPinkMat : leafGoldMat, 'broad'));
      addTree(17.4, -3.2, 4.0, leafGreenMat, 'palm');
      // Galería cruceña colonial limpia detrás en z = 15.8 (lejos de las montañas en z >= 26!)
      for (let i = 0; i < 5; i++) {
        const pil = addShadow(BABYLON.MeshBuilder.CreateBox('scgp', { width: 0.45, height: 2.7, depth: 0.45 }, scene));
        pil.position.set(-7.5 + i * 4.0, 1.35, 15.8); pil.material = brickMat; pil.parent = root;
      }
      const gRoof = addShadow(BABYLON.MeshBuilder.CreateBox('scgr', { width: 18.0, height: 0.35, depth: 2.6 }, scene));
      gRoof.position.set(0.5, 2.85, 16.0); gRoof.rotation.x = 0.16; gRoof.material = roofTileMat; gRoof.parent = root;
    } else if (lvl.num === 5) {
      // TARIJA: Viñedos ordenados estrictamente dentro de x = -8.5..8.5 (sin invadir la calle!) + Cipreses multicapa
      for (let rowV = 0; rowV < 2; rowV++) {
        const zBase = 8.6 + rowV * 4.0;
        for (let vx = -8.2; vx <= 8.2; vx += 3.25) {
          [zBase, zBase + 2.6].forEach((pz) => {
            const stk = BABYLON.MeshBuilder.CreateCylinder('vs', { diameter: 0.13, height: 1.7 }, scene);
            stk.position.set(vx, 0.85, pz); stk.material = barkMat; stk.parent = root;
          });
          const wire = BABYLON.MeshBuilder.CreateCylinder('vw', { diameter: 0.04, height: 2.7 }, scene);
          wire.rotation.x = Math.PI / 2; wire.position.set(vx, 1.38, zBase + 1.3); wire.material = getMat('#94a3b8', 0.3); wire.parent = root;
          for (let vz = zBase + 0.35; vz <= zBase + 2.35; vz += 0.65) {
            const fol = addShadow(BABYLON.MeshBuilder.CreateSphere('vf', { diameter: 0.88, segments: 8 }, scene));
            fol.position.set(vx, 1.24, vz); fol.scaling.set(0.75, 0.92, 1.12);
            fol.material = leafGreenMat; fol.parent = root;
            const gr = BABYLON.MeshBuilder.CreateSphere('vg', { diameter: 0.24, segments: 6 }, scene);
            gr.position.set(vx - 0.3, 0.94, vz); gr.material = getMat('#6b21a8', 0.45); gr.parent = root;
          }
        }
      }
      // Cipreses chapacos elegantes a los costados (fuera de la calle y lejos de las montañas)
      [-11.5, 17.0, 19.5].forEach((cx, ci) => addTree(cx, 9.2 + ci * 2.0, 4.4, leafCypressMat, 'cypress'));
      addTree(17.2, -3.2, 4.0, leafCypressMat, 'cypress');
    } else {
      // POTOSÍ: Patio minero 100% visible (muro colonial a la izquierda, bocamina + rieles + carrito animado al centro-derecha!)
      const wall = BABYLON.MeshBuilder.CreateBox('pw', { width: 7.2, height: 1.3, depth: 0.5 }, scene);
      wall.position.set(-5.6, 0.65, 9.5); wall.material = ashlarMat; wall.parent = root;
      const wallCap = BABYLON.MeshBuilder.CreateBox('pwc', { width: 7.4, height: 0.16, depth: 0.65 }, scene);
      wallCap.position.set(-5.6, 1.36, 9.5); wallCap.material = getMat('#d6c7ae', 0.12); wallCap.parent = root;

      // Bocamina realista del Cerro Rico (farallón rocoso escarpado de 6 bloques minerales + túnel de madera con puntales + letrero)
      const rockTones = ['#7c2d12', '#9a3412', '#6b250e', '#854d0e'];
      [
        [-2.2, 2.1, 13.8, 4.2, 3.8, 3.0, 0],
        [-4.5, 1.4, 13.0, 2.8, 2.6, 2.6, 1],
        [ 0.6, 1.5, 13.4, 3.0, 2.9, 2.8, 2],
        [-1.8, 3.5, 14.4, 3.2, 2.2, 2.5, 1],
        [-3.4, 0.8, 11.5, 1.8, 1.6, 1.8, 2],
        [ 1.2, 0.9, 11.6, 1.9, 1.8, 1.8, 0]
      ].forEach(([rx, ry, rz, sx, sy, sz, ci], ri) => {
        const crag = BABYLON.MeshBuilder.CreateCylinder(`mcrg_${ri}`, { diameterTop: sx * 0.55, diameterBottom: sx, height: sy, tessellation: 7 }, scene);
        crag.position.set(rx, ry, rz); crag.scaling.set(1, 1, sz / sx); crag.rotation.y = ri * 0.9;
        crag.material = getMat(rockTones[ci], 0.05); crag.parent = root;
      });
      // Túnel oscuro profundo + marcos de madera reforzados con vigas y diagonales
      const tunnelOuter = BABYLON.MeshBuilder.CreateBox('mTunO', { width: 3.0, height: 2.8, depth: 2.6 }, scene);
      tunnelOuter.position.set(-1.2, 1.4, 11.8); tunnelOuter.material = getMat('#1c100a', 0.05); tunnelOuter.parent = root;
      const hole = BABYLON.MeshBuilder.CreateBox('mhole', { width: 2.35, height: 2.4, depth: 0.4 }, scene);
      hole.position.set(-1.2, 1.2, 10.65); hole.material = getMat('#050507', 0); hole.parent = root;
      [10.45, 11.1].forEach((tz) => {
        [-1.35, 1.35].forEach((mx) => {
          const beam = BABYLON.MeshBuilder.CreateBox('mbm', { width: 0.32, height: 2.85, depth: 0.34 }, scene);
          beam.position.set(-1.2 + mx, 1.42, tz); beam.material = barkMat; beam.parent = root;
        });
        const lintel = BABYLON.MeshBuilder.CreateBox('mln', { width: 3.3, height: 0.34, depth: 0.4 }, scene);
        lintel.position.set(-1.2, 2.88, tz); lintel.material = barkMat; lintel.parent = root;
      });
      // Tablón de madera "MINA CERRO RICO" sobre la entrada + farol minero encendido
      const mSign = makeSignPlane('mSign', 'MINA CERRO RICO', '#451a03', '#fef08a', '#b45309', 2.8, 0.56, root);
      mSign.rotation.y = 0; mSign.position.set(-1.2, 3.22, 10.22);
      const mLamp = BABYLON.MeshBuilder.CreateSphere('mlmp', { diameter: 0.34, segments: 6 }, scene);
      mLamp.position.set(-1.2, 2.45, 10.35); mLamp.material = getMat('#fef08a', 0, '#f59e0b'); mLamp.parent = root;

      // Vía férrea minera con rieles de acero y durmientes de madera (x = -1.2 hasta x = 9.5 en z = 9.4)
      [-0.45, 0.45].forEach((rz) => {
        const rail = BABYLON.MeshBuilder.CreateBox('mrail', { width: 11.2, height: 0.09, depth: 0.1 }, scene);
        rail.position.set(4.2, 0.08, 9.4 + rz); rail.material = getMat('#cbd5e1', 0.7); rail.parent = root;
      });
      for (let tx = -1.0; tx <= 9.6; tx += 0.95) {
        const tie = BABYLON.MeshBuilder.CreateBox('mtie', { width: 0.22, height: 0.06, depth: 1.25 }, scene);
        tie.position.set(tx, 0.03, 9.4); tie.material = barkMat; tie.parent = root;
      }

      // Carrito minero 3D ANIMADO con mineral de plata rodando por los rieles!
      const cartRoot = new BABYLON.TransformNode('mcartRoot', scene);
      cartRoot.position.set(2.5, 0.14, 9.4); cartRoot.parent = root;
      const cartBox = BABYLON.MeshBuilder.CreateBox('mcart', { width: 1.45, height: 0.78, depth: 1.02 }, scene);
      cartBox.position.y = 0.56; cartBox.material = getMat('#334155', 0.45); cartBox.parent = cartRoot;
      const cartRim = BABYLON.MeshBuilder.CreateBox('mcrim', { width: 1.54, height: 0.1, depth: 1.1 }, scene);
      cartRim.position.y = 0.96; cartRim.material = getMat('#64748b', 0.6); cartRim.parent = cartRoot;
      const ore = BABYLON.MeshBuilder.CreateIcoSphere('more', { radius: 0.52, subdivisions: 1, flat: true }, scene);
      ore.position.set(0, 1.05, 0); ore.scaling.set(1.2, 0.75, 0.85); ore.material = getMat('#e2e8f0', 0.8, '#94a3b8'); ore.parent = cartRoot;
      [-0.46, 0.46].forEach((wx) => [-0.48, 0.48].forEach((wz) => {
        const wh = BABYLON.MeshBuilder.CreateCylinder('mcw', { diameter: 0.34, height: 0.12, tessellation: 8 }, scene);
        wh.rotation.x = Math.PI / 2; wh.position.set(wx, 0.18, wz); wh.material = getMat('#111827', 0.3); wh.parent = cartRoot;
      }));
      state.mineCart = cartRoot;
      [-8.8, 10.6].forEach((rx) => addRock(rx, 11.4, 1.15));
    }

    // =======================================================================
    // ZONAS 5 y 6 (z = 27..42): COLINAS Y CORDILLERA LEJANA (NUNCA CHOCA CON NADA!)
    // =======================================================================
    const rangeCfg = {
      1: { main: '#3b5249', front: '#4d7c0f', snow: true },
      2: { main: '#334155', front: '#64748b', snow: true },
      3: { main: '#574c45', front: '#78685c', snow: true },
      4: { main: '#2d5a3c', front: '#3f7d47', snow: false },
      5: { main: '#5c5448', front: '#658038', snow: false },
      6: { main: '#9a3412', front: '#7c2d12', snow: false }
    }[lvl.num];

    const ridgePeaks = [
      [-34, 14.0, 39], [-22, 18.0, 41], [-10, 15.5, 39.5], [1.0, 22.0, 42.5],
      [12.5, 18.5, 41], [24.0, 15.5, 39.5], [35.0, 13.5, 39]
    ];
    ridgePeaks.forEach(([px, h, pz], idx) => {
      const isCerro = lvl.num === 6 && idx === 3;
      const finalH = isCerro ? 24.5 : h;
      const mt = BABYLON.MeshBuilder.CreateCylinder(`mt_${idx}`, {
        diameterTop: isCerro ? 0.8 : 0.6,
        diameterBottom: finalH * (isCerro ? 1.15 : 1.3),
        height: finalH,
        tessellation: 8
      }, scene);
      mt.position.set(px, finalH / 2 - 0.8, pz);
      mt.rotation.y = idx * 0.7;
      mt.material = getMat(isCerro ? '#b45309' : rangeCfg.main, 0.04);
      mt.isPickable = false; mt.parent = root;
      if (rangeCfg.snow) {
        const cap = BABYLON.MeshBuilder.CreateCylinder(`cap_${idx}`, {
          diameterTop: 0.3, diameterBottom: finalH * 0.44, height: finalH * 0.34, tessellation: 8
        }, scene);
        cap.position.set(px, finalH - finalH * 0.17 - 0.76, pz);
        cap.rotation.y = idx * 0.7;
        cap.material = getMat('#f8fafc', 0.18); cap.isPickable = false; cap.parent = root;
      }
      // Colinas suaves del horizonte en z = 28 (borde delantero >= z = 22, 7 metros atrás de cualquier casa o árbol!)
      const fh = 4.6 + (idx % 3) * 1.0;
      const hill = BABYLON.MeshBuilder.CreateSphere(`fh_${idx}`, { diameter: fh * 2.2, segments: 10 }, scene);
      hill.position.set(px + 2.0, fh * 0.12 - 0.5, 29.0);
      hill.scaling.set(1.65, 0.48, 0.85);
      hill.material = getMat(rangeCfg.front, 0.03); hill.isPickable = false; hill.parent = root;
    });

    const skySun = BABYLON.MeshBuilder.CreateSphere('skySun', { diameter: 3.4 }, scene);
    skySun.position.set(16, 17.5, 36); skySun.material = getMat('#fef08a', 0, '#f59e0b'); skySun.parent = root;

    // -----------------------------------------------------------------------
    // MONUMENTO 3D REALISTA A LA IZQUIERDA (x = -13.0)
    // -----------------------------------------------------------------------
    const mon = new BABYLON.TransformNode('monument', scene);
    mon.position.set(-13.0, 0, 0);
    mon.parent = root;

    const plat = BABYLON.MeshBuilder.CreateBox('plat', { width: 4.8, height: 0.55, depth: 10.8 }, scene);
    plat.position.set(0, 0.25, 0); plat.material = lvl.num === 1 ? grassD : patioMat; plat.receiveShadows = true; plat.parent = mon;
    for (let st = 0; st < 3; st++) {
      const stepM = BABYLON.MeshBuilder.CreateBox('st', { width: 0.42, height: 0.18 * (3 - st), depth: 3.8 }, scene);
      stepM.position.set(2.4 + st * 0.35, 0.09 * (3 - st), 0);
      stepM.material = getMat('#e5dcc6', 0.1); stepM.receiveShadows = true; stepM.parent = mon;
    }

    // Helper farol colonial cálido
    const addLantern = (lx, ly, lz) => {
      const post = BABYLON.MeshBuilder.CreateBox('lp', { width: 0.16, height: 0.4, depth: 0.16 }, scene);
      post.position.set(lx, ly, lz); post.material = getMat('#1f2937', 0.4); post.parent = mon;
      const bulb = BABYLON.MeshBuilder.CreateSphere('lb', { diameter: 0.28 }, scene);
      bulb.position.set(lx, ly - 0.18, lz); bulb.material = getMat('#fef08a', 0, '#f59e0b'); bulb.parent = mon;
    };

    // BANDERA DEPARTAMENTAL OFICIAL 3D ONDEANDO EN CADA NIVEL (junto al monumento en x = 2.0, z = 4.5)
    {
      const fBase = BABYLON.MeshBuilder.CreateBox('dfBase', { width: 0.75, height: 0.45, depth: 0.75 }, scene);
      fBase.position.set(2.85, 0.22, 5.45); fBase.material = ashlarMat; fBase.parent = mon;
      const fPole = BABYLON.MeshBuilder.CreateCylinder('dfPole', { diameter: 0.11, height: 5.8, tessellation: 8 }, scene);
      fPole.position.set(2.85, 3.15, 5.45); fPole.material = getMat('#e2e8f0', 0.7); fPole.parent = mon;
      const fFinial = BABYLON.MeshBuilder.CreateSphere('dfFin', { diameter: 0.28, segments: 8 }, scene);
      fFinial.position.set(2.85, 6.1, 5.45); fFinial.material = getMat('#facc15', 0.7, '#ca8a04'); fFinial.parent = mon;
      const flagMat = getTexMat(`dflag_${lvl.id}`, 256, (ctx, sz) => {
        if (lvl.num === 1) {
          // Cochabamba: Celeste oficial
          ctx.fillStyle = '#38bdf8'; ctx.fillRect(0, 0, sz, sz);
        } else if (lvl.num === 2) {
          // La Paz: Rojo punzó arriba, Verde esmeralda abajo
          ctx.fillStyle = '#dc2626'; ctx.fillRect(0, 0, sz, sz / 2);
          ctx.fillStyle = '#16a34a'; ctx.fillRect(0, sz / 2, sz, sz / 2);
        } else if (lvl.num === 3) {
          // Oruro: Rojo carmesí oficial
          ctx.fillStyle = '#b91c1c'; ctx.fillRect(0, 0, sz, sz);
        } else if (lvl.num === 4) {
          // Santa Cruz: Verde - Blanco - Verde
          ctx.fillStyle = '#15803d'; ctx.fillRect(0, 0, sz, sz / 3);
          ctx.fillStyle = '#ffffff'; ctx.fillRect(0, sz / 3, sz, sz / 3);
          ctx.fillStyle = '#15803d'; ctx.fillRect(0, (sz * 2) / 3, sz, sz / 3);
        } else if (lvl.num === 5) {
          // Tarija: Rojo punzó arriba, Blanco abajo
          ctx.fillStyle = '#dc2626'; ctx.fillRect(0, 0, sz, sz / 2);
          ctx.fillStyle = '#ffffff'; ctx.fillRect(0, sz / 2, sz, sz / 2);
        } else {
          // Potosí: Cuartelada Rojo y Blanco (2x2)
          ctx.fillStyle = '#dc2626'; ctx.fillRect(0, 0, sz / 2, sz / 2); ctx.fillRect(sz / 2, sz / 2, sz / 2, sz / 2);
          ctx.fillStyle = '#ffffff'; ctx.fillRect(sz / 2, 0, sz / 2, sz / 2); ctx.fillRect(0, sz / 2, sz / 2, sz / 2);
        }
        // Sombra suave de tela ondeando
        const sh = ctx.createLinearGradient(0, 0, sz, 0);
        sh.addColorStop(0, 'rgba(0,0,0,0.12)'); sh.addColorStop(0.5, 'rgba(255,255,255,0.12)'); sh.addColorStop(1, 'rgba(0,0,0,0.16)');
        ctx.fillStyle = sh; ctx.fillRect(0, 0, sz, sz);
      }, 0.15);
      const flagPivot = new BABYLON.TransformNode('dfPiv', scene);
      flagPivot.position.set(2.85, 5.42, 5.45); flagPivot.parent = mon;
      const flagMesh = BABYLON.MeshBuilder.CreateBox('dfCloth', { width: 2.1, height: 1.25, depth: 0.06 }, scene);
      flagMesh.position.set(1.08, 0, 0); flagMesh.material = flagMat; flagMesh.parent = flagPivot;
      state.deptFlag = flagPivot;
    }

    if (lvl.num === 1) {
      // 1. COCHABAMBA: CRISTO DE LA CONCORDIA 3D ESCULPIDO DE ALTA CALIDAD (Cerro San Pedro)
      // Pedestal arquitectónico fiel al real: base escalonada, 6 contrafuertes verticales, ventanas del mirador y entrada
      const stoneWhite = getTexMat('cristo_stone', 256, (ctx, sz) => {
        ctx.fillStyle = '#f5f5f4'; ctx.fillRect(0, 0, sz, sz);
        for (let i = 0; i < 120; i++) {
          ctx.fillStyle = i % 2 === 0 ? 'rgba(203,213,225,0.22)' : 'rgba(255,255,255,0.28)';
          ctx.fillRect((i * 47) % sz, (i * 29) % sz, 18, 8);
        }
        ctx.strokeStyle = 'rgba(148,163,184,0.22)'; ctx.lineWidth = 2;
        for (let x = 0; x < sz; x += 24) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, sz); ctx.stroke(); }
      }, 0.16);
      const stoneShade = getMat('#e2e8f0', 0.14);

      const ped1 = addShadow(BABYLON.MeshBuilder.CreateBox('ped1', { width: 3.6, height: 1.5, depth: 3.8 }, scene));
      ped1.position.set(0, 1.25, 0); ped1.material = ashlarMat; ped1.parent = mon;
      const pedDeck = BABYLON.MeshBuilder.CreateBox('pedD', { width: 4.0, height: 0.22, depth: 4.2 }, scene);
      pedDeck.position.set(0, 2.08, 0); pedDeck.material = stoneWhite; pedDeck.parent = mon;
      const ped2 = addShadow(BABYLON.MeshBuilder.CreateBox('ped2', { width: 2.5, height: 1.35, depth: 2.6 }, scene));
      ped2.position.set(0, 2.82, 0); ped2.material = stoneWhite; ped2.parent = mon;
      // Contrafuertes verticales característicos del pedestal del Cristo de la Concordia + ventanitas del mirador
      [-0.95, 0, 0.95].forEach((fz) => {
        const fin = BABYLON.MeshBuilder.CreateBox('pFin', { width: 2.75, height: 1.32, depth: 0.22 }, scene);
        fin.position.set(0, 2.82, fz); fin.material = stoneShade; fin.parent = mon;
      });
      [-0.5, 0.5].forEach((wz) => {
        const win = BABYLON.MeshBuilder.CreateBox('pWin', { width: 0.16, height: 0.48, depth: 0.36 }, scene);
        win.position.set(1.25, 2.95, wz); win.material = getMat('#1e293b', 0.3); win.parent = mon;
      });
      const pedCap = BABYLON.MeshBuilder.CreateBox('pedC', { width: 2.8, height: 0.22, depth: 2.9 }, scene);
      pedCap.position.set(0, 3.58, 0); pedCap.material = stoneWhite; pedCap.parent = mon;
      const bDoor = BABYLON.MeshBuilder.CreateBox('bDoor', { width: 0.2, height: 1.2, depth: 0.95 }, scene);
      bDoor.position.set(1.78, 1.1, 0); bDoor.material = getMat('#1e293b', 0.12); bDoor.parent = mon;

      // Estatua anatómica esculpida con CreateLathe (silueta orgánica de túnica, cintura, pecho, hombros y cuello)
      const statueProfile = [
        new BABYLON.Vector3(0.0, 0.0, 0),
        new BABYLON.Vector3(0.86, 0.0, 0),   // base amplia de la túnica
        new BABYLON.Vector3(0.76, 0.55, 0),
        new BABYLON.Vector3(0.64, 1.35, 0),  // caída vertical de pliegues
        new BABYLON.Vector3(0.55, 2.15, 0),  // cintura esculpida
        new BABYLON.Vector3(0.60, 2.75, 0),  // pecho
        new BABYLON.Vector3(0.70, 3.35, 0),  // hombros amplios
        new BABYLON.Vector3(0.54, 3.68, 0),  // trapecio
        new BABYLON.Vector3(0.22, 3.84, 0),  // cuello
        new BABYLON.Vector3(0.19, 4.12, 0),
        new BABYLON.Vector3(0.0, 4.14, 0)
      ];
      const statueBody = addShadow(BABYLON.MeshBuilder.CreateLathe('cLathe', { shape: statueProfile, tessellation: 24, sideOrientation: BABYLON.Mesh.DOUBLESIDE }, scene));
      statueBody.position.set(0, 3.68, 0);
      statueBody.scaling.set(0.82, 1.0, 1.08); // ligeramente más ancho de hombros (Z) que de perfil (X)
      statueBody.material = stoneWhite; statueBody.parent = mon;

      // Pliegues profundos verticales esculpidos + manto diagonal realista (CreateTube curvado sobre el torso)
      const mantlePath = [
        new BABYLON.Vector3(0.12, 7.12, -0.58),
        new BABYLON.Vector3(0.44, 6.65, -0.18),
        new BABYLON.Vector3(0.52, 6.02, 0.24),
        new BABYLON.Vector3(0.46, 5.2, 0.52),
        new BABYLON.Vector3(0.32, 4.15, 0.62)
      ];
      const mantleTube = BABYLON.MeshBuilder.CreateTube('cMantle', { path: mantlePath, radius: 0.22, tessellation: 10 }, scene);
      mantleTube.material = stoneShade; mantleTube.parent = mon;
      [-0.36, -0.14, 0.12, 0.36].forEach((fz) => {
        const fPath = [
          new BABYLON.Vector3(0.44 - Math.abs(fz) * 0.2, 6.3, fz * 0.85),
          new BABYLON.Vector3(0.52 - Math.abs(fz) * 0.2, 4.9, fz * 1.1),
          new BABYLON.Vector3(0.62 - Math.abs(fz) * 0.25, 3.75, fz * 1.35)
        ];
        const fold = BABYLON.MeshBuilder.CreateTube('cFld', { path: fPath, radius: 0.11, tessellation: 8 }, scene);
        fold.material = stoneShade; fold.parent = mon;
      });

      // Brazos esculpidos con curva anatómica + mangas colgantes fluidas (CreateRibbon) + manos abiertas
      [-1, 1].forEach((side) => {
        const armPath = [
          new BABYLON.Vector3(0.05, 7.08, side * 0.58),
          new BABYLON.Vector3(0.08, 7.04, side * 1.45),
          new BABYLON.Vector3(0.11, 6.96, side * 2.38),
          new BABYLON.Vector3(0.14, 6.92, side * 3.15)
        ];
        const armTube = addShadow(BABYLON.MeshBuilder.CreateTube('cArmT', {
          path: armPath,
          radiusFunction: (i) => [0.26, 0.22, 0.17, 0.12][i],
          tessellation: 10
        }, scene));
        armTube.material = stoneWhite; armTube.parent = mon;

        // Manga drapeada colgando suavemente bajo el brazo (silueta icónica del Cristo de la Concordia)
        const topEdge = [
          new BABYLON.Vector3(0.05, 6.96, side * 0.62),
          new BABYLON.Vector3(0.08, 6.92, side * 1.45),
          new BABYLON.Vector3(0.11, 6.86, side * 2.38)
        ];
        const botEdge = [
          new BABYLON.Vector3(0.05, 5.95, side * 0.68),
          new BABYLON.Vector3(0.08, 6.32, side * 1.48),
          new BABYLON.Vector3(0.11, 6.62, side * 2.32)
        ];
        const sleeve = BABYLON.MeshBuilder.CreateRibbon('cSlvR', { pathArray: [topEdge, botEdge], sideOrientation: BABYLON.Mesh.DOUBLESIDE }, scene);
        sleeve.material = stoneShade; sleeve.parent = mon;

        // Mano abierta esculpida con palma y pulgar
        const palm = BABYLON.MeshBuilder.CreateBox('cPlm', { width: 0.14, height: 0.24, depth: 0.34 }, scene);
        palm.position.set(0.16, 6.92, side * 3.34); palm.material = stoneWhite; palm.parent = mon;
        const thumb = BABYLON.MeshBuilder.CreateBox('cThm', { width: 0.12, height: 0.16, depth: 0.14 }, scene);
        thumb.position.set(0.16, 7.08, side * 3.22); thumb.rotation.x = side * 0.4; thumb.material = stoneWhite; thumb.parent = mon;
      });

      // Cabeza y rostro 3D esculpido mirando serenamente hacia +X (nariz, cejas, barba tallada y cabellera ondulada — SIN aureola)
      const headRoot = new BABYLON.TransformNode('cHeadRoot', scene);
      headRoot.position.set(0.08, 8.15, 0); headRoot.rotation.z = -0.09; // ligera inclinación serena mirando a Cochabamba
      headRoot.parent = mon;

      const cranium = addShadow(BABYLON.MeshBuilder.CreateSphere('cCrn', { diameterX: 0.66, diameterY: 0.84, diameterZ: 0.58, segments: 14 }, scene));
      cranium.material = stoneWhite; cranium.parent = headRoot;
      const jaw = BABYLON.MeshBuilder.CreateCylinder('cJaw', { diameterTop: 0.52, diameterBottom: 0.28, height: 0.36, tessellation: 10 }, scene);
      jaw.position.set(0.06, -0.34, 0); jaw.material = stoneWhite; jaw.parent = headRoot;
      // Nariz 3D + arco superciliar + bigote y barba esculpida
      const nose = BABYLON.MeshBuilder.CreateCylinder('cNs', { diameterTop: 0.07, diameterBottom: 0.13, height: 0.24, tessellation: 6 }, scene);
      nose.position.set(0.32, 0.0, 0); nose.rotation.z = 0.25; nose.material = stoneWhite; nose.parent = headRoot;
      const brow = BABYLON.MeshBuilder.CreateBox('cBrw', { width: 0.12, height: 0.08, depth: 0.38 }, scene);
      brow.position.set(0.28, 0.14, 0); brow.material = stoneShade; brow.parent = headRoot;
      const beard = BABYLON.MeshBuilder.CreateSphere('cBrd', { diameterX: 0.42, diameterY: 0.44, diameterZ: 0.46, segments: 10 }, scene);
      beard.position.set(0.16, -0.34, 0); beard.material = stoneShade; beard.parent = headRoot;

      // Cabellera ondulada hasta los hombros esculpida con mechones 3D
      [-0.28, -0.18, 0, 0.18, 0.28].forEach((hz) => {
        const hPath = [
          new BABYLON.Vector3(-0.02, 0.38, hz * 0.7),
          new BABYLON.Vector3(-0.22 + Math.abs(hz) * 0.4, 0.05, hz * 1.18),
          new BABYLON.Vector3(-0.24 + Math.abs(hz) * 0.3, -0.45, hz * 1.25),
          new BABYLON.Vector3(-0.18 + Math.abs(hz) * 0.2, -0.78, hz * 1.35)
        ];
        const lock = BABYLON.MeshBuilder.CreateTube('cHairL', { path: hPath, radius: 0.15, tessellation: 8 }, scene);
        lock.material = stoneShade; lock.parent = headRoot;
      });

      // Árboles de jacarandá floridos naturales (textura frondosa cohesiva)
      [-3.9, 3.9].forEach((tz) => {
        const tr = BABYLON.MeshBuilder.CreateCylinder('tr', { diameterTop: 0.24, diameterBottom: 0.42, height: 2.5 }, scene);
        tr.position.set(0.35, 1.55, tz); tr.material = barkMat; tr.parent = mon;
        [[0, 2.95, 0, 1.85], [0.55, 3.1, 0.45, 1.35], [-0.5, 3.1, -0.45, 1.35], [0.1, 3.55, -0.1, 1.25]].forEach(([dx, dy, dz, d]) => {
          const cr = addShadow(BABYLON.MeshBuilder.CreateSphere('cr', { diameter: d, segments: 10 }, scene));
          cr.position.set(0.35 + dx, dy, tz + dz); cr.scaling.y = 0.84; cr.material = leafPurpleMat; cr.parent = mon;
        });
      });
    } else if (lvl.num === 2) {
      // 2. LA PAZ: ESTACIÓN ROJA DE MI TELEFÉRICO + CABINA 3D
      const glassMat = getTexMat('tele_glass', 256, (ctx, sz) => {
        const g = ctx.createLinearGradient(0, 0, 0, sz);
        g.addColorStop(0, '#bae6fd'); g.addColorStop(0.5, '#0284c7'); g.addColorStop(1, '#0c4a6e');
        ctx.fillStyle = g; ctx.fillRect(0, 0, sz, sz);
        ctx.strokeStyle = '#1e293b'; ctx.lineWidth = 5;
        for (let i = 0; i <= sz; i += 64) { ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, sz); ctx.moveTo(0, i); ctx.lineTo(sz, i); ctx.stroke(); }
      }, 0.75);
      const bldg = addShadow(BABYLON.MeshBuilder.CreateBox('stBldg', { width: 3.8, height: 3.5, depth: 8.0 }, scene));
      bldg.position.set(0, 2.25, 0); bldg.material = glassMat; bldg.parent = mon;
      const roof = addShadow(BABYLON.MeshBuilder.CreateBox('stRoof', { width: 4.6, height: 0.72, depth: 8.8 }, scene));
      roof.position.set(0.15, 4.28, 0); roof.rotation.z = -0.09; roof.material = getMat('#dc2626', 0.4); roof.parent = mon;
      const sign = makeSignPlane('tSign', 'MI TELEFÉRICO', '#ffffff', '#dc2626', '#991b1b', 5.2, 0.92, mon);
      sign.position.set(2.62, 4.48, 0);
      const signFront = makeSignPlane('tSignF', 'MI TELEFÉRICO', '#ffffff', '#dc2626', '#991b1b', 3.8, 0.78, mon);
      signFront.rotation.y = 0; signFront.position.set(0.2, 4.48, -4.46);
      const cable = BABYLON.MeshBuilder.CreateCylinder('cable', { diameter: 0.06, height: 28 }, scene);
      cable.rotation.z = Math.PI / 2; cable.position.set(1, 6.2, 4.4); cable.material = getMat('#e2e8f0', 0.5); cable.parent = root;
      const cabRoot = new BABYLON.TransformNode('teleCab', scene);
      cabRoot.position.set(-10, 5.45, 4.4); cabRoot.parent = root;
      const cabBox = addShadow(BABYLON.MeshBuilder.CreateBox('cabBox', { width: 1.55, height: 1.1, depth: 0.95 }, scene));
      cabBox.material = getMat('#dc2626', 0.35); cabBox.parent = cabRoot;
      const cabWin = BABYLON.MeshBuilder.CreateBox('cabWin', { width: 1.25, height: 0.45, depth: 1.0 }, scene);
      cabWin.position.y = 0.16; cabWin.material = getMat('#bae6fd', 0.9); cabWin.parent = cabRoot;
      const cabArm = BABYLON.MeshBuilder.CreateCylinder('cabArm', { diameter: 0.08, height: 0.85 }, scene);
      cabArm.position.y = 0.72; cabArm.material = getMat('#334155', 0.5); cabArm.parent = cabRoot;
      state.telefericoCabin = cabRoot;
    } else if (lvl.num === 3) {
      // 3. ORURO: SANTUARIO DE LA VIRGEN DEL SOCAVÓN 3D + BANDERINES DE CARNAVAL
      const nave = addShadow(BABYLON.MeshBuilder.CreateBox('nave', { width: 3.8, height: 3.9, depth: 6.8 }, scene));
      nave.position.set(0, 2.45, 0); nave.material = getMat('#f8fafc', 0.12); nave.parent = mon;
      [-2.7, 2.7].forEach((tz) => {
        const tw = addShadow(BABYLON.MeshBuilder.CreateBox('tw', { width: 1.8, height: 5.5, depth: 1.8 }, scene));
        tw.position.set(0.4, 3.25, tz); tw.material = getMat('#f1f5f9', 0.14); tw.parent = mon;
        const dome = addShadow(BABYLON.MeshBuilder.CreateSphere('dm', { diameter: 1.65 }, scene));
        dome.position.set(0.4, 6.1, tz); dome.material = roofTileMat; dome.parent = mon;
        const cross = BABYLON.MeshBuilder.CreateBox('cr', { width: 0.14, height: 1.0, depth: 0.14 }, scene);
        cross.position.set(0.4, 7.15, tz); cross.material = getMat('#facc15', 0.6, '#ca8a04'); cross.parent = mon;
      });
      const door = BABYLON.MeshBuilder.CreateBox('sDoor', { width: 0.28, height: 2.3, depth: 1.9 }, scene);
      door.position.set(1.9, 1.65, 0); door.material = getMat('#5c2810', 0.14); door.parent = mon;
      const rose = BABYLON.MeshBuilder.CreateCylinder('sRose', { diameter: 1.25, height: 0.2 }, scene);
      rose.rotation.z = Math.PI / 2; rose.position.set(1.92, 3.55, 0); rose.material = getMat('#facc15', 0.4, '#ca8a04'); rose.parent = mon;
      const roseIn = BABYLON.MeshBuilder.CreateCylinder('sRoseIn', { diameter: 0.95, height: 0.24 }, scene);
      roseIn.rotation.z = Math.PI / 2; roseIn.position.set(1.94, 3.55, 0); roseIn.material = getMat('#0284c7', 0.6, '#38bdf8'); roseIn.parent = mon;
      [-2.7, 2.7].forEach((tz) => {
        const bell = BABYLON.MeshBuilder.CreateBox('sBell', { width: 0.25, height: 1.2, depth: 0.72 }, scene);
        bell.position.set(1.32, 4.65, tz); bell.material = getMat('#1e293b', 0.1); bell.parent = mon;
      });
      addLantern(2.05, 2.7, -1.35); addLantern(2.05, 2.7, 1.35);
      // Postes y cuerda real con banderines del Carnaval de Oruro
      [-8.5, 10.2].forEach((px) => {
        const pole = BABYLON.MeshBuilder.CreateCylinder('cp', { diameter: 0.16, height: 3.1 }, scene);
        pole.position.set(px, 1.55, 5.35); pole.material = getMat('#78350f', 0.1); pole.parent = root;
      });
      const rope = BABYLON.MeshBuilder.CreateCylinder('crp', { diameter: 0.05, height: 18.8 }, scene);
      rope.rotation.z = Math.PI / 2; rope.position.set(0.85, 2.9, 5.35); rope.material = getMat('#fef3c7', 0.1); rope.parent = root;
      const bCols = ['#d52b1e', '#f9e300', '#007934', '#f97316', '#38bdf8'];
      for (let i = 0; i < 12; i++) {
        const flag = BABYLON.MeshBuilder.CreateCylinder('fl', { diameterTop: 0.52, diameterBottom: 0.02, height: 0.55, tessellation: 3 }, scene);
        flag.position.set(-7.6 + i * 1.55, 2.6, 5.35); flag.material = getMat(bCols[i % 5], 0.15); flag.parent = root;
      }
    } else if (lvl.num === 4) {
      // 4. SANTA CRUZ: CATEDRAL METROPOLITANA DE LADRILLO VISTO + RELOJ + PALMERAS
      const cat = addShadow(BABYLON.MeshBuilder.CreateBox('cat', { width: 3.8, height: 4.1, depth: 7.0 }, scene));
      cat.position.set(0, 2.55, 0); cat.material = brickMat; cat.parent = mon;
      [-2.8, 2.8].forEach((tz) => {
        const tw = addShadow(BABYLON.MeshBuilder.CreateBox('ctw', { width: 1.8, height: 5.7, depth: 1.8 }, scene));
        tw.position.set(0.4, 3.35, tz); tw.material = brickMat; tw.parent = mon;
        const tip = addShadow(BABYLON.MeshBuilder.CreateCylinder('ctip', { diameterTop: 0.1, diameterBottom: 2.1, height: 1.8, tessellation: 4 }, scene));
        tip.position.set(0.4, 7.0, tz); tip.rotation.y = Math.PI / 4; tip.material = roofTileMat; tip.parent = mon;
      });
      const clkMat = getTexMat('scz_clk', 128, (ctx) => {
        ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(64, 64, 60, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#78350f'; ctx.lineWidth = 8; ctx.stroke();
        ctx.strokeStyle = '#111'; ctx.lineWidth = 6;
        ctx.beginPath(); ctx.moveTo(64, 64); ctx.lineTo(64, 24); ctx.moveTo(64, 64); ctx.lineTo(96, 64); ctx.stroke();
      }, 0.2);
      const clock = BABYLON.MeshBuilder.CreateCylinder('clk', { diameter: 1.3, height: 0.2 }, scene);
      clock.rotation.z = Math.PI / 2; clock.position.set(1.95, 3.65, 0); clock.material = clkMat; clock.parent = mon;
      [-1.7, 0, 1.7].forEach((dz) => {
        const d = BABYLON.MeshBuilder.CreateBox('sczD', { width: 0.24, height: dz === 0 ? 2.1 : 1.7, depth: dz === 0 ? 1.2 : 0.85 }, scene);
        d.position.set(1.92, dz === 0 ? 1.55 : 1.35, dz); d.material = getMat('#451a03', 0.15); d.parent = mon;
      });
      [-2.8, 2.8].forEach((tz) => {
        const belf = BABYLON.MeshBuilder.CreateBox('sczB', { width: 0.25, height: 1.3, depth: 0.75 }, scene);
        belf.position.set(1.32, 4.85, tz); belf.material = getMat('#291509', 0.1); belf.parent = mon;
      });
      [-4.6, 4.6].forEach((pz) => {
        const tr = BABYLON.MeshBuilder.CreateCylinder('ptr', { diameterTop: 0.25, diameterBottom: 0.42, height: 4.1 }, scene);
        tr.position.set(0.6, 2.35, pz); tr.material = getMat('#78350f', 0.05); tr.parent = mon;
        for (let a = 0; a < 6; a++) {
          const fr = addShadow(BABYLON.MeshBuilder.CreateBox('fr', { width: 2.1, height: 0.12, depth: 0.48 }, scene));
          fr.position.set(0.6 + Math.cos(a * 1.05) * 0.85, 4.4, pz + Math.sin(a * 1.05) * 0.85);
          fr.rotation.y = -a * 1.05; fr.rotation.z = -0.32; fr.material = getMat('#16a34a', 0.1); fr.parent = mon;
        }
      });
    } else if (lvl.num === 5) {
      // 5. TARIJA: BODEGA COLONIAL DE VINOS REALISTA (TECHO A DOS AGUAS CON TEJAS + PÉRGOLA DE PARRAS + BARRILES + MESA DE VINO!)
      // Cuerpo colonial de adobe cálido con zócalo de piedra
      const baseStone = addShadow(BABYLON.MeshBuilder.CreateBox('bStn', { width: 3.85, height: 0.8, depth: 8.2 }, scene));
      baseStone.position.set(-0.2, 0.9, 0); baseStone.material = ashlarMat; baseStone.parent = mon;
      const adobeWall = addShadow(BABYLON.MeshBuilder.CreateBox('bod', { width: 3.7, height: 3.1, depth: 8.0 }, scene));
      adobeWall.position.set(-0.2, 2.85, 0); adobeWall.material = getMat('#f5e6c8', 0.08); adobeWall.parent = mon;

      // Techo a DOS AGUAS real con tejas coloniales (bien alineado y con alero!)
      const slopeL = addShadow(BABYLON.MeshBuilder.CreateBox('rL', { width: 2.7, height: 0.22, depth: 8.6 }, scene));
      slopeL.position.set(-1.15, 4.95, 0); slopeL.rotation.z = 0.46; slopeL.material = roofTileMat; slopeL.parent = mon;
      const slopeR = addShadow(BABYLON.MeshBuilder.CreateBox('rR', { width: 2.7, height: 0.22, depth: 8.6 }, scene));
      slopeR.position.set(0.75, 4.95, 0); slopeR.rotation.z = -0.46; slopeR.material = roofTileMat; slopeR.parent = mon;
      const ridge = BABYLON.MeshBuilder.CreateCylinder('rdg', { diameter: 0.34, height: 8.7 }, scene);
      ridge.rotation.x = Math.PI / 2; ridge.position.set(-0.2, 5.55, 0); ridge.material = getMat('#9a3412', 0.15); ridge.parent = mon;
      // Hastiales triangulares de adobe cerrando el techo a dos aguas de la Bodega Tarija (sin huecos!)
      const tGab = addGablePrism('tGab', 8.0, 3.7, 1.12, getMat('#f5e6c8', 0.08), mon, 4.4);
      tGab.rotation.y = Math.PI / 2; tGab.position.x = -0.2;

      // Gran portal arqueado de piedra y madera de la cava
      const archFrame = BABYLON.MeshBuilder.CreateBox('aFrm', { width: 0.3, height: 2.65, depth: 2.4 }, scene);
      archFrame.position.set(1.66, 1.85, 0); archFrame.material = ashlarMat; archFrame.parent = mon;
      const cellarDoor = BABYLON.MeshBuilder.CreateBox('cDr', { width: 0.34, height: 2.35, depth: 1.9 }, scene);
      cellarDoor.position.set(1.68, 1.72, 0); cellarDoor.material = getMat('#4a1f0b', 0.14); cellarDoor.parent = mon;

      // Letrero de madera "BODEGA DE TARIJA"
      const bSign = makeSignPlane('bSign', 'BODEGA TARIJA', '#451a03', '#fef08a', '#facc15', 3.6, 0.68, mon);
      bSign.position.set(1.74, 3.72, 0);

      // Pérgola de madera extendida con parras verdes y racimos de uva morada!
      [-3.4, -1.6, 1.6, 3.4].forEach((pz) => {
        const post = addShadow(BABYLON.MeshBuilder.CreateCylinder('pp', { diameter: 0.18, height: 2.8 }, scene));
        post.position.set(2.35, 1.9, pz); post.material = getMat('#5c2810', 0.1); post.parent = mon;
      });
      const beam = BABYLON.MeshBuilder.CreateBox('pbm', { width: 1.2, height: 0.18, depth: 7.4 }, scene);
      beam.position.set(2.0, 3.25, 0); beam.material = getMat('#5c2810', 0.1); beam.parent = mon;
      // Enredadera frondosa + racimos reales de 4 bolitas de uva
      for (let vz = -3.3; vz <= 3.3; vz += 0.95) {
        const leaf = BABYLON.MeshBuilder.CreateSphere('vl', { diameterX: 0.9, diameterY: 0.35, diameterZ: 0.9 }, scene);
        leaf.position.set(2.05, 3.4, vz); leaf.material = getMat('#15803d', 0.1); leaf.parent = mon;
        if (Math.abs(vz) > 0.8) {
          [[0, 0], [0.12, -0.14], [-0.1, -0.14], [0, -0.26]].forEach(([dx, dy]) => {
            const gr = BABYLON.MeshBuilder.CreateSphere('gr', { diameter: 0.22 }, scene);
            gr.position.set(2.35 + dx, 3.1 + dy, vz); gr.material = getMat('#6b21a8', 0.45); gr.parent = mon;
          });
        }
      }

      // Barriles de roble acostados sobre cunas de madera + Mesa con botella y copa!
      [-2.5, 2.5].forEach((bz) => {
        const bar = addShadow(BABYLON.MeshBuilder.CreateCylinder('bar', { diameter: 1.05, height: 1.35 }, scene));
        bar.rotation.z = Math.PI / 2; bar.position.set(2.1, 1.05, bz); bar.material = getMat('#92400e', 0.25); bar.parent = mon;
        [-0.35, 0.35].forEach((hx) => {
          const hoop = BABYLON.MeshBuilder.CreateTorus('hp', { diameter: 1.06, thickness: 0.07 }, scene);
          hoop.rotation.z = Math.PI / 2; hoop.position.set(2.1 + hx, 1.05, bz); hoop.material = getMat('#1c1917', 0.5); hoop.parent = mon;
        });
      });
      // Mesita de cata de vinos con botella y copa
      const tbl = addShadow(BABYLON.MeshBuilder.CreateCylinder('wtbl', { diameter: 1.0, height: 0.85 }, scene));
      tbl.position.set(2.2, 0.92, 1.3); tbl.material = getMat('#78350f', 0.15); tbl.parent = mon;
      const bot = BABYLON.MeshBuilder.CreateCylinder('bot', { diameter: 0.26, height: 0.72 }, scene);
      bot.position.set(2.2, 1.7, 1.15); bot.material = getMat('#14532d', 0.8); bot.parent = mon;
      const cup = BABYLON.MeshBuilder.CreateCylinder('cup', { diameterTop: 0.22, diameterBottom: 0.08, height: 0.32 }, scene);
      cup.position.set(2.2, 1.5, 1.5); cup.material = getMat('#9f1239', 0.85); cup.parent = mon;
      addLantern(1.9, 2.85, -1.25); addLantern(1.9, 2.85, 1.25);
    } else {
      // 6. POTOSÍ: CASA NACIONAL DE LA MONEDA — PATIO DEL MASCARÓN DE BACO (fiel a la foto real!)
      // Muro interior de ladrillo rojo y piedra de río (típico del Patio del Mascarón)
      const monedaWallMat = getTexMat('cm_brick_stone', 256, (ctx, sz) => {
        ctx.fillStyle = '#b4532a'; ctx.fillRect(0, 0, sz, sz);
        // Hiladas de ladrillo rojo colonial
        ctx.strokeStyle = '#7c2d12'; ctx.lineWidth = 2;
        for (let y = 0; y < sz; y += 16) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(sz, y); ctx.stroke(); }
        // Bloques de piedra clara incrustados como en el patio real
        ctx.fillStyle = '#d6c7ae'; ctx.strokeStyle = '#786855'; ctx.lineWidth = 2;
        [[18, 22, 54, 42], [110, 18, 62, 46], [190, 26, 48, 38], [32, 92, 66, 44], [140, 88, 72, 48], [22, 168, 60, 44], [120, 162, 68, 46]].forEach(([x, y, w, h]) => {
          ctx.beginPath(); ctx.roundRect(x, y, w, h, 8); ctx.fill(); ctx.stroke();
        });
      }, 0.12, 2, 2);

      // Cuerpo interior de la Casa de la Moneda
      const cmInner = addShadow(BABYLON.MeshBuilder.CreateBox('cmIn', { width: 3.1, height: 5.2, depth: 9.2 }, scene));
      cmInner.position.set(-0.65, 3.1, 0); cmInner.material = monedaWallMat; cmInner.parent = mon;

      // PLANTA BAJA: Arquería monumental de piedra sillar clara (3 arcos + pilares de piedra)
      const arcadeTop = addShadow(BABYLON.MeshBuilder.CreateBox('cmArcT', { width: 0.72, height: 0.78, depth: 9.2 }, scene));
      arcadeTop.position.set(1.48, 2.82, 0); arcadeTop.material = ashlarMat; arcadeTop.parent = mon;
      [-4.2, -1.65, 1.65, 4.2].forEach((pz) => {
        const pil = addShadow(BABYLON.MeshBuilder.CreateBox('cmPil', { width: 0.72, height: 2.35, depth: 0.65 }, scene));
        pil.position.set(1.48, 1.48, pz); pil.material = ashlarMat; pil.parent = mon;
      });
      // Puertas oscuras coloniales bajo los arcos laterales y gran arco central
      [-2.95, 2.95].forEach((dz) => {
        const sd = BABYLON.MeshBuilder.CreateBox('cmSD', { width: 0.16, height: 1.9, depth: 1.05 }, scene);
        sd.position.set(0.95, 1.45, dz); sd.material = getMat('#291509', 0.15); sd.parent = mon;
      });
      const mainArchHole = BABYLON.MeshBuilder.CreateBox('cmAH', { width: 0.18, height: 2.25, depth: 2.1 }, scene);
      mainArchHole.position.set(0.95, 1.62, 0); mainArchHole.material = getMat('#1c0f07', 0.1); mainArchHole.parent = mon;

      // PLANTA ALTA: Corredor colonial corrido de madera oscura con balaustrada tallada y postes
      const woodDark = getMat('#3b1f0e', 0.16);
      const galFloor = BABYLON.MeshBuilder.CreateBox('cmGF', { width: 1.15, height: 0.24, depth: 9.35 }, scene);
      galFloor.position.set(1.38, 3.3, 0); galFloor.material = woodDark; galFloor.parent = mon;
      const galRail = BABYLON.MeshBuilder.CreateBox('cmGR', { width: 0.16, height: 0.68, depth: 9.35 }, scene);
      galRail.position.set(1.86, 3.74, 0); galRail.material = woodDark; galRail.parent = mon;
      // Balaustres y pilares de madera del corredor superior
      for (let gz = -4.2; gz <= 4.25; gz += 1.4) {
        const post = BABYLON.MeshBuilder.CreateCylinder('cmGP', { diameter: 0.14, height: 2.1, tessellation: 8 }, scene);
        post.position.set(1.86, 4.45, gz); post.material = woodDark; post.parent = mon;
      }
      const galBeam = BABYLON.MeshBuilder.CreateBox('cmGB', { width: 0.24, height: 0.22, depth: 9.4 }, scene);
      galBeam.position.set(1.86, 5.45, 0); galBeam.material = woodDark; galBeam.parent = mon;

      // Techo inclinado de tejas coloniales con buhardillas (dormers) como en la foto real!
      const cmRoof = addShadow(BABYLON.MeshBuilder.CreateBox('cmR', { width: 4.9, height: 0.28, depth: 9.8 }, scene));
      cmRoof.position.set(0.15, 5.95, 0); cmRoof.rotation.z = -0.22; cmRoof.material = roofTileMat; cmRoof.parent = mon;
      [-2.8, 0, 2.8].forEach((dz) => {
        const dorm = BABYLON.MeshBuilder.CreateBox('cmDm', { width: 0.65, height: 0.55, depth: 0.72 }, scene);
        dorm.position.set(0.85, 6.28, dz); dorm.material = getMat('#e7dcc8', 0.1); dorm.parent = mon;
        const dCap = BABYLON.MeshBuilder.CreateBox('cmDc', { width: 0.78, height: 0.16, depth: 0.85 }, scene);
        dCap.position.set(0.85, 6.6, dz); dCap.material = roofTileMat; dCap.parent = mon;
      });

      // EL ICÓNICO MASCARÓN DE BACO (rostro sonriente con corona de uvas y cabello oscuro justo sobre el arco central!)
      const mascaronTex = makeDynTex('mascaron_baco', 256, (ctx, sz) => {
        ctx.clearRect(0, 0, sz, sz);
        // Cabello oscuro enmarcando el rostro
        ctx.fillStyle = '#18181b';
        ctx.beginPath(); ctx.ellipse(128, 126, 108, 86, 0, 0, Math.PI * 2); ctx.fill();
        // Rostro alargado sonriente color marfil-cálido
        ctx.fillStyle = '#f5deb3'; ctx.strokeStyle = '#78350f'; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.ellipse(128, 140, 68, 86, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        // Corona de hojas y racimos de uvas verdes en la frente
        ctx.fillStyle = '#166534';
        ctx.beginPath(); ctx.ellipse(128, 72, 74, 24, 0, Math.PI, Math.PI * 2); ctx.fill();
        for (let g = -3; g <= 3; g++) {
          ctx.fillStyle = g % 2 === 0 ? '#22c55e' : '#14532d';
          ctx.beginPath(); ctx.arc(128 + g * 18, 68 + Math.abs(g) * 4, 12, 0, Math.PI * 2); ctx.fill();
        }
        // Cejas arqueadas oscuras y ojos expresivos
        ctx.strokeStyle = '#1c1917'; ctx.lineWidth = 6;
        ctx.beginPath(); ctx.arc(98, 118, 22, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
        ctx.beginPath(); ctx.arc(158, 118, 22, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
        [98, 158].forEach((ex) => {
          ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(ex, 124, 15, 9, 0, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#111'; ctx.beginPath(); ctx.arc(ex, 124, 6, 0, Math.PI * 2); ctx.fill();
        });
        // Nariz larga clásica del Mascarón
        ctx.strokeStyle = '#92400e'; ctx.lineWidth = 5;
        ctx.beginPath(); ctx.moveTo(128, 112); ctx.lineTo(128, 156); ctx.lineTo(120, 158); ctx.stroke();
        // Gran sonrisa icónica con dientes blancos!
        ctx.fillStyle = '#7f1d1d'; ctx.strokeStyle = '#450a0a'; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.arc(128, 168, 36, 0.08, Math.PI - 0.08); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.arc(128, 169, 30, 0.12, Math.PI - 0.12); ctx.fill();
      });
      const mascMat = new BABYLON.StandardMaterial('mascMat', scene);
      mascMat.diffuseTexture = mascaronTex; mascMat.diffuseTexture.hasAlpha = true;
      mascMat.useAlphaFromDiffuseTexture = true; mascMat.emissiveColor = new BABYLON.Color3(0.22, 0.22, 0.22);
      const mascaron = BABYLON.MeshBuilder.CreatePlane('mascaron', { width: 1.65, height: 1.65, sideOrientation: BABYLON.Mesh.DOUBLESIDE }, scene);
      mascaron.rotation.y = -Math.PI / 2; mascaron.position.set(1.98, 3.32, 0); mascaron.material = mascMat; mascaron.parent = mon;

      // Fuente colonial de piedra sólidamente apoyada sobre la terraza plana (x = 1.55, NUNCA flotando sobre las gradas!)
      const fPlinth = BABYLON.MeshBuilder.CreateCylinder('cmFP', { diameter: 1.36, height: 0.16, tessellation: 8 }, scene);
      fPlinth.position.set(1.55, 0.58, 0); fPlinth.material = ashlarMat; fPlinth.parent = mon;
      const fBasin = BABYLON.MeshBuilder.CreateCylinder('cmFB', { diameter: 1.18, height: 0.32, tessellation: 10 }, scene);
      fBasin.position.set(1.55, 0.8, 0); fBasin.material = ashlarMat; fBasin.parent = mon;
      const fWater = BABYLON.MeshBuilder.CreateCylinder('cmFW', { diameter: 0.98, height: 0.34, tessellation: 10 }, scene);
      fWater.position.set(1.55, 0.81, 0); fWater.material = getMat('#38bdf8', 0.85, '#0284c7'); fWater.parent = mon;
      const fStem = BABYLON.MeshBuilder.CreateCylinder('cmFS', { diameter: 0.22, height: 1.05, tessellation: 8 }, scene);
      fStem.position.set(1.55, 1.32, 0); fStem.material = ashlarMat; fStem.parent = mon;
      const fBowl = BABYLON.MeshBuilder.CreateCylinder('cmFB2', { diameterTop: 0.64, diameterBottom: 0.24, height: 0.22, tessellation: 10 }, scene);
      fBowl.position.set(1.55, 1.78, 0); fBowl.material = ashlarMat; fBowl.parent = mon;
      addLantern(1.96, 2.75, -1.65); addLantern(1.96, 2.75, 1.65);
    }

    // -----------------------------------------------------------------------
    // PODADORAS / CARRETILLAS TRICOLOR 3D DETALLADAS
    // -----------------------------------------------------------------------
    lvl.activeRows.forEach((r) => {
      const { z } = cellToWorld(r, 0);
      const mRoot = new BABYLON.TransformNode(`mower_${r}`, scene);
      mRoot.position.set(-9.0, 0.35, z);
      // Chasis tricolor aerodinámico
      const base = addShadow(BABYLON.MeshBuilder.CreateBox('mb', { width: 1.15, height: 0.18, depth: 0.92 }, scene));
      base.position.y = -0.08; base.material = getMat('#007934', 0.3); base.parent = mRoot;
      const mid = addShadow(BABYLON.MeshBuilder.CreateBox('mm', { width: 1.05, height: 0.18, depth: 0.88 }, scene));
      mid.position.y = 0.1; mid.material = getMat('#f9e300', 0.35); mid.parent = mRoot;
      const top = addShadow(BABYLON.MeshBuilder.CreateBox('mt', { width: 0.82, height: 0.24, depth: 0.78 }, scene));
      top.position.set(-0.08, 0.3, 0); top.material = getMat('#d52b1e', 0.4); top.parent = mRoot;
      // Manubrio inclinado cromado
      [-0.36, 0.36].forEach((hz) => {
        const bar = BABYLON.MeshBuilder.CreateCylinder('hbar', { diameter: 0.06, height: 1.05 }, scene);
        bar.position.set(-0.68, 0.55, hz); bar.rotation.z = 0.55; bar.material = getMat('#cbd5e1', 0.7); bar.parent = mRoot;
      });
      const grip = BABYLON.MeshBuilder.CreateCylinder('grip', { diameter: 0.08, height: 0.8 }, scene);
      grip.rotation.x = Math.PI / 2; grip.position.set(-0.96, 0.95, 0); grip.material = getMat('#111827', 0.2); grip.parent = mRoot;
      // 4 Ruedas con llantas plateadas
      [-0.38, 0.38].forEach((wx) => [-0.48, 0.48].forEach((wz) => {
        const w = BABYLON.MeshBuilder.CreateCylinder('wh', { diameter: 0.4, height: 0.15 }, scene);
        w.rotation.x = Math.PI / 2; w.position.set(wx, -0.16, wz); w.material = getMat('#111827', 0.2); w.parent = mRoot;
        const rim = BABYLON.MeshBuilder.CreateCylinder('rm', { diameter: 0.18, height: 0.17 }, scene);
        rim.rotation.x = Math.PI / 2; rim.position.set(wx, -0.16, wz); rim.material = getMat('#e2e8f0', 0.7); rim.parent = mRoot;
      }));
      // Faros delanteros brillantes
      [-0.26, 0.26].forEach((fz) => {
        const lgt = BABYLON.MeshBuilder.CreateSphere('hl', { diameter: 0.16 }, scene);
        lgt.position.set(0.55, 0.12, fz); lgt.material = getMat('#fef9c3', 0, '#fde047'); lgt.parent = mRoot;
      });
      state.mowers.push({ row: r, root: mRoot, active: false, used: false });
    });

    const hov = BABYLON.MeshBuilder.CreateBox('hoverTile', { width: CELL - 0.12, height: 0.08, depth: CELL - 0.12 }, scene);
    hov.position.y = 0.14;
    hov.material = getMat('#fde047', 0, '#facc15', 0.5);
    hov.isPickable = false; hov.isVisible = false; hov.parent = root;
    state.hoverTile = hov;
    // Congelar matrices de mallas estáticas para máximo rendimiento (60 FPS)
    const dynNodes = new Set([state.telefericoCabin, state.deptFlag, state.mineCart, state.hoverTile].filter(Boolean));
    root.getChildMeshes(false).forEach((m) => {
      let cur = m, isDyn = false;
      while (cur) { if (dynNodes.has(cur)) { isDyn = true; break; } cur = cur.parent; }
      if (!isDyn) {
        m.freezeWorldMatrix();
        if (!m.metadata || !m.metadata.isTile) m.isPickable = false;
      }
    });
  }

  // =======================================================================
  // 7. MODELOS 3D ESCULPIDOS DE PLANTAS Y ZOMBIS (CON ROSTROS EXPRESIVOS!)
  // =======================================================================
  function createPlantMesh3D(type) {
    const root = new BABYLON.TransformNode(`plant_${type}`, scene);
    // Hojas base verdes en el suelo
    if (type !== 'saltena' && type !== 'illimani') {
      for (let i = 0; i < 4; i++) {
        const lf = BABYLON.MeshBuilder.CreateSphere('lf', { diameterX: 0.75, diameterY: 0.14, diameterZ: 0.42 }, scene);
        const a = (i / 4) * Math.PI * 2 + 0.4;
        lf.position.set(Math.cos(a) * 0.35, 0.12, Math.sin(a) * 0.35);
        lf.rotation.y = -a; lf.material = getMat('#16a34a', 0.15); lf.parent = root;
      }
    }

    if (type === 'kantuta') {
      const stem = addShadow(BABYLON.MeshBuilder.CreateCylinder('st', { diameterTop: 0.16, diameterBottom: 0.24, height: 1.15 }, scene));
      stem.position.y = 0.6; stem.material = getMat('#22c55e', 0.15); stem.parent = root;
      const head = new BABYLON.TransformNode('kHead', scene);
      head.position.set(0, 1.32, 0); head.rotation.y = -Math.PI / 2; head.parent = root;
      const faceMat = getTexMat('k_face', 128, (ctx, s) => {
        ctx.fillStyle = '#fde047'; ctx.fillRect(0, 0, s, s);
        ctx.fillStyle = '#1c1917';
        ctx.beginPath(); ctx.arc(46, 56, 7, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(82, 56, 7, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(44, 53, 2.5, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(80, 53, 2.5, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#78350f'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(64, 66, 16, 0.2, Math.PI - 0.2); ctx.stroke();
      }, 0.15);
      const center = addShadow(BABYLON.MeshBuilder.CreateSphere('kc', { diameter: 0.78 }, scene));
      center.material = faceMat; center.parent = head;
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2;
        const pet = BABYLON.MeshBuilder.CreateSphere('kp', { diameterX: 0.26, diameterY: 0.54, diameterZ: 0.18 }, scene);
        pet.position.set(Math.cos(a) * 0.52, Math.sin(a) * 0.52, 0);
        pet.rotation.z = a - Math.PI / 2;
        pet.material = getMat(i % 3 === 0 ? '#dc2626' : (i % 3 === 1 ? '#facc15' : '#16a34a'), 0.2);
        pet.parent = head;
      }
    } else if (type === 'locoto') {
      const body = addShadow(BABYLON.MeshBuilder.CreateSphere('lb', { diameterX: 1.08, diameterY: 1.28, diameterZ: 1.02 }, scene));
      body.position.y = 0.74; body.material = getMat('#dc2626', 0.55); body.parent = root;
      const snout = addShadow(BABYLON.MeshBuilder.CreateCylinder('ls', { diameterTop: 0.44, diameterBottom: 0.34, height: 0.72 }, scene));
      snout.rotation.z = -Math.PI / 2; snout.position.set(0.65, 0.84, 0); snout.material = getMat('#b91c1c', 0.4); snout.parent = root;
      const hole = BABYLON.MeshBuilder.CreateCylinder('lh', { diameter: 0.3, height: 0.06 }, scene);
      hole.rotation.z = -Math.PI / 2; hole.position.set(1.0, 0.84, 0); hole.material = getMat('#1f0505', 0); hole.parent = root;
      const cap = BABYLON.MeshBuilder.CreateCylinder('lc', { diameterTop: 0.12, diameterBottom: 0.56, height: 0.42 }, scene);
      cap.position.y = 1.46; cap.material = getMat('#16a34a', 0.25); cap.parent = root;
      [-0.24, 0.24].forEach((ez) => {
        const eye = BABYLON.MeshBuilder.CreateSphere('le', { diameter: 0.26 }, scene);
        eye.position.set(0.38, 1.08, ez); eye.material = getMat('#ffffff', 0.4); eye.parent = root;
        const pup = BABYLON.MeshBuilder.CreateSphere('lp', { diameter: 0.13 }, scene);
        pup.position.set(0.49, 1.08, ez); pup.material = getMat('#111827', 0.5); pup.parent = root;
      });
    } else if (type === 'saltena') {
      const body = addShadow(BABYLON.MeshBuilder.CreateSphere('sb', { diameterX: 1.5, diameterY: 1.08, diameterZ: 1.15 }, scene));
      body.position.y = 0.56; body.material = getMat('#d97706', 0.3); body.parent = root;
      for (let i = -4; i <= 4; i++) {
        const pleat = BABYLON.MeshBuilder.CreateSphere('sp', { diameter: 0.26 }, scene);
        pleat.position.set(i * 0.17, 1.08 - Math.abs(i) * 0.035, 0);
        pleat.material = getMat(i % 2 === 0 ? '#b45309' : '#f59e0b', 0.22); pleat.parent = root;
      }
      [-0.26, 0.26].forEach((ez) => {
        const eye = BABYLON.MeshBuilder.CreateSphere('se', { diameter: 0.26 }, scene);
        eye.position.set(0.62, 0.66, ez); eye.material = getMat('#ffffff', 0.4); eye.parent = root;
        const pup = BABYLON.MeshBuilder.CreateSphere('spu', { diameter: 0.13 }, scene);
        pup.position.set(0.73, 0.66, ez); pup.material = getMat('#111827', 0.4); pup.parent = root;
      });
    } else if (type === 'illimani') {
      const p1 = addShadow(BABYLON.MeshBuilder.CreateCylinder('i1', { diameterTop: 0.08, diameterBottom: 1.45, height: 1.7, tessellation: 5 }, scene));
      p1.position.y = 0.85; p1.material = getMat('#0284c7', 0.6, '#0369a1'); p1.parent = root;
      [-0.45, 0.45].forEach((sz) => {
        const sp = addShadow(BABYLON.MeshBuilder.CreateCylinder('is2', { diameterTop: 0.06, diameterBottom: 0.85, height: 1.15, tessellation: 5 }, scene));
        sp.position.set(-0.1, 0.58, sz); sp.material = getMat('#0369a1', 0.5); sp.parent = root;
      });
      const snow = BABYLON.MeshBuilder.CreateCylinder('is', { diameterTop: 0.06, diameterBottom: 0.68, height: 0.68, tessellation: 5 }, scene);
      snow.position.y = 1.4; snow.material = getMat('#f0f9ff', 0.7, '#38bdf8'); snow.parent = root;
      const crystal = BABYLON.MeshBuilder.CreateCylinder('ic', { diameterTop: 0.04, diameterBottom: 0.34, height: 0.72 }, scene);
      crystal.rotation.z = -Math.PI / 2; crystal.position.set(0.68, 0.9, 0); crystal.material = getMat('#7dd3fc', 0.8, '#38bdf8'); crystal.parent = root;
    } else if (type === 'choclo') {
      // Choclo Doble 3D detallado: 2 mazorcas doradas gemelas, chalas verdes abiertas, barbas de choclo y caritas decididas!
      const huskMat = getMat('#16a34a', 0.16);
      const huskDark = getMat('#15803d', 0.16);
      // 6 chalas verdes abiertas en corona alrededor de la base
      for (let h = 0; h < 6; h++) {
        const ang = (h / 6) * Math.PI * 2;
        const husk = BABYLON.MeshBuilder.CreateSphere('chH', { diameterX: 0.48, diameterY: 0.95, diameterZ: 0.16, segments: 8 }, scene);
        husk.position.set(Math.cos(ang) * 0.42, 0.44, Math.sin(ang) * 0.46);
        husk.rotation.y = -ang; husk.rotation.z = -0.42;
        husk.material = h % 2 === 0 ? huskMat : huskDark; husk.parent = root;
      }
      // Dos mazorcas doradas jugosas con textura de granos, ojos PvZ y cañones dobles
      [-0.3, 0.3].forEach((cz, idx) => {
        const cob = addShadow(BABYLON.MeshBuilder.CreateSphere('cb', { diameterX: 0.6, diameterY: 1.48, diameterZ: 0.56, segments: 12 }, scene));
        cob.position.set(0, 0.88, cz); cob.rotation.x = idx === 0 ? -0.14 : 0.14;
        cob.material = cornMat; cob.parent = root;
        // Pelos dorados en la punta del choclo
        const silk = BABYLON.MeshBuilder.CreateCylinder('cslk', { diameterTop: 0.04, diameterBottom: 0.22, height: 0.28, tessellation: 6 }, scene);
        silk.position.set(0, 1.66, cz * 1.25); silk.material = getMat('#d97706', 0.2); silk.parent = root;
        // Ojos decididos + cañón disparador en cada mazorca
        const eye = BABYLON.MeshBuilder.CreateSphere('ce', { diameter: 0.2, segments: 8 }, scene);
        eye.position.set(0.26, 1.12, cz); eye.material = getMat('#ffffff', 0.4); eye.parent = root;
        const pup = BABYLON.MeshBuilder.CreateSphere('cp', { diameter: 0.1, segments: 6 }, scene);
        pup.position.set(0.35, 1.12, cz); pup.material = getMat('#111827', 0.5); pup.parent = root;
        const snout = BABYLON.MeshBuilder.CreateCylinder('csn', { diameterTop: 0.24, diameterBottom: 0.16, height: 0.32, tessellation: 8 }, scene);
        snout.rotation.z = -Math.PI / 2; snout.position.set(0.42, 0.86, cz); snout.material = getMat('#eab308', 0.3); snout.parent = root;
        const hole = BABYLON.MeshBuilder.CreateCylinder('csh', { diameter: 0.16, height: 0.05, tessellation: 8 }, scene);
        hole.rotation.z = -Math.PI / 2; hole.position.set(0.57, 0.86, cz); hole.material = getMat('#451a03', 0); hole.parent = root;
      });
    } else {
      const bomb = addShadow(BABYLON.MeshBuilder.CreateSphere('ab', { diameter: 1.24 }, scene));
      bomb.position.y = 0.68; bomb.material = getMat('#dc2626', 0.55, '#991b1b'); bomb.parent = root;
      const fuse = BABYLON.MeshBuilder.CreateCylinder('af', { diameter: 0.1, height: 0.42 }, scene);
      fuse.position.set(0.1, 1.38, 0); fuse.rotation.z = -0.3; fuse.material = getMat('#16a34a', 0.2); fuse.parent = root;
      const spark = BABYLON.MeshBuilder.CreateSphere('asp', { diameter: 0.36 }, scene);
      spark.position.set(0.22, 1.6, 0); spark.material = getMat('#fef08a', 0, '#f97316'); spark.parent = root;
    }
    return root;
  }

  function createZombieRig3D(type) {
    const cfg = ZOMBIES[type];
    const root = new BABYLON.TransformNode(`z_${type}`, scene);
    const scale = cfg.isBoss ? 1.48 : 1.08;
    root.scaling.set(scale, scale, scale);

    // Sub-nodo body para animar inclinaciones, giros y caídas al caminar y al morir
    const body = new BABYLON.TransformNode('body', scene);
    body.parent = root;

    // -------------------------------------------------------------------------
    // TEXTURAS DE TRAJE HD (512x512) AJUSTADAS AL TORSO (CERO TIRANTES NI CAJAS FLOTANDO!)
    // En Babylon CreateCylinder, u = 0.5 apunta exactamente hacia -X (el frente del zombi!)
    // -------------------------------------------------------------------------
    const torsoMat = getTexMat(`ztorso_v3_${type}`, 512, (ctx, s) => {
      const cx = s * 0.5;
      if (cfg.isBoss) {
        // TRAJE PRESIDENCIAL REAL DE EVO MORALES AYMA (saco negro cuello Mao, camisa blanca bordada, banda tricolor con escudo y medalla dorada!)
        ctx.fillStyle = '#151a24'; ctx.fillRect(0, 0, s, s);
        // Sombreado sutil de tela fina
        const g = ctx.createLinearGradient(0, 0, s, 0);
        g.addColorStop(0, 'rgba(0,0,0,0.28)'); g.addColorStop(0.5, 'rgba(255,255,255,0.06)'); g.addColorStop(1, 'rgba(0,0,0,0.28)');
        ctx.fillStyle = g; ctx.fillRect(0, 0, s, s);
        // Cuello blanco interior en V + bordado dorado andino en solapas Mao
        ctx.fillStyle = '#f8fafc';
        ctx.beginPath(); ctx.moveTo(cx - 48, 0); ctx.lineTo(cx + 48, 0); ctx.lineTo(cx, 128); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = '#ca8a04'; ctx.lineWidth = 14;
        ctx.beginPath(); ctx.moveTo(cx - 52, 0); ctx.lineTo(cx, 134); ctx.lineTo(cx + 52, 0); ctx.stroke();
        ctx.strokeStyle = '#dc2626'; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.moveTo(cx - 52, 0); ctx.lineTo(cx, 134); ctx.lineTo(cx + 52, 0); ctx.stroke();
        // Banda Presidencial Tricolor (Rojo - Amarillo - Verde) cruzando diagonalmente el frente!
        ctx.save();
        ctx.translate(cx, s * 0.48); ctx.rotate(-0.62);
        ctx.fillStyle = '#dc2626'; ctx.fillRect(-190, -48, 380, 32);
        ctx.fillStyle = '#facc15'; ctx.fillRect(-190, -16, 380, 32);
        ctx.fillStyle = '#16a34a'; ctx.fillRect(-190, 16, 380, 32);
        ctx.strokeStyle = '#fef08a'; ctx.lineWidth = 4; ctx.strokeRect(-190, -48, 380, 96);
        // Escudo de Bolivia en el centro de la banda
        ctx.fillStyle = '#78350f'; ctx.beginPath(); ctx.ellipse(-36, 0, 26, 20, 0, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#fde047'; ctx.lineWidth = 4; ctx.stroke();
        ctx.fillStyle = '#38bdf8'; ctx.beginPath(); ctx.arc(-36, 0, 11, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
        // Cadena dorada en V + Medalla Presidencial en el centro del pecho
        ctx.strokeStyle = '#facc15'; ctx.lineWidth = 10;
        ctx.beginPath(); ctx.moveTo(cx - 46, 0); ctx.lineTo(cx, 235); ctx.lineTo(cx + 46, 0); ctx.stroke();
        ctx.fillStyle = '#fde047'; ctx.strokeStyle = '#a16207'; ctx.lineWidth = 6;
        ctx.beginPath(); ctx.arc(cx, 268, 34, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#fef9c3'; ctx.beginPath(); ctx.arc(cx, 268, 17, 0, Math.PI * 2); ctx.fill();
        // Pin presidencial dorado en pecho izquierdo
        ctx.fillStyle = '#facc15'; ctx.beginPath(); ctx.arc(cx + 88, 185, 11, 0, Math.PI * 2); ctx.fill();
      } else if (type === 'minero') {
        // Overol azul minero pulcro con TIRANTES REFLECTIVOS PINTADOS AL CUERPO (cero tablas flotando!)
        ctx.fillStyle = '#1e3a8a'; ctx.fillRect(0, 0, s, s);
        // Camisa interior celeste en el cuello
        ctx.fillStyle = '#bae6fd'; ctx.beginPath(); ctx.moveTo(cx - 42, 0); ctx.lineTo(cx + 42, 0); ctx.lineTo(cx, 85); ctx.closePath(); ctx.fill();
        // Tirantes naranja y amarillo reflectivos bien ajustados + franja horizontal en cintura
        [cx - 56, cx + 32].forEach((tx) => {
          ctx.fillStyle = '#f97316'; ctx.fillRect(tx, 0, 26, s);
          ctx.fillStyle = '#fef08a'; ctx.fillRect(tx + 7, 0, 12, s);
        });
        ctx.fillStyle = '#f97316'; ctx.fillRect(0, s - 110, s, 32);
        ctx.fillStyle = '#fef08a'; ctx.fillRect(0, s - 101, s, 14);
        // Bolsillo de pecho con hebillas metálicas
        ctx.fillStyle = '#172554'; ctx.strokeStyle = '#60a5fa'; ctx.lineWidth = 4;
        ctx.fillRect(cx - 42, 165, 84, 72); ctx.strokeRect(cx - 42, 165, 84, 72);
      } else if (type === 'cocalero') {
        // Chaleco sindical verde y blanco pulcro sobre camisa
        ctx.fillStyle = '#15803d'; ctx.fillRect(0, 0, s, s);
        ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 220, s, 44);
        ctx.fillStyle = '#1d4ed8'; ctx.fillRect(0, 264, s, 38);
        // Cierre frontal y bolsillos
        ctx.strokeStyle = '#052e16'; ctx.lineWidth = 5;
        ctx.beginPath(); ctx.moveTo(cx, 0); ctx.lineTo(cx, s); ctx.stroke();
        ctx.fillStyle = '#14532d'; ctx.fillRect(cx - 86, 330, 58, 62); ctx.fillRect(cx + 28, 330, 58, 62);
      } else if (type === 'sao') {
        // Camisa blanca camba (guayabera) con alforzas verticales y botones
        ctx.fillStyle = '#f8fafc'; ctx.fillRect(0, 0, s, s);
        ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = 4;
        [cx - 64, cx - 48, cx + 48, cx + 64].forEach((lx) => { ctx.beginPath(); ctx.moveTo(lx, 0); ctx.lineTo(lx, s); ctx.stroke(); });
        ctx.fillStyle = '#16a34a'; ctx.fillRect(0, 0, s, 34); // borde del pañuelo verde
        for (let y = 75; y < s - 60; y += 68) {
          ctx.fillStyle = '#94a3b8'; ctx.beginPath(); ctx.arc(cx, y, 7, 0, Math.PI * 2); ctx.fill();
        }
      } else if (type === 'ekeko') {
        // Poncho andino morado festivo con franjas aguayo
        ctx.fillStyle = '#6d28d9'; ctx.fillRect(0, 0, s, s);
        ctx.fillStyle = '#ec4899'; ctx.fillRect(0, 210, s, 46);
        ctx.fillStyle = '#facc15'; ctx.fillRect(0, 268, s, 32);
        ctx.fillStyle = '#ffffff';
        for (let x = 20; x < s; x += 48) {
          ctx.beginPath(); ctx.moveTo(x, 218); ctx.lineTo(x + 14, 233); ctx.lineTo(x, 248); ctx.lineTo(x - 14, 233); ctx.closePath(); ctx.fill();
        }
      } else if (type === 'diablada') {
        // Pechera barroca roja y dorada bordada de la Diablada de Oruro
        ctx.fillStyle = '#991b1b'; ctx.fillRect(0, 0, s, s);
        ctx.strokeStyle = '#facc15'; ctx.lineWidth = 10;
        ctx.strokeRect(cx - 95, 42, 190, 320);
        ctx.fillStyle = '#facc15';
        ctx.beginPath(); ctx.moveTo(cx, 75); ctx.lineTo(cx + 62, 200); ctx.lineTo(cx, 325); ctx.lineTo(cx - 62, 200); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#38bdf8'; ctx.beginPath(); ctx.arc(cx, 200, 28, 0, Math.PI * 2); ctx.fill();
      } else {
        // Chullo: Poncho rojo andino con diseño geométrico aguayo
        ctx.fillStyle = '#991b1b'; ctx.fillRect(0, 0, s, s);
        ctx.fillStyle = '#2563eb'; ctx.fillRect(0, 200, s, 52);
        ctx.fillStyle = '#facc15'; ctx.fillRect(0, 264, s, 34);
        ctx.fillStyle = '#ffffff';
        for (let x = 24; x < s; x += 48) {
          ctx.beginPath(); ctx.moveTo(x, 208); ctx.lineTo(x + 14, 226); ctx.lineTo(x, 244); ctx.lineTo(x - 14, 226); ctx.closePath(); ctx.fill();
        }
      }
    }, 0.16);

    // -------------------------------------------------------------------------
    // TEXTURAS DE ROSTRO HD (512x512) SOBRE ESFERA SUAVE — u = 0.5 MIRA A -X!
    // (CERO CAJAS DE BOCA PEGADAS, CERO CEJAS ATRAVESANDO GORRAS, EVO ULTRA RECONOCIBLE!)
    // -------------------------------------------------------------------------
    const skinHex = cfg.isBoss ? '#c88d65' : (type === 'diablada' ? '#dc2626' : '#7ba675');
    const skinMat = getMat(skinHex, 0.14);

    const faceMat = getTexMat(`zface_v5_${type}`, 512, (ctx, s) => {
      ctx.save(); ctx.translate(0, s); ctx.scale(1, -1);
      const cx = s * 0.5, cy = s * 0.52;
      ctx.fillStyle = skinHex; ctx.fillRect(0, 0, s, s);

      if (cfg.isBoss) {
        // ROSTRO HD ULTRA RECONOCIBLE DE EVO MORALES AYMA (fiel a la foto oficial!)
        const fg = ctx.createRadialGradient(cx, cy - 8, 24, cx, cy, 175);
        fg.addColorStop(0, '#dfa780'); fg.addColorStop(0.65, '#c88c63'); fg.addColorStop(1, '#9c633e');
        ctx.fillStyle = fg; ctx.fillRect(0, 0, s, s);
        // Sombra sutil de pómulos anchos andinos y mentón firme
        ctx.fillStyle = 'rgba(130,68,35,0.22)';
        ctx.beginPath(); ctx.ellipse(cx - 58, cy + 32, 30, 18, 0.2, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.ellipse(cx + 58, cy + 32, 30, 18, -0.2, 0, Math.PI * 2); ctx.fill();
        // Línea del flequillo desmechado negro arriba (con raya leve y mechones cayendo a la frente)
        ctx.fillStyle = '#111216';
        ctx.fillRect(0, 0, s, 146);
        for (let f = -6; f <= 6; f++) {
          ctx.beginPath();
          ctx.moveTo(cx + f * 20 - 12, 140);
          ctx.lineTo(cx + f * 20 + 2, 174 - Math.abs(f) * 3);
          ctx.lineTo(cx + f * 20 + 14, 140);
          ctx.closePath(); ctx.fill();
        }
        // Patillas densas enmarcando el rostro
        ctx.beginPath(); ctx.ellipse(cx - 102, 212, 28, 76, 0.14, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.ellipse(cx + 102, 212, 28, 76, -0.14, 0, Math.PI * 2); ctx.fill();
        // Cejas oscuras ligeramente inclinadas y expresivas
        ctx.strokeStyle = '#18181b'; ctx.lineWidth = 9; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(cx - 72, cy - 32); ctx.quadraticCurveTo(cx - 44, cy - 44, cx - 18, cy - 30); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(cx + 18, cy - 30); ctx.quadraticCurveTo(cx + 44, cy - 44, cx + 72, cy - 32); ctx.stroke();
        // Ojos andinos semicerrados cálidos con arrugas de expresión al costado
        [cx - 44, cx + 44].forEach((ex, ei) => {
          ctx.fillStyle = '#ffffff';
          ctx.beginPath(); ctx.ellipse(ex, cy - 10, 21, 9.5, 0, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#291509';
          ctx.beginPath(); ctx.arc(ex, cy - 10, 8.5, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#09090b';
          ctx.beginPath(); ctx.arc(ex, cy - 10, 4.2, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#ffffff';
          ctx.beginPath(); ctx.arc(ex - 2.5, cy - 12.5, 2.5, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = '#4a2511'; ctx.lineWidth = 4;
          ctx.beginPath(); ctx.arc(ex, cy - 6, 21, Math.PI * 1.12, Math.PI * 1.88); ctx.stroke();
          // Patitas de gallo suaves
          const dir = ei === 0 ? -1 : 1;
          ctx.strokeStyle = 'rgba(90,45,20,0.45)'; ctx.lineWidth = 2.5;
          ctx.beginPath(); ctx.moveTo(ex + dir * 22, cy - 10); ctx.lineTo(ex + dir * 32, cy - 14); ctx.moveTo(ex + dir * 22, cy - 6); ctx.lineTo(ex + dir * 31, cy - 4); ctx.stroke();
        });
        // Nariz ancha andina con puente iluminado y fosas marcadas
        ctx.fillStyle = '#b4744c';
        ctx.beginPath(); ctx.ellipse(cx, cy + 20, 20, 22, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#e5b28c';
        ctx.beginPath(); ctx.ellipse(cx, cy + 12, 7, 16, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#5c2c14';
        ctx.beginPath(); ctx.ellipse(cx - 11, cy + 30, 6, 3.5, 0.25, 0, Math.PI * 2); ctx.ellipse(cx + 11, cy + 30, 6, 3.5, -0.25, 0, Math.PI * 2); ctx.fill();
        // Surcos nasolabiales pronunciados + sonrisa icónica con dientes superiores
        ctx.strokeStyle = 'rgba(95,45,20,0.52)'; ctx.lineWidth = 4.5;
        ctx.beginPath(); ctx.moveTo(cx - 25, cy + 26); ctx.quadraticCurveTo(cx - 46, cy + 52, cx - 44, cy + 78); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(cx + 25, cy + 26); ctx.quadraticCurveTo(cx + 46, cy + 52, cx + 44, cy + 78); ctx.stroke();
        ctx.fillStyle = '#8c4435';
        ctx.beginPath(); ctx.ellipse(cx, cy + 62, 36, 12, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#fefce8';
        ctx.beginPath(); ctx.roundRect(cx - 28, cy + 55, 56, 10, 4); ctx.fill();
        ctx.strokeStyle = '#5c2218'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(cx - 36, cy + 62); ctx.quadraticCurveTo(cx, cy + 66, cx + 36, cy + 62); ctx.stroke();
      } else if (type === 'diablada') {
        // MÁSCARA BARROCA DE LA DIABLADA DE ORURO (ojos dorados saltones, filigrana y colmillos!)
        ctx.fillStyle = '#b91c1c'; ctx.fillRect(0, 0, s, s);
        ctx.strokeStyle = '#facc15'; ctx.lineWidth = 8;
        ctx.beginPath(); ctx.moveTo(cx - 95, cy - 55); ctx.lineTo(cx, cy - 22); ctx.lineTo(cx + 95, cy - 55); ctx.stroke();
        [cx - 48, cx + 48].forEach((ex) => {
          ctx.fillStyle = '#fef08a'; ctx.strokeStyle = '#450a0a'; ctx.lineWidth = 7;
          ctx.beginPath(); ctx.arc(ex, cy - 12, 30, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#dc2626'; ctx.beginPath(); ctx.arc(ex, cy - 12, 15, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#111'; ctx.beginPath(); ctx.arc(ex, cy - 12, 7, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(ex - 5, cy - 17, 4, 0, Math.PI * 2); ctx.fill();
        });
        ctx.fillStyle = '#1f0404'; ctx.strokeStyle = '#facc15'; ctx.lineWidth = 6;
        ctx.beginPath(); ctx.ellipse(cx, cy + 52, 54, 24, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.moveTo(cx - 38, cy + 34); ctx.lineTo(cx - 25, cy + 66); ctx.lineTo(cx - 12, cy + 34); ctx.fill();
        ctx.beginPath(); ctx.moveTo(cx + 12, cy + 34); ctx.lineTo(cx + 25, cy + 66); ctx.lineTo(cx + 38, cy + 34); ctx.fill();
      } else {
        // ROSTRO ZOMBI PVZ PULCRO Y EXPRESIVO (ojeras, ojos asimétricos, cejas limpias bajo el sombrero, boca pintada sin cajas!)
        const zg = ctx.createRadialGradient(cx, cy, 20, cx, cy, 160);
        zg.addColorStop(0, '#93bd8c'); zg.addColorStop(1, '#587d53');
        ctx.fillStyle = zg; ctx.fillRect(0, 0, s, s);
        // Ojeras zombi suaves
        ctx.fillStyle = 'rgba(42,24,52,0.36)';
        ctx.beginPath(); ctx.arc(cx - 44, cy - 8, 34, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(cx + 44, cy - 8, 27, 0, Math.PI * 2); ctx.fill();
        // Cejas expresivas bien ubicadas (debajo de gorras y cascos!)
        ctx.strokeStyle = '#1f2937'; ctx.lineWidth = 9; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(cx - 72, cy - 42); ctx.lineTo(cx - 20, cy - 32); ctx.moveTo(cx + 66, cy - 38); ctx.lineTo(cx + 22, cy - 30); ctx.stroke();
        // Ojos asimétricos clásicos estilo PvZ
        [[cx - 44, 26], [cx + 44, 20]].forEach(([ex, rad]) => {
          ctx.fillStyle = '#fefce8'; ctx.strokeStyle = '#1f2937'; ctx.lineWidth = 5;
          ctx.beginPath(); ctx.arc(ex, cy - 8, rad, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#111827';
          ctx.beginPath(); ctx.arc(ex + 2, cy - 8, rad * 0.42, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#ffffff';
          ctx.beginPath(); ctx.arc(ex - 4, cy - 13, rad * 0.18, 0, Math.PI * 2); ctx.fill();
        });
        // Nariz zombi sutil
        ctx.fillStyle = '#3f5f3b';
        ctx.beginPath(); ctx.ellipse(cx - 8, cy + 22, 5, 3.5, 0.2, 0, Math.PI * 2); ctx.ellipse(cx + 8, cy + 22, 5, 3.5, -0.2, 0, Math.PI * 2); ctx.fill();
        // Bigote simpático si es Ekeko
        if (type === 'ekeko') {
          ctx.fillStyle = '#18181b';
          ctx.beginPath(); ctx.ellipse(cx - 18, cy + 36, 22, 8, -0.15, 0, Math.PI * 2); ctx.ellipse(cx + 18, cy + 36, 22, 8, 0.15, 0, Math.PI * 2); ctx.fill();
        }
        // Boca zombi limpia con dientes chuecos bien dibujados
        ctx.fillStyle = '#4c0519'; ctx.strokeStyle = '#1f2937'; ctx.lineWidth = 5;
        ctx.beginPath(); ctx.ellipse(cx, cy + 58, 44, 20, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#fef08a';
        ctx.fillRect(cx - 28, cy + 41, 14, 14); ctx.fillRect(cx - 6, cy + 41, 12, 10); ctx.fillRect(cx + 14, cy + 41, 14, 15);
      }
      ctx.restore();
    }, 0.16);

    const pantCols = {
      chullo: '#292524', sao: '#475569', ekeko: '#581c87', minero: '#1e3a8a',
      diablada: '#f8fafc', cocalero: '#1e293b', boss_evo: '#0f172a'
    };
    const sleeveCols = {
      chullo: '#991b1b', sao: '#f8fafc', ekeko: '#6d28d9', minero: '#1e3a8a',
      diablada: '#991b1b', cocalero: '#15803d', boss_evo: '#151a24'
    };

    // Piernas estilizadas con rodilla y bota redondeada (sin bloques cuadrados!)
    const makeLeg = (name, zOff, col) => {
      const piv = new BABYLON.TransformNode(name, scene);
      piv.position.set(0, 0.8, zOff); piv.parent = body;
      const leg = addShadow(BABYLON.MeshBuilder.CreateCylinder(name + 'm', { diameterTop: 0.27, diameterBottom: 0.21, height: 0.72, tessellation: 10 }, scene));
      leg.position.y = -0.35; leg.material = getMat(col, 0.1); leg.parent = piv;
      const boot = BABYLON.MeshBuilder.CreateSphere(name + 's', { diameterX: 0.44, diameterY: 0.22, diameterZ: 0.26, segments: 8 }, scene);
      boot.position.set(-0.08, -0.71, 0); boot.material = getMat(type === 'diablada' ? '#f8fafc' : '#18181b', 0.28); boot.parent = piv;
      return piv;
    };
    const legL = makeLeg('legL', -0.2, pantCols[type]);
    const legR = makeLeg('legR', 0.2, pantCols[type]);

    // Torso anatómico liso con traje HD + cinturón ajustado al cilindro (CERO cajas sobresaliendo!)
    const torsoTop = type === 'ekeko' ? 0.82 : 0.76;
    const torsoBot = type === 'ekeko' ? 0.90 : 0.64;
    const torso = addShadow(BABYLON.MeshBuilder.CreateCylinder('torso', { diameterTop: torsoTop, diameterBottom: torsoBot, height: 0.94, tessellation: 14 }, scene));
    torso.position.set(0, 1.28, 0); torso.scaling.set(0.84, 1.0, 1.06); torso.material = torsoMat; torso.parent = body;

    const belt = BABYLON.MeshBuilder.CreateCylinder('belt', { diameter: torsoBot + 0.04, height: 0.12, tessellation: 14 }, scene);
    belt.position.set(0, 0.85, 0); belt.scaling.set(0.84, 1.0, 1.06); belt.material = getMat('#291509', 0.25); belt.parent = body;

    // Hombros redondeados + cuello suave
    [-0.44, 0.44].forEach((sz) => {
      const sh = BABYLON.MeshBuilder.CreateSphere('shd', { diameter: 0.32, segments: 8 }, scene);
      sh.position.set(0, 1.62, sz); sh.material = getMat(sleeveCols[type], 0.14); sh.parent = body;
    });
    const neck = BABYLON.MeshBuilder.CreateCylinder('nk', { diameter: 0.28, height: 0.24, tessellation: 10 }, scene);
    neck.position.set(-0.02, 1.82, 0); neck.material = skinMat; neck.parent = body;

    // Brazos estilizados
    const makeArm = (name, zOff) => {
      const piv = new BABYLON.TransformNode(name, scene);
      piv.position.set(-0.02, 1.6, zOff); piv.parent = body;
      const upper = addShadow(BABYLON.MeshBuilder.CreateCylinder(name + 'u', { diameterTop: 0.22, diameterBottom: 0.19, height: 0.42, tessellation: 10 }, scene));
      upper.rotation.z = Math.PI / 2; upper.position.set(-0.22, 0, 0); upper.material = getMat(sleeveCols[type], 0.14); upper.parent = piv;
      const fore = addShadow(BABYLON.MeshBuilder.CreateCylinder(name + 'f', { diameterTop: 0.18, diameterBottom: 0.15, height: 0.34, tessellation: 10 }, scene));
      fore.rotation.z = Math.PI / 2; fore.position.set(-0.56, -0.02, 0); fore.material = skinMat; fore.parent = piv;
      const hand = BABYLON.MeshBuilder.CreateSphere(name + 'h', { diameter: 0.22, segments: 8 }, scene);
      hand.position.set(-0.74, -0.02, 0); hand.material = skinMat; hand.parent = piv;
      return piv;
    };
    const armL = makeArm('armL', -0.46);
    const armR = makeArm('armR', 0.46);

    // CABEZA SUAVE 3D CON ROSTRO HD PINTADO (u = 0.5 apunta hacia -X, girado -0.22 hacia la cámara!)
    const head = new BABYLON.TransformNode('head', scene);
    head.position.set(-0.04, 2.2, 0);
    head.rotation.y = -0.22;
    head.parent = body;

    const headMesh = addShadow(BABYLON.MeshBuilder.CreateSphere('hMesh', {
      diameterX: cfg.isBoss ? 0.84 : 0.8,
      diameterY: cfg.isBoss ? 0.94 : 0.86,
      diameterZ: cfg.isBoss ? 0.84 : 0.8,
      segments: 16
    }, scene));
    headMesh.material = faceMat; headMesh.parent = head;

    [-0.41, 0.41].forEach((ez) => {
      const ear = BABYLON.MeshBuilder.CreateSphere('ear', { diameter: 0.16, segments: 8 }, scene);
      ear.position.set(0.02, -0.02, ez); ear.material = skinMat; ear.parent = head;
    });

    // ACCESORIOS LIMPIOS Y PULCROS POR PERSONAJE (SIN CLIPPING!)
    let hatMesh = null;
    let capeMesh = null;
    if (type === 'chullo') {
      const h = addShadow(BABYLON.MeshBuilder.CreateSphere('ch', { diameter: 0.86, slice: 0.52, segments: 12 }, scene));
      h.position.set(0, 0.16, 0); h.material = getAguayoMat('#991b1b', '#2563eb', '#facc15', 'chh'); h.parent = head;
      const pom = BABYLON.MeshBuilder.CreateSphere('pom', { diameter: 0.24, segments: 8 }, scene);
      pom.position.set(0, 0.62, 0); pom.material = getMat('#fde047', 0.2); pom.parent = head;
      [-0.4, 0.4].forEach((oz) => {
        const flap = BABYLON.MeshBuilder.CreateCylinder('flp', { diameterTop: 0.18, diameterBottom: 0.1, height: 0.36, tessellation: 8 }, scene);
        flap.position.set(0.04, -0.04, oz); flap.material = getMat('#991b1b', 0.15); flap.parent = head;
      });
    } else if (type === 'sao') {
      const scarf = BABYLON.MeshBuilder.CreateTorus('scrf', { diameter: 0.56, thickness: 0.1, tessellation: 12 }, scene);
      scarf.position.set(-0.02, 1.76, 0); scarf.material = getMat('#16a34a', 0.2); scarf.parent = body;
      hatMesh = new BABYLON.TransformNode('saoHat', scene);
      hatMesh.position.set(0, 0.34, 0); hatMesh.parent = head;
      const brim = addShadow(BABYLON.MeshBuilder.CreateCylinder('brim', { diameter: 1.72, height: 0.08, tessellation: 16 }, scene));
      brim.material = getMat('#eab308', 0.15); brim.parent = hatMesh;
      const crown = BABYLON.MeshBuilder.CreateCylinder('crn', { diameterTop: 0.64, diameterBottom: 0.86, height: 0.38, tessellation: 14 }, scene);
      crown.position.y = 0.21; crown.material = getMat('#facc15', 0.15); crown.parent = hatMesh;
      const rib = BABYLON.MeshBuilder.CreateCylinder('rib', { diameter: 0.88, height: 0.11, tessellation: 14 }, scene);
      rib.position.y = 0.08; rib.material = getMat('#16a34a', 0.2); rib.parent = hatMesh;
    } else if (type === 'minero') {
      const band = BABYLON.MeshBuilder.CreateTorus('mband', { diameter: 0.56, thickness: 0.1, tessellation: 12 }, scene);
      band.position.set(-0.02, 1.76, 0); band.material = getMat('#dc2626', 0.2); band.parent = body;
      hatMesh = new BABYLON.TransformNode('minHat', scene);
      hatMesh.position.set(0, 0.24, 0); hatMesh.parent = head;
      const dome = addShadow(BABYLON.MeshBuilder.CreateSphere('md', { diameter: 0.9, slice: 0.54, segments: 12 }, scene));
      dome.material = getMat('#facc15', 0.45); dome.parent = hatMesh;
      const visor = BABYLON.MeshBuilder.CreateCylinder('mv', { diameter: 0.96, height: 0.06, tessellation: 14 }, scene);
      visor.position.set(-0.08, 0.02, 0); visor.material = getMat('#eab308', 0.35); visor.parent = hatMesh;
      const lamp = BABYLON.MeshBuilder.CreateSphere('ml', { diameter: 0.24, segments: 8 }, scene);
      lamp.position.set(-0.44, 0.2, 0); lamp.material = getMat('#fef9c3', 0, '#fde047'); lamp.parent = hatMesh;
      // Pico minero elegante en mano derecha
      const pHandle = BABYLON.MeshBuilder.CreateCylinder('ph', { diameter: 0.07, height: 0.98, tessellation: 8 }, scene);
      pHandle.position.set(-0.75, 0.16, 0); pHandle.rotation.z = -0.3; pHandle.material = getMat('#78350f', 0.1); pHandle.parent = armR;
      const pArc = BABYLON.MeshBuilder.CreateTorus('pa', { diameter: 0.65, thickness: 0.09, tessellation: 10 }, scene);
      pArc.scaling.set(1, 0.35, 1); pArc.position.set(-0.88, 0.58, 0); pArc.material = getMat('#cbd5e1', 0.75); pArc.parent = armR;
    } else if (type === 'ekeko') {
      const pack = addShadow(BABYLON.MeshBuilder.CreateBox('ep', { width: 0.48, height: 0.64, depth: 0.68 }, scene));
      pack.position.set(0.54, 1.34, 0); pack.material = getMat('#f59e0b', 0.15); pack.parent = body;
      const miniHouse = BABYLON.MeshBuilder.CreateBox('eh', { width: 0.34, height: 0.34, depth: 0.34 }, scene);
      miniHouse.position.set(0.56, 1.82, -0.14); miniHouse.material = getMat('#fef3c7', 0.1); miniHouse.parent = body;
      const miniRoof = BABYLON.MeshBuilder.CreateCylinder('er', { diameterTop: 0.04, diameterBottom: 0.44, height: 0.22, tessellation: 4 }, scene);
      miniRoof.position.set(0.56, 2.1, -0.14); miniRoof.rotation.y = Math.PI / 4; miniRoof.material = getMat('#dc2626', 0.2); miniRoof.parent = body;
      const sack = BABYLON.MeshBuilder.CreateSphere('es', { diameter: 0.38, segments: 8 }, scene);
      sack.position.set(0.54, 1.8, 0.2); sack.material = getMat('#10b981', 0.15); sack.parent = body;
      const hat = BABYLON.MeshBuilder.CreateSphere('ekh', { diameter: 0.85, slice: 0.5, segments: 12 }, scene);
      hat.position.set(0, 0.18, 0); hat.material = getMat('#b91c1c', 0.2); hat.parent = head;
    } else if (type === 'diablada') {
      // Cuernos curvados esculpidos con CreateTube + corona dorada + capa
      [-1, 1].forEach((side) => {
        const hPath = [
          new BABYLON.Vector3(0.0, 0.34, side * 0.26),
          new BABYLON.Vector3(-0.04, 0.62, side * 0.56),
          new BABYLON.Vector3(-0.08, 0.96, side * 0.62),
          new BABYLON.Vector3(-0.02, 1.18, side * 0.44)
        ];
        const horn = addShadow(BABYLON.MeshBuilder.CreateTube('dh', { path: hPath, radiusFunction: (i) => [0.13, 0.1, 0.06, 0.02][i], tessellation: 8 }, scene));
        horn.material = getMat('#facc15', 0.7, '#ca8a04'); horn.parent = head;
      });
      const crown = BABYLON.MeshBuilder.CreateCylinder('dcr', { diameterTop: 0.1, diameterBottom: 0.44, height: 0.42, tessellation: 6 }, scene);
      crown.position.set(-0.04, 0.54, 0); crown.material = getMat('#f59e0b', 0.7, '#d97706'); crown.parent = head;
      capeMesh = addShadow(BABYLON.MeshBuilder.CreateBox('dcape', { width: 0.1, height: 1.35, depth: 1.02 }, scene));
      capeMesh.position.set(0.4, 1.16, 0); capeMesh.rotation.z = -0.24; capeMesh.material = getMat('#7f1d1d', 0.18); capeMesh.parent = body;
    } else if (type === 'cocalero') {
      // Gorra azul bien colocada ARRIBA de las cejas (y = 0.22, cero clipping!) + visera curva elegante
      const cap = BABYLON.MeshBuilder.CreateSphere('ccap', { diameter: 0.85, slice: 0.48, segments: 12 }, scene);
      cap.position.set(0, 0.22, 0); cap.material = getMat('#1d4ed8', 0.25); cap.parent = head;
      const brim = BABYLON.MeshBuilder.CreateCylinder('cbr', { diameter: 0.74, height: 0.05, tessellation: 12 }, scene);
      brim.position.set(-0.34, 0.23, 0); brim.scaling.set(0.72, 1, 0.85); brim.material = getMat('#1e40af', 0.25); brim.parent = head;
      const bag = addShadow(BABYLON.MeshBuilder.CreateBox('cbag', { width: 0.36, height: 0.48, depth: 0.42 }, scene));
      bag.position.set(0.32, 1.06, 0.44); bag.material = getMat('#15803d', 0.18); bag.parent = body;
      const leaves = BABYLON.MeshBuilder.CreateSphere('clv', { diameter: 0.4, segments: 8 }, scene);
      leaves.position.set(0.32, 1.36, 0.44); leaves.scaling.set(0.9, 0.7, 0.9); leaves.material = getMat('#22c55e', 0.1); leaves.parent = body;
    } else if (cfg.isBoss) {
      // CABELLO LISO Y UNIFORME DE EVO MORALES AYMA (textura de hebras mate, corte clásico pulcro SIN bolas encima!)
      const evoHairMat = getTexMat('evo_hair_strands', 128, (ctx, sz) => {
        ctx.fillStyle = '#14151a'; ctx.fillRect(0, 0, sz, sz);
        for (let i = 0; i < 64; i++) {
          ctx.strokeStyle = i % 3 === 0 ? '#27272a' : '#09090b';
          ctx.lineWidth = 2;
          ctx.beginPath(); ctx.moveTo(i * 2, 0); ctx.lineTo(i * 2 + (i % 2 ? 3 : -3), sz); ctx.stroke();
        }
      }, 0.04, 2, 2);
      const hairCap = BABYLON.MeshBuilder.CreateSphere('eHC', { diameterX: 0.9, diameterY: 0.88, diameterZ: 0.92, slice: 0.52, segments: 16 }, scene);
      hairCap.position.set(0.03, 0.12, 0); hairCap.rotation.z = -0.14; hairCap.material = evoHairMat; hairCap.parent = head;
      const hairBack = BABYLON.MeshBuilder.CreateSphere('eHB', { diameterX: 0.72, diameterY: 0.74, diameterZ: 0.86, segments: 12 }, scene);
      hairBack.position.set(0.16, 0.02, 0); hairBack.material = evoHairMat; hairBack.parent = head;
      [-0.39, 0.39].forEach((sz) => {
        const sideH = BABYLON.MeshBuilder.CreateSphere('eSL', { diameterX: 0.42, diameterY: 0.48, diameterZ: 0.16, segments: 10 }, scene);
        sideH.position.set(0.04, 0.08, sz); sideH.material = evoHairMat; sideH.parent = head;
      });
      // Nariz 3D sutil y redondeada para darle perfil real
      const eNose = BABYLON.MeshBuilder.CreateSphere('eNs3', { diameterX: 0.16, diameterY: 0.18, diameterZ: 0.16, segments: 8 }, scene);
      eNose.position.set(-0.42, -0.05, 0); eNose.material = getMat('#be8159', 0.06); eNose.parent = head;
      // Medalla presidencial 3D en relieve sutil sobre el pecho + bastón de mando andino
      const medal = BABYLON.MeshBuilder.CreateCylinder('eMed', { diameter: 0.22, height: 0.05, tessellation: 12 }, scene);
      medal.rotation.z = Math.PI / 2; medal.position.set(-0.34, 1.24, 0);
      medal.material = getMat('#fde047', 0.85, '#eab308'); medal.parent = body;
      const staff = BABYLON.MeshBuilder.CreateCylinder('estf', { diameter: 0.08, height: 1.75, tessellation: 8 }, scene);
      staff.position.set(-0.76, -0.05, 0); staff.material = getMat('#5c2810', 0.3); staff.parent = armR;
      const staffTop = BABYLON.MeshBuilder.CreateSphere('estt', { diameter: 0.22, segments: 8 }, scene);
      staffTop.position.set(-0.76, 0.84, 0); staffTop.material = getMat('#facc15', 0.75, '#eab308'); staffTop.parent = armR;
    }

    const cShad = BABYLON.MeshBuilder.CreateDisc('zShd', { radius: cfg.isBoss ? 0.65 : 0.48, tessellation: 10 }, scene);
    cShad.rotation.x = Math.PI / 2; cShad.position.y = 0.03;
    cShad.material = getMat('#090d16', 0, null, 0.32); cShad.isPickable = false; cShad.parent = root;

    const hpBg = BABYLON.MeshBuilder.CreateBox('hpBg', { width: 0.1, height: 0.12, depth: cfg.isBoss ? 1.55 : 0.96 }, scene);
    hpBg.position.set(0, 3.12, 0); hpBg.material = getMat('#111827', 0); hpBg.parent = root;
    const hpBar = BABYLON.MeshBuilder.CreateBox('hpBar', { width: 0.12, height: 0.09, depth: cfg.isBoss ? 1.48 : 0.9 }, scene);
    hpBar.position.set(0, 3.12, 0); hpBar.material = getMat(cfg.isBoss ? '#ef4444' : '#22c55e', 0, cfg.isBoss ? '#dc2626' : '#16a34a'); hpBar.parent = root;

    return { root, body, legL, legR, armL, armR, torso, head, hatMesh, capeMesh, hpBg, hpBar };
  }

  // =======================================================================
  // 8. RETRATOS 2D DE ALTA CALIDAD PARA LOS 6 GUÍAS REALES
  // =======================================================================
  function buildHostPortraitURL(hostKey) {
    const c = document.createElement('canvas');
    c.width = 220; c.height = 240;
    const ctx = c.getContext('2d');
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';

    const drawEye = (ex, ey, col = '#1c1917') => {
      ctx.fillStyle = '#fff'; ctx.strokeStyle = '#3f2a1d'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.ellipse(ex, ey, 9, 5.5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = col; ctx.beginPath(); ctx.arc(ex, ey, 4, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(ex + 1.4, ey - 1.3, 1.3, 0, Math.PI * 2); ctx.fill();
    };
    const drawHead = (s1 = '#fbd6b8', s2 = '#d99e76') => {
      ctx.fillStyle = '#dfa782'; ctx.fillRect(92, 134, 36, 36);
      ctx.fillStyle = '#e7b28e'; ctx.strokeStyle = '#9a6340'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(63, 102, 8.5, 14, -0.08, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(157, 102, 8.5, 14, 0.08, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      const fg = ctx.createRadialGradient(98, 82, 12, 110, 98, 58);
      fg.addColorStop(0, s1); fg.addColorStop(1, s2);
      ctx.fillStyle = fg; ctx.strokeStyle = '#8c5533'; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.moveTo(66, 84); ctx.quadraticCurveTo(66, 44, 110, 44); ctx.quadraticCurveTo(154, 44, 154, 84);
      ctx.quadraticCurveTo(154, 128, 134, 146); ctx.quadraticCurveTo(110, 158, 86, 146); ctx.quadraticCurveTo(66, 128, 66, 84);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = '#a86b46'; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.moveTo(110, 90); ctx.quadraticCurveTo(115, 108, 106, 112); ctx.stroke();
    };

    if (hostKey === 'manfred') {
      ctx.fillStyle = '#5b21b6'; ctx.strokeStyle = '#2e1065'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(22, 240); ctx.quadraticCurveTo(32, 166, 74, 154); ctx.lineTo(146, 154); ctx.quadraticCurveTo(188, 166, 198, 240); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fff'; [196, 216].forEach((y) => { ctx.beginPath(); ctx.arc(110, y, 3.5, 0, Math.PI * 2); ctx.fill(); });
      drawHead();
      ctx.fillStyle = '#111';
      ctx.beginPath(); ctx.moveTo(64, 98); ctx.quadraticCurveTo(60, 50, 74, 34); ctx.quadraticCurveTo(110, 18, 146, 34); ctx.quadraticCurveTo(160, 50, 156, 98);
      ctx.lineTo(150, 98); ctx.quadraticCurveTo(148, 64, 140, 56); ctx.quadraticCurveTo(110, 48, 80, 56); ctx.quadraticCurveTo(72, 64, 70, 98); ctx.closePath(); ctx.fill();
      ctx.fillRect(75, 79, 26, 5.5); ctx.fillRect(119, 79, 26, 5.5);
      drawEye(89, 92); drawEye(131, 92);
      ctx.fillStyle = '#fff'; ctx.strokeStyle = '#8c4433'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(110, 125, 13, 0.2, Math.PI - 0.2); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#111';
      ctx.beginPath(); ctx.moveTo(80, 127); ctx.quadraticCurveTo(95, 114, 110, 117); ctx.quadraticCurveTo(125, 114, 140, 127); ctx.quadraticCurveTo(110, 131, 80, 127); ctx.closePath(); ctx.fill();
    } else if (hostKey === 'presidente') {
      ctx.fillStyle = '#181e2c'; ctx.strokeStyle = '#090d16'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(20, 240); ctx.quadraticCurveTo(30, 166, 72, 154); ctx.lineTo(148, 154); ctx.quadraticCurveTo(190, 166, 200, 240); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(86, 154); ctx.lineTo(110, 208); ctx.lineTo(134, 154); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#172554'; ctx.beginPath(); ctx.moveTo(104, 162); ctx.lineTo(116, 162); ctx.lineTo(118, 228); ctx.lineTo(110, 238); ctx.lineTo(102, 228); ctx.closePath(); ctx.fill();
      ctx.save(); ctx.beginPath(); ctx.moveTo(20, 240); ctx.quadraticCurveTo(30, 166, 72, 154); ctx.lineTo(148, 154); ctx.quadraticCurveTo(190, 166, 200, 240); ctx.closePath(); ctx.clip();
      ctx.translate(110, 214); ctx.rotate(-0.56);
      ctx.fillStyle = '#d52b1e'; ctx.fillRect(-120, -9, 240, 6); ctx.fillStyle = '#f9e300'; ctx.fillRect(-120, -3, 240, 6); ctx.fillStyle = '#007934'; ctx.fillRect(-120, 3, 240, 6); ctx.restore();
      drawHead('#f5cbb0', '#c48d6d');
      ctx.fillStyle = '#18181b';
      ctx.beginPath(); ctx.moveTo(65, 96); ctx.quadraticCurveTo(63, 50, 78, 34); ctx.quadraticCurveTo(110, 20, 142, 34); ctx.quadraticCurveTo(157, 50, 155, 96);
      ctx.lineTo(149, 96); ctx.quadraticCurveTo(146, 66, 136, 56); ctx.quadraticCurveTo(110, 48, 82, 58); ctx.quadraticCurveTo(72, 66, 71, 96); ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(203,213,225,0.45)'; ctx.fillRect(66, 74, 5, 16); ctx.fillRect(149, 74, 5, 16);
      ctx.fillStyle = '#18181b';
      ctx.beginPath(); ctx.moveTo(74, 82); ctx.quadraticCurveTo(88, 72, 104, 80); ctx.lineTo(102, 86); ctx.quadraticCurveTo(88, 79, 75, 87); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(146, 82); ctx.quadraticCurveTo(132, 72, 116, 80); ctx.lineTo(118, 86); ctx.quadraticCurveTo(132, 79, 145, 87); ctx.closePath(); ctx.fill();
      drawEye(90, 92, '#2b1b12'); drawEye(130, 92, '#2b1b12');
      ctx.strokeStyle = '#8c4a38'; ctx.lineWidth = 2.6; ctx.beginPath(); ctx.moveTo(96, 128); ctx.quadraticCurveTo(110, 132, 124, 128); ctx.stroke();
    } else if (hostKey === 'diablo') {
      // Máscara tradicional barroca de Diablada de Oruro (cuernos anillados, corona, filigrana y pechera bordada)
      const capeG = ctx.createLinearGradient(20, 152, 200, 240);
      capeG.addColorStop(0, '#991b1b'); capeG.addColorStop(1, '#450a0a');
      ctx.fillStyle = capeG; ctx.strokeStyle = '#facc15'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(16, 240); ctx.quadraticCurveTo(28, 158, 72, 150);
      ctx.lineTo(148, 150); ctx.quadraticCurveTo(192, 158, 204, 240); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#b91c1c'; ctx.beginPath(); ctx.moveTo(64, 156); ctx.lineTo(156, 156); ctx.lineTo(110, 228); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fde047';
      [[110, 174], [92, 188], [128, 188], [110, 204]].forEach(([gx, gy]) => { ctx.beginPath(); ctx.arc(gx, gy, 5, 0, Math.PI * 2); ctx.fill(); });
      [-1, 1].forEach((side) => {
        ctx.save(); ctx.translate(110, 68); ctx.scale(side, 1);
        const hg = ctx.createLinearGradient(26, 0, 86, -60);
        hg.addColorStop(0, '#b91c1c'); hg.addColorStop(0.5, '#facc15'); hg.addColorStop(1, '#1c1917');
        ctx.fillStyle = hg; ctx.strokeStyle = '#450a0a'; ctx.lineWidth = 2.4;
        ctx.beginPath(); ctx.moveTo(26, -2); ctx.bezierCurveTo(64, -10, 88, -32, 80, -60); ctx.bezierCurveTo(68, -36, 50, -24, 20, -18); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.restore();
      });
      // Corona dorada
      ctx.fillStyle = '#facc15'; ctx.strokeStyle = '#854d0e'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(80, 56); ctx.lineTo(88, 30); ctx.lineTo(100, 46); ctx.lineTo(110, 22);
      ctx.lineTo(120, 46); ctx.lineTo(132, 30); ctx.lineTo(140, 56); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#22c55e'; ctx.beginPath(); ctx.arc(110, 42, 5, 0, Math.PI * 2); ctx.fill();
      // Orejas puntiagudas + rostro esculpido
      ctx.fillStyle = '#dc2626'; ctx.strokeStyle = '#450a0a'; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.moveTo(62, 86); ctx.lineTo(42, 72); ctx.lineTo(58, 108); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(158, 86); ctx.lineTo(178, 72); ctx.lineTo(162, 108); ctx.closePath(); ctx.fill(); ctx.stroke();
      const faceG = ctx.createRadialGradient(110, 90, 12, 110, 102, 60);
      faceG.addColorStop(0, '#ef4444'); faceG.addColorStop(0.65, '#b91c1c'); faceG.addColorStop(1, '#7f1d1d');
      ctx.fillStyle = faceG; ctx.strokeStyle = '#450a0a'; ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.moveTo(60, 82); ctx.quadraticCurveTo(64, 48, 110, 48); ctx.quadraticCurveTo(156, 48, 160, 82);
      ctx.quadraticCurveTo(166, 108, 146, 128); ctx.quadraticCurveTo(132, 152, 110, 156); ctx.quadraticCurveTo(88, 152, 74, 128); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = '#facc15'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(76, 112, 9, 0.2, Math.PI * 1.4); ctx.stroke();
      ctx.beginPath(); ctx.arc(144, 112, 9, -0.4, Math.PI * 0.8); ctx.stroke();
      [86, 134].forEach((ex, i) => {
        ctx.fillStyle = '#fef08a'; ctx.strokeStyle = '#450a0a'; ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.arc(ex, 92, 12, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#dc2626'; ctx.beginPath(); ctx.arc(ex, 92, 6, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#111'; ctx.beginPath(); ctx.arc(ex, 92, 3, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#111'; ctx.strokeStyle = '#facc15'; ctx.lineWidth = 1.5;
        ctx.beginPath();
        if (i === 0) { ctx.moveTo(68, 76); ctx.lineTo(104, 84); ctx.lineTo(100, 90); ctx.lineTo(66, 84); }
        else { ctx.moveTo(152, 76); ctx.lineTo(116, 84); ctx.lineTo(120, 90); ctx.lineTo(154, 84); }
        ctx.closePath(); ctx.fill(); ctx.stroke();
      });
      ctx.fillStyle = '#991b1b'; ctx.strokeStyle = '#facc15'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(110, 90); ctx.lineTo(118, 110); ctx.lineTo(110, 115); ctx.lineTo(102, 110); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#290505'; ctx.strokeStyle = '#facc15'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(110, 134, 24, 11, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fff';
      ctx.beginPath(); ctx.moveTo(90, 128); ctx.lineTo(96, 140); ctx.lineTo(102, 128); ctx.fill();
      ctx.beginPath(); ctx.moveTo(118, 128); ctx.lineTo(124, 140); ctx.lineTo(130, 128); ctx.fill();
    } else if (hostKey === 'mamen') {
      ctx.fillStyle = '#f8fafc'; ctx.strokeStyle = '#15803d'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(22, 240); ctx.quadraticCurveTo(32, 166, 74, 154); ctx.lineTo(146, 154); ctx.quadraticCurveTo(188, 166, 198, 240); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#16a34a'; ctx.fillRect(138, 192, 22, 6); ctx.fillStyle = '#fff'; ctx.fillRect(138, 198, 22, 6); ctx.fillStyle = '#16a34a'; ctx.fillRect(138, 204, 22, 6);
      drawHead('#fce0c6', '#e0a980');
      ctx.fillStyle = '#292524';
      ctx.beginPath(); ctx.moveTo(64, 92); ctx.quadraticCurveTo(60, 44, 110, 32); ctx.quadraticCurveTo(160, 44, 156, 92);
      ctx.lineTo(150, 92); ctx.quadraticCurveTo(144, 58, 110, 54); ctx.quadraticCurveTo(76, 58, 70, 92); ctx.closePath(); ctx.fill();
      ctx.fillRect(76, 80, 24, 4.5); ctx.fillRect(120, 80, 24, 4.5);
      drawEye(89, 92); drawEye(131, 92);
      ctx.fillStyle = '#fff'; ctx.strokeStyle = '#8c4433'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(110, 124, 13, 0.2, Math.PI - 0.2); ctx.closePath(); ctx.fill(); ctx.stroke();
    } else if (hostKey === 'chapaco') {
      ctx.fillStyle = '#fef3c7'; ctx.strokeStyle = '#78350f'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(22, 240); ctx.quadraticCurveTo(32, 166, 74, 154); ctx.lineTo(146, 154); ctx.quadraticCurveTo(188, 166, 198, 240); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.save(); ctx.beginPath(); ctx.moveTo(22, 240); ctx.quadraticCurveTo(32, 166, 74, 154); ctx.lineTo(146, 154); ctx.quadraticCurveTo(188, 166, 198, 240); ctx.closePath(); ctx.clip();
      ctx.fillStyle = '#78350f';
      ctx.beginPath(); ctx.moveTo(46, 154); ctx.lineTo(86, 154); ctx.lineTo(104, 206); ctx.lineTo(104, 242); ctx.lineTo(42, 242); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(174, 154); ctx.lineTo(134, 154); ctx.lineTo(116, 206); ctx.lineTo(116, 242); ctx.lineTo(178, 242); ctx.closePath(); ctx.fill();
      ctx.restore();
      ctx.fillStyle = '#dc2626'; ctx.beginPath(); ctx.moveTo(76, 152); ctx.lineTo(144, 152); ctx.lineTo(110, 198); ctx.closePath(); ctx.fill();
      drawHead('#f7cfa8', '#d6996b');
      ctx.fillStyle = '#1c1917'; ctx.fillRect(76, 80, 24, 4.5); ctx.fillRect(120, 80, 24, 4.5);
      drawEye(89, 92); drawEye(131, 92);
      ctx.fillStyle = '#fff'; ctx.strokeStyle = '#8c4433'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(110, 124, 13, 0.2, Math.PI - 0.2); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#57534e'; ctx.strokeStyle = '#1c1917'; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.ellipse(110, 58, 78, 18, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#44403c'; ctx.beginPath(); ctx.roundRect(68, 20, 84, 38, 16); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#dc2626'; ctx.fillRect(68, 48, 84, 7);
    } else {
      ctx.fillStyle = '#1e3a8a'; ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(20, 240); ctx.quadraticCurveTo(30, 166, 72, 154); ctx.lineTo(148, 154); ctx.quadraticCurveTo(190, 166, 200, 240); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.save(); ctx.beginPath(); ctx.moveTo(20, 240); ctx.quadraticCurveTo(30, 166, 72, 154); ctx.lineTo(148, 154); ctx.quadraticCurveTo(190, 166, 200, 240); ctx.closePath(); ctx.clip();
      [[68, 60], [152, 160]].forEach(([xt, xb]) => {
        ctx.fillStyle = '#f97316'; ctx.beginPath(); ctx.moveTo(xt - 10, 152); ctx.lineTo(xt + 10, 152); ctx.lineTo(xb + 10, 242); ctx.lineTo(xb - 10, 242); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#fde047'; ctx.beginPath(); ctx.moveTo(xt - 4, 152); ctx.lineTo(xt + 4, 152); ctx.lineTo(xb + 4, 242); ctx.lineTo(xb - 4, 242); ctx.closePath(); ctx.fill();
      });
      ctx.fillStyle = '#f97316'; ctx.fillRect(20, 214, 180, 12); ctx.fillStyle = '#fde047'; ctx.fillRect(20, 217, 180, 6);
      ctx.restore();
      ctx.fillStyle = '#b91c1c'; ctx.beginPath(); ctx.moveTo(74, 152); ctx.lineTo(146, 152); ctx.lineTo(110, 192); ctx.closePath(); ctx.fill();
      drawHead('#eab990', '#c4865a');
      ctx.fillStyle = '#1c1917'; ctx.fillRect(63, 70, 8, 22); ctx.fillRect(149, 70, 8, 22);
      ctx.fillRect(76, 80, 24, 4.5); ctx.fillRect(120, 80, 24, 4.5);
      drawEye(89, 92); drawEye(131, 92);
      ctx.fillStyle = '#fff'; ctx.strokeStyle = '#8c4433'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(110, 124, 13, 0.2, Math.PI - 0.2); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#facc15'; ctx.strokeStyle = '#854d0e'; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.arc(110, 66, 50, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ca8a04'; ctx.beginPath(); ctx.ellipse(110, 66, 56, 8, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#334155'; ctx.fillRect(96, 32, 28, 22);
      ctx.fillStyle = '#fef9c3'; ctx.beginPath(); ctx.arc(110, 43, 8, 0, Math.PI * 2); ctx.fill();
    }
    if (hostKey === 'evo') {
      // Retrato 2D limpio y uniforme de Evo Morales Ayma (mismo tono de piel en cara, cuello y orejas!)
      ctx.clearRect(0, 0, 220, 240);
      const skinBase = '#d69c74', skinShade = '#b5774f', skinLine = '#7c4829';

      // 1. Hombros y saco oscuro cuello Mao + banda tricolor + medalla (bien ordenados en capas)
      ctx.fillStyle = '#151a24'; ctx.strokeStyle = '#09090b'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(14, 240); ctx.quadraticCurveTo(26, 166, 76, 156); ctx.lineTo(144, 156); ctx.quadraticCurveTo(194, 166, 206, 240); ctx.closePath(); ctx.fill(); ctx.stroke();

      // Banda Presidencial Tricolor recortada limpiamente al saco
      ctx.save();
      ctx.beginPath(); ctx.moveTo(14, 240); ctx.quadraticCurveTo(26, 166, 76, 156); ctx.lineTo(144, 156); ctx.quadraticCurveTo(194, 166, 206, 240); ctx.closePath(); ctx.clip();
      ctx.translate(106, 198); ctx.rotate(0.64);
      ctx.fillStyle = '#dc2626'; ctx.fillRect(-130, -24, 260, 16);
      ctx.fillStyle = '#facc15'; ctx.fillRect(-130, -8, 260, 16);
      ctx.fillStyle = '#16a34a'; ctx.fillRect(-130, 8, 260, 16);
      ctx.restore();

      // Cuello Mao blanco interior + solapas bordadas en dorado
      ctx.fillStyle = '#f8fafc'; ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(84, 152); ctx.lineTo(136, 152); ctx.lineTo(110, 196); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = '#ca8a04'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(81, 154); ctx.lineTo(110, 200); ctx.lineTo(139, 154); ctx.stroke();

      // Cadena dorada y Medalla Presidencial al centro
      ctx.strokeStyle = '#facc15'; ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.moveTo(84, 156); ctx.lineTo(110, 212); ctx.lineTo(136, 156); ctx.stroke();
      ctx.fillStyle = '#fde047'; ctx.strokeStyle = '#a16207'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.arc(110, 222, 13, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

      // 2. Cuello y Orejas con EL MISMO TONO DE PIEL exacto que la cara
      ctx.fillStyle = skinShade; ctx.strokeStyle = skinLine; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.roundRect(92, 132, 36, 32, 8); ctx.fill(); ctx.stroke();
      [[60, 100], [160, 100]].forEach(([ex, ey]) => {
        ctx.fillStyle = skinBase; ctx.strokeStyle = skinLine; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.ellipse(ex, ey, 9, 14, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      });

      // 3. Rostro uniforme con mandíbula andina firme
      const hg = ctx.createRadialGradient(104, 86, 10, 110, 100, 62);
      hg.addColorStop(0, '#e3ae88'); hg.addColorStop(0.75, skinBase); hg.addColorStop(1, skinShade);
      ctx.fillStyle = hg; ctx.strokeStyle = skinLine; ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(64, 82);
      ctx.quadraticCurveTo(62, 132, 84, 145);
      ctx.quadraticCurveTo(110, 154, 136, 145);
      ctx.quadraticCurveTo(158, 132, 156, 82);
      ctx.quadraticCurveTo(154, 42, 110, 42);
      ctx.quadraticCurveTo(66, 42, 64, 82);
      ctx.closePath(); ctx.fill(); ctx.stroke();

      // 4. Cabello negro clásico con volumen natural y flequillo ligero sobre la frente
      ctx.fillStyle = '#14151a'; ctx.strokeStyle = '#09090b'; ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(59, 98);
      ctx.quadraticCurveTo(54, 52, 78, 34);
      ctx.quadraticCurveTo(110, 22, 142, 34);
      ctx.quadraticCurveTo(166, 52, 161, 98);
      ctx.quadraticCurveTo(154, 72, 142, 64);
      ctx.quadraticCurveTo(122, 56, 110, 62);
      ctx.quadraticCurveTo(96, 56, 78, 64);
      ctx.quadraticCurveTo(66, 72, 59, 98);
      ctx.closePath(); ctx.fill(); ctx.stroke();

      // 5. Cejas, ojos cálidos, nariz sutil y sonrisa natural
      ctx.strokeStyle = '#18181b'; ctx.lineWidth = 3.6; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(77, 83); ctx.quadraticCurveTo(89, 78, 101, 83); ctx.moveTo(119, 83); ctx.quadraticCurveTo(131, 78, 143, 83); ctx.stroke();
      [89, 131].forEach((ex) => {
        ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#4a2511'; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.ellipse(ex, 93, 10, 5.5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#1c1917'; ctx.beginPath(); ctx.arc(ex, 93, 4, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(ex - 1.5, 91.5, 1.4, 0, Math.PI * 2); ctx.fill();
      });
      // Nariz suavemente delineada (no una mancha café)
      ctx.strokeStyle = '#925835'; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.moveTo(110, 92); ctx.lineTo(110, 109); ctx.quadraticCurveTo(110, 114, 103, 113); ctx.moveTo(110, 113); ctx.quadraticCurveTo(115, 114, 117, 112); ctx.stroke();
      // Surcos suaves + sonrisa limpia
      ctx.strokeStyle = 'rgba(124,72,41,0.4)'; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.moveTo(96, 114); ctx.quadraticCurveTo(90, 122, 91, 130); ctx.moveTo(124, 114); ctx.quadraticCurveTo(130, 122, 129, 130); ctx.stroke();
      ctx.fillStyle = '#fefce8'; ctx.strokeStyle = '#7c3a25'; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.roundRect(97, 124, 26, 6.5, 3); ctx.fill(); ctx.stroke();
    }
    return c.toDataURL();
  }

  // =======================================================================
  // 9. INTERFAZ HUD / MENÚ / INTRO / CRÉDITOS (DOM LIMPIO SOBRE BABYLON)
  // =======================================================================
  const hostParent = canvas.parentElement || document.body;
  const oldUI = document.getElementById('pvz3d-ui');
  if (oldUI) oldUI.remove();
  if (getComputedStyle(hostParent).position === 'static') hostParent.style.position = 'relative';

  const ui = document.createElement('div');
  ui.id = 'pvz3d-ui';
  ui.style.cssText = 'position:absolute;inset:0;pointer-events:none;font-family:Segoe UI,Arial,sans-serif;color:#f8fafc;overflow:hidden;z-index:20;';
  hostParent.appendChild(ui);

  scene.onDisposeObservable.add(() => { SoundFX.stopMenuTheme(); SoundFX.stopLevelBGM(); SoundFX.stopAnthem(); if (ui && ui.parentElement) ui.remove(); });

  const hud = document.createElement('div');
  hud.style.cssText = 'display:none;position:absolute;top:5px;left:50%;transform:translateX(-50%);max-width:calc(100% - 12px);background:rgba(15,23,42,0.82);border:1.5px solid rgba(250,204,21,0.75);border-radius:10px;padding:3px 6px;align-items:center;gap:5px;flex-wrap:nowrap;overflow-x:auto;pointer-events:auto;backdrop-filter:blur(6px);';
  ui.appendChild(hud);

  const sunBadge = document.createElement('div');
  sunBadge.style.cssText = 'background:#451a03;border:1.5px solid #facc15;border-radius:8px;padding:3px 7px;text-align:center;flex-shrink:0;font-weight:800;color:#fef08a;font-size:13px;white-space:nowrap;';
  hud.appendChild(sunBadge);

  const cardsWrap = document.createElement('div');
  cardsWrap.style.cssText = 'display:flex;gap:4px;flex-wrap:nowrap;flex-shrink:0;';
  hud.appendChild(cardsWrap);

  const shovelBtn = document.createElement('button');
  shovelBtn.textContent = '⛏️';
  shovelBtn.title = 'Pala (X)';
  shovelBtn.style.cssText = 'background:#475569;color:#fff;border:1.5px solid #94a3b8;border-radius:7px;padding:4px 7px;font-weight:700;cursor:pointer;font-size:13px;flex-shrink:0;';
  shovelBtn.addEventListener('click', () => {
    if (state.mode !== 'playing') return;
    state.selectedPlant = null; state.shovelMode = !state.shovelMode; refreshHUD();
  });
  hud.appendChild(shovelBtn);

  const rightWrap = document.createElement('div');
  rightWrap.style.cssText = 'display:flex;align-items:center;gap:4px;flex-shrink:0;';
  hud.appendChild(rightWrap);

  const waveBadge = document.createElement('span');
  waveBadge.style.cssText = 'font-size:11px;font-weight:700;color:#fde047;white-space:nowrap;padding:0 3px;';
  rightWrap.appendChild(waveBadge);

  const makeToolBtn = (txt, fn) => {
    const b = document.createElement('button');
    b.textContent = txt;
    b.style.cssText = 'background:#334155;color:#fff;border:1px solid #64748b;border-radius:6px;padding:4px 6px;font-weight:700;cursor:pointer;font-size:11px;flex-shrink:0;white-space:nowrap;';
    b.addEventListener('click', fn);
    rightWrap.appendChild(b);
    return b;
  };
  const speedBtn = makeToolBtn('1x', () => {
    state.gameSpeed = state.gameSpeed === 1 ? 2 : 1;
    speedBtn.textContent = state.gameSpeed + 'x';
    speedBtn.style.background = state.gameSpeed === 2 ? '#d97706' : '#334155';
  });
  const muteBtn = makeToolBtn('🔊', () => { SoundFX.muted = !SoundFX.muted; muteBtn.textContent = SoundFX.muted ? '🔇' : '🔊'; });
  makeToolBtn('🎥', () => { camera.alpha = -Math.PI / 2; camera.beta = 0.98; camera.radius = 26.5; });
  makeToolBtn('📖', () => { if (state.mode === 'playing') showAlmanac('playing'); });
  makeToolBtn('Menú', () => showMenu());

  const bossBarWrap = document.createElement('div');
  bossBarWrap.style.cssText = 'display:none;position:absolute;top:54px;left:50%;transform:translateX(-50%);background:rgba(15,23,42,0.9);border:2px solid #ef4444;border-radius:10px;padding:5px 14px;width:360px;max-width:90%;text-align:center;';
  bossBarWrap.innerHTML = '<div style="font-size:12px;font-weight:800;color:#fef08a;margin-bottom:4px;">JEFE FINAL: EVO MORALES AYMA</div><div style="background:#1f2937;height:10px;border-radius:5px;overflow:hidden;"><div id="pvz3d-boss-fill" style="background:#ef4444;height:100%;width:100%;transition:width 0.12s;"></div></div>';
  ui.appendChild(bossBarWrap);

  const bottomBar = document.createElement('div');
  bottomBar.style.cssText = 'display:none;position:absolute;bottom:6px;left:50%;transform:translateX(-50%);background:rgba(15,23,42,0.84);border:1.5px solid #64748b;border-radius:999px;padding:4px 14px;pointer-events:auto;cursor:pointer;font-weight:800;font-size:11.5px;color:#fef08a;min-width:220px;text-align:center;';
  bottomBar.addEventListener('click', () => triggerIntiPower());
  ui.appendChild(bottomBar);

  const banner = document.createElement('div');
  banner.style.cssText = 'display:none;position:absolute;top:56px;left:50%;transform:translateX(-50%);background:rgba(15,23,42,0.92);border:2px solid #facc15;border-radius:10px;padding:8px 20px;font-weight:800;font-size:15px;color:#fff;text-align:center;box-shadow:0 8px 24px rgba(0,0,0,0.45);';
  ui.appendChild(banner);
  let bannerTimer = null;
  function showBanner(text, color = '#facc15') {
    banner.textContent = text; banner.style.borderColor = color; banner.style.display = 'block';
    if (bannerTimer) clearTimeout(bannerTimer);
    bannerTimer = setTimeout(() => { banner.style.display = 'none'; }, 2600);
  }

  const modal = document.createElement('div');
  modal.style.cssText = 'position:absolute;inset:0;display:flex;align-items:center;justify-content:center;background:rgba(2,6,23,0.68);pointer-events:auto;padding:14px;';
  ui.appendChild(modal);

  // Iconos 2D fieles a las plantas 3D que se colocan en el jardín
  const plantIconCache = {};
  function buildPlantIconURL(key) {
    if (plantIconCache[key]) return plantIconCache[key];
    const cv = document.createElement('canvas');
    cv.width = 72; cv.height = 72;
    const ctx = cv.getContext('2d');
    ctx.clearRect(0, 0, 72, 72);

    if (key === 'kantuta') {
      // Halo solar + hojas verdes + 3 campanas tricolor de Kantuta con carita alegre
      const g = ctx.createRadialGradient(36, 30, 4, 36, 30, 30);
      g.addColorStop(0, 'rgba(254,240,138,0.85)'); g.addColorStop(1, 'rgba(250,204,21,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(36, 30, 30, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#16a34a';
      ctx.beginPath(); ctx.ellipse(22, 58, 13, 6, -0.3, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(50, 58, 13, 6, 0.3, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#15803d'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(36, 62); ctx.lineTo(36, 30); ctx.stroke();
      // Campanas tricolor
      [[-12, -0.35], [0, 0], [12, 0.35]].forEach(([ox, rot]) => {
        ctx.save(); ctx.translate(36 + ox, 30); ctx.rotate(rot);
        ctx.fillStyle = '#dc2626'; ctx.beginPath(); ctx.ellipse(0, -8, 8, 10, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#facc15'; ctx.fillRect(-7, -2, 14, 7);
        ctx.fillStyle = '#16a34a'; ctx.beginPath(); ctx.ellipse(0, 6, 7, 5, 0, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      });
      ctx.fillStyle = '#fef08a'; ctx.beginPath(); ctx.arc(36, 26, 9, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#111827'; ctx.beginPath(); ctx.arc(33, 25, 1.8, 0, Math.PI * 2); ctx.arc(39, 25, 1.8, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#111827'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(36, 27, 3.2, 0.1, Math.PI - 0.1); ctx.stroke();
    } else if (key === 'locoto') {
      // Locoto rojo brillante con tallo verde y ojos decididos + boca cañón
      ctx.fillStyle = '#15803d';
      ctx.beginPath(); ctx.ellipse(24, 58, 12, 5, -0.2, 0, Math.PI * 2); ctx.ellipse(48, 58, 12, 5, 0.2, 0, Math.PI * 2); ctx.fill();
      const rg = ctx.createRadialGradient(28, 30, 4, 36, 38, 24);
      rg.addColorStop(0, '#f87171'); rg.addColorStop(0.55, '#dc2626'); rg.addColorStop(1, '#7f1d1d');
      ctx.fillStyle = rg; ctx.beginPath(); ctx.ellipse(35, 39, 21, 19, 0, 0, Math.PI * 2); ctx.fill();
      // Cáliz y tallo verde
      ctx.fillStyle = '#16a34a'; ctx.beginPath(); ctx.ellipse(35, 20, 12, 5, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#15803d'; ctx.lineWidth = 4.5; ctx.beginPath(); ctx.moveTo(35, 19); ctx.quadraticCurveTo(33, 9, 41, 8); ctx.stroke();
      // Boca cañón lateral derecha
      ctx.fillStyle = '#991b1b'; ctx.beginPath(); ctx.ellipse(54, 41, 7, 8, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#450a0a'; ctx.beginPath(); ctx.ellipse(56, 41, 4, 5, 0, 0, Math.PI * 2); ctx.fill();
      // Ojos bravos
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(32, 35, 4.5, 0, Math.PI * 2); ctx.arc(43, 35, 4.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#111'; ctx.beginPath(); ctx.arc(33.5, 35, 2.3, 0, Math.PI * 2); ctx.arc(44.5, 35, 2.3, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#450a0a'; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(27, 29); ctx.lineTo(36, 32); ctx.moveTo(48, 29); ctx.lineTo(39, 32); ctx.stroke();
    } else if (key === 'saltena') {
      // Salteña dorada horneada con repulgue trenzado arriba y carita resistente
      const sg = ctx.createLinearGradient(12, 20, 60, 62);
      sg.addColorStop(0, '#fde68a'); sg.addColorStop(0.5, '#d97706'); sg.addColorStop(1, '#92400e');
      ctx.fillStyle = sg;
      ctx.beginPath(); ctx.ellipse(36, 44, 26, 18, 0, 0, Math.PI * 2); ctx.fill();
      // Repulgue trenzado superior
      ctx.fillStyle = '#b45309';
      for (let i = 0; i < 7; i++) {
        ctx.beginPath(); ctx.arc(16 + i * 6.6, 28 + Math.abs(i - 3) * 2.2, 5.2, 0, Math.PI * 2); ctx.fill();
      }
      // Ojos valientes
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(28, 43, 4.5, 0, Math.PI * 2); ctx.arc(44, 43, 4.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#111'; ctx.beginPath(); ctx.arc(29, 43, 2.2, 0, Math.PI * 2); ctx.arc(45, 43, 2.2, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#451a03'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(31, 52); ctx.lineTo(41, 52); ctx.stroke();
    } else if (key === 'illimani') {
      // Nevado Illimani 3D azul glaciar con triple cumbre nevada y aura helada
      const ig = ctx.createRadialGradient(36, 36, 6, 36, 36, 32);
      ig.addColorStop(0, 'rgba(56,189,248,0.65)'); ig.addColorStop(1, 'rgba(56,189,248,0)');
      ctx.fillStyle = ig; ctx.beginPath(); ctx.arc(36, 36, 32, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#0284c7';
      ctx.beginPath(); ctx.moveTo(8, 60); ctx.lineTo(24, 24); ctx.lineTo(36, 12); ctx.lineTo(50, 26); ctx.lineTo(64, 60); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath(); ctx.moveTo(26, 30); ctx.lineTo(36, 12); ctx.lineTo(46, 30); ctx.lineTo(40, 26); ctx.lineTo(36, 32); ctx.lineTo(31, 26); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#bae6fd';
      ctx.beginPath(); ctx.arc(29, 44, 4, 0, Math.PI * 2); ctx.arc(43, 44, 4, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#0c4a6e'; ctx.beginPath(); ctx.arc(30, 44, 2, 0, Math.PI * 2); ctx.arc(44, 44, 2, 0, Math.PI * 2); ctx.fill();
    } else if (key === 'choclo') {
      // Choclo Doble: dos mazorcas doradas con granos en chala verde
      ctx.fillStyle = '#15803d';
      ctx.beginPath(); ctx.ellipse(22, 52, 14, 10, -0.5, 0, Math.PI * 2); ctx.ellipse(50, 52, 14, 10, 0.5, 0, Math.PI * 2); ctx.fill();
      [[26, 34, -0.22], [46, 34, 0.22]].forEach(([cx, cy, rot]) => {
        ctx.save(); ctx.translate(cx, cy); ctx.rotate(rot);
        ctx.fillStyle = '#facc15'; ctx.beginPath(); ctx.ellipse(0, 0, 11, 20, 0, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#ca8a04'; ctx.lineWidth = 1.4;
        for (let y = -12; y <= 12; y += 6) { ctx.beginPath(); ctx.moveTo(-9, y); ctx.lineTo(9, y); ctx.stroke(); }
        ctx.fillStyle = '#111'; ctx.beginPath(); ctx.arc(-3, -4, 2, 0, Math.PI * 2); ctx.arc(3, -4, 2, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      });
    } else {
      // Ají Bomba explosivo: cuerpo oscuro volcánico + grietas naranjas + mecha encendida
      ctx.fillStyle = '#1c1917'; ctx.beginPath(); ctx.arc(36, 42, 21, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#f97316'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(22, 36); ctx.lineTo(30, 44); ctx.lineTo(25, 54); ctx.moveTo(50, 38); ctx.lineTo(42, 46); ctx.stroke();
      ctx.strokeStyle = '#a8a29e'; ctx.lineWidth = 3.5; ctx.beginPath(); ctx.moveTo(36, 21); ctx.quadraticCurveTo(40, 12, 49, 12); ctx.stroke();
      ctx.fillStyle = '#facc15'; ctx.beginPath(); ctx.arc(51, 12, 7, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ef4444'; ctx.beginPath(); ctx.arc(51, 12, 3.8, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ef4444'; ctx.beginPath(); ctx.arc(29, 41, 3.5, 0, Math.PI * 2); ctx.arc(43, 41, 3.5, 0, Math.PI * 2); ctx.fill();
    }
    plantIconCache[key] = cv.toDataURL('image/png');
    return plantIconCache[key];
  }

  let cardBtns = {};
  function buildPlantCards() {
    cardsWrap.innerHTML = ''; cardBtns = {};
    state.levelCfg.unlocked.forEach((key) => {
      const p = PLANTS[key];
      const b = document.createElement('button');
      b.style.cssText = 'position:relative;overflow:hidden;background:#1e293b;color:#fff;border:1.5px solid #64748b;border-radius:8px;padding:2px 5px;cursor:pointer;text-align:center;min-width:56px;font-size:9.5px;line-height:1.1;font-weight:700;flex-shrink:0;';
      b.innerHTML = `<img src="${buildPlantIconURL(key)}" style="width:28px;height:28px;display:block;margin:0 auto 1px;object-fit:contain;pointer-events:none;" />
        <div style="white-space:nowrap;">${p.name}</div>
        <div style="color:#fde047;font-size:10px;">${p.cost}</div>
        <div class="pvz-cd-bar" style="position:absolute;top:0;left:0;right:0;height:0%;background:rgba(2,6,23,0.74);pointer-events:none;"></div>
        <div class="pvz-cd-txt" style="position:absolute;inset:0;display:none;align-items:center;justify-content:center;font-size:12px;font-weight:900;color:#fef08a;text-shadow:0 1px 4px #000;pointer-events:none;"></div>`;
      b.addEventListener('click', () => selectPlant(key));
      cardsWrap.appendChild(b);
      cardBtns[key] = {
        btn: b,
        cdBar: b.querySelector('.pvz-cd-bar'),
        cdTxt: b.querySelector('.pvz-cd-txt')
      };
    });
  }

  function updatePlantCooldownUI() {
    Object.keys(cardBtns).forEach((k) => {
      const item = cardBtns[k], p = PLANTS[k];
      const cd = state.cooldowns[k] || 0;
      if (cd > 0) {
        const pct = Math.min(100, (cd / p.cd) * 100);
        item.cdBar.style.height = pct.toFixed(1) + '%';
        item.cdTxt.style.display = 'flex';
        item.cdTxt.textContent = cd.toFixed(1) + 's';
        item.btn.style.opacity = '0.88';
      } else {
        item.cdBar.style.height = '0%';
        item.cdTxt.style.display = 'none';
        item.btn.style.opacity = state.sun >= p.cost ? '1' : '0.48';
      }
      item.btn.style.background = state.selectedPlant === k ? '#166534' : '#1e293b';
      item.btn.style.borderColor = state.selectedPlant === k ? '#fde047' : (cd <= 0 && state.sun >= p.cost ? '#94a3b8' : '#475569');
    });
  }

  function refreshHUD() {
    sunBadge.innerHTML = `☀️ ${state.sun}`;
    waveBadge.textContent = `Zombis: ${Math.min(state.zombiesKilled, state.levelCfg.totalZombies)} / ${state.levelCfg.totalZombies}`;
    shovelBtn.style.background = state.shovelMode ? '#b91c1c' : '#475569';
    shovelBtn.style.borderColor = state.shovelMode ? '#fde047' : '#94a3b8';
    updatePlantCooldownUI();
    if (state.intiPower >= 100) {
      bottomBar.textContent = '⚡ ¡PODER TRICOLOR LISTO! CLIC O ESPACIO ⚡';
      bottomBar.style.background = 'linear-gradient(90deg,#d52b1e,#eab308,#007934)';
      bottomBar.style.borderColor = '#fef08a';
    } else {
      bottomBar.textContent = `⚡ Poder Tricolor del Inti: ${Math.floor(state.intiPower)}% (ESPACIO)`;
      bottomBar.style.background = 'rgba(15,23,42,0.88)';
      bottomBar.style.borderColor = '#64748b';
    }
  }

  function selectPlant(key) {
    if (state.mode !== 'playing' || !cardBtns[key]) return;
    SoundFX.init();
    const p = PLANTS[key];
    if (state.cooldowns[key] > 0 || state.sun < p.cost) { SoundFX.error(); return; }
    state.shovelMode = false;
    state.selectedPlant = state.selectedPlant === key ? null : key;
    refreshHUD();
  }

  // =========================================================================
  // ALMANAQUE BOLIVIANO DE PLANTAS Y ZOMBIS (ACCESIBLE DESDE MENÚ Y HUD!)
  // =========================================================================
  const zombieIconCache = {};
  function buildZombieAlmanacIconURL(key) {
    if (key === 'boss_evo') return buildHostPortraitURL('evo');
    if (zombieIconCache[key]) return zombieIconCache[key];
    const cv = document.createElement('canvas');
    cv.width = 96; cv.height = 96;
    const ctx = cv.getContext('2d');
    ctx.clearRect(0, 0, 96, 96);
    const isDiab = key === 'diablada';
    // Fondo circular sutil
    ctx.fillStyle = isDiab ? 'rgba(153,27,27,0.35)' : 'rgba(30,41,59,0.55)';
    ctx.beginPath(); ctx.arc(48, 48, 44, 0, Math.PI * 2); ctx.fill();
    // Cabeza
    ctx.fillStyle = isDiab ? '#dc2626' : '#85ab7e';
    ctx.strokeStyle = '#1f2937'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.arc(48, 54, 24, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    if (isDiab) {
      // Cuernos dorados + ojos saltones + colmillos
      ctx.fillStyle = '#facc15';
      ctx.beginPath(); ctx.moveTo(28, 38); ctx.quadraticCurveTo(14, 18, 28, 12); ctx.lineTo(38, 32); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(68, 38); ctx.quadraticCurveTo(82, 18, 68, 12); ctx.lineTo(58, 32); ctx.closePath(); ctx.fill();
      [38, 58].forEach((ex) => {
        ctx.fillStyle = '#fef08a'; ctx.beginPath(); ctx.arc(ex, 50, 7.5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#dc2626'; ctx.beginPath(); ctx.arc(ex, 50, 3.8, 0, Math.PI * 2); ctx.fill();
      });
      ctx.fillStyle = '#1f0404'; ctx.beginPath(); ctx.ellipse(48, 66, 12, 6, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.fillRect(40, 62, 4, 6); ctx.fillRect(52, 62, 4, 6);
    } else {
      // Ojos asimétricos PvZ + boca
      ctx.fillStyle = '#fefce8'; ctx.strokeStyle = '#111'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(39, 52, 6.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(57, 52, 5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#111'; ctx.beginPath(); ctx.arc(39, 52, 2.5, 0, Math.PI * 2); ctx.arc(57, 52, 2, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#4c0519'; ctx.beginPath(); ctx.ellipse(48, 66, 10, 5, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fef08a'; ctx.fillRect(42, 62, 4, 4); ctx.fillRect(50, 62, 4, 4);
      // Sombrero / accesorio característico
      if (key === 'chullo') {
        ctx.fillStyle = '#b91c1c'; ctx.beginPath(); ctx.arc(48, 42, 25, Math.PI, 0); ctx.fill();
        ctx.fillStyle = '#facc15'; ctx.fillRect(24, 37, 48, 5);
        ctx.beginPath(); ctx.arc(48, 16, 6, 0, Math.PI * 2); ctx.fill();
      } else if (key === 'sao') {
        ctx.fillStyle = '#eab308'; ctx.beginPath(); ctx.ellipse(48, 36, 36, 8, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#facc15'; ctx.beginPath(); ctx.roundRect(30, 18, 36, 18, 6); ctx.fill();
        ctx.fillStyle = '#16a34a'; ctx.fillRect(30, 31, 36, 5);
      } else if (key === 'ekeko') {
        ctx.fillStyle = '#b91c1c'; ctx.beginPath(); ctx.arc(48, 41, 24, Math.PI, 0); ctx.fill();
        ctx.fillStyle = '#18181b'; ctx.beginPath(); ctx.ellipse(43, 60, 6, 2.5, -0.1, 0, Math.PI * 2); ctx.ellipse(53, 60, 6, 2.5, 0.1, 0, Math.PI * 2); ctx.fill();
      } else if (key === 'minero') {
        ctx.fillStyle = '#facc15'; ctx.beginPath(); ctx.arc(48, 40, 25, Math.PI, 0); ctx.fill();
        ctx.fillStyle = '#ca8a04'; ctx.fillRect(21, 38, 54, 5);
        ctx.fillStyle = '#fef9c3'; ctx.beginPath(); ctx.arc(48, 28, 6.5, 0, Math.PI * 2); ctx.fill();
      } else if (key === 'cocalero') {
        ctx.fillStyle = '#1d4ed8'; ctx.beginPath(); ctx.arc(48, 40, 24, Math.PI, 0); ctx.fill();
        ctx.fillStyle = '#1e40af'; ctx.fillRect(24, 37, 56, 6);
      }
    }
    zombieIconCache[key] = cv.toDataURL('image/png');
    return zombieIconCache[key];
  }

  const ALMANAC_PLANTS = [
    { key: 'kantuta', title: 'Flor de Kantuta', role: 'Productora de Soles Inti', stat: 'Costo: 50 • Vida: 100 • Recarga: 3.8s', desc: 'La flor nacional tricolor de los Andes bolivianos. Genera +25 soles Inti periódicamente para financiar tu defensa.' },
    { key: 'locoto', title: 'Locoto Picante', role: 'Atacante Principal', stat: 'Costo: 100 • Daño: 26 • Recarga: 4.2s', desc: 'Dispara ráfagas ardientes de llajwa pura que hacen retroceder a cualquier invasor. ¡Si no pica, no sirve!' },
    { key: 'saltena', title: 'Salteña Caliente', role: 'Escudo Tanque', stat: 'Costo: 50 • Vida: 430 • Recarga: 7.5s', desc: 'Horneada a la perfección con repulgue reforzado y jugo hirviendo. Bloquea oleadas enteras mientras tus atacantes disparan.' },
    { key: 'illimani', title: 'Nevado Illimani', role: 'Atacante Congelador', stat: 'Costo: 150 • Daño: 23 • Ralentiza 52%', desc: 'Lanza cristales de hielo glaciar desde las cumbres paceñas, reduciendo la velocidad de los zombis casi a la mitad.' },
    { key: 'choclo', title: 'Choclo Doble', role: 'Doble Ráfaga Rápida', stat: 'Costo: 200 • Daño: 26 × 2 • Recarga: 6.5s', desc: 'Dos mazorcas doradas gemelas que disparan granos en ráfaga doble. Ideal para derribar Mineros, Diabladas y al Jefe Final.' },
    { key: 'aji', title: 'Ají Bomba', role: 'Explosivo 3×3', stat: 'Costo: 150 • Daño: 600 • Recarga: 12.0s', desc: 'Detona en una explosión de fuego 3×3 que arrasa con todos los zombis cercanos y deja un cráter quemado que se regenera solo.' }
  ];

  const ALMANAC_ZOMBIES = [
    { key: 'chullo', title: 'Zombi Chullo', role: 'Invasor Básico', stat: 'Vida: 110 • Velocidad: Media • Daño: 22', desc: 'Abriga sus orejas con un chullo tejido de aguayo. Camina cojeando sin descanso hacia tus monumentos.' },
    { key: 'sao', title: 'Zombi Sombrero Saó', role: 'Blindaje Ligero', stat: 'Vida: 225 • Armadura: Sombrero • Daño: 25', desc: 'Llega desde el oriente con camisa camba y sombrero de saó que absorbe los primeros disparos antes de salir volando.' },
    { key: 'ekeko', title: 'Zombi Ekeko', role: 'Velocista', stat: 'Vida: 105 • Velocidad: Muy Alta • Daño: 22', desc: 'Corre a trote saltarín cargado con su bulto de la abundancia (casita y regalitos). ¡Frenalo con Illimani o Salteñas!' },
    { key: 'minero', title: 'Zombi Minero', role: 'Tanque Blindado', stat: 'Vida: 380 • Armadura: Casco • Daño: 30', desc: 'Sale del Cerro Rico con pico en mano, tirantes reflectivos y casco amarillo resistente que lo protege del fuego pesado.' },
    { key: 'diablada', title: 'Zombi Diablada', role: 'Élite del Carnaval', stat: 'Vida: 520 • Velocidad: Media-Alta • Daño: 38', desc: 'Avanza dando saltos rítmicos de Diablada orureña con cuernos dorados y capa. Requiere Choclo Doble o Ají Bomba.' },
    { key: 'cocalero', title: 'Cocalero', role: 'Escuadra de Refuerzo', stat: 'Vida: 105 • Velocidad: Rápida • Daño: 22', desc: 'Marcha en grupo con gorra azul y ch\'uspa llena de hojas de coca. Invocado de a 3 por el Jefe Final en Potosí.' },
    { key: 'boss_evo', title: 'JEFE FINAL: Evo Morales Ayma', role: 'Jefe de Nivel 6 (Potosí)', stat: 'Vida: 1150 • Poder: Invoca 3 Cocaleros', desc: 'Llega en la oleada final frente a la Casa de la Moneda con banda presidencial y bastón de mando. Cada 13.5 s invoca 3 Cocaleros y al caer grita su frase inmortal.' }
  ];

  function showAlmanac(fromMode = 'menu') {
    const prevMode = fromMode;
    if (prevMode === 'playing') state.mode = 'paused';
    else stopMenuFx();

    let tab = 'plants';
    let selKey = 'kantuta';

    modal.style.display = 'flex';
    modal.style.padding = '14px';
    modal.style.pointerEvents = 'auto';
    modal.style.background = 'rgba(2,6,23,0.78)';

    const renderAlmanac = () => {
      const list = tab === 'plants' ? ALMANAC_PLANTS : ALMANAC_ZOMBIES;
      const cur = list.find((it) => it.key === selKey) || list[0];
      selKey = cur.key;
      const curImg = tab === 'plants' ? buildPlantIconURL(cur.key) : buildZombieAlmanacIconURL(cur.key);

      const cardsHtml = list.map((it) => {
        const icon = tab === 'plants' ? buildPlantIconURL(it.key) : buildZombieAlmanacIconURL(it.key);
        const active = it.key === selKey;
        return `<button data-ak="${it.key}" style="background:${active ? '#166534' : '#1e293b'};border:2px solid ${active ? '#fde047' : '#475569'};border-radius:10px;padding:6px;text-align:center;color:#fff;cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:3px;">
          <img src="${icon}" style="width:44px;height:44px;object-fit:contain;border-radius:8px;" />
          <div style="font-size:10.5px;font-weight:800;line-height:1.15;color:${active ? '#fef08a' : '#e2e8f0'};">${it.title.replace('JEFE FINAL: ', '')}</div>
        </button>`;
      }).join('');

      modal.innerHTML = `<div style="background:rgba(15,23,42,0.96);border:2.5px solid #facc15;border-radius:18px;padding:16px 18px;max-width:740px;width:100%;max-height:92%;display:flex;flex-direction:column;gap:10px;box-shadow:0 20px 60px rgba(0,0,0,0.7);">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">
          <div style="font-size:19px;font-weight:900;color:#fde047;">📖 ALMANAQUE BOLIVIANO</div>
          <div style="display:flex;gap:6px;">
            <button id="alm-tab-p" style="background:${tab === 'plants' ? '#16a34a' : '#334155'};color:#fff;border:1.5px solid ${tab === 'plants' ? '#fde047' : '#64748b'};border-radius:8px;padding:6px 12px;font-size:12px;font-weight:800;cursor:pointer;">🌿 Plantas (6)</button>
            <button id="alm-tab-z" style="background:${tab === 'zombies' ? '#b91c1c' : '#334155'};color:#fff;border:1.5px solid ${tab === 'zombies' ? '#fde047' : '#64748b'};border-radius:8px;padding:6px 12px;font-size:12px;font-weight:800;cursor:pointer;">🧟 Zombis (7)</button>
            <button id="alm-close" style="background:#475569;color:#fff;border:1.5px solid #94a3b8;border-radius:8px;padding:6px 12px;font-size:12px;font-weight:800;cursor:pointer;">✕ Cerrar</button>
          </div>
        </div>
        <div style="display:grid;grid-template-columns:1.1fr 1fr;gap:12px;align-items:stretch;overflow-y:auto;">
          <div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:7px;align-content:start;">${cardsHtml}</div>
          <div style="background:rgba(2,6,23,0.68);border:2px solid ${cur.key === 'boss_evo' ? '#ef4444' : '#475569'};border-radius:14px;padding:12px 14px;display:flex;flex-direction:column;align-items:center;text-align:center;gap:8px;">
            <img src="${curImg}" style="width:94px;height:94px;object-fit:contain;border-radius:12px;background:rgba(30,41,59,0.7);border:2px solid #facc15;padding:4px;" />
            <div style="font-size:16px;font-weight:900;color:#fde047;">${cur.title}</div>
            <div style="font-size:11.5px;font-weight:800;color:#4ade80;background:rgba(22,163,74,0.18);padding:3px 10px;border-radius:999px;">${cur.role}</div>
            <div style="font-size:11.5px;font-weight:700;color:#93c5fd;">${cur.stat}</div>
            <div style="font-size:12.5px;line-height:1.48;color:#e2e8f0;">${cur.desc}</div>
          </div>
        </div>
      </div>`;

      document.getElementById('alm-tab-p').addEventListener('click', () => { tab = 'plants'; selKey = 'kantuta'; SoundFX.talkBlip(); renderAlmanac(); });
      document.getElementById('alm-tab-z').addEventListener('click', () => { tab = 'zombies'; selKey = 'chullo'; SoundFX.talkBlip(); renderAlmanac(); });
      document.getElementById('alm-close').addEventListener('click', () => {
        if (prevMode === 'playing') { modal.style.display = 'none'; state.mode = 'playing'; }
        else showMenu();
      });
      modal.querySelectorAll('button[data-ak]').forEach((btn) => {
        btn.addEventListener('click', () => { selKey = btn.getAttribute('data-ak'); SoundFX.talkBlip(); renderAlmanac(); });
      });
    };
    renderAlmanac();
  }

  let menuFxRAF = null;
  function stopMenuFx() {
    if (menuFxRAF) { cancelAnimationFrame(menuFxRAF); menuFxRAF = null; }
  }

  function showMenu() {
    stopMenuFx();
    SoundFX.stopLevelBGM();
    SoundFX.stopAnthem();
    state.mode = 'menu';
    hud.style.display = 'none'; bottomBar.style.display = 'none'; bossBarWrap.style.display = 'none';
    clearStage();
    SoundFX.startMenuTheme();

    const bgUrl = (typeof window !== 'undefined' && window.__PVZ_MENU_BG__) ? window.__PVZ_MENU_BG__ : '';
    const bgCss = bgUrl
      ? `url('${bgUrl}') center/cover no-repeat`
      : 'linear-gradient(135deg,#0f172a 0%,#1e3a8a 38%,#c2410c 72%,#f59e0b 100%)';

    modal.style.display = 'flex';
    modal.style.background = '#090d16';
    modal.style.pointerEvents = 'auto';
    modal.style.padding = '0';

    const gridHtml = LEVEL_ORDER.map((id) => {
      const l = LEVELS[id];
      return `<button data-lvl="${id}" style="background:rgba(15,23,42,0.82);border:1.5px solid ${l.hasBoss ? '#ef4444' : 'rgba(148,163,184,0.6)'};border-radius:10px;padding:7px 9px;text-align:left;color:#fff;cursor:pointer;transition:transform 0.12s,border-color 0.15s;">
        <div style="font-weight:800;font-size:11.5px;color:#fef08a;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${l.name}</div>
        <div style="color:#f1f5f9;font-size:10px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${l.landmark}</div>
        <div style="color:#93c5fd;font-size:9.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${l.hostName}</div>
      </button>`;
    }).join('');

    modal.innerHTML = `<div id="pvz3d-menu-wrap" style="position:relative;width:100%;height:100%;overflow:hidden;">
      <!-- Fondo AAA ilustrado de Bolivia con movimiento cinematográfico Ken Burns + Parallax -->
      <div id="pvz3d-menu-bg" style="position:absolute;inset:-2%;background:${bgCss};transition:transform 0.18s ease-out;transform:scale(1.015);will-change:transform;image-rendering:high-quality;"></div>
      <!-- Degradado cinematográfico sutil para resaltar el panel derecho sin tapar el paisaje -->
      <div style="position:absolute;inset:0;background:linear-gradient(90deg, rgba(2,6,23,0.06) 0%, rgba(2,6,23,0.12) 48%, rgba(2,6,23,0.72) 100%);pointer-events:none;"></div>
      <!-- Capa Canvas interactiva 60 FPS: soles Inti flotantes clicables, pétalos de jacarandá y destellos -->
      <canvas id="pvz3d-menu-fx" style="position:absolute;inset:0;width:100%;height:100%;cursor:pointer;"></canvas>

      <!-- Interfaz limpia estilo PvZ clásico -->
      <div style="position:relative;z-index:2;width:100%;height:100%;display:flex;align-items:center;justify-content:space-between;padding:16px 22px;gap:14px;pointer-events:none;">
        <div style="display:flex;flex-direction:column;justify-content:space-between;height:100%;max-width:46%;pointer-events:none;">
          <div style="background:rgba(15,23,42,0.72);border:2px solid #facc15;border-radius:16px;padding:11px 16px;backdrop-filter:blur(5px);box-shadow:0 12px 32px rgba(0,0,0,0.45);align-self:flex-start;">
            <div style="height:5px;background:linear-gradient(90deg,#d52b1e 33%,#f9e300 33% 66%,#007934 66%);border-radius:4px;margin-bottom:6px;"></div>
            <h1 style="margin:0;font-size:22px;line-height:1.1;color:#fde047;text-shadow:0 2px 0 #7c2d12;">PLANTAS VS. ZOMBIS 3D</h1>
            <div style="font-size:12px;font-weight:800;color:#4ade80;letter-spacing:0.8px;">EDICIÓN BOLIVIA • 6 DEPARTAMENTOS</div>
          </div>


        </div>

        <div style="background:rgba(15,23,42,0.86);border:2px solid #facc15;border-radius:18px;padding:15px;width:375px;max-width:54%;max-height:94%;overflow-y:auto;pointer-events:auto;backdrop-filter:blur(8px);box-shadow:0 20px 56px rgba(0,0,0,0.65);">
          <button id="pvz3d-play-main" style="width:100%;background:linear-gradient(180deg,#22c55e,#15803d);color:#fff;border:2px solid #fde047;border-radius:12px;padding:11px 14px;font-size:15.5px;font-weight:900;cursor:pointer;margin-bottom:10px;text-shadow:0 2px 0 #14532d;box-shadow:0 6px 18px rgba(22,163,74,0.45);">▶ JUGAR AVENTURA</button>
          <div style="font-size:10.5px;font-weight:800;color:#cbd5e1;margin-bottom:7px;letter-spacing:0.6px;text-align:center;">SELECCIONAR DEPARTAMENTO:</div>
          <div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;margin-bottom:11px;">${gridHtml}</div>
          <div style="display:flex;gap:6px;">
            <button id="pvz3d-alm-btn" style="flex:1;background:linear-gradient(180deg,#2563eb,#1d4ed8);color:#fff;border:1.5px solid #93c5fd;border-radius:10px;padding:8px 6px;font-size:11px;font-weight:800;cursor:pointer;">📖 ALMANAQUE</button>
            <button id="pvz3d-cred-btn" style="flex:1;background:linear-gradient(180deg,#d97706,#b45309);color:#fef08a;border:1.5px solid #fde047;border-radius:10px;padding:8px 6px;font-size:11px;font-weight:800;cursor:pointer;">🏆 CRÉDITOS</button>
            <button id="pvz3d-menu-mute" style="background:#334155;color:#fef08a;border:1.5px solid #64748b;border-radius:10px;padding:8px 10px;font-size:12px;font-weight:800;cursor:pointer;">${SoundFX.muted ? '🔇' : '🎵'}</button>
          </div>
        </div>
      </div>
    </div>`;

    // Animación viva en vivo sobre el paisaje boliviano: Ken Burns + Parallax + Soles Inti clicables + Pétalos de Jacarandá!
    const bgEl = document.getElementById('pvz3d-menu-bg');
    const fxCv = document.getElementById('pvz3d-menu-fx');
    const wrapEl = document.getElementById('pvz3d-menu-wrap');
    let secretSunCount = 0;
    let mx = 0, my = 0;

    if (wrapEl && bgEl) {
      wrapEl.addEventListener('mousemove', (e) => {
        const r = wrapEl.getBoundingClientRect();
        mx = ((e.clientX - r.left) / r.width - 0.5) * -18;
        my = ((e.clientY - r.top) / r.height - 0.5) * -12;
      });
    }

    if (fxCv) {
      const ctx = fxCv.getContext('2d');
      let fxW = 960, fxH = 540, fxDpr = 1;
      const resizeFx = () => {
        const r = fxCv.getBoundingClientRect();
        fxDpr = 0.62; // Igualar suavidad/calidad visual con el fondo sin cambiar tamaño ni forma
        fxW = Math.max(320, Math.floor(r.width));
        fxH = Math.max(200, Math.floor(r.height));
        fxCv.width = Math.floor(fxW * fxDpr);
        fxCv.height = Math.floor(fxH * fxDpr);
        ctx.setTransform(fxDpr, 0, 0, fxDpr, 0, 0);
      };
      resizeFx();

      // Pétalos de jacarandá y luciérnagas doradas
      const petals = Array.from({ length: 28 }, () => ({
        x: Math.random() * fxW,
        y: Math.random() * fxH,
        vx: 0.35 + Math.random() * 0.65,
        vy: 0.25 + Math.random() * 0.45,
        r: 2.5 + Math.random() * 3.5,
        ang: Math.random() * Math.PI * 2,
        isPetal: Math.random() < 0.55
      }));

      // Soles Inti flotantes clicables con vuelo curvo estilo PvZ hacia el contador + onda expansiva + "+25"!
      const orbs = Array.from({ length: 4 }, (_, i) => ({
        x: 75 + i * (fxW * 0.13),
        y: fxH * (0.35 + (i % 3) * 0.18),
        r: 22,
        phase: i * 1.7,
        spawnScale: 1
      }));
      const flyingSuns = [];
      const shockwaves = [];
      const sparks = [];
      let giantSun = null; // Easter egg secreto al tocar 10 soles!
      let flashAlpha = 0;

      const burstAt = (bx, by, count = 18) => {
        const cols = ['#d52b1e', '#facc15', '#22c55e', '#fef08a'];
        for (let i = 0; i < count; i++) {
          const a = (i / count) * Math.PI * 2 + Math.random() * 0.25;
          const sp = 2.4 + Math.random() * 4.2;
          sparks.push({ x: bx, y: by, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 1.4, life: 1.0, col: cols[i % 4] });
        }
      };

      const drawIntiSun = (cx, cy, R, rot, alpha = 1) => {
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.translate(cx, cy);
        const halo = ctx.createRadialGradient(0, 0, R * 0.3, 0, 0, R * 2.5);
        halo.addColorStop(0, 'rgba(254,240,138,0.72)');
        halo.addColorStop(0.45, 'rgba(245,158,11,0.34)');
        halo.addColorStop(1, 'rgba(245,158,11,0)');
        ctx.fillStyle = halo; ctx.beginPath(); ctx.arc(0, 0, R * 2.5, 0, Math.PI * 2); ctx.fill();

        ctx.save();
        ctx.rotate(rot);
        for (let k = 0; k < 12; k++) {
          const a = (k / 12) * Math.PI * 2;
          const len = k % 2 === 0 ? R * 1.52 : R * 1.28;
          ctx.save(); ctx.rotate(a);
          const rg = ctx.createLinearGradient(0, -R * 0.65, 0, -len);
          rg.addColorStop(0, 'rgba(254,243,199,0.95)');
          rg.addColorStop(0.55, 'rgba(250,204,21,0.88)');
          rg.addColorStop(1, 'rgba(234,88,12,0)');
          ctx.fillStyle = rg;
          ctx.beginPath(); ctx.moveTo(-R * 0.22, -R * 0.68); ctx.lineTo(0, -len); ctx.lineTo(R * 0.22, -R * 0.68); ctx.closePath(); ctx.fill();
          ctx.restore();
        }
        ctx.restore();

        const core = ctx.createRadialGradient(-R * 0.22, -R * 0.22, R * 0.12, 0, 0, R);
        core.addColorStop(0, '#fffbeb'); core.addColorStop(0.45, '#fde047'); core.addColorStop(0.82, '#f59e0b'); core.addColorStop(1, '#d97706');
        ctx.fillStyle = core; ctx.beginPath(); ctx.arc(0, 0, R * 0.92, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = 'rgba(255,251,235,0.88)'; ctx.lineWidth = 2.6;
        ctx.beginPath(); ctx.arc(0, 0, R * 0.72, 0, Math.PI * 2); ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,0.7)';
        ctx.beginPath(); ctx.ellipse(-R * 0.28, -R * 0.3, R * 0.26, R * 0.14, -0.55, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      };

      fxCv.addEventListener('pointerdown', (e) => {
        SoundFX.init();
        const r = fxCv.getBoundingClientRect();
        const px = e.clientX - r.left, py = e.clientY - r.top;
        let hitOrb = false;
        orbs.forEach((o) => {
          if (o.spawnScale < 0.6) return;
          const dy = o.y + Math.sin(performance.now() * 0.0019 + o.phase) * 13;
          if (Math.hypot(px - o.x, py - dy) <= 46) {
            hitOrb = true;
            secretSunCount++;
            burstAt(o.x, dy, 22);
            shockwaves.push({ x: o.x, y: dy, r: 14, maxR: 84, life: 1.0, col: '254,240,138' });
            // Sol asciende brillando y se desvanece en polvo dorado hacia el cielo andino
            flyingSuns.push({
              sx: o.x, sy: dy,
              tx: o.x + (Math.random() - 0.5) * 70, ty: Math.max(40, dy - 135),
              cx: o.x + (Math.random() - 0.5) * 90, cy: dy - 85,
              t: 0, phase: o.phase
            });
            o.x = 68 + Math.random() * (fxW * 0.44);
            o.y = fxH * (0.24 + Math.random() * 0.52);
            o.spawnScale = 0.01;

            // SORPRESA SECRETA AL TOCAR 10 SOLES: ¡APARECE UN SOL INTI GIGANTE Y EXPLOTA EN SUPERNOVA TRICOLOR!
            if (secretSunCount >= 10 && !giantSun) {
              secretSunCount = 0;
              giantSun = { x: fxW * 0.34, y: fxH * 0.52, t: 0, rot: 0 };
              SoundFX.waveHorn();
            }
          }
        });
        if (hitOrb) {
          SoundFX.collectSun();
        } else {
          burstAt(px, py, 10);
          shockwaves.push({ x: px, y: py, r: 8, maxR: 46, life: 0.85, col: '254,240,138' });
          SoundFX.talkBlip();
        }
      });

      const tickFx = () => {
        if (state.mode !== 'menu') { stopMenuFx(); return; }
        const now = performance.now() * 0.001;
        // Movimiento suave Ken Burns + Parallax del fondo AAA
        if (bgEl) {
          const breathe = 1.016 + Math.sin(now * 0.26) * 0.008;
          const driftX = Math.sin(now * 0.18) * 10 + mx;
          const driftY = Math.cos(now * 0.15) * 6 + my;
          bgEl.style.transform = `translate3d(${driftX.toFixed(1)}px,${driftY.toFixed(1)}px,0) scale(${breathe.toFixed(4)})`;
        }

        ctx.clearRect(0, 0, fxW, fxH);

        // Pétalos de jacarandá y destellos dorados
        petals.forEach((p) => {
          p.x += p.vx; p.y += p.vy + Math.sin(now * 2 + p.ang) * 0.25; p.ang += 0.025;
          if (p.x > fxW + 12) p.x = -10;
          if (p.y > fxH + 12) p.y = -10;
          ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.ang);
          if (p.isPetal) {
            ctx.fillStyle = 'rgba(192,132,252,0.75)';
            ctx.beginPath(); ctx.ellipse(0, 0, p.r * 1.4, p.r * 0.7, 0, 0, Math.PI * 2); ctx.fill();
          } else {
            ctx.fillStyle = `rgba(254,240,138,${0.4 + Math.sin(now * 4 + p.ang) * 0.35})`;
            ctx.beginPath(); ctx.arc(0, 0, p.r * 0.75, 0, Math.PI * 2); ctx.fill();
          }
          ctx.restore();
        });

        // Soles Inti HD flotando con aparición suave y estrellitas titilando
        orbs.forEach((o) => {
          if (o.spawnScale < 1) o.spawnScale = Math.min(1, o.spawnScale + 0.035);
          const oy = o.y + Math.sin(now * 1.9 + o.phase) * 13;
          const pulse = 1 + Math.sin(now * 3.6 + o.phase) * 0.06;
          const R = o.r * 1.08 * pulse * o.spawnScale;
          drawIntiSun(o.x, oy, R, now * 0.55 + o.phase, o.spawnScale);

          ctx.save(); ctx.translate(o.x, oy);
          for (let s = 0; s < 3; s++) {
            const sa = now * 0.9 + o.phase + s * 2.1;
            const sx = Math.cos(sa) * R * 1.45, sy = Math.sin(sa) * R * 1.45;
            const tw = 0.5 + 0.5 * Math.sin(now * 6 + s * 2 + o.phase);
            const sr = (3.5 + tw * 3.5) * o.spawnScale;
            ctx.fillStyle = `rgba(255,251,235,${0.45 + tw * 0.55})`;
            ctx.beginPath();
            ctx.moveTo(sx, sy - sr); ctx.lineTo(sx + sr * 0.28, sy - sr * 0.28);
            ctx.lineTo(sx + sr, sy); ctx.lineTo(sx + sr * 0.28, sy + sr * 0.28);
            ctx.lineTo(sx, sy + sr); ctx.lineTo(sx - sr * 0.28, sy + sr * 0.28);
            ctx.lineTo(sx - sr, sy); ctx.lineTo(sx - sr * 0.28, sy - sr * 0.28);
            ctx.closePath(); ctx.fill();
          }
          ctx.restore();
        });

        // Soles recolectados elevándose con estela de polvo dorado
        for (let i = flyingSuns.length - 1; i >= 0; i--) {
          const fs = flyingSuns[i];
          fs.t += 0.048;
          const u = Math.min(1, fs.t);
          const ease = 1 - Math.pow(1 - u, 2);
          const inv = 1 - ease;
          const fx = inv * inv * fs.sx + 2 * inv * ease * fs.cx + ease * ease * fs.tx;
          const fy = inv * inv * fs.sy + 2 * inv * ease * fs.cy + ease * ease * fs.ty;
          sparks.push({ x: fx + (Math.random() - 0.5) * 12, y: fy + (Math.random() - 0.5) * 12, vx: (Math.random() - 0.5) * 1.1, vy: -0.6, life: 0.6, col: '#fef08a' });
          drawIntiSun(fx, fy, 26 * (1 + ease * 0.35), now * 6.5 + fs.phase, 1 - ease);
          if (u >= 1) flyingSuns.splice(i, 1);
        }

        // SOL INTI GIGANTE SECRETO (al tocar 10 soles): crece, gira acelerado, atrae luz y EXPLOTA en supernova tricolor!
        if (giantSun) {
          giantSun.t += 0.018;
          const gt = giantSun.t;
          giantSun.rot += 0.04 + gt * 0.28;
          const shakeX = gt > 0.55 ? (Math.random() - 0.5) * (gt - 0.55) * 28 : 0;
          const shakeY = gt > 0.55 ? (Math.random() - 0.5) * (gt - 0.55) * 28 : 0;
          const gR = 16 + Math.pow(Math.min(1, gt), 0.72) * 96;
          // Rayos de energía convergiendo hacia el Sol Gigante
          if (gt < 0.92 && Math.random() < 0.65) {
            const ang = Math.random() * Math.PI * 2;
            const dist = gR * 2.2;
            sparks.push({
              x: giantSun.x + Math.cos(ang) * dist, y: giantSun.y + Math.sin(ang) * dist,
              vx: -Math.cos(ang) * 5.2, vy: -Math.sin(ang) * 5.2, life: 0.65, col: '#fef9c3'
            });
          }
          drawIntiSun(giantSun.x + shakeX, giantSun.y + shakeY, gR, giantSun.rot, 1);
          if (gt >= 1.0) {
            // ¡EXPLOSIÓN SUPERNOVA TRICOLOR!
            SoundFX.powerBlast();
            SoundFX.explode();
            flashAlpha = 0.85;
            shockwaves.push({ x: giantSun.x, y: giantSun.y, r: 30, maxR: 380, life: 1.0, col: '254,240,138' });
            shockwaves.push({ x: giantSun.x, y: giantSun.y, r: 20, maxR: 300, life: 1.0, col: '239,68,68' });
            shockwaves.push({ x: giantSun.x, y: giantSun.y, r: 10, maxR: 220, life: 1.0, col: '34,197,94' });
            const cols = ['#d52b1e', '#facc15', '#22c55e', '#fef9c3', '#f97316'];
            for (let k = 0; k < 95; k++) {
              const a = Math.random() * Math.PI * 2;
              const sp = 2.5 + Math.random() * 9.5;
              sparks.push({ x: giantSun.x, y: giantSun.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 2.0, life: 1.15 + Math.random() * 0.45, col: cols[k % cols.length] });
            }
            giantSun = null;
          }
        }

        // Ondas expansivas doradas y tricolor
        for (let i = shockwaves.length - 1; i >= 0; i--) {
          const sw = shockwaves[i];
          sw.life -= 0.035;
          if (sw.life <= 0) { shockwaves.splice(i, 1); continue; }
          const curR = sw.r + (sw.maxR - sw.r) * (1 - sw.life);
          ctx.strokeStyle = `rgba(${sw.col || '254,240,138'},${sw.life * 0.9})`;
          ctx.lineWidth = 4.5 * sw.life;
          ctx.beginPath(); ctx.arc(sw.x, sw.y, curR, 0, Math.PI * 2); ctx.stroke();
        }

        // Destello cálido breve al detonar el Sol Gigante
        if (flashAlpha > 0.01) {
          ctx.fillStyle = `rgba(254,249,195,${flashAlpha * 0.55})`;
          ctx.fillRect(0, 0, fxW, fxH);
          flashAlpha *= 0.88;
        }

        // Chispas tricolor al hacer clic
        for (let i = sparks.length - 1; i >= 0; i--) {
          const sp = sparks[i];
          sp.x += sp.vx; sp.y += sp.vy; sp.vy += 0.14; sp.life -= 0.032;
          if (sp.life <= 0) { sparks.splice(i, 1); continue; }
          ctx.globalAlpha = sp.life;
          ctx.fillStyle = sp.col; ctx.beginPath(); ctx.arc(sp.x, sp.y, 4.2 * sp.life, 0, Math.PI * 2); ctx.fill();
        }
        ctx.globalAlpha = 1;
        menuFxRAF = requestAnimationFrame(tickFx);
      };
      menuFxRAF = requestAnimationFrame(tickFx);
    }

    const leaveMenu = (fn) => {
      stopMenuFx();
      modal.style.padding = '14px';
      modal.style.pointerEvents = 'auto';
      camera.target.set(-0.8, 1.1, 0.3);
      fn();
    };

    const playMain = document.getElementById('pvz3d-play-main');
    if (playMain) playMain.addEventListener('click', () => leaveMenu(() => { SoundFX.init(); SoundFX.waveHorn(); startLevel('cochabamba'); }));
    modal.querySelectorAll('button[data-lvl]').forEach((btn) => {
      btn.addEventListener('click', () => leaveMenu(() => { SoundFX.init(); SoundFX.waveHorn(); startLevel(btn.getAttribute('data-lvl')); }));
    });
    const ab = document.getElementById('pvz3d-alm-btn');
    if (ab) ab.addEventListener('click', () => { SoundFX.init(); SoundFX.talkBlip(); showAlmanac('menu'); });
    const cb = document.getElementById('pvz3d-cred-btn');
    if (cb) cb.addEventListener('click', () => leaveMenu(() => showCredits(false)));
    const mm = document.getElementById('pvz3d-menu-mute');
    if (mm) mm.addEventListener('click', () => {
      SoundFX.init(); SoundFX.muted = !SoundFX.muted;
      mm.textContent = SoundFX.muted ? '🔇' : '🎵';
      muteBtn.textContent = SoundFX.muted ? '🔇' : '🔊';
    });
  }

  function startLevel(lvlId) {
    SoundFX.stopMenuTheme();
    const lvl = LEVELS[lvlId] || LEVELS.cochabamba;
    state.levelCfg = lvl; state.sun = lvl.startSun; state.score = 0; state.intiPower = 0;
    state.selectedPlant = null; state.shovelMode = false;
    state.cooldowns = { kantuta: 0, locoto: 0, saltena: 0, illimani: 0, choclo: 0, aji: 0 };
    state.zombiesSpawned = 0; state.zombiesKilled = 0;
    state.midWaveDone = false; state.finalWaveDone = false; state.bossSpawned = false;
    state.waveTimer = 0; state.nextSpawnDelay = lvl.initialDelay; state.skySunTimer = 0;

    buildStage3D(lvl);
    buildPlantCards();
    hud.style.display = 'flex'; bottomBar.style.display = 'block'; bossBarWrap.style.display = 'none';
    refreshHUD();
    showHostIntro(lvl);
  }

  function showHostIntro(lvl) {
    state.mode = 'intro';
    let idx = 0;
    const portraitUrl = buildHostPortraitURL(lvl.hostKey);
    modal.style.display = 'flex'; modal.style.background = 'rgba(2,6,23,0.42)';
    modal.innerHTML = `<div style="display:flex;align-items:flex-end;gap:14px;max-width:720px;width:100%;">
      <img src="${portraitUrl}" style="width:155px;height:170px;border-radius:16px;border:3px solid #facc15;background:rgba(15,23,42,0.85);flex-shrink:0;" />
      <div style="background:#fef9c3;color:#1c1917;border:4px solid #78350f;border-radius:18px;padding:14px 18px;flex:1;box-shadow:0 12px 32px rgba(0,0,0,0.45);">
        <div style="display:inline-block;background:${lvl.hostColor};color:#fef08a;padding:3px 12px;border-radius:8px;font-weight:800;font-size:13px;margin-bottom:8px;">${lvl.hostName}</div>
        <div id="pvz3d-dlg" style="font-size:16px;font-weight:700;line-height:1.4;min-height:66px;"></div>
        <div style="display:flex;justify-content:flex-end;gap:8px;margin-top:10px;">
          <button id="pvz3d-skip" style="background:#64748b;color:#fff;border:none;border-radius:8px;padding:7px 12px;font-weight:700;cursor:pointer;">Saltar</button>
          <button id="pvz3d-next" style="background:#16a34a;color:#fff;border:2px solid #14532d;border-radius:8px;padding:7px 16px;font-weight:800;cursor:pointer;">SIGUIENTE ▶</button>
        </div>
      </div>
    </div>`;

    const dlg = document.getElementById('pvz3d-dlg');
    const nextBtn = document.getElementById('pvz3d-next');
    const skipBtn = document.getElementById('pvz3d-skip');
    const renderLine = () => {
      dlg.textContent = lvl.lines[idx]; SoundFX.talkBlip();
      nextBtn.textContent = idx === lvl.lines.length - 1 ? '¡A JUGAR! ▶' : 'SIGUIENTE ▶';
    };
    renderLine();
    nextBtn.addEventListener('click', () => {
      idx++;
      if (idx < lvl.lines.length) renderLine();
      else { modal.style.display = 'none'; state.mode = 'playing'; SoundFX.waveHorn(); SoundFX.startLevelBGM(lvl.id); showBanner(`${lvl.name} — ${lvl.landmark}`, '#22c55e'); }
    });
    skipBtn.addEventListener('click', () => { modal.style.display = 'none'; state.mode = 'playing'; SoundFX.startLevelBGM(lvl.id); showBanner(`${lvl.name} — ${lvl.landmark}`, '#22c55e'); });
  }

  function showEndModal(won) {
    SoundFX.stopLevelBGM();
    state.mode = 'ended';
    if (won) SoundFX.win(); else SoundFX.lose();
    const curIdx = LEVEL_ORDER.indexOf(state.levelCfg.id);
    const nextLvl = (won && curIdx < LEVEL_ORDER.length - 1) ? LEVEL_ORDER[curIdx + 1] : null;
    const isFinale = won && !nextLvl;

    modal.style.display = 'flex'; modal.style.background = 'rgba(2,6,23,0.7)';
    modal.innerHTML = `<div style="background:#0f172a;border:3px solid ${won ? '#16a34a' : '#dc2626'};border-radius:18px;padding:22px;max-width:480px;width:100%;text-align:center;">
      <h2 style="margin:0 0 8px;color:#fde047;">${isFinale ? '¡CAMPEÓN DE TODA BOLIVIA!' : (won ? '¡VICTORIA BOLIVIANA!' : '¡LOS ZOMBIS SE COMIERON TUS SALTEÑAS!')}</h2>
      <p style="color:#e2e8f0;font-size:15px;margin:0 0 18px;">${isFinale ? '¡Derrotaste a Evo Morales Ayma en 3D y salvaste la Casa de la Moneda!' : `${state.levelCfg.name} • Puntaje: ${state.score} pts`}</p>
      <div style="display:flex;gap:10px;justify-content:center;">
        <button id="pvz3d-prim" style="background:${isFinale ? '#b45309' : '#16a34a'};color:#fff;border:2px solid #fde047;border-radius:10px;padding:10px 18px;font-weight:800;cursor:pointer;">${isFinale ? '🏆 VER CRÉDITOS FINALES' : (nextLvl ? 'SIGUIENTE NIVEL ▶' : 'REINTENTAR')}</button>
        <button id="pvz3d-menu" style="background:#475569;color:#fff;border:1px solid #94a3b8;border-radius:10px;padding:10px 16px;font-weight:700;cursor:pointer;">MENÚ</button>
      </div>
    </div>`;
    document.getElementById('pvz3d-prim').addEventListener('click', () => { if (isFinale) showCredits(true); else startLevel(nextLvl || state.levelCfg.id); });
    document.getElementById('pvz3d-menu').addEventListener('click', () => showMenu());
  }

  let creditsTimer = null;
  function showCredits(completed) {
    if (creditsTimer) { clearInterval(creditsTimer); creditsTimer = null; }
    state.mode = 'credits';
    hud.style.display = 'none'; bottomBar.style.display = 'none'; bossBarWrap.style.display = 'none';
    buildStage3D(LEVELS.potosi);
    SoundFX.stopMenuTheme(); SoundFX.startAnthem();

    // Escenas cómicas post-créditos protagonizadas por cada personaje con sus diálogos y memes bolivianos!
    const skits = [
      {
        host: 'manfred', name: 'Manfred Reyes Villa', dept: '1. COCHABAMBA', color: '#6d28d9',
        quote: '«¡Vecino, qué defensa de lujo! Ahora vamos por un pique macho gigante... pero con harto locoto, ¡porque si no pica, no es cochabambino!»',
        tag: '🌶️ Premio "Llajwa de Oro"'
      },
      {
        host: 'presidente', name: 'Pdte. Rodrigo Paz Pereira', dept: '2. LA PAZ', color: '#1e3a8a',
        quote: '«Desde la Línea Roja de Mi Teleférico felicito a toda Bolivia. Y recuerden la ley paceña del transporte: "¡Un pasito más atrás, joven, que siempre entra uno más!"»',
        tag: '🚡 Física Cuántica del Minibús'
      },
      {
        host: 'diablo', name: 'Diablo del Carnaval', dept: '3. ORURO', color: '#991b1b',
        quote: '«¡Buaaajaja! Esos zombis tenían menos ritmo que turista bailando Diablada por primera vez. ¡Que suenen los bronces, que el Carnaval nunca se apaga!»',
        tag: '👹 Mejor Coreografía del Socavón'
      },
      {
        host: 'mamen', name: 'Mamen Saavedra', dept: '4. SANTA CRUZ', color: '#15803d',
        quote: '«¡Qué belleza, pariente! Aquí pusimos orden rapidito y no quedó ni un zombi suelto en la plaza. ¡Ahora sí, un majadito con huevo y su mocochinchi bien frío!»',
        tag: '🌴 Orden y Sabor Oriental'
      },
      {
        host: 'chapaco', name: 'Chapaco Tarijeño', dept: '5. TARIJA', color: '#7e22ce',
        quote: '«¡Aro, aro, aro! Si el zombi viene de frente, le invitamos un singani... ¡y si quiere pisar la uva, le soltamos el Ají Bomba! ¡Salud por Tarija, caramba!»',
        tag: '🍷 Guardián de la Bodega'
      },
      {
        host: 'minero', name: 'Minero del Cerro Rico', dept: '6. POTOSÍ', color: '#b45309',
        quote: '«¡Compañero, salvamos la Casa de la Moneda y el Mascarón de Baco! ¿Y la yapa, caserita? ¡La yapa fue sacar a pasear al carrito minero y ganarle al Jefe Final!»',
        tag: '⛏️ Orgullo del Cerro Rico'
      },
      {
        host: 'evo', name: 'Evo Morales Ayma (Escena Post-Créditos)', dept: 'JEFE FINAL', color: '#b91c1c',
        quote: '«¡HERMANOS, COMPAÑEROS MASISTAAAAAS! ¡Me hicieron bloqueo en el carril 3 con pura Salteña chorreando jugo y Choclo Doble! ¡Pido revancha en la Versión 2.0!»',
        tag: '🎤 Escena Post-Créditos Secreta'
      }
    ];

    let curSkit = 0;
    let showCast = false;

    modal.style.display = 'flex'; modal.style.background = 'rgba(2,6,23,0.44)';
    modal.innerHTML = `<div style="background:rgba(15,23,42,0.92);border:2px solid #facc15;border-radius:18px;padding:18px 20px;max-width:690px;width:100%;text-align:center;box-shadow:0 20px 60px rgba(0,0,0,0.65);">
      <div style="height:6px;background:linear-gradient(90deg,#d52b1e 33%,#f9e300 33% 66%,#007934 66%);border-radius:4px;margin-bottom:10px;"></div>
      <h2 style="margin:0;color:#fde047;font-size:24px;letter-spacing:0.5px;">🇧🇴 ¡VIVA MI PATRIA BOLIVIA! 🇧🇴</h2>
      <div style="color:#4ade80;font-weight:700;font-size:13px;margin:3px 0 12px;">${completed ? `¡CAMPAÑA 3D COMPLETADA! • ${state.score} PTS` : 'CRÉDITOS FINALES — ESCENAS DE LOS PERSONAJES'}</div>
      <div id="pvz3d-cred-stage" style="min-height:178px;display:flex;align-items:center;justify-content:center;"></div>
      <div id="pvz3d-cred-dots" style="display:flex;justify-content:center;gap:6px;margin:10px 0 12px;"></div>
      <div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap;">
        <button id="pvz3d-cprev" style="background:#334155;color:#fff;border:1px solid #64748b;border-radius:8px;padding:7px 12px;font-weight:700;cursor:pointer;">◀ Anterior</button>
        <button id="pvz3d-cnext" style="background:#334155;color:#fff;border:1px solid #64748b;border-radius:8px;padding:7px 12px;font-weight:700;cursor:pointer;">Siguiente ▶</button>
        <button id="pvz3d-ccast" style="background:#1e3a8a;color:#fef08a;border:1px solid #60a5fa;border-radius:8px;padding:7px 12px;font-weight:700;cursor:pointer;">📜 Créditos</button>
        <button id="pvz3d-cmute" style="background:#334155;color:#fef08a;border:1px solid #facc15;border-radius:8px;padding:7px 12px;font-weight:700;cursor:pointer;">${SoundFX.muted ? '🔇 MUTE' : '🎵 MÚSICA'}</button>
        <button id="pvz3d-cback" style="background:#16a34a;color:#fff;border:2px solid #fde047;border-radius:8px;padding:7px 16px;font-weight:800;cursor:pointer;">↩ MENÚ</button>
      </div>
    </div>`;

    const stageEl = document.getElementById('pvz3d-cred-stage');
    const dotsEl = document.getElementById('pvz3d-cred-dots');
    const castBtn = document.getElementById('pvz3d-ccast');

    const renderCreditSlide = () => {
      if (showCast) {
        stageEl.innerHTML = `<div style="text-align:left;background:rgba(2,6,23,0.65);border:1px solid #334155;border-radius:12px;padding:12px 16px;font-size:12.5px;line-height:1.65;color:#e2e8f0;width:100%;">
          <div><b style="color:#fde047;">🏛️ 6 Departamentos 3D:</b> Cochabamba (Cristo de la Concordia), La Paz (Mi Teleférico), Oruro (Santuario del Socavón), Santa Cruz (Catedral Metropolitana), Tarija (Bodega de Vinos) y Potosí (Casa Nacional de la Moneda y el Mascarón de Baco).</div>
          <div style="margin-top:6px;"><b style="color:#93c5fd;">🎭 Elenco Regional:</b> Manfred Reyes Villa • Pdte. Rodrigo Paz Pereira • Diablo del Carnaval • Mamen Saavedra • Chapaco Tarijeño • Minero del Cerro Rico • Jefe Final: Evo Morales Ayma.</div>
          <div style="margin-top:6px;"><b style="color:#4ade80;">🎶 Motor y Soundtrack:</b> Babylon.js 3D Optimizado (60 FPS) + Música Folklórica Boliviana (Cueca Cochabambina, Morenada, Diablada, Taquirari, Cueca Chapaca y Huayño Minero).</div>
        </div>`;
        dotsEl.innerHTML = '';
        castBtn.textContent = '🎭 Ver Diálogos';
        return;
      }
      const sk = skits[curSkit];
      const portrait = buildHostPortraitURL(sk.host);
      stageEl.innerHTML = `<div style="display:flex;align-items:center;gap:14px;background:rgba(2,6,23,0.65);border:2px solid ${sk.color};border-radius:14px;padding:12px 14px;width:100%;text-align:left;">
        <img src="${portrait}" style="width:118px;height:130px;border-radius:12px;border:2.5px solid #facc15;background:#0f172a;flex-shrink:0;object-fit:cover;" />
        <div style="flex:1;">
          <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin-bottom:6px;">
            <span style="background:${sk.color};color:#fef08a;padding:2px 9px;border-radius:6px;font-weight:800;font-size:11.5px;">${sk.dept}</span>
            <span style="color:#fff;font-weight:800;font-size:14px;">${sk.name}</span>
          </div>
          <div style="color:#fef9c3;font-size:14px;font-weight:600;line-height:1.45;font-style:italic;">${sk.quote}</div>
          <div style="margin-top:8px;color:#93c5fd;font-size:11.5px;font-weight:700;">${sk.tag}</div>
        </div>
      </div>`;
      dotsEl.innerHTML = skits.map((_, i) => `<span style="width:${i === curSkit ? 20 : 8}px;height:8px;border-radius:4px;background:${i === curSkit ? '#facc15' : '#475569'};transition:all 0.2s;"></span>`).join('');
      castBtn.textContent = '📜 Créditos';
    };

    renderCreditSlide();
    creditsTimer = setInterval(() => {
      if (state.mode !== 'credits') { clearInterval(creditsTimer); creditsTimer = null; return; }
      if (!showCast) { curSkit = (curSkit + 1) % skits.length; renderCreditSlide(); }
    }, 5200);

    document.getElementById('pvz3d-cprev').addEventListener('click', () => { showCast = false; curSkit = (curSkit - 1 + skits.length) % skits.length; SoundFX.talkBlip(); renderCreditSlide(); });
    document.getElementById('pvz3d-cnext').addEventListener('click', () => { showCast = false; curSkit = (curSkit + 1) % skits.length; SoundFX.talkBlip(); renderCreditSlide(); });
    castBtn.addEventListener('click', () => { showCast = !showCast; renderCreditSlide(); });
    document.getElementById('pvz3d-cmute').addEventListener('click', (e) => { SoundFX.muted = !SoundFX.muted; e.target.textContent = SoundFX.muted ? '🔇 MUTE' : '🎵 MÚSICA'; });
    document.getElementById('pvz3d-cback').addEventListener('click', () => { if (creditsTimer) { clearInterval(creditsTimer); creditsTimer = null; } showMenu(); });
  }

  // =======================================================================
  // 10. MECÁNICAS DE COMBATE 3D + PODER INTI TRICOLOR + EVO MORALES AYMA
  // =======================================================================
  // Pool de partículas 3D con geometría compartida (cero creación/destrucción de buffers GPU en combate!)
  const partPool = [];
  const partProto = BABYLON.MeshBuilder.CreateSphere('ptProto', { diameter: 0.24, segments: 4 }, scene);
  partProto.isVisible = false; partProto.isPickable = false;

  function spawnParticles3D(x, y, z, hex, count = 6, speed = 3.6) {
    if (state.particles.length >= 26) return;
    const n = Math.min(count, 28 - state.particles.length);
    const mat = getMat(hex, 0.1, hex);
    for (let i = 0; i < n; i++) {
      let m = partPool.pop();
      if (!m || m.isDisposed()) {
        m = partProto.clone('pt');
        m.isPickable = false;
      }
      m.isVisible = true;
      m.scaling.set(1, 1, 1);
      m.position.set(x, y, z);
      m.material = mat;
      const a = Math.random() * Math.PI * 2;
      state.particles.push({
        mesh: m, vx: Math.cos(a) * speed * (0.4 + Math.random() * 0.6),
        vy: 2.4 + Math.random() * 3.0, vz: Math.sin(a) * speed * (0.4 + Math.random() * 0.6),
        life: 0.52 + Math.random() * 0.32
      });
    }
  }

  function spawnSun3D(x, startY, targetZ) {
    const root = new BABYLON.TransformNode('sunNode', scene);
    root.position.set(x, startY, targetZ);
    const core = BABYLON.MeshBuilder.CreateSphere('sunCore', { diameter: 0.92 }, scene);
    core.material = getMat('#fde047', 0.3, '#f59e0b'); core.parent = root;
    const ring = BABYLON.MeshBuilder.CreateTorus('sunRing', { diameter: 1.2, thickness: 0.14 }, scene);
    ring.material = getMat('#f59e0b', 0.2, '#d97706'); ring.parent = root;
    // Hitbox invisible generoso (diámetro 2.6) para agarrar soles al primer toque en celular o PC!
    const hitSphere = BABYLON.MeshBuilder.CreateSphere('sunHit', { diameter: 2.6 }, scene);
    hitSphere.visibility = 0; hitSphere.parent = root;
    const sunObj = { root, targetY: 0.72, life: 10.5, collected: false };
    core.metadata = { isSun: true, sunObj };
    ring.metadata = { isSun: true, sunObj };
    hitSphere.metadata = { isSun: true, sunObj };
    state.suns.push(sunObj);
  }

  function collectSun3D(sunObj) {
    if (!sunObj || sunObj.collected) return;
    sunObj.collected = true; SoundFX.collectSun();
    state.sun += 25; state.intiPower = Math.min(100, state.intiPower + 9);
    spawnParticles3D(sunObj.root.position.x, sunObj.root.position.y, sunObj.root.position.z, '#fde047', 6, 2.8);
    sunObj.root.dispose();
    const idx = state.suns.indexOf(sunObj);
    if (idx !== -1) state.suns.splice(idx, 1);
    refreshHUD();
  }

  function placePlant3D(type, row, col) {
    const p = PLANTS[type];
    if (state.sun < p.cost || state.cooldowns[type] > 0 || state.grid[row][col]) return;
    state.sun -= p.cost; state.cooldowns[type] = p.cd; SoundFX.plant();
    const { x, z } = cellToWorld(row, col);
    const root = createPlantMesh3D(type);
    root.position.set(x, 0.09, z);
    spawnParticles3D(x, 0.5, z, '#4ade80', 6, 2.5);
    const plantObj = { type, row, col, x, z, hp: p.hp, maxHp: p.hp, root, phase: Math.random() * 6, actionTimer: type === 'kantuta' ? 4.0 : 0.8, fuseTimer: type === 'aji' ? 0.75 : 0 };
    state.grid[row][col] = plantObj; state.plants.push(plantObj);
    state.selectedPlant = null; refreshHUD();
  }

  function destroyPlant3D(plant) {
    if (!plant) return;
    if (state.grid[plant.row] && state.grid[plant.row][plant.col] === plant) state.grid[plant.row][plant.col] = null;
    if (plant.root) plant.root.dispose();
    const i = state.plants.indexOf(plant);
    if (i !== -1) state.plants.splice(i, 1);
  }

  function triggerAji3D(plant) {
    SoundFX.explode();
    spawnParticles3D(plant.x, 0.9, plant.z, '#ef4444', 14, 6.2);
    spawnParticles3D(plant.x, 1.1, plant.z, '#fde047', 10, 5.2);
    showBanner('🔥 ¡EXPLOSIÓN DE AJÍ BOMBA! 🔥', '#f97316');
    // Efecto de césped quemado (cráter carbonizado) que se recupera solo en 12 segundos!
    const scTex = makeDynTex('scorch_crater', 256, (ctx, sz) => {
      ctx.clearRect(0, 0, sz, sz);
      const g = ctx.createRadialGradient(sz / 2, sz / 2, 10, sz / 2, sz / 2, sz * 0.48);
      g.addColorStop(0, 'rgba(15,10,8,0.94)');
      g.addColorStop(0.45, 'rgba(54,32,18,0.85)');
      g.addColorStop(0.75, 'rgba(92,58,25,0.48)');
      g.addColorStop(1, 'rgba(92,58,25,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(sz / 2, sz / 2, sz * 0.48, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(234,88,12,0.55)'; ctx.lineWidth = 4;
      for (let a = 0; a < 8; a++) {
        const ang = (a / 8) * Math.PI * 2;
        ctx.beginPath(); ctx.moveTo(sz / 2, sz / 2); ctx.lineTo(sz / 2 + Math.cos(ang) * 70, sz / 2 + Math.sin(ang) * 70); ctx.stroke();
      }
    });
    const scMat = new BABYLON.StandardMaterial(`scMat_${Date.now()}_${Math.random()}`, scene);
    scMat.diffuseTexture = scTex; scMat.diffuseTexture.hasAlpha = true;
    scMat.useAlphaFromDiffuseTexture = true;
    scMat.specularColor = new BABYLON.Color3(0, 0, 0);
    scMat.alpha = 0.95;
    const scMesh = BABYLON.MeshBuilder.CreateGround('scorch', { width: CELL * 2.75, height: CELL * 2.75 }, scene);
    scMesh.position.set(plant.x, 0.105, plant.z);
    scMesh.material = scMat; scMesh.isPickable = false;
    state.scorchMarks.push({ mesh: scMesh, mat: scMat, x: plant.x, z: plant.z, life: 12.0, maxLife: 12.0, healTick: 0 });

    for (let i = state.zombies.length - 1; i >= 0; i--) {
      const z = state.zombies[i];
      if (Math.abs(z.row - plant.row) <= 1 && Math.abs(z.root.position.x - plant.x) <= CELL * 1.7) damageZombie3D(z, 600, false);
    }
    destroyPlant3D(plant);
  }

  function triggerIntiPower() {
    if (state.mode !== 'playing' || state.intiPower < 100) return;
    state.intiPower = 0; state.sun += 50; SoundFX.powerBlast();
    showBanner('⚡ ¡PODER TRICOLOR DEL INTI! +50 INTIS ⚡', '#facc15');
    for (let i = state.zombies.length - 1; i >= 0; i--) {
      const z = state.zombies[i];
      spawnParticles3D(z.root.position.x, 1.4, z.root.position.z, '#fde047', 8, 4.6);
      damageZombie3D(z, 260, true);
    }
    refreshHUD();
  }

  function spawnZombie3D(forcedType = null, forcedRow = null, forcedX = null, isSummoned = false) {
    if (!isSummoned && state.zombiesSpawned >= state.levelCfg.totalZombies) return;
    if (!isSummoned) state.zombiesSpawned++;
    const prog = state.zombiesSpawned / state.levelCfg.totalZombies;
    let type = forcedType;
    if (!type) {
      const n = state.levelCfg.num, r = Math.random();
      if (n === 1) type = 'chullo';
      else if (n === 2) type = prog < 0.35 ? 'chullo' : (r < 0.45 ? 'chullo' : (r < 0.8 ? 'sao' : 'ekeko'));
      else if (n === 3) type = prog < 0.25 ? 'chullo' : (r < 0.25 ? 'chullo' : (r < 0.55 ? 'sao' : (r < 0.78 ? 'ekeko' : (r < 0.92 ? 'minero' : 'diablada'))));
      else if (n <= 5) type = prog < 0.2 ? 'sao' : (r < 0.2 ? 'chullo' : (r < 0.48 ? 'sao' : (r < 0.72 ? 'ekeko' : (r < 0.88 ? 'minero' : 'diablada'))));
      else type = prog < 0.2 ? 'cocalero' : (r < 0.28 ? 'cocalero' : (r < 0.5 ? 'sao' : (r < 0.72 ? 'ekeko' : (r < 0.88 ? 'minero' : 'diablada'))));
    }
    const cfg = ZOMBIES[type];
    const rows = state.levelCfg.activeRows;
    const row = forcedRow !== null ? forcedRow : rows[Math.floor(Math.random() * rows.length)];
    const { z } = cellToWorld(row, 0);
    const x = forcedX !== null ? forcedX : 11.4;
    const rig = createZombieRig3D(type);
    rig.root.position.set(x, 0.09, z);
    const zObj = {
      type, row, hp: cfg.hp, maxHp: cfg.hp,
      speed: cfg.speed * (cfg.isBoss ? 1 : state.levelCfg.speedMult),
      dmg: cfg.dmg, score: cfg.score, isBoss: !!cfg.isBoss,
      isSummoned: !!isSummoned, armorHp: cfg.armorHp || 0, armorBroken: false,
      summonTimer: cfg.isBoss ? 9.0 : 0, slowTimer: 0, chompTimer: 0, phase: Math.random() * 6,
      ...rig
    };
    state.zombies.push(zObj);
    if (cfg.isBoss) {
      state.bossRef = zObj; bossBarWrap.style.display = 'block';
      const bf = document.getElementById('pvz3d-boss-fill'); if (bf) bf.style.width = '100%';
    }
    if (isSummoned) return;
    if (state.levelCfg.doubleWave && !state.midWaveDone && prog >= 0.45) {
      state.midWaveDone = true; SoundFX.waveHorn(); showBanner('¡PRIMERA GRAN OLEADA!', '#f97316');
      ['sao', 'ekeko'].forEach((t) => { if (state.zombiesSpawned < state.levelCfg.totalZombies) spawnZombie3D(t); });
    }
    if (!state.finalWaveDone && prog >= 0.75) {
      state.finalWaveDone = true; SoundFX.waveHorn();
      if (state.levelCfg.hasBoss && !state.bossSpawned) {
        state.bossSpawned = true; showBanner('¡JEFE FINAL: LLEGA EVO MORALES AYMA!', '#ef4444');
        spawnZombie3D('boss_evo', 2, 11.0, true);
      } else {
        showBanner('¡GRAN OLEADA FINAL!', '#ef4444');
        if (state.levelCfg.num >= 3 && state.zombiesSpawned < state.levelCfg.totalZombies) spawnZombie3D('minero');
      }
    }
  }

  function damageZombie3D(z, amount, slow) {
    if (z.hp <= 0) return;
    z.hp -= amount;
    if (slow) z.slowTimer = z.isBoss ? 1.8 : 3.2;
    if (!z.armorBroken && z.armorHp > 0 && z.hp <= z.armorHp && z.hatMesh) {
      z.armorBroken = true; SoundFX.armorBreak();
      spawnParticles3D(z.root.position.x, 2.2, z.root.position.z, '#facc15', 6, 3.0);
      z.hatMesh.dispose(); z.hatMesh = null;
    }
    const ratio = Math.max(0, z.hp / z.maxHp);
    z.hpBar.scaling.z = Math.max(0.01, ratio);
    if (z.isBoss) { const bf = document.getElementById('pvz3d-boss-fill'); if (bf) bf.style.width = `${ratio * 100}%`; }
    if (z.hp <= 0) killZombie3D(z);
  }

  function killZombie3D(z) {
    const pCol = {
      chullo: '#86efac', sao: '#facc15', ekeko: '#ec4899', minero: '#f97316',
      diablada: '#ef4444', cocalero: '#22c55e', boss_evo: '#fde047'
    }[z.type] || '#86efac';
    spawnParticles3D(z.root.position.x, 1.2, z.root.position.z, pCol, z.isBoss ? 18 : 8, z.isBoss ? 4.8 : 3.8);
    if (z.isBoss) {
      state.bossRef = null; bossBarWrap.style.display = 'none';
      SoundFX.bossDefeatCry();
      showBanner('🗣️ EVO: "¡HERMANOS, COMPAÑEROS MASISTAAAAAS!" 💥', '#ef4444');
      if (bannerTimer) clearTimeout(bannerTimer);
      bannerTimer = setTimeout(() => { banner.style.display = 'none'; }, 4200);
    }
    // Ocultar barra de vida y pasar a la animación única de muerte del zombi
    if (z.hpBg) z.hpBg.isVisible = false;
    if (z.hpBar) z.hpBar.isVisible = false;
    z.deathTimer = 0;
    z.deathDur = z.isBoss ? 1.55 : 0.9;
    const i = state.zombies.indexOf(z);
    if (i !== -1) state.zombies.splice(i, 1);
    state.dyingZombies.push(z);
    if (!z.isSummoned) state.zombiesKilled++;
    state.score += z.score; state.intiPower = Math.min(100, state.intiPower + (z.isBoss ? 50 : 10));
    refreshHUD();
    const bossCleared = !state.levelCfg.hasBoss || (state.bossSpawned && !state.bossRef);
    if (state.zombiesSpawned >= state.levelCfg.totalZombies && state.zombies.length === 0 && bossCleared) {
      setTimeout(() => { if (state.mode === 'playing') showEndModal(true); }, z.isBoss ? 1500 : 850);
    }
  }

  const projPool = [];
  const projProto = BABYLON.MeshBuilder.CreateSphere('projProto', { diameter: 0.44, segments: 6 }, scene);
  projProto.isVisible = false; projProto.isPickable = false;

  function fireProjectile3D(plant) {
    const isIce = plant.type === 'illimani', isCorn = plant.type === 'choclo';
    if (isIce) SoundFX.iceShoot(); else if (isCorn) SoundFX.cornShoot(); else SoundFX.shoot();
    const hex = isIce ? '#38bdf8' : (isCorn ? '#facc15' : '#ef4444');
    let m = projPool.pop();
    if (!m || m.isDisposed()) {
      m = projProto.clone('proj');
      m.isPickable = false;
    }
    m.isVisible = true;
    m.position.set(plant.x + 0.85, 0.96, plant.z);
    m.material = getMat(hex, 0.4, hex);
    state.projectiles.push({ row: plant.row, mesh: m, speed: isCorn ? 9.5 : 8.4, dmg: isIce ? 23 : 26, isIce, hex });
  }

  scene.onPointerObservable.add((pi) => {
    if (state.mode === 'menu' && pi.type === BABYLON.PointerEventTypes.POINTERDOWN) {
      SoundFX.init();
      SoundFX.collectSun();
      // Interacción divertida en el fondo 3D del menú: chispas tricolor + los zombis saltan sorprendidos!
      const cols = ['#d52b1e', '#f9e300', '#007934'];
      spawnParticles3D(-4 + (Math.random() - 0.5) * 8, 2.2, (Math.random() - 0.5) * 4, cols[Math.floor(Math.random() * 3)], 8, 4.5);
      if (state.menuActors) state.menuActors.zombies.forEach((z) => { z.jumpVel = 4.6; });
      return;
    }
    if (state.mode !== 'playing') return;
    if (pi.type === BABYLON.PointerEventTypes.POINTERMOVE) {
      if (!state.selectedPlant && !state.shovelMode) { if (state.hoverTile) state.hoverTile.isVisible = false; return; }
      const nowMs = performance.now();
      if (state._lastPickMs && nowMs - state._lastPickMs < 45) return;
      state._lastPickMs = nowMs;
      const pick = scene.pick(scene.pointerX, scene.pointerY, (m) => m.metadata && m.metadata.isTile);
      if (pick && pick.hit && pick.pickedMesh) {
        const { row, col } = pick.pickedMesh.metadata;
        const { x, z } = cellToWorld(row, col);
        state.hoverTile.position.set(x, 0.14, z); state.hoverTile.isVisible = true;
      } else if (state.hoverTile) state.hoverTile.isVisible = false;
    } else if (pi.type === BABYLON.PointerEventTypes.POINTERDOWN) {
      SoundFX.init();
      // 1. Primero comprobar proximidad en pantalla (radio 65px) para agarrar cualquier sol al instante en celular!
      const rw = engine.getRenderWidth(), rh = engine.getRenderHeight();
      const vp = camera.viewport.toGlobal(rw, rh);
      for (let i = state.suns.length - 1; i >= 0; i--) {
        const sObj = state.suns[i];
        const proj = BABYLON.Vector3.Project(sObj.root.position, BABYLON.Matrix.Identity(), scene.getTransformMatrix(), vp);
        const dx = proj.x - scene.pointerX, dy = proj.y - scene.pointerY;
        if (dx * dx + dy * dy <= 65 * 65) { collectSun3D(sObj); return; }
      }
      const sunPick = scene.pick(scene.pointerX, scene.pointerY, (m) => m.metadata && m.metadata.isSun);
      if (sunPick && sunPick.hit && sunPick.pickedMesh) { collectSun3D(sunPick.pickedMesh.metadata.sunObj); return; }
      const tilePick = scene.pick(scene.pointerX, scene.pointerY, (m) => m.metadata && m.metadata.isTile);
      if (tilePick && tilePick.hit && tilePick.pickedMesh) {
        const { row, col } = tilePick.pickedMesh.metadata;
        if (state.shovelMode) {
          if (state.grid[row][col]) { destroyPlant3D(state.grid[row][col]); SoundFX.hit(); state.shovelMode = false; refreshHUD(); }
          return;
        }
        if (state.selectedPlant) placePlant3D(state.selectedPlant, row, col);
      }
    }
  });

  const onKey = (e) => {
    if (state.mode !== 'playing') return;
    const map = { '1': 'kantuta', '2': 'locoto', '3': 'saltena', '4': 'illimani', '5': 'choclo', '6': 'aji' };
    if (map[e.key]) selectPlant(map[e.key]);
    else if (e.key.toLowerCase() === 'x') { state.selectedPlant = null; state.shovelMode = !state.shovelMode; refreshHUD(); }
    else if (e.code === 'Space') { e.preventDefault(); triggerIntiPower(); }
  };
  window.addEventListener('keydown', onKey);
  scene.onDisposeObservable.add(() => window.removeEventListener('keydown', onKey));

  scene.registerBeforeRender(() => {
    const rawDt = Math.min(engine.getDeltaTime() / 1000, 0.05);
    const dt = rawDt * state.gameSpeed;
    const t = performance.now() * 0.001;

    if (state.mode === 'menu' && state.menuActors) {
      // Paneo cinematográfico suave + vida real en el diorama 3D del menú!
      camera.alpha = -Math.PI / 2 - 0.14 + Math.sin(t * 0.22) * 0.16;
      const ma = state.menuActors;
      ma.plants.forEach((p) => { p.root.rotation.z = Math.sin(t * 2.8 + p.phase) * 0.08; });
      ma.suns.forEach((s) => { s.mesh.position.y = s.baseY + Math.sin(t * 2.0 + s.phase) * 0.35; s.mesh.rotation.y += rawDt * 1.5; });
      ma.zombies.forEach((z) => {
        const s = Math.sin(t * (z.type === 'diablada' ? 7.5 : 5.5) + z.phase);
        z.legL.rotation.z = s * 0.48; z.legR.rotation.z = -s * 0.48;
        z.armL.rotation.z = -s * 0.3; z.armR.rotation.z = s * 0.3;
        z.root.position.x = z.baseX + Math.sin(t * 0.7 + z.phase) * 1.1;
        if (z.jumpVel > 0 || z.root.position.y > 0.1) {
          z.root.position.y += z.jumpVel * rawDt;
          z.jumpVel -= 14 * rawDt;
          if (z.root.position.y <= 0.09) { z.root.position.y = 0.09; z.jumpVel = 0; }
        } else {
          z.root.position.y = 0.09 + Math.abs(s) * (z.type === 'diablada' ? 0.26 : 0.1);
        }
      });
      // Disparos decorativos en vivo de las plantas hacia los zombis del fondo
      ma.shotTimer -= rawDt;
      if (ma.shotTimer <= 0) {
        ma.shotTimer = 1.45;
        const shooter = ma.plants[Math.floor(Math.random() * ma.plants.length)];
        if (shooter.type !== 'kantuta' && shooter.type !== 'saltena') {
          const hex = shooter.type === 'illimani' ? '#38bdf8' : (shooter.type === 'choclo' ? '#facc15' : '#ef4444');
          const m = BABYLON.MeshBuilder.CreateSphere('mPr', { diameter: 0.38, segments: 6 }, scene);
          m.position.set(shooter.x + 0.8, 0.96, shooter.z); m.material = getMat(hex, 0.3, hex); m.isPickable = false; m.parent = state.stageRoot;
          ma.shots.push({ mesh: m, hex });
        }
      }
      for (let i = ma.shots.length - 1; i >= 0; i--) {
        const sh = ma.shots[i];
        sh.mesh.position.x += 7.5 * rawDt;
        if (sh.mesh.position.x > 1.8) {
          spawnParticles3D(sh.mesh.position.x, 1.0, sh.mesh.position.z, sh.hex, 4, 2.5);
          sh.mesh.dispose(); ma.shots.splice(i, 1);
        }
      }
    }

    if (state.mode === 'credits') {
      camera.alpha = -Math.PI / 2 + Math.sin(t * 0.35) * 0.24;
      state.fireworkTimer += rawDt;
      if (state.fireworkTimer >= 0.7) {
        state.fireworkTimer = 0;
        const cols = ['#d52b1e', '#f9e300', '#007934'];
        spawnParticles3D((Math.random() - 0.5) * 16, 6 + Math.random() * 4, 4 + Math.random() * 6, cols[Math.floor(Math.random() * 3)], 12, 5.2);
      }
    }

    for (let i = state.particles.length - 1; i >= 0; i--) {
      const pt = state.particles[i];
      pt.life -= rawDt; pt.vy -= 9.5 * rawDt;
      pt.mesh.position.x += pt.vx * rawDt; pt.mesh.position.y += pt.vy * rawDt; pt.mesh.position.z += pt.vz * rawDt;
      pt.mesh.scaling.scaleInPlace(0.96);
      if (pt.life <= 0) { pt.mesh.isVisible = false; partPool.push(pt.mesh); state.particles.splice(i, 1); }
    }

    if (state.telefericoCabin) {
      state.telefericoCabin.position.x += 1.6 * rawDt;
      if (state.telefericoCabin.position.x > 15) state.telefericoCabin.position.x = -11;
    }
    if (state.deptFlag) {
      state.deptFlag.rotation.y = Math.sin(t * 3.2) * 0.24;
      state.deptFlag.rotation.z = Math.cos(t * 2.6) * 0.05;
    }
    if (state.mineCart) {
      state.mineCart.position.x = 4.0 + Math.sin(t * 0.75) * 4.4;
    }
    for (let i = state.scorchMarks.length - 1; i >= 0; i--) {
      const sc = state.scorchMarks[i];
      sc.life -= dt;
      sc.mat.alpha = Math.max(0, (sc.life / sc.maxLife) * 0.95);
      sc.healTick += dt;
      if (sc.healTick > 1.35 && sc.life > 0.5) {
        sc.healTick = 0;
        spawnParticles3D(sc.x + (Math.random() - 0.5) * 3.2, 0.25, sc.z + (Math.random() - 0.5) * 3.2, '#4ade80', 3, 2.0);
      }
      if (sc.life <= 0) {
        sc.mesh.dispose(); sc.mat.dispose();
        state.scorchMarks.splice(i, 1);
      }
    }

    if (state.mode !== 'playing') return;

    let anyCd = false, cdDone = false;
    state.levelCfg.unlocked.forEach((k) => {
      if (state.cooldowns[k] > 0) {
        state.cooldowns[k] = Math.max(0, state.cooldowns[k] - dt);
        anyCd = true;
        if (state.cooldowns[k] === 0) cdDone = true;
      }
    });
    state.cdUiAccum = (state.cdUiAccum || 0) + rawDt;
    if (cdDone || (anyCd && state.cdUiAccum >= 0.1)) {
      state.cdUiAccum = 0;
      updatePlantCooldownUI();
    }

    state.skySunTimer += dt;
    if (state.skySunTimer >= 6.2) {
      state.skySunTimer = 0;
      const rows = state.levelCfg.activeRows;
      const { x, z } = cellToWorld(rows[Math.floor(Math.random() * rows.length)], Math.floor(Math.random() * COLS));
      spawnSun3D(x, 8.5, z);
    }

    for (let i = state.suns.length - 1; i >= 0; i--) {
      const s = state.suns[i];
      s.root.rotation.y += 1.9 * rawDt;
      if (s.root.position.y > s.targetY) s.root.position.y = Math.max(s.targetY, s.root.position.y - 3.2 * rawDt);
      s.life -= rawDt;
      if (s.life <= 0) { s.root.dispose(); state.suns.splice(i, 1); }
    }

    if (state.zombiesSpawned < state.levelCfg.totalZombies) {
      state.waveTimer += dt;
      if (state.waveTimer >= state.nextSpawnDelay) {
        state.waveTimer = 0; spawnZombie3D();
        const prog = state.zombiesSpawned / state.levelCfg.totalZombies;
        state.nextSpawnDelay = Math.max(state.levelCfg.minDelay, state.levelCfg.baseDelay - prog * 2.4);
      }
    }

    for (let i = state.plants.length - 1; i >= 0; i--) {
      const p = state.plants[i];
      p.root.rotation.z = Math.sin(t * 2.8 + p.phase) * (p.type === 'saltena' ? 0.04 : 0.08);
      if (p.type === 'aji') {
        p.fuseTimer -= dt;
        const pulse = 1 + Math.sin(t * 24) * 0.14; p.root.scaling.set(pulse, pulse, pulse);
        if (p.fuseTimer <= 0) triggerAji3D(p);
        continue;
      }
      if (p.type === 'kantuta') {
        p.actionTimer -= dt;
        if (p.actionTimer <= 0) { p.actionTimer = 8.4; spawnSun3D(p.x + (Math.random() - 0.5) * 0.5, 1.8, p.z); }
      } else if (p.type === 'locoto' || p.type === 'illimani' || p.type === 'choclo') {
        p.actionTimer -= dt;
        if (p.actionTimer <= 0) {
          const hasTarget = state.zombies.some((z) => z.row === p.row && z.hp > 0 && z.root.position.x > p.x - 0.3 && z.root.position.x < 11.4);
          if (hasTarget) {
            fireProjectile3D(p);
            if (p.type === 'choclo') setTimeout(() => { if (state.mode === 'playing' && p.hp > 0) fireProjectile3D(p); }, 180 / state.gameSpeed);
            p.actionTimer = p.type === 'illimani' ? 1.55 : (p.type === 'choclo' ? 1.45 : 1.35);
          } else p.actionTimer = 0.25;
        }
      }
    }

    for (let i = state.projectiles.length - 1; i >= 0; i--) {
      const pr = state.projectiles[i];
      pr.mesh.position.x += pr.speed * dt;
      let hit = false;
      for (let j = 0; j < state.zombies.length; j++) {
        const z = state.zombies[j];
        if (z.row === pr.row && z.hp > 0 && Math.abs(z.root.position.x - pr.mesh.position.x) < 0.72) {
          SoundFX.hit(); spawnParticles3D(pr.mesh.position.x, 1.0, pr.mesh.position.z, pr.hex, 5, 2.8);
          damageZombie3D(z, pr.dmg, pr.isIce); hit = true; break;
        }
      }
      if (hit || pr.mesh.position.x > 12.2) { pr.mesh.isVisible = false; projPool.push(pr.mesh); state.projectiles.splice(i, 1); }
    }

    state.mowers.forEach((m) => {
      if (m.active && !m.used) {
        m.root.position.x += 12 * dt;
        for (let j = state.zombies.length - 1; j >= 0; j--) {
          const z = state.zombies[j];
          if (z.row === m.row && z.hp > 0 && Math.abs(z.root.position.x - m.root.position.x) < 0.9) damageZombie3D(z, z.isBoss ? 650 : 9999, false);
        }
        if (m.root.position.x > 12.5) { m.used = true; m.active = false; m.root.dispose(); }
      }
    });

    for (let i = state.zombies.length - 1; i >= 0; i--) {
      const z = state.zombies[i];
      if (z.hp <= 0) continue;
      if (z.slowTimer > 0) z.slowTimer -= dt;
      if (z.isBoss && z.root.position.x < 9.5) {
        z.summonTimer -= dt;
        if (z.summonAnim > 0) z.summonAnim -= dt;
        if (z.summonTimer <= 0) {
          z.summonTimer = 13.5; z.summonAnim = 1.25; SoundFX.bossSummon();
          showBanner('¡EVO MORALES AYMA INVOCA 3 COCALEROS!', '#22c55e');
          spawnParticles3D(z.root.position.x, 1.5, z.root.position.z, '#22c55e', 14, 5.0);
          [Math.max(0, z.row - 1), z.row, Math.min(4, z.row + 1)].forEach((r, k) => {
            spawnZombie3D('cocalero', r, Math.min(10.8, z.root.position.x - 0.8 + k * 0.5), true);
          });
        }
      }
      let blocker = null;
      for (let c = 0; c < COLS; c++) {
        const pl = state.grid[z.row][c];
        if (pl && pl.hp > 0 && pl.type !== 'aji') {
          const dx = z.root.position.x - pl.x;
          if (dx > -0.25 && dx < 0.95) { blocker = pl; break; }
        }
      }
      if (blocker) {
        blocker.hp -= z.dmg * dt;
        z.chompTimer -= dt;
        if (z.chompTimer <= 0) { SoundFX.chomp(); z.chompTimer = 0.55; }
        z.head.rotation.z = Math.sin(t * 14) * 0.24;
        z.armL.rotation.z = -0.35 + Math.sin(t * 12) * 0.25;
        z.armR.rotation.z = -0.35 - Math.sin(t * 12) * 0.25;
        if (blocker.hp <= 0) { spawnParticles3D(blocker.x, 0.7, blocker.z, '#d97706', 6, 2.5); destroyPlant3D(blocker); }
      } else {
        const spd = z.slowTimer > 0 ? z.speed * 0.48 : z.speed;
        z.root.position.x -= spd * dt;
        const slowMult = z.slowTimer > 0 ? 0.55 : 1.0;

        // Animación única de caminata por tipo de zombi
        if (z.type === 'chullo') {
          // Cojera clásica de zombi andino con balanceo asimétrico
          const s = Math.sin(t * 5.8 * slowMult + z.phase);
          z.legL.rotation.z = s * 0.52; z.legR.rotation.z = -s * 0.34;
          z.armL.rotation.z = 0.15 + Math.cos(t * 4.5 + z.phase) * 0.22;
          z.armR.rotation.z = -0.15 - Math.cos(t * 4.5 + z.phase) * 0.22;
          z.body.rotation.x = s * 0.12; z.body.rotation.z = 0.08;
          z.root.position.y = 0.09 + Math.max(0, s) * 0.12;
        } else if (z.type === 'sao') {
          // Paso alegre camba con giro rítmico de cadera
          const s = Math.sin(t * 6.8 * slowMult + z.phase);
          z.legL.rotation.z = s * 0.48; z.legR.rotation.z = -s * 0.48;
          z.armL.rotation.z = -s * 0.35; z.armR.rotation.z = s * 0.35;
          z.body.rotation.y = s * 0.22; z.body.rotation.x = s * 0.06;
          z.root.position.y = 0.09 + Math.abs(s) * 0.14;
        } else if (z.type === 'ekeko') {
          // Trote rapidísimo y saltarín con su bulto de la abundancia
          const s = Math.sin(t * 13.5 * slowMult + z.phase);
          z.legL.rotation.z = s * 0.72; z.legR.rotation.z = -s * 0.72;
          z.armL.rotation.z = -s * 0.6; z.armR.rotation.z = s * 0.6;
          z.body.rotation.z = 0.14; z.body.rotation.x = s * 0.09;
          z.root.position.y = 0.09 + Math.abs(s) * 0.22;
        } else if (z.type === 'minero') {
          // Marcha pesada golpeando el suelo y balanceando el pico minero
          const s = Math.sin(t * 4.8 * slowMult + z.phase);
          z.legL.rotation.z = s * 0.38; z.legR.rotation.z = -s * 0.38;
          z.armL.rotation.z = -s * 0.2;
          z.armR.rotation.z = -0.35 + Math.sin(t * 4.8 * slowMult + z.phase) * 0.55;
          z.body.rotation.x = s * 0.1; z.body.rotation.z = 0.06;
          z.root.position.y = 0.09 + Math.abs(s) * 0.07;
        } else if (z.type === 'diablada') {
          // Baile-salto de Diablada de Oruro con braceo y capa ondeando!
          const s = Math.sin(t * 8.4 * slowMult + z.phase);
          const hop = Math.abs(Math.sin(t * 8.4 * slowMult + z.phase));
          z.legL.rotation.z = s * 0.62; z.legR.rotation.z = -s * 0.62;
          z.armL.rotation.z = 0.35 + s * 0.45; z.armR.rotation.z = 0.35 - s * 0.45;
          z.body.rotation.x = s * 0.2; z.body.rotation.y = Math.cos(t * 4.2 + z.phase) * 0.26;
          if (z.capeMesh) z.capeMesh.rotation.z = -0.24 - hop * 0.35;
          z.root.position.y = 0.09 + hop * 0.3;
        } else if (z.type === 'cocalero') {
          // Marcha decidida e inclinada hacia adelante
          const s = Math.sin(t * 8.8 * slowMult + z.phase);
          z.legL.rotation.z = s * 0.58; z.legR.rotation.z = -s * 0.58;
          z.armL.rotation.z = -s * 0.45; z.armR.rotation.z = s * 0.45;
          z.body.rotation.z = 0.16; z.body.rotation.x = s * 0.05;
          z.root.position.y = 0.09 + Math.abs(s) * 0.13;
        } else if (z.isBoss) {
          // Paso imponente de Jefe Final + gesto alzando el bastón al invocar cocaleros
          const s = Math.sin(t * 4.0 * slowMult + z.phase);
          z.legL.rotation.z = s * 0.35; z.legR.rotation.z = -s * 0.35;
          if (z.summonAnim > 0) {
            z.armL.rotation.z = -1.15 + Math.sin(t * 16) * 0.18;
            z.armR.rotation.z = -1.25 + Math.sin(t * 16) * 0.18;
            z.root.position.y = 0.22 + Math.sin(t * 14) * 0.08;
          } else {
            z.armL.rotation.z = -s * 0.22; z.armR.rotation.z = -0.25 + s * 0.35;
            z.body.rotation.x = s * 0.08;
            z.root.position.y = 0.09 + Math.abs(s) * 0.08;
          }
        }

        if (z.root.position.x < -8.2) {
          const mower = state.mowers.find((m) => m.row === z.row);
          if (mower && !mower.used && !mower.active) {
            mower.active = true; SoundFX.mower(); showBanner('¡La Carretilla Tricolor salió al rescate!', '#22c55e');
          } else if (z.root.position.x < -9.9) { showEndModal(false); return; }
        }
      }
    }

    // Animaciones únicas de muerte por cada tipo de zombi
    for (let i = state.dyingZombies.length - 1; i >= 0; i--) {
      const z = state.dyingZombies[i];
      z.deathTimer += rawDt;
      const p = Math.min(1, z.deathTimer / z.deathDur);
      const ease = 1 - Math.pow(1 - p, 2);

      if (z.type === 'chullo') {
        // Cae de espaldas dramáticamente levantando los brazos
        z.body.rotation.z = -ease * 1.55;
        z.armL.rotation.z = -ease * 1.2; z.armR.rotation.z = -ease * 1.2;
        z.root.position.y = 0.09 + Math.sin(p * Math.PI) * 0.3 - p * 0.2;
      } else if (z.type === 'sao') {
        // Giro mareado de 360° antes de desplomarse de frente
        z.body.rotation.y += rawDt * 9.5;
        z.body.rotation.z = ease * 1.48;
        z.root.position.y = 0.09 - p * 0.25;
      } else if (z.type === 'ekeko') {
        // Tropieza de cara soltando chispas de regalitos de colores
        z.body.rotation.z = ease * 1.62;
        z.legL.rotation.z = -ease * 0.9; z.legR.rotation.z = ease * 0.8;
        if (Math.random() < 0.22) spawnParticles3D(z.root.position.x, 1.0, z.root.position.z, ['#facc15', '#ec4899', '#10b981'][Math.floor(Math.random() * 3)], 2, 3.2);
      } else if (z.type === 'minero') {
        // Se arrodilla primero y luego cae pesado de costado
        if (p < 0.45) {
          z.root.position.y = 0.09 - (p / 0.45) * 0.45;
          z.body.rotation.z = (p / 0.45) * 0.35;
        } else {
          const p2 = (p - 0.45) / 0.55;
          z.body.rotation.x = p2 * 1.55;
        }
      } else if (z.type === 'diablada') {
        // Pirueta final de Carnaval con chispas rojas y doradas
        z.body.rotation.y += rawDt * 14.0;
        z.root.position.y = 0.09 + Math.sin(p * Math.PI) * 0.85 - p * 0.3;
        z.body.rotation.x = ease * 1.2;
        if (Math.random() < 0.28) spawnParticles3D(z.root.position.x, 1.3, z.root.position.z, Math.random() < 0.5 ? '#ef4444' : '#facc15', 2, 4.0);
      } else if (z.type === 'cocalero') {
        // Retrocede tambaleando y cae de lado en nube de hojas verdes
        z.root.position.x += rawDt * 1.2 * (1 - p);
        z.body.rotation.x = -ease * 1.52;
        if (Math.random() < 0.2) spawnParticles3D(z.root.position.x, 1.0, z.root.position.z, '#22c55e', 2, 2.8);
      } else if (z.isBoss) {
        // Derrota épica del Jefe Final con giro, temblor y fuegos tricolor!
        z.body.rotation.y += rawDt * (6 + p * 10);
        z.armL.rotation.z = -1.3; z.armR.rotation.z = -1.3;
        z.root.position.y = 0.09 + Math.sin(p * Math.PI) * 1.15;
        z.body.rotation.z = p > 0.65 ? ((p - 0.65) / 0.35) * -1.5 : Math.sin(p * 30) * 0.12;
        if (Math.random() < 0.4) {
          const cols = ['#d52b1e', '#f9e300', '#007934'];
          spawnParticles3D(z.root.position.x, 1.6, z.root.position.z, cols[Math.floor(Math.random() * 3)], 3, 5.2);
        }
      }

      if (p > 0.72) {
        const sc = Math.max(0.02, (1 - (p - 0.72) / 0.28) * (z.isBoss ? 1.42 : 1.04));
        z.root.scaling.set(sc, sc, sc);
      }
      if (p >= 1) {
        z.root.dispose();
        state.dyingZombies.splice(i, 1);
      }
    }
  });

  scene.metadata = { getMode: () => state.mode };
  showMenu();
  return scene;
};