'use client'

import { useEffect, useState } from 'react'
import { useRouter, useParams } from 'next/navigation'
import { useAuth } from '@/hooks/use-auth'
import { useItinerary } from '@/hooks/use-itinerary'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { ArrowLeft, Plus, Trash2, DollarSign, TrendingUp, PieChart } from 'lucide-react'
import { format } from 'date-fns'
import { zhCN } from 'date-fns/locale'
import { PieChart as RechartsPieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts'
import type { Itinerary, Expense, ExpenseCategory } from '@/lib/types'
import { toast } from '@/hooks/use-toast'

const EXPENSE_CATEGORIES: { value: ExpenseCategory; label: string; color: string }[] = [
  { value: 'transport', label: '交通', color: '#3b82f6' },
  { value: 'accommodation', label: '住宿', color: '#8b5cf6' },
  { value: 'food', label: '餐饮', color: '#f59e0b' },
  { value: 'attraction', label: '景点', color: '#10b981' },
  { value: 'shopping', label: '购物', color: '#ef4444' },
  { value: 'other', label: '其他', color: '#6b7280' },
]

const CATEGORY_LABELS: Record<ExpenseCategory, string> = {
  transport: '交通',
  accommodation: '住宿',
  food: '餐饮',
  attraction: '景点',
  shopping: '购物',
  other: '其他',
}

export default function BudgetPage() {
  const router = useRouter()
  const params = useParams()
  const { user } = useAuth()
  const { getItinerary, getExpenses, getExpensesByCategory, createExpense, deleteExpense, loading } = useItinerary()

  const [itinerary, setItinerary] = useState<Itinerary | null>(null)
  const [expenses, setExpenses] = useState<Expense[]>([])
  const [categoryTotals, setCategoryTotals] = useState<Record<string, number>>({})

  const [showAddForm, setShowAddForm] = useState(false)
  const [formData, setFormData] = useState({
    category: 'other' as ExpenseCategory,
    amount: '',
    description: '',
    date: format(new Date(), 'yyyy-MM-dd'),
  })

  useEffect(() => {
    if (user && params.id) {
      loadData()
    }
  }, [user, params.id])

  const loadData = async () => {
    try {
      const itineraryData = await getItinerary(params.id as string)
      setItinerary(itineraryData)

      const [expensesData, totals] = await Promise.all([
        getExpenses(itineraryData.id),
        getExpensesByCategory(itineraryData.id),
      ])
      setExpenses(expensesData)
      setCategoryTotals(totals)
    } catch (error) {
      toast({
        title: '加载失败',
        description: '无法加载费用信息',
        variant: 'destructive',
      })
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!itinerary) return

    const amount = parseFloat(formData.amount)
    if (!amount || amount <= 0) {
      toast({
        title: '金额无效',
        description: '请输入有效的金额',
        variant: 'destructive',
      })
      return
    }

    try {
      await createExpense({
        itinerary_id: itinerary.id,
        category: formData.category,
        amount,
        description: formData.description || null,
        date: formData.date,
      })
      toast({ title: '添加成功', description: '费用已记录' })
      setFormData({
        category: 'other',
        amount: '',
        description: '',
        date: format(new Date(), 'yyyy-MM-dd'),
      })
      setShowAddForm(false)
      loadData()
    } catch (error) {
      toast({
        title: '添加失败',
        description: '请稍后重试',
        variant: 'destructive',
      })
    }
  }

  const handleDelete = async (id: string) => {
    try {
      await deleteExpense(id)
      toast({ title: '删除成功', description: '费用已删除' })
      loadData()
    } catch (error) {
      toast({
        title: '删除失败',
        description: '请稍后重试',
        variant: 'destructive',
      })
    }
  }

  const totalSpent = expenses.reduce((sum, exp) => sum + Number(exp.amount), 0)
  const budget = itinerary?.budget ? Number(itinerary.budget) : null
  const budgetUsed = budget ? (totalSpent / budget) * 100 : 0
  const isOverBudget = budget && totalSpent > budget

  const chartData = Object.entries(categoryTotals)
    .filter(([_, amount]) => amount > 0)
    .map(([category, amount]) => ({
      name: CATEGORY_LABELS[category as ExpenseCategory],
      value: amount,
    }))

  if (!user) {
    return null
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="outline" size="icon" onClick={() => router.back()}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div>
          <h1 className="text-3xl font-bold">费用管理</h1>
          <p className="text-muted-foreground">
            {itinerary?.title || '加载中...'}
          </p>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">已用预算</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-primary" />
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
                {budget ? `¥${budget.toLocaleString()}` : '未设置'}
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
              <PieChart className="h-4 w-4 text-primary" />
              <span className={`text-2xl font-bold ${isOverBudget ? 'text-destructive' : ''}`}>
                {budget ? `${budgetUsed.toFixed(0)}%` : '-'}
              </span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Budget Progress */}
      {budget && (
        <Card>
          <CardHeader>
            <CardTitle>预算进度</CardTitle>
          </CardHeader>
          <CardContent>
            <Progress value={Math.min(budgetUsed, 100)} className="h-3" />
            <div className="mt-2 flex justify-between text-sm text-muted-foreground">
              <span>¥{totalSpent.toLocaleString()}</span>
              <span>¥{budget.toLocaleString()}</span>
            </div>
            {isOverBudget && (
              <p className="mt-2 text-sm text-destructive font-medium">
                已超出预算 ¥{(totalSpent - budget).toLocaleString()}
              </p>
            )}
          </CardContent>
        </Card>
      )}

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
                      <Cell
                        key={`cell-${index}`}
                        fill={EXPENSE_CATEGORIES.find((c) => c.label === entry.name)?.color || '#6b7280'}
                      />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value: number) => `¥${value.toLocaleString()}`} />
                  <Legend />
                </RechartsPieChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <p className="text-center text-muted-foreground py-8">暂无费用记录</p>
          )}
        </CardContent>
      </Card>

      {/* Add Expense Form */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>添加费用</CardTitle>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowAddForm(!showAddForm)}
            >
              {showAddForm ? '收起' : '展开'}
            </Button>
          </div>
        </CardHeader>
        {showAddForm && (
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="category">类别</Label>
                  <Select
                    value={formData.category}
                    onValueChange={(value) =>
                      setFormData({ ...formData, category: value as ExpenseCategory })
                    }
                  >
                    <SelectTrigger id="category">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {EXPENSE_CATEGORIES.map((cat) => (
                        <SelectItem key={cat.value} value={cat.value}>
                          {cat.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="amount">金额 (元)</Label>
                  <Input
                    id="amount"
                    type="number"
                    step="0.01"
                    placeholder="0.00"
                    value={formData.amount}
                    onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="description">描述</Label>
                  <Input
                    id="description"
                    placeholder="例如：午餐门票..."
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="date">日期</Label>
                  <Input
                    id="date"
                    type="date"
                    value={formData.date}
                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                    required
                  />
                </div>
              </div>

              <Button type="submit" className="w-full">
                <Plus className="mr-2 h-4 w-4" />
                添加费用
              </Button>
            </form>
          </CardContent>
        )}
      </Card>

      {/* Expense List */}
      <Card>
        <CardHeader>
          <CardTitle>费用明细</CardTitle>
        </CardHeader>
        <CardContent>
          {expenses.length === 0 ? (
            <p className="text-center text-muted-foreground py-8">暂无费用记录</p>
          ) : (
            <div className="space-y-3">
              {expenses.map((expense) => (
                <div
                  key={expense.id}
                  className="flex items-center justify-between p-4 border rounded-lg hover:bg-accent transition-colors"
                >
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <span
                        className="px-2 py-0.5 rounded text-xs font-medium"
                        style={{
                          backgroundColor:
                            EXPENSE_CATEGORIES.find((c) => c.value === expense.category)?.color + '20',
                          color: EXPENSE_CATEGORIES.find((c) => c.value === expense.category)?.color,
                        }}
                      >
                        {CATEGORY_LABELS[expense.category]}
                      </span>
                      {expense.description && (
                        <span className="font-medium">{expense.description}</span>
                      )}
                    </div>
                    <p className="text-sm text-muted-foreground mt-1">
                      {format(new Date(expense.date), 'yyyy年MM月dd日', { locale: zhCN })}
                    </p>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="text-lg font-bold">¥{Number(expense.amount).toLocaleString()}</span>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleDelete(expense.id)}
                    >
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
