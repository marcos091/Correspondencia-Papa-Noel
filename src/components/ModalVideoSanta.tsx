"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  compartirVideoSaludo,
  descargarVideoSaludo,
  generarVideoSaludo,
  soportaExportacionVideo,
  type VideoSaludoGenerado,
} from "@/lib/exportarVideoSanta";
import type { RegistroCarta } from "@/lib/santa";

interface ModalVideoSantaProps {
  postal: RegistroCarta;
  onCerrar: () => void;
}

type EstadoReproduccion =
  | "cargando"
  | "reproduciendo"
  | "pausado"
  | "finalizado"
  | "error";

type EstadoExportacion = "inactivo" | "generando" | "listo" | "error";

type ModoAudio = "ia" | "navegador";

const RUTA_VIDEO_SANTA = "/videos/santa-mensaje.mp4";

interface SegmentoTexto {
  texto: string;
  inicioProporcional: number;
  finProporcional: number;
}

// Caché de sesión en cliente para evitar regenerar el audio si el usuario vuelve a abrir la misma postal
const cacheAudiosCliente = new Map<string, Blob>();

/**
 * Divide la respuesta en bloques y calcula su peso proporcional para sincronizar
 * el resaltado del texto con el avance del audio.
 */
function calcularSegmentosTexto(respuesta: string): SegmentoTexto[] {
  const bloques = respuesta
    .split(/\n+/)
    .map((linea) => linea.trim())
    .filter(Boolean);

  if (bloques.length === 0) return [];

  const totalCaracteres = bloques.reduce((acc, b) => acc + b.length, 0) || 1;
  let acumulado = 0;

  return bloques.map((texto) => {
    const inicioProporcional = acumulado / totalCaracteres;
    acumulado += texto.length;
    const finProporcional = acumulado / totalCaracteres;
    return { texto, inicioProporcional, finProporcional };
  });
}

function formatearSegundos(segundos: number): string {
  if (!Number.isFinite(segundos) || segundos < 0) return "0:00";
  const enteros = Math.floor(segundos);
  const mins = Math.floor(enteros / 60);
  const segs = enteros % 60;
  return `${mins}:${segs.toString().padStart(2, "0")}`;
}

