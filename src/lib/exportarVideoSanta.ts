/**
 * Utilidades para combinar el video base de Papá Noel con el audio de voz de IA
 * directamente en el navegador (Canvas + MediaRecorder), sin costos de servidor.
 */

export interface FormatoVideoSoportado {
  mimeType: string;
  extension: "mp4" | "webm";
}

export interface VideoSaludoGenerado {
  blob: Blob;
  archivo: File;
  mimeType: string;
  extension: "mp4" | "webm";
  nombreArchivo: string;
}

export interface OpcionesExportacionVideo {
  videoSrc: string;
  audioBlob: Blob;
  nombreDestinatario: string;
  onProgreso?: (progreso: number) => void;
  signal?: AbortSignal;
}

const FORMATOS_PRIORITARIOS: readonly string[] = [
  "video/mp4;codecs=avc1.42E01E,mp4a.40.2",
  "video/mp4;codecs=avc1,mp4a.40.2",
  "video/mp4",
  "video/webm;codecs=vp9,opus",
  "video/webm;codecs=vp8,opus",
  "video/webm",
];

// Límite superior para no saturar memoria ni codificador en celulares Android
const ANCHO_MAXIMO_EXPORTACION = 1280;
const FPS_EXPORTACION = 30;
const BITRATE_VIDEO_BPS = 2_500_000;
const BITRATE_AUDIO_BPS = 128_000;

/**
 * Selecciona el mejor formato de grabación soportado por el navegador.
 * Prioriza MP4 (ideal para Android, WhatsApp y galería) y cae a WebM si no está disponible.
 */
export function elegirFormatoVideo(): FormatoVideoSoportado | null {
  if (typeof window === "undefined" || typeof MediaRecorder === "undefined") {
    return null;
  }

  for (const mimeType of FORMATOS_PRIORITARIOS) {
    try {
      if (MediaRecorder.isTypeSupported(mimeType)) {
        return {
          mimeType,
          extension: mimeType.startsWith("video/mp4") ? "mp4" : "webm",
        };
      }
    } catch {
      // Algunos navegadores antiguos lanzan excepción con codecs desconocidos
    }
  }

  return null;
}

/**
 * Indica si el navegador actual tiene las APIs necesarias para exportar el video localmente.
 */
export function soportaExportacionVideo(): boolean {
  if (typeof window === "undefined") return false;
  const tieneCanvas =
    typeof HTMLCanvasElement !== "undefined" &&
    "captureStream" in HTMLCanvasElement.prototype;
  const tieneAudioContext =
    typeof window.AudioContext !== "undefined" ||
    "webkitAudioContext" in window;

  return tieneCanvas && tieneAudioContext && elegirFormatoVideo() !== null;
}

/**
 * Genera un nombre de archivo seguro y descriptivo para el video descargado.
 */
export function crearNombreArchivoVideo(
  nombreDestinatario: string,
  extension: "mp4" | "webm"
): string {
  const limpio = nombreDestinatario
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 32);

  return `saludo-papa-noel-${limpio || "navidad"}.${extension}`;
}

/**
 * Calcula dimensiones pares (requeridas por H.264/MP4) respetando la relación de aspecto.
 */
function calcularDimensionesExportacion(
  anchoOriginal: number,
  altoOriginal: number
): { ancho: number; alto: number } {
  const anchoBase = anchoOriginal > 0 ? anchoOriginal : 1280;
  const altoBase = altoOriginal > 0 ? altoOriginal : 720;

  const escala = Math.min(1, ANCHO_MAXIMO_EXPORTACION / anchoBase);
  const ancho = Math.max(2, Math.floor((anchoBase * escala) / 2) * 2);
  const alto = Math.max(2, Math.floor((altoBase * escala) / 2) * 2);
  return { ancho, alto };
}

/**
 * Intenta bloquear la suspensión de pantalla mientras dura la grabación en móviles.
 */
async function solicitarWakeLock(): Promise<WakeLockSentinel | null> {
  if (typeof navigator === "undefined" || !("wakeLock" in navigator)) {
    return null;
  }
  try {
    return await navigator.wakeLock.request("screen");
  } catch {
    // Algunos WebViews o modos de ahorro de energía rechazan el Wake Lock
    return null;
  }
}

/**
 * Crea la instancia de AudioContext compatible con Safari/WebView antiguos.
 */
function crearAudioContext(): AudioContext {
  const Constructor =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext: typeof AudioContext })
      .webkitAudioContext;
  return new Constructor();
}

/**
 * Espera a que el video base tenga suficientes fotogramas listos para dibujarse en canvas.
 */
