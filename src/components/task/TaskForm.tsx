'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Select } from '@/components/ui/select'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { cn } from '@/lib/utils'
import { X, Save, Loader2 } from 'lucide-react'
import type { Task, CreateTaskInput } from '@/lib/types'

interface TaskFormProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSubmit: (data: CreateTaskInput) => Promise<void>
  initialData?: Task | null
  isLoading?: boolean
}

const categories = [
  'Research',
  'Design',
  'Development',
  'Analysis',
  'Planning',
  'Shopping',
  'Travel',
  'Finance',
  'Health',
  'Education',
  'Other',
]

const statuses = ['PENDING', 'IN_PROGRESS', 'COMPLETED', 'FAILED'] as const

export function TaskForm({ open, onOpenChange, onSubmit, initialData, isLoading }: TaskFormProps) {
  const [formData, setFormData] = useState<CreateTaskInput>({
    title: '',
    description: '',
    category: '',
    request: '',
    results: '',
    metadata: {},
    images: [],
    links: [],
    files: [],
    status: 'COMPLETED',
  })
  const [errors, setErrors] = useState<Partial<CreateTaskInput>>({})

  useEffect(() => {
    if (initialData) {
      setFormData({
        title: initialData.title,
        description: initialData.description,
        category: initialData.category,
        request: initialData.request,
        results: initialData.results,
        metadata: initialData.metadata,
        images: initialData.images,
        links: initialData.links,
        files: initialData.files,
        status: initialData.status,
      })
    } else {
      setFormData({
        title: '',
        description: '',
        category: '',
        request: '',
        results: '',
        metadata: {},
        images: [],
        links: [],
        files: [],
        status: 'COMPLETED',
      })
    }
    setErrors({})
  }, [initialData, open])

  const handleChange = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }))
    if (errors[field as keyof CreateTaskInput]) {
      setErrors(prev => ({ ...prev, [field]: undefined }))
    }
  }

  const validate = () => {
    const newErrors: Partial<CreateTaskInput> = {}
    if (!formData.title.trim()) newErrors.title = 'Title is required'
    if (!formData.description.trim()) newErrors.description = 'Description is required'
    if (!formData.category) newErrors.category = 'Category is required'
    if (!formData.request.trim()) newErrors.request = 'Original request is required'
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!validate()) return

    try {
      await onSubmit(formData)
      onOpenChange(false)
    } catch (error) {
      console.error('Failed to submit task:', error)
    }
  }

  const addArrayItem = (field: 'images' | 'links' | 'files') => {
    const current = formData[field] || []
    handleChange(field, [...current, ''])
  }

  const removeArrayItem = (field: 'images' | 'links' | 'files', index: number) => {
    const current = formData[field] || []
    handleChange(field, current.filter((_, i) => i !== index))
  }

  const updateArrayItem = (field: 'images' | 'links' | 'files', index: number, value: string) => {
    const current = formData[field] || []
    const updated = [...current]
    updated[index] = value
    handleChange(field, updated)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{initialData ? 'Edit Task' : 'Create New Task'}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-6 p-6 pt-0">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="title">Title *</Label>
              <Input
                id="title"
                value={formData.title}
                onChange={(e) => handleChange('title', e.target.value)}
                placeholder="Task title"
                className={cn(errors.title && 'border-destructive')}
              />
              {errors.title && <p className="text-sm text-destructive">{errors.title}</p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="category">Category *</Label>
              <Select
                id="category"
                value={formData.category}
                onChange={(e) => handleChange('category', e.target.value)}
              >
                <option value="">Select category</option>
                {categories.map((cat) => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
                <option value="Other">Other...</option>
              </Select>
              {errors.category && <p className="text-sm text-destructive">{errors.category}</p>}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description *</Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => handleChange('description', e.target.value)}
              placeholder="Brief description of the task"
              rows={3}
              className={cn(errors.description && 'border-destructive')}
            />
            {errors.description && <p className="text-sm text-destructive">{errors.description}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="request">Original Request *</Label>
            <Textarea
              id="request"
              value={formData.request}
              onChange={(e) => handleChange('request', e.target.value)}
              placeholder="The original request/prompt you gave"
              rows={4}
              className={cn(errors.request && 'border-destructive')}
            />
            {errors.request && <p className="text-sm text-destructive">{errors.request}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="results">Results</Label>
            <Textarea
              id="results"
              value={formData.results}
              onChange={(e) => handleChange('results', e.target.value)}
              placeholder="Results, findings, or output from the task"
              rows={6}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="status">Status</Label>
            <Select
              id="status"
              value={formData.status}
              onChange={(e) => handleChange('status', e.target.value as any)}
            >
              {statuses.map((s) => (
                <option key={s} value={s}>{s.replace('_', ' ')}</option>
              ))}
            </Select>
          </div>

          {/* Images Array */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label>Images</Label>
              <Button type="button" variant="outline" size="sm" onClick={() => addArrayItem('images')}>
                Add Image
              </Button>
            </div>
            {(formData.images || []).map((img, i) => (
              <div key={i} className="flex gap-2">
                <Input
                  value={img}
                  onChange={(e) => updateArrayItem('images', i, e.target.value)}
                  placeholder="Image URL"
                />
                <Button type="button" variant="ghost" size="icon" onClick={() => removeArrayItem('images', i)}>
                  <X className="h-4 w-4" />
                </Button>
              </div>
            ))}
          </div>

          {/* Links Array */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label>Source Links</Label>
              <Button type="button" variant="outline" size="sm" onClick={() => addArrayItem('links')}>
                Add Link
              </Button>
            </div>
            {(formData.links || []).map((link, i) => (
              <div key={i} className="flex gap-2">
                <Input
                  value={link}
                  onChange={(e) => updateArrayItem('links', i, e.target.value)}
                  placeholder="https://example.com"
                />
                <Button type="button" variant="ghost" size="icon" onClick={() => removeArrayItem('links', i)}>
                  <X className="h-4 w-4" />
                </Button>
              </div>
            ))}
          </div>

          {/* Files Array */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label>Files</Label>
              <Button type="button" variant="outline" size="sm" onClick={() => addArrayItem('files')}>
                Add File
              </Button>
            </div>
            {(formData.files || []).map((file, i) => (
              <div key={i} className="flex gap-2">
                <Input
                  value={file}
                  onChange={(e) => updateArrayItem('files', i, e.target.value)}
                  placeholder="File path or URL"
                />
                <Button type="button" variant="ghost" size="icon" onClick={() => removeArrayItem('files', i)}>
                  <X className="h-4 w-4" />
                </Button>
              </div>
            ))}
          </div>

          {/* Metadata */}
          <div className="space-y-2">
            <Label htmlFor="metadata">Metadata (JSON)</Label>
            <Textarea
              id="metadata"
              value={JSON.stringify(formData.metadata, null, 2)}
              onChange={(e) => {
                try {
                  handleChange('metadata', JSON.parse(e.target.value))
                } catch {
                  // Ignore invalid JSON while typing
                }
              }}
              placeholder='{"key": "value"}'
              rows={4}
              className="font-mono text-sm"
            />
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
              {initialData ? 'Update' : 'Create'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}