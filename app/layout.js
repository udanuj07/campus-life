import "./globals.css";

export const metadata = {
  title: "Campus Life: where universities compete",
  description: "Campus vs campus, district, state and national leaderboards for students.",
};

export const viewport = { width: "device-width", initialScale: 1, maximumScale: 1, themeColor: "#0B0B1A" };

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
