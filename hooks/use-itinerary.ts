'use client'

import { useState, useCallback } from 'react'
import { db, createBrowserClient } from '@/lib/supabase'
import type { Itinerary, ItineraryDay, ItineraryItem, Expense, ItineraryFormData } from '@/lib/types'

export function useItinerary() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const getItineraries = useCallback(async (userId: string): Promise<Itinerary[]> => {
    setLoading(true)
    setError(null)
    try {
      const itineraries = await db.getItineraries(userId)
      return itineraries
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to fetch itineraries'
      setError(message)
      throw err
    } finally {
      setLoading(false)
    }
  }, [])

  const getItinerary = useCallback(async (id: string): Promise<Itinerary> => {
    setLoading(true)
    setError(null)
    try {
      const itinerary = await db.getItinerary(id)
      return itinerary
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to fetch itinerary'
      setError(message)
      throw err
    } finally {
      setLoading(false)
    }
  }, [])

  const createItinerary = useCallback(
    async (
      userId: string,
      data: ItineraryFormData,
      aiResponse: any
    ): Promise<{ itinerary: Itinerary; days: ItineraryDay[]; items: ItineraryItem[] }> => {
      setLoading(true)
      setError(null)

      try {
        const supabase = createBrowserClient()

        // Create itinerary
        const itineraryData = await db.createItinerary({
          user_id: userId,
          title: aiResponse.title || `${data.destination}之旅`,
          destination: data.destination,
          start_date: data.start_date,
          end_date: data.end_date,
          budget: data.budget,
          travelers: data.travelers,
          preferences: {
            tags: data.preferences,
          },
        })

        // Create itinerary days
        const daysData = aiResponse.days.map((day: any) => ({
          itinerary_id: itineraryData.id,
          day_number: day.day_number,
          date: day.date || null,
        }))

        const createdDays = await db.createItineraryDays(daysData)

        // Create itinerary items
        const itemsData: any[] = []
        createdDays.forEach((day: ItineraryDay) => {
          const dayData = aiResponse.days.find((d: any) => d.day_number === day.day_number)
          if (dayData && dayData.items) {
            dayData.items.forEach((item: any, index: number) => {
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

        const createdItems = await db.createItineraryItems(itemsData)

        return {
          itinerary: itineraryData,
          days: createdDays,
          items: createdItems,
        }
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to create itinerary'
        setError(message)
        throw err
      } finally {
        setLoading(false)
      }
    },
    []
  )

  const updateItinerary = useCallback(async (id: string, updates: Partial<Itinerary>): Promise<Itinerary> => {
    setLoading(true)
    setError(null)
    try {
      const itinerary = await db.updateItinerary(id, updates)
      return itinerary
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to update itinerary'
      setError(message)
      throw err
    } finally {
      setLoading(false)
    }
  }, [])

  const deleteItinerary = useCallback(async (id: string): Promise<void> => {
    setLoading(true)
    setError(null)
    try {
      await db.deleteItinerary(id)
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to delete itinerary'
      setError(message)
      throw err
    } finally {
      setLoading(false)
    }
  }, [])

  const getItineraryDays = useCallback(async (itineraryId: string): Promise<ItineraryDay[]> => {
    setLoading(true)
    setError(null)
    try {
      const days = await db.getItineraryDays(itineraryId)
      return days
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to fetch days'
      setError(message)
      throw err
    } finally {
      setLoading(false)
    }
  }, [])

  const getItineraryItems = useCallback(async (dayId: string): Promise<ItineraryItem[]> => {
    setLoading(true)
    setError(null)
    try {
      const items = await db.getItineraryItems(dayId)
      return items
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to fetch items'
      setError(message)
      throw err
    } finally {
      setLoading(false)
    }
  }, [])

  const createExpense = useCallback(
    async (expense: Omit<Expense, 'id' | 'created_at'>): Promise<Expense> => {
      setLoading(true)
      setError(null)
      try {
        const createdExpense = await db.createExpense(expense)
        return createdExpense
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to create expense'
        setError(message)
        throw err
      } finally {
        setLoading(false)
      }
    },
    []
  )

  const updateExpense = useCallback(async (id: string, updates: Partial<Expense>): Promise<Expense> => {
    setLoading(true)
    setError(null)
    try {
      const expense = await db.updateExpense(id, updates)
      return expense
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to update expense'
      setError(message)
      throw err
    } finally {
      setLoading(false)
    }
  }, [])

  const deleteExpense = useCallback(async (id: string): Promise<void> => {
    setLoading(true)
    setError(null)
    try {
      await db.deleteExpense(id)
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to delete expense'
      setError(message)
      throw err
    } finally {
      setLoading(false)
    }
  }, [])

  const getExpenses = useCallback(async (itineraryId: string): Promise<Expense[]> => {
    setLoading(true)
    setError(null)
    try {
      const expenses = await db.getExpenses(itineraryId)
      return expenses
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to fetch expenses'
      setError(message)
      throw err
    } finally {
      setLoading(false)
    }
  }, [])

  const getExpensesByCategory = useCallback(async (itineraryId: string) => {
    setLoading(true)
    setError(null)
    try {
      const categoryTotals = await db.getExpensesByCategory(itineraryId)
      return categoryTotals
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to fetch expense totals'
      setError(message)
      throw err
    } finally {
      setLoading(false)
    }
  }, [])

  return {
    loading,
    error,
    getItineraries,
    getItinerary,
    createItinerary,
    updateItinerary,
    deleteItinerary,
    getItineraryDays,
    getItineraryItems,
    createExpense,
    updateExpense,
    deleteExpense,
    getExpenses,
    getExpensesByCategory,
  }
}
