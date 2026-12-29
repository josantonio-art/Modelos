// Pieza original para este cuaderno: un piano de fieltro grabado en un casete viejo.
// Una sola canción todo el año; cada época le cambia el color.
const Musica = (() => {
  const PULSO = 0.9;
  const COLOR = {
    navidad: { campanas: 0.085, colchon: 0.03 },
    amor: { campanas: 0, colchon: 0.06 },
    cuaderno: { campanas: 0, colchon: 0.036 },
  };

  const ACORDES = {
    F: "F2 C3 A3 C4", "C/E": "E2 C3 G3 C4", Dm7: "D2 A2 F3 C4", Bbmaj7: "A#2 F3 A3 D4",
    "F/A": "A2 C3 F3 C4", Gm7: "G2 D3 F3 A#3", "Bb/C": "C3 G3 A#3 D4", Bbm6: "A#2 F3 G3 C#4",
    C7: "C3 G3 A#3 E4",
  };

  const A = {
    acordes: "F C/E Dm7 Bbmaj7 F/A Gm7 Bb/C F",
    melodia: `A4:1.5 C5:.5 F5:2 E5:1 C5:1 G4:2 F4:.5 A4:.5 C5:1 D5:1.5 C5:.5 A4:3 -:1
      A4:1.5 C5:.5 F5:1 G5:1 F5:1 D5:1 A#4:2 A4:.5 A#4:.5 C5:1 D5:1 G4:1 A4:1 F4:3`,
  };
  const A2 = {
    acordes: A.acordes,
    melodia: `A4:1.5 C5:.5 F5:2 E5:1 C5:1 G4:2 F4:.5 A4:.5 C5:1 D5:1.5 C5:.5 A4:3 -:1
      A4:1.5 C5:.5 F5:1 G5:1 F5:1 D5:1 A#4:2 A4:.5 A#4:.5 C5:1 E5:1 G5:1 F5:4`,
  };
  const B = {
    acordes: "Bbmaj7 Bbm6 F/A Dm7 Gm7 Bb/C F C7",
    melodia: `D5:1.5 F5:.5 A5:2 G5:1 F5:1 C#5:2 C5:1.5 A4:.5 F5:2 E5:1 D5:1 A4:2
      A#4:1 D5:1 F5:1.5 D5:.5 C5:1 D5:1 G4:2 A4:4 -:2 C5:1 A#4:1`,
  };
  const FORMA = [
    { acordes: "F Bbmaj7", melodia: "-:8" }, A, A2, B, A2,
    { acordes: "F Bbm6 F F", melodia: "-:2 C5:1 A4:1 G4:2 C#4:2 C4:4 -:4" },
  ];

  const SEMITONOS = { C: 0, "C#": 1, D: 2, E: 4, F: 5, "F#": 6, G: 7, A: 9, "A#": 10, B: 11 };
  const frecuencia = (nota) => {
    const [, nombre, octava] = nota.match(/^([A-G]#?)(\d)$/);
    return 440 * 2 ** ((SEMITONOS[nombre] - 9) / 12 + (Number(octava) - 4));
  };
  const azar = (margen) => (Math.random() - 0.5) * 2 * margen;

  function escribirPartitura(tema) {
    const { campanas, colchon } = COLOR[tema];
    const eventos = [];
    const agregar = (t, tipo, f, v, d) => eventos.push({ t: Math.max(0, t), tipo, f, v, d });
    let compas = 0;
    for (const parte of FORMA) {
      let t = compas * 4;
      for (const ficha of parte.melodia.trim().split(/\s+/)) {
        const [nota, largo] = ficha.split(":");
        const tiempos = Number(largo);
        if (nota !== "-") {
          const f = frecuencia(nota);
          // Pequeñas imprecisiones de tiempo y fuerza, como una mano de verdad.
          agregar(t * PULSO + azar(0.018), "piano", f, 0.3 + azar(0.035), 2.4 + tiempos * 0.7);
          if (campanas && tiempos >= 2) agregar(t * PULSO + 0.06, "campana", f * 2, campanas, 2.6);
        }
        t += tiempos;
      }
      for (const acorde of parte.acordes.split(" ")) {
        const f = ACORDES[acorde].split(" ").map(frecuencia);
        [0, 1, 2, 3, null, 2, 1, null].forEach((voz, i) => {
          if (voz === null) return;
          agregar((compas * 4 + i / 2) * PULSO + azar(0.014), "piano", f[voz],
            (i === 0 ? 0.2 : 0.115) + azar(0.02), i === 0 ? 4 : 2.4);
        });
        f.slice(1).forEach((nota) => agregar(compas * 4 * PULSO, "colchon", nota, colchon, 4 * PULSO));
        compas += 1;
      }
    }
    return { eventos: eventos.sort((a, b) => a.t - b.t), duracion: (compas * 4 + 1) * PULSO };
  }

  function crearSala(ctx) {
    const entrada = ctx.createGain();
    const filtro = ctx.createBiquadFilter();
    filtro.type = "lowpass";
    filtro.frequency.value = 2600;

    // Vaivén de cinta gastada.
    const cinta = ctx.createDelay(0.1);
    cinta.delayTime.value = 0.012;
    [[0.55, 0.0011], [5.3, 0.00005]].forEach(([velocidad, hondura]) => {
      const lfo = ctx.createOscillator();
      const nivel = ctx.createGain();
      lfo.frequency.value = velocidad;
      nivel.gain.value = hondura;
      lfo.connect(nivel).connect(cinta.delayTime);
      lfo.start();
    });

    const largo = Math.round(ctx.sampleRate * 2.8);
    const eco = ctx.createBuffer(2, largo, ctx.sampleRate);
    for (let canal = 0; canal < 2; canal += 1) {
      const datos = eco.getChannelData(canal);
      for (let i = 0; i < largo; i += 1) datos[i] = (Math.random() * 2 - 1) * (1 - i / largo) ** 3.2;
    }
    const sala = ctx.createConvolver();
    sala.buffer = eco;
    const humedo = ctx.createGain();
    humedo.gain.value = 0.3;

    const salida = ctx.createGain();
    salida.gain.value = 0.62;
    entrada.connect(filtro).connect(cinta);
    cinta.connect(salida);
    cinta.connect(sala).connect(humedo).connect(salida);
    salida.connect(ctx.destination);
    return { entrada, salida };
  }

  const ARMONICOS = {
    piano: [[1, 1, 1], [2.001, 0.32, 0.6], [3.004, 0.11, 0.38], [4.01, 0.04, 0.22]],
    campana: [[1, 1, 1], [2.76, 0.22, 0.4]],
  };

  function tocar(ctx, destino, { tipo, f, v, d }, cuando) {
    if (tipo === "colchon") {
      const osc = ctx.createOscillator();
      const vol = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.value = f;
      vol.gain.setValueAtTime(0, cuando);
      vol.gain.linearRampToValueAtTime(v, cuando + d * 0.4);
      vol.gain.linearRampToValueAtTime(0, cuando + d * 1.25);
      osc.connect(vol).connect(destino);
      osc.start(cuando);
      osc.stop(cuando + d * 1.3);
      return;
    }
    for (const [mult, nivel, largo] of ARMONICOS[tipo]) {
      const osc = ctx.createOscillator();
      const vol = ctx.createGain();
      osc.frequency.value = f * mult;
      osc.detune.value = azar(3);
      vol.gain.setValueAtTime(0, cuando);
      vol.gain.linearRampToValueAtTime(v * nivel, cuando + 0.012);
      vol.gain.exponentialRampToValueAtTime(0.0001, cuando + d * largo);
      osc.connect(vol).connect(destino);
      osc.start(cuando);
      osc.stop(cuando + d * largo + 0.05);
    }
  }

  let ctx, sala, reloj, partitura, indice, inicio;
  let sonando = false;

  function programar() {
    // Margen amplio: los navegadores frenan los temporizadores en segundo plano.
    const limite = ctx.currentTime + 1.6;
    while (inicio + (partitura.eventos[indice]?.t ?? partitura.duracion) < limite) {
      if (indice === partitura.eventos.length) {
        inicio += partitura.duracion;
        indice = 0;
        continue;
      }
      const evento = partitura.eventos[indice];
      tocar(ctx, sala.entrada, evento, Math.max(ctx.currentTime, inicio + evento.t));
      indice += 1;
    }
  }

  function iniciar(tema) {
    detener();
    ctx ??= new AudioContext();
    ctx.resume();
    sala = crearSala(ctx);
    partitura = escribirPartitura(tema);
    indice = 0;
    inicio = ctx.currentTime + 0.7;
    sonando = true;
    programar();
    reloj = setInterval(programar, 400);
  }

  function detener() {
    clearInterval(reloj);
    if (sala) {
      const { salida } = sala;
      salida.gain.setTargetAtTime(0, ctx.currentTime, 0.25);
      setTimeout(() => salida.disconnect(), 2000);
      sala = null;
    }
    sonando = false;
  }

  function obturador() {
    ctx ??= new AudioContext();
    ctx.resume();
    [0, 0.09].forEach((retraso) => {
      const largo = Math.round(ctx.sampleRate * 0.035);
      const ruido = ctx.createBuffer(1, largo, ctx.sampleRate);
      const datos = ruido.getChannelData(0);
      for (let i = 0; i < largo; i += 1) datos[i] = (Math.random() * 2 - 1) * (1 - i / largo) ** 4 * 0.3;
      const fuente = ctx.createBufferSource();
      fuente.buffer = ruido;
      fuente.connect(ctx.destination);
      fuente.start(ctx.currentTime + 0.01 + retraso);
    });
  }

  document.addEventListener("visibilitychange", () => {
    if (!sonando) return;
    if (document.hidden) ctx.suspend();
    else ctx.resume();
  });

  // Genera los primeros segundos en memoria; sirve para revisar el volumen.
  async function revisar(tema, segundos = 12) {
    const partituraPrueba = escribirPartitura(tema);
    const prueba = new OfflineAudioContext(2, segundos * 22050, 22050);
    const salaPrueba = crearSala(prueba);
    partituraPrueba.eventos.filter((e) => e.t < segundos).forEach((e) => tocar(prueba, salaPrueba.entrada, e, e.t));
    const datos = (await prueba.startRendering()).getChannelData(0);
    let pico = 0;
    let suma = 0;
    for (const x of datos) {
      pico = Math.max(pico, Math.abs(x));
      suma += x * x;
    }
    return { segundos: partituraPrueba.duracion, pico, rms: Math.sqrt(suma / datos.length) };
  }

  return { iniciar, detener, obturador, revisar, get sonando() { return sonando; } };
})();
