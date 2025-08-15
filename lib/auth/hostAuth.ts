import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

export interface HostAuthResult {
  user: any
  profile: any
  isRegistered: boolean
  error?: string
  status?: number
}

export async function verifyHostRegistration(): Promise<HostAuthResult> {
  try {
    const supabase = await createClient()
    const { data: { user }, error: userError } = await supabase.auth.getUser()

    if (userError || !user) {
      return {
        user: null,
        profile: null,
        isRegistered: false,
        error: 'Not authenticated',
        status: 401
      }
    }

    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .single()

    if (profileError || !profile) {
      return {
        user,
        profile: null,
        isRegistered: false,
        error: 'Profile not found',
        status: 404
      }
    }

    // Check if user is a host
    if (profile.role !== 'host') {
      return {
        user,
        profile,
        isRegistered: false,
        error: 'Not registered as a host',
        status: 403
      }
    }

    // Check if host registration is complete
    const isRegistered = Boolean(
      profile.full_name &&
      profile.phone &&
      profile.listing_types &&
      profile.listing_types.length > 0
    )

    if (!isRegistered) {
      return {
        user,
        profile,
        isRegistered: false,
        error: 'Host registration incomplete. Please complete your registration.',
        status: 403
      }
    }

    return {
      user,
      profile,
      isRegistered: true
    }
  } catch (error) {
    console.error('Host verification error:', error)
    return {
      user: null,
      profile: null,
      isRegistered: false,
      error: 'Internal server error',
      status: 500
    }
  }
}

export async function requireHostRegistration() {
  const result = await verifyHostRegistration()
  
  if (!result.isRegistered && result.error) {
    throw NextResponse.json({ error: result.error }, { status: result.status || 403 })
  }
  
  return result
}
