import { db } from "./db";
import {
  users, goals,
  type User, type InsertUser,
  type Goal, type InsertGoal,
  type StatsResponse
} from "@shared/schema";
import { eq, desc, and, sql, gte } from "drizzle-orm";

export interface IStorage {
  // Users
  getUsers(): Promise<User[]>;
  getUser(id: number): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: number, user: Partial<InsertUser>): Promise<User>;
  updateUserScore(id: number, points: number): Promise<void>;

  // Goals
  getGoals(userId?: number): Promise<Goal[]>;
  createGoal(goal: InsertGoal): Promise<Goal>;
  completeGoal(id: number, helpedByUserId?: number): Promise<Goal>;

  // Stats
  getStats(): Promise<StatsResponse>;
}

export class MemStorage implements IStorage {
  private users: Map<number, User>;
  private goals: Map<number, Goal>;
  private currentUserId: number;
  private currentGoalId: number;

  constructor() {
    this.users = new Map();
    this.goals = new Map();
    this.currentUserId = 1;
    this.currentGoalId = 1;
  }

  async getUsers(): Promise<User[]> {
    return Array.from(this.users.values());
  }

  async getUser(id: number): Promise<User | undefined> {
    return this.users.get(id);
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = this.currentUserId++;
    const user: User = { ...insertUser, id, score: 0 };
    this.users.set(id, user);
    return user;
  }

  async updateUser(id: number, updateUser: Partial<InsertUser>): Promise<User> {
    const user = this.users.get(id);
    if (!user) throw new Error("User not found");
    const updatedUser = { ...user, ...updateUser };
    this.users.set(id, updatedUser);
    return updatedUser;
  }

  async updateUserScore(id: number, points: number): Promise<void> {
    const user = this.users.get(id);
    if (user) {
      user.score += points;
      this.users.set(id, user);
    }
  }

  async getGoals(userId?: number): Promise<Goal[]> {
    let goals = Array.from(this.goals.values());
    if (userId) {
      goals = goals.filter(g => g.userId === userId);
    }
    return goals.sort((a, b) => b.id - a.id);
  }

  async createGoal(insertGoal: InsertGoal): Promise<Goal> {
    const id = this.currentGoalId++;
    const goal: Goal = {
      ...insertGoal,
      id,
      completed: false,
      completedAt: null,
      helpedByUserId: null
    };
    this.goals.set(id, goal);
    return goal;
  }

  async completeGoal(id: number, helpedByUserId?: number): Promise<Goal> {
    const goal = this.goals.get(id);
    if (!goal) throw new Error("Goal not found");

    const completedAt = new Date();
    const now = new Date();
    const diffTime = goal.deadline.getTime() - now.getTime();
    const diffDays = Math.max(0.01, diffTime / (1000 * 60 * 60 * 24));
    const urgency = goal.points * -Math.log(diffDays * 0.01);

    let pointsToAward = goal.points;
    if (urgency > 100) {
      pointsToAward *= 2;
    }

    const updatedGoal = { ...goal, completed: true, completedAt, helpedByUserId: helpedByUserId ?? null };
    this.goals.set(id, updatedGoal);

    // Add points to the user who owns the goal
    await this.updateUserScore(updatedGoal.userId, pointsToAward);

    // If someone helped, give them 5% points
    if (helpedByUserId) {
      const bonusPoints = Math.ceil(pointsToAward * 0.05);
      await this.updateUserScore(helpedByUserId, bonusPoints);
    }

    return updatedGoal;
  }

  async getStats(): Promise<StatsResponse> {
    const allUsers = await this.getUsers();
    const totalScore = allUsers.reduce((sum, user) => sum + user.score, 0);

    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const weeklyGoals = Array.from(this.goals.values()).filter(g =>
      g.completed && g.completedAt && g.completedAt >= sevenDaysAgo
    );

    const weeklyScore = weeklyGoals.reduce((sum, goal) => sum + goal.points, 0);

    const history = Array.from({ length: 12 }).map((_, i) => ({
      week: `Week ${i + 1}`,
      score: Math.floor(Math.random() * 500) + 100
    }));

    let rank: 'Bronze' | 'Silver' | 'Gold' | 'None' = 'None';
    if (totalScore > 1500) rank = 'Gold';
    else if (totalScore > 1000) rank = 'Silver';
    else if (totalScore > 500) rank = 'Bronze';

    return { totalScore, weeklyScore, history, rank };
  }
}

