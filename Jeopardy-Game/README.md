# Jeopardy! Web Game

A full-stack Jeopardy game web application with a React frontend and Node.js/Express backend.

## 🎮 Features

- **Classic Jeopardy gameplay** with 6 categories and 5 point values each
- **Multi-player support** with score tracking
- **Game creation/editing** interface
- **Host controls** for managing gameplay
- **Daily Double** support
- **Responsive design** for desktop and tablet

## 🏗️ Tech Stack

### Backend
- **Node.js** with Express.js
- **PostgreSQL** database
- **Prisma** ORM
- **Joi** for validation

### Frontend
- **React 18** with Vite
- **React Router** for navigation
- **Axios** for API calls
- **CSS** with custom design system

## 📁 Project Structure

```
jeopardy-game/
├── backend/
│   ├── prisma/
│   │   ├── schema.prisma    # Database schema
│   │   └── seed.js          # Sample data
│   ├── src/
│   │   ├── config/          # Database configuration
│   │   ├── controllers/     # Request handlers
│   │   ├── middleware/      # Express middleware
│   │   ├── routes/          # API routes
│   │   ├── services/        # Business logic
│   │   ├── utils/           # Validation schemas
│   │   └── app.js           # Express app
│   ├── .env.example
│   └── package.json
│
└── frontend/
    ├── src/
    │   ├── api/             # API client
    │   ├── components/      # React components
    │   ├── context/         # State management
    │   ├── pages/           # Page components
    │   ├── styles/          # Global styles
    │   ├── App.jsx
    │   └── main.jsx
    ├── index.html
    ├── vite.config.js
    └── package.json
```

## 🚀 Getting Started

### Prerequisites

- Node.js 18+ installed
- PostgreSQL database running
- npm or yarn package manager

### Backend Setup

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Create `.env` file from template:
   ```bash
   cp .env.example .env
   ```

4. Update `.env` with your database credentials:
   ```env
   DATABASE_URL="postgresql://username:password@localhost:5432/jeopardy_db"
   ```

5. Run database migrations:
   ```bash
   npm run db:migrate
   ```

6. Seed the database with sample data:
   ```bash
   npm run db:seed
   ```

7. Start the development server:
   ```bash
   npm run dev
   ```

The API will be running at `http://localhost:3001`

### Frontend Setup

1. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the development server:
   ```bash
   npm run dev
   ```

The app will be running at `http://localhost:5173`

## 📡 API Endpoints

### Games
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/games` | List all games |
| GET | `/api/games/:id` | Get game with categories |
| POST | `/api/games` | Create new game |
| PUT | `/api/games/:id` | Update game |
| DELETE | `/api/games/:id` | Delete game |

### Sessions
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/sessions` | Start new game session |
| GET | `/api/sessions/:id` | Get session state |
| POST | `/api/sessions/:id/players` | Add player |
| POST | `/api/sessions/:id/answer` | Submit answer |
| PUT | `/api/sessions/:id/end` | End session |

## 🎨 Design

The application features a classic Jeopardy-inspired design with:
- Deep blue color scheme
- Gold accents
- Serif typography for clues
- Sans-serif for UI elements
- Smooth animations and transitions

## 🛠️ Development

### Backend Scripts
- `npm run dev` - Start development server with hot reload
- `npm run start` - Start production server
- `npm run db:studio` - Open Prisma Studio
- `npm run db:migrate` - Run database migrations

### Frontend Scripts
- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build

## 📄 License

MIT License
