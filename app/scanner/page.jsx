import Scanner from "@/components/Scanner";
import { breadcrumbSchema } from "@/lib/breadcrumb";

export const metadata = {
  title: "EU AI Act Compliance Scanner — Free Risk Classification",
  description: "Free EU AI Act compliance scanner. Classify your AI systems under Annex III in 5 minutes, get risk tiers, readiness score, and a prioritised action list. No signup required.",
  alternates: { canonical: "https://www.vigilaiact.com/scanner" },
};

const schema = breadcrumbSchema([
  { name: "Home", url: "https://www.vigilaiact.com" },
  { name: "Compliance Scanner", url: "https://www.vigilaiact.com/scanner" },
]);

export default function Page() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
      />
      <Scanner />
    </>
  );
}
