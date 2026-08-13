'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabaseClient'
import { formatDistanceToNow } from 'date-fns'

export default function ActivityFeed() {
  const [activities, setActivities] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchActivities()
  }, [])

  async function fetchActivities() {
    const { data } = await supabase
      .from('audit_logs')
      .select('*, leads(first_name, last_name), users(full_name)')
      .order('created_at', { ascending: false })
      .limit(10)

    if (data) setActivities(data)
    setLoading(false)
  }

  if (loading) return (
    <div className="space-y-3">
      {[1, 2, 3].map(i => (
        <div key={i} className="animate-pulse flex items-start gap-3">
          <div className="h-10 w-10 rounded-full bg-white/5"></div>
          <div className="flex-1">
            <div className="h-4 w-3/4 rounded bg-white/5"></div>
            <div className="h-3 w-1/4 rounded bg-white/5 mt-2"></div>
          </div>
        </div>
      ))}
    </div>
  )

  if (activities.length === 0) {
    return <p className="text-white/30 text-sm">No recent activity</p>
  }

  const getIcon = (action: string) => {
    switch(action) {
      case 'lead_created': return '➕'
      case 'lead_updated': return '✏️'
      case 'lead_deleted': return '🗑️'
      case 'lead_stage_changed': return '🔄'
      case 'task_created': return '📋'
      default: return '📌'
    }
  }

  return (
    <div className="space-y-3 max-h-80 overflow-y-auto pr-2">
      {activities.map((activity) => (
        <div key={activity.id} className="flex items-start gap-3 p-3 rounded-xl bg-white/5 hover:bg-white/10 transition-all group animate-in slide-in-from-bottom" style={{ animationDuration: '0.3s' }}>
          <div className="text-xl">{getIcon(activity.action)}</div>
          <div className="flex-1 min-w-0">
            <p className="text-white/80 text-sm">
              <span className="text-white font-medium">{activity.users?.full_name || 'System'}</span>
              {' '}
              {activity.action?.replace(/_/g, ' ')}
              {activity.resource_type === 'lead' && activity.leads && (
                <span className="text-white/60">: <span className="text-white">{activity.leads.first_name} {activity.leads.last_name}</span></span>
              )}
            </p>
            <p className="text-white/20 text-xs mt-1">
              {formatDistanceToNow(new Date(activity.created_at), { addSuffix: true })}
            </p>
          </div>
        </div>
      ))}
    </div>
  )
}