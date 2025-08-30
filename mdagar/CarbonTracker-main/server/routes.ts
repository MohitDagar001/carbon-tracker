import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { CarbonCalculator } from "./services/carbonCalculator";
import { insertActivitySchema, insertGoalSchema } from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  await setupAuth(app);

  // Auth routes
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Activity routes
  app.post('/api/activities', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      console.log("Creating activity for user:", userId);
      console.log("Request body:", req.body);
      
      const activityData = insertActivitySchema.parse({ ...req.body, userId });
      console.log("Parsed activity data:", activityData);
      
      // Calculate CO2 emissions
      const calculation = CarbonCalculator.calculate({
        category: activityData.category,
        subcategory: activityData.subcategory,
        amount: activityData.amount,
        unit: activityData.unit,
      });
      console.log("Calculated CO2:", calculation);

      const activity = await storage.createActivity({
        ...activityData,
        co2Emissions: calculation.co2Emissions,
      });
      console.log("Created activity:", activity);

      res.json({ activity, calculation });
    } catch (error) {
      console.error("Error creating activity:", error);
      if (error instanceof z.ZodError) {
        console.error("Validation errors:", error.errors);
        res.status(400).json({ message: "Validation failed", errors: error.errors });
      } else {
        res.status(400).json({ message: "Failed to create activity", error: error instanceof Error ? error.message : String(error) });
      }
    }
  });

  app.get('/api/activities', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const limit = req.query.limit ? parseInt(req.query.limit) : undefined;
      const activities = await storage.getUserActivities(userId, limit);
      res.json(activities);
    } catch (error) {
      console.error("Error fetching activities:", error);
      res.status(500).json({ message: "Failed to fetch activities" });
    }
  });

  // Dashboard data
  app.get('/api/dashboard', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const dashboardData = await storage.getUserDashboardData(userId);
      res.json(dashboardData);
    } catch (error) {
      console.error("Error fetching dashboard data:", error);
      res.status(500).json({ message: "Failed to fetch dashboard data" });
    }
  });

  // Leaderboard
  app.get('/api/leaderboard', isAuthenticated, async (req: any, res) => {
    try {
      const limit = req.query.limit ? parseInt(req.query.limit) : 10;
      const leaderboard = await storage.getLeaderboard(limit);
      res.json(leaderboard);
    } catch (error) {
      console.error("Error fetching leaderboard:", error);
      res.status(500).json({ message: "Failed to fetch leaderboard" });
    }
  });

  // Achievement routes
  app.get('/api/achievements', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const achievements = await storage.getUserAchievements(userId);
      res.json(achievements);
    } catch (error) {
      console.error("Error fetching achievements:", error);
      res.status(500).json({ message: "Failed to fetch achievements" });
    }
  });

  // Goal routes
  app.get('/api/goals', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const goals = await storage.getUserGoals(userId);
      res.json(goals);
    } catch (error) {
      console.error("Error fetching goals:", error);
      res.status(500).json({ message: "Failed to fetch goals" });
    }
  });

  app.post('/api/goals', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      console.log("Creating goal for user:", userId);
      console.log("Request body:", req.body);
      
      const goalData = insertGoalSchema.parse({ ...req.body, userId });
      console.log("Parsed goal data:", goalData);
      
      const goal = await storage.createGoal(goalData);
      console.log("Created goal:", goal);
      
      res.json(goal);
    } catch (error) {
      console.error("Error creating goal:", error);
      if (error instanceof z.ZodError) {
        console.error("Validation errors:", error.errors);
        res.status(400).json({ message: "Validation failed", errors: error.errors });
      } else {
        res.status(400).json({ message: "Failed to create goal", error: error instanceof Error ? error.message : String(error) });
      }
    }
  });

  // Carbon calculation options
  app.get('/api/carbon-options', isAuthenticated, async (req: any, res) => {
    try {
      const options = CarbonCalculator.getAvailableOptions();
      res.json(options);
    } catch (error) {
      console.error("Error fetching carbon options:", error);
      res.status(500).json({ message: "Failed to fetch carbon options" });
    }
  });

  // Monthly carbon trend data
  app.get('/api/carbon-trend', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const currentYear = new Date().getFullYear();
      const months = [];
      
      for (let month = 1; month <= 12; month++) {
        const startDate = `${currentYear}-${month.toString().padStart(2, '0')}-01`;
        const endDate = new Date(currentYear, month, 0).toISOString().slice(0, 10);
        
        const activities = await storage.getActivitiesByDateRange(userId, startDate, endDate);
        const monthlyTotal = activities.reduce((sum, activity) => sum + parseFloat(activity.co2Emissions), 0);
        
        months.push({
          month: month - 1, // 0-indexed for Chart.js
          total: monthlyTotal,
          label: new Date(currentYear, month - 1).toLocaleDateString('en-US', { month: 'short' }),
        });
      }
      
      res.json(months);
    } catch (error) {
      console.error("Error fetching carbon trend:", error);
      res.status(500).json({ message: "Failed to fetch carbon trend" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
