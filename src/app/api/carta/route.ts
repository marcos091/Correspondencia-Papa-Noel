import { NextResponse } from "next/server";
import { guardarCarta, obtenerCartasRecientes } from "@/lib/almacenCartas";
import { guardarCartaEnFirestore } from "@/lib/firestore";
import { guardarCartaEnNeon, neonConfigurado } from "@/lib/neon";
import {
  generarRespuesta,
  LIMITE_CARACTERES_CARTA,
  type RegistroCarta,
} from "@/lib/santa";

import { generarRespuestaConGemini } from "@/lib/gemini";
// Asegura ejecución dinámica en cada solicitud para leer/escribir la memoria del servidor
export const dynamic = "force-dynamic";

interface CuerpoSolicitud {
  nombre?: unknown;
  ciudad?: unknown;
  carta?: unknown;
}

/**
 * Normaliza y valida los campos enviados en el formulario de la carta.
 */
function validarCampos(cuerpo: CuerpoSolicitud):
  | { valido: true; datos: { nombre: string; ciudad: string; carta: string } }
  | { valido: false; error: string } {
  const nombre = typeof cuerpo.nombre === "string" ? cuerpo.nombre.trim() : "";
  const ciudad = typeof cuerpo.ciudad === "string" ? cuerpo.ciudad.trim() : "";
  const carta = typeof cuerpo.carta === "string" ? cuerpo.carta.trim() : "";

  if (!nombre || !ciudad || !carta) {
    return {
      valido: false,
      error:
        "Por favor completá tu nombre, tu ciudad y tu carta para Papá Noel antes de enviarla.",
    };
  }

  if (carta.length > LIMITE_CARACTERES_CARTA) {
    return {
      valido: false,
      error: `Tu carta no puede superar los ${LIMITE_CARACTERES_CARTA} caracteres.`,
    };
  }

  return {
    valido: true,
    datos: { nombre, ciudad, carta },
  };
}

/**
 * GET /api/carta
 * Devuelve la lista de cartas recientes almacenadas en memoria del servidor.
 */
export async function GET() {
  const cartas = obtenerCartasRecientes();
  return NextResponse.json(
    { cartas },
    {
      status: 200,
      headers: {
        "Cache-Control": "no-store",
      },
    }
  );
}

/**
 * POST /api/carta
 * Valida la carta, genera la respuesta de Papá Noel, la guarda en memoria y la devuelve.
 */
export async function POST(request: Request) {
  let cuerpo: CuerpoSolicitud;

  try {
    cuerpo = (await request.json()) as CuerpoSolicitud;
  } catch {
    return NextResponse.json(
      { error: "El formato de la solicitud no es válido." },
      { status: 400 }
    );
  }

  if (!cuerpo || typeof cuerpo !== "object") {
    return NextResponse.json(
      { error: "No se recibieron datos para procesar la carta." },
      { status: 400 }
    );
  }

  const validacion = validarCampos(cuerpo);
  if (!validacion.valido) {
    return NextResponse.json({ error: validacion.error }, { status: 400 });
  }

  const { nombre, ciudad, carta } = validacion.datos;
  const respuesta =
    (await generarRespuestaConGemini({ nombre, ciudad, carta })) ??
    generarRespuesta({ nombre, ciudad, carta });

  let idCarta: string = crypto.randomUUID();
  if (neonConfigurado()) {
    try {
      idCarta = await guardarCartaEnNeon({
        nombre,
        ciudad,
        carta,
        respuesta,
      });
    } catch (error) {
      // No bloqueamos la respuesta de Papá Noel si falla la persistencia en Neon
      console.error("Error al guardar la carta en Neon:", error);
    }
  } else if (process.env.GOOGLE_CLOUD_PROJECT?.trim()) {
    try {
      idCarta = await guardarCartaEnFirestore({
        nombre,
        ciudad,
        carta,
        respuesta,
      });
    } catch (error) {
      // No bloqueamos la respuesta de Papá Noel si falla la persistencia en Firestore
      console.error("Error al guardar la carta en Firestore:", error);
    }
  }

  const registro: RegistroCarta = {
    id: idCarta,
    nombre,
    ciudad,
    carta,
    respuesta,
    createdAt: new Date().toISOString(),
  };

  guardarCarta(registro);

  return NextResponse.json(
    {
      carta: registro,
      respuesta,
    },
    { status: 201 }
  );
}
