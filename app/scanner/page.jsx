import Scanner from "@/components/Scanner";

export const metadata = {
  title: "AI Act Compliance Scanner — Free Risk Classification",
  description: "Classify your AI systems under the EU AI Act. Enter your company details, select your AI systems, and get instant risk classification with compliance gaps and priority actions.",
  alternates: { canonical: "https://www.vigilaiact.com/scanner" },
};

export default function Page() {
  return <Scanner />;
}
