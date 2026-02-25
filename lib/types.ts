// Database types
export interface Profile {
  id: string
  full_name: string | null
  avatar_url: string | null
  created_at: string
  updated_at: string
}

export interface Itinerary {
  id: string
  user_id: string
  title: string
  destination: string
  start_date: string
  end_date: string
  budget: number | null
  travelers: number
  preferences: ItineraryPreferences
  created_at: string
  updated_at: string
}

export interface ItineraryPreferences {
  tags: string[]
  group_type?: 'solo' | 'couple' | 'family' | 'friends' | 'business'
}

export interface ItineraryDay {
  id: string
  itinerary_id: string
  day_number: number
  date: string | null
  created_at: string
}

export type ItemType = 'attraction' | 'restaurant' | 'hotel' | 'transport'

export interface ItineraryItem {
  id: string
  day_id: string
  type: ItemType
  name: string
  description: string | null
  address: string | null
  latitude: number | null
  longitude: number | null
  start_time: string | null
  end_time: string | null
  estimated_cost: number | null
  order_index: number
  created_at: string
}

export type ExpenseCategory = 'transport' | 'accommodation' | 'food' | 'attraction' | 'shopping' | 'other'

export interface Expense {
  id: string
  itinerary_id: string
  category: ExpenseCategory
  amount: number
  description: string | null
  date: string
  created_at: string
}

// AI generated types
export interface AIItineraryItem {
  type: ItemType
  name: string
  description: string
  address: string
  lat: number
  lng: number
  start_time: string
  end_time: string
  estimated_cost: number
}

export interface AIDayPlan {
  day_number: number
  date: string
  items: AIItineraryItem[]
}

export interface AIItineraryResponse {
  title: string
  summary: string
  days: AIDayPlan[]
  total_estimated_cost: number
}

// Form types
export interface ItineraryFormData {
  destination: string
  start_date: string
  end_date: string
  budget: number
  travelers: number
  preferences: string[]
  additional_notes?: string
}

export interface ExpenseFormData {
  category: ExpenseCategory
  amount: number
  description: string
  date: string
}
