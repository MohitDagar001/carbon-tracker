import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import Sidebar from "@/components/layout/sidebar";
import Header from "@/components/layout/header";
import StatsCards from "@/components/dashboard/stats-cards";
import CarbonTrendChart from "@/components/charts/carbon-trend-chart";
import ActivityPieChart from "@/components/charts/activity-pie-chart";
import Achievements from "@/components/dashboard/achievements";
import DailyTip from "@/components/dashboard/daily-tip";
import MiniLeaderboard from "@/components/dashboard/mini-leaderboard";
import CurrentGoals from "@/components/dashboard/current-goals";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export default function Dashboard() {
  const { toast } = useToast();
  const { isAuthenticated, isLoading } = useAuth();

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
      return;
    }
  }, [isAuthenticated, isLoading, toast]);

  const { data: dashboardData, isLoading: isDashboardLoading } = useQuery({
    queryKey: ["/api/dashboard"],
    enabled: isAuthenticated,
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
      }
    },
  });

  if (isLoading || !isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[var(--carbon-green)]"></div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-slate-50">
      <div className="hidden lg:block">
        <Sidebar />
      </div>
      
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header />
        
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-4 sm:gap-6 lg:gap-8">
            {/* Main Content */}
            <div className="xl:col-span-2 space-y-4 sm:space-y-6">
              {/* Carbon Footprint Overview */}
              <Card>
                <CardHeader>
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <CardTitle className="text-lg font-semibold">Your Carbon Footprint</CardTitle>
                    <div className="flex items-center space-x-1 sm:space-x-2">
                      <button className="px-2 sm:px-3 py-1 text-xs sm:text-sm bg-slate-100 text-slate-600 rounded-md hover:bg-slate-200 transition-colors">
                        Weekly
                      </button>
                      <button className="px-2 sm:px-3 py-1 text-xs sm:text-sm bg-[var(--carbon-green)] text-white rounded-md">
                        Monthly
                      </button>
                      <button className="px-2 sm:px-3 py-1 text-xs sm:text-sm bg-slate-100 text-slate-600 rounded-md hover:bg-slate-200 transition-colors">
                        Yearly
                      </button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  {isDashboardLoading ? (
                    <div className="space-y-6">
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <Skeleton className="h-24 w-full" />
                        <Skeleton className="h-24 w-full" />
                        <Skeleton className="h-24 w-full" />
                      </div>
                      <Skeleton className="h-48 w-full" />
                    </div>
                  ) : (
                    <>
                      <StatsCards data={dashboardData} />
                      <div className="bg-slate-50 rounded-lg p-4 mt-6">
                        <CarbonTrendChart />
                      </div>
                    </>
                  )}
                </CardContent>
              </Card>

              {/* Activity Breakdown */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg font-semibold">Activity Breakdown</CardTitle>
                </CardHeader>
                <CardContent>
                  {isDashboardLoading ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <Skeleton className="h-48 w-full" />
                      <div className="space-y-4">
                        <Skeleton className="h-12 w-full" />
                        <Skeleton className="h-12 w-full" />
                        <Skeleton className="h-12 w-full" />
                      </div>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <ActivityPieChart data={dashboardData?.activityBreakdown} />
                      <div className="space-y-4">
                        {dashboardData?.activityBreakdown?.map((activity, index) => (
                          <div key={activity.category} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                            <div className="flex items-center space-x-3">
                              <div className={`w-4 h-4 rounded-full ${
                                index === 0 ? 'bg-red-500' : 
                                index === 1 ? 'bg-blue-500' : 
                                index === 2 ? 'bg-green-500' : 'bg-gray-500'
                              }`}></div>
                              <span className="font-medium text-slate-700 capitalize">{activity.category}</span>
                            </div>
                            <span className="text-sm text-slate-600">{activity.percentage}%</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Right Sidebar */}
            <div className="space-y-4 sm:space-y-6">
              <Achievements />
              <DailyTip />
              <MiniLeaderboard />
              <CurrentGoals />
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
