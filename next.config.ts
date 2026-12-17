import type { NextConfig } from "next";

// Configuración de Next.js lista para despliegue en contenedor standalone (Google Cloud Run)
const nextConfig: NextConfig = {
  output: "standalone",
};

export default nextConfig;
