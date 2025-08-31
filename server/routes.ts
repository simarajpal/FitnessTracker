import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertWorkoutSchema, insertCalorieSchema } from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  // Workout routes
  app.post("/api/workouts", async (req, res) => {
    try {
      const workoutData = insertWorkoutSchema.parse(req.body);
      const workout = await storage.createWorkout(workoutData);
      res.json(workout);
    } catch (error) {
      console.error("Error creating workout:", error);
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: "Invalid workout data", errors: error.errors });
      } else {
        res.status(500).json({ message: "Failed to create workout" });
      }
    }
  });

  app.get("/api/workouts", async (req, res) => {
    try {
      const workouts = await storage.getWorkouts();
      res.json(workouts);
    } catch (error) {
      console.error("Error fetching workouts:", error);
      res.status(500).json({ message: "Failed to fetch workouts" });
    }
  });

  app.delete("/api/workouts/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const deleted = await storage.deleteWorkout(id);
      if (deleted) {
        res.json({ message: "Workout deleted successfully" });
      } else {
        res.status(404).json({ message: "Workout not found" });
      }
    } catch (error) {
      console.error("Error deleting workout:", error);
      res.status(500).json({ message: "Failed to delete workout" });
    }
  });

  // Calorie routes
  app.post("/api/calories", async (req, res) => {
    try {
      const calorieData = insertCalorieSchema.parse(req.body);
      const calorie = await storage.createCalorie(calorieData);
      res.json(calorie);
    } catch (error) {
      console.error("Error creating calorie entry:", error);
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: "Invalid calorie data", errors: error.errors });
      } else {
        res.status(500).json({ message: "Failed to create calorie entry" });
      }
    }
  });

  app.get("/api/calories", async (req, res) => {
    try {
      const calories = await storage.getCalories();
      res.json(calories);
    } catch (error) {
      console.error("Error fetching calories:", error);
      res.status(500).json({ message: "Failed to fetch calories" });
    }
  });

  // Progress data route
  app.get("/api/progress", async (req, res) => {
    try {
      const workouts = await storage.getWorkouts();
      const calories = await storage.getCalories();
      
      // Calculate stats for the last 7 days
      const now = new Date();
      const sevenDaysAgo = new Date(now.getTime() - (7 * 24 * 60 * 60 * 1000));
      
      const recentWorkouts = workouts.filter(w => new Date(w.createdAt) >= sevenDaysAgo);
      const recentCalories = calories.filter(c => new Date(c.createdAt) >= sevenDaysAgo);
      
      const totalCaloriesBurned = recentWorkouts.reduce((sum, w) => sum + w.caloriesBurned, 0);
      const totalActiveMinutes = recentWorkouts.reduce((sum, w) => sum + w.duration, 0);
      const totalWorkouts = recentWorkouts.length;
      
      const foodCalories = recentCalories.filter(c => c.type === 'food');
      const burnCalories = recentCalories.filter(c => c.type === 'burn');
      
      const totalConsumed = foodCalories.reduce((sum, c) => sum + c.calories, 0);
      const totalBurned = burnCalories.reduce((sum, c) => sum + c.calories, 0) + totalCaloriesBurned;
      
      // Generate daily data for charts
      const dailyData = [];
      for (let i = 6; i >= 0; i--) {
        const date = new Date(now.getTime() - (i * 24 * 60 * 60 * 1000));
        const dayStart = new Date(date.getFullYear(), date.getMonth(), date.getDate());
        const dayEnd = new Date(dayStart.getTime() + (24 * 60 * 60 * 1000));
        
        const dayWorkouts = workouts.filter(w => {
          const workoutDate = new Date(w.createdAt);
          return workoutDate >= dayStart && workoutDate < dayEnd;
        });
        
        const dayCalories = calories.filter(c => {
          const calorieDate = new Date(c.createdAt);
          return calorieDate >= dayStart && calorieDate < dayEnd;
        });
        
        const dayConsumed = dayCalories.filter(c => c.type === 'food').reduce((sum, c) => sum + c.calories, 0);
        const dayBurned = dayCalories.filter(c => c.type === 'burn').reduce((sum, c) => sum + c.calories, 0) + 
                          dayWorkouts.reduce((sum, w) => sum + w.caloriesBurned, 0);
        
        dailyData.push({
          date: date.toLocaleDateString('en-US', { weekday: 'short' }),
          workouts: dayWorkouts.length,
          caloriesBurned: dayBurned,
          caloriesConsumed: dayConsumed,
        });
      }
      
      res.json({
        stats: {
          caloriesBurned: totalCaloriesBurned,
          activeMinutes: totalActiveMinutes,
          workouts: totalWorkouts,
          steps: 8247, // Mock data for steps as it's not tracked in our schema
        },
        calorieBalance: {
          consumed: totalConsumed,
          burned: totalBurned,
          net: totalConsumed - totalBurned,
          goal: 2000,
        },
        dailyData,
        recentActivity: recentWorkouts.slice(-5).reverse().map(workout => ({
          id: workout.id,
          name: workout.name,
          type: 'workout',
          details: `${workout.duration} min • ${workout.caloriesBurned} calories burned`,
          time: getRelativeTime(workout.createdAt),
        })),
      });
    } catch (error) {
      console.error("Error fetching progress data:", error);
      res.status(500).json({ message: "Failed to fetch progress data" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}

function getRelativeTime(date: Date): string {
  const now = new Date();
  const diffMs = now.getTime() - new Date(date).getTime();
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
  
  if (diffHours < 1) {
    const diffMinutes = Math.floor(diffMs / (1000 * 60));
    return `${diffMinutes} minutes ago`;
  } else if (diffHours < 24) {
    return `${diffHours} hours ago`;
  } else {
    const diffDays = Math.floor(diffHours / 24);
    return `${diffDays} days ago`;
  }
}
