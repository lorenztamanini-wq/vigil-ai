import Cookies from "@/components/Cookies";
import { breadcrumbSchema } from "@/lib/breadcrumb";

export const metadata = {
  title: "Cookie Policy",
  description: "Vigil AI cookie policy. How we use cookies and your choices for managing them.",
  alternates: { canonical: "https://www.vigilaiact.com/cookies" },
};

const schema = breadcrumbSchema([
  { name: "Home", url: "https://www.vigilaiact.com" },
  { name: "Cookie Policy", url: "https://www.vigilaiact.com/cookies" },
]);

export default function Page() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
      />
      <Cookies />
    </>
  );
}
