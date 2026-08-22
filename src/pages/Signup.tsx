import { useState, FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Pill } from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'

export default function Signup() {
  const { signUp } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [done, setDone] = useState(false)

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError(null)
    setLoading(true)
    const { error } = await signUp(email, password)
    setLoading(false)
    if (error) {
      setError(error)
    } else {
      // If "Confirm email" is disabled in Supabase, session is created immediately.
      setDone(true)
      setTimeout(() => navigate('/dashboard'), 800)
    }
  }

  return (
    <div className="min-h-screen bg-mint flex items-center justify-center px-6">
      <div className="w-full max-w-sm bg-white rounded-2xl shadow-sm border border-pine/10 p-8">
        <Link to="/" className="flex items-center gap-2 font-display text-xl font-semibold text-pine mb-8">
          <Pill className="w-5 h-5 text-amber-dark" />
          MediTrack
        </Link>
        <h1 className="font-display text-2xl text-ink mb-1">Create your account</h1>
        <p className="text-sm text-ink/60 mb-6">Start tracking your medications today.</p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-ink/80 mb-1">
              Email
            </label>
            <input
              id="email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="focus-ring w-full rounded-lg border border-pine/20 px-4 py-2 text-sm"
              placeholder="you@example.com"
            />
          </div>
          <div>
            <label htmlFor="password" className="block text-sm font-medium text-ink/80 mb-1">
              Password
            </label>
            <input
              id="password"
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="focus-ring w-full rounded-lg border border-pine/20 px-4 py-2 text-sm"
              placeholder="At least 6 characters"
            />
          </div>
          {error && <p className="text-sm text-red-600">{error}</p>}
          {done && <p className="text-sm text-pine">Account created. Taking you in\u2026</p>}
          <button
            type="submit"
            disabled={loading}
            className="focus-ring w-full py-2.5 rounded-full bg-pine text-cream font-medium hover:bg-pine-light transition-colors disabled:opacity-60"
          >
            {loading ? 'Creating account\u2026' : 'Sign up'}
          </button>
        </form>

        <p className="text-sm text-ink/60 mt-6 text-center">
          Already have an account?{' '}
          <Link to="/login" className="text-pine font-medium hover:underline">
            Log in
          </Link>
        </p>
      </div>
    </div>
  )
}
