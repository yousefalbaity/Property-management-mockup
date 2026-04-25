'use client'

import { useState } from 'react'
import { Plus, Bell, Send, Clock } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { formatDate, formatDateTime } from '@/lib/utils'
import toast from 'react-hot-toast'
import { useRouter } from 'next/navigation'

export function RemindersClient({ reminders, contracts }: { reminders: any[]; contracts: any[] }) {
  const router = useRouter()
  const [showForm, setShowForm] = useState(false)
  const [sending, setSending] = useState<string | null>(null)
  const [newReminder, setNewReminder] = useState({ contractId: '', daysBeforeDue: 3, reminderDate: '', isRepeating: false, message: '' })

  const handleCreate = async () => {
    if (!newReminder.contractId) { toast.error('Select a contract'); return }
    const res = await fetch('/api/reminders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newReminder),
    })
    if (!res.ok) { toast.error('Failed to create reminder'); return }
    toast.success('Reminder created')
    setShowForm(false)
    router.refresh()
  }

  const handleSend = async (reminderId: string) => {
    setSending(reminderId)
    try {
      const res = await fetch('/api/reminders/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reminderId }),
      })
      const json = await res.json()
      if (json.data?.sent) toast.success('Reminder sent successfully')
      else toast.error('Send failed: ' + (json.data?.error ?? 'Unknown'))
      router.refresh()
    } finally { setSending(null) }
  }

  return (
    <div className="space-y-6">
      <div className="page-header">
        <div>
          <h1 className="page-title">Rent Reminders</h1>
          <p className="page-subtitle">{reminders.length} reminder{reminders.length !== 1 ? 's' : ''} configured</p>
        </div>
        <Button onClick={() => setShowForm(!showForm)}>
          <Plus className="w-4 h-4" /> Add Reminder
        </Button>
      </div>

      {showForm && (
        <Card>
          <CardHeader className="pb-3"><CardTitle className="text-base">New Reminder</CardTitle></CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2 space-y-1.5">
                <label className="text-sm font-medium">Contract</label>
                <Select onValueChange={(v) => setNewReminder((r) => ({ ...r, contractId: v }))}>
                  <SelectTrigger><SelectValue placeholder="Select contract" /></SelectTrigger>
                  <SelectContent>
                    {contracts.map((c) => (
                      <SelectItem key={c.id} value={c.id}>
                        {c.tenant.name} — Unit {c.unit.unitNumber} at {c.unit.property.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <Input
                label="Days before due date"
                type="number"
                min="1"
                max="30"
                value={newReminder.daysBeforeDue}
                onChange={(e) => setNewReminder((r) => ({ ...r, daysBeforeDue: parseInt(e.target.value) || 3 }))}
              />
              <Input
                label="Specific reminder date (optional)"
                type="date"
                value={newReminder.reminderDate}
                onChange={(e) => setNewReminder((r) => ({ ...r, reminderDate: e.target.value }))}
              />
              <div className="sm:col-span-2">
                <Input
                  label="Custom message (optional)"
                  value={newReminder.message}
                  onChange={(e) => setNewReminder((r) => ({ ...r, message: e.target.value }))}
                  placeholder="Leave empty to use default Ejar payment reminder"
                />
              </div>
            </div>
            <div className="flex gap-2 mt-4">
              <Button onClick={handleCreate}>Create Reminder</Button>
              <Button variant="outline" onClick={() => setShowForm(false)}>Cancel</Button>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="space-y-3">
        {reminders.map((r) => (
          <div key={r.id} className="rounded-xl border bg-card p-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <Bell className="w-4 h-4 text-primary shrink-0" />
                  <p className="font-medium text-sm">{r.contract.tenant.name}</p>
                  <Badge variant={r.status === 'ACTIVE' ? 'success' : r.status === 'SENT' ? 'info' : 'secondary'}>
                    {r.status}
                  </Badge>
                </div>
                <p className="text-xs text-muted-foreground mt-0.5 ml-6">
                  {r.contract.unit.property.name} — Unit {r.contract.unit.unitNumber} · {r.contract.tenant.phone}
                </p>
                <p className="text-xs text-muted-foreground mt-1 ml-6 flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  {r.daysBeforeDue} days before due · Contract ends {formatDate(r.contract.endDate)}
                </p>
                {r.history[0] && (
                  <p className="text-xs text-muted-foreground mt-0.5 ml-6">
                    Last sent: {formatDateTime(r.history[0].sentAt)}
                  </p>
                )}
              </div>
              <Button
                size="sm"
                variant="outline"
                onClick={() => handleSend(r.id)}
                loading={sending === r.id}
              >
                <Send className="w-3.5 h-3.5" /> Send Now
              </Button>
            </div>
          </div>
        ))}

        {reminders.length === 0 && (
          <div className="text-center py-12 text-muted-foreground">
            <Bell className="w-10 h-10 mx-auto mb-3 opacity-30" />
            <p className="text-sm">No reminders set up yet.</p>
          </div>
        )}
      </div>
    </div>
  )
}
