import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/supabase'
import type { ItineraryFormData, AIItineraryResponse } from '@/lib/types'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { user_id, form_data, ai_response } = body as {
      user_id: string
      form_data: ItineraryFormData
      ai_response: AIItineraryResponse
    }

    if (!user_id || !form_data || !ai_response) {
      return NextResponse.json(
        { error: '缺少必填字段' },
        { status: 400 }
      )
    }

    // Create itinerary
    const itineraryData = await db.createItinerary({
      user_id,
      title: ai_response.title || `${form_data.destination}之旅`,
      destination: form_data.destination,
      start_date: form_data.start_date,
      end_date: form_data.end_date,
      budget: form_data.budget,
      travelers: form_data.travelers,
      preferences: {
        tags: form_data.preferences,
      },
    })

    // Create itinerary days
    const daysData = ai_response.days.map((day) => ({
      itinerary_id: itineraryData.id,
      day_number: day.day_number,
      date: day.date || null,
    }))

    const createdDays = await db.createItineraryDays(daysData)

    // Create itinerary items
    const itemsData: any[] = []
    createdDays.forEach((day) => {
      const dayData = ai_response.days.find((d) => d.day_number === day.day_number)
      if (dayData && dayData.items) {
        dayData.items.forEach((item, index) => {
          itemsData.push({
            day_id: day.id,
            type: item.type || 'attraction',
            name: item.name || 'Unknown',
            description: item.description || null,
            address: item.address || null,
            latitude: typeof item.lat === 'number' ? item.lat : null,
            longitude: typeof item.lng === 'number' ? item.lng : null,
            start_time: item.start_time || null,
            end_time: item.end_time || null,
            estimated_cost: item.estimated_cost || 0,
            order_index: index,
          })
        })
      }
    })

    await db.createItineraryItems(itemsData)

    return NextResponse.json({
      itinerary: itineraryData,
      days: createdDays,
      items: itemsData,
    })
  } catch (error) {
    console.error('Itinerary creation error:', error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : '创建行程失败' },
      { status: 500 }
    )
  }
}
