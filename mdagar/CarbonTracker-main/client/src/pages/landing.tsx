import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Leaf, BarChart3, Target, Trophy, Users, Lightbulb } from "lucide-react";

export default function Landing() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 rounded-lg flex items-center justify-center gradient-bg">
              <Leaf className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-lg font-semibold text-slate-800">EcoTracker</h1>
              <p className="text-xs text-slate-500">Carbon Footprint Monitor</p>
            </div>
          </div>
          <Button onClick={() => window.location.href = '/api/login'} className="bg-[var(--carbon-green)] hover:bg-[var(--carbon-dark-green)]">
            Get Started
          </Button>
        </div>
      </header>

      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-4 py-16">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold text-slate-800 mb-4">
            Track Your Carbon Footprint
          </h2>
          <p className="text-xl text-slate-600 max-w-2xl mx-auto">
            Monitor your environmental impact, set goals, and make a difference with our comprehensive carbon footprint tracking platform.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8 mb-16">
          <Card className="text-center">
            <CardHeader>
              <BarChart3 className="w-12 h-12 mx-auto mb-4 text-[var(--carbon-green)]" />
              <CardTitle>Track Activities</CardTitle>
              <CardDescription>
                Log your daily activities including transportation, energy use, and food consumption
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="text-center">
            <CardHeader>
              <Target className="w-12 h-12 mx-auto mb-4 text-[var(--carbon-green)]" />
              <CardTitle>Set Goals</CardTitle>
              <CardDescription>
                Create personalized carbon reduction goals and track your progress over time
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="text-center">
            <CardHeader>
              <Trophy className="w-12 h-12 mx-auto mb-4 text-[var(--carbon-green)]" />
              <CardTitle>Earn Achievements</CardTitle>
              <CardDescription>
                Unlock badges and compete with friends on the leaderboard
              </CardDescription>
            </CardHeader>
          </Card>
        </div>

        <div className="grid md:grid-cols-2 gap-8">
          <Card>
            <CardHeader>
              <Users className="w-8 h-8 mb-2 text-[var(--carbon-green)]" />
              <CardTitle>Community Leaderboard</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-slate-600">
                See how you compare with other eco-warriors and get motivated by the community's achievements.
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <Lightbulb className="w-8 h-8 mb-2 text-[var(--carbon-green)]" />
              <CardTitle>Personalized Tips</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-slate-600">
                Get daily tips and recommendations tailored to your lifestyle to reduce your carbon footprint.
              </p>
            </CardContent>
          </Card>
        </div>

        <div className="text-center mt-16">
          <Button 
            size="lg" 
            onClick={() => window.location.href = '/api/login'}
            className="bg-[var(--carbon-green)] hover:bg-[var(--carbon-dark-green)] text-white px-8 py-3"
          >
            Start Tracking Now
          </Button>
        </div>
      </section>
    </div>
  );
}
