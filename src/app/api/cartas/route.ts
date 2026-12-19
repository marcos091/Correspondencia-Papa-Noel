import { NextResponse } from "next/server";
import { obtenerCartasRecientesFirestore } from "@/lib/firestore";

// Fuerza ejecución dinámica en cada solicitud para consultar siempre datos frescos en Firestore
export const dynamic = "force-dynamic";

const LIMITE_CARTAS = 20;

/**
 * GET /api/cartas
 * Devuelve las 20 cartas más recientes almacenadas en Firestore ordenadas por `createdAt`
 * descendente, incluyendo únicamente `id`, `nombre`, `ciudad`, `respuesta` y `createdAt`.
 */
export async function GET() {
  try {
    const cartas = await obtenerCartasRecientesFirestore(LIMITE_CARTAS);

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
    console.error("Error al obtener las cartas recientes desde Firestore:", error);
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
