import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Target, Plus } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

export default function CurrentGoals() {
  const { data: goals, isLoading } = useQuery({
    queryKey: ["/api/goals"],
  });

  const calculateProgress = (current: number, target: number) => {
    return Math.min(Math.round((current / target) * 100), 100);
  };

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-lg font-semibold">Current Goals</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[1, 2].map((i) => (
              <div key={i} className="space-y-2">
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-2 w-full" />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  const activeGoals = goals?.filter(goal => !goal.completed) || [];

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg font-semibold">Current Goals</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {activeGoals.slice(0, 3).map((goal) => {
            const progress = calculateProgress(
              parseFloat(goal.currentValue),
              parseFloat(goal.targetValue)
            );
            
            return (
              <div key={goal.id} className="space-y-2">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium text-slate-700">{goal.title}</p>
                  <p className="text-sm text-slate-600">{progress}%</p>
                </div>
                <Progress value={progress} className="h-2" />
                <p className="text-xs text-slate-500">
                  {parseFloat(goal.currentValue).toFixed(1)} / {parseFloat(goal.targetValue).toFixed(1)} {goal.unit}
                </p>
              </div>
            );
          })}
        </div>
        
        {activeGoals.length === 0 && (
          <div className="text-center py-8">
            <Target className="w-12 h-12 mx-auto text-slate-400 mb-2" />
            <p className="text-sm text-slate-600">No active goals</p>
            <Link href="/goals">
              <button className="text-xs text-[var(--carbon-green)] hover:text-[var(--carbon-dark-green)] font-medium mt-2 flex items-center mx-auto">
                <Plus className="w-3 h-3 mr-1" />
                Create your first goal
              </button>
            </Link>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
