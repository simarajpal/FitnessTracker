import { useState } from "react";
import { useMutation, useQueryClient, useQuery } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertWorkoutSchema } from "@shared/schema";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dumbbell, Plus } from "lucide-react";
import type { z } from "zod";

type WorkoutFormData = z.infer<typeof insertWorkoutSchema>;

export default function LogWorkout() {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: progressData } = useQuery({
    queryKey: ["/api/progress"],
  });

  const form = useForm<WorkoutFormData>({
    resolver: zodResolver(insertWorkoutSchema),
    defaultValues: {
      name: "",
      exerciseType: "",
      sets: undefined,
      reps: undefined,
      weight: undefined,
      duration: undefined,
      caloriesBurned: undefined,
      notes: "",
    },
  });

  const createWorkoutMutation = useMutation({
    mutationFn: (data: WorkoutFormData) =>
      apiRequest("POST", "/api/workouts", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/workouts"] });
      queryClient.invalidateQueries({ queryKey: ["/api/progress"] });
      toast({
        title: "Workout logged successfully!",
        description: "Your workout has been saved to your history.",
      });
      form.reset();
    },
    onError: (error) => {
      toast({
        title: "Error logging workout",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: WorkoutFormData) => {
    createWorkoutMutation.mutate(data);
  };

  const todayStats = progressData?.stats || {};

  return (
    <section className="p-6">
      <div className="mb-8">
        <h2 className="text-3xl font-bold text-foreground mb-2">Log Workout</h2>
        <p className="text-muted-foreground">Record your exercise session details and track your progress.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Workout Form */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Add New Workout</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                {/* Exercise Selection */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="exerciseType">Exercise Type</Label>
                    <Select 
                      value={form.watch("exerciseType")} 
                      onValueChange={(value) => form.setValue("exerciseType", value)}
                    >
                      <SelectTrigger data-testid="select-exercise-type">
                        <SelectValue placeholder="Select Exercise" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="push-ups">Push-ups</SelectItem>
                        <SelectItem value="squats">Squats</SelectItem>
                        <SelectItem value="deadlifts">Deadlifts</SelectItem>
                        <SelectItem value="bench-press">Bench Press</SelectItem>
                        <SelectItem value="running">Running</SelectItem>
                        <SelectItem value="cycling">Cycling</SelectItem>
                        <SelectItem value="swimming">Swimming</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="name">Workout Name</Label>
                    <Input
                      id="name"
                      placeholder="e.g., Morning Upper Body"
                      {...form.register("name")}
                      data-testid="input-workout-name"
                    />
                  </div>
                </div>

                {/* Sets and Reps */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <Label htmlFor="sets">Sets</Label>
                    <Input
                      id="sets"
                      type="number"
                      placeholder="3"
                      min="1"
                      {...form.register("sets", { valueAsNumber: true })}
                      data-testid="input-sets"
                    />
                  </div>
                  <div>
                    <Label htmlFor="reps">Reps per Set</Label>
                    <Input
                      id="reps"
                      type="number"
                      placeholder="12"
                      min="1"
                      {...form.register("reps", { valueAsNumber: true })}
                      data-testid="input-reps"
                    />
                  </div>
                  <div>
                    <Label htmlFor="weight">Weight (lbs)</Label>
                    <Input
                      id="weight"
                      type="number"
                      placeholder="135"
                      min="0"
                      step="0.5"
                      {...form.register("weight", { valueAsNumber: true })}
                      data-testid="input-weight"
                    />
                  </div>
                </div>

                {/* Duration and Calories */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="duration">Duration (minutes)</Label>
                    <Input
                      id="duration"
                      type="number"
                      placeholder="45"
                      min="1"
                      {...form.register("duration", { valueAsNumber: true })}
                      data-testid="input-duration"
                    />
                  </div>
                  <div>
                    <Label htmlFor="caloriesBurned">Calories Burned</Label>
                    <Input
                      id="caloriesBurned"
                      type="number"
                      placeholder="320"
                      min="0"
                      {...form.register("caloriesBurned", { valueAsNumber: true })}
                      data-testid="input-calories-burned"
                    />
                  </div>
                </div>

                {/* Notes */}
                <div>
                  <Label htmlFor="notes">Notes (Optional)</Label>
                  <Textarea
                    id="notes"
                    rows={3}
                    placeholder="How did the workout feel? Any observations..."
                    {...form.register("notes")}
                    data-testid="input-notes"
                  />
                </div>

                {/* Submit Button */}
                <div className="flex space-x-4">
                  <Button 
                    type="submit" 
                    className="flex-1"
                    disabled={createWorkoutMutation.isPending}
                    data-testid="button-log-workout"
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    {createWorkoutMutation.isPending ? "Logging..." : "Log Workout"}
                  </Button>
                  <Button 
                    type="button" 
                    variant="outline"
                    onClick={() => form.reset()}
                    data-testid="button-clear-form"
                  >
                    Clear
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>

        {/* Quick Stats and Tips */}
        <div className="space-y-6">
          {/* Today's Summary */}
          <Card>
            <CardHeader>
              <CardTitle>Today's Summary</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Workouts</span>
                  <span className="text-sm font-medium text-foreground" data-testid="text-today-workouts">
                    {todayStats.workouts || 0}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Time</span>
                  <span className="text-sm font-medium text-foreground" data-testid="text-today-time">
                    {todayStats.activeMinutes || 0} min
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Calories</span>
                  <span className="text-sm font-medium text-foreground" data-testid="text-today-calories">
                    {todayStats.caloriesBurned || 0}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Exercise Library */}
          <Card>
            <CardHeader>
              <CardTitle>Popular Exercises</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {[
                  { name: "Push-ups", type: "push-ups" },
                  { name: "Running", type: "running" },
                  { name: "Cycling", type: "cycling" },
                ].map((exercise) => (
                  <button
                    key={exercise.type}
                    className="w-full text-left p-2 hover:bg-muted rounded-md transition-colors group"
                    onClick={() => {
                      form.setValue("exerciseType", exercise.type);
                      form.setValue("name", exercise.name);
                    }}
                    data-testid={`button-quick-exercise-${exercise.type}`}
                  >
                    <div className="flex items-center space-x-3">
                      <div className="w-8 h-8 bg-primary/10 rounded-lg flex items-center justify-center">
                        <Dumbbell className="w-4 h-4 text-primary" />
                      </div>
                      <span className="text-sm text-foreground group-hover:text-primary">
                        {exercise.name}
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  );
}
