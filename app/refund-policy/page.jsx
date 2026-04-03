import RefundPolicy from "@/components/RefundPolicy";

export const metadata = {
  title: "Refund Policy",
  description: "Vigil AI refund policy for Assessment report purchases. 14-day right of withdrawal for EU consumers.",
  alternates: { canonical: "https://www.vigilaiact.com/refund-policy" },
};

export default function Page() {
  return <RefundPolicy />;
}
