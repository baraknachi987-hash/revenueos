'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabaseClient'
import { 
  Plus, 
  Trash2, 
  Mail,
  Phone,
  Users,
  X,
  Search,
  Filter,
  Sparkles
} from 'lucide-react'
// ✅ Now using @/components/ (mapped to ./app/components)
import LeadModal from '@/components/LeadModal'

export default function LeadsPage() {
  const [leads, setLeads] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [showAddForm, setShowAddForm] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedLead, setSelectedLead] = useState<any>(null)

  const [formData, setFormData] = useState({
    first_name: '',
    last_name: '',
    email: '',
    phone: '',
    source: 'website',
    product_interest: '',
    budget: '',
    location: '',
    pipeline_stage: 'new'
  })

  useEffect(() => {
    fetchLeads()
  }, [])

  async function fetchLeads() {
    const { data, error } = await supabase
      .from('leads')
      .select('*')
      .order('created_at', { ascending: false })

    if (error) {
      console.error('Error fetching leads:', error)
    } else {
      setLeads(data || [])
    }
    setLoading(false)
  }

  function handleChange(e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      alert('Please login first')
      return
    }

    const { data: orgId, error: orgError } = await supabase
      .rpc('get_current_user_org_id')

    if (orgError || !orgId) {
      alert('Could not find your organization. Please contact support.')
      return
    }

    let score = 0
    let scoreReasons = []

    if (formData.product_interest) {
      score += 20
      scoreReasons.push('Product interest (+20)')
    }
    if (formData.budget) {
      score += 20
      scoreReasons.push('Budget provided (+20)')
    }
    if (formData.email) {
      score += 10
      scoreReasons.push('Email provided (+10)')
    }
    if (formData.phone) {
      score += 10
      scoreReasons.push('Phone provided (+10)')
    }
    if (formData.location) {
      score += 10
      scoreReasons.push('Location provided (+10)')
    }

    const leadData = {
      ...formData,
      budget: formData.budget ? parseInt(formData.budget) : null,
      lead_score: score,
      score_reasoning: scoreReasons.join(', ') || 'No scoring criteria met',
      organization_id: orgId,
      assigned_to: user.id,
      last_contacted_at: new Date().toISOString()
    }

    const { error } = await supabase
      .from('leads')
      .insert([leadData])

    if (error) {
      alert('Error adding lead: ' + error.message)
    } else {
      alert('Lead added successfully!')
      setFormData({
        first_name: '',
        last_name: '',
        email: '',
        phone: '',
        source: 'website',
        product_interest: '',
        budget: '',
        location: '',
        pipeline_stage: 'new'
      })
      setShowAddForm(false)
      fetchLeads()
    }
  }

  async function deleteLead(id: string) {
    if (!confirm('Are you sure you want to delete this lead?')) return

    const { error } = await supabase
      .from('leads')
      .delete()
      .eq('id', id)

    if (error) {
      alert('Error deleting lead: ' + error.message)
    } else {
      fetchLeads()
    }
  }

  async function updateStage(id: string, newStage: string) {
    const { error } = await supabase
      .from('leads')
      .update({ 
        pipeline_stage: newStage,
        last_contacted_at: new Date().toISOString()
      })
      .eq('id', id)

    if (error) {
      alert('Error updating stage: ' + error.message)
    } else {
      fetchLeads()
    }
  }

  const filteredLeads = leads.filter(lead => {
    const search = searchTerm.toLowerCase()
    return (
      (lead.first_name?.toLowerCase() || '').includes(search) ||
      (lead.last_name?.toLowerCase() || '').includes(search) ||
      (lead.email?.toLowerCase() || '').includes(search) ||
      (lead.phone || '').includes(search)
    )
  })

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen epic-bg">
        <div className="text-center relative z-10">
          <div className="animate-spin rounded-full h-16 w-16 border-2 border-indigo-500/50 border-t-indigo-500 mx-auto"></div>
          <p className="mt-4 text-white/70 font-medium">Loading leads...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen epic-bg relative">
      {/* Floating particles */}
      <div className="particles">
        <div className="particle"></div>
        <div className="particle"></div>
        <div className="particle"></div>
        <div className="particle"></div>
        <div className="particle"></div>
      </div>

      <div className="p-6 lg:p-8 relative z-10">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8 animate-in slide-in-from-top">
          <div>
            <h1 className="text-4xl font-bold text-white shimmer-text">Leads</h1>
            <p className="text-white/50 mt-1">Manage and track all your leads</p>
          </div>
          <button
            onClick={() => setShowAddForm(!showAddForm)}
            className="px-6 py-3 gradient-brand text-white rounded-2xl shadow-lg shadow-indigo-500/25 hover:shadow-indigo-500/40 transition-all hover:scale-[1.02] flex items-center gap-2 font-medium"
          >
            {showAddForm ? <X className="h-5 w-5" /> : <Plus className="h-5 w-5" />}
            {showAddForm ? 'Cancel' : 'Add Lead'}
          </button>
        </div>

        {/* Search Bar */}
        <div className="mb-6 animate-in slide-in-from-bottom delay-100">
          <div className="glass-card rounded-2xl p-1 flex items-center gap-2">
            <Search className="h-5 w-5 text-white/30 ml-3" />
            <input
              type="text"
              placeholder="Search leads by name, email, or phone..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="flex-1 bg-transparent text-white placeholder-white/20 py-2.5 px-2 focus:outline-none"
            />
            <button className="px-4 py-2 text-white/30 hover:text-white transition-all flex items-center gap-2">
              <Filter className="h-4 w-4" /> <span className="text-sm">Filter</span>
            </button>
          </div>
        </div>

        {/* Add Lead Form */}
        {showAddForm && (
          <div className="glass-card rounded-2xl p-8 mb-8 animate-in slide-in-from-top border border-white/10">
            <h2 className="text-xl font-semibold text-white mb-4">Add New Lead</h2>
            <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-white/50 mb-1">First Name *</label>
                <input
                  type="text"
                  name="first_name"
                  required
                  value={formData.first_name}
                  onChange={handleChange}
                  className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white placeholder-white/20 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                  placeholder="John"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-white/50 mb-1">Last Name</label>
                <input
                  type="text"
                  name="last_name"
                  value={formData.last_name}
                  onChange={handleChange}
                  className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white placeholder-white/20 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                  placeholder="Doe"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-white/50 mb-1">Email</label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white placeholder-white/20 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                  placeholder="john@example.com"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-white/50 mb-1">Phone</label>
                <input
                  type="text"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white placeholder-white/20 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                  placeholder="+254 700 000 000"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-white/50 mb-1">Source</label>
                <select
                  name="source"
                  value={formData.source}
                  onChange={handleChange}
                  className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                >
                  <option value="website">🌐 Website</option>
                  <option value="whatsapp">💬 WhatsApp</option>
                  <option value="instagram">📸 Instagram</option>
                  <option value="facebook">📘 Facebook</option>
                  <option value="email">📧 Email</option>
                  <option value="phone">📞 Phone</option>
                  <option value="walk-in">🚶 Walk-in</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-white/50 mb-1">Product/Service</label>
                <input
                  type="text"
                  name="product_interest"
                  value={formData.product_interest}
                  onChange={handleChange}
                  className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white placeholder-white/20 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                  placeholder="What are they interested in?"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-white/50 mb-1">Budget (KES)</label>
                <input
                  type="number"
                  name="budget"
                  value={formData.budget}
                  onChange={handleChange}
                  className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white placeholder-white/20 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                  placeholder="5000000"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-white/50 mb-1">Location</label>
                <input
                  type="text"
                  name="location"
                  value={formData.location}
                  onChange={handleChange}
                  className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white placeholder-white/20 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                  placeholder="Nairobi"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-white/50 mb-1">Pipeline Stage</label>
                <select
                  name="pipeline_stage"
                  value={formData.pipeline_stage}
                  onChange={handleChange}
                  className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                >
                  <option value="new">🆕 New</option>
                  <option value="contacted">📞 Contacted</option>
                  <option value="qualified">⭐ Qualified</option>
                  <option value="proposal">📝 Proposal</option>
                  <option value="negotiation">🤝 Negotiation</option>
                  <option value="won">🏆 Won</option>
                  <option value="lost">❌ Lost</option>
                </select>
              </div>
              <div className="md:col-span-2">
                <button
                  type="submit"
                  className="w-full px-6 py-3 bg-gradient-to-r from-emerald-500 to-emerald-600 text-white rounded-2xl shadow-lg shadow-emerald-500/25 hover:shadow-emerald-500/40 transition-all hover:scale-[1.02] font-medium"
                >
                  Save Lead
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Leads Table */}
        {filteredLeads.length === 0 ? (
          <div className="glass-card rounded-2xl p-16 text-center border border-white/5">
            <Users className="h-16 w-16 text-white/10 mx-auto mb-4" />
            <p className="text-white/40 text-lg">No leads found</p>
            <p className="text-white/20 text-sm">Click "Add Lead" to get started!</p>
          </div>
        ) : (
          <div className="glass-card rounded-2xl overflow-hidden border border-white/5">
            <div className="overflow-x-auto">
              <table className="w-full table-ultimate">
                <thead>
                  <tr>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-white/40 uppercase tracking-wider">Name</th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-white/40 uppercase tracking-wider">Contact</th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-white/40 uppercase tracking-wider">Source</th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-white/40 uppercase tracking-wider">Interest</th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-white/40 uppercase tracking-wider">Score</th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-white/40 uppercase tracking-wider">Stage</th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-white/40 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredLeads.map((lead, index) => (
                    <tr 
                      key={lead.id} 
                      className="border-b border-white/5 hover:bg-white/5 transition-all duration-300 animate-in fade-in-scale cursor-pointer group"
                      onClick={() => setSelectedLead(lead)}
                      style={{ animationDelay: `${index * 30}ms` }}
                    >
                      <td className="px-6 py-4 font-medium text-white">
                        <div className="flex items-center gap-2">
                          <div className="h-8 w-8 rounded-full bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center text-white text-xs font-bold">
                            {lead.first_name?.[0]}{lead.last_name?.[0]}
                          </div>
                          {lead.first_name} {lead.last_name}
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm">
                        {lead.email && <div className="flex items-center gap-1 text-white/50"><Mail className="h-3 w-3" /> {lead.email}</div>}
                        {lead.phone && <div className="flex items-center gap-1 text-white/30 text-xs"><Phone className="h-3 w-3" /> {lead.phone}</div>}
                      </td>
                      <td className="px-6 py-4 text-sm">
                        <span className="capitalize px-3 py-1 bg-white/5 rounded-full text-xs font-medium text-white/50 border border-white/5">
                          {lead.source}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm text-white/50">{lead.product_interest || '-'}</td>
                      <td className="px-6 py-4">
                        <span className={`px-3 py-1.5 rounded-full text-sm font-bold ${
                          lead.lead_score >= 70 ? 'bg-gradient-to-r from-emerald-500/30 to-emerald-600/30 text-emerald-300 border border-emerald-500/20' :
                          lead.lead_score >= 40 ? 'bg-gradient-to-r from-amber-500/30 to-amber-600/30 text-amber-300 border border-amber-500/20' :
                          'bg-white/5 text-white/30 border border-white/5'
                        }`}>
                          {lead.lead_score}%
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <select
                          value={lead.pipeline_stage}
                          onChange={(e) => {
                            e.stopPropagation()
                            updateStage(lead.id, e.target.value)
                          }}
                          onClick={(e) => e.stopPropagation()}
                          className="px-3 py-1.5 text-sm rounded-lg bg-white/5 border border-white/10 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                        >
                          <option value="new">🆕 New</option>
                          <option value="contacted">📞 Contacted</option>
                          <option value="qualified">⭐ Qualified</option>
                          <option value="proposal">📝 Proposal</option>
                          <option value="negotiation">🤝 Negotiation</option>
                          <option value="won">🏆 Won</option>
                          <option value="lost">❌ Lost</option>
                        </select>
                      </td>
                      <td className="px-6 py-4">
                        <button
                          onClick={(e) => {
                            e.stopPropagation()
                            deleteLead(lead.id)
                          }}
                          className="p-2 text-red-400/30 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-all"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="px-6 py-4 border-t border-white/5 bg-white/5 flex justify-between items-center">
              <p className="text-sm text-white/30">Total leads: <span className="font-semibold text-white/50">{filteredLeads.length}</span></p>
              <p className="text-sm text-white/20 flex items-center gap-1">
                <Sparkles className="h-3 w-3" />
                {filteredLeads.filter(l => l.lead_score >= 70).length} hot leads
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Lead Modal */}
      {selectedLead && (
        <LeadModal lead={selectedLead} onClose={() => setSelectedLead(null)} />
      )}
    </div>
  )
}