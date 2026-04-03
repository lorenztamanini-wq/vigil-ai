export default function robots() {
  const baseUrl = "https://www.vigilaiact.com";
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
