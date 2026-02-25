'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Slider } from '@/components/ui/slider'
import { Checkbox } from '@/components/ui/checkbox'
import { Sparkles, Loader2, ArrowLeft } from 'lucide-react'
import { format, addDays } from 'date-fns'
import { zhCN } from 'date-fns/locale'
import type { ItineraryFormData } from '@/lib/types'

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

interface ItineraryFormProps {
  formData: ItineraryFormData
  onChange: (data: ItineraryFormData) => void
  onSubmit: (e: React.FormEvent) => void
  loading?: boolean
  onBack?: () => void
}

export function ItineraryForm({ formData, onChange, onSubmit, loading = false, onBack }: ItineraryFormProps) {
  const handlePreferenceToggle = (pref: string) => {
    onChange({
      ...formData,
      preferences: formData.preferences.includes(pref)
        ? formData.preferences.filter((p) => p !== pref)
        : [...formData.preferences, pref],
    })
  }

  return (
    <form onSubmit={onSubmit} className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        {onBack && (
          <Button type="button" variant="outline" size="icon" onClick={onBack}>
            <ArrowLeft className="h-4 w-4" />
          </Button>
        )}
        <div>
          <h1 className="text-3xl font-bold">创建新行程</h1>
          <p className="text-muted-foreground">填写您的旅行需求，AI 将为您生成个性化行程</p>
        </div>
      </div>

      {/* Destination */}
      <div className="space-y-2">
        <Label htmlFor="destination">目的地 *</Label>
        <Input
          id="destination"
          placeholder="例如：北京、东京、巴黎..."
          value={formData.destination}
          onChange={(e) => onChange({ ...formData, destination: e.target.value })}
          disabled={loading}
          required
        />
      </div>

      {/* Dates */}
      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="startDate">开始日期 *</Label>
          <Input
            id="startDate"
            type="date"
            value={formData.start_date}
            onChange={(e) => onChange({ ...formData, start_date: e.target.value })}
            min={format(new Date(), 'yyyy-MM-dd')}
            disabled={loading}
            required
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="endDate">结束日期 *</Label>
          <Input
            id="endDate"
            type="date"
            value={formData.end_date}
            onChange={(e) => onChange({ ...formData, end_date: e.target.value })}
            min={formData.start_date}
            disabled={loading}
            required
          />
        </div>
      </div>

      {/* Budget */}
      <div className="space-y-4">
        <Label>预算</Label>
        <div className="px-2">
          <Slider
            value={[formData.budget]}
            onValueChange={([value]) => onChange({ ...formData, budget: value })}
            min={1000}
            max={50000}
            step={500}
            disabled={loading}
          />
        </div>
        <div className="text-center">
          <span className="text-3xl font-bold">¥{formData.budget.toLocaleString()}</span>
        </div>
      </div>

      {/* Travelers */}
      <div className="space-y-4">
        <Label>人数</Label>
        <div className="flex items-center gap-4">
          <Button
            type="button"
            variant="outline"
            size="icon"
            onClick={() => onChange({ ...formData, travelers: Math.max(1, formData.travelers - 1) })}
            disabled={loading || formData.travelers <= 1}
          >
            -
          </Button>
          <span className="text-2xl font-bold w-12 text-center">{formData.travelers}</span>
          <Button
            type="button"
            variant="outline"
            size="icon"
            onClick={() => onChange({ ...formData, travelers: formData.travelers + 1 })}
            disabled={loading || formData.travelers >= 20}
          >
            +
          </Button>
        </div>
      </div>

      {/* Preferences */}
      <div className="space-y-4">
        <Label>旅行偏好 *</Label>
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
      </div>

      {/* Additional Notes */}
      <div className="space-y-2">
        <Label htmlFor="notes">其他要求</Label>
        <textarea
          id="notes"
          className="flex min-h-[100px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
          placeholder="例如：希望安排一些适合拍照的景点，或者想尝试当地特色美食..."
          value={formData.additional_notes || ''}
          onChange={(e) => onChange({ ...formData, additional_notes: e.target.value })}
          disabled={loading}
        />
      </div>

      {/* Submit */}
      <Button type="submit" size="lg" className="w-full" disabled={loading}>
        {loading ? (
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
  )
}
