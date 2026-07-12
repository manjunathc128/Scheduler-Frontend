import { Count } from "./Count";
import { Navbar } from "./navbar";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      <Count />
      <main className="flex-1 p-6">{children}</main>
    </div>
  );
}
