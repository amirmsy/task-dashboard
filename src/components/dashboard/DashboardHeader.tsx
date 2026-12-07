'use client'

import { Button } from '@/components/ui/button'
import { Plus, Sparkles, Target } from 'lucide-react'
import { cn } from '@/lib/utils'

interface DashboardHeaderProps {
  onCreateNew: () => void
  viewMode: 'grid' | 'list'
  onViewModeChange: (mode: 'grid' | 'list') => void
}

export function DashboardHeader({ onCreateNew, viewMode, onViewModeChange }: DashboardHeaderProps) {
  return (
    <header className="sticky top-0 z-20 w-full border-b bg-background/80 backdrop-blur-xl supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto px-4 py-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="relative">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-gradient-to-br from-primary/20 to-primary/10">
                <Sparkles className="h-6 w-6 text-primary" />
              </div>
              <div>
                <h1 className="text-2xl font-bold tracking-tight bg-gradient-to-r from-foreground to-muted-foreground bg-clip-text text-transparent">
                  داشبورد تسک‌ها
                </h1>
                <p className="text-sm text-muted-foreground mt-0.5">
                  تاریخچه و کتابخانه نتایج تسک‌های شخصی
                </p>
              </div>
            </div>
            
            {/* Decorative line */}
            <div className="absolute bottom-0 left-0 w-1/3 h-0.5 bg-gradient-to-r from-primary to-transparent rounded-full -mt-1" />
          </div>
          
          <div className="flex items-center gap-2">
            <Button 
              onClick={onCreateNew}
              className="group relative overflow-hidden bg-gradient-to-r from-primary to-primary/80 hover:from-primary/90 hover:to-primary text-primary-foreground shadow-lg hover:shadow-xl transition-all duration-300"
            >
              <span className="relative flex items-center gap-2 px-4 py-2">
                <Plus className="h-4 w-4 transition-transform group-hover:rotate-90" />
                <span className="font-medium text-sm">تسک جدید</span>
                <span className="absolute inset-0 bg-white/20 opacity-0 group-hover:opacity-100 transition-opacity" />
              </span>
              <Target className="absolute -right-2 -bottom-2 h-5 w-5 opacity-0 group-hover:opacity-20 transition-opacity" />
            </Button>
          </div>
        </div>
      </div>
    </header>
  )
}