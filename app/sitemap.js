export default function sitemap() {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://vigilaiact.com";
  return [
    { url: baseUrl, lastModified: new Date("2026-03-18"), changeFrequency: "weekly", priority: 1 },
    { url: `${baseUrl}/scanner`, lastModified: new Date("2026-03-18"), changeFrequency: "weekly", priority: 0.9 },
    { url: `${baseUrl}/privacy`, lastModified: new Date("2026-03-18"), changeFrequency: "monthly", priority: 0.3 },
    { url: `${baseUrl}/terms`, lastModified: new Date("2026-03-18"), changeFrequency: "monthly", priority: 0.3 },
    { url: `${baseUrl}/cookies`, lastModified: new Date("2026-03-18"), changeFrequency: "monthly", priority: 0.3 },
    { url: `${baseUrl}/dashboard`, lastModified: new Date("2026-03-18"), changeFrequency: "weekly", priority: 0.5 },
    { url: `${baseUrl}/sign-in`, lastModified: new Date("2026-03-18"), changeFrequency: "monthly", priority: 0.2 },
  ];
}
