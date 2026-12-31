import "./globals.css";
export const metadata = { title: "Leo AI Studio", description: "AI film & short drama production system by Byte Dynamics" };
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="bn"><body>{children}</body></html>;
}
