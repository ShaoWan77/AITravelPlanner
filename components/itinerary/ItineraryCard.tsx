'use client'

import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Calendar, MapPin, DollarSign, Users, Trash2 } from 'lucide-react'
import { format } from 'date-fns'
import { zhCN } from 'date-fns/locale'
import type { Itinerary } from '@/lib/types'

interface ItineraryCardProps {
  itinerary: Itinerary
  onView?: () => void
  onDelete?: () => void
}

export function ItineraryCard({ itinerary, onView, onDelete }: ItineraryCardProps) {
  const numDays = Math.ceil(
    (new Date(itinerary.end_date).getTime() - new Date(itinerary.start_date).getTime()) /
      (1000 * 60 * 60 * 24)
  )

  return (
    <Card className="hover:shadow-lg transition-shadow">
      <CardHeader>
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <CardTitle className="text-xl">{itinerary.title}</CardTitle>
            <CardDescription className="flex items-center gap-1 mt-1">
              <MapPin className="h-3 w-3" />
              {itinerary.destination}
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Calendar className="h-4 w-4" />
          <span>
            {format(new Date(itinerary.start_date), 'MM月dd日', { locale: zhCN })} -{' '}
            {format(new Date(itinerary.end_date), 'MM月dd日', { locale: zhCN })} ({numDays} 天)
          </span>
        </div>
        {itinerary.budget && (
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <DollarSign className="h-4 w-4" />
            <span>预算: ¥{Number(itinerary.budget).toLocaleString()}</span>
          </div>
        )}
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Users className="h-4 w-4" />
          <span>{itinerary.travelers} 人</span>
        </div>
      </CardContent>
      <CardFooter className="flex gap-2">
        {onView && (
          <Button variant="outline" className="flex-1" onClick={onView}>
            查看详情
          </Button>
        )}
        {onDelete && (
          <Button variant="ghost" size="icon" onClick={onDelete}>
            <Trash2 className="h-4 w-4 text-destructive" />
          </Button>
        )}
      </CardFooter>
    </Card>
  )
}
