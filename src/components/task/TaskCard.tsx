'use client'

import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator } from '@/components/ui/dropdown-menu'
import { formatDate } from '@/lib/utils'
import { MoreHorizontal, Eye, Edit, Trash2, Copy, ExternalLink, DollarSign, Truck, MapPin, Star, Tag } from 'lucide-react'
import type { Task } from '@/lib/types'

interface TaskCardProps {
  task: Task
  onView: (task: Task) => void
  onEdit: (task: Task) => void
  onDelete: (id: string) => void
  onCopyLink: (task: Task) => void
}

const statusVariants: Record<string, 'default' | 'secondary' | 'destructive' | 'outline' | 'success' | 'warning'> = {
  COMPLETED: 'success',
  IN_PROGRESS: 'warning',
  PENDING: 'default',
  FAILED: 'destructive',
}

const categoryColors: Record<string, string> = {
  Research: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400',
  Design: 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400',
  Development: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400',
  Analysis: 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400',
  Shopping: 'bg-pink-100 text-pink-800 dark:bg-pink-900/30 dark:text-pink-400',
  Travel: 'bg-teal-100 text-teal-800 dark:bg-teal-900/30 dark:text-teal-400',
  Finance: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400',
  Health: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400',
  Education: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900/30 dark:text-indigo-400',
  Planning: 'bg-cyan-100 text-cyan-800 dark:bg-cyan-900/30 dark:text-cyan-400',
}

function parseResultsForPreview(results: string): Array<Record<string, any>> | null {
  try {
    const parsed = JSON.parse(results)
    if (parsed.varieties && Array.isArray(parsed.varieties)) {
      return parsed.varieties.slice(0, 3)
    }
    if (parsed.comparison && Array.isArray(parsed.comparison)) {
      return parsed.comparison.slice(0, 3)
    }
    if (parsed.chairs && Array.isArray(parsed.chairs)) {
      return parsed.chairs.slice(0, 3)
    }
    if (parsed.itinerary && Array.isArray(parsed.itinerary)) {
      return parsed.itinerary.slice(0, 3)
    }
    if (parsed.concepts && Array.isArray(parsed.concepts)) {
      return parsed.concepts.slice(0, 3)
    }
    if (parsed.vans && Array.isArray(parsed.vans)) {
      return parsed.vans.slice(0, 3)
    }
    return null
  } catch {
    return null
  }
}

function getCategoryColor(category: string) {
  return categoryColors[category] || 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300'
}

