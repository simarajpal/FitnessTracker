# FitTracker Pro

## Overview

FitTracker Pro is a comprehensive fitness tracking web application built with a modern full-stack architecture. The application allows users to log workouts, track calorie intake and expenditure, and visualize their fitness progress through interactive charts and analytics. It features a clean, responsive interface with real-time data visualization and comprehensive workout and nutrition tracking capabilities.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
The client-side is built using React with TypeScript, utilizing a modern component-based architecture:

- **Framework**: React 18 with TypeScript for type safety and better developer experience
- **Routing**: Wouter for lightweight client-side routing
- **State Management**: TanStack React Query for server state management and caching
- **UI Components**: shadcn/ui component library built on Radix UI primitives for accessible, customizable components
- **Styling**: Tailwind CSS with CSS custom properties for theming and responsive design
- **Forms**: React Hook Form with Zod validation for type-safe form handling
- **Charts**: Chart.js for data visualization and progress tracking

### Backend Architecture
The server-side follows a RESTful API design pattern:

- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript for type safety across the entire stack
- **Database Layer**: Drizzle ORM for type-safe database operations
- **Storage**: In-memory storage implementation with interface for easy database integration
- **API Design**: RESTful endpoints for workouts, calories, and user progress
- **Validation**: Zod schemas shared between client and server for consistent data validation

### Data Storage Solutions
The application uses a flexible storage architecture:

- **ORM**: Drizzle ORM configured for PostgreSQL with type-safe query building
- **Schema**: Shared schema definitions using Drizzle and Zod for consistent data types
- **Current Implementation**: In-memory storage for development with interface abstraction
- **Production Ready**: PostgreSQL configuration via Neon Database for production deployment
- **Migrations**: Drizzle Kit for database schema migrations and version control

### Authentication and Authorization
Currently implements a simplified authentication system:

- **User Management**: Basic user entity with username/password authentication
- **Session Management**: Express session handling with PostgreSQL session store
- **Default User**: Development setup includes a default user for immediate testing

### Development and Build Pipeline
Modern development workflow with hot reloading and optimized builds:

- **Development Server**: Vite for fast development with HMR (Hot Module Replacement)
- **Build Process**: Vite for frontend bundling, esbuild for backend compilation
- **Type Checking**: TypeScript compiler for static type validation
- **Code Quality**: Structured imports and consistent naming conventions

## External Dependencies

### Database and Storage
- **Neon Database**: PostgreSQL-compatible serverless database for production
- **connect-pg-simple**: PostgreSQL session store for Express sessions
- **Drizzle ORM**: Type-safe database toolkit with PostgreSQL dialect

### UI and Styling
- **Radix UI**: Comprehensive component primitives for accessibility and customization
- **Tailwind CSS**: Utility-first CSS framework for responsive design
- **Lucide React**: Consistent icon library for UI elements
- **shadcn/ui**: Pre-built component library with Tailwind integration

### Data Visualization
- **Chart.js**: Flexible charting library for workout and calorie tracking visualizations
- **react-chartjs-2**: React wrapper for Chart.js integration

### Development Tools
- **Vite**: Build tool and development server with React plugin
- **TypeScript**: Static type checking for enhanced developer experience
- **React Hook Form**: Performant form library with minimal re-renders
- **TanStack React Query**: Server state management with caching and synchronization

### Validation and Forms
- **Zod**: Schema validation library shared between client and server
- **@hookform/resolvers**: Integration between React Hook Form and Zod validation

### Development Environment
- **Replit Integration**: Specialized plugins for Replit development environment
- **ESBuild**: Fast JavaScript bundler for production builds
- **PostCSS**: CSS processing with Tailwind CSS plugin