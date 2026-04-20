export const metadata = {
  title: {
    default: "Vigil AI — EU AI Act Compliance Scanner",
    template: "%s | Vigil AI",
  },
  description:
    "AI-powered compliance scanner for the EU AI Act. Classify your AI systems and get your readiness score for free in 5 minutes.",
  metadataBase: new URL("https://vigilaiact.com"),
  icons: {
    icon: "/favicon.svg",
    shortcut: "/favicon.ico",
    apple: "/apple-touch-icon.png",
  },
  openGraph: {
    title: "Vigil AI — EU AI Act Compliance Scanner",
    description:
      "AI-powered compliance scanner for the EU AI Act. Classify your AI systems and get your readiness score for free in 5 minutes. Upgrade to a professional Assessment report for €199.",
    url: "https://vigilaiact.com",
    siteName: "Vigil AI",
    type: "website",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Vigil AI — EU AI Act Compliance Scanner",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Vigil AI — EU AI Act Compliance Scanner",
    description:
      "Free compliance scanner for the EU AI Act. Classify your AI systems and get your readiness score in 5 minutes.",
    images: ["/og-image.png"],
  },
  robots: {
    index: true,
    follow: true,
  },
  verification: {
    google: "7N40IJqnMUbDz2pXhrmBixLIwCgASbGEozw43rleA-k",
  },
  alternates: {
    canonical: "https://www.vigilaiact.com",
  },
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#050A12",
};

import { ClerkProvider } from "@clerk/nextjs";

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        {/* Google Fonts preconnect — speeds up font loading */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=DM+Sans:opsz,wght@9..40,300;9..40,400;9..40,500;9..40,600;9..40,700&family=Instrument+Serif:ital@0;1&display=swap"
          rel="stylesheet"
        />
        {/* JSON-LD Structured Data — Organization + SoftwareApplication */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@graph": [
                {
                  "@type": "Organization",
                  "name": "Vigil AI",
                  "url": "https://www.vigilaiact.com",
                  "logo": "https://www.vigilaiact.com/favicon.svg",
                  "description": "EU AI Act compliance scanner for mid-market companies",
                  "address": {
                    "@type": "PostalAddress",
                    "streetAddress": "Riva Paradiso 24 A",
                    "addressLocality": "Paradiso",
                    "postalCode": "6900",
                    "addressCountry": "CH"
                  },
                  "contactPoint": {
                    "@type": "ContactPoint",
                    "email": "vigilaiact@gmail.com",
                    "contactType": "customer service"
                  }
                },
                {
                  "@type": "SoftwareApplication",
                  "name": "Vigil AI — EU AI Act Compliance Scanner",
                  "applicationCategory": "BusinessApplication",
                  "operatingSystem": "Web",
                  "url": "https://www.vigilaiact.com/scanner",
                  "offers": [
                    {
                      "@type": "Offer",
                      "name": "Discovery Scan",
                      "price": "0",
                      "priceCurrency": "EUR",
                      "description": "Free AI Act risk classification for up to 3 systems"
                    },
                    {
                      "@type": "Offer",
                      "name": "Assessment Report",
                      "price": "199",
                      "priceCurrency": "EUR",
                      "description": "Full Annex IV deep dive, PDF report, unlimited systems"
                    }
                  ]
                }
              ]
            }),
          }}
        />
        {/* Plausible analytics — GDPR-friendly, EU-hosted.
            Only fires when vigil_consent cookie is set (handled in Analytics module). */}
        <script
          async
          src="https://plausible.io/js/pa-3phWoxdxyr-CM9QTa9osv.js"
        />
        <script
          dangerouslySetInnerHTML={{
            __html: `window.plausible=window.plausible||function(){(plausible.q=plausible.q||[]).push(arguments)},plausible.init=plausible.init||function(i){plausible.o=i||{}};plausible.init()`,
          }}
        />
      </head>
      <body style={{ margin: 0, padding: 0 }}>
        <ClerkProvider>
          {children}
        </ClerkProvider>
      </body>
    </html>
  );
}
