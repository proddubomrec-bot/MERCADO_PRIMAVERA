import { useEffect, useState, type ReactNode } from 'react'
import { Navigate } from 'react-router-dom'
import { supabase } from '../config/supabase'
import type { Role } from '../types'

function isRole(value: unknown): value is Role {
  return value === 'customer' || value === 'merchant' || value === 'administrator'
}

export function ProtectedRoute({ allowedRoles, children }: { allowedRoles: Role[]; children: ReactNode }) {
  const [role, setRole] = useState<Role | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true
    async function loadRole() {
      if (!supabase) {
        setLoading(false)
        return
      }
      const { data: userData, error: userError } = await supabase.auth.getUser()
      if (userError || !userData.user) {
        if (active) setLoading(false)
        return
      }
      const { data, error } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', userData.user.id)
        .single()
      if (!error && active && isRole(data.role)) setRole(data.role)
      if (active) setLoading(false)
    }
    void loadRole()
    return () => { active = false }
  }, [])

  if (loading) return <p className="p-6 text-center text-sm text-[#777777]">Verificando acesso...</p>
  if (!role) return <Navigate to="/login" replace />
  if (!allowedRoles.includes(role)) return <Navigate to="/" replace />
  return children
}
