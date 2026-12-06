import type { Metadata, Viewport } from "next";
import Script from "next/script";
import { Bricolage_Grotesque, DM_Mono, DM_Sans } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";
import CommandPalette from "@/components/CommandPalette";
import Footer from "@/components/Footer";

const bricolage = Bricolage_Grotesque({
  subsets: ["latin"],
  variable: "--font-bricolage",
  display: "swap",
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  variable: "--font-dm-sans",
  display: "swap",
});

const dmMono = DM_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-dm-mono",
  display: "swap",
});

const THEME_INIT_SCRIPT = `(function(){try{var s=localStorage.getItem("c24-theme");if(s==="light"||s==="dark"){document.documentElement.setAttribute("data-theme",s);}}catch(e){}})();`;

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export const metadata: Metadata = {
  title: "Connossieur24",
  description:
    "Free cybersecurity awareness training for people in Nigeria. Practise on live simulators and build one security habit every day.",
  icons: [
    {
      media: "(prefers-color-scheme: light)",
      url: "/icon-light.png",
      href: "/icon-light.png",
    },
    {
      media: "(prefers-color-scheme: dark)",
      url: "/icon-dark.png",
      href: "/icon-dark.png",
    },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${bricolage.variable} ${dmSans.variable} ${dmMono.variable}`}
      suppressHydrationWarning
    >
      <body className="c24-shell antialiased">
        <Script id="c24-theme-init" strategy="beforeInteractive">
          {THEME_INIT_SCRIPT}
        </Script>
        <a className="c24-skip" href="#top">
          Skip to content
        </a>
        <Navbar />
        <CommandPalette />
        <main id="top" tabIndex={-1} className="c24-main">
          {children}
        </main>
        <Footer />
      </body>
    </html>
  );
}