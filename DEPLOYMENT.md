# WordQuest Deployment Guide

This document outlines the steps to deploy the WordQuest project to production.

## 1. Prerequisites
- Node.js (v18+)
- A public URL for your backend API (if hosted separately)
- Environment variables configured (see `.env.example`)

## 2. Frontend Deployment (Vercel)
The project is configured for easy deployment on Vercel.
1. Connect your GitHub repository to Vercel.
2. Set the `Build Command`: `npm run build`
3. Set the `Output Directory`: `dist`
4. Add environment variables if needed.
5. Vercel will automatically use `vercel.json` for SPA routing.

## 3. Backend Deployment
The backend uses Express and SQLite.
1. Deploy the code to a Node.js-compatible host (DigitalOcean, Heroku, Dokku, etc.).
2. Run `npm install --omit=dev`.
3. Set `NODE_ENV=production` and `JWT_SECRET`.
4. Run the server using `npm run server`.
5. Ensure the `english-maker.db` file is in a persistent volume.

## 4. Production Build
To test the production build locally:
```bash
npm run build
npm run preview
```

## 5. Environment Variables
Make sure to copy `.env.example` to `.env` and fill in the production values.
- `PORT`: Server port (default 3001)
- `JWT_SECRET`: A long, random string for security.
- `NODE_ENV`: Set to `production`.
