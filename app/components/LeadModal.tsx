'use client'

import { X, Mail, Phone, MapPin, DollarSign, Tag, Calendar, User } from 'lucide-react'

interface LeadModalProps {
  lead: any
  onClose: () => void
}

export default function LeadModal({ lead, onClose }: LeadModalProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md animate-in fade-in-scale">
      <div className="glass-card rounded-2xl p-8 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-start mb-6">
          <div>
            <h2 className="text-2xl font-bold text-white">
              {lead.first_name} {lead.last_name}
            </h2>
            <p className="text-white/40 text-sm">Lead details</p>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-white/10 transition-all"
          >
            <X className="h-5 w-5 text-white/60" />
          </button>
        </div>

        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {lead.email && (
              <div className="flex items-center gap-3 p-3 rounded-xl bg-white/5">
                <Mail className="h-4 w-4 text-indigo-400" />
                <div>
                  <p className="text-white/40 text-xs">Email</p>
                  <p className="text-white">{lead.email}</p>
                </div>
              </div>
            )}
            {lead.phone && (
              <div className="flex items-center gap-3 p-3 rounded-xl bg-white/5">
                <Phone className="h-4 w-4 text-emerald-400" />
                <div>
                  <p className="text-white/40 text-xs">Phone</p>
                  <p className="text-white">{lead.phone}</p>
                </div>
              </div>
            )}
            {lead.location && (
              <div className="flex items-center gap-3 p-3 rounded-xl bg-white/5">
                <MapPin className="h-4 w-4 text-purple-400" />
                <div>
                  <p className="text-white/40 text-xs">Location</p>
                  <p className="text-white">{lead.location}</p>
                </div>
              </div>
            )}
            {lead.budget && (
              <div className="flex items-center gap-3 p-3 rounded-xl bg-white/5">
                <DollarSign className="h-4 w-4 text-amber-400" />
                <div>
                  <p className="text-white/40 text-xs">Budget</p>
                  <p className="text-white">KES {lead.budget.toLocaleString()}</p>
                </div>
              </div>
            )}
          </div>

          <div className="p-4 rounded-xl bg-white/5 border border-white/5">
            <div className="flex items-center gap-2 text-white/40 text-xs mb-2">
              <Tag className="h-3 w-3" />
              Product Interest
            </div>
            <p className="text-white">{lead.product_interest || 'Not specified'}</p>
          </div>

          <div className="p-4 rounded-xl bg-white/5 border border-white/5">
            <div className="flex items-center gap-2 text-white/40 text-xs mb-2">
              <Calendar className="h-3 w-3" />
              Timeline
            </div>
            <div className="flex items-center gap-6 text-sm">
              <div>
                <span className="text-white/40">Created:</span>
                <span className="text-white ml-1">{new Date(lead.created_at).toLocaleDateString()}</span>
              </div>
              {lead.last_contacted_at && (
                <div>
                  <span className="text-white/40">Last Contact:</span>
                  <span className="text-white ml-1">{new Date(lead.last_contacted_at).toLocaleDateString()}</span>
                </div>
              )}
            </div>
          </div>

          <div className="p-4 rounded-xl bg-white/5 border border-white/5">
            <div className="flex items-center gap-2 text-white/40 text-xs mb-2">
              <User className="h-3 w-3" />
              Lead Score
            </div>
            <div className="flex items-center gap-4">
              <div className="flex-1 h-2 rounded-full bg-white/10 overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-1000 ${
                    lead.lead_score >= 70 ? 'bg-gradient-to-r from-emerald-500 to-emerald-600' :
                    lead.lead_score >= 40 ? 'bg-gradient-to-r from-amber-500 to-amber-600' :
                    'bg-gradient-to-r from-gray-500 to-gray-600'
                  }`}
                  style={{ width: `${lead.lead_score}%` }}
                />
              </div>
              <span className="text-white font-bold text-lg">{lead.lead_score}%</span>
            </div>
            {lead.score_reasoning && (
              <p className="text-white/30 text-xs mt-2">{lead.score_reasoning}</p>
            )}
          </div>

          <div className="flex justify-end gap-3 mt-4">
            <button
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-white/5 text-white/60 hover:bg-white/10 transition-all"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}