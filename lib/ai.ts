// DeepSeek API Integration

const DEEPSEEK_API_KEY = process.env.DEEPSEEK_API_KEY || ''
const DEEPSEEK_API_URL = process.env.DEEPSEEK_API_URL || 'https://api.deepseek.com/v1'
const DEEPSEEK_MODEL = process.env.DEEPSEEK_MODEL || 'deepseek-chat'

export interface AIItineraryRequest {
  destination: string
  start_date: string
  end_date: string
  budget: number
  travelers: number
  preferences: string[]
  additional_notes?: string
}

export interface AIItineraryResponse {
  title: string
  summary: string
  days: Array<{
    day_number: number
    date: string
    items: Array<{
      type: 'attraction' | 'restaurant' | 'hotel' | 'transport'
      name: string
      description: string
      address: string
      lat: number
      lng: number
      start_time: string
      end_time: string
      estimated_cost: number
    }>
  }>
  total_estimated_cost: number
}

const SYSTEM_PROMPT = `你是一个专业的旅行规划助手。请根据用户提供的信息生成详细的旅行行程规划。

返回格式必须是纯 JSON，不要包含任何其他文字、markdown 格式或代码块标记。

JSON 格式要求：
{
  "title": "行程标题",
  "summary": "行程概要描述（100-200字）",
  "days": [
    {
      "day_number": 1,
      "date": "YYYY-MM-DD",
      "items": [
        {
          "type": "attraction|restaurant|hotel|transport",
          "name": "地点名称",
          "description": "详细描述",
          "address": "完整地址",
          "lat": 数字（纬度，如 39.9042）,
          "lng": 数字（经度，如 116.4074）,
          "start_time": "HH:mm",
          "end_time": "HH:mm",
          "estimated_cost": 数字
        }
      ]
    }
  ],
  "total_estimated_cost": 数字
}

规划要求：
1. 根据目的地生成合理的景点、餐厅推荐
2. 每天安排 3-5 个主要活动
3. 估算每个项目的费用和总费用
4. 尽量提供准确的经纬度坐标（如果不确定，可以设置为 null）
5. 考虑用户的偏好（如美食、购物、自然景观等）
6. 合理安排时间，避免过于紧凑
7. 包含交通方式建议`

export async function generateItinerary(request: AIItineraryRequest): Promise<AIItineraryResponse> {
  try {
    const numDays = Math.ceil(
      (new Date(request.end_date).getTime() - new Date(request.start_date).getTime()) / (1000 * 60 * 60 * 24)
    )

    const userPrompt = `请为以下旅行需求生成详细的行程规划：

目的地：${request.destination}
开始日期：${request.start_date}
结束日期：${request.end_date}（共 ${numDays} 天）
预算：¥${request.budget}
人数：${request.travelers} 人
旅行偏好：${request.preferences.join('、')}
${request.additional_notes ? `其他要求：${request.additional_notes}` : ''}

请生成 ${numDays} 天的详细行程。`

    const response = await fetch(`${DEEPSEEK_API_URL}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${DEEPSEEK_API_KEY}`,
      },
      body: JSON.stringify({
        model: DEEPSEEK_MODEL,
        messages: [
          { role: 'system', content: SYSTEM_PROMPT },
          { role: 'user', content: userPrompt },
        ],
        temperature: 0.7,
        max_tokens: 4000,
      }),
    })

    if (!response.ok) {
      const error = await response.text()
      throw new Error(`DeepSeek API error: ${error}`)
    }

    const data = await response.json()
    const content = data.choices?.[0]?.message?.content

    if (!content) {
      throw new Error('No content returned from AI')
    }

    // Clean the response to extract JSON
    let jsonStr = content.trim()

    // Remove markdown code blocks if present
    jsonStr = jsonStr.replace(/```json\s*/g, '').replace(/```\s*/g, '')

    // Remove any text before/after JSON
    const jsonStart = jsonStr.indexOf('{')
    const jsonEnd = jsonStr.lastIndexOf('}')
    if (jsonStart !== -1 && jsonEnd !== -1) {
      jsonStr = jsonStr.substring(jsonStart, jsonEnd + 1)
    }

    const result = JSON.parse(jsonStr)

    // Validate and sanitize result
    if (!result.days || !Array.isArray(result.days)) {
      throw new Error('Invalid response: missing days array')
    }

    // Ensure all required fields exist and lat/lng are numbers (not null)
    result.days = result.days.map((day: any) => ({
      day_number: day.day_number || 1,
      date: day.date || request.start_date,
      items: (day.items || []).map((item: any) => ({
        type: item.type || 'attraction',
        name: item.name || '未命名地点',
        description: item.description || '',
        address: item.address || '',
        lat: typeof item.lat === 'number' ? item.lat : 0,
        lng: typeof item.lng === 'number' ? item.lng : 0,
        start_time: item.start_time || '09:00',
        end_time: item.end_time || '10:00',
        estimated_cost: typeof item.estimated_cost === 'number' ? item.estimated_cost : 0,
      })),
    }))

    return result as AIItineraryResponse
  } catch (error) {
    console.error('AI itinerary generation error:', error)
    throw error
  }
}

