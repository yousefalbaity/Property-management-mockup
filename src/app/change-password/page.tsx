'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useRouter } from 'next/navigation'
import { Building2, Eye, EyeOff, Lock } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { changePasswordSchema, type ChangePasswordInput } from '@/lib/validations/auth'
import toast from 'react-hot-toast'

export default function ChangePasswordPage() {
  const router = useRouter()
  const [showCurrent, setShowCurrent] = useState(false)
  const [showNew, setShowNew] = useState(false)
  const [loading, setLoading] = useState(false)

  const { register, handleSubmit, formState: { errors } } = useForm<ChangePasswordInput>({
    resolver: zodResolver(changePasswordSchema),
  })

  const onSubmit = async (data: ChangePasswordInput) => {
    setLoading(true)
    try {
      const res = await fetch('/api/users/change-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })
      const json = await res.json()
      if (!res.ok) {
        toast.error(json.error ?? 'Failed to change password')
        return
      }
      toast.success('Password changed successfully')
      router.push('/dashboard')
      router.refresh()
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-background">
      <div className="w-full max-w-sm space-y-8">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center">
            <Building2 className="w-6 h-6 text-white" />
          </div>
          <div>
            <p className="font-bold text-lg leading-tight">Albaity</p>
            <p className="text-muted-foreground text-xs">Property Management</p>
          </div>
        </div>

        <div>
          <h2 className="text-2xl font-bold">Change your password</h2>
          <p className="text-muted-foreground mt-1 text-sm">
            You need to set a new password before continuing.
          </p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {[
            { name: 'currentPassword' as const, label: 'Current Password', show: showCurrent, toggle: () => setShowCurrent(!showCurrent) },
            { name: 'newPassword' as const, label: 'New Password', show: showNew, toggle: () => setShowNew(!showNew) },
            { name: 'confirmPassword' as const, label: 'Confirm New Password', show: showNew, toggle: () => setShowNew(!showNew) },
          ].map(({ name, label, show, toggle }) => (
            <div key={name} className="space-y-1.5">
              <label className="text-sm font-medium">{label}</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <input
                  {...register(name)}
                  type={show ? 'text' : 'password'}
                  className="flex h-9 w-full rounded-lg border border-input bg-background pl-9 pr-10 py-1 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                />
                <button type="button" onClick={toggle} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                  {show ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {errors[name] && <p className="text-xs text-destructive">{errors[name]?.message}</p>}
            </div>
          ))}

          <div className="text-xs text-muted-foreground space-y-1 bg-muted rounded-lg p-3">
            <p className="font-medium">Password requirements:</p>
            <ul className="space-y-0.5 list-disc list-inside">
              <li>At least 8 characters</li>
              <li>At least one uppercase letter</li>
              <li>At least one number</li>
            </ul>
          </div>

          <Button type="submit" className="w-full" size="lg" loading={loading}>
            Update Password
          </Button>
        </form>
      </div>
    </div>
  )
}
