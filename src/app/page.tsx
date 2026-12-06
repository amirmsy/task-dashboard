'use client'

import { useState, useEffect } from 'react'
import { TaskList } from '@/components/task/TaskList'
import { TaskDetailModal } from '@/components/task/TaskDetailModal'
import { TaskForm } from '@/components/task/TaskForm'
import { DashboardHeader } from '@/components/dashboard/DashboardHeader'
import { StatsCards } from '@/components/dashboard/StatsCards'
import { Loader2 } from 'lucide-react'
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
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <DashboardHeader onCreateNew={handleNewTask} viewMode="grid" onViewModeChange={() => {}} />
      
      <main className="container mx-auto px-4 py-6">
        <StatsCards tasks={tasks} />
        
        <TaskList
          onViewTask={handleViewTask}
          onEditTask={handleEditTask}
          onDeleteTask={handleDeleteTask}
          onCopyLink={handleCopyLink}
          onCreateNew={handleNewTask}
        />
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