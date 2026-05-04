import { Sidebar } from '@/components/dashboard/sidebar';
import { Header } from '@/components/dashboard/header';
import { AuthProvider } from '@/components/auth/auth-provider';
import { Toaster } from '@/components/ui/sonner';

export const dynamic = 'force-dynamic';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AuthProvider>
      <div className="min-h-screen bg-[#FAFAF8] relative">
        {/* Grid Pattern Overlay */}
        <div className="fixed inset-0 grid-light-pattern pointer-events-none" style={{
          backgroundImage: 'linear-gradient(rgba(0, 0, 0, 0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(0, 0, 0, 0.06) 1px, transparent 1px)',
          backgroundSize: '48px 48px'
        }} />

        <Sidebar />
        <div className="lg:pl-64 relative">
          <Header />
          <main className="py-6 min-h-[calc(100vh-4rem)]">
            <div className="px-4 sm:px-6 lg:px-8">{children}</div>
          </main>
        </div>
      </div>
      <Toaster />
    </AuthProvider>
  );
}
