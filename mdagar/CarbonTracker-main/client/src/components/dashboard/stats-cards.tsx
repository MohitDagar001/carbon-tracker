import { ArrowUp, ArrowDown, Target } from "lucide-react";

interface StatsCardsProps {
  data?: {
    currentMonthCO2: number;
    lastMonthCO2: number;
  };
}

export default function StatsCards({ data }: StatsCardsProps) {
  const currentMonth = data?.currentMonthCO2 || 0;
  const lastMonth = data?.lastMonthCO2 || 0;
  const target = 1.5; // Default target from schema

  const isIncreasing = currentMonth > lastMonth;
  const changePercentage = lastMonth > 0 ? ((currentMonth - lastMonth) / lastMonth) * 100 : 0;

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      <div className="bg-gradient-to-r from-red-50 to-red-100 rounded-lg p-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-red-600 font-medium">This Month</p>
            <p className="text-2xl font-bold text-red-700">{currentMonth.toFixed(1)}</p>
            <p className="text-xs text-red-600">tons CO₂</p>
          </div>
          <div className="w-12 h-12 bg-red-200 rounded-full flex items-center justify-center">
            {isIncreasing ? (
              <ArrowUp className="w-6 h-6 text-red-600" />
            ) : (
              <ArrowDown className="w-6 h-6 text-red-600" />
            )}
          </div>
        </div>
        {changePercentage !== 0 && (
          <div className="mt-2">
            <p className="text-xs text-red-600">
              {isIncreasing ? "+" : ""}{changePercentage.toFixed(1)}% from last month
            </p>
          </div>
        )}
      </div>
      
      <div className="bg-gradient-to-r from-amber-50 to-amber-100 rounded-lg p-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-amber-600 font-medium">Last Month</p>
            <p className="text-2xl font-bold text-amber-700">{lastMonth.toFixed(1)}</p>
            <p className="text-xs text-amber-600">tons CO₂</p>
          </div>
          <div className="w-12 h-12 bg-amber-200 rounded-full flex items-center justify-center">
            <ArrowDown className="w-6 h-6 text-amber-600" />
          </div>
        </div>
      </div>
      
      <div className="bg-gradient-to-r from-green-50 to-green-100 rounded-lg p-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-green-600 font-medium">Target</p>
            <p className="text-2xl font-bold text-green-700">{target.toFixed(1)}</p>
            <p className="text-xs text-green-600">tons CO₂</p>
          </div>
          <div className="w-12 h-12 bg-green-200 rounded-full flex items-center justify-center">
            <Target className="w-6 h-6 text-green-600" />
          </div>
        </div>
        <div className="mt-2">
          <p className="text-xs text-green-600">
            {currentMonth <= target ? "On track!" : `${(currentMonth - target).toFixed(1)} tons over target`}
          </p>
        </div>
      </div>
    </div>
  );
}
