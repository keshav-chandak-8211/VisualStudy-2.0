import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "VisualStudy 2.0",
  description:
    "AI-powered visual learning platform for transforming textbook material into memorable visual learning experiences.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