export function TaskCard({ task, onView, onEdit, onDelete, onCopyLink }: TaskCardProps) {
  const previewData = parseResultsForPreview(task.results)
  const hasImages = task.images.length > 0
  const firstImage = task.images[0]

  return (
    <Card className="hover:shadow-xl transition-all duration-300 group relative overflow-hidden border-0 bg-card/80 backdrop-blur-sm shadow-sm">
      {/* Top accent bar */}
      <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-primary/60 via-primary/30 to-transparent" />
      
      <CardContent className="p-5 relative">
        {/* Header with image thumbnail */}
        <div className="flex items-start gap-4 mb-4">
          {hasImages && (
            <div className="relative flex-shrink-0 w-20 h-20 rounded-xl overflow-hidden bg-gradient-to-br from-primary/10 to-primary/5 border border-primary/10 group-hover:scale-105 transition-transform duration-300">
              <img 
                src={firstImage} 
                alt={task.title}
                className="w-full h-full object-cover opacity-90 group-hover:opacity-100 transition-opacity duration-300"
                loading="lazy"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
            </div>
          )}
          
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2 mb-2">
              <div className="flex-1">
                <h3 className="font-semibold text-base truncate pr-2 text-foreground">{task.title}</h3>
              </div>
              <div className="flex items-center gap-1.5">
                <Badge 
                  variant={statusVariants[task.status] || 'default'} 
                  className="text-xs px-2 py-1 font-medium"
                >
                  {task.status === 'IN_PROGRESS' ? 'در حال انجام' : 
                   task.status === 'COMPLETED' ? 'تکمیل شده' :
                   task.status === 'PENDING' ? 'در انتظار' : 'ناموفق'}
                </Badge>
              </div>
            </div>
            
            <p className="text-sm text-muted-foreground line-clamp-2 mb-3">{task.description}</p>
            
            {/* Category and date row */}
            <div className="flex flex-wrap items-center gap-2 mb-3">
              <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${getCategoryColor(task.category)}`}>
                <Tag className="h-3 w-3 mr-1" />
                {task.category}
              </span>
              <span className="flex items-center gap-1 text-xs text-muted-foreground">
                <MapPin className="h-3 w-3" />
                {formatDate(task.createdAt).split(',')[0]}
              </span>
            </div>

            {/* Preview of sellers/prices from results */}
            {previewData && previewData.length > 0 && (
              <div className="space-y-2 mb-3 pt-3 border-t border-border/50">
                <div className="flex items-center justify-between text-xs text-muted-foreground mb-1">
                  <span className="flex items-center gap-1">
                    <DollarSign className="h-3 w-3" />
                    فروشندگان و قیمت‌ها
                  </span>
                  <Badge variant="outline" className="text-xs px-2 py-0.5">
                    {previewData.length} مورد
                  </Badge>
                </div>
                
                <div className="space-y-1.5 max-h-32 overflow-y-auto custom-scrollbar">
                  {previewData.map((item, index) => {
                    const name = item.name || item.model || item.day || item.concept || `مورد ${index + 1}`
                    const price = item.pricePerStem || item.basePrice || item.price || item.estimatedCost
                    const seller = item.seller || item.hotel || item.source || item.recommended
                    const location = item.location
                    
                    return (
                      <div key={index} className="flex items-center justify-between p-2 rounded-lg bg-muted/50 hover:bg-muted transition-colors group">
                        <div className="flex-1 min-w-0 mr-2">
                          <p className="text-sm font-medium text-foreground truncate">{name}</p>
                          <div className="flex flex-wrap items-center gap-2 mt-0.5 text-xs text-muted-foreground">
                            {price && (
                              <span className="flex items-center gap-1 text-primary font-medium">
                                <DollarSign className="h-3 w-3" />
                                {price}
                              </span>
                            )}
                            {seller && (
                              <span className="flex items-center gap-1 truncate">
                                <Truck className="h-3 w-3" />
                                {seller}
                              </span>
                            )}
                            {location && (
                              <span className="flex items-center gap-1 truncate">
                                <MapPin className="h-3 w-3" />
                                {location}
                              </span>
                            )}
                          </div>
                        </div>
                        {item === previewData[0] && item.pricePerStem && (
                          <span className="relative group" title="بهترین قیمت">
                            <Star className="h-4 w-4 fill-yellow-400 text-yellow-400 opacity-0 group-hover:opacity-100 transition-opacity" />
                          </span>
                        )}
                      </div>
                    )
                  })}
                </div>
                
                {previewData.length > 3 && (
                  <button 
                    onClick={(e) => { e.stopPropagation(); onView(task); }}
                    className="w-full text-sm text-primary hover:text-primary/80 font-medium py-1 flex items-center justify-center gap-1"
                  >
                    <ExternalLink className="h-4 w-4" />
                    مشاهده همه ({previewData.length} مورد)
                  </button>
                )}
              </div>
            )}

            {/* Stats row for completed tasks */}
            {task.status === 'COMPLETED' && task.results && !previewData && (
              <div className="flex items-center gap-3 text-xs text-muted-foreground">
                <span className="flex items-center gap-1">
                  <DollarSign className="h-3 w-3" />
                  دارای نتایج
                </span>
                {task.images.length > 0 && (
                  <span className="flex items-center gap-1">
                    <ExternalLink className="h-3 w-3" />
                    {task.images.length} عکس
                  </span>
                )}
                {task.links.length > 0 && (
                  <span className="flex items-center gap-1">
                    <Truck className="h-3 w-3" />
                    {task.links.length} لینک
                  </span>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Bottom actions */}
        <div className="flex items-center justify-between pt-3 border-t border-border/50">
          <div className="flex items-center gap-1">
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={() => onView(task)}
              className="h-8 px-3 text-xs gap-1 hover:bg-primary/10 text-primary"
            >
              <Eye className="h-3.5 w-3.5" />
              جزئیات
            </Button>
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={() => onEdit(task)}
              className="h-8 px-3 text-xs gap-1"
            >
              <Edit className="h-3.5 w-3.5" />
              ویرایش
            </Button>
          </div>
          
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-foreground">
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-44">
              <DropdownMenuItem onClick={() => onView(task)} className="flex items-center gap-2">
                <Eye className="h-4 w-4" /> مشاهده کامل
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => onEdit(task)} className="flex items-center gap-2">
                <Edit className="h-4 w-4" /> ویرایش
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => onCopyLink(task)} className="flex items-center gap-2">
                <Copy className="h-4 w-4" /> کپی لینک
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => onDelete(task.id)} className="text-destructive focus:text-destructive flex items-center gap-2">
                <Trash2 className="h-4 w-4" /> حذف
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </CardContent>
    </Card>
  )
}