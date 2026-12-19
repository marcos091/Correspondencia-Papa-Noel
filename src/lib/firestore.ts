import { FieldValue, Firestore, type Timestamp } from "@google-cloud/firestore";
import type { CartaReciente, DatosCarta } from "./santa";

/**
 * Cliente de Cloud Firestore exclusivo para código de servidor
 * (Route Handlers / Server Components). Nunca debe importarse desde el cliente.
 *
 * Usa Application Default Credentials (ADC) automáticamente:
 * - En local: credenciales obtenidas con `gcloud auth application-default login`.
 * - En Cloud Run: la cuenta de servicio asignada al servicio.
 */

const COLECCION_CARTAS = "cartas";
const LIMITE_CARTAS_RECIENTES = 20;

export interface DatosGuardarCarta extends DatosCarta {
  respuesta: string;
}

const globalParaFirestore = globalThis as typeof globalThis & {
  __firestoreSanta?: Firestore;
};

/**
 * Obtiene una instancia perezosa y reutilizable de Firestore para evitar
 * validar credenciales en tiempo de compilación (`next build`).
 */
function obtenerFirestore(): Firestore {
  if (!globalParaFirestore.__firestoreSanta) {
    const projectId = process.env.GOOGLE_CLOUD_PROJECT;
    globalParaFirestore.__firestoreSanta = new Firestore(
      projectId ? { projectId } : {}
    );
  }
  return globalParaFirestore.__firestoreSanta;
}

/**
 * Convierte el campo `createdAt` devuelto por Firestore a una cadena ISO 8601.
 */
function serializarCreatedAt(valor: unknown): string {
  if (
    valor &&
    typeof valor === "object" &&
    "toDate" in valor &&
    typeof (valor as Timestamp).toDate === "function"
  ) {
    return (valor as Timestamp).toDate().toISOString();
  }
  if (valor instanceof Date) {
    return valor.toISOString();
  }
  if (typeof valor === "string" && valor.trim().length > 0) {
    return valor;
  }
  return new Date().toISOString();
}

/**
 * Guarda una carta y la respuesta de Papá Noel en la colección `cartas`
 * utilizando el timestamp del servidor de Firestore.
 */
export async function guardarCartaEnFirestore(
  datos: DatosGuardarCarta
): Promise<string> {
  const db = obtenerFirestore();
  const referencia = await db.collection(COLECCION_CARTAS).add({
    nombre: datos.nombre,
    ciudad: datos.ciudad,
    carta: datos.carta,
    respuesta: datos.respuesta,
    createdAt: FieldValue.serverTimestamp(),
  });

  return referencia.id;
}

/**
 * Obtiene las cartas más recientes desde Firestore ordenadas por `createdAt`
 * descendente, proyectando únicamente los campos públicos requeridos.
 */
export async function obtenerCartasRecientesFirestore(
  limite = LIMITE_CARTAS_RECIENTES
): Promise<CartaReciente[]> {
  const db = obtenerFirestore();
  const snapshot = await db
    .collection(COLECCION_CARTAS)
    .orderBy("createdAt", "desc")
    .limit(limite)
    .select("nombre", "ciudad", "respuesta", "createdAt")
    .get();

  return snapshot.docs.map((documento) => {
    const datos = documento.data();
    return {
      id: documento.id,
      nombre: typeof datos.nombre === "string" ? datos.nombre : "",
      ciudad: typeof datos.ciudad === "string" ? datos.ciudad : "",
      respuesta: typeof datos.respuesta === "string" ? datos.respuesta : "",
      createdAt: serializarCreatedAt(datos.createdAt),
    };
  });
}
