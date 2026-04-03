import Cookies from "@/components/Cookies";

export const metadata = {
  title: "Cookie Policy",
  description: "Vigil AI cookie policy. How we use cookies and your choices for managing them.",
  alternates: { canonical: "https://www.vigilaiact.com/cookies" },
};

export default function Page() {
  return <Cookies />;
}
