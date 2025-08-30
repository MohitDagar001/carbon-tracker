import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import Sidebar from "@/components/layout/sidebar";
import Header from "@/components/layout/header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Crown, Trophy, Award } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

export default function Leaderboard() {
  const { toast } = useToast();
  const { isAuthenticated, isLoading } = useAuth();

  const { data: leaderboard, isLoading: isLeaderboardLoading } = useQuery({
    queryKey: ["/api/leaderboard"],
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

  const getRankIcon = (rank: number) => {
    switch (rank) {
      case 1:
        return <Crown className="w-5 h-5 text-yellow-500" />;
      case 2:
        return <Trophy className="w-5 h-5 text-gray-400" />;
      case 3:
        return <Award className="w-5 h-5 text-amber-600" />;
      default:
        return null;
    }
  };

  const getRankColor = (rank: number) => {
    switch (rank) {
      case 1:
        return "bg-yellow-500";
      case 2:
        return "bg-gray-400";
      case 3:
        return "bg-amber-600";
      default:
        return "bg-slate-400";
    }
  };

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
          <div className="max-w-4xl mx-auto">
            <Card>
              <CardHeader>
                <CardTitle className="text-2xl font-bold text-center">
                  🏆 Eco Warriors Leaderboard
                </CardTitle>
                <p className="text-center text-slate-600">
                  Rankings based on lowest carbon footprint this month
                </p>
              </CardHeader>
              <CardContent>
                {isLeaderboardLoading ? (
                  <div className="space-y-4">
                    {[1, 2, 3, 4, 5].map((i) => (
                      <div key={i} className="flex items-center space-x-4 p-4 bg-slate-50 rounded-lg">
                        <Skeleton className="w-10 h-10 rounded-full" />
                        <Skeleton className="w-12 h-12 rounded-full" />
                        <div className="flex-1 space-y-2">
                          <Skeleton className="h-4 w-32" />
                          <Skeleton className="h-3 w-20" />
                        </div>
                        <Skeleton className="h-6 w-20" />
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="space-y-4">
                    {leaderboard?.map((user, index) => {
                      const rank = index + 1;
                      const co2Value = parseFloat(user.totalCO2.toString());
                      
                      return (
                        <div
                          key={user.id}
                          className={`flex items-center space-x-4 p-4 rounded-lg transition-all ${
                            rank <= 3
                              ? "bg-gradient-to-r from-slate-50 to-slate-100 border border-slate-200"
                              : "bg-slate-50 hover:bg-slate-100"
                          }`}
                        >
                          {/* Rank */}
                          <div className="flex items-center justify-center w-10 h-10">
                            {getRankIcon(rank) || (
                              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white text-sm font-bold ${getRankColor(rank)}`}>
                                {rank}
                              </div>
                            )}
                          </div>

                          {/* User Avatar */}
                          <Avatar className="w-12 h-12">
                            <AvatarImage src={user.profileImageUrl || undefined} />
                            <AvatarFallback>
                              {user.firstName?.[0] || user.email?.[0] || "U"}
                            </AvatarFallback>
                          </Avatar>

                          {/* User Info */}
                          <div className="flex-1">
                            <div className="flex items-center space-x-2">
                              <h3 className="font-semibold text-slate-800">
                                {user.firstName && user.lastName
                                  ? `${user.firstName} ${user.lastName}`
                                  : user.email?.split('@')[0] || "Anonymous"}
                              </h3>
                              {rank <= 3 && (
                                <Badge variant="secondary" className="text-xs">
                                  Top {rank}
                                </Badge>
                              )}
                            </div>
                            <p className="text-sm text-slate-600">
                              {co2Value.toFixed(2)} tons CO₂ this month
                            </p>
                          </div>

                          {/* Achievement Badge */}
                          {rank === 1 && (
                            <div className="text-right">
                              <Badge className="bg-yellow-100 text-yellow-800 border-yellow-300">
                                Champion
                              </Badge>
                            </div>
                          )}
                          {rank === 2 && (
                            <div className="text-right">
                              <Badge className="bg-gray-100 text-gray-800 border-gray-300">
                                Runner-up
                              </Badge>
                            </div>
                          )}
                          {rank === 3 && (
                            <div className="text-right">
                              <Badge className="bg-amber-100 text-amber-800 border-amber-300">
                                Third Place
                              </Badge>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}

                {!isLeaderboardLoading && (!leaderboard || leaderboard.length === 0) && (
                  <div className="text-center py-12">
                    <Trophy className="w-16 h-16 mx-auto text-slate-400 mb-4" />
                    <h3 className="text-lg font-semibold text-slate-600 mb-2">
                      No rankings yet
                    </h3>
                    <p className="text-slate-500">
                      Be the first to log activities and appear on the leaderboard!
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </main>
      </div>
    </div>
  );
}
