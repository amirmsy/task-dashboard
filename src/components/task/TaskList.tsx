'use client'

import { useState, useEffect, useCallback } from 'react'
import { TaskCard } from './TaskCard'
import { SearchBar } from './SearchBar'
import { CategoryFilter } from './CategoryFilter'
import { Skeleton } from '@/components/ui/skeleton'
import { Plus, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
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
    if (!confirm('Are you sure you want to delete this task?')) return
    try {
      await fetch(`/api/tasks/${id}`, { method: 'DELETE' })
      fetchTasks()
    } catch (error) {
      console.error('Failed to delete task:', error)
    }
  }

  if (loading) {
    return (
      <div className="space-y-4">
        {[...Array(5)].map((_, i) => (
          <Skeleton key={i} className="h-24" />
        ))}
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
          <SearchBar value={search} onChange={handleSearch} placeholder="Search tasks..." />
          <CategoryFilter 
            value={category} 
            onChange={handleCategoryChange} 
            categories={categories}
            placeholder="All categories"
          />
          <CategoryFilter
            value={status}
            onChange={handleStatusChange}
            categories={['PENDING', 'IN_PROGRESS', 'COMPLETED', 'FAILED']}
            placeholder="All statuses"
          />
        </div>
        <Button onClick={onCreateNew}>
          <Plus className="mr-2 h-4 w-4" /> New Task
        </Button>
      </div>

      {tasks.length === 0 ? (
        <div className="text-center py-12 text-muted-foreground">
          <p className="text-lg">No tasks found</p>
          <p className="text-sm">Create your first task to get started</p>
        </div>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {tasks.map((task) => (
              <TaskCard
                key={task.id}
                task={task}
                onView={onViewTask}
                onEdit={onEditTask}
                onDelete={handleDelete}
                onCopyLink={onCopyLink}
              />
            ))}
          </div>

          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 mt-6">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPage(p => Math.max(1, p - 1))}
                disabled={page === 1}
              >
                Previous
              </Button>
              <span className="text-sm text-muted-foreground">
                Page {page} of {totalPages} ({total} total)
              </span>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
              >
                Next
              </Button>
            </div>
          )}
        </>
      )}
    </div>
  )
}