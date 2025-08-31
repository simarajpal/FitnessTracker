import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Flame, Clock, Dumbbell, Footprints } from "lucide-react";
import WorkoutFrequencyChart from "@/components/charts/workout-frequency-chart";
import CalorieBalanceChart from "@/components/charts/calorie-balance-chart";

export default function Dashboard() {
  const { data: progressData, isLoading } = useQuery({
    queryKey: ["/api/progress"],
  });

  if (isLoading) {
    return (
      <div className="p-6">
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-foreground mb-2">Dashboard</h2>
          <p className="text-muted-foreground">Loading your fitness overview...</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[...Array(4)].map((_, i) => (
            <Card key={i} className="animate-pulse">
              <CardContent className="p-6">
                <div className="h-16 bg-muted rounded" />
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  const stats = progressData?.stats || {};
  const recentActivity = progressData?.recentActivity || [];

  return (
    <section className="p-6">
      {/* Header */}
      <div className="mb-8">
        <h2 className="text-3xl font-bold text-foreground mb-2">Dashboard</h2>
        <p className="text-muted-foreground">Welcome back! Here's your fitness overview for today.</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {/* Calories Burned */}
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-accent/10 rounded-lg flex items-center justify-center">
                <Flame className="w-6 h-6 text-accent" />
              </div>
              <span className="text-xs bg-secondary/10 text-secondary px-2 py-1 rounded-full">+12%</span>
            </div>
            <h3 className="text-sm font-medium text-muted-foreground mb-1">Calories Burned</h3>
            <p className="text-2xl font-bold text-foreground" data-testid="text-calories-burned">
              {stats.caloriesBurned || 0}
            </p>
          </CardContent>
        </Card>

        {/* Active Minutes */}
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
                <Clock className="w-6 h-6 text-primary" />
              </div>
              <span className="text-xs bg-primary/10 text-primary px-2 py-1 rounded-full">+8%</span>
            </div>
            <h3 className="text-sm font-medium text-muted-foreground mb-1">Active Minutes</h3>
            <p className="text-2xl font-bold text-foreground" data-testid="text-active-minutes">
              {stats.activeMinutes || 0}
            </p>
          </CardContent>
        </Card>

        {/* Workouts */}
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-secondary/10 rounded-lg flex items-center justify-center">
                <Dumbbell className="w-6 h-6 text-secondary" />
              </div>
              <span className="text-xs bg-accent/10 text-accent px-2 py-1 rounded-full">+2</span>
            </div>
            <h3 className="text-sm font-medium text-muted-foreground mb-1">Workouts</h3>
            <p className="text-2xl font-bold text-foreground" data-testid="text-workouts">
              {stats.workouts || 0}
            </p>
          </CardContent>
        </Card>

        {/* Steps */}
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-purple-500/10 rounded-lg flex items-center justify-center">
                <Footprints className="w-6 h-6 text-purple-500" />
              </div>
              <span className="text-xs bg-secondary/10 text-secondary px-2 py-1 rounded-full">Goal: 10k</span>
            </div>
            <h3 className="text-sm font-medium text-muted-foreground mb-1">Steps Today</h3>
            <p className="text-2xl font-bold text-foreground" data-testid="text-steps">
              {stats.steps || 0}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        {/* Weekly Progress Chart */}
        <Card>
          <CardHeader>
            <CardTitle>Weekly Progress</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              <WorkoutFrequencyChart data={progressData?.dailyData || []} />
            </div>
          </CardContent>
        </Card>

        {/* Calorie Balance Chart */}
        <Card>
          <CardHeader>
            <CardTitle>Calorie Balance</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              <CalorieBalanceChart data={progressData?.dailyData || []} />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Activity */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Activity</CardTitle>
        </CardHeader>
        <CardContent>
          {recentActivity.length === 0 ? (
            <p className="text-muted-foreground text-center py-8">No recent activity to display</p>
          ) : (
            <div className="space-y-4">
              {recentActivity.map((activity: any) => (
                <div key={activity.id} className="flex items-center space-x-4 p-3 bg-muted/50 rounded-lg">
                  <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
                    <Dumbbell className="w-5 h-5 text-primary" />
                  </div>
                  <div className="flex-1">
                    <h4 className="text-sm font-medium text-foreground">{activity.name}</h4>
                    <p className="text-xs text-muted-foreground">{activity.details}</p>
                  </div>
                  <span className="text-xs text-muted-foreground">{activity.time}</span>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </section>
  );
}
