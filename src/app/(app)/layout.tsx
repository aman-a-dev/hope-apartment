import Navbar from "@/components/common/navbar";
import Footer from "@/components/common/footer";

/**
 * Public site layout (home, apartments, plans, about, contact…).
 * Dashboard and Admin have their own sidebar layouts.
 */
export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-full flex-1 flex-col bg-background">
      <Navbar />
      {children}
      <Footer />
    </div>
  );
}
