// Load .env.local with override — prevents empty shell env vars from
// shadowing .env.local values (e.g. ANTHROPIC_API_KEY set empty by CLI tools)
const fs = require("fs");
const path = require("path");
const envPath = path.join(__dirname, ".env.local");
if (fs.existsSync(envPath)) {
  for (const line of fs.readFileSync(envPath, "utf8").split("\n")) {
    if (line && !line.startsWith("#") && line.includes("=")) {
      const idx = line.indexOf("=");
      const key = line.substring(0, idx).trim();
      const val = line.substring(idx + 1).trim();
      if (val && !process.env[key]) {
        process.env[key] = val;
      }
    }
  }
}

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Allow html2pdf.js and Paddle external scripts
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          {
            key: "Content-Security-Policy",
            value: [
              "default-src 'self'",
              "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://cdnjs.cloudflare.com https://cdn.paddle.com https://sandbox-cdn.paddle.com https://buy.paddle.com https://sandbox-buy.paddle.com https://checkout-service.paddle.com https://sandbox-checkout-service.paddle.com https://*.profitwell.com https://plausible.io https://*.clerk.accounts.dev https://*.clerk.dev https://clerk.dev https://*.vigilaiact.com https://challenges.cloudflare.com https://*.clerk.com",
              "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com https://*.clerk.accounts.dev https://cdn.paddle.com https://sandbox-cdn.paddle.com https://*.paddle.com https://*.profitwell.com https://*.vigilaiact.com",
              "font-src 'self' https://fonts.gstatic.com",
              "img-src 'self' data: blob: https://img.clerk.com https://*.clerk.com https://*.clerk.dev https://*.gravatar.com https://*.paddle.com https://*.profitwell.com https://*.vigilaiact.com",
              "connect-src 'self' https://api.anthropic.com https://*.paddle.com https://checkout.paddle.com https://buy.paddle.com https://sandbox-buy.paddle.com https://checkout-service.paddle.com https://sandbox-checkout-service.paddle.com https://*.profitwell.com https://plausible.io https://*.clerk.accounts.dev https://*.clerk.dev https://clerk.dev https://api.clerk.com https://clerk-telemetry.com https://*.vigilaiact.com https://challenges.cloudflare.com https://*.clerk.com",
              "frame-src https://*.paddle.com https://checkout.paddle.com https://buy.paddle.com https://sandbox-buy.paddle.com https://checkout-service.paddle.com https://sandbox-checkout-service.paddle.com https://*.profitwell.com https://*.clerk.accounts.dev https://*.clerk.dev https://*.vigilaiact.com https://challenges.cloudflare.com https://*.clerk.com",
              "worker-src 'self' blob:",
            ].join("; "),
          },
          {
            key: "Strict-Transport-Security",
            value: "max-age=31536000; includeSubDomains; preload",
          },
          {
            key: "X-Frame-Options",
            value: "DENY",
          },
          {
            key: "X-Content-Type-Options",
            value: "nosniff",
          },
          {
            key: "Referrer-Policy",
            value: "strict-origin-when-cross-origin",
          },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
        ],
      },
    ];
  },
};

module.exports = nextConfig;
