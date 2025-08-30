import {
  users,
  activities,
  carbonScores,
  achievements,
  userAchievements,
  goals,
  type User,
  type UpsertUser,
  type Activity,
  type InsertActivity,
  type CarbonScore,
  type Achievement,
  type UserAchievement,
  type Goal,
  type InsertGoal,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, asc, and, gte, lte, sql, sum } from "drizzle-orm";

export interface IStorage {
  // User operations - required for Replit Auth
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  
  // Activity operations
  createActivity(activity: InsertActivity & { co2Emissions: number }): Promise<Activity>;
  getUserActivities(userId: string, limit?: number): Promise<Activity[]>;
  getActivitiesByDateRange(userId: string, startDate: string, endDate: string): Promise<Activity[]>;
  
  // Carbon score operations
  getUserCarbonScores(userId: string, period: string): Promise<CarbonScore[]>;
  createCarbonScore(score: Omit<CarbonScore, 'id' | 'createdAt'>): Promise<CarbonScore>;
  
  // Achievement operations
  getAllAchievements(): Promise<Achievement[]>;
  getUserAchievements(userId: string): Promise<(UserAchievement & { achievement: Achievement })[]>;
  awardAchievement(userId: string, achievementId: number): Promise<UserAchievement>;
  
  // Goal operations
  getUserGoals(userId: string): Promise<Goal[]>;
  createGoal(goal: InsertGoal): Promise<Goal>;
  updateGoal(id: number, updates: Partial<Goal>): Promise<Goal>;
  
  // Leaderboard operations
  getLeaderboard(limit?: number): Promise<(User & { totalCO2: number })[]>;
  
  // Dashboard data
  getUserDashboardData(userId: string): Promise<{
    currentMonthCO2: number;
    lastMonthCO2: number;
    activityBreakdown: { category: string; total: number; percentage: number }[];
    recentActivities: Activity[];
  }>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  async createActivity(activity: InsertActivity & { co2Emissions: number }): Promise<Activity> {
    const [newActivity] = await db.insert(activities).values({
      userId: activity.userId,
      category: activity.category,
      subcategory: activity.subcategory,
      amount: activity.amount.toString(),
      unit: activity.unit,
      co2Emissions: activity.co2Emissions.toString(),
      date: activity.date,
    }).returning();
    return newActivity;
  }

  async getUserActivities(userId: string, limit = 50): Promise<Activity[]> {
    return await db
      .select()
      .from(activities)
      .where(eq(activities.userId, userId))
      .orderBy(desc(activities.date))
      .limit(limit);
  }

  async getActivitiesByDateRange(userId: string, startDate: string, endDate: string): Promise<Activity[]> {
    return await db
      .select()
      .from(activities)
      .where(
        and(
          eq(activities.userId, userId),
          gte(activities.date, startDate),
          lte(activities.date, endDate)
        )
      )
      .orderBy(desc(activities.date));
  }

  async getUserCarbonScores(userId: string, period: string): Promise<CarbonScore[]> {
    return await db
      .select()
      .from(carbonScores)
      .where(
        and(
          eq(carbonScores.userId, userId),
          eq(carbonScores.period, period)
        )
      )
      .orderBy(desc(carbonScores.periodStart));
  }

  async createCarbonScore(score: Omit<CarbonScore, 'id' | 'createdAt'>): Promise<CarbonScore> {
    const [newScore] = await db.insert(carbonScores).values(score).returning();
    return newScore;
  }

  async getAllAchievements(): Promise<Achievement[]> {
    return await db.select().from(achievements);
  }

  async getUserAchievements(userId: string): Promise<(UserAchievement & { achievement: Achievement })[]> {
    const results = await db
      .select({
        id: userAchievements.id,
        userId: userAchievements.userId,
        achievementId: userAchievements.achievementId,
        earnedAt: userAchievements.earnedAt,
        achievement: achievements,
      })
      .from(userAchievements)
      .innerJoin(achievements, eq(userAchievements.achievementId, achievements.id))
      .where(eq(userAchievements.userId, userId))
      .orderBy(desc(userAchievements.earnedAt));
    
    return results as (UserAchievement & { achievement: Achievement })[];
  }

  async awardAchievement(userId: string, achievementId: number): Promise<UserAchievement> {
    const [award] = await db
      .insert(userAchievements)
      .values({ userId, achievementId })
      .returning();
    return award;
  }

