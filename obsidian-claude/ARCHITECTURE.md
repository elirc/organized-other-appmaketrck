# Obsidian-Claude System Architecture

A personal knowledge management system integrating Obsidian-style markdown vaults with Claude Code via MCP (Model Context Protocol).

## High-Level Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                         Web Frontend                             │
│                    (React + Vite + CSS Modules)                  │
│                      http://localhost:5176                       │
└─────────────────────────────────────────────────────────────────┘
                                 │
                                 │ HTTP/REST
                                 ▼
┌─────────────────────────────────────────────────────────────────┐
│                         Server Package                           │
│                                                                  │
│  ┌─────────────────┐    ┌─────────────────┐                     │
│  │   Express API   │    │   MCP Server    │                     │
│  │   (REST APIs)   │    │  (Claude Tools) │                     │
│  │  :3000/api/*    │    │   stdio/MCP     │                     │
│  └────────┬────────┘    └────────┬────────┘                     │
│           │                      │                               │
│           └──────────┬───────────┘                               │
│                      ▼                                           │
│  ┌─────────────────────────────────────────────────────────┐    │
│  │                    Services Layer                        │    │
│  │  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐      │    │
│  │  │ VaultService│  │SearchService│  │   Logger    │      │    │
│  │  └─────────────┘  └─────────────┘  └─────────────┘      │    │
│  └─────────────────────────────────────────────────────────┘    │
│                      │                                           │
│                      ▼                                           │
│  ┌─────────────────────────────────────────────────────────┐    │
│  │              Database Layer (sql.js/SQLite)              │    │
│  └─────────────────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────────────┘
                                 │
                                 ▼
┌─────────────────────────────────────────────────────────────────┐
│                     File System (Vault)                          │
│                  ~/obsidian-vault/**/*.md                        │
└─────────────────────────────────────────────────────────────────┘
```

## Monorepo Structure

```
obsidian-claude/
├── package.json                 # Root package with workspaces
├── tsconfig.base.json           # Shared TypeScript config
├── packages/
│   ├── shared/                  # Shared types & validation
│   ├── server/                  # Backend (API + MCP)
│   └── web/                     # Frontend (React)
```

---

## Package: @obsidian-claude/shared

Shared types, constants, and validation schemas used by both server and web.

### Files

| File | Purpose |
|------|---------|
| `src/index.ts` | Re-exports all public APIs |
| `src/types.ts` | TypeScript interfaces and types |
| `src/constants.ts` | Constant values (note types, statuses, dimensions) |
| `src/validation.ts` | Zod schemas for runtime validation |
| `package.json` | Package configuration |
| `tsconfig.json` | TypeScript config (composite project) |

### Key Types Defined

- **Note Types**: `Note`, `NoteSummary`, `NoteFrontmatter`, `NoteType`, `NoteStatus`
- **Daily Notes**: `DailyNote`, `TaskItem`, `TimeEntry`
- **Projects**: `Project`, `ProjectStatus`
- **Growth**: `CompetencyDimension`, `GrowthEvidence`, `CompetencySnapshot`
- **Search**: `SearchResult`, `SearchMatch`, `SearchOptions`
- **API**: `ApiResponse`, `ApiError`, `PaginatedResponse`

### Constants

- `NOTE_TYPES`: concept, solution, decision, til, failure, daily
- `NOTE_STATUSES`: seedling, growing, evergreen
- `PROJECT_STATUSES`: active, paused, completed, abandoned
- `COMPETENCY_DIMENSIONS`: technical, debugging, codeQuality, architecture, communication, ownership, mentorship
- `COMPETENCY_LABELS`: Human-readable labels for dimensions
- `COMPETENCY_DESCRIPTIONS`: Detailed descriptions for each dimension

---

## Package: @obsidian-claude/server

Backend server providing both REST API and MCP server for Claude integration.

### Configuration Layer

| File | Purpose |
|------|---------|
| `src/config/index.ts` | Environment configuration loader |

**Config Options**: port, host, vaultPath, dbPath, logLevel, mode (dev/prod/mcp)

### Entry Points

| File | Purpose |
|------|---------|
| `src/index.ts` | Main entry - starts HTTP server |
| `src/app.ts` | Express app setup with middleware |
| `src/mcp/server.ts` | MCP server entry for Claude integration |

### Database Layer

| File | Purpose |
|------|---------|
| `src/db/index.ts` | DatabaseService class (sql.js wrapper) |
| `src/db/schema.ts` | SQL schema definitions and migrations |

**Tables**:
- `notes` - Note metadata cache
- `tags` - Tag associations
- `links` - Note-to-note links
- `time_entries` - Time tracking
- `projects` - Project management
- `growth_evidence` - Competency evidence
- `snapshots` - Monthly growth snapshots
- `schema_version` - Migration tracking

### Services Layer

| File | Purpose |
|------|---------|
| `src/services/vault.ts` | VaultService - File system operations for markdown |
| `src/services/search.ts` | SearchService - FlexSearch full-text indexing |

**VaultService Features**:
- Read/write/delete markdown notes
- Parse frontmatter (gray-matter)
- Manage vault folder structure
- Daily note generation
- Note syncing to database

**SearchService Features**:
- In-memory full-text search (FlexSearch)
- Multi-field search (title, content, tags)
- Fuzzy matching
- Type/tag filtering

### Utilities

| File | Purpose |
|------|---------|
| `src/utils/logger.ts` | Pino logger with pretty printing (dev) |

### REST API Routes

| File | Endpoints | Purpose |
|------|-----------|---------|
| `src/api/routes/index.ts` | - | Route aggregator |
| `src/api/routes/notes.ts` | `/api/notes/*` | CRUD for notes |
| `src/api/routes/search.ts` | `/api/search` | Full-text search |
| `src/api/routes/daily.ts` | `/api/daily/*` | Daily note operations |
| `src/api/routes/projects.ts` | `/api/projects/*` | Project management |
| `src/api/routes/growth.ts` | `/api/growth/*` | Competency tracking |
| `src/api/routes/time.ts` | `/api/time/*` | Time logging |
| `src/api/routes/stats.ts` | `/api/stats` | Vault statistics |

### API Endpoint Summary

```
GET    /api/health              - Health check
GET    /api/notes               - List notes (paginated, filtered)
GET    /api/notes/:id           - Get single note
POST   /api/notes               - Create note
PUT    /api/notes/:id           - Update note
DELETE /api/notes/:id           - Delete note
GET    /api/notes/:id/backlinks - Get backlinks

GET    /api/search?q=           - Full-text search

GET    /api/daily               - Get today's daily note
GET    /api/daily/:date         - Get specific daily note
POST   /api/daily/task          - Add task to daily note

GET    /api/projects            - List projects
POST   /api/projects            - Create project
PUT    /api/projects/:id        - Update project

GET    /api/growth/competencies - Get competency summary
POST   /api/growth/evidence     - Add growth evidence
GET    /api/growth/evidence/:dim - Get evidence for dimension
GET    /api/growth/snapshots    - List snapshots
POST   /api/growth/snapshots    - Generate snapshot

POST   /api/time                - Log time entry
GET    /api/time                - Get time entries

GET    /api/stats               - Vault statistics
```

### MCP Tools (for Claude)

| File | Tool Name | Purpose |
|------|-----------|---------|
| `src/mcp/tools/ask.ts` | `ask` | Search and query the knowledge base |
| `src/mcp/tools/capture.ts` | `capture` | Quick capture thoughts/ideas |
| `src/mcp/tools/daily.ts` | `daily` | Manage daily notes and tasks |
| `src/mcp/tools/explain.ts` | `explain` | Get explanations from notes |
| `src/mcp/tools/log-time.ts` | `log_time` | Track time spent |
| `src/mcp/tools/mode.ts` | `mode` | Switch proactivity modes |
| `src/mcp/tools/monthly-snapshot.ts` | `monthly_snapshot` | Generate growth snapshot |
| `src/mcp/tools/process.ts` | `process` | Process captured thoughts |
| `src/mcp/tools/project-create.ts` | `project_create` | Create new project |
| `src/mcp/tools/project-status.ts` | `project_status` | View project status |
| `src/mcp/tools/weekly-review.ts` | `weekly_review` | Generate weekly review |

**MCP Tool Count: 11 tools**

---

## Package: @obsidian-claude/web

React frontend for the knowledge management dashboard.

### Entry & Configuration

| File | Purpose |
|------|---------|
| `src/main.tsx` | React entry point |
| `src/App.tsx` | Root component with routing |
| `vite.config.ts` | Vite build configuration |
| `tsconfig.json` | TypeScript config |
| `src/vite-env.d.ts` | Type declarations for CSS modules |

### Layout Components

| File | Purpose |
|------|---------|
| `src/components/Layout.tsx` | Main layout with sidebar navigation |
| `src/components/Layout.module.css` | Layout styles |

### Page Components

| File | Route | Purpose |
|------|-------|---------|
| `src/pages/Dashboard.tsx` | `/` | Overview dashboard |
| `src/pages/Notes.tsx` | `/notes` | Notes list view |
| `src/pages/NoteDetail.tsx` | `/notes/:id` | Single note view |
| `src/pages/Projects.tsx` | `/projects` | Projects management |
| `src/pages/Growth.tsx` | `/growth` | Competency matrix |
| `src/pages/Daily.tsx` | `/daily` | Daily notes view |

### Styles

| File | Purpose |
|------|---------|
| `src/styles/global.css` | Global CSS variables and base styles |
| `src/pages/*.module.css` | Page-specific CSS modules |

### Hooks

| File | Purpose |
|------|---------|
| `src/hooks/useApi.ts` | Data fetching hooks for API endpoints |

**Hooks provided**:
- `useNotes()` - Fetch notes list
- `useNote(id)` - Fetch single note
- `useProjects()` - Fetch projects
- `useGrowthSummary()` - Fetch competency data
- `useDailyNote(date)` - Fetch daily note
- `useStats()` - Fetch vault statistics

---

## File Count Summary

| Package | TypeScript | CSS | Config | Total |
|---------|------------|-----|--------|-------|
| shared | 4 | 0 | 2 | 6 |
| server | 22 | 0 | 2 | 24 |
| web | 10 | 8 | 3 | 21 |
| root | 0 | 0 | 2 | 2 |
| **Total** | **36** | **8** | **9** | **53** |

---

## Data Flow

### Creating a Note (Web → Server → Vault)

```
1. User fills form in Notes.tsx
2. POST /api/notes with { title, type, content }
3. notes.ts route validates with createNoteSchema
4. VaultService.createNote() generates filename, writes .md file
5. DatabaseService.syncNote() caches metadata in SQLite
6. SearchService.addDocument() indexes for search
7. Response returned to frontend
```

### Claude MCP Tool Flow

```
1. Claude calls tool via MCP protocol (stdio)
2. mcp/server.ts routes to appropriate tool handler
3. Tool uses VaultService/DatabaseService
4. Result formatted as markdown for Claude
5. Claude incorporates into conversation
```

### Search Flow

```
1. GET /api/search?q=query
2. SearchService.search() queries FlexSearch index
3. Results enriched from DatabaseService
4. Filtered by type/tags if specified
5. Paginated response returned
```

---

## Key Technologies

| Layer | Technology | Purpose |
|-------|------------|---------|
| Frontend | React 18 | UI components |
| Frontend | Vite | Build tool & dev server |
| Frontend | React Router | Client-side routing |
| Frontend | CSS Modules | Scoped styling |
| Backend | Express | HTTP server |
| Backend | MCP SDK | Claude integration protocol |
| Backend | sql.js | Pure JS SQLite (no native deps) |
| Backend | FlexSearch | Full-text search |
| Backend | Pino | Structured logging |
| Backend | gray-matter | Markdown frontmatter parsing |
| Shared | Zod | Runtime validation |
| Shared | TypeScript | Type safety |

---

## Running the Application

```bash
# Install dependencies
npm install

# Development (both server + web)
npm run dev

# Build all packages
npm run build

# Type checking
npm run typecheck

# Server only: http://localhost:3000
npm run dev:server

# Web only: http://localhost:5173
npm run dev:web
```

## Vault Structure

```
~/obsidian-vault/
├── notes/           # Permanent notes (concepts, solutions, etc.)
├── daily/           # Daily notes (YYYY-MM-DD.md)
├── projects/        # Project documentation
├── growth/          # Growth evidence and snapshots
└── .cache.db        # SQLite database cache
```
