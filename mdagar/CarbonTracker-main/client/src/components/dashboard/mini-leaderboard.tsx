import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Crown } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

export default function MiniLeaderboard() {
  const { data: leaderboard, isLoading } = useQuery({
    queryKey: ["/api/leaderboard"],
  });

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg font-semibold">Top Eco Warriors</CardTitle>
            <Skeleton className="h-4 w-16" />
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-16 w-full" />
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg font-semibold">Top Eco Warriors</CardTitle>
          <Link href="/leaderboard">
            <button className="text-sm text-[var(--carbon-green)] hover:text-[var(--carbon-dark-green)] font-medium">
              View All
            </button>
          </Link>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {leaderboard?.slice(0, 3).map((user, index) => (
            <div key={user.id} className="flex items-center space-x-3 p-3 bg-slate-50 rounded-lg">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white text-sm font-bold ${
                index === 0 ? "bg-[var(--carbon-green)]" : "bg-slate-400"
              }`}>
                {index + 1}
              </div>
              <Avatar className="w-8 h-8">
                <AvatarImage src={user.profileImageUrl || undefined} />
                <AvatarFallback className="text-xs">
                  {user.firstName?.[0] || user.email?.[0] || "U"}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1">
                <p className="text-sm font-medium text-slate-700">
                  {user.firstName && user.lastName
                    ? `${user.firstName} ${user.lastName}`
                    : user.email?.split('@')[0] || "Anonymous"}
                </p>
                <p className="text-xs text-slate-500">{parseFloat(user.totalCO2.toString()).toFixed(1)} tons CO₂</p>
              </div>
              {index === 0 && (
                <div className="w-6 h-6 bg-yellow-400 rounded-full flex items-center justify-center">
                  <Crown className="w-3 h-3 text-yellow-700" />
                </div>
              )}
            </div>
          ))}
        </div>
        
        {(!leaderboard || leaderboard.length === 0) && (
          <div className="text-center py-8">
            <Crown className="w-12 h-12 mx-auto text-slate-400 mb-2" />
            <p className="text-sm text-slate-600">No rankings yet</p>
            <p className="text-xs text-slate-500">Be the first to appear on the leaderboard!</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
