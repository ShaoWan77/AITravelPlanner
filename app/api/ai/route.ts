import { NextRequest, NextResponse } from 'next/server'
import { generateItinerary } from '@/lib/ai'
import type { AIItineraryRequest } from '@/lib/ai'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json() as AIItineraryRequest

    // Validate required fields
    if (!body.destination || !body.start_date || !body.end_date) {
      return NextResponse.json(
        { error: '缺少必填字段' },
        { status: 400 }
      )
    }

    const result = await generateItinerary(body)

    return NextResponse.json(result)
  } catch (error) {
    console.error('AI generation error:', error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : '生成行程失败' },
      { status: 500 }
    )
  }
}