function esperarVideoListo(
  video: HTMLVideoElement,
  signal?: AbortSignal
): Promise<void> {
  if (video.readyState >= 2) {
    return Promise.resolve();
  }

  return new Promise((resolve, reject) => {
    const limpiar = () => {
      video.removeEventListener("loadeddata", alEstarListo);
      video.removeEventListener("error", alFallar);
      signal?.removeEventListener("abort", alAbortar);
    };

    const alEstarListo = () => {
      limpiar();
      resolve();
    };

    const alFallar = () => {
      limpiar();
      reject(new Error("No se pudo cargar el video base de Papá Noel."));
    };

    const alAbortar = () => {
      limpiar();
      reject(new DOMException("Exportación cancelada.", "AbortError"));
    };

    video.addEventListener("loadeddata", alEstarListo);
    video.addEventListener("error", alFallar);
    signal?.addEventListener("abort", alAbortar, { once: true });
  });
}

/**
 * Combina el video base en bucle y el audio de voz de IA en un archivo descargable
 * (MP4 preferido, WebM como respaldo). La grabación ocurre en tiempo real.
 */
export async function generarVideoSaludo({
  videoSrc,
  audioBlob,
  nombreDestinatario,
  onProgreso,
  signal,
}: OpcionesExportacionVideo): Promise<VideoSaludoGenerado> {
  const formato = elegirFormatoVideo();
  if (!formato) {
    throw new Error("Tu navegador no admite grabar video localmente.");
  }

  if (signal?.aborted) {
    throw new DOMException("Exportación cancelada.", "AbortError");
  }

  const wakeLock = await solicitarWakeLock();
  const audioCtx = crearAudioContext();
  const video = document.createElement("video");

  let rafId: number | null = null;
  let intervaloProgresoId: ReturnType<typeof setInterval> | null = null;
  let timeoutSeguridadId: ReturnType<typeof setTimeout> | null = null;
  let streamCombinado: MediaStream | null = null;
  let recorder: MediaRecorder | null = null;
  let audioSource: AudioBufferSourceNode | null = null;

  const limpiarRecursos = async () => {
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
    if (intervaloProgresoId !== null) {
      clearInterval(intervaloProgresoId);
      intervaloProgresoId = null;
    }
    if (timeoutSeguridadId !== null) {
      clearTimeout(timeoutSeguridadId);
      timeoutSeguridadId = null;
    }
    if (audioSource) {
      audioSource.onended = null;
      try {
        audioSource.stop();
      } catch {
        // Puede ya haber finalizado
      }
      audioSource.disconnect();
      audioSource = null;
    }
    if (streamCombinado) {
      for (const pista of streamCombinado.getTracks()) {
        pista.stop();
      }
      streamCombinado = null;
    }
    video.pause();
    video.removeAttribute("src");
    video.load();

    if (audioCtx.state !== "closed") {
      try {
        await audioCtx.close();
      } catch {
        // Ignoramos si el navegador ya cerró el contexto
      }
    }
    if (wakeLock && !wakeLock.released) {
      try {
        await wakeLock.release();
      } catch {
        // Ignoramos errores al liberar Wake Lock
      }
    }
  };

  try {
    if (audioCtx.state === "suspended") {
      await audioCtx.resume();
    }

    // Decodificamos el audio WAV para obtener duración exacta y pista estable en Android
    const arrayBuffer = await audioBlob.arrayBuffer();
    if (signal?.aborted) {
      throw new DOMException("Exportación cancelada.", "AbortError");
    }
    const audioBuffer = await audioCtx.decodeAudioData(arrayBuffer.slice(0));
    const duracionTotalSeg = Math.max(0.5, audioBuffer.duration);

    // Preparamos el video base silenciado y en bucle
    video.src = videoSrc;
    video.muted = true;
    video.loop = true;
    video.playsInline = true;
    video.preload = "auto";
    video.crossOrigin = "anonymous";
    video.load();

    await esperarVideoListo(video, signal);

    if (signal?.aborted) {
      throw new DOMException("Exportación cancelada.", "AbortError");
    }

    const { ancho, alto } = calcularDimensionesExportacion(
      video.videoWidth,
      video.videoHeight
    );
    const canvas = document.createElement("canvas");
    canvas.width = ancho;
    canvas.height = alto;
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      throw new Error("No se pudo inicializar el lienzo de video.");
    }

    // Dibujamos el primer fotograma antes de arrancar la grabación para evitar pantalla negra
    video.currentTime = 0;
    ctx.drawImage(video, 0, 0, ancho, alto);

    const streamCanvas = canvas.captureStream(FPS_EXPORTACION);
    const destinoAudio = audioCtx.createMediaStreamDestination();

    streamCombinado = new MediaStream([
      ...streamCanvas.getVideoTracks(),
      ...destinoAudio.stream.getAudioTracks(),
    ]);

    const fragmentos: Blob[] = [];
    try {
      recorder = new MediaRecorder(streamCombinado, {
        mimeType: formato.mimeType,
        videoBitsPerSecond: BITRATE_VIDEO_BPS,
        audioBitsPerSecond: BITRATE_AUDIO_BPS,
      });
    } catch {
      // Respaldo si el navegador no acepta opciones de bitrate explícitas
      recorder = new MediaRecorder(streamCombinado, {
        mimeType: formato.mimeType,
      });
    }

    const promesaBlob = new Promise<Blob>((resolve, reject) => {
      if (!recorder) {
        reject(new Error("No se pudo iniciar la grabación de video."));
        return;
      }

      recorder.ondataavailable = (evento) => {
        if (evento.data && evento.data.size > 0) {
          fragmentos.push(evento.data);
        }
      };

      recorder.onerror = () => {
        reject(new Error("Ocurrió un error al grabar el video en tu dispositivo."));
      };

      recorder.onstop = () => {
        const mimeFinal = recorder?.mimeType || formato.mimeType;
        const blobFinal = new Blob(fragmentos, { type: mimeFinal });
        if (blobFinal.size === 0) {
          reject(new Error("El video generado quedó vacío."));
          return;
        }
        resolve(blobFinal);
      };
    });

    let finalizado = false;
    const terminarGrabacion = () => {
      if (finalizado) return;
      finalizado = true;
      onProgreso?.(1);
      if (recorder && recorder.state !== "inactive") {
        recorder.stop();
      }
    };

    const alAbortar = () => {
      if (finalizado) return;
      finalizado = true;
      if (recorder && recorder.state !== "inactive") {
        recorder.stop();
      }
    };
    signal?.addEventListener("abort", alAbortar, { once: true });

    // Conectamos el buffer de audio y empezamos la reproducción sincronizada
    audioSource = audioCtx.createBufferSource();
    audioSource.buffer = audioBuffer;
    audioSource.connect(destinoAudio);
    audioSource.onended = () => {
      terminarGrabacion();
    };

    const dibujarFotograma = () => {
      if (finalizado || signal?.aborted) return;
      if (video.readyState >= 2) {
        ctx.drawImage(video, 0, 0, ancho, alto);
      }
      rafId = requestAnimationFrame(dibujarFotograma);
    };

    onProgreso?.(0);
    await video.play();
    const inicioAudioCtx = audioCtx.currentTime;
    recorder.start(250);
    audioSource.start(0);
    rafId = requestAnimationFrame(dibujarFotograma);

    intervaloProgresoId = setInterval(() => {
      if (finalizado || signal?.aborted) return;
      const transcurrido = Math.max(0, audioCtx.currentTime - inicioAudioCtx);
      onProgreso?.(Math.min(0.99, transcurrido / duracionTotalSeg));
    }, 200);

    // Respaldo por si onended no se dispara en algún WebView antiguo
    timeoutSeguridadId = setTimeout(
      terminarGrabacion,
      Math.ceil((duracionTotalSeg + 1.5) * 1000)
    );

    const blob = await promesaBlob;
    signal?.removeEventListener("abort", alAbortar);

    if (signal?.aborted) {
      throw new DOMException("Exportación cancelada.", "AbortError");
    }

    const mimeFinal = blob.type || formato.mimeType;
    const extensionFinal: "mp4" | "webm" = mimeFinal.startsWith("video/mp4")
      ? "mp4"
      : formato.extension;
    const nombreArchivo = crearNombreArchivoVideo(
      nombreDestinatario,
      extensionFinal
    );
    const archivo = new File([blob], nombreArchivo, { type: mimeFinal });

    return {
      blob,
      archivo,
      mimeType: mimeFinal,
      extension: extensionFinal,
      nombreArchivo,
    };
  } finally {
    await limpiarRecursos();
  }
}

