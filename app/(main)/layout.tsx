import Sidebar from "../components/sidebar";
import { AuthGuard } from "../components/auth-guard";

export default function MainLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AuthGuard>
      <div className="flex min-h-screen">
        <Sidebar />
        <main className="flex-1 bg-gray-100 dark:bg-background p-4">
          {children}
        </main>
      </div>
    </AuthGuard>
  );
}
