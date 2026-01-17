import { pgTable, text, serial, integer, boolean, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// === TABLE DEFINITIONS ===

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  avatar: text("avatar").notNull(), // Emoji or icon name
  score: integer("score").default(0).notNull(),
  color: text("color").notNull(), // Theme color for the user
});

export const goals = pgTable("goals", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  title: text("title").notNull(),
  difficulty: text("difficulty").notNull(), // 'Low', 'Medium', 'High'
  points: integer("points").notNull(),
  completed: boolean("completed").default(false).notNull(),
  completedAt: timestamp("completed_at"),
  deadline: timestamp("deadline").notNull(),
  helpedByUserId: integer("helped_by_user_id"), // ID of user who helped, if any
});

// === SCHEMAS ===

export const insertUserSchema = createInsertSchema(users).omit({ id: true, score: true });
export const insertGoalSchema = createInsertSchema(goals).omit({ id: true, completed: true, completedAt: true, helpedByUserId: true }).extend({
  deadline: z.coerce.date()
});

// === TYPES ===

export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;

export type Goal = typeof goals.$inferSelect;
export type InsertGoal = z.infer<typeof insertGoalSchema>;

// Request types
export type CreateGoalRequest = InsertGoal;
export type CompleteGoalRequest = {
  helpedByUserId?: number; // Optional: if someone helped
};

// Response types
export type UserResponse = User;
export type GoalResponse = Goal;
export type StatsResponse = {
  totalScore: number;
  weeklyScore: number;
  history: { week: string; score: number }[]; // Last 12 weeks
  rank: 'Bronze' | 'Silver' | 'Gold' | 'None';
};
