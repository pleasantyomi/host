# Host Registration Check System

This system ensures that users complete their host registration before accessing host-specific features.

## Components

### 1. `useRegistrationCheck` Hook
A custom hook that checks if a user is authenticated and has completed their registration.

```tsx
import { useRegistrationCheck } from '@/lib/hooks/useRegistrationCheck'

function MyComponent() {
  const { profile, loading, error, isRegistrationComplete, requiresRegistration } = useRegistrationCheck(true)
  
  // Use the data as needed
}
```

**Parameters:**
- `requireHost` (boolean): Whether the user must be a host

**Returns:**
- `profile`: User profile data
- `loading`: Loading state
- `error`: Error message if any
- `isRegistrationComplete`: Whether registration is complete
- `requiresRegistration`: Whether user needs to register as host

### 2. `RegistrationGuard` Component
A component that wraps pages requiring host registration and redirects users if needed.

```tsx
import { RegistrationGuard } from '@/components/auth/registration-guard'

function HostOnlyPage() {
  return (
    <RegistrationGuard 
      requireHost={true}
      message="Please complete your host registration to access this feature."
    >
      <YourPageContent />
    </RegistrationGuard>
  )
}
```

**Props:**
- `requireHost`: Whether user must be a host
- `redirectPath`: Where to redirect (default: '/register')
- `message`: Error message to show

### 3. `IncompleteRegistrationBanner` Component
Shows a banner when registration is incomplete but allows partial access.

```tsx
import { IncompleteRegistrationBanner } from '@/components/auth/incomplete-registration-banner'

function Dashboard() {
  return (
    <div>
      <IncompleteRegistrationBanner 
        show={!isRegistrationComplete}
        message="Complete your registration to unlock all features"
      />
      <YourContent />
    </div>
  )
}
```

### 4. Server-side Host Authentication
For API routes, use the host authentication helper:

```tsx
import { verifyHostRegistration } from '@/lib/auth/hostAuth'

export async function GET() {
  const { user, profile, isRegistered, error, status } = await verifyHostRegistration()
  
  if (!isRegistered) {
    return NextResponse.json({ error }, { status: status || 403 })
  }
  
  // Continue with host-only logic
}
```

## Registration Requirements

A user's registration is considered complete when they have:
1. `full_name` filled
2. `phone` number provided
3. `role` set to 'host'
4. `listing_types` array with at least one item

## Usage Examples

### Protecting a Page
```tsx
// app/add-listing/page.tsx
export default function AddListingPage() {
  return (
    <RegistrationGuard requireHost={true}>
      <AddListingForm />
    </RegistrationGuard>
  )
}
```

### Dashboard with Partial Access
```tsx
// app/page.tsx
export default function Dashboard() {
  const { profile, isRegistrationComplete } = useRegistrationCheck(true)
  
  return (
    <RegistrationGuard requireHost={true}>
      <IncompleteRegistrationBanner 
        show={!isRegistrationComplete}
        message="Complete registration to access all features"
      />
      <DashboardContent />
    </RegistrationGuard>
  )
}
```

### API Route Protection
```tsx
// app/api/host/earnings/route.ts
export async function GET() {
  const { isRegistered, error, status } = await verifyHostRegistration()
  
  if (!isRegistered) {
    return NextResponse.json({ error }, { status })
  }
  
  // Fetch earnings data
}
```

This system ensures a smooth user experience while enforcing registration requirements for host-specific features.
