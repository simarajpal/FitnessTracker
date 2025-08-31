import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import WorkoutFrequencyChart from "@/components/charts/workout-frequency-chart";
import CalorieBalanceChart from "@/components/charts/calorie-balance-chart";
import ExerciseDistributionChart from "@/components/charts/exercise-distribution-chart";
import { useState } from "react";

export default function Progress() {
  const [timePeriod, setTimePeriod] = useState("week");

  const { data: progressData, isLoading } = useQuery({
    queryKey: ["/api/progress"],
  });

  const { data: workouts } = useQuery({
    queryKey: ["/api/workouts"],
  });

  if (isLoading) {
    return (
      <div className="p-6">
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-foreground mb-2">Progress Analytics</h2>
          <p className="text-muted-foreground">Loading your analytics...</p>
        </div>
      </div>
    );
  }

  const stats = progressData?.stats || {};
  const dailyData = progressData?.dailyData || [];

  // Calculate exercise distribution
  const exerciseTypes = workouts?.reduce((acc: any, workout: any) => {
    acc[workout.exerciseType] = (acc[workout.exerciseType] || 0) + 1;
    return acc;
  }, {}) || {};

  const exerciseDistribution = Object.entries(exerciseTypes).map(([type, count], index) => ({
    label: type.charAt(0).toUpperCase() + type.slice(1),
    value: count as number,
    color: [
      'hsl(221.2, 83.2%, 53.3%)',
      'hsl(24.6, 95%, 53.1%)',
      'hsl(160, 84%, 39%)',
      'hsl(270, 95%, 75%)'
    ][index % 4]
  }));

  // Calculate weekly stats
  const weekStats = {
    workouts: stats.workouts || 0,
    activeTime: `${Math.floor((stats.activeMinutes || 0) / 60)}h ${(stats.activeMinutes || 0) % 60}m`,
    caloriesBurned: stats.caloriesBurned || 0,
    averagePerDay: Math.round((stats.caloriesBurned || 0) / 7),
  };

  // Mock personal records data
  const personalRecords = [
    { exercise: "Bench Press", date: "Mar 15, 2024", value: "185 lbs" },
    { exercise: "5K Run", date: "Mar 12, 2024", value: "22:45" },
    { exercise: "Deadlift", date: "Mar 10, 2024", value: "225 lbs" },
  ];

  return (
    <section className="p-6">
      <div className="mb-8">
        <h2 className="text-3xl font-bold text-foreground mb-2">Progress Analytics</h2>
        <p className="text-muted-foreground">Visualize your fitness journey with detailed charts and insights.</p>
      </div>

      {/* Time Period Selector */}
      <div className="mb-6">
        <div className="inline-flex bg-muted rounded-lg p-1">
          {["week", "month", "3months", "year"].map((period) => (
            <Button
              key={period}
              variant={timePeriod === period ? "default" : "ghost"}
              size="sm"
              onClick={() => setTimePeriod(period)}
              className={timePeriod === period ? "bg-background text-foreground shadow-sm" : ""}
              data-testid={`button-period-${period}`}
            >
              {period === "3months" ? "3 Months" : period.charAt(0).toUpperCase() + period.slice(1)}
            </Button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {/* Workout Frequency Chart */}
        <Card>
          <CardHeader>
            <CardTitle>Workout Frequency</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-80">
              <WorkoutFrequencyChart data={dailyData} />
            </div>
          </CardContent>
        </Card>

        {/* Calories Over Time */}
        <Card>
          <CardHeader>
            <CardTitle>Calorie Trends</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-80">
              <CalorieBalanceChart data={dailyData} />
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        {/* Exercise Distribution */}
        <Card>
          <CardHeader>
            <CardTitle>Exercise Types</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              {exerciseDistribution.length > 0 ? (
                <ExerciseDistributionChart data={exerciseDistribution} />
              ) : (
                <div className="flex items-center justify-center h-full text-muted-foreground">
                  No exercise data available
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Weekly Stats */}
        <Card>
          <CardHeader>
            <CardTitle>This Week</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Total Workouts</span>
                <span className="text-lg font-semibold text-foreground" data-testid="text-week-workouts">
                  {weekStats.workouts}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Active Time</span>
                <span className="text-lg font-semibold text-foreground" data-testid="text-week-time">
                  {weekStats.activeTime}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Calories Burned</span>
                <span className="text-lg font-semibold text-foreground" data-testid="text-week-calories">
                  {weekStats.caloriesBurned}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Average/Day</span>
                <span className="text-lg font-semibold text-foreground" data-testid="text-week-average">
                  {weekStats.averagePerDay}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Personal Records */}
        <Card>
          <CardHeader>
            <CardTitle>Personal Records</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {personalRecords.map((record, index) => (
                <div key={index} className="flex justify-between items-center p-2 bg-muted/50 rounded-md">
                  <div>
                    <p className="text-sm font-medium text-foreground">{record.exercise}</p>
                    <p className="text-xs text-muted-foreground">{record.date}</p>
                  </div>
                  <span className="text-sm font-semibold text-primary">{record.value}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Detailed Progress Chart */}
      <Card>
        <CardHeader>
          <CardTitle>Comprehensive Progress</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-96">
            <WorkoutFrequencyChart data={dailyData} />
          </div>
        </CardContent>
      </Card>
    </section>
  );
}
