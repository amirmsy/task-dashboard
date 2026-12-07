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
    { 
      label: 'کل تسک‌ها', 
      value: tasks.length, 
      icon: FolderOpen, 
      color: 'text-primary',
      bgColor: 'bg-primary/10 dark:bg-primary/20',
      borderColor: 'border-l-4 border-primary'
    },
    { 
      label: 'تکمیل شده', 
      value: completed, 
      icon: CheckCircle, 
      color: 'text-green-600 dark:text-green-400',
      bgColor: 'bg-green-100 dark:bg-green-900/30',
      borderColor: 'border-l-4 border-green-500'
    },
    { 
      label: 'در حال انجام', 
      value: inProgress, 
      icon: Clock, 
      color: 'text-yellow-600 dark:text-yellow-400',
      bgColor: 'bg-yellow-100 dark:bg-yellow-900/30',
      borderColor: 'border-l-4 border-yellow-500'
    },
    { 
      label: 'دسته‌بندی‌ها', 
      value: categories, 
      icon: TrendingUp, 
      color: 'text-purple-600 dark:text-purple-400',
      bgColor: 'bg-purple-100 dark:bg-purple-900/30',
      borderColor: 'border-l-4 border-purple-500'
    },
  ]

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 mb-6">
      {stats.map((stat, index) => (
        <Card 
          key={stat.label} 
          className={`glass relative overflow-hidden transition-all duration-300 hover:shadow-xl hover:-translate-y-1 ${stat.borderColor} animate-fade-in-up`}
          style={{ animationDelay: `${index * 50}ms` }}
        >
          <CardContent className="p-5">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-1">
                  {stat.label}
                </p>
                <p className="text-3xl font-bold text-foreground leading-none">
                  {stat.value}
                </p>
              </div>
              <div className={`p-3 rounded-xl ${stat.bgColor} flex-shrink-0`}>
                <stat.icon className={`h-6 w-6 ${stat.color}`} />
              </div>
            </div>
            
            {/* Decorative accent */}
            <div className="absolute bottom-0 right-0 w-20 h-20 opacity-5">
              <stat.icon className={`h-full w-full ${stat.color}`} />
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}