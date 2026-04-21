import Privacy from "@/components/Privacy";
import { breadcrumbSchema } from "@/lib/breadcrumb";

export const metadata = {
  title: "Privacy Policy",
  description: "Vigil AI privacy policy. How we collect, use, and protect your data under GDPR and Swiss data protection law.",
  alternates: { canonical: "https://www.vigilaiact.com/privacy" },
};

const schema = breadcrumbSchema([
  { name: "Home", url: "https://www.vigilaiact.com" },
  { name: "Privacy Policy", url: "https://www.vigilaiact.com/privacy" },
]);

export default function Page() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
      />
      <Privacy />
    </>
  );
}
