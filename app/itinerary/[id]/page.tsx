'use client'

import { useEffect, useState } from 'react'
import { useRouter, useParams } from 'next/navigation'
import { useAuth } from '@/hooks/use-auth'
import { useItinerary } from '@/hooks/use-itinerary'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { ArrowLeft, Calendar, MapPin, Clock, DollarSign, Trash2 } from 'lucide-react'
import { format } from 'date-fns'
import { zhCN } from 'date-fns/locale'
import type { Itinerary, ItineraryDay, ItineraryItem } from '@/lib/types'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { toast } from '@/hooks/use-toast'
import Link from 'next/link'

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

export default function ItineraryDetailPage() {
  const router = useRouter()
  const params = useParams()
  const { user } = useAuth()
  const { getItinerary, getItineraryDays, getItineraryItems, deleteItinerary, loading } = useItinerary()

  const [itinerary, setItinerary] = useState<Itinerary | null>(null)
  const [days, setDays] = useState<(ItineraryDay & { items: ItineraryItem[] })[]>([])
  const [deleteDialog, setDeleteDialog] = useState(false)

  useEffect(() => {
    if (user && params.id) {
      loadItinerary()
    }
  }, [user, params.id])

  const loadItinerary = async () => {
    try {
      const itineraryData = await getItinerary(params.id as string)
      setItinerary(itineraryData)

      const daysData = await getItineraryDays(itineraryData.id)
      const daysWithItems = await Promise.all(
        daysData.map(async (day) => {
          const items = await getItineraryItems(day.id)
          return { ...day, items }
        })
      )
      setDays(daysWithItems)
    } catch (error) {
      toast({
        title: '加载失败',
        description: '无法加载行程详情',
        variant: 'destructive',
      })
    }
  }

  const handleDelete = async () => {
    try {
      await deleteItinerary(params.id as string)
      toast({
        title: '删除成功',
        description: '行程已删除',
      })
      router.push('/dashboard')
    } catch (error) {
      toast({
        title: '删除失败',
        description: '请稍后重试',
        variant: 'destructive',
      })
    }
  }

  if (!user) {
    return null
  }

  if (loading || !itinerary) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-muted-foreground">加载中...</p>
        </div>
      </div>
    )
  }

  const totalEstimatedCost = days.reduce(
    (sum, day) => sum + day.items.reduce((s, item) => s + (item.estimated_cost || 0), 0),
    0
  )

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="outline" size="icon" onClick={() => router.back()}>
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <h1 className="text-3xl font-bold">{itinerary.title}</h1>
            <p className="text-muted-foreground flex items-center gap-2">
              <MapPin className="h-4 w-4" />
              {itinerary.destination}
            </p>
          </div>
        </div>
        <Button variant="destructive" size="icon" onClick={() => setDeleteDialog(true)}>
          <Trash2 className="h-4 w-4" />
        </Button>
      </div>

      {/* Overview */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">出发日期</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-primary" />
              <span className="text-xl font-bold">
                {format(new Date(itinerary.start_date), 'MM月dd日', { locale: zhCN })}
              </span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">行程天数</CardTitle>
          </CardHeader>
          <CardContent>
            <span className="text-2xl font-bold">{days.length} 天</span>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">预算</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <DollarSign className="h-4 w-4 text-primary" />
              <span className="text-xl font-bold">
                {itinerary.budget ? `¥${Number(itinerary.budget).toLocaleString()}` : '未设置'}
              </span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">人数</CardTitle>
          </CardHeader>
          <CardContent>
            <span className="text-2xl font-bold">{itinerary.travelers} 人</span>
          </CardContent>
        </Card>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="schedule">
        <TabsList>
          <TabsTrigger value="schedule">行程安排</TabsTrigger>
          <TabsTrigger value="map">地图</TabsTrigger>
          <TabsTrigger value="budget">费用管理</TabsTrigger>
        </TabsList>

        <TabsContent value="schedule" className="space-y-6">
          {days.map((day) => (
            <Card key={day.id}>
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
          ))}
        </TabsContent>

        <TabsContent value="map">
          <Card>
            <CardContent className="p-6">
              <div className="aspect-video bg-muted rounded-lg flex items-center justify-center">
                <div className="text-center">
                  <MapPin className="h-12 w-12 text-muted-foreground mx-auto mb-2" />
                  <p className="text-muted-foreground">地图功能开发中</p>
                  <p className="text-sm text-muted-foreground mt-1">
                    敬请期待：高德地图集成即将上线
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="budget">
          <Card>
            <CardHeader>
              <CardTitle>费用管理</CardTitle>
            </CardHeader>
            <CardContent>
              <Link href={`/budget/${itinerary.id}`}>
                <Button className="w-full">查看费用详情</Button>
              </Link>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={deleteDialog} onOpenChange={setDeleteDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>确认删除</AlertDialogTitle>
            <AlertDialogDescription>
              您确定要删除行程「{itinerary.title}」吗？此操作无法撤销。
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>取消</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete}>删除</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
