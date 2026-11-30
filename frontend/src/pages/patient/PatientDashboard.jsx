import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { FilePlus, Clock, Calendar, AlertTriangle, CheckCircle, ArrowRight, Activity } from 'lucide-react'
import { casesApi, appointmentsApi } from '../../services/api'
import { useAuth } from '../../context/AuthContext'
import { PageLoader, SkeletonCard } from '../../components/LoadingStates'
import { formatDistanceToNow } from 'date-fns'

function StatCard({ icon: Icon, label, value, color }) {
  return (
    <div className="stat-card">
      <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${color} flex items-center justify-center mb-3`}>
        <Icon className="w-5 h-5 text-white" />
      </div>
      <div className="text-2xl font-bold text-white">{value}</div>
      <div className="text-slate-400 text-sm">{label}</div>
    </div>
  )
}

export default function PatientDashboard() {
  const { user } = useAuth()
  const [cases, setCases] = useState([])
  const [appointments, setAppointments] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([casesApi.list(), appointmentsApi.listMine()])
      .then(([casesRes, apptRes]) => {
        setCases(casesRes.data)
        setAppointments(apptRes.data)
      })
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <PageLoader text="Loading your dashboard..." />

  const urgentCases = cases.filter((c) => c.urgency_flag)
  const pendingAppts = appointments.filter((a) => a.status === 'pending')
  const recentCases = cases.slice(0, 5)

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header */}
      <div>
        <h1 className="section-title">Welcome back, {user?.name?.split(' ')[0]} 👋</h1>
        <p className="section-subtitle">Here's your health overview</p>
      </div>

      {/* Emergency alert */}
      {urgentCases.length > 0 && (
        <div className="bg-red-500/15 border border-red-500/40 rounded-2xl p-5 flex items-start gap-4 animate-fade-in">
          <AlertTriangle className="w-6 h-6 text-red-400 flex-shrink-0 animate-pulse mt-0.5" />
          <div>
            <h3 className="text-red-400 font-bold mb-1">Urgent Case Alert</h3>
            <p className="text-red-300/80 text-sm">
              You have {urgentCases.length} case(s) flagged as potentially urgent. Please seek medical attention promptly.
            </p>
            <Link to="/patient/cases" className="inline-flex items-center gap-1 text-red-400 text-sm font-medium mt-2 hover:text-red-300">
              View urgent cases <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={Activity} label="Total Cases" value={cases.length} color="from-brand-500 to-brand-700" />
        <StatCard icon={AlertTriangle} label="Urgent Cases" value={urgentCases.length} color="from-red-500 to-red-700" />
        <StatCard icon={Calendar} label="Appointments" value={appointments.length} color="from-teal-500 to-teal-700" />
        <StatCard icon={Clock} label="Pending" value={pendingAppts.length} color="from-amber-500 to-orange-600" />
      </div>

      {/* Quick actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Link
          to="/patient/intake"
          className="glass-card-hover p-6 flex items-center gap-4 group"
        >
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-brand-500 to-teal-600 flex items-center justify-center group-hover:scale-110 transition-transform">
            <FilePlus className="w-6 h-6 text-white" />
          </div>
          <div>
            <div className="text-white font-semibold">Start New Case</div>
            <div className="text-slate-400 text-sm">Submit your symptoms & get matched to a doctor</div>
          </div>
          <ArrowRight className="w-4 h-4 text-slate-500 ml-auto group-hover:text-brand-400 transition-colors" />
        </Link>

        <Link
          to="/patient/timeline"
          className="glass-card-hover p-6 flex items-center gap-4 group"
        >
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-500 to-purple-700 flex items-center justify-center group-hover:scale-110 transition-transform">
            <Clock className="w-6 h-6 text-white" />
          </div>
          <div>
            <div className="text-white font-semibold">Health Timeline</div>
            <div className="text-slate-400 text-sm">View your complete health record history</div>
          </div>
          <ArrowRight className="w-4 h-4 text-slate-500 ml-auto group-hover:text-brand-400 transition-colors" />
        </Link>
      </div>

      {/* Recent cases */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-white">Recent Cases</h2>
          <Link to="/patient/cases" className="text-brand-400 text-sm hover:text-brand-300 flex items-center gap-1">
            View all <ArrowRight className="w-3 h-3" />
          </Link>
        </div>
        {recentCases.length === 0 ? (
          <div className="glass-card p-8 text-center">
            <Activity className="w-10 h-10 text-slate-600 mx-auto mb-3" />
            <p className="text-slate-400">No cases yet. <Link to="/patient/intake" className="text-brand-400 hover:underline">Submit your first case →</Link></p>
          </div>
        ) : (
          <div className="space-y-3">
            {recentCases.map((c) => (
              <Link
                key={c.id}
                to={`/patient/case/${c.id}`}
                className="glass-card-hover p-4 flex items-start gap-4"
              >
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    {c.urgency_flag && <AlertTriangle className="w-3.5 h-3.5 text-red-400 flex-shrink-0" />}
                    <span className="text-white font-medium text-sm line-clamp-1">{c.chief_complaint}</span>
                  </div>
                  <div className="flex items-center gap-3 text-xs text-slate-500">
                    {c.suggested_specialty && (
                      <span className="bg-brand-500/15 text-brand-400 px-2 py-0.5 rounded-full">{c.suggested_specialty}</span>
                    )}
                    <span>{formatDistanceToNow(new Date(c.created_at), { addSuffix: true })}</span>
                  </div>
                </div>
                <span className={`badge-${c.status} flex-shrink-0`}>{c.status}</span>
              </Link>
            ))}
          </div>
        )}
      </div>

      {/* Recent appointments */}
      {appointments.length > 0 && (
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-white">Recent Appointments</h2>
            <Link to="/patient/appointments" className="text-brand-400 text-sm hover:text-brand-300 flex items-center gap-1">
              View all <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
          <div className="space-y-3">
            {appointments.slice(0, 3).map((a) => (
              <div key={a.id} className="glass-card p-4 flex items-center gap-4">
                <Calendar className="w-5 h-5 text-teal-400 flex-shrink-0" />
                <div className="flex-1">
                  <div className="text-white text-sm font-medium">Appointment #{a.id}</div>
                  <div className="text-slate-400 text-xs">
                    {a.preferred_date ? `Preferred: ${a.preferred_date}` : 'Date to be confirmed'}
                  </div>
                </div>
                <span className={`badge-${a.status}`}>{a.status}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      <p className="text-center text-xs text-slate-600 pt-4">
        🔒 AI organizes information only — only a licensed doctor makes medical decisions
      </p>
    </div>
  )
}