function formatearMegabytes(bytes: number): string {
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

/**
 * Selecciona una voz en español (preferentemente grave/masculina) cuando se usa
 * el respaldo de SpeechSynthesis del navegador.
 */
function elegirVozEspanol(voces: SpeechSynthesisVoice[]): SpeechSynthesisVoice | null {
  const enEspanol = voces.filter((v) => v.lang.toLowerCase().startsWith("es"));
  if (enEspanol.length === 0) return null;

  const preferida = enEspanol.find((v) =>
    /(pablo|raul|raúl|jorge|diego|carlos|tomas|tomás|alonso|male|hombre|google español)/i.test(
      v.name
    )
  );
  return preferida ?? enEspanol[0];
}

/**
 * Modal interactivo que muestra el video de Papá Noel junto a la chimenea
 * leyendo en voz alta la respuesta personalizada de la postal.
 */
export function ModalVideoSanta({ postal, onCerrar }: ModalVideoSantaProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const urlAudioRef = useRef<string | null>(null);
  const blobAudioRef = useRef<Blob | null>(null);
  const exportacionAbortRef = useRef<AbortController | null>(null);
  const canceladoRef = useRef(false);

  const [estado, setEstado] = useState<EstadoReproduccion>("cargando");
  const [modoAudio, setModoAudio] = useState<ModoAudio>("ia");
  const [silenciado, setSilenciado] = useState(false);
  const [tiempoActual, setTiempoActual] = useState(0);
  const [duracion, setDuracion] = useState(0);
  const [indiceNavegador, setIndiceNavegador] = useState(0);
  const [mensajeEstado, setMensajeEstado] = useState<string | null>(null);

  const [soportaExportacion, setSoportaExportacion] = useState(false);
  const [estadoExportacion, setEstadoExportacion] =
    useState<EstadoExportacion>("inactivo");
  const [progresoExportacion, setProgresoExportacion] = useState(0);
  const [videoExportado, setVideoExportado] =
    useState<VideoSaludoGenerado | null>(null);
  const [errorExportacion, setErrorExportacion] = useState<string | null>(null);
  const [avisoCompartir, setAvisoCompartir] = useState<string | null>(null);

  // Detectamos soporte solo en el cliente para evitar diferencias de hidratación SSR
  useEffect(() => {
    setSoportaExportacion(soportaExportacionVideo());
  }, []);

  const segmentos = useMemo(
    () => calcularSegmentosTexto(postal.respuesta),
    [postal.respuesta]
  );

  const progreso = useMemo(() => {
    if (modoAudio === "navegador") {
      if (segmentos.length <= 1) return estado === "finalizado" ? 1 : 0.2;
      return Math.min(1, (indiceNavegador + 1) / segmentos.length);
    }
    if (duracion <= 0) return 0;
    return Math.min(1, Math.max(0, tiempoActual / duracion));
  }, [duracion, estado, indiceNavegador, modoAudio, segmentos.length, tiempoActual]);

  const indiceSegmentoActivo = useMemo(() => {
    if (segmentos.length === 0) return -1;
    if (modoAudio === "navegador") return Math.min(indiceNavegador, segmentos.length - 1);
    const encontrado = segmentos.findIndex(
      (s) => progreso >= s.inicioProporcional && progreso <= s.finProporcional
    );
    return encontrado >= 0 ? encontrado : segmentos.length - 1;
  }, [indiceNavegador, modoAudio, progreso, segmentos]);

  const detenerTodo = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    if (videoRef.current) {
      videoRef.current.pause();
    }
  }, []);

  const sincronizarVideo = useCallback((reproducir: boolean) => {
    const video = videoRef.current;
    if (!video) return;
    if (reproducir) {
      void video.play().catch(() => {
        // Ignoramos errores de autoplay si el video aún no terminó de cargar
      });
    } else {
      video.pause();
    }
  }, []);

  const iniciarVozNavegador = useCallback(
    (textoCompleto: string) => {
      if (typeof window === "undefined" || !("speechSynthesis" in window)) {
        setEstado("error");
        setMensajeEstado(
          "Tu navegador no admite reproducción de voz automática. Podés leer la postal mientras ves a Papá Noel."
        );
        return;
      }

      window.speechSynthesis.cancel();
      setModoAudio("navegador");
      setIndiceNavegador(0);
      setMensajeEstado("Reproduciendo con la voz local de tu navegador.");

      const lineas = textoCompleto
        .split(/\n+/)
        .map((l) => l.trim())
        .filter(Boolean);

      if (lineas.length === 0) {
        setEstado("finalizado");
        return;
      }

      const voces = window.speechSynthesis.getVoices();
      const voz = elegirVozEspanol(voces);

      let indiceActual = 0;
      const hablarSiguiente = () => {
        if (canceladoRef.current) return;
        if (indiceActual >= lineas.length) {
          setEstado("finalizado");
          sincronizarVideo(false);
          return;
        }

        setIndiceNavegador(indiceActual);
        const utterance = new SpeechSynthesisUtterance(lineas[indiceActual]);
        utterance.lang = voz?.lang ?? "es-AR";
        if (voz) utterance.voice = voz;
        utterance.pitch = 0.82;
        utterance.rate = 0.94;
        utterance.volume = silenciado ? 0 : 1;

        utterance.onstart = () => {
          if (canceladoRef.current) return;
          setEstado("reproduciendo");
          sincronizarVideo(true);
        };
        utterance.onend = () => {
          if (canceladoRef.current) return;
          indiceActual += 1;
          hablarSiguiente();
        };
        utterance.onerror = () => {
          if (canceladoRef.current) return;
          setEstado("error");
          sincronizarVideo(false);
        };

        window.speechSynthesis.speak(utterance);
      };

      hablarSiguiente();
    },
    [silenciado, sincronizarVideo]
  );

  // Cargar y reproducir la voz de Papá Noel al abrir el modal
  useEffect(() => {
    canceladoRef.current = false;
    const controlador = new AbortController();

    async function cargarVoz() {
      setEstado("cargando");
      setMensajeEstado(null);
      setTiempoActual(0);
      setDuracion(0);
      setEstadoExportacion("inactivo");
      setProgresoExportacion(0);
      setVideoExportado(null);
      setErrorExportacion(null);
      setAvisoCompartir(null);
      blobAudioRef.current = null;

      const claveCache = `${postal.id}:${postal.respuesta}`;
      let blobAudio = cacheAudiosCliente.get(claveCache);

      if (!blobAudio) {
        try {
          const respuesta = await fetch("/api/carta/voz", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              id: postal.id,
              texto: postal.respuesta,
            }),
            signal: controlador.signal,
          });

          if (!respuesta.ok) {
            throw new Error(`HTTP ${respuesta.status}`);
          }

          blobAudio = await respuesta.blob();
          if (blobAudio.size === 0) {
            throw new Error("Audio vacío");
          }
          cacheAudiosCliente.set(claveCache, blobAudio);
        } catch (error) {
          if (canceladoRef.current) return;
          if (error instanceof DOMException && error.name === "AbortError") return;
          iniciarVozNavegador(postal.respuesta);
          return;
        }
      }

      if (canceladoRef.current) return;

      blobAudioRef.current = blobAudio;

      if (urlAudioRef.current) {
        URL.revokeObjectURL(urlAudioRef.current);
      }
      const nuevaUrl = URL.createObjectURL(blobAudio);
      urlAudioRef.current = nuevaUrl;

      const audio = audioRef.current;
      if (!audio) return;

      setModoAudio("ia");
      audio.src = nuevaUrl;
      audio.muted = silenciado;
      audio.currentTime = 0;

      try {
        await audio.play();
        if (!canceladoRef.current) {
          setEstado("reproduciendo");
          sincronizarVideo(true);
        }
      } catch {
        if (!canceladoRef.current) {
          setEstado("pausado");
          sincronizarVideo(false);
        }
      }
    }

    void cargarVoz();

    return () => {
      canceladoRef.current = true;
      controlador.abort();
      exportacionAbortRef.current?.abort();
      exportacionAbortRef.current = null;
      detenerTodo();
      if (urlAudioRef.current) {
        URL.revokeObjectURL(urlAudioRef.current);
        urlAudioRef.current = null;
      }
    };
    // Solo recargamos la síntesis cuando cambia la postal seleccionada
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [postal.id, postal.respuesta]);

  // Cerrar modal con la tecla Escape
  useEffect(() => {
    function alPresionarTecla(evento: KeyboardEvent) {
      if (evento.key === "Escape") {
        onCerrar();
      }
    }
    window.addEventListener("keydown", alPresionarTecla);
    return () => window.removeEventListener("keydown", alPresionarTecla);
  }, [onCerrar]);

  function manejarAlternarReproduccion() {
    if (modoAudio === "navegador") {
      if (estado === "reproduciendo") {
        window.speechSynthesis.pause();
        setEstado("pausado");
        sincronizarVideo(false);
      } else if (estado === "pausado") {
        window.speechSynthesis.resume();
        setEstado("reproduciendo");
        sincronizarVideo(true);
      } else {
        iniciarVozNavegador(postal.respuesta);
      }
      return;
    }

    const audio = audioRef.current;
    if (!audio) return;

    if (estado === "reproduciendo") {
      audio.pause();
      setEstado("pausado");
      sincronizarVideo(false);
    } else {
      if (estado === "finalizado") {
        audio.currentTime = 0;
      }
      void audio.play().then(() => {
        setEstado("reproduciendo");
        sincronizarVideo(true);
      });
    }
  }

  function manejarRepetir() {
    if (modoAudio === "navegador") {
      iniciarVozNavegador(postal.respuesta);
      return;
    }
    const audio = audioRef.current;
    if (!audio) return;
    audio.currentTime = 0;
    if (videoRef.current) {
      videoRef.current.currentTime = 0;
    }
    void audio.play().then(() => {
      setEstado("reproduciendo");
      sincronizarVideo(true);
    });
  }

  function manejarAlternarSilencio() {
    const nuevoSilencio = !silenciado;
    setSilenciado(nuevoSilencio);
    if (audioRef.current) {
      audioRef.current.muted = nuevoSilencio;
    }
  }

  async function manejarGenerarVideo() {
    const blobAudio = blobAudioRef.current;
    if (!blobAudio || !soportaExportacion || modoAudio !== "ia") return;

    // Pausamos la vista previa para que el audio no se superponga al grabar
    if (audioRef.current) {
      audioRef.current.pause();
    }
    sincronizarVideo(false);
    if (estado === "reproduciendo") {
      setEstado("pausado");
    }

    if (videoExportado) {
      setEstadoExportacion("listo");
      setAvisoCompartir(null);
      return;
    }

    exportacionAbortRef.current?.abort();
    const controlador = new AbortController();
    exportacionAbortRef.current = controlador;

    setEstadoExportacion("generando");
    setProgresoExportacion(0);
    setErrorExportacion(null);
    setAvisoCompartir(null);

    try {
      const generado = await generarVideoSaludo({
        videoSrc: RUTA_VIDEO_SANTA,
        audioBlob: blobAudio,
        nombreDestinatario: postal.nombre,
        onProgreso: (valor) => {
          setProgresoExportacion(valor);
        },
        signal: controlador.signal,
      });

      if (controlador.signal.aborted || canceladoRef.current) return;
      setVideoExportado(generado);
      setProgresoExportacion(1);
      setEstadoExportacion("listo");
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") {
        if (!canceladoRef.current) {
          setEstadoExportacion("inactivo");
          setProgresoExportacion(0);
        }
        return;
      }
      if (!canceladoRef.current) {
        setEstadoExportacion("error");
        setErrorExportacion(
          error instanceof Error
            ? error.message
            : "No pudimos generar el video en tu dispositivo."
        );
      }
    } finally {
      if (exportacionAbortRef.current === controlador) {
        exportacionAbortRef.current = null;
      }
    }
  }

  function manejarCancelarExportacion() {
    exportacionAbortRef.current?.abort();
    exportacionAbortRef.current = null;
    setEstadoExportacion("inactivo");
    setProgresoExportacion(0);
  }

  function manejarDescargarVideo() {
    if (!videoExportado) return;
    setAvisoCompartir(null);
    descargarVideoSaludo(videoExportado);
  }

  async function manejarCompartirWhatsApp() {
    if (!videoExportado) return;
    setAvisoCompartir(null);

    const resultado = await compartirVideoSaludo(videoExportado, postal.nombre);
    if (resultado === "no_soportado") {
      descargarVideoSaludo(videoExportado);
      setAvisoCompartir(
        "Tu navegador no permite adjuntar el video directo desde la web. Ya lo descargamos: abrí WhatsApp y envialo desde tu galería o Descargas."
      );
    }
  }

  const mostrarBotonDescargar = soportaExportacion && modoAudio === "ia";

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="titulo-video-santa"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#040c16]/85 p-3 backdrop-blur-sm sm:p-6"
      onClick={(evento) => {
        if (evento.target === evento.currentTarget) {
          onCerrar();
        }
      }}
    >
      <div className="relative flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl border-2 border-[#ffd86b]/65 bg-[#121c26] text-[#fff9ec] shadow-[0_24px_70px_rgba(0,0,0,0.8)]">
        {/* Encabezado del reproductor */}
        <div className="flex items-center justify-between gap-3 border-b border-[#ffd86b]/25 bg-[#0c1620] px-5 py-3.5 sm:px-6">
          <div className="min-w-0">
            <p className="text-[11px] font-bold tracking-widest text-[#ffd86b] uppercase">
              Videomensaje desde el Polo Norte
            </p>
            <h2
              id="titulo-video-santa"
              className="fuente-postal truncate text-lg font-bold text-[#fff9ec] sm:text-xl"
            >
              Papá Noel lee la postal para {postal.nombre}
            </h2>
          </div>

          <button
            type="button"
            onClick={onCerrar}
            aria-label="Cerrar video de Papá Noel"
            className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#ffd86b]/40 bg-[#1a2937] text-lg font-bold text-[#fff9ec] transition hover:bg-[#9e1b24] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ffd86b]"
          >
            ✕
          </button>
        </div>

        {/* Cuerpo desplazable: video + controles + subtítulos sincronizados */}
        <div className="overflow-y-auto p-4 sm:p-6">
          {/* Marco de video de Papá Noel junto a la chimenea */}
          <div className="relative overflow-hidden rounded-2xl border-2 border-[#ffd86b]/45 bg-black shadow-xl">
            <video
              ref={videoRef}
              src={RUTA_VIDEO_SANTA}
              poster="/images/santa-chimenea.jpg"
              loop
              muted
              playsInline
              preload="auto"
              className="aspect-video w-full object-cover"
            />

            {/* Halo cálido de chimenea y viñeta cinematográfica */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-black/20"
            />

            {/* Indicador de estado sobre el video */}
            <div className="pointer-events-none absolute top-3 left-3 flex items-center gap-2 rounded-full border border-[#ffd86b]/45 bg-[#0a141f]/80 px-3 py-1 text-xs font-semibold text-[#fff9ec] backdrop-blur-xs">
              <span
                className={`h-2 w-2 rounded-full ${
                  estado === "reproduciendo"
                    ? "animate-pulse bg-[#ff5b5b]"
                    : estado === "cargando"
                      ? "animate-ping bg-[#ffd86b]"
                      : "bg-[#68d391]"
                }`}
              />
              <span>
                {estado === "cargando"
                  ? "Papá Noel está preparando su voz..."
                  : estado === "reproduciendo"
                    ? "Hablando junto a la chimenea"
                    : estado === "pausado"
                      ? "Mensaje en pausa"
                      : estado === "finalizado"
                        ? "Lectura completada"
                        : "Modo lectura visual"}
              </span>
            </div>

            {/* Overlay de carga inicial */}
            {estado === "cargando" && (
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/45 px-4 text-center backdrop-blur-[2px]">
                <div
                  aria-hidden="true"
                  className="mb-3 h-10 w-10 animate-spin rounded-full border-4 border-[#ffd86b] border-t-transparent"
                />
                <p className="fuente-postal text-base font-semibold text-[#fff9ec] sm:text-lg">
                  Papá Noel se acomoda los anteojos para leer tu carta...
                </p>
              </div>
            )}
          </div>

          {/* Elemento de audio oculto para la voz generada por IA */}
          <audio
            ref={audioRef}
            onLoadedMetadata={(e) => {
              setDuracion(e.currentTarget.duration || 0);
            }}
            onTimeUpdate={(e) => {
              setTiempoActual(e.currentTarget.currentTime || 0);
            }}
            onEnded={() => {
              setEstado("finalizado");
              sincronizarVideo(false);
            }}
            onError={() => {
              if (!canceladoRef.current && modoAudio === "ia") {
                iniciarVozNavegador(postal.respuesta);
              }
            }}
          />

          {/* Barra de progreso y controles de reproducción */}
          <div className="mt-4 rounded-2xl border border-[#ffd86b]/25 bg-[#0c1620] p-3.5 sm:p-4">
            <div className="mb-3 flex items-center gap-3 text-xs font-medium text-[#f5ebd6]/85">
              <span className="tabular-nums">
                {modoAudio === "ia" ? formatearSegundos(tiempoActual) : "En curso"}
              </span>
              <div className="h-2 flex-1 overflow-hidden rounded-full bg-[#1e2f40]">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#9e1b24] via-[#d4a843] to-[#ffd86b] transition-all duration-200"
                  style={{ width: `${Math.round(progreso * 100)}%` }}
                />
              </div>
              <span className="tabular-nums">
                {modoAudio === "ia" && duracion > 0
                  ? formatearSegundos(duracion)
                  : `${postal.ciudad}`}
              </span>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  disabled={estado === "cargando"}
                  onClick={manejarAlternarReproduccion}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[#ffd86b]/55 bg-[#9e1b24] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#7a1119] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ffd86b] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <span aria-hidden="true">
                    {estado === "reproduciendo" ? "⏸" : "▶"}
                  </span>
                  <span>
                    {estado === "reproduciendo"
                      ? "Pausar"
                      : estado === "finalizado"
                        ? "Volver a ver"
                        : "Reproducir"}
                  </span>
                </button>

                <button
                  type="button"
                  disabled={estado === "cargando"}
                  onClick={manejarRepetir}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#ffd86b]/30 bg-[#182838] px-3.5 py-2 text-sm font-semibold text-[#f5ebd6] transition hover:border-[#ffd86b]/60 hover:bg-[#203448] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ffd86b] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <span aria-hidden="true">↺</span>
                  <span>Desde el inicio</span>
                </button>

                {modoAudio === "ia" && (
                  <button
                    type="button"
                    onClick={manejarAlternarSilencio}
                    aria-label={silenciado ? "Activar sonido" : "Silenciar voz"}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#ffd86b]/30 bg-[#182838] px-3.5 py-2 text-sm font-semibold text-[#f5ebd6] transition hover:border-[#ffd86b]/60 hover:bg-[#203448] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ffd86b]"
                  >
                    <span aria-hidden="true">{silenciado ? "🔇" : "🔊"}</span>
                    <span>{silenciado ? "Silenciado" : "Voz activa"}</span>
                  </button>
                )}

                {mostrarBotonDescargar && (
                  <button
                    type="button"
                    disabled={
                      estado === "cargando" || estadoExportacion === "generando"
                    }
                    onClick={() => {
                      void manejarGenerarVideo();
                    }}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#ffd86b]/55 bg-[#164e32] px-3.5 py-2 text-sm font-semibold text-[#fff9ec] transition hover:bg-[#1e6a44] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ffd86b] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="h-4 w-4"
                    >
                      <path d="M12 3v12" />
                      <path d="m7 10 5 5 5-5" />
                      <path d="M5 21h14" />
                    </svg>
                    <span>
                      {estadoExportacion === "generando"
                        ? "Preparando..."
                        : "Descargar / Compartir"}
                    </span>
                  </button>
                )}
              </div>

              <button
                type="button"
                onClick={onCerrar}
                className="cursor-pointer rounded-xl border border-white/15 px-3.5 py-2 text-sm font-semibold text-[#f5ebd6]/85 transition hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ffd86b]"
              >
                Volver a la postal
              </button>
            </div>

            {mensajeEstado && (
              <p className="mt-2.5 text-xs text-[#ffd86b]/85">{mensajeEstado}</p>
            )}

            {estado !== "cargando" && !mostrarBotonDescargar && (
              <p className="mt-2 text-xs text-[#f5ebd6]/75">
                {modoAudio !== "ia"
                  ? "Para descargar o compartir por WhatsApp se necesita la voz de Papá Noel del servidor."
                  : "Tu navegador actual no admite exportar el video desde la web. Probá abrirlo en Chrome."}
              </p>
            )}

            {/* Progreso de exportación local del video */}
            {mostrarBotonDescargar && estadoExportacion === "generando" && (
              <div
                role="status"
                aria-live="polite"
                className="mt-3 rounded-xl border border-[#ffd86b]/35 bg-[#132231] p-3"
              >
                <div className="mb-1.5 flex items-center justify-between gap-2 text-xs">
                  <span className="font-semibold text-[#ffd86b]">
                    Preparando tu video… mantené esta pantalla abierta
                  </span>
                  <span className="tabular-nums font-bold text-[#fff9ec]">
                    {Math.round(progresoExportacion * 100)}%
                  </span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#0a141f]">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#1e6a44] via-[#d4a843] to-[#ffd86b] transition-all duration-200"
                    style={{ width: `${Math.round(progresoExportacion * 100)}%` }}
                  />
                </div>
                <div className="mt-2 flex items-center justify-between gap-2">
                  <p className="text-[11px] text-[#f5ebd6]/75">
                    Se genera en tu celular sin consumir datos extra.
                  </p>
                  <button
                    type="button"
                    onClick={manejarCancelarExportacion}
                    className="cursor-pointer text-xs font-semibold text-[#f5ebd6]/85 underline decoration-[#f5ebd6]/40 underline-offset-2 hover:text-white"
                  >
                    Cancelar
                  </button>
                </div>
              </div>
            )}

            {/* Acciones una vez generado el archivo de video */}
            {mostrarBotonDescargar &&
              estadoExportacion === "listo" &&
              videoExportado && (
                <div className="mt-3 rounded-xl border border-[#68d391]/40 bg-[#10261c] p-3.5">
                  <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
                    <p className="text-xs font-bold text-[#9ae6b4] sm:text-sm">
                      ¡Tu video está listo! (.{videoExportado.extension} ·{" "}
                      {formatearMegabytes(videoExportado.blob.size)})
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={manejarDescargarVideo}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#ffd86b]/55 bg-[#9e1b24] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#7a1119] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ffd86b]"
                    >
                      <svg
                        aria-hidden="true"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="h-4 w-4"
                      >
                        <path d="M12 3v12" />
                        <path d="m7 10 5 5 5-5" />
                        <path d="M5 21h14" />
                      </svg>
                      <span>Descargar .{videoExportado.extension}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        void manejarCompartirWhatsApp();
                      }}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#68d391]/50 bg-[#1f8a4c] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#19703d] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ffd86b]"
                    >
                      <svg
                        aria-hidden="true"
                        viewBox="0 0 24 24"
                        fill="currentColor"
                        className="h-4 w-4"
                      >
                        <path d="M20.52 3.48A11.86 11.86 0 0 0 12.06 0C5.47 0 .1 5.36.1 11.95c0 2.1.55 4.16 1.6 5.97L0 24l6.26-1.64a11.9 11.9 0 0 0 5.8 1.48h.01c6.59 0 11.95-5.36 11.95-11.95 0-3.19-1.24-6.19-3.5-8.41ZM12.07 21.8h-.01a9.88 9.88 0 0 1-5.04-1.38l-.36-.21-3.71.97.99-3.62-.24-.37a9.86 9.86 0 0 1-1.51-5.24c0-5.45 4.44-9.89 9.9-9.89 2.64 0 5.13 1.03 7 2.9a9.83 9.83 0 0 1 2.9 7c0 5.45-4.44 9.84-9.92 9.84Zm5.43-7.4c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.16-.17.2-.35.22-.64.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.6.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.61-.92-2.21-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.21 3.08c.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.69.63.71.23 1.36.2 1.87.12.57-.08 1.76-.72 2.01-1.41.25-.69.25-1.29.17-1.41-.07-.12-.27-.2-.57-.35Z" />
                      </svg>
                      <span>Compartir por WhatsApp</span>
                    </button>
                  </div>
                  {avisoCompartir && (
                    <p className="mt-2.5 text-xs text-[#ffd86b]">
                      {avisoCompartir}
                    </p>
                  )}
                </div>
              )}

            {/* Error durante la exportación local */}
            {mostrarBotonDescargar &&
              estadoExportacion === "error" &&
              errorExportacion && (
                <div className="mt-3 rounded-xl border border-[#ff7b7b]/45 bg-[#2d1216] px-3.5 py-2.5 text-xs text-[#ffd2d2]">
                  {errorExportacion}
                </div>
              )}
          </div>

          {/* Subtítulos / lectura sincronizada de la respuesta */}
          <div className="mt-4 rounded-2xl border border-[#c8963e]/35 bg-[#fcf6e8] p-4 text-[#231710] shadow-inner sm:p-5">
            <p className="mb-2 text-[11px] font-bold tracking-widest text-[#164e32] uppercase">
              Mensaje que está leyendo Papá Noel
            </p>
            <div className="fuente-manuscrita space-y-2 text-[20px] leading-relaxed sm:text-[22px]">
              {segmentos.map((segmento, indice) => {
                const activo = indice === indiceSegmentoActivo;
                return (
                  <p
                    key={indice}
                    className={`rounded-lg px-2 py-0.5 transition-colors duration-300 ${
                      activo
                        ? "bg-[#ffd86b]/35 font-bold text-[#231710]"
                        : "text-[#523e30]/75"
                    }`}
                  >
                    {segmento.texto}
                  </p>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
