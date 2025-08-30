import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Link, useLocation } from "wouter";
import { BarChart3, Plus, Trophy, Target, LogOut, X, Leaf } from "lucide-react";

interface MobileNavProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function MobileNav({ isOpen, onClose }: MobileNavProps) {
  const [location] = useLocation();
  const { user } = useAuth();

  const menuItems = [
    { path: "/", icon: BarChart3, label: "Dashboard" },
    { path: "/activity", icon: Plus, label: "Log Activity" },
    { path: "/leaderboard", icon: Trophy, label: "Leaderboard" },
    { path: "/goals", icon: Target, label: "Goals" },
  ];

  const handleLogout = () => {
    window.location.href = "/api/logout";
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 lg:hidden">
      {/* Overlay */}
      <div className="fixed inset-0 bg-black bg-opacity-50" onClick={onClose} />
      
      {/* Mobile Menu */}
      <div className="fixed inset-y-0 left-0 w-72 bg-white shadow-lg flex flex-col">
        {/* Header */}
        <div className="p-6 border-b border-slate-200">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 rounded-lg flex items-center justify-center gradient-bg">
                <Leaf className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="text-lg font-semibold text-slate-800">EcoTracker</h1>
                <p className="text-xs text-slate-500">Carbon Footprint Monitor</p>
              </div>
            </div>
            <Button variant="ghost" size="icon" onClick={onClose}>
              <X className="w-5 h-5" />
            </Button>
          </div>
        </div>

        {/* User Profile */}
        <div className="p-6 border-b border-slate-200">
          <div className="flex items-center space-x-3">
            <Avatar className="w-12 h-12">
              <AvatarImage src={user?.profileImageUrl || undefined} />
              <AvatarFallback>
                {user?.firstName?.[0] || user?.email?.[0] || "U"}
              </AvatarFallback>
            </Avatar>
            <div>
              <h3 className="font-medium text-slate-800">
                {user?.firstName && user?.lastName
                  ? `${user.firstName} ${user.lastName}`
                  : user?.email?.split('@')[0] || "User"}
              </h3>
              <p className="text-sm text-slate-500">Eco Warrior</p>
            </div>
          </div>
        </div>

        {/* Navigation Menu */}
        <nav className="flex-1 p-6">
          <ul className="space-y-2">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = location === item.path;
              
              return (
                <li key={item.path}>
                  <Link href={item.path}>
                    <Button
                      variant="ghost"
                      className={`w-full justify-start px-4 py-3 rounded-lg transition-colors ${
                        isActive
                          ? "bg-green-600 text-white hover:bg-green-700"
                          : "text-slate-600 hover:bg-slate-100"
                      }`}
                      onClick={onClose}
                    >
                      <Icon className="w-4 h-4 mr-3" />
                      {item.label}
                    </Button>
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Logout Button */}
        <div className="p-6 border-t border-slate-200">
          <Button
            onClick={handleLogout}
            variant="ghost"
            className="w-full justify-start px-4 py-3 rounded-lg text-slate-600 hover:bg-slate-100 transition-colors"
          >
            <LogOut className="w-4 h-4 mr-3" />
            Logout
          </Button>
        </div>
      </div>
    </div>
  );
}