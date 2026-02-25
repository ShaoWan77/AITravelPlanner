import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { MapPin, Mic, Brain, Wallet, Plane, Calendar, Users } from 'lucide-react'

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800">
      {/* Hero Section */}
      <section className="container mx-auto px-4 py-16 text-center">
        <div className="mb-8 flex justify-center">
          <div className="flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 text-white shadow-lg">
            <Plane className="h-10 w-10" />
          </div>
        </div>
        <h1 className="mb-4 text-5xl font-bold text-gray-900 dark:text-white sm:text-6xl">
          AI 旅行规划师
        </h1>
        <p className="mb-8 text-xl text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
          使用 AI 智能生成您的完美旅行计划。语音输入、地图导航、费用管理，一站式旅行助手。
        </p>
        <div className="flex flex-col gap-4 sm:flex-row sm:justify-center">
          <Button asChild size="lg" className="text-lg">
            <Link href="/planner">开始规划旅行</Link>
          </Button>
          <Button asChild size="lg" variant="outline" className="text-lg">
            <Link href="/login">登录账户</Link>
          </Button>
        </div>
      </section>

      {/* Features Section */}
      <section className="container mx-auto px-4 py-16">
        <h2 className="mb-12 text-center text-3xl font-bold text-gray-900 dark:text-white">
          核心功能
        </h2>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-blue-100 dark:bg-blue-900/30">
                <Mic className="h-6 w-6 text-blue-600 dark:text-blue-400" />
              </div>
              <CardTitle>语音输入</CardTitle>
              <CardDescription>
                说出您的旅行需求，AI 自动识别并生成详细行程
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-green-100 dark:bg-green-900/30">
                <Brain className="h-6 w-6 text-green-600 dark:text-green-400" />
              </div>
              <CardTitle>AI 智能规划</CardTitle>
              <CardDescription>
                DeepSeek AI 根据您的偏好生成个性化行程，包含景点、餐厅、住宿
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-purple-100 dark:bg-purple-900/30">
                <MapPin className="h-6 w-6 text-purple-600 dark:text-purple-400" />
              </div>
              <CardTitle>地图导航</CardTitle>
              <CardDescription>
                高德地图集成，可视化展示行程地点和最优路线
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-orange-100 dark:bg-orange-900/30">
                <Wallet className="h-6 w-6 text-orange-600 dark:text-orange-400" />
              </div>
              <CardTitle>费用管理</CardTitle>
              <CardDescription>
                实时追踪旅行预算，分类记录支出，让旅行花费一目了然
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-pink-100 dark:bg-pink-900/30">
                <Calendar className="h-6 w-6 text-pink-600 dark:text-pink-400" />
              </div>
              <CardTitle>日程管理</CardTitle>
              <CardDescription>
                按天查看行程，时间轴展示，轻松调整每日活动安排
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-teal-100 dark:bg-teal-900/30">
                <Users className="h-6 w-6 text-teal-600 dark:text-teal-400" />
              </div>
              <CardTitle>云端同步</CardTitle>
              <CardDescription>
                数据保存在云端，多设备实时同步，随时随地访问您的行程
              </CardDescription>
            </CardHeader>
          </Card>
        </div>
      </section>

      {/* CTA Section */}
      <section className="container mx-auto px-4 py-16">
        <Card className="bg-gradient-to-r from-blue-500 to-indigo-600 text-white border-0">
          <CardHeader className="text-center">
            <CardTitle className="text-3xl">准备好开始您的旅行了吗？</CardTitle>
            <CardDescription className="text-blue-100 text-lg mt-2">
              立即注册，开启智能旅行规划体验
            </CardDescription>
          </CardHeader>
          <CardContent className="flex justify-center">
            <Button asChild size="lg" variant="secondary" className="text-lg">
              <Link href="/register">免费注册</Link>
            </Button>
          </CardContent>
        </Card>
      </section>

      {/* Footer */}
      <footer className="border-t py-8 text-center text-sm text-gray-600 dark:text-gray-400">
        <p>&copy; 2024 AI 旅行规划师. All rights reserved.</p>
      </footer>
    </div>
  )
}
