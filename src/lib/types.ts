export interface Task {
  id: string
  title: string
  description: string
  category: string
  status: 'PENDING' | 'IN_PROGRESS' | 'COMPLETED' | 'FAILED'
  request: string
  results: string
  metadata: Record<string, any>
  images: string[]
  links: string[]
  files: string[]
  createdAt: string
  updatedAt: string
  completedAt: string | null
}

export interface TasksResponse {
  tasks: Task[]
  pagination: {
    page: number
    limit: number
    total: number
    totalPages: number
  }
}

export interface CreateTaskInput {
  title: string
  description: string
  category: string
  request: string
  results?: string
  metadata?: Record<string, any>
  images?: string[]
  links?: string[]
  files?: string[]
  status?: 'PENDING' | 'IN_PROGRESS' | 'COMPLETED' | 'FAILED'
}