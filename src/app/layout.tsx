import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = { title: "Proofi Hub — Your credentials, beautifully showcased", description: "Collect professional certificates and digital badges in one place, then share one polished profile." };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <html lang="en"><body>{children}</body></html>; }
