'use client'

import { Select } from '@/components/ui/select'
import { cn } from '@/lib/utils'

interface CategoryFilterProps {
  value: string
  onChange: (value: string) => void
  categories: string[]
  placeholder: string
  className?: string
}

export function CategoryFilter({ value, onChange, categories, placeholder, className }: CategoryFilterProps) {
  return (
    <Select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className={cn("w-full sm:w-48", className)}
    >
      <option value="">{placeholder}</option>
      {categories.map((cat) => (
        <option key={cat} value={cat}>{cat}</option>
      ))}
    </Select>
  )
}