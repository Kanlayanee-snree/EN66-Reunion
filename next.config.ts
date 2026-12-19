import type { NextConfig } from "next";
import { fileURLToPath } from "node:url";

const nextConfig: NextConfig = {
  distDir: process.env.EN66_BUILD_DIST_DIR ?? ".next",
  outputFileTracingRoot: fileURLToPath(new URL(".", import.meta.url)),
  outputFileTracingIncludes: {
    "/api/**": ["./prisma/prod-ca-2021.crt"],
  },
  async headers() {
    return [{source:'/:path*',headers:[
      {key:'X-Content-Type-Options',value:'nosniff'},
      {key:'Referrer-Policy',value:'no-referrer'},
      {key:'X-Frame-Options',value:'DENY'},
      {key:'Content-Security-Policy',value:"frame-ancestors 'none'; base-uri 'self'; form-action 'self'; object-src 'none'"},
      {key:'Permissions-Policy',value:'camera=(), microphone=(), geolocation=()'},
    ]},{source:'/images/:path*',headers:[{key:'Cache-Control',value:'public, max-age=86400, stale-while-revalidate=604800'}]},{source:'/organizer/:path*',headers:[{key:'X-Robots-Tag',value:'noindex, nofollow'},{key:'Cache-Control',value:'no-store'}]}];
  },
  allowedDevOrigins: ["*.local", "192.168.*.*", "172.*.*.*", "10.*.*.*", ...(process.env.EN66_DEV_ORIGIN
    ? [process.env.EN66_DEV_ORIGIN]
    : []),
  ],
};
export default nextConfig;