/**
 * Dispara la descarga directa del video generado en el dispositivo.
 */
export function descargarVideoSaludo(video: VideoSaludoGenerado): void {
  const url = URL.createObjectURL(video.blob);
  const enlace = document.createElement("a");
  enlace.href = url;
  enlace.download = video.nombreArchivo;
  enlace.style.display = "none";
  document.body.appendChild(enlace);
  enlace.click();
  document.body.removeChild(enlace);

  setTimeout(() => {
    URL.revokeObjectURL(url);
  }, 5000);
}

/**
 * Verifica si el navegador permite compartir el archivo de video con la hoja nativa
 * (por ejemplo, directamente hacia WhatsApp en Android).
 */
export function puedeCompartirVideoArchivo(archivo: File): boolean {
  if (
    typeof navigator === "undefined" ||
    typeof navigator.share !== "function" ||
    typeof navigator.canShare !== "function"
  ) {
    return false;
  }
  try {
    return navigator.canShare({ files: [archivo] });
  } catch {
    return false;
  }
}

/**
 * Comparte el archivo de video usando la hoja nativa del dispositivo (WhatsApp, etc.).
 * Si el navegador no soporta compartir archivos, devuelve "no_soportado".
 */
export async function compartirVideoSaludo(
  video: VideoSaludoGenerado,
  nombreDestinatario: string
): Promise<"compartido" | "cancelado" | "no_soportado"> {
  if (!puedeCompartirVideoArchivo(video.archivo)) {
    return "no_soportado";
  }

  try {
    await navigator.share({
      files: [video.archivo],
      title: `Saludo de Papá Noel para ${nombreDestinatario}`,
      text: `Mirá el videomensaje que Papá Noel grabó para ${nombreDestinatario} desde el Polo Norte.`,
    });
    return "compartido";
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") {
      return "cancelado";
    }
    return "no_soportado";
  }
}
