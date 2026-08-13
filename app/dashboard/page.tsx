'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabaseClient'
import Link from 'next/link'
import { 
  Users, 
  UserPlus, 
  TrendingUp, 
  Clock, 
  LogOut,
  LayoutDashboard,
  FileText,
  Settings,
  Bell,
  Menu,
  X,
  Zap,
  Target,
  BarChart3,
  Activity
} from 'lucide-react'
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from 'recharts'
import ActivityFeed from '@/components/ActivityFeed'
import LeadRecovery from '@/components/LeadRecovery'

export default function Dashboard() {
  const [loading, setLoading] = useState(true)
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [stats, setStats] = useState({
    totalLeads: 0,
    newLeads: 0,
    qualifiedLeads: 0,
    tasksDue: 0
  })
  const [recentLeads, setRecentLeads] = useState<any[]>([])
  const [chartData, setChartData] = useState<any[]>([])
  const [stageData, setStageData] = useState<any[]>([])

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!session) {
        window.location.href = '/auth/signin'
      } else {
        fetchStats()
        fetchRecentLeads()
        fetchChartData()
      }
      setLoading(false)
    })
  }, [])

  async function fetchStats() {
    const { data: allLeads } = await supabase
      .from('leads')
      .select('pipeline_stage, created_at')

    if (allLeads) {
      const total = allLeads.length
      const newLeads = allLeads.filter(l => l.pipeline_stage === 'new').length
      const qualified = allLeads.filter(l => l.pipeline_stage === 'qualified').length
      
      setStats({
        totalLeads: total,
        newLeads: newLeads,
        qualifiedLeads: qualified,
        tasksDue: 0
      })

      const stages = ['new', 'contacted', 'qualified', 'proposal', 'negotiation', 'won', 'lost']
      const stageCounts = stages.map(stage => ({
        name: stage.charAt(0).toUpperCase() + stage.slice(1),
        value: allLeads.filter(l => l.pipeline_stage === stage).length
      }))
      setStageData(stageCounts.filter(s => s.value > 0))
    }
  }

  async function fetchRecentLeads() {
    const { data } = await supabase
      .from('leads')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(5)
    
    if (data) setRecentLeads(data)
  }

  async function fetchChartData() {
    const { data } = await supabase
      .from('leads')
      .select('created_at, pipeline_stage')

    if (data) {
      const grouped: any = {}
      data.forEach(lead => {
        const date = new Date(lead.created_at).toLocaleDateString()
        if (!grouped[date]) grouped[date] = { date, leads: 0 }
        grouped[date].leads += 1
      })
      
      const chartData = Object.values(grouped).slice(-7)
      setChartData(chartData)
    }
  }

  const handleLogout = async () => {
    await supabase.auth.signOut()
    window.location.href = '/auth/signin'
  }

  const COLORS = ['#4f46e5', '#7c3aed', '#ec4899', '#10b981', '#f59e0b', '#ef4444']

  if (loading) return (
    <div className="flex items-center justify-center min-h-screen epic-bg">
      <div className="text-center relative z-10">
        <div className="animate-spin rounded-full h-20 w-20 border-4 border-indigo-500/30 border-t-indigo-500 mx-auto"></div>
        <p className="mt-4 text-white/50 font-medium animate-pulse">Loading dashboard...</p>
      </div>
    </div>
  )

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

      {/* Mobile menu button */}
      <div className="lg:hidden fixed top-4 left-4 z-50">
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="p-2.5 rounded-xl glass-epic text-white/80 hover:text-white transition-all"
        >
          {sidebarOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {/* Sidebar */}
      <div className={`fixed top-0 left-0 h-full w-72 glass-epic border-r border-white/10 transform transition-all duration-500 z-40 ${
        sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
      }`}>
        <div className="p-6">
          <div className="flex items-center gap-3 mb-10">
            <div className="h-12 w-12 rounded-2xl gradient-brand flex items-center justify-center shadow-2xl shadow-indigo-500/30 animate-pulse-glow">
              <span className="text-white font-bold text-2xl">R</span>
            </div>
            <div>
              <h1 className="text-xl font-bold text-white">RevenueOS</h1>
              <p className="text-xs text-white/40">AI Revenue Platform</p>
            </div>
          </div>

          <nav className="space-y-2">
            <Link href="/dashboard" className="flex items-center gap-3 px-4 py-3 rounded-xl gradient-brand text-white shadow-lg shadow-indigo-500/25 transition-all hover:shadow-indigo-500/40">
              <LayoutDashboard className="h-5 w-5" />
              <span className="font-medium">Dashboard</span>
            </Link>
            <Link href="/dashboard/leads" className="flex items-center gap-3 px-4 py-3 rounded-xl text-white/70 hover:bg-white/5 hover:text-white transition-all">
              <FileText className="h-5 w-5" />
              <span className="font-medium">Leads</span>
            </Link>
            <div className="flex items-center gap-3 px-4 py-3 rounded-xl text-white/30 cursor-not-allowed">
              <Users className="h-5 w-5" />
              <span className="font-medium">Team</span>
              <span className="ml-auto text-xs bg-white/5 px-2 py-0.5 rounded-full">Soon</span>
            </div>
            <div className="flex items-center gap-3 px-4 py-3 rounded-xl text-white/30 cursor-not-allowed">
              <Settings className="h-5 w-5" />
              <span className="font-medium">Settings</span>
              <span className="ml-auto text-xs bg-white/5 px-2 py-0.5 rounded-full">Soon</span>
            </div>
          </nav>

          <div className="absolute bottom-6 left-6 right-6">
            <button
              onClick={handleLogout}
              className="flex items-center gap-3 w-full px-4 py-3 rounded-xl text-red-400 hover:bg-red-500/10 transition-all"
            >
              <LogOut className="h-5 w-5" />
              <span className="font-medium">Logout</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main content */}
      <div className="lg:ml-72 p-6 lg:p-8 relative z-10">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8 animate-in slide-in-from-top">
          <div>
            <h1 className="text-4xl font-bold text-white shimmer-text">Dashboard</h1>
            <p className="text-white/50 mt-1">Welcome back! Here's what's happening with your leads.</p>
          </div>
          <div className="flex items-center gap-3">
            <button className="p-2.5 rounded-xl glass-epic hover:bg-white/10 transition-all relative animate-breathe">
              <Bell className="h-5 w-5 text-white/70" />
              <span className="absolute -top-1 -right-1 h-5 w-5 bg-gradient-to-r from-red-500 to-pink-500 text-white text-[10px] rounded-full flex items-center justify-center font-bold shadow-lg shadow-red-500/30">3</span>
            </button>
            <div className="h-11 w-11 rounded-full gradient-brand flex items-center justify-center text-white font-semibold text-lg shadow-2xl shadow-indigo-500/30 animate-float">
              JD
            </div>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="glass-card rounded-2xl p-6 stat-card-ultimate animate-in slide-in-from-bottom delay-100">
            <div className="flex items-center justify-between mb-3">
              <p className="text-sm font-medium text-white/50">Total Leads</p>
              <div className="h-12 w-12 rounded-xl gradient-brand flex items-center justify-center shadow-lg shadow-indigo-500/30 stat-icon">
                <Users className="h-6 w-6 text-white" />
              </div>
            </div>
            <p className="text-3xl font-bold text-white">{stats.totalLeads}</p>
            <p className="text-xs text-white/30 mt-1">All time leads</p>
          </div>

          <div className="glass-card rounded-2xl p-6 stat-card-ultimate animate-in slide-in-from-bottom delay-200">
            <div className="flex items-center justify-between mb-3">
              <p className="text-sm font-medium text-white/50">New Leads</p>
              <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-emerald-500 to-emerald-600 flex items-center justify-center shadow-lg shadow-emerald-500/30 stat-icon">
                <UserPlus className="h-6 w-6 text-white" />
              </div>
            </div>
            <p className="text-3xl font-bold text-white">{stats.newLeads}</p>
            <p className="text-xs text-white/30 mt-1">Need attention</p>
          </div>

          <div className="glass-card rounded-2xl p-6 stat-card-ultimate animate-in slide-in-from-bottom delay-300">
            <div className="flex items-center justify-between mb-3">
              <p className="text-sm font-medium text-white/50">Qualified</p>
              <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center shadow-lg shadow-purple-500/30 stat-icon">
                <TrendingUp className="h-6 w-6 text-white" />
              </div>
            </div>
            <p className="text-3xl font-bold text-white">{stats.qualifiedLeads}</p>
            <p className="text-xs text-white/30 mt-1">Hot prospects</p>
          </div>

          <div className="glass-card rounded-2xl p-6 stat-card-ultimate animate-in slide-in-from-bottom delay-400">
            <div className="flex items-center justify-between mb-3">
              <p className="text-sm font-medium text-white/50">Tasks Due</p>
              <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-amber-500 to-orange-500 flex items-center justify-center shadow-lg shadow-amber-500/30 stat-icon">
                <Clock className="h-6 w-6 text-white" />
              </div>
            </div>
            <p className="text-3xl font-bold text-white">{stats.tasksDue}</p>
            <p className="text-xs text-white/30 mt-1">Need follow-up</p>
          </div>
        </div>

        {/* Charts Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          <div className="glass-card rounded-2xl p-6 animate-in slide-in-from-bottom delay-500">
            <h3 className="text-white font-semibold mb-4 flex items-center gap-2">
              <Activity className="h-4 w-4 text-indigo-400" />
              Lead Activity (Last 7 Days)
            </h3>
            <div className="h-48">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData.length > 0 ? chartData : [{ date: 'No Data', leads: 0 }]}>
                  <defs>
                    <linearGradient id="colorLeads" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#4f46e5" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="date" stroke="rgba(255,255,255,0.2)" tick={{ fill: 'rgba(255,255,255,0.3)' }} />
                  <YAxis stroke="rgba(255,255,255,0.2)" tick={{ fill: 'rgba(255,255,255,0.3)' }} />
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                  <Tooltip 
                    contentStyle={{ background: 'rgba(0,0,0,0.8)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px' }}
                    labelStyle={{ color: 'white' }}
                  />
                  <Area type="monotone" dataKey="leads" stroke="#4f46e5" fill="url(#colorLeads)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="glass-card rounded-2xl p-6 animate-in slide-in-from-bottom delay-600">
            <h3 className="text-white font-semibold mb-4 flex items-center gap-2">
              <Target className="h-4 w-4 text-purple-400" />
              Pipeline Distribution
            </h3>
            <div className="h-48">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={stageData.length > 0 ? stageData : [{ name: 'No Data', value: 1 }]}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={70}
                    paddingAngle={2}
                    dataKey="value"
                  >
                    {stageData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ background: 'rgba(0,0,0,0.8)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px' }}
                    labelStyle={{ color: 'white' }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Activity Feed & Lead Recovery */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          <div className="glass-card rounded-2xl p-6 animate-in slide-in-from-bottom delay-700">
            <h3 className="text-white font-semibold mb-4 flex items-center gap-2">
              <Activity className="h-4 w-4 text-indigo-400" />
              Recent Activity
            </h3>
            <ActivityFeed />
          </div>

          <div className="glass-card rounded-2xl p-6 animate-in slide-in-from-bottom delay-800">
            <h3 className="text-white font-semibold mb-4 flex items-center gap-2">
              <Zap className="h-4 w-4 text-amber-400" />
              Lead Recovery
            </h3>
            <LeadRecovery />
          </div>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Link href="/dashboard/leads" className="group animate-in slide-in-from-bottom delay-900">
            <div className="glass-card rounded-2xl p-8 cursor-pointer">
              <div className="flex items-start gap-4">
                <div className="h-14 w-14 rounded-xl gradient-brand flex items-center justify-center shadow-lg shadow-indigo-500/30 animate-float">
                  <Zap className="h-7 w-7 text-white" />
                </div>
                <div>
                  <h3 className="text-white text-xl font-bold">View All Leads</h3>
                  <p className="text-white/50 mt-1">Manage and track all your leads in one place</p>
                  <div className="mt-4 inline-flex items-center gap-2 text-indigo-400 font-medium group-hover:gap-3 transition-all">
                    Go to Leads →
                  </div>
                </div>
              </div>
            </div>
          </Link>

          <div className="glass-card rounded-2xl p-8 animate-in slide-in-from-bottom delay-1000">
            <div className="flex items-start gap-4">
              <div className="h-14 w-14 rounded-xl bg-gradient-to-br from-emerald-500 to-emerald-600 flex items-center justify-center shadow-lg shadow-emerald-500/30 animate-float">
                <BarChart3 className="h-7 w-7 text-white" />
              </div>
              <div className="flex-1">
                <h3 className="text-white text-xl font-bold">Quick Stats</h3>
                <div className="space-y-3 mt-3">
                  <div className="flex justify-between items-center border-b border-white/5 pb-2">
                    <span className="text-white/50">Conversion Rate</span>
                    <span className="font-bold text-white">{stats.totalLeads > 0 ? Math.round((stats.qualifiedLeads / stats.totalLeads) * 100) : 0}%</span>
                  </div>
                  <div className="flex justify-between items-center border-b border-white/5 pb-2">
                    <span className="text-white/50">Total Leads</span>
                    <span className="font-bold text-white">{stats.totalLeads}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-white/50">Qualified Leads</span>
                    <span className="font-bold text-white">{stats.qualifiedLeads}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Recent Leads */}
        {recentLeads.length > 0 && (
          <div className="mt-8 glass-card rounded-2xl p-6 animate-in slide-in-from-bottom delay-1100">
            <h3 className="text-white font-semibold mb-4 flex items-center gap-2">
              <Users className="h-4 w-4 text-indigo-400" />
              Recent Leads
            </h3>
            <div className="space-y-3">
              {recentLeads.map((lead, index) => (
                <div key={lead.id} className="flex items-center justify-between p-3 rounded-xl bg-white/5 hover:bg-white/10 transition-all animate-in fade-in-scale" style={{ animationDelay: `${index * 50}ms` }}>
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-full bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center text-white font-bold text-sm">
                      {lead.first_name?.[0]}{lead.last_name?.[0]}
                    </div>
                    <div>
                      <p className="text-white font-medium">{lead.first_name} {lead.last_name}</p>
                      <p className="text-white/40 text-sm">{lead.email || lead.phone}</p>
                    </div>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                    lead.pipeline_stage === 'new' ? 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/20' :
                    lead.pipeline_stage === 'qualified' ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/20' :
                    lead.pipeline_stage === 'won' ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/20' :
                    lead.pipeline_stage === 'lost' ? 'bg-red-500/20 text-red-300 border border-red-500/20' :
                    'bg-white/10 text-white/50 border border-white/5'
                  }`}>
                    {lead.pipeline_stage.charAt(0).toUpperCase() + lead.pipeline_stage.slice(1)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Footer */}
        <div className="mt-8 text-center text-sm text-white/10">
          RevenueOS AI — Turn every conversation into revenue
        </div>
      </div>
    </div>
  )
}