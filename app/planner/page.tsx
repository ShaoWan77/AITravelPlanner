'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/hooks/use-auth'
import { useSpeech } from '@/hooks/use-speech'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import { Slider } from '@/components/ui/slider'
import { toast } from '@/hooks/use-toast'
import { Mic, MicOff, Loader2, Sparkles, ArrowLeft } from 'lucide-react'
import { format, addDays } from 'date-fns'
import { zhCN } from 'date-fns/locale'
import type { ItineraryFormData, AIItineraryResponse } from '@/lib/types'

const PREFERENCES = [
  { id: 'food', label: '美食', description: '探索当地特色美食和餐厅' },
  { id: 'nature', label: '自然景观', description: '公园、海滩、山脉等' },
  { id: 'history', label: '历史文化', description: '博物馆、古迹、文化场所' },
  { id: 'shopping', label: '购物', description: '商场、市场、特产店' },
  { id: 'entertainment', label: '娱乐', description: '游乐园、演出、夜生活' },
  { id: 'relaxation', label: '休闲', description: 'SPA、温泉、度假村' },
  { id: 'adventure', label: '户外探险', description: '徒步、攀岩、水上活动' },
  { id: 'anime', label: '动漫', description: '动漫圣地、主题公园' },
]

export default function PlannerPage() {
  const router = useRouter()
  const { user } = useAuth()
  const { isListening, transcript, interimTranscript, start, stop, reset, isSupported } = useSpeech()

  const [formData, setFormData] = useState<ItineraryFormData>({
    destination: '',
    start_date: format(new Date(), 'yyyy-MM-dd'),
    end_date: format(addDays(new Date(), 3), 'yyyy-MM-dd'),
    budget: 5000,
    travelers: 2,
    preferences: [],
    additional_notes: '',
  })

  const [loading, setLoading] = useState(false)
  const [aiThinking, setAiThinking] = useState(false)
  const [aiResponse, setAiResponse] = useState<AIItineraryResponse | null>(null)
  const [activeInput, setActiveInput] = useState<'destination' | 'notes' | null>(null)

  useEffect(() => {
    if (transcript && activeInput) {
      if (activeInput === 'destination') {
        setFormData((prev) => ({ ...prev, destination: transcript }))
      } else if (activeInput === 'notes') {
        setFormData((prev) => ({ ...prev, additional_notes: transcript }))
      }
      reset()
    }
  }, [transcript, activeInput, reset])

  const handleVoiceInput = (field: 'destination' | 'notes') => {
    setActiveInput(field)
    if (isListening) {
      stop()
    } else {
      start()
    }
  }

  const handlePreferenceToggle = (pref: string) => {
    setFormData((prev) => ({
      ...prev,
      preferences: prev.preferences.includes(pref)
        ? prev.preferences.filter((p) => p !== pref)
        : [...prev.preferences, pref],
    }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!formData.destination) {
      toast({
        title: '请输入目的地',
        description: '请选择您想去的地方',
        variant: 'destructive',
      })
      return
    }

    if (formData.preferences.length === 0) {
      toast({
        title: '请选择偏好',
        description: '请至少选择一项旅行偏好',
        variant: 'destructive',
      })
      return
    }

    setLoading(true)
    setAiThinking(true)
    setAiResponse(null)

    try {
      const response = await fetch('/api/ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || '生成失败')
      }

      const data = await response.json() as AIItineraryResponse
      setAiResponse(data)
      toast({
        title: '行程生成成功',
        description: `为您规划了 ${data.days.length} 天的行程`,
      })
    } catch (error) {
      const message = error instanceof Error ? error.message : '生成失败'
      toast({
        title: '生成失败',
        description: message,
        variant: 'destructive',
      })
    } finally {
      setLoading(false)
      setAiThinking(false)
    }
  }

  const handleSaveItinerary = async () => {
    if (!aiResponse || !user) return

    setLoading(true)
    try {
      const response = await fetch('/api/itinerary', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user_id: user.id,
          form_data: formData,
          ai_response: aiResponse,
        }),
      })

      if (!response.ok) {
        throw new Error('保存失败')
      }

      const data = await response.json()
      toast({
        title: '保存成功',
        description: '行程已保存到您的账户',
      })
      router.push(`/itinerary/${data.itinerary.id}`)
    } catch (error) {
      toast({
        title: '保存失败',
        description: '请稍后重试',
        variant: 'destructive',
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="outline" size="icon" onClick={() => router.back()}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div>
          <h1 className="text-3xl font-bold">创建新行程</h1>
          <p className="text-muted-foreground">AI 将根据您的需求生成个性化行程</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Destination */}
        <Card>
          <CardHeader>
            <CardTitle>目的地</CardTitle>
            <CardDescription>您想去哪里旅行？</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex gap-2">
              <Input
                placeholder="例如：北京、东京、巴黎..."
                value={formData.destination}
                onChange={(e) => setFormData((prev) => ({ ...prev, destination: e.target.value }))}
                disabled={loading}
              />
              {isSupported && (
                <Button
                  type="button"
                  variant={activeInput === 'destination' && isListening ? 'default' : 'outline'}
                  size="icon"
                  onClick={() => handleVoiceInput('destination')}
                  disabled={loading}
                >
                  {activeInput === 'destination' && isListening ? (
                    <MicOff className="h-4 w-4" />
                  ) : (
                    <Mic className="h-4 w-4" />
                  )}
                </Button>
              )}
            </div>
            {isListening && activeInput === 'destination' && interimTranscript && (
              <p className="text-sm text-muted-foreground">识别中：{interimTranscript}</p>
            )}
          </CardContent>
        </Card>

        {/* Dates */}
        <Card>
          <CardHeader>
            <CardTitle>日期</CardTitle>
            <CardDescription>选择旅行日期</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="startDate">开始日期</Label>
              <Input
                id="startDate"
                type="date"
                value={formData.start_date}
                onChange={(e) => setFormData((prev) => ({ ...prev, start_date: e.target.value }))}
                min={format(new Date(), 'yyyy-MM-dd')}
                disabled={loading}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="endDate">结束日期</Label>
              <Input
                id="endDate"
                type="date"
                value={formData.end_date}
                onChange={(e) => setFormData((prev) => ({ ...prev, end_date: e.target.value }))}
                min={formData.start_date}
                disabled={loading}
              />
            </div>
          </CardContent>
        </Card>

        {/* Budget */}
        <Card>
          <CardHeader>
            <CardTitle>预算</CardTitle>
            <CardDescription>您的总预算是多少？</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="px-2">
              <Slider
                value={[formData.budget]}
                onValueChange={([value]) => setFormData((prev) => ({ ...prev, budget: value }))}
                min={1000}
                max={50000}
                step={500}
                disabled={loading}
              />
            </div>
            <div className="text-center">
              <span className="text-3xl font-bold">¥{formData.budget.toLocaleString()}</span>
            </div>
          </CardContent>
        </Card>

        {/* Travelers */}
        <Card>
          <CardHeader>
            <CardTitle>人数</CardTitle>
            <CardDescription>有几个人一起旅行？</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-4">
              <Button
                type="button"
                variant="outline"
                size="icon"
                onClick={() =>
                  setFormData((prev) => ({ ...prev, travelers: Math.max(1, prev.travelers - 1) }))
                }
                disabled={loading || formData.travelers <= 1}
              >
                -
              </Button>
              <span className="text-2xl font-bold w-12 text-center">{formData.travelers}</span>
              <Button
                type="button"
                variant="outline"
                size="icon"
                onClick={() =>
                  setFormData((prev) => ({ ...prev, travelers: prev.travelers + 1 }))
                }
                disabled={loading || formData.travelers >= 20}
              >
                +
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Preferences */}
        <Card>
          <CardHeader>
            <CardTitle>旅行偏好</CardTitle>
            <CardDescription>选择您感兴趣的内容</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-2">
              {PREFERENCES.map((pref) => (
                <div
                  key={pref.id}
                  className="flex items-start space-x-3 p-4 border rounded-lg cursor-pointer hover:bg-accent transition-colors"
                  onClick={() => handlePreferenceToggle(pref.id)}
                >
                  <Checkbox
                    id={pref.id}
                    checked={formData.preferences.includes(pref.id)}
                    onCheckedChange={() => handlePreferenceToggle(pref.id)}
                    disabled={loading}
                  />
                  <div className="flex-1">
                    <Label htmlFor={pref.id} className="cursor-pointer font-medium">
                      {pref.label}
                    </Label>
                    <p className="text-sm text-muted-foreground">{pref.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Additional Notes */}
        <Card>
          <CardHeader>
            <CardTitle>其他要求</CardTitle>
            <CardDescription>还有什么特别的想法或要求？</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex gap-2">
              <textarea
                className="flex min-h-[100px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                placeholder="例如：希望安排一些适合拍照的景点，或者想尝试当地特色美食..."
                value={formData.additional_notes}
                onChange={(e) => setFormData((prev) => ({ ...prev, additional_notes: e.target.value }))}
                disabled={loading}
              />
              {isSupported && (
                <Button
                  type="button"
                  variant={activeInput === 'notes' && isListening ? 'default' : 'outline'}
                  size="icon"
                  onClick={() => handleVoiceInput('notes')}
                  disabled={loading}
                >
                  {activeInput === 'notes' && isListening ? (
                    <MicOff className="h-4 w-4" />
                  ) : (
                    <Mic className="h-4 w-4" />
                  )}
                </Button>
              )}
            </div>
            {isListening && activeInput === 'notes' && interimTranscript && (
              <p className="text-sm text-muted-foreground">识别中：{interimTranscript}</p>
            )}
          </CardContent>
        </Card>

        {/* Submit */}
        <Button type="submit" size="lg" className="w-full" disabled={loading || aiThinking}>
          {aiThinking ? (
            <>
              <Loader2 className="mr-2 h-5 w-5 animate-spin" />
              AI 正在为您规划...
            </>
          ) : (
            <>
              <Sparkles className="mr-2 h-5 w-5" />
              生成行程
            </>
          )}
        </Button>
      </form>

      {/* AI Response Preview */}
      {aiResponse && (
        <Card className="border-primary">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-primary" />
              {aiResponse.title}
            </CardTitle>
            <CardDescription>{aiResponse.summary}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between p-4 bg-muted rounded-lg">
              <span className="font-medium">预计总费用</span>
              <span className="text-2xl font-bold">¥{aiResponse.total_estimated_cost.toLocaleString()}</span>
            </div>
            <div className="space-y-2">
              <h4 className="font-semibold">行程概览</h4>
              {aiResponse.days.map((day) => (
                <div key={day.day_number} className="p-3 border rounded-lg">
                  <p className="font-medium">第 {day.day_number} 天</p>
                  <p className="text-sm text-muted-foreground">
                    {day.items.length} 个活动 •{' '}
                    {day.items.reduce((sum, item) => sum + item.estimated_cost, 0).toLocaleString()} 元
                  </p>
                </div>
              ))}
            </div>
            <Button onClick={handleSaveItinerary} className="w-full" disabled={loading}>
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  保存中...
                </>
              ) : (
                '保存此行程'
              )}
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
