# Korona Pizza Delivery Mobile App

## Overview

Korona Pizza is a mobile-first pizza delivery application built with React, Express.js, and PostgreSQL. The application provides a complete food ordering system with role-based access for customers, drivers, and administrators. It features a modern mobile UI using shadcn/ui components, real-time order tracking, and secure authentication through Replit's OAuth system.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

The client-side is built as a React SPA with mobile-first design:

- **React 18** with TypeScript for type safety
- **Wouter** for lightweight client-side routing instead of React Router
- **Tailwind CSS** with shadcn/ui component library for consistent mobile UI
- **TanStack Query** for server state management and caching
- **Vite** as the build tool with HMR for development

The application follows a mobile-first responsive design pattern optimized for smartphone screens, with a maximum container width constraint and bottom navigation.

### Backend Architecture

The server follows a REST API pattern using:

- **Express.js** with TypeScript for the HTTP server
- **Modular route structure** with centralized error handling
- **Session-based authentication** using Express sessions with PostgreSQL storage
- **File upload handling** with Multer for product image management
- **Middleware pattern** for request logging and authentication checks

### Data Storage Architecture

**Database**: PostgreSQL with Drizzle ORM for type-safe database operations
- **Neon serverless** PostgreSQL provider for scalable cloud database
- **Schema-first approach** with centralized type definitions
- **Migration system** using Drizzle Kit for database versioning

**Key Tables**:
- Users with role-based permissions (customer, driver, admin)
- Products with categories (pizza, beverage, promotion)
- Shopping cart with user sessions
- Orders with status tracking and order items
- Sessions for authentication storage

### Authentication & Authorization

**Replit OAuth Integration**:
- OpenID Connect implementation for secure authentication
- Session management with PostgreSQL storage using connect-pg-simple
- Role-based access control with middleware protection
- User profile management with automatic session updates

### External Dependencies

- **Neon Database**: Serverless PostgreSQL hosting with WebSocket support
- **Replit Authentication**: OAuth provider for user authentication and authorization
- **Replit Development Tools**: Vite plugins for development environment integration
- **FontAwesome**: Icon library via CDN for UI iconography
- **Google Fonts**: Inter font family for typography
- **Unsplash**: Default product images for placeholder content

The system integrates tightly with Replit's ecosystem for authentication and development tooling while maintaining the flexibility to be deployed elsewhere.