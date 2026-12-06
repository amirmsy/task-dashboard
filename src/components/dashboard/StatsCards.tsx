'use client'

import { Card, CardContent } from '@/components/ui/card'
import { TrendingUp, CheckCircle, Clock, FolderOpen } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { Task } from '@/lib/types'

interface StatsCardsProps {
  tasks: Task[]
}

export function StatsCards({ tasks }: StatsCardsProps) {
  const completed = tasks.filter(t => t.status === 'COMPLETED').length
  const inProgress = tasks.filter(t => t.status === 'IN_PROGRESS').length
  const pending = tasks.filter(t => t.status === 'PENDING').length
  const categories = new Set(tasks.map(t => t.category)).size

  const stats = [
    { label: 'Total Tasks', value: tasks.length, icon: FolderOpen, color: 'text-primary' },
    { label: 'Completed', value: completed, icon: CheckCircle, color: 'text-green-500' },
    { label: 'In Progress', value: inProgress, icon: Clock, color: 'text-yellow-500' },
    { label: 'Categories', value: categories, icon: TrendingUp, color: 'text-purple-500' },
  ]

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 mb-6">
      {stats.map((stat) => (
        <Card key={stat.label}>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">{stat.label}</p>
                <p className="text-2xl font-bold">{stat.value}</p>
              </div>
              <div className={cn('p-3 rounded-full bg-muted/50', stat.color)}>
                <stat.icon className="h-5 w-5" />
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}