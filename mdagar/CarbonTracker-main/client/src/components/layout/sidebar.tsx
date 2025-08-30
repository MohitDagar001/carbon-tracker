import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Leaf, BarChart3, Plus, Trophy, Target, Lightbulb, LogOut } from "lucide-react";

export default function Sidebar() {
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

  return (
    <div className="w-64 bg-white shadow-lg flex flex-col">
      {/* Logo and Brand */}
      <div className="p-6 border-b border-slate-200">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 rounded-lg flex items-center justify-center gradient-bg">
            <Leaf className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-lg font-semibold text-slate-800">EcoTracker</h1>
            <p className="text-xs text-slate-500">Carbon Footprint Monitor</p>
          </div>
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
                        ? "bg-[var(--carbon-green)] text-white shadow-carbon hover:bg-[var(--carbon-dark-green)]"
                        : "text-slate-600 hover:bg-slate-100"
                    }`}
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
  );
}
