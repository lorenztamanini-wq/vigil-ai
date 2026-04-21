import Terms from "@/components/Terms";
import { breadcrumbSchema } from "@/lib/breadcrumb";

export const metadata = {
  title: "Terms of Service",
  description: "Vigil AI terms of service. Terms governing the use of our EU AI Act compliance scanner and assessment reports.",
  alternates: { canonical: "https://www.vigilaiact.com/terms" },
};

const schema = breadcrumbSchema([
  { name: "Home", url: "https://www.vigilaiact.com" },
  { name: "Terms of Service", url: "https://www.vigilaiact.com/terms" },
]);

export default function Page() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
      />
      <Terms />
    </>
  );
}
