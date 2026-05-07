# Team Task Manager

A production-ready full-stack Team Task Manager built with the MERN stack (MongoDB, Express, React, Node.js) and tailored for Vercel deployment.

## Features

- **Authentication:** JWT-based login, registration, and role-based access control.
- **Projects:** Create projects, add members, and manage access.
- **Kanban Board:** Drag and drop tasks across columns (To Do, In Progress, Done).
- **Dashboard:** Visualize task statistics and overdue items.
- **Admin Panel:** Global administrators can manage all users and projects.
- **Responsive UI:** Built with Tailwind CSS, supporting dark mode and mobile views.

## Project Structure

This repository is split into two main directories:
- `/client`: React frontend built with Vite.
- `/server`: Node.js Express backend API, configured for Vercel serverless functions.

## Local Development Setup

### Prerequisites
- Node.js (v18+)
- MongoDB connection string (e.g., MongoDB Atlas)

### Backend Setup
1. Navigate to the server directory: `cd server`
2. Install dependencies: `npm install`
3. Copy the environment variables: `cp .env.example .env`
4. Update the `.env` file with your `MONGODB_URI` and `JWT_SECRET`.
5. Run the dev server: `npm run dev`
   *The API will run on http://localhost:5000*

### Frontend Setup
1. Navigate to the client directory: `cd client`
2. Install dependencies: `npm install`
3. Copy the environment variables: `cp .env.example .env`
4. Update the `.env` file if necessary (default API URL is `http://localhost:5000/api`).
5. Run the dev server: `npm run dev`
   *The React app will run on http://localhost:5173*

## Deployment to Vercel

This application is configured to be deployed easily on Vercel as two separate projects (or a monorepo structure depending on your Vercel settings).

### Backend Deployment
1. Import the `/server` folder into Vercel.
2. In the Vercel project settings, set the **Framework Preset** to `Other` or `Node.js`.
3. Add the required Environment Variables (`MONGODB_URI`, `JWT_SECRET`, `CLIENT_URL`).
4. The provided `vercel.json` and `api/index.js` will automatically handle serverless routing.

### Frontend Deployment
1. Import the `/client` folder into Vercel.
2. Ensure the **Framework Preset** is set to `Vite`.
3. Add the `VITE_API_URL` environment variable pointing to your deployed backend URL.
4. The provided `vercel.json` ensures that React Router works correctly on direct page hits.

## Tech Stack
- Frontend: React (Vite), Tailwind CSS, React Router v6, Axios, @dnd-kit (Drag and Drop), React Context
- Backend: Node.js, Express, MongoDB/Mongoose, JWT, express-validator
