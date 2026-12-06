'use client'

import { Button } from '@/components/ui/button'
import { Plus, Search, Filter, LayoutGrid, LayoutList } from 'lucide-react'
import { cn } from '@/lib/utils'

interface DashboardHeaderProps {
  onCreateNew: () => void
  viewMode: 'grid' | 'list'
  onViewModeChange: (mode: 'grid' | 'list') => void
}

export function DashboardHeader({ onCreateNew, viewMode, onViewModeChange }: DashboardHeaderProps) {
  return (
    <header className="sticky top-0 z-10 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto px-4 py-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Task Dashboard</h1>
            <p className="text-sm text-muted-foreground">Your personal task history and results library</p>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="icon" onClick={onCreateNew}>
              <Plus className="h-4 w-4" />
              <span className="hidden sm:inline">New Task</span>
            </Button>
          </div>
        </div>
      </div>
    </header>
  )
}