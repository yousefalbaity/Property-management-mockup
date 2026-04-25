'use client'

import { useState } from 'react'
import { Users, Tag, Plus, Trash2, Pencil, UserPlus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import toast from 'react-hot-toast'
import { useRouter } from 'next/navigation'
import { formatDate } from '@/lib/utils'

export function SettingsClient({ user, users, categories }: { user: any; users: any[]; categories: any[] }) {
  const router = useRouter()
  const [newCategory, setNewCategory] = useState('')
  const [addingCategory, setAddingCategory] = useState(false)
  const [newUser, setNewUser] = useState({ name: '', email: '', username: '', role: 'STAFF' })
  const [addingUser, setAddingUser] = useState(false)
  const [showUserForm, setShowUserForm] = useState(false)

  const handleAddCategory = async () => {
    if (!newCategory.trim()) return
    setAddingCategory(true)
    try {
      const res = await fetch('/api/categories', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: newCategory.trim() }),
      })
      const json = await res.json()
      if (!res.ok) { toast.error(json.error ?? 'Failed'); return }
      toast.success('Category added')
      setNewCategory('')
      router.refresh()
    } finally { setAddingCategory(false) }
  }

  const handleAddUser = async () => {
    setAddingUser(true)
    try {
      const res = await fetch('/api/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newUser),
      })
      const json = await res.json()
      if (!res.ok) { toast.error(json.error ?? 'Failed'); return }
      toast.success(`User created! Temp password: ${json.data.tempPassword}`, { duration: 10000 })
      setNewUser({ name: '', email: '', username: '', role: 'STAFF' })
      setShowUserForm(false)
      router.refresh()
    } finally { setAddingUser(false) }
  }

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="page-header">
        <div>
          <h1 className="page-title">Settings</h1>
          <p className="page-subtitle">Manage users, categories, and system configuration</p>
        </div>
      </div>

      <Tabs defaultValue="users">
        <TabsList>
          <TabsTrigger value="users">Users</TabsTrigger>
          <TabsTrigger value="categories">Maintenance Categories</TabsTrigger>
          <TabsTrigger value="profile">My Profile</TabsTrigger>
        </TabsList>

        <TabsContent value="users">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-3">
              <CardTitle className="text-base">System Users</CardTitle>
              <Button size="sm" onClick={() => setShowUserForm(!showUserForm)}>
                <UserPlus className="w-4 h-4" /> Add User
              </Button>
            </CardHeader>
            <CardContent className="space-y-4">
              {showUserForm && (
                <div className="rounded-xl border p-4 bg-muted/30 space-y-3">
                  <p className="text-sm font-medium">New User</p>
                  <div className="grid grid-cols-2 gap-3">
                    <Input placeholder="Full Name" value={newUser.name} onChange={(e) => setNewUser((u) => ({ ...u, name: e.target.value }))} />
                    <Input placeholder="Email" type="email" value={newUser.email} onChange={(e) => setNewUser((u) => ({ ...u, email: e.target.value }))} />
                    <Input placeholder="Username" value={newUser.username} onChange={(e) => setNewUser((u) => ({ ...u, username: e.target.value }))} />
                    <Select defaultValue="STAFF" onValueChange={(v) => setNewUser((u) => ({ ...u, role: v }))}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="ADMIN">Admin</SelectItem>
                        <SelectItem value="STAFF">Staff</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="flex gap-2">
                    <Button size="sm" onClick={handleAddUser} loading={addingUser}>Create User</Button>
                    <Button size="sm" variant="outline" onClick={() => setShowUserForm(false)}>Cancel</Button>
                  </div>
                </div>
              )}

              <div className="rounded-xl border overflow-hidden">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-muted/50 border-b">
                      <th className="px-4 py-2 text-left text-xs font-medium text-muted-foreground">User</th>
                      <th className="px-4 py-2 text-left text-xs font-medium text-muted-foreground">Username</th>
                      <th className="px-4 py-2 text-left text-xs font-medium text-muted-foreground">Role</th>
                      <th className="px-4 py-2 text-left text-xs font-medium text-muted-foreground">Status</th>
                      <th className="px-4 py-2 text-left text-xs font-medium text-muted-foreground">Added</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {users.map((u) => (
                      <tr key={u.id}>
                        <td className="px-4 py-3">
                          <div>
                            <p className="font-medium">{u.name}</p>
                            <p className="text-xs text-muted-foreground">{u.email}</p>
                          </div>
                        </td>
                        <td className="px-4 py-3 font-mono text-xs">{u.username}</td>
                        <td className="px-4 py-3">
                          <Badge variant={u.role === 'ADMIN' ? 'default' : u.role === 'STAFF' ? 'secondary' : 'info'}>
                            {u.role}
                          </Badge>
                        </td>
                        <td className="px-4 py-3">
                          <Badge variant={u.isActive ? 'success' : 'outline'}>{u.isActive ? 'Active' : 'Inactive'}</Badge>
                        </td>
                        <td className="px-4 py-3 text-muted-foreground text-xs">{formatDate(u.createdAt)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="categories">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Maintenance Categories</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex gap-2">
                <Input
                  placeholder="Category name (e.g. Plumbing, Electrical...)"
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleAddCategory()}
                />
                <Button onClick={handleAddCategory} loading={addingCategory}>
                  <Plus className="w-4 h-4" /> Add
                </Button>
              </div>
              <div className="flex flex-wrap gap-2">
                {categories.map((c) => (
                  <div key={c.id} className="flex items-center gap-1.5 bg-muted rounded-full px-3 py-1.5">
                    <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: c.color }} />
                    <span className="text-sm font-medium">{c.name}</span>
                    <Badge variant={c.isActive ? 'success' : 'outline'} className="text-[10px] py-0">
                      {c.isActive ? 'Active' : 'Off'}
                    </Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="profile">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">My Profile</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2 text-sm">
                <p><span className="text-muted-foreground">Name:</span> <strong>{user?.name}</strong></p>
                <p><span className="text-muted-foreground">Email:</span> <strong>{user?.email}</strong></p>
                <p><span className="text-muted-foreground">Username:</span> <strong className="font-mono">{user?.username}</strong></p>
                <p><span className="text-muted-foreground">Role:</span> <Badge variant="default">{user?.role}</Badge></p>
              </div>
              <Button variant="outline" size="sm" className="mt-4" asChild>
                <a href="/change-password">Change Password</a>
              </Button>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
