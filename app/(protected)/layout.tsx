import { Navbar } from "@/components/layout/navbar";
import { SocketStoreProvider } from "@/providers/socket-store-provider";

export default function ProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <SocketStoreProvider>
      <div className="flex flex-col min-h-screen">
        <Navbar />
        <main className="flex-1 p-6">{children}</main>
      </div>
    </SocketStoreProvider>
  );
}
