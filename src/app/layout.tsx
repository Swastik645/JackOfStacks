import type { Metadata, Viewport } from "next";
import {
  Space_Grotesk,
  Inter,
  Cormorant_Garamond,
  JetBrains_Mono,
} from "next/font/google";
import "./globals.css";
import { MotionProvider } from "@/components/MotionProvider";

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-space-grotesk",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  variable: "--font-inter",
  display: "swap",
});

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-cormorant",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"
  ),
  title: "JACKOFSTACKS — Built Beyond Boundaries.",
  description:
    "JACK OF STACKS is a founder-led creative technology studio combining design, development and practical digital problem-solving. Different skills. One powerful stack.",
  keywords: [
    "JACK OF STACKS",
    "JACKOFSTACKS",
    "creative technology studio",
    "website design and development",
    "landing page design",
    "portfolio website",
    "business website",
  ],
  robots: {
    index: true,
    follow: true,
  },
  openGraph: {
    title: "JACK OF STACKS — Built Beyond Boundaries.",
    description:
      "Design, development and technology. Different skills. One powerful stack.",
    type: "website",
    siteName: "JACKOFSTACKS",
  },
};

export const viewport: Viewport = {
  themeColor: "#faf9f5",
  colorScheme: "light",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${spaceGrotesk.variable} ${inter.variable} ${cormorant.variable} ${jetbrainsMono.variable}`}
    >
      <body className="min-h-screen bg-canvas font-sans text-ink antialiased">
        <MotionProvider>{children}</MotionProvider>
      </body>
    </html>
  );
}
