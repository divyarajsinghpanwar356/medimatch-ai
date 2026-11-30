import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { AlertTriangle, ArrowRight, Activity, Filter } from 'lucide-react'
import { casesApi } from '../../services/api'
import { PageLoader } from '../../components/LoadingStates'
import { formatDistanceToNow } from 'date-fns'

export default function MyCasesPage() {
  const [cases, setCases] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('all')

  useEffect(() => {
    casesApi.list()
      .then((res) => setCases(res.data))
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <PageLoader text="Loading cases..." />

  const filtered = filter === 'all' ? cases :
    filter === 'urgent' ? cases.filter((c) => c.urgency_flag) :
    cases.filter((c) => c.status === filter)

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="section-title">My Cases</h1>
          <p className="section-subtitle">{cases.length} total case(s)</p>
        </div>
        <Link to="/patient/intake" className="btn-primary text-sm py-2">+ New Case</Link>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-2">
        {['all', 'completed', 'processing', 'urgent', 'error'].map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-all capitalize ${
              filter === f
                ? 'bg-brand-500 text-white'
                : 'bg-white/5 text-slate-400 hover:bg-white/10 hover:text-white'
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="glass-card p-12 text-center">
          <Activity className="w-10 h-10 text-slate-600 mx-auto mb-3" />
          <p className="text-slate-400">
            {cases.length === 0
              ? 'No cases yet.'
              : 'No cases match this filter.'}
          </p>
          {cases.length === 0 && (
            <Link to="/patient/intake" className="btn-primary mt-4 inline-flex">Submit first case</Link>
          )}
        </div>
      ) : (
        <div className="grid gap-4">
          {filtered.map((c) => (
            <Link
              key={c.id}
              to={`/patient/case/${c.id}`}
              className="glass-card-hover p-5 flex items-start gap-4"
            >
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${
                c.urgency_flag
                  ? 'bg-red-500/20'
                  : 'bg-brand-500/20'
              }`}>
                {c.urgency_flag
                  ? <AlertTriangle className="w-5 h-5 text-red-400" />
                  : <Activity className="w-5 h-5 text-brand-400" />
                }
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="text-white font-medium line-clamp-1">{c.chief_complaint}</h3>
                <div className="flex flex-wrap items-center gap-2 mt-1.5 text-xs text-slate-500">
                  {c.suggested_specialty && (
                    <span className="bg-brand-500/15 text-brand-400 px-2 py-0.5 rounded-full">{c.suggested_specialty}</span>
                  )}
                  {c.urgency_flag && (
                    <span className="bg-red-500/15 text-red-400 px-2 py-0.5 rounded-full">⚠️ Urgent</span>
                  )}
                  <span>{formatDistanceToNow(new Date(c.created_at), { addSuffix: true })}</span>
                </div>
              </div>
              <div className="flex items-center gap-3 flex-shrink-0">
                <span className={`badge-${c.status}`}>{c.status}</span>
                <ArrowRight className="w-4 h-4 text-slate-500" />
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
