import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Clock, AlertTriangle, ArrowRight, Activity } from 'lucide-react'
import { casesApi } from '../../services/api'
import { PageLoader } from '../../components/LoadingStates'
import { format } from 'date-fns'

export default function HealthTimeline() {
  const [cases, setCases] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    casesApi.list()
      .then((res) => setCases(res.data))
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <PageLoader text="Loading your health timeline..." />

  return (
    <div className="max-w-3xl mx-auto space-y-6 animate-fade-in">
      <div>
        <h1 className="section-title">Health Timeline</h1>
        <p className="section-subtitle">Your complete longitudinal health record</p>
      </div>

      {cases.length === 0 ? (
        <div className="glass-card p-12 text-center">
          <Activity className="w-12 h-12 text-slate-600 mx-auto mb-4" />
          <p className="text-slate-400 mb-4">No health records yet.</p>
          <Link to="/patient/intake" className="btn-primary inline-flex">Submit your first case</Link>
        </div>
      ) : (
        <div className="relative">
          {/* Timeline line */}
          <div className="absolute left-5 top-0 bottom-0 w-0.5 bg-gradient-to-b from-brand-500 via-teal-500 to-transparent" />

          <div className="space-y-6">
            {cases.map((c, i) => (
              <div key={c.id} className="relative flex gap-6 pl-14">
                {/* Timeline dot */}
                <div className={`absolute left-3 w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                  c.urgency_flag
                    ? 'bg-red-500 border-red-400'
                    : 'bg-brand-500 border-brand-400'
                }`}>
                  {c.urgency_flag
                    ? <AlertTriangle className="w-2.5 h-2.5 text-white" />
                    : <Activity className="w-2.5 h-2.5 text-white" />
                  }
                </div>

                <Link to={`/patient/case/${c.id}`} className="glass-card-hover p-5 flex-1">
                  <div className="flex items-start justify-between gap-3 mb-2">
                    <h3 className="text-white font-medium leading-snug">{c.chief_complaint}</h3>
                    <span className={`badge-${c.status} flex-shrink-0`}>{c.status}</span>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500">
                    <div className="flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {format(new Date(c.created_at), 'PPP')}
                    </div>
                    {c.suggested_specialty && (
                      <span className="bg-brand-500/15 text-brand-400 px-2 py-0.5 rounded-full">
                        {c.suggested_specialty}
                      </span>
                    )}
                    {c.urgency_flag && (
                      <span className="bg-red-500/15 text-red-400 px-2 py-0.5 rounded-full flex items-center gap-1">
                        <AlertTriangle className="w-2.5 h-2.5" />
                        Urgent
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-1 text-brand-400 text-xs mt-3">
                    View details <ArrowRight className="w-3 h-3" />
                  </div>
                </Link>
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
