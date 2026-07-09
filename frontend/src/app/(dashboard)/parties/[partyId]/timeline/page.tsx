'use client'
import { useParams } from 'next/navigation'
import { useState } from 'react'
import { useTimeline, useAddTask, useUpdateTask, useDeleteTask, useGenerateChecklist } from '@/hooks/useTimeline'
import { useParty } from '@/hooks/useParties'
import type { TaskPriority, TimelineTask } from '@/types/party'
import { formatDateShort } from '@/lib/utils'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'

const PRIORITY_CONFIG: Record<TaskPriority, { color: string; label: string }> = {
  high: { color: 'text-red-600 bg-red-50 dark:bg-red-900/20', label: 'High' },
  medium: { color: 'text-yellow-600 bg-yellow-50 dark:bg-yellow-900/20', label: 'Medium' },
  low: { color: 'text-green-600 bg-green-50 dark:bg-green-900/20', label: 'Low' },
}

export default function TimelinePage() {
  const { partyId } = useParams<{ partyId: string }>()
  const { data: tasks, isLoading } = useTimeline(partyId)
  const { data: party } = useParty(partyId)
  const addTask = useAddTask(partyId)
  const updateTask = useUpdateTask(partyId)
  const deleteTask = useDeleteTask(partyId)
  const generate = useGenerateChecklist(partyId)

  const [showModal, setShowModal] = useState(false)
  const [form, setForm] = useState({ title: '', description: '', priority: 'medium', category: '', due_date: '' })

  const done = tasks?.filter((t) => t.is_completed).length ?? 0
  const total = tasks?.length ?? 0
  const pct = total > 0 ? Math.round((done / total) * 100) : 0

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault()
    try {
      await addTask.mutateAsync({ ...form, priority: form.priority as TaskPriority })
      setForm({ title: '', description: '', priority: 'medium', category: '', due_date: '' })
      setShowModal(false)
      toast.success('Task added!')
    } catch {
      toast.error('Failed to add task')
    }
  }

  async function handleGenerate() {
    try {
      const generated = await generate.mutateAsync()
      toast.success(`Generated ${generated.length} tasks for ${party?.type ?? 'your'} party!`)
    } catch {
      toast.error('Failed to generate checklist')
    }
  }

  const grouped = tasks?.reduce((acc, task) => {
    const cat = task.category ?? 'General'
    if (!acc[cat]) acc[cat] = []
    acc[cat].push(task)
    return acc
  }, {} as Record<string, TimelineTask[]>) ?? {}

  return (
    <div className="p-6 lg:p-8 max-w-3xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold">Timeline & Checklist</h1>
          <p className="text-muted-foreground mt-0.5">{done}/{total} tasks completed</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={handleGenerate}
            disabled={generate.isPending || (total > 0)}
            className="px-4 py-2 rounded-full border border-border text-sm font-medium hover:bg-muted transition disabled:opacity-60 disabled:cursor-not-allowed"
            title={total > 0 ? 'Clear existing tasks to regenerate' : 'Generate smart checklist'}
          >
            {generate.isPending ? '⏳ Generating...' : '✨ Smart Checklist'}
          </button>
          <button
            onClick={() => setShowModal(true)}
            className="px-4 py-2 rounded-full bg-gradient-to-r from-violet-600 to-pink-500 text-white text-sm font-semibold hover:opacity-90 transition"
          >
            + Add Task
          </button>
        </div>
      </div>

      {/* Progress */}
      {total > 0 && (
        <div className="rounded-xl border border-border bg-white dark:bg-card p-4 mb-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium">Overall Progress</span>
            <span className="text-sm font-bold text-violet-600">{pct}%</span>
          </div>
          <div className="h-3 rounded-full bg-muted overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-violet-500 to-pink-500 transition-all duration-700"
              style={{ width: `${pct}%` }}
            />
          </div>
          <div className="text-xs text-muted-foreground mt-1.5">{done} of {total} tasks done</div>
        </div>
      )}

      {/* Tasks */}
      {isLoading ? (
        <div className="space-y-2">
          {[1, 2, 3, 4].map((i) => <div key={i} className="h-12 skeleton rounded-xl" />)}
        </div>
      ) : total === 0 ? (
        <div className="text-center py-16 text-muted-foreground">
          <div className="text-5xl mb-3">✅</div>
          <p className="mb-4">No tasks yet.</p>
          <button
            onClick={handleGenerate}
            disabled={generate.isPending}
            className="px-5 py-2.5 rounded-full bg-gradient-to-r from-violet-600 to-pink-500 text-white text-sm font-semibold hover:opacity-90 transition disabled:opacity-60"
          >
            {generate.isPending ? 'Generating...' : `✨ Generate ${party?.type ?? ''} Checklist`}
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          {Object.entries(grouped).map(([category, categoryTasks]) => (
            <div key={category}>
              <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide mb-2 flex items-center gap-2">
                {category}
                <span className="text-xs bg-muted rounded-full px-2 py-0.5 normal-case font-normal">
                  {categoryTasks.filter((t) => t.is_completed).length}/{categoryTasks.length}
                </span>
              </h3>
              <div className="space-y-2">
                {categoryTasks.map((task) => (
                  <div
                    key={task.id}
                    className={cn(
                      'flex items-start gap-3 p-3 rounded-xl border border-border bg-white dark:bg-card transition-all',
                      task.is_completed && 'opacity-60'
                    )}
                  >
                    <input
                      type="checkbox"
                      checked={task.is_completed}
                      onChange={(e) => updateTask.mutate({ id: task.id, is_completed: e.target.checked })}
                      className="mt-0.5 rounded flex-shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <div className={cn('text-sm font-medium', task.is_completed && 'line-through text-muted-foreground')}>
                        {task.title}
                      </div>
                      {(task.due_date || task.priority) && (
                        <div className="flex items-center gap-2 mt-1">
                          {task.priority && (
                            <span className={cn('text-xs px-1.5 py-0.5 rounded font-medium', PRIORITY_CONFIG[task.priority].color)}>
                              {PRIORITY_CONFIG[task.priority].label}
                            </span>
                          )}
                          {task.due_date && (
                            <span className="text-xs text-muted-foreground">
                              Due {formatDateShort(task.due_date)}
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                    <button
                      onClick={() => { if (confirm('Delete task?')) deleteTask.mutate(task.id) }}
                      className="text-muted-foreground hover:text-destructive transition flex-shrink-0"
                    >
                      🗑
                    </button>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add Task Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
          <div className="bg-white dark:bg-card rounded-2xl border border-border shadow-xl w-full max-w-md p-6 animate-scale-in">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg font-bold">Add Task</h2>
              <button onClick={() => setShowModal(false)} className="text-muted-foreground hover:text-foreground">✕</button>
            </div>
            <form onSubmit={handleAdd} className="space-y-3">
              <div>
                <label className="block text-sm font-medium mb-1">Task Title *</label>
                <input
                  required
                  value={form.title}
                  onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                  placeholder="e.g. Book the venue"
                  className="w-full px-3 py-2 rounded-lg border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium mb-1">Priority</label>
                  <select
                    value={form.priority}
                    onChange={(e) => setForm((f) => ({ ...f, priority: e.target.value }))}
                    className="w-full px-3 py-2 rounded-lg border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                  >
                    <option value="high">High</option>
                    <option value="medium">Medium</option>
                    <option value="low">Low</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Due Date</label>
                  <input
                    type="date"
                    value={form.due_date}
                    onChange={(e) => setForm((f) => ({ ...f, due_date: e.target.value }))}
                    className="w-full px-3 py-2 rounded-lg border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Category</label>
                <input
                  value={form.category}
                  onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
                  placeholder="e.g. Venue, Catering"
                  className="w-full px-3 py-2 rounded-lg border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                />
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowModal(false)} className="flex-1 py-2 rounded-full border border-border text-sm font-medium hover:bg-muted transition">Cancel</button>
                <button type="submit" disabled={addTask.isPending} className="flex-1 py-2 rounded-full bg-gradient-to-r from-violet-600 to-pink-500 text-white text-sm font-semibold hover:opacity-90 transition disabled:opacity-60">
                  {addTask.isPending ? 'Adding...' : 'Add Task'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
