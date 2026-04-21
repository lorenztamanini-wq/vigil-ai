// Helper to build BreadcrumbList JSON-LD for inner pages.
// Usage in a page.jsx:
//   import { breadcrumbSchema } from "@/lib/breadcrumb";
//   const schema = breadcrumbSchema([
//     { name: "Home", url: "https://www.vigilaiact.com" },
//     { name: "Privacy Policy", url: "https://www.vigilaiact.com/privacy" },
//   ]);

export function breadcrumbSchema(items) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      item: item.url,
    })),
  };
}
