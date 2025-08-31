import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dumbbell, Eye, RotateCcw, Trash2, TrainTrack, Bike } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { useState } from "react";

export default function History() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [exerciseFilter, setExerciseFilter] = useState("");
  const [dateFilter, setDateFilter] = useState("all");
  const [sortBy, setSortBy] = useState("date");

  const { data: workouts, isLoading } = useQuery({
    queryKey: ["/api/workouts"],
  });

  const deleteWorkoutMutation = useMutation({
    mutationFn: (id: string) => apiRequest("DELETE", `/api/workouts/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/workouts"] });
      queryClient.invalidateQueries({ queryKey: ["/api/progress"] });
      toast({
        title: "Workout deleted",
        description: "The workout has been removed from your history.",
      });
    },
    onError: (error) => {
      toast({
        title: "Error deleting workout",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  if (isLoading) {
    return (
      <div className="p-6">
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-foreground mb-2">Workout History</h2>
          <p className="text-muted-foreground">Loading your workout history...</p>
        </div>
      </div>
    );
  }

  const getExerciseIcon = (exerciseType: string) => {
    switch (exerciseType) {
      case "running":
        return <TrainTrack className="w-4 h-4 text-secondary" />;
      case "cycling":
        return <Bike className="w-4 h-4 text-secondary" />;
      default:
        return <Dumbbell className="w-4 h-4 text-primary" />;
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return {
      date: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
      time: date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true })
    };
  };

  const filteredWorkouts = workouts?.filter((workout: any) => {
    if (exerciseFilter && workout.exerciseType !== exerciseFilter) return false;
    
    if (dateFilter !== "all") {
      const workoutDate = new Date(workout.createdAt);
      const now = new Date();
      const daysDiff = Math.floor((now.getTime() - workoutDate.getTime()) / (1000 * 60 * 60 * 24));
      
      switch (dateFilter) {
        case "week":
          if (daysDiff > 7) return false;
          break;
        case "month":
          if (daysDiff > 30) return false;
          break;
        case "3months":
          if (daysDiff > 90) return false;
          break;
      }
    }
    
    return true;
  }) || [];

  const sortedWorkouts = filteredWorkouts.sort((a: any, b: any) => {
    switch (sortBy) {
      case "calories":
        return b.caloriesBurned - a.caloriesBurned;
      case "duration":
        return b.duration - a.duration;
      case "date":
      default:
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    }
  });

  return (
    <section className="p-6">
      <div className="mb-8">
        <h2 className="text-3xl font-bold text-foreground mb-2">Workout History</h2>
        <p className="text-muted-foreground">Review your complete workout history and track your progress over time.</p>
      </div>

      {/* Filters */}
      <Card className="mb-6">
        <CardContent className="pt-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">Exercise Type</label>
              <Select value={exerciseFilter} onValueChange={setExerciseFilter}>
                <SelectTrigger data-testid="select-exercise-filter">
                  <SelectValue placeholder="All Exercises" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">All Exercises</SelectItem>
                  <SelectItem value="running">TrainTrack</SelectItem>
                  <SelectItem value="cycling">Cycling</SelectItem>
                  <SelectItem value="push-ups">Push-ups</SelectItem>
                  <SelectItem value="squats">Squats</SelectItem>
                  <SelectItem value="deadlifts">Deadlifts</SelectItem>
                  <SelectItem value="bench-press">Bench Press</SelectItem>
                  <SelectItem value="swimming">Swimming</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">Date Range</label>
              <Select value={dateFilter} onValueChange={setDateFilter}>
                <SelectTrigger data-testid="select-date-filter">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="week">Last Week</SelectItem>
                  <SelectItem value="month">Last Month</SelectItem>
                  <SelectItem value="3months">Last 3 Months</SelectItem>
                  <SelectItem value="all">All Time</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">Sort By</label>
              <Select value={sortBy} onValueChange={setSortBy}>
                <SelectTrigger data-testid="select-sort">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="date">Date</SelectItem>
                  <SelectItem value="calories">Calories Burned</SelectItem>
                  <SelectItem value="duration">Duration</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-end">
              <Button 
                variant="outline" 
                className="w-full"
                onClick={() => {
                  setExerciseFilter("");
                  setDateFilter("all");
                  setSortBy("date");
                }}
                data-testid="button-clear-filters"
              >
                Clear Filters
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Workout List */}
      <Card>
        <CardContent className="p-0">
          {sortedWorkouts.length === 0 ? (
            <div className="p-8 text-center text-muted-foreground">
              <Dumbbell className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p>No workouts found matching your filters.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Date & Time</TableHead>
                    <TableHead>Exercise</TableHead>
                    <TableHead>Sets × Reps</TableHead>
                    <TableHead>Duration</TableHead>
                    <TableHead>Calories</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {sortedWorkouts.map((workout: any) => {
                    const { date, time } = formatDate(workout.createdAt);
                    return (
                      <TableRow key={workout.id} className="hover:bg-muted/50">
                        <TableCell>
                          <div>
                            <p className="text-sm font-medium text-foreground">{date}</p>
                            <p className="text-xs text-muted-foreground">{time}</p>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center space-x-3">
                            <div className="w-8 h-8 bg-primary/10 rounded-lg flex items-center justify-center">
                              {getExerciseIcon(workout.exerciseType)}
                            </div>
                            <div>
                              <p className="text-sm font-medium text-foreground">{workout.name}</p>
                              <p className="text-xs text-muted-foreground capitalize">
                                {workout.exerciseType.replace('-', ' ')}
                              </p>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <span className="text-sm text-foreground">
                            {workout.sets && workout.reps ? `${workout.sets} × ${workout.reps}` : "-"}
                          </span>
                        </TableCell>
                        <TableCell>
                          <span className="text-sm text-foreground">{workout.duration} min</span>
                        </TableCell>
                        <TableCell>
                          <span className="text-sm font-medium text-accent">{workout.caloriesBurned}</span>
                        </TableCell>
                        <TableCell>
                          <div className="flex space-x-2">
                            <Button 
                              variant="ghost" 
                              size="sm" 
                              className="text-primary hover:text-primary/80"
                              data-testid={`button-view-workout-${workout.id}`}
                            >
                              <Eye className="w-4 h-4" />
                            </Button>
                            <Button 
                              variant="ghost" 
                              size="sm" 
                              className="text-secondary hover:text-secondary/80"
                              data-testid={`button-repeat-workout-${workout.id}`}
                            >
                              <RotateCcw className="w-4 h-4" />
                            </Button>
                            <Button 
                              variant="ghost" 
                              size="sm" 
                              className="text-destructive hover:text-destructive/80"
                              onClick={() => deleteWorkoutMutation.mutate(workout.id)}
                              disabled={deleteWorkoutMutation.isPending}
                              data-testid={`button-delete-workout-${workout.id}`}
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          )}
          
          {/* Pagination */}
          {sortedWorkouts.length > 0 && (
            <div className="bg-muted/50 px-6 py-3 flex items-center justify-between border-t border-border">
              <div className="text-sm text-muted-foreground">
                Showing {sortedWorkouts.length} workout{sortedWorkouts.length !== 1 ? "s" : ""}
              </div>
              <div className="flex space-x-2">
                <Button variant="outline" size="sm" disabled data-testid="button-pagination-previous">
                  Previous
                </Button>
                <Button size="sm" data-testid="button-pagination-1">
                  1
                </Button>
                <Button variant="outline" size="sm" disabled data-testid="button-pagination-next">
                  Next
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </section>
  );
}
