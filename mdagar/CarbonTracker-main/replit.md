# EcoTracker - Carbon Footprint Monitoring Application

## Overview

EcoTracker is a full-stack web application for tracking and monitoring carbon footprints. It features a React frontend with TypeScript, Express backend, PostgreSQL database with Drizzle ORM, and Replit authentication. The application allows users to log activities, track emissions, set goals, view leaderboards, and earn achievements.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Build Tool**: Vite for fast development and optimized builds
- **UI Library**: Radix UI components with shadcn/ui design system
- **Styling**: Tailwind CSS with custom CSS variables for theming
- **State Management**: TanStack Query (React Query) for server state management
- **Routing**: Wouter for client-side routing
- **Forms**: React Hook Form with Zod validation
- **Charts**: Recharts for data visualization

### Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript with ES modules
- **Database**: PostgreSQL via Neon serverless
- **ORM**: Drizzle ORM with type-safe queries
- **Authentication**: Replit OIDC integration with session management
- **Session Storage**: PostgreSQL-based session store

### Database Schema
- **Users**: Store user profiles from Replit auth
- **Activities**: Track carbon-emitting activities with calculated CO2 emissions
- **Goals**: Personal carbon reduction targets
- **Achievements**: Gamification system for user engagement
- **Carbon Scores**: Historical emission data for trends
- **Sessions**: Server-side session management

## Key Components

### Authentication System
- **Provider**: Replit OIDC integration
- **Session Management**: PostgreSQL-backed sessions with connect-pg-simple
- **User Management**: Automatic user creation/updates from OIDC claims
- **Security**: HTTP-only cookies with secure flags

### Carbon Calculation Engine
- **Service**: CarbonCalculator with emission factors for different categories
- **Categories**: Transport, electricity, food, waste
- **Calculation**: Real-time CO2 emission calculations based on activity data
- **Units**: Flexible unit system (km, kWh, kg, etc.)

### Activity Tracking
- **Input**: Form-based activity logging with validation
- **Categories**: Transport (car, bus, train, plane), electricity, food, waste
- **Storage**: Normalized data with calculated emissions
- **Visualization**: Charts and graphs for trend analysis

### Gamification Features
- **Achievements**: Badge system for milestones and behaviors
- **Leaderboards**: Community ranking based on carbon footprint
- **Goals**: Personal target setting with progress tracking
- **Progress Tracking**: Visual indicators and notifications

### Dashboard Components
- **Stats Cards**: Monthly emission summaries and comparisons
- **Trend Charts**: Historical carbon footprint visualization
- **Activity Breakdown**: Pie charts showing emission categories
- **Quick Actions**: Modal-based activity logging
- **Goal Progress**: Current goal status and completion rates

## Data Flow

1. **User Authentication**: Replit OIDC → Session creation → User profile sync
2. **Activity Logging**: Form submission → Validation → CO2 calculation → Database storage
3. **Dashboard Loading**: User authentication → Parallel data fetching → Component hydration
4. **Real-time Updates**: Activity creation → Cache invalidation → UI refresh
5. **Achievement System**: Activity triggers → Achievement evaluation → Badge awards

## External Dependencies

### Core Infrastructure
- **Database**: Neon PostgreSQL serverless
- **Authentication**: Replit OIDC provider
- **Deployment**: Replit hosting environment

### Frontend Libraries
- **UI Components**: Radix UI primitives
- **Styling**: Tailwind CSS framework
- **Charts**: Recharts library
- **Forms**: React Hook Form + Zod validation
- **HTTP Client**: Fetch API with TanStack Query

### Backend Services
- **Database Driver**: @neondatabase/serverless
- **Session Store**: connect-pg-simple
- **Authentication**: openid-client with Passport.js
- **Validation**: Zod schema validation

## Deployment Strategy

### Development Environment
- **Dev Server**: Vite dev server with HMR
- **Backend**: tsx for TypeScript execution
- **Database**: Neon development database
- **Hot Reload**: File watchers for both client and server

### Production Build
- **Frontend**: Vite build to `dist/public`
- **Backend**: esbuild bundle to `dist/index.js`
- **Assets**: Static file serving from dist directory
- **Environment**: Production Node.js server

### Database Management
- **Schema**: Drizzle migrations in `migrations/` directory
- **Push**: `drizzle-kit push` for schema synchronization
- **Connection**: Environment-based DATABASE_URL configuration

### Security Considerations
- **Session Security**: HTTP-only cookies with secure flags
- **CORS**: Same-origin policy for authentication
- **Input Validation**: Zod schemas for all user inputs
- **SQL Injection**: Parameterized queries via Drizzle ORM
- **Authentication**: OIDC integration with Replit's secure provider

The application follows a modern full-stack architecture with type safety throughout, real-time data synchronization, and a focus on user experience through responsive design and interactive features.