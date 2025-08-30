import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Lightbulb } from "lucide-react";

const tips = [
  {
    title: "Try Public Transport",
    description: "Using public transport instead of driving can reduce your carbon footprint by up to 45%",
  },
  {
    title: "Switch to LED Bulbs",
    description: "LED bulbs use 75% less energy and last 25 times longer than incandescent bulbs",
  },
  {
    title: "Reduce Meat Consumption",
    description: "Eating less meat just one day per week can save 1,900 pounds of CO2 annually",
  },
  {
    title: "Walk or Cycle Short Distances",
    description: "For trips under 2 miles, walking or cycling produces zero emissions and improves health",
  },
  {
    title: "Use a Programmable Thermostat",
    description: "Smart thermostats can reduce heating and cooling costs by up to 10-15%",
  },
];

export default function DailyTip() {
  // Get today's tip based on the day of the year
  const today = new Date();
  const dayOfYear = Math.floor((today - new Date(today.getFullYear(), 0, 0)) / (1000 * 60 * 60 * 24));
  const todaysTip = tips[dayOfYear % tips.length];

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg font-semibold">Today's Tip</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="bg-gradient-to-r from-blue-50 to-blue-100 rounded-lg p-4">
          <div className="flex items-start space-x-3">
            <div className="w-8 h-8 bg-blue-200 rounded-full flex items-center justify-center flex-shrink-0">
              <Lightbulb className="w-4 h-4 text-blue-600" />
            </div>
            <div>
              <p className="text-sm font-medium text-blue-800 mb-1">{todaysTip.title}</p>
              <p className="text-xs text-blue-600">{todaysTip.description}</p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
