import { createClient } from "@/lib/supabase/server"
import { NextRequest, NextResponse } from "next/server"

export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient()

    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser()

    if (userError || !user) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 })
    }

    // Get user profile with listing types
    const { data: profile } = await supabase
      .from("profiles")
      .select("role, listing_types")
      .eq("id", user.id)
      .single()

    if (!profile || profile.role !== "host") {
      return NextResponse.json({ error: "Not authorized as host" }, { status: 403 })
    }

    const { searchParams } = new URL(request.url)
    const type = searchParams.get('type')

    let listings: any[] = []

    // Get listings based on user's allowed types or filter by type
    if ((!type || type === 'cars') && profile.listing_types?.includes('cars')) {
      const { data: cars } = await supabase
        .from("cars")
        .select("*")
        .eq("host_id", user.id)
        .order("created_at", { ascending: false })
      
      if (cars) {
        listings.push(...cars.map(car => ({ ...car, type: 'cars' })))
      }
    }

    if ((!type || type === 'stays') && profile.listing_types?.includes('stays')) {
      const { data: stays } = await supabase
        .from("stays")
        .select("*")
        .eq("host_id", user.id)
        .order("created_at", { ascending: false })
      
      if (stays) {
        listings.push(...stays.map(stay => ({ ...stay, type: 'stays' })))
      }
    }

    if ((!type || type === 'services') && profile.listing_types?.includes('services')) {
      const { data: services } = await supabase
        .from("services")
        .select("*")
        .eq("host_id", user.id)
        .order("created_at", { ascending: false })
      
      if (services) {
        listings.push(...services.map(service => ({ ...service, type: 'services' })))
      }
    }

    // Sort all listings by created_at
    listings.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())

    return NextResponse.json({ 
      listings,
      // Legacy format for backward compatibility
      cars: listings.filter(l => l.type === 'cars'),
      services: listings.filter(l => l.type === 'services'),
      stays: listings.filter(l => l.type === 'stays')
    })
  } catch (error) {
    console.error("Host listings API error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    console.log('POST /api/host/listings called') // Debug log
    
    const supabase = await createClient()

    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser()

    if (userError || !user) {
      console.log('Authentication failed:', userError) // Debug log
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 })
    }

    console.log('User authenticated:', user.id) // Debug log

    // Get user profile with listing types
    const { data: profile } = await supabase
      .from("profiles")
      .select("role, listing_types")
      .eq("id", user.id)
      .single()

    if (!profile || profile.role !== "host") {
      console.log('Host authorization failed:', profile) // Debug log
      return NextResponse.json({ error: "Not authorized as host" }, { status: 403 })
    }

    const body = await request.json()
    console.log('Request body received:', body) // Debug log
    
    const { 
      title, 
      description, 
      location,
      state, 
      type, 
      images, 
      features = [],
      ...typeSpecificData 
    } = body

    console.log('Extracted data:', { title, type, location, state, images: images?.length }) // Debug log

    // Validate required fields
    if (!title || !description || !location || !type || !images?.length) {
      console.log('Validation failed: missing required fields') // Debug log
      return NextResponse.json(
        { error: "Missing required fields: title, description, location, type, and at least one image" }, 
        { status: 400 }
      )
    }

    // Note: Duplicate listings with same title and location are now allowed
    // This allows hosts to have multiple similar listings

    // Check if user has permission to create this type of listing
    if (!profile.listing_types?.includes(type)) {
      return NextResponse.json(
        { error: `You don't have permission to create ${type} listings. Please update your host profile.` }, 
        { status: 403 }
      )
    }

    // Prepare listing data based on type
    let listingData: any = {
      title,
      description,
      location,
      state,
      images,
      host_id: user.id,
      status: 'active',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    }

    // Add type-specific fields and validate them
    if (type === 'cars') {
      if (!typeSpecificData.price_per_day || !typeSpecificData.brand || !typeSpecificData.model || !typeSpecificData.year) {
        return NextResponse.json(
          { error: "Missing required car fields: price_per_day, brand, model, year" }, 
          { status: 400 }
        )
      }
      
      listingData = {
        ...listingData,
        price_per_day: parseInt(typeSpecificData.price_per_day),
        brand: typeSpecificData.brand,
        model: typeSpecificData.model,
        year: parseInt(typeSpecificData.year),
        seats: parseInt(typeSpecificData.seats),
        transmission: typeSpecificData.transmission,
        fuel_type: typeSpecificData.fuel_type,
        features,
        with_driver: typeSpecificData.with_driver || false
      }
    } else if (type === 'stays') {
      if (!typeSpecificData.price_per_night || !typeSpecificData.max_guests || !typeSpecificData.accommodation_type) {
        return NextResponse.json(
          { error: "Missing required stay fields: price_per_night, max_guests, accommodation_type" }, 
          { status: 400 }
        )
      }

      // For hotels, room_types array is required
      if (typeSpecificData.accommodation_type === 'hotel' && (!typeSpecificData.room_types || !Array.isArray(typeSpecificData.room_types) || typeSpecificData.room_types.length === 0)) {
        return NextResponse.json(
          { error: "Missing required hotel field: at least one room type must be specified" }, 
          { status: 400 }
        )
      }

      // Validate room_types data for hotels
      if (typeSpecificData.accommodation_type === 'hotel') {
        const invalidRoomType = typeSpecificData.room_types.find((room: any) => 
          !room.type || !room.quantity || room.quantity <= 0 || !room.price || room.price <= 0
        )
        if (invalidRoomType) {
          return NextResponse.json(
            { error: "Invalid room type data: all room types must have type, quantity, and price" }, 
            { status: 400 }
          )
        }
      }

      // For non-hotels, bedrooms is required
      if (typeSpecificData.accommodation_type !== 'hotel' && !typeSpecificData.bedrooms) {
        return NextResponse.json(
          { error: "Missing required field: bedrooms" }, 
          { status: 400 }
        )
      }
      
      listingData = {
        ...listingData,
        bathrooms: parseInt(typeSpecificData.bathrooms || 1),
        max_guests: parseInt(typeSpecificData.max_guests),
        accommodation_type: typeSpecificData.accommodation_type,
        amenities: typeSpecificData.amenities || [],
        
        // Hotel-specific fields
        ...(typeSpecificData.accommodation_type === 'hotel' ? {
          room_types: typeSpecificData.room_types, // Store room types array
          total_rooms: typeSpecificData.room_types.reduce((total: number, room: any) => total + parseInt(room.quantity), 0),
          star_rating: typeSpecificData.star_rating ? parseInt(typeSpecificData.star_rating) : null,
          check_in_time: typeSpecificData.check_in_time || '14:00',
          check_out_time: typeSpecificData.check_out_time || '11:00',
          room_size_sqm: typeSpecificData.room_size_sqm ? parseInt(typeSpecificData.room_size_sqm) : null,
          hotel_amenities: typeSpecificData.amenities || [],
          // Set price_per_night to the minimum room type price for basic compatibility
          price_per_night: Math.min(...typeSpecificData.room_types.map((room: any) => parseInt(room.price)))
        } : {
          // Non-hotel fields
          price_per_night: parseInt(typeSpecificData.price_per_night),
          bedrooms: parseInt(typeSpecificData.bedrooms),
          total_rooms: 1 // Default for apartments/villas
        })
      }
    } else if (type === 'services') {
      if (!typeSpecificData.price || !typeSpecificData.category || !typeSpecificData.duration) {
        return NextResponse.json(
          { error: "Missing required service fields: price, category, duration" }, 
          { status: 400 }
        )
      }
      
      listingData = {
        ...listingData,
        price: parseInt(typeSpecificData.price),
        category: typeSpecificData.category,
        duration: parseFloat(typeSpecificData.duration)
      }
    } else {
      return NextResponse.json({ error: "Invalid listing type" }, { status: 400 })
    }

    // Insert listing based on type
    console.log('Preparing to insert listing:', { type, listingData }) // Debug log
    let result
    let error

    if (type === 'cars') {
      console.log('Inserting car listing...') // Debug log
      ;({ data: result, error } = await supabase
        .from("cars")
        .insert([listingData])
        .select()
        .single())
    } else if (type === 'stays') {
      console.log('Inserting stay listing...') // Debug log
      ;({ data: result, error } = await supabase
        .from("stays")
        .insert([listingData])
        .select()
        .single())
    } else if (type === 'services') {
      console.log('Inserting service listing...') // Debug log
      ;({ data: result, error } = await supabase
        .from("services")
        .insert([listingData])
        .select()
        .single())
    }

    if (error) {
      console.error("Database insertion error:", error) // Debug log
      return NextResponse.json(
        { error: "Failed to create listing: " + error.message }, 
        { status: 500 }
      )
    }

    console.log('Listing created successfully:', result) // Debug log
    return NextResponse.json({ 
      success: true, 
      listing: { ...result, type }
    })

  } catch (error) {
    console.error("Host create listing API error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
