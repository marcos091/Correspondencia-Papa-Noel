import type { NextConfig } from "next";

// Configuración de Next.js lista para despliegue en contenedor standalone (Google Cloud Run)
const nextConfig: NextConfig = {
  output: "standalone",
  // Evita que Next.js empaquete Firestore por separado en cada ruta, manteniendo una única instancia del SDK
  serverExternalPackages: ["@google-cloud/firestore"],
};

export default nextConfig;
