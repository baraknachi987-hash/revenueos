'use client'

import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabaseClient'
import Link from 'next/link'

export default function SignUpPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [fullName, setFullName] = useState('')
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) {
        window.location.href = '/dashboard'
      }
    })
  }, [])

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    setMessage('')

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
    })

    if (error) {
      setError(error.message)
      setLoading(false)
      return
    }

    const user = data.user
    if (!user) {
      setError('User creation failed. Please try again.')
      setLoading(false)
      return
    }

    // Get or create organization
    const { data: orgData, error: orgError } = await supabase
      .from('organizations')
      .select('id')
      .eq('slug', 'default')
      .maybeSingle()

    if (orgError || !orgData) {
      const { data: newOrg, error: createOrgError } = await supabase
        .from('organizations')
        .insert({ name: 'Default Organization', slug: 'default' })
        .select('id')
        .single()

      if (createOrgError || !newOrg) {
        setError('Organization not found. Please contact support.')
        setLoading(false)
        return
      }
      await supabase.from('users').insert({
        id: user.id,
        email: user.email,
        full_name: fullName || user.email,
        organization_id: newOrg.id,
        role: 'member'
      })
    } else {
      const { error: insertError } = await supabase
        .from('users')
        .insert({
          id: user.id,
          email: user.email,
          full_name: fullName || user.email,
          organization_id: orgData.id,
          role: 'member'
        })

      if (insertError) {
        setError('Error saving user to database: ' + insertError.message)
        setLoading(false)
        return
      }
    }

    setMessage('Account created! Redirecting...')
    setTimeout(() => {
      window.location.href = '/dashboard'
    }, 1500)
    setLoading(false)
  }

  return (
    <div className="min-h-screen epic-bg relative flex items-center justify-center p-4">
      <div className="particles">
        <div className="particle"></div>
        <div className="particle"></div>
        <div className="particle"></div>
        <div className="particle"></div>
        <div className="particle"></div>
      </div>

      <div className="relative z-10 w-full max-w-md">
        <div className="text-center mb-8 animate-in slide-in-from-top">
          <div className="inline-block p-4 rounded-3xl gradient-brand shadow-2xl shadow-indigo-500/30 animate-pulse-glow mb-4">
            <span className="text-4xl font-bold text-white">R</span>
          </div>
          <h1 className="text-4xl font-bold text-white shimmer-text">RevenueOS AI</h1>
          <p className="text-white/40 mt-2">Create your free account</p>
        </div>

        <div className="glass-card rounded-2xl p-8 animate-in slide-in-from-bottom delay-200">
          <form onSubmit={handleSignUp} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-white/50 mb-1.5">Full Name</label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder-white/20 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                placeholder="John Doe"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-white/50 mb-1.5">Email Address</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder-white/20 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                placeholder="you@example.com"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-white/50 mb-1.5">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder-white/20 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                placeholder="Min 6 characters"
                required
                minLength={6}
              />
            </div>
            {error && (
              <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm animate-in slide-in-from-top">
                ❌ {error}
              </div>
            )}
            {message && (
              <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-sm animate-in slide-in-from-top">
                ✅ {message}
              </div>
            )}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 gradient-brand text-white rounded-xl shadow-lg shadow-indigo-500/25 hover:shadow-indigo-500/40 transition-all hover:scale-[1.02] disabled:opacity-50 disabled:cursor-not-allowed font-medium text-lg"
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <span className="animate-spin rounded-full h-5 w-5 border-2 border-white/30 border-t-white"></span>
                  Creating account...
                </span>
              ) : (
                'Create Account'
              )}
            </button>
          </form>
          <div className="mt-6 text-center">
            <p className="text-white/30 text-sm">
              Already have an account?{' '}
              <Link href="/auth/signin" className="text-indigo-400 hover:text-indigo-300 transition-colors font-medium">
                Sign in
              </Link>
            </p>
          </div>
        </div>
        <p className="text-center text-white/10 text-xs mt-6">
          RevenueOS AI — Turn every conversation into revenue
        </p>
      </div>
    </div>
  )
}