# 404 Deployment Fix Checklist

## 🚨 Most Common Cause: Environment Variables

Your build works locally but fails in production. This is typically due to missing environment variables.

### Required Environment Variables
Add these to your deployment platform:

```bash
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
NEXT_PUBLIC_HOST_URL=your_deployed_domain
```

## Platform-Specific Instructions

### 🔷 Vercel
1. Go to your project dashboard
2. Click "Settings" → "Environment Variables"
3. Add all variables above
4. Click "Redeploy" or push a new commit

### 🟠 Netlify
1. Go to Site settings → Environment variables
2. Add all variables above
3. Click "Deploy site" → "Trigger deploy"

### 🟡 Railway
1. Go to your project → Variables tab
2. Add all variables above
3. Redeploy

## 🔍 Debugging Steps

### 1. Check Deployment Logs
Look for these error patterns:
- "Missing environment variable"
- "NEXT_PUBLIC_SUPABASE_URL is undefined"
- "Cannot read properties of undefined"

### 2. Test Your Deployed URLs
Try accessing these paths on your deployed domain:
- `https://your-domain.com/` (should show dashboard)
- `https://your-domain.com/auth/login` (should show login page)
- `https://your-domain.com/register` (should show registration page)

### 3. Browser Developer Tools
1. Open DevTools (F12)
2. Check Console for JavaScript errors
3. Check Network tab for failed API calls

## 🛠️ Quick Fixes

### Fix 1: Re-add Environment Variables
```bash
# Copy from your .env.local file
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
NEXT_PUBLIC_HOST_URL=https://your-app.vercel.app
```

### Fix 2: Force Rebuild
1. Make a small change to any file
2. Commit and push to trigger new deployment
3. Or use "Redeploy" button in your platform

### Fix 3: Check Build Command
Ensure your platform is using:
```bash
npm run build
# or
pnpm run build
```

## 🚀 After Deployment
Once deployed, test these paths:
- ✅ `/` - Main dashboard
- ✅ `/auth/login` - Login page
- ✅ `/register` - Registration page
- ✅ `/add-listing` - Add listing page

## 📞 Need Help?
If you're still getting 404s after following this checklist:
1. Share the exact error message from deployment logs
2. Share which deployment platform you're using
3. Share the deployed URL to test
