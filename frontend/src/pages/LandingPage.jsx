import { Link } from 'react-router-dom'
import { Activity, Brain, Stethoscope, Shield, ChevronRight, Star, Users, Clock } from 'lucide-react'

const features = [
  {
    icon: Brain,
    title: 'AI Case Structuring',
    desc: 'Your symptoms and history are organized by AI into a clear, doctor-readable summary.',
    color: 'from-brand-500 to-brand-700',
  },
  {
    icon: Stethoscope,
    title: 'Smart Doctor Matching',
    desc: 'Get matched to the right specialist based on your condition and location.',
    color: 'from-teal-500 to-teal-700',
  },
  {
    icon: Shield,
    title: 'Secure & Private',
    desc: 'Your data is shared with a doctor only after your explicit consent.',
    color: 'from-purple-500 to-purple-700',
  },
  {
    icon: Clock,
    title: 'Longitudinal Records',
    desc: 'Every case is saved in a timeline so doctors always have complete history.',
    color: 'from-amber-500 to-orange-600',
  },
]

const stats = [
  { label: 'Doctors Available', value: '10+' },
  { label: 'Specialties Covered', value: '15' },
  { label: 'Cities', value: '8+' },
]

export default function LandingPage() {
  return (
    <div className="min-h-screen flex flex-col">
      {/* Nav */}
      <nav className="sticky top-0 z-10 border-b border-white/10 bg-surface-900/80 backdrop-blur-xl">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-brand-500 to-teal-500 flex items-center justify-center">
              <Activity className="w-4 h-4 text-white" />
            </div>
            <span className="font-bold text-white text-lg">MediMatch-<span className="gradient-text">AI</span></span>
          </div>
          <div className="flex items-center gap-3">
            <Link to="/login" className="btn-secondary text-sm py-2 px-4">Log In</Link>
            <Link to="/register" className="btn-primary text-sm py-2 px-4">Get Started</Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="flex-1 flex flex-col items-center justify-center text-center px-6 py-24 relative overflow-hidden">
        {/* Glow orbs */}
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-brand-600/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-teal-600/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative max-w-4xl animate-slide-up">
          <div className="inline-flex items-center gap-2 bg-brand-500/10 border border-brand-500/30 rounded-full px-4 py-1.5 mb-8">
            <div className="w-2 h-2 bg-teal-400 rounded-full animate-pulse" />
            <span className="text-brand-300 text-sm font-medium">AI-Powered Healthcare Platform</span>
          </div>

          <h1 className="text-5xl lg:text-7xl font-black text-white leading-tight mb-6">
            Find the Right Doctor,
            <br />
            <span className="gradient-text">Faster.</span>
          </h1>

          <p className="text-slate-400 text-xl max-w-2xl mx-auto leading-relaxed mb-10">
            MediMatch-AI digitizes your patient history, uses AI to structure your case, and matches you to the right specialist — all in one place.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/register" className="btn-primary text-base py-3 px-8 flex items-center gap-2 justify-center">
              Start Free
              <ChevronRight className="w-4 h-4" />
            </Link>
            <Link to="/login" className="btn-secondary text-base py-3 px-8">
              Sign In
            </Link>
          </div>

          {/* Disclaimer */}
          <p className="mt-8 text-slate-500 text-xs max-w-lg mx-auto">
            🔒 AI organizes information only — only a licensed doctor makes medical decisions.
          </p>
        </div>

        {/* Stats */}
        <div className="relative mt-20 flex flex-wrap gap-8 justify-center">
          {stats.map((s) => (
            <div key={s.label} className="text-center">
              <div className="text-3xl font-black gradient-text">{s.value}</div>
              <div className="text-slate-500 text-sm mt-1">{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="py-24 px-6 bg-surface-800/30">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-white mb-4">Everything you need, in one platform</h2>
            <p className="text-slate-400 max-w-xl mx-auto">From case intake to doctor matching, MediMatch-AI handles the complexity so you can focus on your health.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map(({ icon: Icon, title, desc, color }) => (
              <div key={title} className="glass-card-hover p-6">
                <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${color} flex items-center justify-center mb-4`}>
                  <Icon className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-white font-semibold mb-2">{title}</h3>
                <p className="text-slate-400 text-sm leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 px-6 text-center">
        <div className="max-w-2xl mx-auto">
          <h2 className="text-4xl font-black text-white mb-4">Ready to get started?</h2>
          <p className="text-slate-400 mb-8">Join MediMatch-AI and take control of your healthcare journey.</p>
          <Link to="/register" className="btn-primary text-base py-3 px-10 inline-flex items-center gap-2">
            Create Free Account
            <ChevronRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/10 px-6 py-8 text-center text-slate-500 text-sm">
        <p>© 2024 MediMatch-AI. AI assists with organization only — not medical advice or diagnosis.</p>
      </footer>
    </div>
  )
}
