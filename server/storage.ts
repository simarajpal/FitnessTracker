import { type User, type InsertUser, type Workout, type InsertWorkout, type Calorie, type InsertCalorie } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // Workout methods
  createWorkout(workout: InsertWorkout): Promise<Workout>;
  getWorkouts(userId?: string): Promise<Workout[]>;
  getWorkoutById(id: string): Promise<Workout | undefined>;
  deleteWorkout(id: string): Promise<boolean>;
  
  // Calorie methods
  createCalorie(calorie: InsertCalorie): Promise<Calorie>;
  getCalories(userId?: string): Promise<Calorie[]>;
  getCaloriesByDateRange(userId: string, startDate: Date, endDate: Date): Promise<Calorie[]>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private workouts: Map<string, Workout>;
  private calories: Map<string, Calorie>;

  constructor() {
    this.users = new Map();
    this.workouts = new Map();
    this.calories = new Map();
    
    // Create a default user for demo purposes
    const defaultUser: User = {
      id: "default-user",
      username: "john_doe",
      password: "password123"
    };
    this.users.set(defaultUser.id, defaultUser);
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  async createWorkout(insertWorkout: InsertWorkout): Promise<Workout> {
    const id = randomUUID();
    const workout: Workout = {
      ...insertWorkout,
      id,
      userId: "default-user", // For demo, always use default user
      createdAt: new Date(),
    };
    this.workouts.set(id, workout);
    return workout;
  }

  async getWorkouts(userId?: string): Promise<Workout[]> {
    const allWorkouts = Array.from(this.workouts.values());
    if (userId) {
      return allWorkouts.filter(workout => workout.userId === userId);
    }
    return allWorkouts.filter(workout => workout.userId === "default-user");
  }

  async getWorkoutById(id: string): Promise<Workout | undefined> {
    return this.workouts.get(id);
  }

  async deleteWorkout(id: string): Promise<boolean> {
    return this.workouts.delete(id);
  }

  async createCalorie(insertCalorie: InsertCalorie): Promise<Calorie> {
    const id = randomUUID();
    const calorie: Calorie = {
      ...insertCalorie,
      id,
      userId: "default-user", // For demo, always use default user
      createdAt: new Date(),
    };
    this.calories.set(id, calorie);
    return calorie;
  }

  async getCalories(userId?: string): Promise<Calorie[]> {
    const allCalories = Array.from(this.calories.values());
    if (userId) {
      return allCalories.filter(calorie => calorie.userId === userId);
    }
    return allCalories.filter(calorie => calorie.userId === "default-user");
  }

  async getCaloriesByDateRange(userId: string, startDate: Date, endDate: Date): Promise<Calorie[]> {
    const userCalories = await this.getCalories(userId);
    return userCalories.filter(calorie => {
      const calorieDate = new Date(calorie.createdAt);
      return calorieDate >= startDate && calorieDate <= endDate;
    });
  }
}

export const storage = new MemStorage();
