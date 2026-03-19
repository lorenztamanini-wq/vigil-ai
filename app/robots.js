export default function robots() {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://vigilaiact.com";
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
