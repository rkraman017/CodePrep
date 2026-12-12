import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Interview Prepration",
  description:
    "Practice MCQs, take mock tests and prepare for technical interviews.",
  icons: { icon: "/icon.svg" },
};

const themeInitScript = `
try {
  var s = localStorage.getItem("color-scheme") || localStorage.getItem("theme");
  var m = document.querySelector('meta[name="color-scheme"]');
  if (s === "dark" || s === "light") {
    if (m) m.setAttribute("content", s);
    document.documentElement.classList.toggle("dark", s === "dark");
  } else {
    var d = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
    document.documentElement.classList.toggle("dark", d);
  }
} catch (e) {}
`;

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <meta name="color-scheme" content="light dark" />
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
