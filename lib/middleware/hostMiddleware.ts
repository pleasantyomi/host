import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/middleware'

export async function withHostRegistrationCheck(
  request: NextRequest,
  handler: (request: NextRequest) => Promise<NextResponse>
) {
  try {
    const { supabase } = await createClient(request)
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.redirect(new URL('/auth/login', request.url))
    }

    const { data: profile } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .single()

    if (!profile) {
      return NextResponse.redirect(new URL('/register', request.url))
    }

    // Check if user is a host
    if (profile.role !== 'host') {
      const url = new URL('/register', request.url)
      url.searchParams.set('error', 'You need to register as a host to access this feature.')
      return NextResponse.redirect(url)
    }

    // Check if host registration is complete
    const isRegistered = Boolean(
      profile.full_name &&
      profile.phone &&
      profile.listing_types &&
      profile.listing_types.length > 0
    )

    if (!isRegistered) {
      const url = new URL('/register', request.url)
      url.searchParams.set('error', 'Please complete your host registration to continue.')
      return NextResponse.redirect(url)
    }

    return handler(request)
  } catch (error) {
    console.error('Host registration check error:', error)
    return NextResponse.redirect(new URL('/register', request.url))
  }
}

// Helper function to check if a path requires host registration
export function requiresHostRegistration(pathname: string): boolean {
  const hostPaths = [
    '/add-listing',
    '/',
    '/api/host/'
  ]
  
  return hostPaths.some(path => pathname.startsWith(path))
}
