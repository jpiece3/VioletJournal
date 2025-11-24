# Overview

Violet is a minimalist baby journal application that displays journal entries from Notion in a peaceful, aesthetically-pleasing interface. The application features two viewing modes: a feed-based timeline view and a calendar view for browsing entries by date. Built with a focus on simplicity and elegance, it provides a read-only interface for viewing journal entries stored in a Notion database.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture

**Technology Stack:**
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter (lightweight client-side routing)
- **State Management**: TanStack Query (React Query) for server state
- **UI Framework**: Shadcn/ui components built on Radix UI primitives
- **Styling**: Tailwind CSS v4 (alpha) with custom theme
- **Build Tool**: Vite with custom plugins

**Design Pattern:**
The frontend follows a component-based architecture with clear separation between:
- Pages (home, entry-detail, not-found)
- Reusable UI components (feed, calendar-view, journal-entry)
- Shadcn/ui component library
- Custom hooks for mobile detection and toast notifications

**Styling Approach:**
Uses a custom color palette centered around violet/lavender tones with a cream background (#FDFBF7). Typography combines Inter (sans-serif) for body text and Lora (serif) for headings. The design incorporates subtle animations using Framer Motion for smooth transitions and scroll-based reveals.

**State Management Rationale:**
TanStack Query handles all server state with a 5-minute stale time for journal entries. This provides automatic caching, background refetching, and loading states without additional complexity. No global state management is needed since the app is read-only.

## Backend Architecture

**Technology Stack:**
- **Runtime**: Node.js with Express.js
- **Language**: TypeScript with ES Modules
- **Database ORM**: Drizzle ORM configured for PostgreSQL
- **External Integration**: Notion API via official SDK

**Server Structure:**
- Development server (`index-dev.ts`): Integrates Vite middleware for HMR
- Production server (`index-prod.ts`): Serves static build files
- Dual-mode approach separates concerns between development and production environments

**API Design:**
RESTful endpoints:
- `GET /api/entries` - Fetches all journal entries from Notion
- `GET /api/entries/:id` - Fetches a single entry by ID

**Data Flow:**
The backend acts as a proxy layer between the frontend and Notion API. The `notion-service.ts` module handles all Notion-specific logic, including authentication via Replit Connectors and data transformation from Notion's format to the application's `JournalEntry` interface.

**Authentication Strategy:**
Uses Replit's Connector system to manage Notion OAuth credentials. The `notion-client.ts` module retrieves fresh access tokens on each request to handle token expiration, deliberately avoiding client caching to prevent stale credentials.

## Database Schema

**Database Technology**: PostgreSQL (via Neon serverless)

**Schema Design:**
Currently defines a `users` table with basic authentication fields (id, username, password), though user authentication is not actively implemented in the current application flow. The schema is managed via Drizzle ORM with TypeScript-first schema definitions.

**Migration Strategy:**
Uses Drizzle Kit for schema migrations with `db:push` command. Migrations are stored in the `/migrations` directory.

**Note on Current Usage:**
While the database infrastructure is configured, the application currently operates in read-only mode, fetching all data directly from Notion without local persistence.

## External Dependencies

**Notion Integration:**
- **Library**: `@notionhq/client` (official SDK)
- **Authentication**: Managed through Replit Connectors
- **Database ID**: Hardcoded reference to specific Notion database (a87ca04e-1ea8-479a-b94a-0b79b8966b1b)
- **Data Fetched**: Journal entries with title, date, content, tags, and optional images

**Replit Platform Services:**
- **Connectors**: Handles OAuth flow and credential management for Notion
- **Environment Variables**: Uses `REPL_IDENTITY` and `WEB_REPL_RENEWAL` for authentication
- **Vite Plugins**: Custom Replit plugins for error overlays, cartographer (dev mode), and dev banner

**Neon Database:**
- **Service**: Serverless PostgreSQL via `@neondatabase/serverless`
- **Connection**: Via `DATABASE_URL` environment variable
- **Current Status**: Configured but not actively storing journal data

**Third-Party UI Libraries:**
- Radix UI: Comprehensive component primitives for accessibility
- Lucide React: Icon system
- date-fns: Date formatting and manipulation
- react-day-picker: Calendar component functionality

**Development Tools:**
- Vite: Build tool with custom plugins for meta image updates
- Tailwind CSS: Utility-first CSS framework
- TypeScript: Type safety across frontend and backend
- Drizzle Kit: Database migration tool