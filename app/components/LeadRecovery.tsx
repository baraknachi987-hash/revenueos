'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabaseClient'
import { formatDistanceToNow } from 'date-fns'
import { AlertTriangle, ArrowRight } from 'lucide-react'

export default function LeadRecovery() {
  const [neglectedLeads, setNeglectedLeads] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchNeglectedLeads()
  }, [])

  async function fetchNeglectedLeads() {
    const twoDaysAgo = new Date()
    twoDaysAgo.setDate(twoDaysAgo.getDate() - 2)

    const { data, error } = await supabase
      .from('leads')
      .select('*')
      .in('pipeline_stage', ['new', 'contacted'])
      .gte('lead_score', 30)
      .lt('last_contacted_at', twoDaysAgo.toISOString())
      .order('lead_score', { ascending: false })
      .limit(10)

    if (data) setNeglectedLeads(data)
    setLoading(false)
  }

  async function recoverLead(id: string) {
    const { error } = await supabase
      .from('leads')
      .update({ pipeline_stage: 'contacted', last_contacted_at: new Date().toISOString() })
      .eq('id', id)

    if (!error) {
      setNeglectedLeads(neglectedLeads.filter(l => l.id !== id))
      alert('Lead marked as contacted! Follow up now.')
    }
  }

  if (loading) return <div className="animate-pulse text-white/20">Checking for neglected leads...</div>

  if (neglectedLeads.length === 0) {
    return (
      <div className="flex items-center gap-3 text-emerald-400/60">
        <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></div>
        <span className="text-sm">All leads are being followed up!</span>
      </div>
    )
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2 text-amber-400">
          <AlertTriangle className="h-5 w-5 animate-pulse" />
          <span className="font-semibold">{neglectedLeads.length} leads need recovery!</span>
        </div>
      </div>

      <div className="space-y-2">
        {neglectedLeads.map((lead) => (
          <div key={lead.id} className="flex items-center justify-between p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 hover:bg-amber-500/15 transition-all group">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-full bg-gradient-to-br from-amber-500 to-orange-500 flex items-center justify-center text-white font-bold text-sm">
                {lead.first_name?.[0]}{lead.last_name?.[0]}
              </div>
              <div>
                <p className="text-white font-medium">{lead.first_name} {lead.last_name}</p>
                <div className="flex items-center gap-3 text-xs text-white/40">
                  <span>Score: <span className="text-amber-400 font-bold">{lead.lead_score}%</span></span>
                  <span>•</span>
                  <span>Last contact: {lead.last_contacted_at ? formatDistanceToNow(new Date(lead.last_contacted_at)) : 'Never'}</span>
                </div>
              </div>
            </div>
            <button
              onClick={() => recoverLead(lead.id)}
              className="px-4 py-1.5 bg-gradient-to-r from-emerald-500 to-emerald-600 text-white text-sm rounded-lg hover:scale-105 transition-all flex items-center gap-1"
            >
              Recover <ArrowRight className="h-3 w-3" />
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}