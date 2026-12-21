import { createHash } from "node:crypto";
import { GoogleGenAI } from "@google/genai";

/**
 * Integración con Gemini TTS para sintetizar la voz de Papá Noel leyendo cada
 * respuesta de la postal. Solo debe importarse desde el servidor.
 *
 * Modos de autenticación soportados (en orden de prioridad):
 * 1. Google AI Studio (ideal para Vercel): definir `GEMINI_API_KEY`.
 * 2. Vertex AI (Cloud Run / local): definir `GOOGLE_CLOUD_PROJECT` con ADC.
 */

const GEMINI_TTS_MODEL = process.env.GEMINI_TTS_MODEL ?? "gemini-3.8-flash-tts";
const GEMINI_TTS_LOCATION =
  process.env.GEMINI_TTS_LOCATION ?? process.env.GEMINI_LOCATION ?? "global";
const VOZ_SANTA = process.env.SANTA_VOICE_NAME ?? "Charon";
const TIEMPO_MAXIMO_VOZ_MS = 30_000;
const MAXIMO_AUDIOS_EN_CACHE = 30;

export interface AudioVozSanta {
  buffer: Buffer;
  mimeType: string;
}

const globalParaCacheVoz = globalThis as typeof globalThis & {
  __cacheVozSanta?: Map<string, AudioVozSanta>;
};

function obtenerCacheVoz(): Map<string, AudioVozSanta> {
  if (!globalParaCacheVoz.__cacheVozSanta) {
    globalParaCacheVoz.__cacheVozSanta = new Map();
  }
  return globalParaCacheVoz.__cacheVozSanta;
}

function guardarEnCache(clave: string, audio: AudioVozSanta): void {
  const cache = obtenerCacheVoz();
  if (cache.has(clave)) {
    cache.delete(clave);
  }
  cache.set(clave, audio);
  while (cache.size > MAXIMO_AUDIOS_EN_CACHE) {
    const primeraClave = cache.keys().next().value;
    if (!primeraClave) break;
    cache.delete(primeraClave);
  }
}

/**
 * Prepara el texto de la postal para que la lectura suene natural y fluida.
 */
function prepararTextoParaLectura(texto: string): string {
  return texto
    .replace(/\r\n/g, "\n")
    .replace(/\n{2,}/g, "\n")
    .replace(/Papá Noel,\s*Polo Norte\.?$/im, "Papá Noel, desde el Polo Norte.")
    .trim();
}

/**
 * Extrae la frecuencia de muestreo desde un mimeType como "audio/L16;codec=pcm;rate=24000".
 */
function extraerFrecuenciaMuestreo(mimeType: string): number {
  const coincidencia = /rate=(\d+)/i.exec(mimeType);
  const valor = coincidencia ? Number.parseInt(coincidencia[1], 10) : 24_000;
  return Number.isFinite(valor) && valor >= 8_000 && valor <= 96_000
    ? valor
    : 24_000;
}

/**
 * Envuelve muestras PCM lineal de 16 bits mono en un contenedor WAV estándar (44 bytes de cabecera).
 */
function envolverPcmEnWav(pcm: Buffer, sampleRate: number): Buffer {
  const canales = 1;
  const bitsPorMuestra = 16;
  const byteRate = (sampleRate * canales * bitsPorMuestra) / 8;
  const blockAlign = (canales * bitsPorMuestra) / 8;

  const cabecera = Buffer.alloc(44);
  cabecera.write("RIFF", 0, "ascii");
  cabecera.writeUInt32LE(36 + pcm.length, 4);
  cabecera.write("WAVE", 8, "ascii");
  cabecera.write("fmt ", 12, "ascii");
  cabecera.writeUInt32LE(16, 16); // Tamaño del subchunk PCM
  cabecera.writeUInt16LE(1, 20); // Formato PCM sin compresión
  cabecera.writeUInt16LE(canales, 22);
  cabecera.writeUInt32LE(sampleRate, 24);
  cabecera.writeUInt32LE(byteRate, 28);
  cabecera.writeUInt16LE(blockAlign, 32);
  cabecera.writeUInt16LE(bitsPorMuestra, 34);
  cabecera.write("data", 36, "ascii");
  cabecera.writeUInt32LE(pcm.length, 40);

  return Buffer.concat([cabecera, pcm]);
}

