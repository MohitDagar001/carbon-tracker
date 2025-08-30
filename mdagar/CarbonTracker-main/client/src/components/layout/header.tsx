import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Plus, Bell, Menu, X } from "lucide-react";
import ActivityModal from "@/components/modals/activity-modal";
import MobileNav from "./mobile-nav";

export default function Header() {
  const { user } = useAuth();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  return (
    <>
      <header className="bg-white shadow-sm border-b border-slate-200 px-4 sm:px-6 lg:px-8 py-4 sm:py-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Button
              variant="ghost"
              size="icon"
              className="lg:hidden"
              onClick={() => setIsMobileMenuOpen(true)}
            >
              <Menu className="w-5 h-5" />
            </Button>
            <div className="flex-1 min-w-0">
              <h2 className="text-lg sm:text-xl lg:text-2xl font-bold text-slate-800 truncate">
                Welcome back, {user?.firstName || user?.email?.split('@')[0] || "User"}!
              </h2>
              <p className="text-slate-600 mt-1 text-sm sm:text-base hidden sm:block">Track your carbon footprint and make a difference</p>
            </div>
          </div>
          <div className="flex items-center space-x-2 sm:space-x-4">
            <Button
              onClick={() => setIsModalOpen(true)}
              className="bg-[var(--carbon-green)] hover:bg-[var(--carbon-dark-green)] text-xs sm:text-sm px-2 sm:px-4"
            >
              <Plus className="w-3 h-3 sm:w-4 sm:h-4 mr-1 sm:mr-2" />
              <span className="hidden sm:inline">Log Activity</span>
              <span className="sm:hidden">Log</span>
            </Button>
            <Button variant="ghost" size="icon" className="w-8 h-8 sm:w-10 sm:h-10">
              <Bell className="w-4 h-4 sm:w-5 sm:h-5" />
            </Button>
          </div>
        </div>
      </header>

      <MobileNav 
        isOpen={isMobileMenuOpen} 
        onClose={() => setIsMobileMenuOpen(false)} 
      />
      <ActivityModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
    </>
  );
}
