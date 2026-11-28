import "./globals.css";
export const metadata = { title: "Northwind Studio", description: "Plain starting website for the Agentoon UI-library showcase" };
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (<html lang="en"><body>{children}</body></html>);
}
