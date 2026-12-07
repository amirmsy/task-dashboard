'use client'

import { useState, useEffect, useCallback } from 'react'
import { TaskCard } from './TaskCard'
import { SearchBar } from './SearchBar'
import { CategoryFilter } from './CategoryFilter'
import { Skeleton } from '@/components/ui/skeleton'
import { Plus, Loader2, Filter, X, Grid } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import type { Task, TasksResponse } from '@/lib/types'

interface TaskListProps {
  onViewTask: (task: Task) => void
  onEditTask: (task: Task) => void
  onDeleteTask: (id: string) => void
  onCopyLink: (task: Task) => void
  onCreateNew: () => void
}

export function TaskList({ onViewTask, onEditTask, onDeleteTask, onCopyLink, onCreateNew }: TaskListProps) {
  const [tasks, setTasks] = useState<Task[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('')
  const [status, setStatus] = useState('')
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [total, setTotal] = useState(0)
  const [categories, setCategories] = useState<string[]>([])

  const fetchTasks = useCallback(async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams()
      if (search) params.set('search', search)
      if (category) params.set('category', category)
      if (status) params.set('status', status)
      params.set('page', page.toString())
      params.set('limit', '20')

      const response = await fetch(`/api/tasks?${params}`)
      const data: TasksResponse = await response.json()
      setTasks(data.tasks)
      setTotalPages(data.pagination.totalPages)
      setTotal(data.pagination.total)
    } catch (error) {
      console.error('Failed to fetch tasks:', error)
    } finally {
      setLoading(false)
    }
  }, [search, category, status, page])

  useEffect(() => {
    fetchTasks()
  }, [fetchTasks])

  // Fetch categories for filter
  useEffect(() => {
    fetch('/api/tasks?limit=100')
      .then(res => res.json())
      .then(data => {
        const cats = Array.from(new Set(data.tasks.map((t: Task) => t.category))) as string[]
        setCategories(cats)
      })
  }, [])

  const handleSearch = (value: string) => {
    setSearch(value)
    setPage(1)
  }

  const handleCategoryChange = (value: string) => {
    setCategory(value)
    setPage(1)
  }

  const handleStatusChange = (value: string) => {
    setStatus(value)
    setPage(1)
  }

  const handleDelete = async (id: string) => {
    if (!confirm('آیا از حذف این تسک مطمئن هستید؟')) return
    try {
      await fetch(`/api/tasks/${id}`, { method: 'DELETE' })
      fetchTasks()
    } catch (error) {
      console.error('Failed to delete task:', error)
    }
  }

  const hasActiveFilters = search || category || status

  // Skeleton cards for loading
  const SkeletonCard = () => (
    <Card className="animate-pulse">
      <CardContent className="p-5">
        <div className="flex items-start gap-4">
          <div className="w-20 h-20 rounded-xl bg-muted" />
          <div className="flex-1 space-y-3">
            <div className="h-5 w-3/4 bg-muted rounded" />
            <div className="h-4 w-full bg-muted rounded" />
            <div className="h-4 w-1/2 bg-muted rounded" />
            <div className="flex gap-2">
              <div className="h-6 w-20 bg-muted rounded-full" />
              <div className="h-6 w-24 bg-muted rounded-full" />
            </div>
          </div>
        </div>
        <div className="mt-4 space-y-2">
          <div className="h-4 w-1/3 bg-muted rounded" />
          <div className="h-8 bg-muted rounded" />
          <div className="h-8 bg-muted rounded" />
          <div className="h-8 bg-muted rounded" />
        </div>
      </CardContent>
    </Card>
  )

  if (loading) {
    return (
      <div className="space-y-4 animate-fade-in-up">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
          <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
            <Skeleton className="h-10 w-64" />
            <Skeleton className="h-10 w-32" />
            <Skeleton className="h-10 w-32" />
          </div>
          <Skeleton className="h-10 w-24" />
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {[...Array(4)].map((_, i) => (
            <SkeletonCard key={i} />
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-4 animate-fade-in-up">
      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
          <div className="relative flex-1 min-w-0">
            <Filter className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <SearchBar 
              value={search} 
              onChange={handleSearch} 
              placeholder="جستجو در تسک‌ها..."
              className="pl-10"
            />
          </div>
          <CategoryFilter 
            value={category} 
            onChange={handleCategoryChange} 
            categories={categories}
            placeholder="همه دسته‌ها"
            className="w-full sm:w-40"
          />
          <CategoryFilter
            value={status}
            onChange={handleStatusChange}
            categories={['PENDING', 'IN_PROGRESS', 'COMPLETED', 'FAILED']}
            placeholder="همه وضعیت‌ها"
            className="w-full sm:w-36"
          />
        </div>
        
        <div className="flex items-center gap-2">
          {hasActiveFilters && (
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={() => { setSearch(''); setCategory(''); setStatus(''); setPage(1); }}
              className="gap-1 text-muted-foreground hover:text-foreground"
            >
              <X className="h-3.5 w-3.5" />
              پاک کردن فیلترها
            </Button>
          )}
          <Button onClick={onCreateNew} className="group">
            <Plus className="h-4 w-4 transition-transform group-hover:rotate-90" />
            <span className="hidden sm:inline font-medium">تسک جدید</span>
          </Button>
        </div>
      </div>

      {/* Results count */}
      <div className="flex items-center justify-between text-sm text-muted-foreground mb-4">
        <span>
          {total} تسک
          {hasActiveFilters && (
            <span className="ml-2 px-2 py-0.5 rounded-full bg-primary/10 text-primary text-xs">
              فیلتر شده
            </span>
          )}
        </span>
      </div>

      {/* Empty State */}
      {tasks.length === 0 ? (
        <div className="empty-state animate-fade-in-up">
          <div className="empty-state-icon">
            <Grid className="h-16 w-16" />
          </div>
          <h3 className="empty-state-title">
            {hasActiveFilters ? 'تسکی یافت نشد' : 'هنوز تسکی وجود ندارد'}
          </h3>
          <p className="empty-state-description">
            {hasActiveFilters 
              ? 'تلاش کنید فیلترها را تغییر دهید یا جستجو را باز کنید'
              : 'اولین تسک خود را ایجاد کنید تا اینجا نمایش داده شود'
            }
          </p>
          {!hasActiveFilters && (
            <Button onClick={onCreateNew} className="mt-4" size="lg">
              <Plus className="mr-2 h-4 w-4" />
              ایجاد اولین تسک
            </Button>
          )}
        </div>
      ) : (
        <>
          {/* Tasks Grid */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {tasks.map((task, index) => (
              <div key={task.id} style={{ animationDelay: `${Math.min(index * 50, 300)}ms` }} className="animate-fade-in-up">
                <TaskCard
                  task={task}
                  onView={onViewTask}
                  onEdit={onEditTask}
                  onDelete={handleDelete}
                  onCopyLink={onCopyLink}
                />
              </div>
            ))}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 mt-8 pt-6 border-t border-border/50">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPage(p => Math.max(1, p - 1))}
                disabled={page === 1}
                className="gap-1"
              >
                <span className="hidden sm:inline">قبلی</span>
                <span className="sm:hidden">‹</span>
              </Button>
              <div className="flex items-center gap-1">
                {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
                  let pageNum = i + 1
                  if (totalPages > 5) {
                    if (page <= 3) pageNum = i + 1
                    else if (page >= totalPages - 2) pageNum = totalPages - 4 + i
                    else pageNum = page - 2 + i
                  }
                  return (
                    <button
                      key={pageNum}
                      onClick={() => setPage(pageNum)}
                      className={`w-8 h-8 rounded-lg text-sm font-medium transition-all ${
                        page === pageNum
                          ? 'bg-primary text-primary-foreground shadow-md'
                          : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                      }`}
                    >
                      {pageNum}
                    </button>
                  )
                )}
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
                className="gap-1"
              >
                <span className="hidden sm:inline">بعدی</span>
                <span className="sm:hidden">›</span>
              </Button>
            </div>
          )}
        </>
      )}
    </div>
  )
}