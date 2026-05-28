/** @type {import('next').NextConfig} */
function apiUpstreamBase() {
  const url =
    process.env.API_URL?.trim() ||
    process.env.NEXT_PUBLIC_API_URL?.trim() ||
    "http://127.0.0.1:5000";
  return url.replace(/\/$/, "");
}

const nextConfig = {
  reactStrictMode: true,
  output: process.env.DOCKER_BUILD ? "standalone" : undefined,
  // Vercel expects the default ".next" output unless project settings override it.
  // Keep ".dist" for local workflows to avoid churn with existing local caches.
  // Docker production images use the default `.next` output (see Frontend/Dockerfile).
  distDir: process.env.VERCEL || process.env.DOCKER_BUILD ? ".next" : ".dist",
  transpilePackages: ["jspdf", "jspdf-autotable"],
  async rewrites() {
    const base = apiUpstreamBase();
    return [
      // Internal route segment is /workspace; public URLs stay /app/*
      {
        source: "/app/:path*",
        destination: "/workspace/:path*",
      },
      // Local dev: browser calls same-origin `/hrm-backend/...` → Kestrel
      {
        source: "/hrm-backend/:path*",
        destination: `${base}/:path*`,
      },
      // Production / Vercel: `/api/*` and static uploads proxied to backend
      {
        source: "/api/:path*",
        destination: `${base}/api/:path*`,
      },
      {
        source: "/uploads/:path*",
        destination: `${base}/uploads/:path*`,
      },
    ];
  },
  async redirects() {
    return [
      { source: "/login", destination: "/", permanent: false },
      { source: "/app", destination: "/app/dashboard", permanent: false },
      { source: "/dashboard", destination: "/app/dashboard", permanent: false },
      { source: "/people", destination: "/app/people", permanent: false },
      { source: "/people/audit-trail", destination: "/app/people/audit-trail", permanent: false },
      { source: "/employee-profile", destination: "/app/employee-profile", permanent: false },
      { source: "/recruitment", destination: "/app/recruitment", permanent: false },
      { source: "/onboarding", destination: "/app/onboarding", permanent: false },
      { source: "/leave", destination: "/app/leave", permanent: false },
      { source: "/attendance", destination: "/app/attendance", permanent: false },
      { source: "/payroll", destination: "/app/payroll", permanent: false },
      { source: "/performance", destination: "/app/performance", permanent: false },
      { source: "/learning", destination: "/app/learning", permanent: false },
      { source: "/org-structure", destination: "/app/org-structure", permanent: false },
      { source: "/org-chart", destination: "/app/org-chart", permanent: false },
      { source: "/analytics", destination: "/app/analytics", permanent: false },
      { source: "/settings", destination: "/app/settings", permanent: false },
      {
        source: "/app/audit/email-delivery-log",
        destination: "/app/email-delivery-log",
        permanent: false,
      },
      {
        source: "/app/settings/email-delivery-log",
        destination: "/app/email-delivery-log",
        permanent: false,
      },
      { source: "/billing", destination: "/app/billing", permanent: false },
    ];
  },
};

module.exports = nextConfig;
