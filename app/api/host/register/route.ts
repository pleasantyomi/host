import { createClient } from "@/lib/supabase/server"
import { NextResponse } from "next/server"

export async function POST(request: Request) {
  try {
    const supabase = await createClient()

    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser()

    if (userError || !user) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 })
    }

    const body = await request.json()
    const { full_name, phone, business_name, description, listing_types } = body

    if (!full_name || !phone || !description || !listing_types || listing_types.length === 0) {
      return NextResponse.json({ error: "Please fill in all required fields and select at least one listing type" }, { status: 400 })
    }

    // Update profile to host role
    const { data: profile, error } = await supabase
      .from("profiles")
      .update({
        role: "host",
        full_name,
        phone,
        business_name,
        description,
        listing_types,
        updated_at: new Date().toISOString(),
      })
      .eq("id", user.id)
      .select()
      .single()

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    // Send welcome email for completed host registration
    if (user.email && full_name) {
      try {
        await fetch(`${process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'}/api/emails/send`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            type: 'welcome',
            userEmail: user.email,
            userName: full_name,
            userRole: 'host',
          }),
        });
      } catch (emailError) {
        console.error('Failed to send welcome email:', emailError);
        // Don't fail the registration if email fails
      }
    }

    return NextResponse.json({ profile })
  } catch (error) {
    console.error("Host registration API error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
