# Elements Video Studio (Higgsfield-style)

A full-stack Next.js 14 app for cinematic video generation from text prompts or uploaded images.

## Features
- Text-to-video and image-to-video workflows
- Style reference image upload
- Cinematic camera presets (dolly zoom, crane shot, pan, tilt, aerial pullback)
- Video settings: duration, aspect ratio, quality
- Background queue with retry logic (max 3 attempts)
- Generation history + downloadable outputs
- Provider failover across multiple Hugging Face Seedance API keys
- PostgreSQL + Prisma persistence
- Cloudinary storage for uploaded images

## Stack
- Next.js 14, React, TailwindCSS
- Prisma ORM + PostgreSQL
- Cloudinary uploads
- Seedance model via Hugging Face API

## Setup
1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy environment variables:
   ```bash
   cp .env.example .env.local
   ```
3. Run Prisma setup:
   ```bash
   npx prisma generate
   npx prisma migrate dev --name init
   ```
4. Start dev server:
   ```bash
   npm run dev
   ```

## API Endpoints
- `POST /api/generate` enqueue generation
- `GET /api/history` list latest generated videos
- `POST /api/upload` upload image/style assets
- `POST /api/auth/register` basic user registration

## Deployment
### Vercel
- Import repository into Vercel
- Add environment variables from `.env.example`
- Set build command: `npm run build`
- Set output: `.next`

### Railway (DB + app)
- Provision PostgreSQL plugin
- Set `DATABASE_URL` in service variables
- Deploy with `npm run build && npm run start`

## Notes
- Seedance endpoint payload/response may vary; adjust parsing in `src/lib/providers.ts` and `src/app/api/generate/route.ts` for your exact endpoint response.
- Add a production-grade auth flow (NextAuth credentials/session) before public deployment.
