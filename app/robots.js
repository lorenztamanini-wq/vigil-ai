export default function robots() {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://vigil-ai.eu";
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/api/", "/pdf-preview"],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