  async getUserGoals(userId: string): Promise<Goal[]> {
    return await db
      .select()
      .from(goals)
      .where(eq(goals.userId, userId))
      .orderBy(asc(goals.targetDate));
  }

  async createGoal(goal: InsertGoal): Promise<Goal> {
    const [newGoal] = await db.insert(goals).values({
      ...goal,
      targetValue: goal.targetValue.toString(),
    }).returning();
    return newGoal;
  }

  async updateGoal(id: number, updates: Partial<Goal>): Promise<Goal> {
    const [updatedGoal] = await db
      .update(goals)
      .set(updates)
      .where(eq(goals.id, id))
      .returning();
    return updatedGoal;
  }

  async getLeaderboard(limit = 10): Promise<(User & { totalCO2: number })[]> {
    const currentDate = new Date();
    const currentMonth = currentDate.toISOString().slice(0, 7) + '-01';
    const nextMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1).toISOString().slice(0, 10);
    
    const results = await db
      .select({
        id: users.id,
        email: users.email,
        firstName: users.firstName,
        lastName: users.lastName,
        profileImageUrl: users.profileImageUrl,
        monthlyTarget: users.monthlyTarget,
        createdAt: users.createdAt,
        updatedAt: users.updatedAt,
        totalCO2: sql<number>`COALESCE(SUM(CAST(${activities.co2Emissions} AS DECIMAL)), 0)`,
      })
      .from(users)
      .leftJoin(activities, and(
        eq(activities.userId, users.id),
        gte(activities.date, currentMonth),
        lte(activities.date, nextMonth)
      ))
      .groupBy(users.id)
      .orderBy(sql`COALESCE(SUM(CAST(${activities.co2Emissions} AS DECIMAL)), 0) ASC`)
      .limit(limit);
    
    return results.map(result => ({
      ...result,
      totalCO2: Number(result.totalCO2) || 0
    }));
  }

  async getUserDashboardData(userId: string): Promise<{
    currentMonthCO2: number;
    lastMonthCO2: number;
    activityBreakdown: { category: string; total: number; percentage: number }[];
    recentActivities: Activity[];
  }> {
    const currentDate = new Date();
    const currentMonthStart = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1).toISOString().slice(0, 10);
    const nextMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1).toISOString().slice(0, 10);
    const lastMonthStart = new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1).toISOString().slice(0, 10);

    // Get current month CO2
    const currentMonthResult = await db
      .select({
        total: sql<number>`COALESCE(SUM(CAST(${activities.co2Emissions} AS DECIMAL)), 0)`,
      })
      .from(activities)
      .where(
        and(
          eq(activities.userId, userId),
          gte(activities.date, currentMonthStart),
          lte(activities.date, nextMonth)
        )
      );

    // Get last month CO2
    const lastMonthResult = await db
      .select({
        total: sql<number>`COALESCE(SUM(CAST(${activities.co2Emissions} AS DECIMAL)), 0)`,
      })
      .from(activities)
      .where(
        and(
          eq(activities.userId, userId),
          gte(activities.date, lastMonthStart),
          lte(activities.date, currentMonthStart)
        )
      );

    // Get activity breakdown for current month
    const breakdownResult = await db
      .select({
        category: activities.category,
        total: sql<number>`SUM(CAST(${activities.co2Emissions} AS DECIMAL))`,
      })
      .from(activities)
      .where(
        and(
          eq(activities.userId, userId),
          gte(activities.date, currentMonthStart),
          lte(activities.date, nextMonth)
        )
      )
      .groupBy(activities.category);

    const totalCO2 = breakdownResult.reduce((sum, item) => sum + Number(item.total), 0);
    const activityBreakdown = breakdownResult.map(item => ({
      category: item.category,
      total: Number(item.total),
      percentage: totalCO2 > 0 ? Math.round((Number(item.total) / totalCO2) * 100) : 0,
    }));

    // Get recent activities
    const recentActivities = await this.getUserActivities(userId, 10);

    return {
      currentMonthCO2: Number(currentMonthResult[0]?.total || 0),
      lastMonthCO2: Number(lastMonthResult[0]?.total || 0),
      activityBreakdown,
      recentActivities,
    };
  }
}

export const storage = new DatabaseStorage();
