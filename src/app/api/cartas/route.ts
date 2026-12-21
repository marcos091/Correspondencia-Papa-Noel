import { NextResponse } from "next/server";
import { obtenerCartasRecientes } from "@/lib/almacenCartas";
import { obtenerCartasRecientesFirestore } from "@/lib/firestore";
import { obtenerCartasRecientesNeon, neonConfigurado } from "@/lib/neon";

// Fuerza ejecución dinámica en cada solicitud para consultar siempre datos frescos
export const dynamic = "force-dynamic";

const LIMITE_CARTAS = 20;

/**
 * GET /api/cartas
 * Devuelve las 20 cartas más recientes usando Neon Postgres (prioritario), Firestore
 * (compatibilidad con Cloud Run) o memoria local si no hay base configurada.
 * Expone únicamente `id`, `nombre`, `ciudad`, `respuesta` y `createdAt`.
 */
export async function GET() {
  try {
    const cartas = neonConfigurado()
      ? await obtenerCartasRecientesNeon(LIMITE_CARTAS)
      : process.env.GOOGLE_CLOUD_PROJECT?.trim()
        ? await obtenerCartasRecientesFirestore(LIMITE_CARTAS)
        : obtenerCartasRecientes().slice(0, LIMITE_CARTAS).map((item) => ({
            id: item.id,
            nombre: item.nombre,
            ciudad: item.ciudad,
            respuesta: item.respuesta,
            createdAt: item.createdAt,
          }));

    return NextResponse.json(
      { cartas },
      {
        status: 200,
        headers: {
          "Cache-Control": "no-store",
        },
      }
    );
  } catch (error) {
    console.error("Error al obtener las cartas recientes:", error);
    return NextResponse.json(
      {
        error: "No se pudieron cargar las cartas recientes en este momento.",
        cartas: [],
      },
      {
        status: 500,
        headers: {
          "Cache-Control": "no-store",
        },
      }
    );
  }
}
