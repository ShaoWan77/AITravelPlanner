'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Clock, MapPin, DollarSign } from 'lucide-react'
import { format } from 'date-fns'
import { zhCN } from 'date-fns/locale'
import type { ItineraryDay, ItineraryItem } from '@/lib/types'

const ITEM_TYPE_LABELS: Record<string, string> = {
  attraction: '景点',
  restaurant: '餐厅',
  hotel: '酒店',
  transport: '交通',
}

const ITEM_TYPE_COLORS: Record<string, string> = {
  attraction: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300',
  restaurant: 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-300',
  hotel: 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300',
  transport: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300',
}

interface DayPlanProps {
  day: ItineraryDay & { items: ItineraryItem[] }
}

export function DayPlan({ day }: DayPlanProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span>第 {day.day_number} 天</span>
          {day.date && (
            <span className="text-sm font-normal text-muted-foreground">
              {format(new Date(day.date), 'yyyy年MM月dd日', { locale: zhCN })}
            </span>
          )}
        </CardTitle>
      </CardHeader>
      <CardContent>
        {day.items.length === 0 ? (
          <p className="text-muted-foreground text-center py-8">暂无活动安排</p>
        ) : (
          <div className="space-y-4">
            {day.items.map((item, index) => (
              <div key={item.id} className="relative pl-8 pb-8 last:pb-0">
                {/* Timeline line */}
                {index !== day.items.length - 1 && (
                  <div className="absolute left-[11px] top-8 bottom-0 w-0.5 bg-border" />
                )}
                {/* Timeline dot */}
                <div className="absolute left-0 top-1 h-6 w-6 rounded-full bg-primary flex items-center justify-center text-primary-foreground text-xs font-bold">
                  {index + 1}
                </div>
                {/* Content */}
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span
                          className={`px-2 py-0.5 rounded text-xs font-medium ${
                            ITEM_TYPE_COLORS[item.type] || ITEM_TYPE_COLORS.attraction
                          }`}
                        >
                          {ITEM_TYPE_LABELS[item.type] || '未知'}
                        </span>
                        <h4 className="font-semibold">{item.name}</h4>
                      </div>
                      {item.description && (
                        <p className="text-sm text-muted-foreground">{item.description}</p>
                      )}
                      {item.address && (
                        <p className="text-sm text-muted-foreground flex items-center gap-1">
                          <MapPin className="h-3 w-3" />
                          {item.address}
                        </p>
                      )}
                    </div>
                    <div className="text-right">
                      {item.start_time && (
                        <div className="flex items-center gap-1 text-sm text-muted-foreground justify-end">
                          <Clock className="h-3 w-3" />
                          {item.start_time}
                        </div>
                      )}
                      {(item.estimated_cost || 0) > 0 && (
                        <div className="flex items-center gap-1 text-sm font-medium">
                          <DollarSign className="h-3 w-3" />
                          ¥{(item.estimated_cost || 0).toLocaleString()}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
