import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { ClipboardList, Calendar, Users, ArrowRight, Activity, Stethoscope } from 'lucide-react'
import { portalApi, appointmentsApi, doctorsApi } from '../../services/api'
import { useAuth } from '../../context/AuthContext'
import { PageLoader } from '../../components/LoadingStates'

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

export default function DoctorDashboard() {
  const { user } = useAuth()
  const [stats, setStats] = useState(null)
  const [recentCases, setRecentCases] = useState([])
  const [pendingAppts, setPendingAppts] = useState([])
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      portalApi.getStats(),
      portalApi.getCases(),
      appointmentsApi.listDoctorAppointments(),
      doctorsApi.getMyProfile(),
    ]).then(([statsRes, casesRes, apptRes, profileRes]) => {
      setStats(statsRes.data)
      setRecentCases(casesRes.data.slice(0, 5))
      setPendingAppts(apptRes.data.filter((a) => a.status === 'pending').slice(0, 5))
      setProfile(profileRes.data)
    }).catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <PageLoader text="Loading dashboard..." />

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="section-title">Doctor Portal</h1>
          <p className="section-subtitle">
            {profile?.name} · {profile?.specialty} · {profile?.location}
          </p>
        </div>
        <div className="flex items-center gap-2 bg-emerald-500/10 border border-emerald-500/20 px-3 py-2 rounded-xl">
          <div className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse" />
          <span className="text-emerald-400 text-sm font-medium">Available</span>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
        <StatCard icon={ClipboardList} label="Patient Cases" value={stats?.total_cases ?? 0} color="from-brand-500 to-brand-700" />
        <StatCard icon={Calendar} label="Pending Appointments" value={stats?.pending_appointments ?? 0} color="from-amber-500 to-orange-600" />
        <StatCard icon={Activity} label="Confirmed Appointments" value={stats?.confirmed_appointments ?? 0} color="from-teal-500 to-teal-700" />
      </div>

      {/* Quick links */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Link to="/doctor/cases" className="glass-card-hover p-6 flex items-center gap-4 group">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-brand-500 to-teal-600 flex items-center justify-center group-hover:scale-110 transition-transform">
            <ClipboardList className="w-6 h-6 text-white" />
          </div>
          <div>
            <div className="text-white font-semibold">View Patient Cases</div>
            <div className="text-slate-400 text-sm">Structured AI-organized case summaries</div>
          </div>
          <ArrowRight className="w-4 h-4 text-slate-500 ml-auto group-hover:text-brand-400 transition-colors" />
        </Link>

        <Link to="/doctor/appointments" className="glass-card-hover p-6 flex items-center gap-4 group">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-500 to-purple-700 flex items-center justify-center group-hover:scale-110 transition-transform">
            <Calendar className="w-6 h-6 text-white" />
          </div>
          <div>
            <div className="text-white font-semibold">Manage Appointments</div>
            <div className="text-slate-400 text-sm">Confirm or decline appointment requests</div>
          </div>
          <ArrowRight className="w-4 h-4 text-slate-500 ml-auto group-hover:text-brand-400 transition-colors" />
        </Link>
      </div>

      {/* Recent cases */}
      {recentCases.length > 0 && (
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-white">Recent Patient Cases</h2>
            <Link to="/doctor/cases" className="text-brand-400 text-sm hover:text-brand-300 flex items-center gap-1">
              View all <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
          <div className="space-y-3">
            {recentCases.map((c) => (
              <Link
                key={c.case_id}
                to={`/doctor/case/${c.case_id}`}
                className="glass-card-hover p-4 flex items-start gap-4"
              >
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    {c.urgency_flag && <span className="text-red-400 text-xs font-bold">⚠️ URGENT</span>}
                    <span className="text-white font-medium text-sm line-clamp-1">{c.chief_complaint}</span>
                  </div>
                  <div className="flex items-center gap-3 text-xs text-slate-500">
                    <span className="text-slate-400">Patient: {c.patient_name}</span>
                    {c.suggested_specialty && (
                      <span className="bg-brand-500/15 text-brand-400 px-2 py-0.5 rounded-full">{c.suggested_specialty}</span>
                    )}
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-500 flex-shrink-0 mt-1" />
              </Link>
            ))}
          </div>
        </div>
      )}

      <div className="glass-card p-4 flex items-start gap-3 text-xs text-slate-400">
        <Stethoscope className="w-4 h-4 text-brand-400 flex-shrink-0 mt-0.5" />
        <p>Patient data is shared only after explicit consent. All case summaries are AI-organized for your convenience — clinical decisions remain your professional responsibility.</p>
      </div>
    </div>
  )
}
