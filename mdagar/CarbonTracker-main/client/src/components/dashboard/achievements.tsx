import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Medal, Star, Trophy } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

export default function Achievements() {
  const { data: achievements, isLoading } = useQuery({
    queryKey: ["/api/achievements"],
  });

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-lg font-semibold">Recent Achievements</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {[1, 2].map((i) => (
              <Skeleton key={i} className="h-16 w-full" />
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  // Mock achievements for demonstration
  const mockAchievements = [
    {
      id: 1,
      achievement: {
        name: "Week Warrior",
        description: "7 days below target",
        icon: "medal",
        color: "green",
      },
      earnedAt: new Date().toISOString(),
    },
    {
      id: 2,
      achievement: {
        name: "First Steps",
        description: "Logged first activity",
        icon: "star",
        color: "amber",
      },
      earnedAt: new Date().toISOString(),
    },
  ];

  const displayAchievements = achievements || mockAchievements;

  const getIcon = (iconName: string) => {
    switch (iconName) {
      case "medal":
        return <Medal className="w-5 h-5" />;
      case "star":
        return <Star className="w-5 h-5" />;
      case "trophy":
        return <Trophy className="w-5 h-5" />;
      default:
        return <Medal className="w-5 h-5" />;
    }
  };

  const getColorClasses = (color: string) => {
    switch (color) {
      case "green":
        return "bg-gradient-to-r from-green-400 to-green-500 text-white";
      case "amber":
        return "bg-gradient-to-r from-amber-400 to-amber-500 text-white";
      case "blue":
        return "bg-gradient-to-r from-blue-400 to-blue-500 text-white";
      default:
        return "bg-gradient-to-r from-green-400 to-green-500 text-white";
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg font-semibold">Recent Achievements</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {displayAchievements.slice(0, 3).map((userAchievement) => (
            <div
              key={userAchievement.id}
              className={`flex items-center space-x-3 p-3 rounded-lg ${getColorClasses(userAchievement.achievement.color)}`}
            >
              <div className="w-8 h-8 bg-white rounded-full flex items-center justify-center">
                {getIcon(userAchievement.achievement.icon)}
              </div>
              <div>
                <p className="text-sm font-medium">{userAchievement.achievement.name}</p>
                <p className="text-xs opacity-90">{userAchievement.achievement.description}</p>
              </div>
            </div>
          ))}
        </div>
        
        {displayAchievements.length === 0 && (
          <div className="text-center py-8">
            <Trophy className="w-12 h-12 mx-auto text-slate-400 mb-2" />
            <p className="text-sm text-slate-600">No achievements yet</p>
            <p className="text-xs text-slate-500">Keep logging activities to earn badges!</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
