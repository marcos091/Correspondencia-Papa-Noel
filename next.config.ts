import type { NextConfig } from "next";

// Configuración de Next.js compatible tanto con Vercel como con contenedor standalone (Cloud Run / Docker)
const nextConfig: NextConfig = {
  // En Vercel no hace falta `output: "standalone"`; se conserva para despliegues con Docker
  ...(process.env.VERCEL ? {} : { output: "standalone" }),
  // Evita que Next.js empaquete Firestore por separado en cada ruta si se usa Cloud Run
  serverExternalPackages: ["@google-cloud/firestore"],
};

export default nextConfig;
