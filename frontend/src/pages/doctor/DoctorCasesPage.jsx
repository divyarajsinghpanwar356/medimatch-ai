import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { AlertTriangle, Brain, ArrowRight, ClipboardList } from 'lucide-react'
import { portalApi } from '../../services/api'
import { PageLoader } from '../../components/LoadingStates'
import { formatDistanceToNow } from 'date-fns'

export default function DoctorCasesPage() {
  const [cases, setCases] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('all')

  useEffect(() => {
    portalApi.getCases()
      .then((res) => setCases(res.data))
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <PageLoader text="Loading patient cases..." />

  const filtered = filter === 'all' ? cases
    : filter === 'urgent' ? cases.filter((c) => c.urgency_flag)
    : cases

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="section-title">Patient Cases</h1>
          <p className="section-subtitle">{cases.length} case(s) shared with you</p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex gap-2">
        {['all', 'urgent'].map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-all capitalize ${
              filter === f ? 'bg-brand-500 text-white' : 'bg-white/5 text-slate-400 hover:bg-white/10'
            }`}
          >
            {f === 'urgent' ? '⚠️ Urgent' : 'All Cases'}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="glass-card p-12 text-center">
          <ClipboardList className="w-10 h-10 text-slate-600 mx-auto mb-3" />
          <p className="text-slate-400">
            {cases.length === 0
              ? 'No patient cases yet. Cases appear here after patients request appointments with you.'
              : 'No urgent cases.'}
          </p>
        </div>
      ) : (
        <div className="grid gap-4">
          {filtered.map((c) => (
            <Link
              key={c.case_id}
              to={`/doctor/case/${c.case_id}`}
              className="glass-card-hover p-5 flex items-start gap-4"
            >
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${
                c.urgency_flag ? 'bg-red-500/20' : 'bg-brand-500/20'
              }`}>
                {c.urgency_flag
                  ? <AlertTriangle className="w-5 h-5 text-red-400" />
                  : <Brain className="w-5 h-5 text-brand-400" />
                }
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  {c.urgency_flag && (
                    <span className="badge-cancelled text-xs">⚠️ URGENT</span>
                  )}
                  <span className="text-white font-medium line-clamp-1">{c.chief_complaint}</span>
                </div>
                <div className="flex flex-wrap items-center gap-2 mt-1 text-xs text-slate-500">
                  <span className="text-slate-400 font-medium">Patient: {c.patient_name}</span>
                  {c.patient_location && <span>· {c.patient_location}</span>}
                  {c.suggested_specialty && (
                    <span className="bg-brand-500/15 text-brand-400 px-2 py-0.5 rounded-full">{c.suggested_specialty}</span>
                  )}
                  {c.ocr_extracted && (
                    <span className="bg-teal-500/10 text-teal-400 px-2 py-0.5 rounded-full">📄 Document</span>
                  )}
                </div>
                <div className="text-slate-600 text-xs mt-1">
                  {formatDistanceToNow(new Date(c.created_at), { addSuffix: true })}
                </div>
              </div>

              <ArrowRight className="w-4 h-4 text-slate-500 flex-shrink-0 mt-1" />
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