// Stream itinerary generation
export async function generateItineraryStream(
  request: AIItineraryRequest,
  onChunk: (chunk: string) => void,
  onComplete: (result: AIItineraryResponse) => void,
  onError: (error: Error) => void
) {
  try {
    const numDays = Math.ceil(
      (new Date(request.end_date).getTime() - new Date(request.start_date).getTime()) / (1000 * 60 * 60 * 24)
    )

    const userPrompt = `请为以下旅行需求生成详细的行程规划：

目的地：${request.destination}
开始日期：${request.start_date}
结束日期：${request.end_date}（共 ${numDays} 天）
预算：¥${request.budget}
人数：${request.travelers} 人
旅行偏好：${request.preferences.join('、')}
${request.additional_notes ? `其他要求：${request.additional_notes}` : ''}

请生成 ${numDays} 天的详细行程。`

    const response = await fetch(`${DEEPSEEK_API_URL}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${DEEPSEEK_API_KEY}`,
      },
      body: JSON.stringify({
        model: DEEPSEEK_MODEL,
        messages: [
          { role: 'system', content: SYSTEM_PROMPT },
          { role: 'user', content: userPrompt },
        ],
        temperature: 0.7,
        max_tokens: 4000,
        stream: true,
      }),
    })

    if (!response.ok) {
      const error = await response.text()
      throw new Error(`DeepSeek API error: ${error}`)
    }

    const reader = response.body?.getReader()
    const decoder = new TextDecoder()
    let fullContent = ''

    if (!reader) {
      throw new Error('No response body reader')
    }

    while (true) {
      const { done, value } = await reader.read()
      if (done) break

      const chunk = decoder.decode(value)
      const lines = chunk.split('\n')

      for (const line of lines) {
        if (line.startsWith('data: ')) {
          const data = line.slice(6)
          if (data === '[DONE]') continue

          try {
            const parsed = JSON.parse(data)
            const content = parsed.choices?.[0]?.delta?.content
            if (content) {
              fullContent += content
              onChunk(content)
            }
          } catch (e) {
            // Ignore parse errors for keep-alive messages
          }
        }
      }
    }

    // Parse the final result
    let jsonStr = fullContent.trim()
    jsonStr = jsonStr.replace(/```json\s*/g, '').replace(/```\s*/g, '')

    const jsonStart = jsonStr.indexOf('{')
    const jsonEnd = jsonStr.lastIndexOf('}')
    if (jsonStart !== -1 && jsonEnd !== -1) {
      jsonStr = jsonStr.substring(jsonStart, jsonEnd + 1)
    }

    const result = JSON.parse(jsonStr) as AIItineraryResponse
    onComplete(result)
  } catch (error) {
    onError(error as Error)
  }
}
