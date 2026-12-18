/**
 * Sintetizador de sonido navideño de trineo con cascabeles, ráfaga de viento invernal
 * y campanillas mágicas usando Web Audio API (sin archivos externos de audio).
 */

declare global {
  interface Window {
    webkitAudioContext?: typeof AudioContext;
  }
}

export type ResultadoSonidoTrineo = "reproducido" | "bloqueado" | "no-soportado";

let contextoAudioCompartido: AudioContext | null = null;

function obtenerContextoAudio(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const Ctor = window.AudioContext ?? window.webkitAudioContext;
  if (!Ctor) return null;

  if (!contextoAudioCompartido) {
    contextoAudioCompartido = new Ctor();
  }
  return contextoAudioCompartido;
}

/**
 * Emite un golpe de cascabel metálico compuesto por armónicos agudos.
 */
function programarCascabel(
  ctx: AudioContext,
  destino: AudioNode,
  inicio: number,
  intensidad: number,
  frecuenciaBase: number
) {
  const parciales = [1, 1.48, 2.13, 2.86];

  for (let i = 0; i < parciales.length; i++) {
    const osc = ctx.createOscillator();
    const ganancia = ctx.createGain();
    osc.type = i % 2 === 0 ? "triangle" : "sine";
    osc.frequency.setValueAtTime(frecuenciaBase * parciales[i], inicio);

    const amplitud = (intensidad * 0.14) / (i + 1);
    ganancia.gain.setValueAtTime(0.0001, inicio);
    ganancia.gain.exponentialRampToValueAtTime(amplitud, inicio + 0.008);
    ganancia.gain.exponentialRampToValueAtTime(0.0001, inicio + 0.22);

    osc.connect(ganancia);
    ganancia.connect(destino);

    osc.start(inicio);
    osc.stop(inicio + 0.24);
  }
}

/**
 * Emite una nota cristalina de campana celestial para reforzar la magia del paso del trineo.
 */
function programarCampanillaMagica(
  ctx: AudioContext,
  destino: AudioNode,
  inicio: number,
  frecuencia: number,
  volumen: number
) {
  const osc = ctx.createOscillator();
  const ganancia = ctx.createGain();
  osc.type = "sine";
  osc.frequency.setValueAtTime(frecuencia, inicio);

  ganancia.gain.setValueAtTime(0.0001, inicio);
  ganancia.gain.exponentialRampToValueAtTime(volumen, inicio + 0.02);
  ganancia.gain.exponentialRampToValueAtTime(0.0001, inicio + 0.75);

  osc.connect(ganancia);
  ganancia.connect(destino);
  osc.start(inicio);
  osc.stop(inicio + 0.78);
}

/**
 * Genera el sonido del trineo cruzando el cielo (duración aproximada: 5.2 segundos).
 * Si el navegador bloquea la reproducción automática antes de la primera interacción,
 * devuelve "bloqueado" para poder mostrar un botón o reintentar al primer clic.
 */
export async function reproducirSonidoTrineo(): Promise<ResultadoSonidoTrineo> {
  const ctx = obtenerContextoAudio();
  if (!ctx) return "no-soportado";

  if (ctx.state === "suspended") {
    try {
      await ctx.resume();
    } catch {
      return "bloqueado";
    }
  }

  if (ctx.state !== "running") {
    return "bloqueado";
  }

  const ahora = ctx.currentTime + 0.04;
  const duracionTotal = 5.2;

  // Bus maestro con suave envolvente espacial (simula acercamiento y alejamiento)
  const busMaestro = ctx.createGain();
  busMaestro.gain.setValueAtTime(0.01, ahora);
  busMaestro.gain.linearRampToValueAtTime(0.85, ahora + 1.8);
  busMaestro.gain.linearRampToValueAtTime(0.95, ahora + 2.8);
  busMaestro.gain.exponentialRampToValueAtTime(0.001, ahora + duracionTotal);
  busMaestro.connect(ctx.destination);

  // Ráfaga de viento polar del trineo surcando el cielo
  const tamanoBuffer = Math.floor(ctx.sampleRate * duracionTotal);
  const bufferViento = ctx.createBuffer(1, tamanoBuffer, ctx.sampleRate);
  const datosViento = bufferViento.getChannelData(0);
  for (let i = 0; i < tamanoBuffer; i++) {
    datosViento[i] = (Math.random() * 2 - 1) * 0.65;
  }

  const fuenteViento = ctx.createBufferSource();
  fuenteViento.buffer = bufferViento;

  const filtroViento = ctx.createBiquadFilter();
  filtroViento.type = "bandpass";
  filtroViento.Q.setValueAtTime(1.8, ahora);
  filtroViento.frequency.setValueAtTime(240, ahora);
  filtroViento.frequency.exponentialRampToValueAtTime(780, ahora + 2.4);
  filtroViento.frequency.exponentialRampToValueAtTime(280, ahora + duracionTotal);

  const gananciaViento = ctx.createGain();
  gananciaViento.gain.setValueAtTime(0.001, ahora);
  gananciaViento.gain.linearRampToValueAtTime(0.16, ahora + 2.2);
  gananciaViento.gain.exponentialRampToValueAtTime(0.001, ahora + duracionTotal);

  fuenteViento.connect(filtroViento);
  filtroViento.connect(gananciaViento);
  gananciaViento.connect(busMaestro);
  fuenteViento.start(ahora);
  fuenteViento.stop(ahora + duracionTotal);

  // Patrón rítmico de cascabeles de los renos al galope (4.8 segundos)
  const pasoGalope = 0.19;
  const pasos = Math.floor(4.75 / pasoGalope);
  for (let paso = 0; paso < pasos; paso++) {
    const tiempo = ahora + paso * pasoGalope;
    const progreso = paso / Math.max(1, pasos - 1);
    // Curva de cercanía: más fuerte en la mitad del recorrido
    const envolvente = Math.sin(progreso * Math.PI) * 0.85 + 0.15;
    const acento = paso % 2 === 0 ? 1 : 0.68;
    const frecuencia = 2350 + (paso % 3) * 280;

    programarCascabel(ctx, busMaestro, tiempo, envolvente * acento, frecuencia);
    if (paso % 2 === 0) {
      programarCascabel(
        ctx,
        busMaestro,
        tiempo + 0.065,
        envolvente * 0.55,
        frecuencia * 1.15
      );
    }
  }

  // Acorde mágico ascendente de campanillas (Do mayor navideño) mientras pasa por el centro
  const notasMagicas = [1046.5, 1318.5, 1567.98, 2093.0, 2637.02];
  notasMagicas.forEach((frecuencia, indice) => {
    programarCampanillaMagica(
      ctx,
      busMaestro,
      ahora + 1.1 + indice * 0.24,
      frecuencia,
      0.06
    );
  });

  return "reproducido";
}
