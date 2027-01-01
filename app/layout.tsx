import "./globals.css";
import type { ReactNode } from "react";
import { IBM_Plex_Sans, Source_Serif_4 } from "next/font/google";

const sans = IBM_Plex_Sans({ subsets: ["latin"], variable: "--sans" });
const serif = Source_Serif_4({ subsets: ["latin"], variable: "--serif" });

export const metadata = { title: "BriefReady" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className={sans.variable + " " + serif.variable}>{children}</body>
    </html>
  );
}
