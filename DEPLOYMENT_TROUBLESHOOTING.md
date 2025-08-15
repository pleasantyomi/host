# Deployment Troubleshooting Guide

## Environment Variables Required

Make sure these are set in your deployment platform:

### Supabase Configuration
- `NEXT_PUBLIC_SUPABASE_URL` - Your Supabase project URL
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` - Your Supabase anonymous key

### Site URLs
- `NEXT_PUBLIC_HOST_URL` - Your deployed domain (e.g., your-app.vercel.app)
- `NEXT_PUBLIC_MAIN_SITE_URL` - Main site URL
- `NEXT_PUBLIC_DASHBOARD_URL` - Dashboard URL

## Common 404 Issues and Fixes

### 1. Missing Environment Variables
- Check your deployment platform's environment variables section
- Ensure all NEXT_PUBLIC_ variables are set correctly

### 2. Build Output Issues
- Verify the build completed successfully
- Check if all pages are being generated correctly

### 3. Static Export Issues
- Ensure you're not trying to use dynamic features with static export
- Check if API routes are properly configured

### 4. Routing Issues
- Verify app/ directory structure is correct
- Check for missing page.tsx files

## Platform-Specific Instructions

### Vercel
1. Go to Project Settings → Environment Variables
2. Add all required environment variables
3. Trigger a new deployment

### Netlify
1. Go to Site Settings → Environment Variables
2. Add all required environment variables
3. Trigger a new deployment

### Railway/Render
1. Go to Variables section
2. Add all required environment variables
3. Redeploy

## Testing Locally
Run these commands to test locally:
```bash
npm run build
npm run start
```

If local production build works, the issue is likely environment variables on your deployment platform.
