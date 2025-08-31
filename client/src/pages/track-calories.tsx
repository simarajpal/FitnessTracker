import { useState } from "react";
import { useMutation, useQueryClient, useQuery } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertCalorieSchema } from "@shared/schema";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Flame, Utensils } from "lucide-react";
import type { z } from "zod";

type CalorieFormData = z.infer<typeof insertCalorieSchema>;

export default function TrackCalories() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState<"food" | "burn">("food");

  const { data: progressData } = useQuery({
    queryKey: ["/api/progress"],
  });

  const { data: calories } = useQuery({
    queryKey: ["/api/calories"],
  });

  const foodForm = useForm<CalorieFormData>({
    resolver: zodResolver(insertCalorieSchema),
    defaultValues: {
      type: "food",
      name: "",
      calories: undefined,
      mealType: "",
      protein: undefined,
      carbs: undefined,
    },
  });

  const burnForm = useForm<CalorieFormData>({
    resolver: zodResolver(insertCalorieSchema),
    defaultValues: {
      type: "burn",
      name: "",
      calories: undefined,
      activity: "",
      duration: undefined,
    },
  });

  const createCalorieMutation = useMutation({
    mutationFn: (data: CalorieFormData) =>
      apiRequest("POST", "/api/calories", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/calories"] });
      queryClient.invalidateQueries({ queryKey: ["/api/progress"] });
      toast({
        title: "Calorie entry logged successfully!",
        description: "Your entry has been saved.",
      });
      if (activeTab === "food") {
        foodForm.reset();
      } else {
        burnForm.reset();
      }
    },
    onError: (error) => {
      toast({
        title: "Error logging calorie entry",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const onFoodSubmit = (data: CalorieFormData) => {
    createCalorieMutation.mutate({ ...data, type: "food" });
  };

  const onBurnSubmit = (data: CalorieFormData) => {
    createCalorieMutation.mutate({ ...data, type: "burn" });
  };

  const calorieBalance = progressData?.calorieBalance || {
    consumed: 0,
    burned: 0,
    net: 0,
    goal: 2000,
  };

  const recentMeals = calories?.filter((c: any) => c.type === "food").slice(-3) || [];

  const quickAddItems = [
    { name: "Banana", calories: 105 },
    { name: "Apple", calories: 95 },
    { name: "Coffee", calories: 5 },
    { name: "Water", calories: 0 },
  ];

  const quickAdd = (item: { name: string; calories: number }) => {
    createCalorieMutation.mutate({
      type: "food",
      name: item.name,
      calories: item.calories,
      mealType: "snack",
    });
  };

  return (
    <section className="p-6">
      <div className="mb-8">
        <h2 className="text-3xl font-bold text-foreground mb-2">Track Calories</h2>
        <p className="text-muted-foreground">Monitor your daily calorie intake and expenditure to achieve your fitness goals.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Calorie Forms */}
        <div className="lg:col-span-2 space-y-6">
          {/* Tab Selector */}
          <div className="flex space-x-1 bg-muted rounded-lg p-1">
            <button
              className={`flex-1 px-4 py-2 text-sm font-medium rounded-md transition-colors ${
                activeTab === "food"
                  ? "bg-background text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              }`}
              onClick={() => setActiveTab("food")}
              data-testid="button-tab-food"
            >
              <Utensils className="w-4 h-4 inline mr-2" />
              Food Intake
            </button>
            <button
              className={`flex-1 px-4 py-2 text-sm font-medium rounded-md transition-colors ${
                activeTab === "burn"
                  ? "bg-background text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              }`}
              onClick={() => setActiveTab("burn")}
              data-testid="button-tab-burn"
            >
              <Flame className="w-4 h-4 inline mr-2" />
              Calorie Burn
            </button>
          </div>

          {/* Food Intake Form */}
          {activeTab === "food" && (
            <Card>
              <CardHeader>
                <CardTitle>Log Food Intake</CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={foodForm.handleSubmit(onFoodSubmit)} className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="food-name">Food Item</Label>
                      <Input
                        id="food-name"
                        placeholder="e.g., Grilled Chicken Breast"
                        {...foodForm.register("name")}
                        data-testid="input-food-name"
                      />
                    </div>
                    <div>
                      <Label htmlFor="meal-type">Meal Type</Label>
                      <Select 
                        value={foodForm.watch("mealType") || ""} 
                        onValueChange={(value) => foodForm.setValue("mealType", value)}
                      >
                        <SelectTrigger data-testid="select-meal-type">
                          <SelectValue placeholder="Select Meal" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="breakfast">Breakfast</SelectItem>
                          <SelectItem value="lunch">Lunch</SelectItem>
                          <SelectItem value="dinner">Dinner</SelectItem>
                          <SelectItem value="snack">Snack</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <Label htmlFor="food-calories">Calories</Label>
                      <Input
                        id="food-calories"
                        type="number"
                        placeholder="350"
                        min="1"
                        {...foodForm.register("calories", { valueAsNumber: true })}
                        data-testid="input-food-calories"
                      />
                    </div>
                    <div>
                      <Label htmlFor="protein">Protein (g)</Label>
                      <Input
                        id="protein"
                        type="number"
                        placeholder="25"
                        min="0"
                        step="0.1"
                        {...foodForm.register("protein", { valueAsNumber: true })}
                        data-testid="input-protein"
                      />
                    </div>
                    <div>
                      <Label htmlFor="carbs">Carbs (g)</Label>
                      <Input
                        id="carbs"
                        type="number"
                        placeholder="15"
                        min="0"
                        step="0.1"
                        {...foodForm.register("carbs", { valueAsNumber: true })}
                        data-testid="input-carbs"
                      />
                    </div>
                  </div>

                  <Button 
                    type="submit" 
                    className="w-full bg-secondary hover:bg-secondary/90"
                    disabled={createCalorieMutation.isPending}
                    data-testid="button-add-food"
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    {createCalorieMutation.isPending ? "Adding..." : "Add Food"}
                  </Button>
                </form>
              </CardContent>
            </Card>
          )}

          {/* Calorie Burn Form */}
          {activeTab === "burn" && (
            <Card>
              <CardHeader>
                <CardTitle>Log Calorie Burn</CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={burnForm.handleSubmit(onBurnSubmit)} className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="activity">Activity</Label>
                      <Select 
                        value={burnForm.watch("activity") || ""} 
                        onValueChange={(value) => burnForm.setValue("activity", value)}
                      >
                        <SelectTrigger data-testid="select-activity">
                          <SelectValue placeholder="Select Activity" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="walking">Walking</SelectItem>
                          <SelectItem value="running">Running</SelectItem>
                          <SelectItem value="cycling">Cycling</SelectItem>
                          <SelectItem value="swimming">Swimming</SelectItem>
                          <SelectItem value="strength-training">Strength Training</SelectItem>
                          <SelectItem value="yoga">Yoga</SelectItem>
                          <SelectItem value="other">Other</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label htmlFor="burn-duration">Duration (minutes)</Label>
                      <Input
                        id="burn-duration"
                        type="number"
                        placeholder="30"
                        min="1"
                        {...burnForm.register("duration", { valueAsNumber: true })}
                        data-testid="input-burn-duration"
                      />
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="burn-calories">Calories Burned</Label>
                    <Input
                      id="burn-calories"
                      type="number"
                      placeholder="280"
                      min="1"
                      {...burnForm.register("calories", { valueAsNumber: true })}
                      data-testid="input-burn-calories"
                    />
                  </div>

                  <Button 
                    type="submit" 
                    className="w-full bg-accent hover:bg-accent/90"
                    disabled={createCalorieMutation.isPending}
                    data-testid="button-log-burn"
                  >
                    <Flame className="w-4 h-4 mr-2" />
                    {createCalorieMutation.isPending ? "Logging..." : "Log Burn"}
                  </Button>
                </form>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Daily Summary */}
        <div className="space-y-6">
          {/* Calorie Balance */}
          <Card>
            <CardHeader>
              <CardTitle>Today's Balance</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {/* Goal Progress */}
                <div className="text-center">
                  <div className="text-3xl font-bold text-foreground mb-2" data-testid="text-net-calories">
                    {calorieBalance.net >= 0 ? "+" : ""}{calorieBalance.net}
                  </div>
                  <p className="text-sm text-muted-foreground">Net Calories</p>
                  <p className="text-xs text-secondary mt-1">
                    {Math.abs(calorieBalance.goal - calorieBalance.consumed)} {calorieBalance.consumed < calorieBalance.goal ? "under" : "over"} goal
                  </p>
                </div>

                {/* Intake vs Burn */}
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Consumed</span>
                    <span className="text-sm font-medium text-secondary" data-testid="text-consumed">
                      {calorieBalance.consumed}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Burned</span>
                    <span className="text-sm font-medium text-accent" data-testid="text-burned">
                      {calorieBalance.burned}
                    </span>
                  </div>
                  <div className="flex justify-between items-center pt-2 border-t border-border">
                    <span className="text-sm font-medium text-foreground">Goal</span>
                    <span className="text-sm font-medium text-foreground" data-testid="text-goal">
                      {calorieBalance.goal}
                    </span>
                  </div>
                </div>

                {/* Progress Bar */}
                <div className="space-y-2">
                  <div className="flex justify-between text-xs text-muted-foreground">
                    <span>Progress</span>
                    <span>{Math.round((calorieBalance.consumed / calorieBalance.goal) * 100)}%</span>
                  </div>
                  <div className="w-full bg-muted rounded-full h-2">
                    <div 
                      className="bg-secondary h-2 rounded-full transition-all" 
                      style={{ width: `${Math.min((calorieBalance.consumed / calorieBalance.goal) * 100, 100)}%` }}
                    />
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Recent Meals */}
          <Card>
            <CardHeader>
              <CardTitle>Recent Meals</CardTitle>
            </CardHeader>
            <CardContent>
              {recentMeals.length === 0 ? (
                <p className="text-muted-foreground text-center py-4">No meals logged today</p>
              ) : (
                <div className="space-y-3">
                  {recentMeals.map((meal: any) => (
                    <div key={meal.id} className="flex justify-between items-center py-2">
                      <div>
                        <p className="text-sm font-medium text-foreground">{meal.name}</p>
                        <p className="text-xs text-muted-foreground">{meal.mealType}</p>
                      </div>
                      <span className="text-sm text-foreground">{meal.calories} cal</span>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Quick Add */}
          <Card>
            <CardHeader>
              <CardTitle>Quick Add</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-2">
                {quickAddItems.map((item) => (
                  <button
                    key={item.name}
                    className="p-2 bg-muted hover:bg-muted/80 rounded-md text-xs text-foreground transition-colors"
                    onClick={() => quickAdd(item)}
                    data-testid={`button-quick-add-${item.name.toLowerCase()}`}
                  >
                    {item.name}<br/>
                    <span className="text-muted-foreground">{item.calories} cal</span>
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