export class DatabaseStorage implements IStorage {
  async getUsers(): Promise<User[]> {
    return await db.select().from(users).orderBy(users.id);
  }

  async getUser(id: number): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async createUser(user: InsertUser): Promise<User> {
    const [newUser] = await db.insert(users).values(user).returning();
    return newUser;
  }

  async updateUser(id: number, updateUser: Partial<InsertUser>): Promise<User> {
    const [updatedUser] = await db
      .update(users)
      .set(updateUser)
      .where(eq(users.id, id))
      .returning();
    if (!updatedUser) throw new Error("User not found");
    return updatedUser;
  }

  async updateUserScore(id: number, points: number): Promise<void> {
    await db
      .update(users)
      .set({ score: sql`${users.score} + ${points}` })
      .where(eq(users.id, id));
  }

  async getGoals(userId?: number): Promise<Goal[]> {
    if (userId) {
      return await db.select().from(goals).where(eq(goals.userId, userId)).orderBy(desc(goals.id));
    }
    return await db.select().from(goals).orderBy(desc(goals.id));
  }

  async createGoal(goal: InsertGoal): Promise<Goal> {
    const [newGoal] = await db.insert(goals).values(goal).returning();
    return newGoal;
  }

  async completeGoal(id: number, helpedByUserId?: number): Promise<Goal> {
    const completedAt = new Date();

    const [goal] = await db.select().from(goals).where(eq(goals.id, id));
    if (!goal) throw new Error("Goal not found");

    const now = new Date();
    const diffTime = goal.deadline.getTime() - now.getTime();
    const diffDays = Math.max(0.01, diffTime / (1000 * 60 * 60 * 24));
    const urgency = goal.points * -Math.log(diffDays * 0.01);

    let pointsToAward = goal.points;
    if (urgency > 100) {
      pointsToAward *= 2;
    }

    const [updatedGoal] = await db
      .update(goals)
      .set({ completed: true, completedAt, helpedByUserId })
      .where(eq(goals.id, id))
      .returning();

    // Add points to the user who owns the goal
    if (updatedGoal) {
      await this.updateUserScore(updatedGoal.userId, pointsToAward);

      // If someone helped, give them 5% points
      if (helpedByUserId) {
        const bonusPoints = Math.ceil(pointsToAward * 0.05);
        await this.updateUserScore(helpedByUserId, bonusPoints);
      }
    }

    return updatedGoal;
  }

  async getStats(): Promise<StatsResponse> {
    // Calculate total score from users
    const allUsers = await this.getUsers();
    const totalScore = allUsers.reduce((sum, user) => sum + user.score, 0);

    // Calculate weekly score (goals completed in last 7 days)
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const weeklyGoals = await db.select()
      .from(goals)
      .where(and(
        eq(goals.completed, true),
        gte(goals.completedAt, sevenDaysAgo)
      ));

    const weeklyScore = weeklyGoals.reduce((sum, goal) => sum + goal.points, 0);

    // Mock history for now (or calculate real if enough data)
    // We'll generate a consistent "fake" history based on the current date for the demo
    const history = Array.from({ length: 12 }).map((_, i) => ({
      week: `Week ${i + 1}`,
      score: Math.floor(Math.random() * 500) + 100 // Placeholder data
    }));

    // Determine Rank
    let rank: 'Bronze' | 'Silver' | 'Gold' | 'None' = 'None';
    if (totalScore > 1500) rank = 'Gold';
    else if (totalScore > 1000) rank = 'Silver';
    else if (totalScore > 500) rank = 'Bronze';

    return {
      totalScore,
      weeklyScore,
      history,
      rank
    };
  }
}

export const storage = process.env.DATABASE_URL ? new DatabaseStorage() : new MemStorage();
