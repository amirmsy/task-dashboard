'use client'

import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { formatDate, cn } from '@/lib/utils'
import { Copy, Check, ExternalLink, Image as ImageIcon, Link2, FileText, Download } from 'lucide-react'
import type { Task } from '@/lib/types'

interface TaskDetailModalProps {
  task: Task | null
  open: boolean
  onOpenChange: (open: boolean) => void
  onEdit: (task: Task) => void
}

const statusVariants: Record<string, 'default' | 'secondary' | 'destructive' | 'outline' | 'success' | 'warning'> = {
  COMPLETED: 'success',
  IN_PROGRESS: 'warning',
  PENDING: 'default',
  FAILED: 'destructive',
}

export function TaskDetailModal({ task, open, onOpenChange, onEdit }: TaskDetailModalProps) {
  if (!task) return null

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text)
  }

  const renderResults = () => {
    // Try to parse as JSON for structured display
    try {
      const parsed = JSON.parse(task.results)
      return (
        <pre className="whitespace-pre-wrap break-words bg-muted p-4 rounded text-sm font-mono max-h-96 overflow-auto">
          {JSON.stringify(parsed, null, 2)}
        </pre>
      )
    } catch {
      // Render as markdown-like content
      return (
        <div className="prose prose-sm max-w-none whitespace-pre-wrap break-words">
          {task.results.split('\n').map((line, i) => (
            <p key={i}>{line}</p>
          ))}
        </div>
      )
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-start justify-between gap-4">
            <div>
              <DialogTitle className="text-2xl">{task.title}</DialogTitle>
              <DialogDescription>
                <div className="flex flex-wrap items-center gap-2 mt-2">
                  <Badge variant={statusVariants[task.status] || 'default'}>{task.status}</Badge>
                  <span className="px-2 py-0.5 rounded bg-muted text-sm">{task.category}</span>
                  <span className="text-sm text-muted-foreground">Created: {formatDate(task.createdAt)}</span>
                  {task.completedAt && (
                    <span className="text-sm text-muted-foreground">Completed: {formatDate(task.completedAt)}</span>
                  )}
                </div>
              </DialogDescription>
            </div>
            <Button variant="outline" onClick={() => onEdit(task)}>
              Edit Task
            </Button>
          </div>
        </DialogHeader>

        <div className="space-y-6 pt-4">
          {/* Original Request */}
          <section>
            <h4 className="font-semibold mb-2 flex items-center gap-2">
              <FileText className="h-4 w-4" /> Original Request
            </h4>
            <div className="bg-muted p-4 rounded whitespace-pre-wrap break-words text-sm">
              {task.request}
            </div>
          </section>

          {/* Results */}
          <section>
            <h4 className="font-semibold mb-2 flex items-center gap-2">
              <Check className="h-4 w-4" /> Results
            </h4>
            <div className="bg-muted p-4 rounded">
              {renderResults()}
            </div>
          </section>

          {/* Images */}
          {task.images.length > 0 && (
            <section>
              <h4 className="font-semibold mb-2 flex items-center gap-2">
                <ImageIcon className="h-4 w-4" /> Images ({task.images.length})
              </h4>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {task.images.map((img, i) => (
                  <div key={i} className="relative group">
                    <img 
                      src={img} 
                      alt={`Task image ${i + 1}`}
                      className="w-full aspect-video object-cover rounded border"
                      loading="lazy"
                    />
                    <div className="absolute bottom-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <Button size="icon" variant="outline" onClick={() => copyToClipboard(img)} title="Copy URL">
                        <Copy className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Links */}
          {task.links.length > 0 && (
            <section>
              <h4 className="font-semibold mb-2 flex items-center gap-2">
                <Link2 className="h-4 w-4" /> Source Links ({task.links.length})
              </h4>
              <div className="space-y-2">
                {task.links.map((link, i) => (
                  <div key={i} className="flex items-center justify-between p-3 bg-muted rounded">
                    <a href={link} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline truncate flex-1 mr-2">
                      {link}
                    </a>
                    <div className="flex items-center gap-1">
                      <Button size="icon" variant="ghost" onClick={() => copyToClipboard(link)} title="Copy URL">
                        <Copy className="h-4 w-4" />
                      </Button>
                      <a href={link} target="_blank" rel="noopener noreferrer">
                        <Button size="icon" variant="ghost">
                          <ExternalLink className="h-4 w-4" />
                        </Button>
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Files */}
          {task.files.length > 0 && (
            <section>
              <h4 className="font-semibold mb-2 flex items-center gap-2">
                <FileText className="h-4 w-4" /> Files ({task.files.length})
              </h4>
              <div className="space-y-2">
                {task.files.map((file, i) => (
                  <div key={i} className="flex items-center justify-between p-3 bg-muted rounded">
                    <span className="truncate flex-1 mr-2">{file}</span>
                    <Button size="icon" variant="ghost" onClick={() => copyToClipboard(file)} title="Copy path">
                      <Copy className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Metadata */}
          {task.metadata && Object.keys(task.metadata).length > 0 && (
            <section>
              <h4 className="font-semibold mb-2 flex items-center gap-2">
                <FileText className="h-4 w-4" /> Metadata
              </h4>
              <pre className="bg-muted p-4 rounded text-sm font-mono max-h-64 overflow-auto">
                {JSON.stringify(task.metadata, null, 2)}
              </pre>
            </section>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}