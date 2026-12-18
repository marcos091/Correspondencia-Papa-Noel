import { NextResponse } from "next/server";
import { obtenerCartasRecientes } from "@/lib/almacenCartas";
import { generarVozSanta } from "@/lib/vozSanta";

export const dynamic = "force-dynamic";

const LIMITE_CARACTERES_VOZ = 2500;

interface CuerpoVoz {
  id?: unknown;
  texto?: unknown;
}

/**
 * POST /api/carta/voz
 * Genera el audio con voz de Papá Noel leyendo la respuesta de una postal.
 */
export async function POST(request: Request) {
  let cuerpo: CuerpoVoz;

  try {
    cuerpo = (await request.json()) as CuerpoVoz;
  } catch {
    return NextResponse.json(
      { error: "El formato de la solicitud no es válido." },
      { status: 400 }
    );
  }

  let texto = typeof cuerpo?.texto === "string" ? cuerpo.texto.trim() : "";
  const id = typeof cuerpo?.id === "string" ? cuerpo.id.trim() : "";

  // Si llega un ID válido en memoria, priorizamos la respuesta oficial guardada
  if (!texto && id) {
    const encontrada = obtenerCartasRecientes().find((item) => item.id === id);
    if (encontrada) {
      texto = encontrada.respuesta;
    }
  }

  if (!texto) {
    return NextResponse.json(
      { error: "Falta el texto de la respuesta para generar la voz de Papá Noel." },
      { status: 400 }
    );
  }

  if (texto.length > LIMITE_CARACTERES_VOZ) {
    return NextResponse.json(
      { error: "El mensaje excede el límite permitido para lectura en voz." },
      { status: 400 }
    );
  }

  const audio = await generarVozSanta(texto);
  if (!audio) {
    return NextResponse.json(
      { error: "No pudimos generar el audio de Papá Noel en este momento." },
      { status: 503 }
    );
  }

  return new NextResponse(new Uint8Array(audio.buffer), {
    status: 200,
    headers: {
      "Content-Type": audio.mimeType,
      "Content-Length": String(audio.buffer.byteLength),
      "Cache-Control": "private, max-age=3600",
    },
  });
}
