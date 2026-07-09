'use client'
import { useParams } from 'next/navigation'
import { useState, useCallback } from 'react'
import { useGuests } from '@/hooks/useGuests'
import api from '@/lib/api'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import type { SeatingTable, SeatingAssignment } from '@/types/party'
import { toast } from 'sonner'

interface Layout {
  tables: SeatingTable[]
  assignments: SeatingAssignment[]
}

export default function SeatingPage() {
  const { partyId } = useParams<{ partyId: string }>()
  const { data: guests } = useGuests(partyId)
  const qc = useQueryClient()

  const { data: layout } = useQuery({
    queryKey: ['seating', partyId],
    queryFn: async () => {
      const { data } = await api.get(`/parties/${partyId}/seating`)
      return data as Layout
    },
    enabled: !!partyId,
  })

  const [tables, setTables] = useState<SeatingTable[]>([])
  const [assignments, setAssignments] = useState<SeatingAssignment[]>([])
  const [draggingGuest, setDraggingGuest] = useState<string | null>(null)
  const [draggingTable, setDraggingTable] = useState<string | null>(null)
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 })

  // Sync from server
  useState(() => {
    if (layout) {
      setTables(layout.tables)
      setAssignments(layout.assignments)
    }
  })

  const addTableMutation = useMutation({
    mutationFn: async (shape: 'round' | 'rectangular' | 'square') => {
      const { data } = await api.post(`/parties/${partyId}/seating/tables`, {
        label: `Table ${(tables.length + 1)}`,
        shape,
        capacity: 8,
        position_x: 80 + (tables.length % 4) * 180,
        position_y: 80 + Math.floor(tables.length / 4) * 180,
      })
      return data.table as SeatingTable
    },
    onSuccess: (t) => setTables((prev) => [...prev, t]),
  })

  const saveMutation = useMutation({
    mutationFn: async () => {
      await api.post(`/parties/${partyId}/seating/save`, { tables, assignments })
    },
    onSuccess: () => {
      toast.success('Seating chart saved!')
      qc.invalidateQueries({ queryKey: ['seating', partyId] })
    },
  })

  const assignedGuestIds = new Set(assignments.map((a) => a.guest_id))
  const unassigned = guests?.filter((g) => !assignedGuestIds.has(g.id)) ?? []

  function handleDropOnTable(tableId: string, e: React.DragEvent) {
    e.preventDefault()
    if (!draggingGuest) return
    const table = tables.find((t) => t.id === tableId)
    if (!table) return
    const count = assignments.filter((a) => a.seating_table_id === tableId).length
    if (count >= table.capacity) { toast.error('Table is full!'); return }
    setAssignments((prev) => [
      ...prev.filter((a) => a.guest_id !== draggingGuest),
      { id: `${draggingGuest}-${tableId}`, party_id: partyId, seating_table_id: tableId, guest_id: draggingGuest, guest_name: guests?.find((g) => g.id === draggingGuest)?.name ?? '', seat_number: null },
    ])
    setDraggingGuest(null)
  }

  function removeAssignment(guestId: string) {
    setAssignments((prev) => prev.filter((a) => a.guest_id !== guestId))
  }

  function removeTable(tableId: string) {
    setTables((prev) => prev.filter((t) => t.id !== tableId))
    setAssignments((prev) => prev.filter((a) => a.seating_table_id !== tableId))
  }

  const handleTableMouseDown = useCallback((tableId: string, e: React.MouseEvent<HTMLDivElement>) => {
    e.preventDefault()
    const el = e.currentTarget.getBoundingClientRect()
    setDraggingTable(tableId)
    setDragOffset({ x: e.clientX - el.left, y: e.clientY - el.top })
  }, [])

  const handleCanvasMouseMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    if (!draggingTable) return
    const canvas = e.currentTarget.getBoundingClientRect()
    const x = e.clientX - canvas.left - dragOffset.x
    const y = e.clientY - canvas.top - dragOffset.y
    setTables((prev) => prev.map((t) => t.id === draggingTable ? { ...t, position_x: Math.max(0, x), position_y: Math.max(0, y) } : t))
  }, [draggingTable, dragOffset])

  return (
    <div className="p-6 lg:p-8 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold">Seating Chart</h1>
          <p className="text-muted-foreground mt-0.5">
            {assignments.length} of {guests?.length ?? 0} guests seated
          </p>
        </div>
        <div className="flex gap-2 flex-wrap">
          <button onClick={() => addTableMutation.mutate('round')} className="px-3 py-2 rounded-full border border-border text-sm hover:bg-muted transition">⭕ Round</button>
          <button onClick={() => addTableMutation.mutate('rectangular')} className="px-3 py-2 rounded-full border border-border text-sm hover:bg-muted transition">▭ Rect</button>
          <button onClick={() => addTableMutation.mutate('square')} className="px-3 py-2 rounded-full border border-border text-sm hover:bg-muted transition">⬜ Square</button>
          <button
            onClick={() => saveMutation.mutate()}
            disabled={saveMutation.isPending}
            className="px-4 py-2 rounded-full bg-gradient-to-r from-violet-600 to-pink-500 text-white text-sm font-semibold hover:opacity-90 transition disabled:opacity-60"
          >
            {saveMutation.isPending ? 'Saving...' : '💾 Save'}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Unassigned guests */}
        <div className="lg:col-span-1">
          <h3 className="text-sm font-semibold text-muted-foreground mb-2">Unassigned ({unassigned.length})</h3>
          <div className="space-y-1 max-h-96 overflow-y-auto">
            {unassigned.map((g) => (
              <div
                key={g.id}
                draggable
                onDragStart={() => setDraggingGuest(g.id)}
                onDragEnd={() => setDraggingGuest(null)}
                className="flex items-center gap-2 px-3 py-2 rounded-lg border border-border bg-white dark:bg-card text-sm cursor-grab active:cursor-grabbing hover:border-violet-400 transition"
              >
                <span className="w-6 h-6 rounded-full bg-gradient-to-br from-violet-500 to-pink-500 text-white text-xs flex items-center justify-center flex-shrink-0">
                  {g.name[0].toUpperCase()}
                </span>
                <span className="truncate">{g.name}</span>
              </div>
            ))}
            {unassigned.length === 0 && (
              <p className="text-xs text-muted-foreground text-center py-4">All guests seated!</p>
            )}
          </div>
        </div>

        {/* Canvas */}
        <div className="lg:col-span-3">
          <div
            className="relative w-full h-96 lg:h-[540px] bg-muted/30 rounded-2xl border border-dashed border-border overflow-hidden"
            onMouseMove={handleCanvasMouseMove}
            onMouseUp={() => setDraggingTable(null)}
            onMouseLeave={() => setDraggingTable(null)}
          >
            {tables.length === 0 && (
              <div className="absolute inset-0 flex items-center justify-center text-muted-foreground text-sm">
                <div className="text-center">
                  <div className="text-4xl mb-2">🪑</div>
                  <p>Add tables using the buttons above</p>
                  <p className="text-xs mt-1">Then drag guests onto tables</p>
                </div>
              </div>
            )}
            {tables.map((table) => {
              const seated = assignments.filter((a) => a.seating_table_id === table.id)
              const isFull = seated.length >= table.capacity
              return (
                <div
                  key={table.id}
                  style={{ left: table.position_x, top: table.position_y, position: 'absolute' }}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => handleDropOnTable(table.id, e)}
                >
                  <div
                    className={`relative select-none cursor-move ${table.shape === 'round' ? 'rounded-full' : table.shape === 'square' ? 'rounded-xl' : 'rounded-lg'} ${isFull ? 'ring-2 ring-red-400' : 'ring-2 ring-violet-300'} bg-white dark:bg-card shadow-md`}
                    style={{ width: table.shape === 'rectangular' ? 140 : 120, height: table.shape === 'rectangular' ? 80 : 120 }}
                    onMouseDown={(e) => handleTableMouseDown(table.id, e)}
                  >
                    <div className="absolute inset-0 flex flex-col items-center justify-center p-2">
                      <div className="text-xs font-bold text-center truncate w-full text-center">{table.label}</div>
                      <div className="text-xs text-muted-foreground">{seated.length}/{table.capacity}</div>
                    </div>
                    {/* Remove table button */}
                    <button
                      onClick={() => removeTable(table.id)}
                      className="absolute -top-2 -right-2 w-5 h-5 rounded-full bg-red-500 text-white text-xs flex items-center justify-center hover:bg-red-600"
                    >
                      ×
                    </button>
                  </div>
                  {/* Seated guests */}
                  <div className="mt-1 flex flex-wrap gap-0.5 max-w-[140px]">
                    {seated.map((a) => (
                      <div
                        key={a.guest_id}
                        className="flex items-center gap-1 px-1.5 py-0.5 rounded bg-violet-100 dark:bg-violet-900/30 text-violet-700 dark:text-violet-300 text-xs"
                      >
                        <span className="truncate max-w-[60px]">{a.guest_name}</span>
                        <button onClick={() => removeAssignment(a.guest_id)} className="hover:text-red-600 flex-shrink-0">×</button>
                      </div>
                    ))}
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}
