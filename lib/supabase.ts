import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

// Client-side Supabase client
export const createBrowserClient = () =>
  createClient(supabaseUrl, supabaseAnonKey)

// Database helpers
export const db = {
  // Profiles
  async getProfile(userId: string) {
    const supabase = createBrowserClient()
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .single()
    if (error) throw error
    return data
  },

  async updateProfile(userId: string, updates: Partial<{ full_name: string; avatar_url: string }>) {
    const supabase = createBrowserClient()
    const { data, error } = await supabase
      .from('profiles')
      .update(updates)
      .eq('id', userId)
      .select()
      .single()
    if (error) throw error
    return data
  },

  // Itineraries
  async getItineraries(userId: string) {
    const supabase = createBrowserClient()
    const { data, error } = await supabase
      .from('itineraries')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
    if (error) throw error
    return data
  },

  async getItinerary(id: string) {
    const supabase = createBrowserClient()
    const { data, error } = await supabase
      .from('itineraries')
      .select('*')
      .eq('id', id)
      .single()
    if (error) throw error
    return data
  },

  async createItinerary(itinerary: {
    user_id: string
    title: string
    destination: string
    start_date: string
    end_date: string
    budget: number | null
    travelers: number
    preferences: any
  }) {
    const supabase = createBrowserClient()
    const { data, error } = await supabase
      .from('itineraries')
      .insert(itinerary)
      .select()
      .single()
    if (error) throw error
    return data
  },

  async updateItinerary(id: string, updates: Partial<any>) {
    const supabase = createBrowserClient()
    const { data, error } = await supabase
      .from('itineraries')
      .update(updates)
      .eq('id', id)
      .select()
      .single()
    if (error) throw error
    return data
  },

  async deleteItinerary(id: string) {
    const supabase = createBrowserClient()
    const { error } = await supabase
      .from('itineraries')
      .delete()
      .eq('id', id)
    if (error) throw error
  },

  // Itinerary Days
  async getItineraryDays(itineraryId: string) {
    const supabase = createBrowserClient()
    const { data, error } = await supabase
      .from('itinerary_days')
      .select('*')
      .eq('itinerary_id', itineraryId)
      .order('day_number', { ascending: true })
    if (error) throw error
    return data
  },

  async createItineraryDays(days: Array<{ itinerary_id: string; day_number: number; date: string | null }>) {
    const supabase = createBrowserClient()
    const { data, error } = await supabase
      .from('itinerary_days')
      .insert(days)
      .select()
    if (error) throw error
    return data
  },

  // Itinerary Items
  async getItineraryItems(dayId: string) {
    const supabase = createBrowserClient()
    const { data, error } = await supabase
      .from('itinerary_items')
      .select('*')
      .eq('day_id', dayId)
      .order('order_index', { ascending: true })
    if (error) throw error
    return data
  },

  async createItineraryItems(items: any[]) {
    const supabase = createBrowserClient()
    const { data, error } = await supabase
      .from('itinerary_items')
      .insert(items)
      .select()
    if (error) throw error
    return data
  },

  async updateItineraryItem(id: string, updates: Partial<any>) {
    const supabase = createBrowserClient()
    const { data, error } = await supabase
      .from('itinerary_items')
      .update(updates)
      .eq('id', id)
      .select()
      .single()
    if (error) throw error
    return data
  },

  async deleteItineraryItem(id: string) {
    const supabase = createBrowserClient()
    const { error } = await supabase
      .from('itinerary_items')
      .delete()
      .eq('id', id)
    if (error) throw error
  },

  // Expenses
  async getExpenses(itineraryId: string) {
    const supabase = createBrowserClient()
    const { data, error } = await supabase
      .from('expenses')
      .select('*')
      .eq('itinerary_id', itineraryId)
      .order('date', { ascending: false })
    if (error) throw error
    return data
  },

  async createExpense(expense: {
    itinerary_id: string
    category: string
    amount: number
    description: string | null
    date: string
  }) {
    const supabase = createBrowserClient()
    const { data, error } = await supabase
      .from('expenses')
      .insert(expense)
      .select()
      .single()
    if (error) throw error
    return data
  },

  async updateExpense(id: string, updates: Partial<any>) {
    const supabase = createBrowserClient()
    const { data, error } = await supabase
      .from('expenses')
      .update(updates)
      .eq('id', id)
      .select()
      .single()
    if (error) throw error
    return data
  },

  async deleteExpense(id: string) {
    const supabase = createBrowserClient()
    const { error } = await supabase
      .from('expenses')
      .delete()
      .eq('id', id)
    if (error) throw error
  },

  async getExpensesByCategory(itineraryId: string) {
    const supabase = createBrowserClient()
    const { data, error } = await supabase
      .from('expenses')
      .select('category, amount')
      .eq('itinerary_id', itineraryId)
    if (error) throw error

    const categoryTotals: Record<string, number> = {
      transport: 0,
      accommodation: 0,
      food: 0,
      attraction: 0,
      shopping: 0,
      other: 0,
    }

    data.forEach((expense) => {
      if (categoryTotals[expense.category] !== undefined) {
        categoryTotals[expense.category] += Number(expense.amount)
      }
    })

    return categoryTotals
  },
}

export type Database = typeof db
