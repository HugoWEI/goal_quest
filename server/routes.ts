import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import { insertUserSchema, insertGoalSchema } from "@shared/schema";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {

  // Users
  app.get(api.users.list.path, async (req, res) => {
    const users = await storage.getUsers();
    res.json(users);
  });

  app.get(api.users.get.path, async (req, res) => {
    const user = await storage.getUser(Number(req.params.id));
    if (!user) return res.status(404).json({ message: "User not found" });
    res.json(user);
  });

  app.patch(api.users.update.path, async (req, res) => {
    try {
      const id = Number(req.params.id);
      const data = insertUserSchema.partial().parse(req.body);
      const user = await storage.updateUser(id, data);
      res.json(user);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      console.error("Error updating user:", err);
      res.status(500).json({ message: "Failed to update user" });
    }
  });

  // Goals
  app.get(api.goals.list.path, async (req, res) => {
    const userId = req.query.userId ? Number(req.query.userId) : undefined;
    const goals = await storage.getGoals(userId);
    res.json(goals);
  });

  app.post(api.goals.create.path, async (req, res) => {
    try {
      const input = api.goals.create.input.parse(req.body);
      const goal = await storage.createGoal(input);
      res.status(201).json(goal);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      throw err;
    }
  });

  app.post(api.goals.complete.path, async (req, res) => {
    try {
      const { helpedByUserId } = req.body;
      const goal = await storage.completeGoal(Number(req.params.id), helpedByUserId);
      res.json(goal);
    } catch (err) {
      res.status(500).json({ message: "Failed to complete goal" });
    }
  });

  // Stats
  app.get(api.stats.get.path, async (req, res) => {
    const stats = await storage.getStats();
    res.json(stats);
  });

  // Seed Data if empty
  await seedDatabase();

  return httpServer;
}

async function seedDatabase() {
  const users = await storage.getUsers();
  if (users.length === 0) {
    console.log("Seeding database...");

    const alice = await storage.createUser({ name: "Alice", avatar: "🐱", color: "bg-pink-100" });
    const bob = await storage.createUser({ name: "Bob", avatar: "🐹", color: "bg-blue-100" });
    const charlie = await storage.createUser({ name: "Charlie", avatar: "🦦", color: "bg-green-100" });

    // Create some initial goals
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);

    await storage.createGoal({ userId: alice.id, title: "Drink 2L water", difficulty: "Low", points: 100, deadline: tomorrow });
    await storage.createGoal({ userId: alice.id, title: "Finish project report", difficulty: "High", points: 300, deadline: tomorrow });

    await storage.createGoal({ userId: bob.id, title: "Gym workout", difficulty: "Medium", points: 200, deadline: tomorrow });

    await storage.createGoal({ userId: charlie.id, title: "Read 10 pages", difficulty: "Low", points: 100, deadline: tomorrow });

    console.log("Seeding complete!");
  }
}
