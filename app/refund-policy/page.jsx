import RefundPolicy from "@/components/RefundPolicy";
import { breadcrumbSchema } from "@/lib/breadcrumb";

export const metadata = {
  title: "Refund Policy",
  description: "Vigil AI refund policy for Assessment report purchases. 14-day right of withdrawal for EU consumers.",
  alternates: { canonical: "https://www.vigilaiact.com/refund-policy" },
};

const schema = breadcrumbSchema([
  { name: "Home", url: "https://www.vigilaiact.com" },
  { name: "Refund Policy", url: "https://www.vigilaiact.com/refund-policy" },
]);

export default function Page() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
      />
      <RefundPolicy />
    </>
  );
}
