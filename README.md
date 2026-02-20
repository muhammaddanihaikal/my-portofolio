# 🚀 Setup & Running Instructions

## Prerequisites
- Node.js 18+ installed
- PostgreSQL database (local or cloud like Supabase/Neon)
- Cloudinary account for image storage (optional, for image uploads)

## Quick Start

### 1. Install Dependencies

```bash
# Install root dependencies
npm install

# Install frontend dependencies
cd frontend && npm install

# Install backend dependencies  
cd ../backend && npm install
```

### 2. Environment Configuration

#### Backend (.env)
Create `backend/.env` file (already created with defaults):
```env
DATABASE_URL="postgresql://user:password@localhost:5432/portofolio_dani?schema=public"
SESSION_SECRET="your-super-secret-session-key-change-this-in-production"
CLOUDINARY_CLOUD_NAME="your-cloud-name"
CLOUDINARY_API_KEY="your-api-key"
CLOUDINARY_API_SECRET="your-api-secret"
PORT=3000
```

> **Note:** Update the `DATABASE_URL` with your PostgreSQL connection string. You can use:
> - Local: `postgresql://postgres:postgres@localhost:5432/portofolio_dani`
> - Supabase: Get from your Supabase dashboard
> - Neon: Get from your Neon dashboard

#### Frontend (.env)
Create `frontend/.env` file:
```env
VITE_API_URL=http://localhost:3000/api
```

### 3. Database Setup

```bash
# From the backend folder
cd backend

# Generate Prisma client
npm run prisma:generate

# Run migrations (creates tables in your database)
npm run prisma:migrate

# (Optional) Open Prisma Studio to view/edit data
npm run prisma:studio
```

### 4. Run Development Servers

#### Option A: Run both concurrently (from root folder)
```bash
# First install concurrently
npm install

# Then run both servers
npm run dev
```

#### Option B: Run separately

**Terminal 1 - Frontend (port 5173):**
```bash
cd frontend
npm run dev
```

**Terminal 2 - Backend (port 3000):**
```bash
cd backend
npm run dev
```

### 5. Build for Production

```bash
cd frontend
npm run build
```

## Project Structure

```
portofolio-dani/
├── frontend/              # React + Vite frontend
│   ├── src/
│   │   ├── components/    # Reusable UI components
│   │   ├── pages/         # Page components
│   │   ├── services/      # API services
│   │   ├── data/          # Dummy data (fallback)
│   │   └── ...
│   ├── .env               # Frontend environment
│   └── package.json
├── backend/               # Express.js backend
│   ├── src/
│   │   ├── routes/        # API route handlers
│   │   └── server.js      # Express server
│   ├── prisma/
│   │   └── schema.prisma  # Database schema
│   ├── .env               # Backend environment
│   └── package.json
├── package.json           # Root package.json
└── README.md
```

## API Endpoints

### Projects
- `GET /api/projects` - Get all projects
- `GET /api/projects/:id` - Get single project
- `POST /api/projects` - Create project
- `PUT /api/projects/:id` - Update project
- `DELETE /api/projects/:id` - Delete project

### Skills
- `GET /api/skills` - Get all skills
- `GET /api/skills/:id` - Get single skill
- `POST /api/skills` - Create skill
- `PUT /api/skills/:id` - Update skill
- `DELETE /api/skills/:id` - Delete skill

### Upload
- `POST /api/upload/image` - Upload image to Cloudinary
- `DELETE /api/upload/image/:publicId` - Delete image

## Tech Stack

### Frontend
- React 19
- Vite
- React Router DOM
- Tailwind CSS

### Backend
- Express.js
- Prisma ORM
- Better Auth (ready for authentication)
- Cloudinary (image storage)
- PostgreSQL
