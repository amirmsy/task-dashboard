'use client'

import { useState, useEffect } from 'react'
import { TaskList } from '@/components/task/TaskList'
import { TaskDetailModal } from '@/components/task/TaskDetailModal'
import { TaskForm } from '@/components/task/TaskForm'
import { DashboardHeader } from '@/components/dashboard/DashboardHeader'
import { StatsCards } from '@/components/dashboard/StatsCards'
import { Loader2, Sparkles } from 'lucide-react'
import type { Task, CreateTaskInput } from '@/lib/types'

export default function Home() {
  const [tasks, setTasks] = useState<Task[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedTask, setSelectedTask] = useState<Task | null>(null)
  const [isDetailOpen, setIsDetailOpen] = useState(false)
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [editingTask, setEditingTask] = useState<Task | null>(null)
  const [submitting, setSubmitting] = useState(false)

  const fetchTasks = async () => {
    setLoading(true)
    try {
      const response = await fetch('/api/tasks?limit=100')
      const data = await response.json()
      setTasks(data.tasks || [])
    } catch (error) {
      console.error('Failed to fetch tasks:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchTasks()
  }, [])

  // Check for AI-generated task draft on mount
  useEffect(() => {
    const draft = localStorage.getItem('aiTaskDraft')
    if (draft) {
      try {
        const taskData = JSON.parse(draft)
        localStorage.removeItem('aiTaskDraft')
        setEditingTask(null)
        setIsFormOpen(true)
        // The TaskForm will read from localStorage or we can pass it directly
        // For now, we'll let the form handle it
      } catch (e) {
        console.error('Failed to parse AI task draft:', e)
      }
    }
  }, [])

  const handleCreateTask = async (data: CreateTaskInput) => {
    setSubmitting(true)
    try {
      const response = await fetch('/api/tasks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })
      if (!response.ok) throw new Error('Failed to create task')
      await fetchTasks()
    } finally {
      setSubmitting(false)
    }
  }

  const handleUpdateTask = async (data: CreateTaskInput) => {
    if (!editingTask) return
    setSubmitting(true)
    try {
      const response = await fetch(`/api/tasks/${editingTask.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })
      if (!response.ok) throw new Error('Failed to update task')
      await fetchTasks()
    } finally {
      setSubmitting(false)
      setEditingTask(null)
    }
  }

  const handleViewTask = (task: Task) => {
    setSelectedTask(task)
    setIsDetailOpen(true)
  }

  const handleEditTask = (task: Task) => {
    setEditingTask(task)
    setIsFormOpen(true)
  }

  const handleDeleteTask = async (id: string) => {
    try {
      await fetch(`/api/tasks/${id}`, { method: 'DELETE' })
      await fetchTasks()
    } catch (error) {
      console.error('Failed to delete task:', error)
    }
  }

  const handleCopyLink = (task: Task) => {
    const url = `${window.location.origin}/task/${task.id}`
    navigator.clipboard.writeText(url)
  }

  const handleNewTask = () => {
    setEditingTask(null)
    setIsFormOpen(true)
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-4 animate-fade-in-up">
          <div className="relative">
            <Loader2 className="h-12 w-12 animate-spin text-primary" />
            <div className="absolute inset-0 border-4 border-primary/20 rounded-full animate-pulse" />
          </div>
          <p className="text-muted-foreground text-sm">داشبورد در حال بارگذاری...</p>
        </div>
      </div>
    )
  }

  const completedCount = tasks.filter(t => t.status === 'COMPLETED').length
  const inProgressCount = tasks.filter(t => t.status === 'IN_PROGRESS').length

  return (
    <div className="min-h-screen bg-background">
      <DashboardHeader onCreateNew={handleNewTask} viewMode="grid" onViewModeChange={() => {}} />
      
      <main className="container mx-auto px-4 py-6">
        {/* Stats Section */}
        <section className="mb-6 animate-fade-in-up">
          <StatsCards tasks={tasks} />
        </section>

        {/* Quick Insights */}
        {(completedCount > 0 || inProgressCount > 0) && (
          <section className="mb-6 animate-fade-in-up delay-1">
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <div className="glass rounded-xl p-4 border-l-4 border-green-500 hover:border-green-400 transition-colors">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-green-100 dark:bg-green-900/30">
                    <Sparkles className="h-5 w-5 text-green-600 dark:text-green-400" />
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">تکمیل شده</p>
                    <p className="text-2xl font-bold text-foreground">{completedCount}</p>
                  </div>
                </div>
              </div>
              <div className="glass rounded-xl p-4 border-l-4 border-yellow-500 hover:border-yellow-400 transition-colors">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-yellow-100 dark:bg-yellow-900/30">
                    <Sparkles className="h-5 w-5 text-yellow-600 dark:text-yellow-400" />
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">در حال انجام</p>
                    <p className="text-2xl font-bold text-foreground">{inProgressCount}</p>
                  </div>
                </div>
              </div>
              <div className="glass rounded-xl p-4 border-l-4 border-blue-500 hover:border-blue-400 transition-colors">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-blue-100 dark:bg-blue-900/30">
                    <Sparkles className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">کل تسک‌ها</p>
                    <p className="text-2xl font-bold text-foreground">{tasks.length}</p>
                  </div>
                </div>
              </div>
              <div className="glass rounded-xl p-4 border-l-4 border-purple-500 hover:border-purple-400 transition-colors">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-purple-100 dark:bg-purple-900/30">
                    <Sparkles className="h-5 w-5 text-purple-600 dark:text-purple-400" />
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">دسته‌بندی‌ها</p>
                    <p className="text-2xl font-bold text-foreground">
                      {new Set(tasks.map(t => t.category)).size}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* Tasks Grid */}
        <section className="animate-fade-in-up delay-2">
          <TaskList
            onViewTask={handleViewTask}
            onEditTask={handleEditTask}
            onDeleteTask={handleDeleteTask}
            onCopyLink={handleCopyLink}
            onCreateNew={handleNewTask}
          />
        </section>
      </main>

      <TaskDetailModal
        task={selectedTask}
        open={isDetailOpen}
        onOpenChange={setIsDetailOpen}
        onEdit={handleEditTask}
      />

      <TaskForm
        open={isFormOpen}
        onOpenChange={setIsFormOpen}
        onSubmit={editingTask ? handleUpdateTask : handleCreateTask}
        initialData={editingTask}
        isLoading={submitting}
      />
    </div>
  )
}