/**
 * Genera el audio de Papá Noel leyendo la respuesta de una postal.
 * Devuelve `null` si no hay proyecto configurado o si falla la síntesis en el servidor,
 * permitiendo que el cliente use respaldo con síntesis de voz del navegador.
 */
export async function generarVozSanta(
  textoRespuesta: string
): Promise<AudioVozSanta | null> {
  const textoLimpio = prepararTextoParaLectura(textoRespuesta);
  if (!textoLimpio) return null;

  const claveCache = createHash("sha256")
    .update(`${GEMINI_TTS_MODEL}:${VOZ_SANTA}:${textoLimpio}`)
    .digest("hex");

  const cache = obtenerCacheVoz();
  const existente = cache.get(claveCache);
  if (existente) {
    // Renovamos su posición LRU
    cache.delete(claveCache);
    cache.set(claveCache, existente);
    return existente;
  }

  const apiKey = process.env.GEMINI_API_KEY?.trim();
  const proyecto = process.env.GOOGLE_CLOUD_PROJECT?.trim();
  if (!apiKey && !proyecto) {
    console.warn(
      "No se configuró GEMINI_API_KEY ni GOOGLE_CLOUD_PROJECT; no se puede generar voz en servidor."
    );
    return null;
  }

  const controlador = new AbortController();
  const temporizador = setTimeout(() => controlador.abort(), TIEMPO_MAXIMO_VOZ_MS);

  try {
    // Gemini TTS (speechConfig) requiere la API v1beta en Google AI Studio
    const ai = apiKey
      ? new GoogleGenAI({ apiKey, apiVersion: "v1beta" })
      : new GoogleGenAI({
          vertexai: true,
          project: proyecto,
          location: GEMINI_TTS_LOCATION,
        });

    const promptLectura =
      "Lee en voz alta el siguiente mensaje navideño en español con una voz grave, cálida, paternal, alegre y entrañable de Papá Noel (Santa Claus) junto a la chimenea, con pausas naturales y entonación festiva. Lee únicamente el texto del mensaje sin agregar comentarios:\n\n" +
      textoLimpio;

    const respuesta = await ai.models.generateContent({
      model: GEMINI_TTS_MODEL,
      contents: promptLectura,
      config: {
        responseModalities: ["AUDIO"],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: {
              voiceName: VOZ_SANTA,
            },
          },
        },
        abortSignal: controlador.signal,
      },
    });

    const partes = respuesta.candidates?.[0]?.content?.parts ?? [];
    const fragmentos: Buffer[] = [];
    let mimeOriginal = "audio/L16;codec=pcm;rate=24000";

    for (const parte of partes) {
      if (parte.inlineData?.data) {
        fragmentos.push(Buffer.from(parte.inlineData.data, "base64"));
        if (parte.inlineData.mimeType) {
          mimeOriginal = parte.inlineData.mimeType;
        }
      }
    }

    if (fragmentos.length === 0) {
      console.warn("Gemini TTS respondió sin datos de audio.");
      return null;
    }

    const bytesBrutos = Buffer.concat(fragmentos);
    // Evita duplicar la cabecera WAV si el modelo ya devuelve audio en formato RIFF/WAV
    const yaEsWav =
      bytesBrutos.length >= 4 &&
      bytesBrutos.subarray(0, 4).toString("ascii") === "RIFF";
    const esPcmBruto =
      !yaEsWav &&
      (/audio\/l16|audio\/pcm/i.test(mimeOriginal) ||
        !/wav|mpeg|mp3|ogg|webm/i.test(mimeOriginal));

    const resultado: AudioVozSanta = esPcmBruto
      ? {
          buffer: envolverPcmEnWav(
            bytesBrutos,
            extraerFrecuenciaMuestreo(mimeOriginal)
          ),
          mimeType: "audio/wav",
        }
      : {
          buffer: bytesBrutos,
          mimeType: yaEsWav ? "audio/wav" : mimeOriginal,
        };

    guardarEnCache(claveCache, resultado);
    return resultado;
  } catch (error) {
    console.error("Error sintetizando la voz de Papá Noel:", error);
    return null;
  } finally {
    clearTimeout(temporizador);
  }
}
