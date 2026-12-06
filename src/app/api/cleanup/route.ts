import { NextRequest, NextResponse } from 'next/server'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

export async function GET(request: NextRequest) {
  try {
    // Find all tasks
    const allTasks = await prisma.task.findMany({
      orderBy: { createdAt: 'desc' }
    })

    // Group by title and keep only the latest
    const seen = new Set()
    const toDelete = []

    for (const task of allTasks) {
      if (seen.has(task.title)) {
        toDelete.push(task.id)
      } else {
        seen.add(task.title)
      }
    }

    // Delete duplicates
    if (toDelete.length > 0) {
      await prisma.task.deleteMany({
        where: { id: { in: toDelete } }
      })
    }

    return NextResponse.json({ 
      success: true, 
      deleted: toDelete.length,
      remaining: allTasks.length - toDelete.length 
    })
  } catch (error) {
    console.error('Cleanup error:', error)
    return NextResponse.json({ error: 'Failed to cleanup' }, { status: 500 })
  }
}