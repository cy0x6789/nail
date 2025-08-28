# Elegant Nails Booking System

## Overview

This is a bilingual nail salon booking website built with React, Express, and PostgreSQL. The application allows customers to book nail appointments without requiring account registration. When a booking is made, the system checks availability and sends notifications to the salon owner via Telegram for confirmation.

The system supports English and German languages to serve both Vietnamese and international customers. It features a modern, mobile-first design with real-time availability checking and a streamlined booking process.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React with TypeScript using Vite as the build tool
- **UI Components**: Radix UI primitives with shadcn/ui component library for consistent design
- **Styling**: Tailwind CSS with custom design tokens for the nail salon theme
- **State Management**: React Query (TanStack Query) for server state and React Context for client state
- **Routing**: Wouter for lightweight client-side routing
- **Internationalization**: React i18next for English/German language support
- **Form Handling**: React Hook Form with Zod validation for type-safe form management

### Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript with ES modules
- **Database**: PostgreSQL with Drizzle ORM for type-safe database operations
- **Schema Validation**: Zod schemas shared between frontend and backend
- **Session Management**: Express sessions with PostgreSQL session store
- **API Design**: RESTful endpoints with JSON responses

### Data Storage Solutions
- **Primary Database**: PostgreSQL hosted on Neon (serverless PostgreSQL)
- **ORM**: Drizzle ORM with migration support
- **Schema Design**: 
  - Services table with multilingual support (English/German names and descriptions)
  - Bookings table with customer information, appointment details, and confirmation status
  - Enum types for service categories

### Authentication and Authorization
- **Customer Flow**: No authentication required for booking
- **Admin Access**: Simple admin panel for viewing and managing bookings
- **Session Management**: Express sessions for admin functionality

### External Service Integrations
- **Telegram Bot**: Automated notifications to salon owner when new bookings are created
- **Image Assets**: Unsplash integration for service images
- **Font Loading**: Google Fonts for typography

## External Dependencies

### Database and ORM
- **@neondatabase/serverless**: Neon PostgreSQL serverless driver
- **drizzle-orm**: Type-safe ORM with PostgreSQL dialect
- **drizzle-kit**: Database migrations and schema management

### Frontend Libraries
- **@tanstack/react-query**: Server state management and caching
- **@radix-ui/react-***: Accessible UI primitive components
- **react-hook-form**: Form state management and validation
- **@hookform/resolvers**: Form validation resolver for Zod
- **wouter**: Lightweight React router
- **react-i18next**: Internationalization framework
- **date-fns**: Date formatting and manipulation
- **lucide-react**: Icon library

### Styling and UI
- **tailwindcss**: Utility-first CSS framework
- **class-variance-authority**: Type-safe variant styling
- **clsx**: Conditional className utility
- **@tailwindcss/forms**: Form styling utilities

### Backend Dependencies
- **express**: Web application framework
- **connect-pg-simple**: PostgreSQL session store
- **zod**: Runtime type validation
- **ws**: WebSocket support for Neon database

### Development Tools
- **vite**: Build tool and development server
- **typescript**: Static type checking
- **@replit/vite-plugin-runtime-error-modal**: Development error handling
- **@replit/vite-plugin-cartographer**: Replit-specific development tools

### Telegram Integration
- **node-telegram-bot-api**: Telegram Bot API integration for notifications

The application uses a monorepo structure with shared TypeScript types and schemas between frontend and backend, ensuring type safety across the entire stack.