'use client'

import { useTheme } from './ThemeProvider'
import { Button } from '@/components/ui/button'
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator } from '@/components/ui/dropdown-menu'
import { Sun, Moon, Monitor, Check } from 'lucide-react'
import { cn } from '@/lib/utils'

export function ThemeToggle() {
  const { theme, setTheme, resolvedTheme } = useTheme()

  const themes = [
    { value: 'light' as const, label: 'روشن', icon: Sun },
    { value: 'dark' as const, label: 'تاریک', icon: Moon },
    { value: 'system' as const, label: 'سیستم', icon: Monitor },
  ] as const

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="h-9 w-9 rounded-xl transition-all hover:bg-muted"
          aria-label="تغییر تم"
        >
          {resolvedTheme === 'dark' ? (
            <Moon className="h-5 w-5 text-yellow-500" />
          ) : (
            <Sun className="h-5 w-5 text-orange-500" />
          )}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-40">
        {themes.map(({ value, label, icon: Icon }) => (
          <DropdownMenuItem
            key={value}
            onClick={() => setTheme(value)}
            className={cn(
              'flex items-center gap-2',
              theme === value && 'bg-primary/10 text-primary'
            )}
          >
            <Icon className="h-4 w-4" />
            <span>{label}</span>
            {theme === value && <Check className="h-4 w-4 ml-auto" />}
          </DropdownMenuItem>
        ))}
        <DropdownMenuSeparator />
        <DropdownMenuItem
          onClick={() => setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')}
          className="text-center text-sm text-muted-foreground"
        >
          {resolvedTheme === 'dark' ? '☀️ تغییر به حالت روز' : '🌙 تغییر به حالت شب'}
        </DropdownMenuItem>
      </DropdownMenuContent    >
    </DropdownMenu>
  )
}