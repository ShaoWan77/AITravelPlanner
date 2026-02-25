'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/hooks/use-auth'
import { useItinerary } from '@/hooks/use-itinerary'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Plane, Plus, Search, Calendar, MapPin, DollarSign, Trash2 } from 'lucide-react'
import { format } from 'date-fns'
import { zhCN } from 'date-fns/locale'
import type { Itinerary } from '@/lib/types'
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

export default function DashboardPage() {
  const router = useRouter()
  const { user } = useAuth()
  const { getItineraries, deleteItinerary, loading } = useItinerary()
  const [itineraries, setItineraries] = useState<Itinerary[]>([])
  const [searchQuery, setSearchQuery] = useState('')
  const [deleteDialog, setDeleteDialog] = useState<{ open: boolean; id: string | null }>({ open: false, id: null })

  useEffect(() => {
    if (user) {
      loadItineraries()
    }
  }, [user])

  const loadItineraries = async () => {
    if (user) {
      const data = await getItineraries(user.id)
      setItineraries(data)
    }
  }

  const handleDelete = async () => {
    if (deleteDialog.id) {
      try {
        await deleteItinerary(deleteDialog.id)
        setItineraries(itineraries.filter((i) => i.id !== deleteDialog.id))
        setDeleteDialog({ open: false, id: null })
      } catch (error) {
        console.error('Failed to delete itinerary:', error)
      }
    }
  }

  const filteredItineraries = itineraries.filter(
    (itinerary) =>
      itinerary.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      itinerary.destination.toLowerCase().includes(searchQuery.toLowerCase())
  )

  if (!user) {
    return null
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">我的行程</h1>
          <p className="text-muted-foreground">管理您的旅行计划</p>
        </div>
        <Button onClick={() => router.push('/planner')} size="lg">
          <Plus className="mr-2 h-5 w-5" />
          创建新行程
        </Button>
      </div>

      {/* Search */}
      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="搜索行程..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-10"
        />
      </div>

      {/* Itinerary List */}
      {loading ? (
        <div className="text-center py-12">
          <Plane className="h-12 w-12 animate-pulse mx-auto text-muted-foreground mb-4" />
          <p className="text-muted-foreground">加载中...</p>
        </div>
      ) : filteredItineraries.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Plane className="h-16 w-16 text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">
              {searchQuery ? '没有找到匹配的行程' : '还没有行程'}
            </h3>
            <p className="text-muted-foreground mb-6">
              {searchQuery
                ? '尝试使用其他关键词搜索'
                : '创建您的第一个旅行计划，开始探索世界'}
            </p>
            {!searchQuery && (
              <Button onClick={() => router.push('/planner')}>
                <Plus className="mr-2 h-4 w-4" />
                创建新行程
              </Button>
            )}
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredItineraries.map((itinerary) => (
            <Card key={itinerary.id} className="hover:shadow-lg transition-shadow">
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
                    {format(new Date(itinerary.end_date), 'MM月dd日', { locale: zhCN })}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <DollarSign className="h-4 w-4" />
                  <span>
                    {itinerary.budget ? `¥${Number(itinerary.budget).toLocaleString()}` : '未设置预算'}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <span className="font-medium">{itinerary.travelers}</span> 人
                </div>
              </CardContent>
              <CardFooter className="flex gap-2">
                <Button
                  variant="outline"
                  className="flex-1"
                  onClick={() => router.push(`/itinerary/${itinerary.id}`)}
                >
                  查看详情
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setDeleteDialog({ open: true, id: itinerary.id })}
                >
                  <Trash2 className="h-4 w-4 text-destructive" />
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={deleteDialog.open} onOpenChange={(open) => setDeleteDialog({ open, id: null })}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>确认删除</AlertDialogTitle>
            <AlertDialogDescription>
              您确定要删除这个行程吗？此操作无法撤销。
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
