import { createClient } from "@/lib/supabase/server"
import { NextResponse } from "next/server"

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const limit = searchParams.get("limit") || "10"
    const offset = searchParams.get("offset") || "0"
    const status = searchParams.get("status")

    const supabase = await createClient()

    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser()

    if (userError || !user) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 })
    }

    // Verify host role
    const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).single()

    if (!profile || profile.role !== "host") {
      return NextResponse.json({ error: "Not authorized as host" }, { status: 403 })
    }

    let query = supabase
      .from("bookings")
      .select(`
        *,
        car:cars!inner(*),
        stay:stays!inner(*),
        service:services!inner(*),
        user:profiles!bookings_user_id_fkey(*)
      `)
      .or(`car.host_id.eq.${user.id},stay.host_id.eq.${user.id},service.host_id.eq.${user.id}`)
      .range(Number.parseInt(offset), Number.parseInt(offset) + Number.parseInt(limit) - 1)
      .order("created_at", { ascending: false })

    if (status) {
      query = query.eq("status", status)
    }

    const { data: bookings, error } = await query

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ bookings })
  } catch (error) {
    console.error("Host bookings API error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
