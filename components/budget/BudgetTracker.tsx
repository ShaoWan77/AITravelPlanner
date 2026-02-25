'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { DollarSign, TrendingUp, AlertTriangle } from 'lucide-react'
import { PieChart as RechartsPieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts'
import type { ExpenseCategory } from '@/lib/types'

interface BudgetTrackerProps {
  totalBudget: number | null
  totalSpent: number
  categoryTotals: Record<string, number>
}

const CATEGORY_COLORS: Record<ExpenseCategory, string> = {
  transport: '#3b82f6',
  accommodation: '#8b5cf6',
  food: '#f59e0b',
  attraction: '#10b981',
  shopping: '#ef4444',
  other: '#6b7280',
}

const CATEGORY_LABELS: Record<ExpenseCategory, string> = {
  transport: '交通',
  accommodation: '住宿',
  food: '餐饮',
  attraction: '景点',
  shopping: '购物',
  other: '其他',
}

export function BudgetTracker({ totalBudget, totalSpent, categoryTotals }: BudgetTrackerProps) {
  const budgetUsed = totalBudget ? (totalSpent / totalBudget) * 100 : 0
  const isOverBudget = totalBudget && totalSpent > totalBudget

  const chartData = Object.entries(categoryTotals)
    .filter(([_, amount]) => amount > 0)
    .map(([category, amount]) => ({
      name: CATEGORY_LABELS[category as ExpenseCategory],
      value: amount,
      color: CATEGORY_COLORS[category as ExpenseCategory],
    }))

  return (
    <div className="space-y-6">
      {/* Budget Progress */}
      {totalBudget && (
        <Card>
          <CardHeader>
            <CardTitle>预算进度</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">已用预算</span>
              <span className={`text-lg font-bold ${isOverBudget ? 'text-destructive' : ''}`}>
                ¥{totalSpent.toLocaleString()} / ¥{totalBudget.toLocaleString()}
              </span>
            </div>
            <Progress value={Math.min(budgetUsed, 100)} className="h-3" />
            <div className="flex justify-between text-sm text-muted-foreground">
              <span>{budgetUsed.toFixed(1)}%</span>
              <span>100%</span>
            </div>
            {isOverBudget && (
              <div className="flex items-center gap-2 p-3 bg-destructive/10 text-destructive rounded-lg">
                <AlertTriangle className="h-4 w-4" />
                <span className="text-sm font-medium">
                  已超出预算 ¥{(totalSpent - totalBudget).toLocaleString()}
                </span>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Summary Cards */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">已用预算</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <TrendingUp className={`h-4 w-4 ${isOverBudget ? 'text-destructive' : 'text-primary'}`} />
              <span className={`text-2xl font-bold ${isOverBudget ? 'text-destructive' : ''}`}>
                ¥{totalSpent.toLocaleString()}
              </span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">总预算</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <DollarSign className="h-4 w-4 text-primary" />
              <span className="text-2xl font-bold">
                {totalBudget ? `¥${totalBudget.toLocaleString()}` : '未设置'}
              </span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">预算使用</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <DollarSign className={`h-4 w-4 ${isOverBudget ? 'text-destructive' : 'text-primary'}`} />
              <span className={`text-2xl font-bold ${isOverBudget ? 'text-destructive' : ''}`}>
                {totalBudget ? `${budgetUsed.toFixed(0)}%` : '-'}
              </span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Category Breakdown */}
      <Card>
        <CardHeader>
          <CardTitle>分类统计</CardTitle>
        </CardHeader>
        <CardContent>
          {chartData.length > 0 ? (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <RechartsPieChart>
                  <Pie
                    data={chartData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {chartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value: number) => `¥${value.toLocaleString()}`} />
                  <Legend />
                </RechartsPieChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="text-center py-8 text-muted-foreground">暂无费用记录</div>
          )}
        </CardContent>
      </Card>

      {/* Category List */}
      <Card>
        <CardHeader>
          <CardTitle>分类明细</CardTitle>
        </CardHeader>
        <CardContent>
          {chartData.length > 0 ? (
            <div className="space-y-3">
              {chartData.map((item) => (
                <div key={item.name} className="flex items-center justify-between p-3 rounded-lg hover:bg-accent transition-colors">
                  <div className="flex items-center gap-3">
                    <div
                      className="h-4 w-4 rounded"
                      style={{ backgroundColor: item.color }}
                    />
                    <span className="font-medium">{item.name}</span>
                  </div>
                  <span className="font-bold">¥{item.value.toLocaleString()}</span>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-muted-foreground">暂无费用记录</div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
