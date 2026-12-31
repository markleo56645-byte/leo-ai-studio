import "./globals.css";
export const metadata = { title: "Leo SI Studio", description: "AI film & short drama production system by Byte Dynamics" };
export const viewport = { width: "device-width", initialScale: 1, viewportFit: "cover" as const };
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="bn"><body>{children}</body></html>;
}
