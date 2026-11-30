import { useState, useEffect } from 'react'
import { Calendar, User, FileText, CheckCircle, XCircle, Clock } from 'lucide-react'
import { appointmentsApi, casesApi } from '../../services/api'
import { PageLoader } from '../../components/LoadingStates'
import { formatDistanceToNow } from 'date-fns'
import toast from 'react-hot-toast'

function AppointmentCard({ appt, onUpdate }) {
  const [caseData, setCaseData] = useState(null)
  const [updating, setUpdating] = useState(false)
  const [doctorNotes, setDoctorNotes] = useState(appt.doctor_notes || '')
  const [showNotes, setShowNotes] = useState(false)

  useEffect(() => {
    // Fetch case via doctor portal to respect consent
    import('../../services/api').then(({ portalApi }) => {
      portalApi.getCase(appt.case_id).then((res) => setCaseData(res.data)).catch(() => {})
    })
  }, [appt.case_id])

  const update = async (status) => {
    setUpdating(true)
    try {
      await appointmentsApi.update(appt.id, { status, doctor_notes: doctorNotes })
      toast.success(`Appointment ${status}`)
      onUpdate?.()
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Failed to update')
    } finally {
      setUpdating(false)
    }
  }

  const statusColors = {
    pending: 'badge-pending',
    confirmed: 'badge-confirmed',
    cancelled: 'badge-cancelled',
    completed: 'badge-completed',
  }

  return (
    <div className="glass-card p-5 space-y-4">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-brand-600 to-teal-600 flex items-center justify-center text-white font-bold">
            {caseData?.patient_name?.[0] || '?'}
          </div>
          <div>
            <div className="text-white font-medium">{caseData?.patient_name || 'Patient'}</div>
            <div className="text-slate-400 text-xs">{caseData?.patient_location}</div>
          </div>
        </div>
        <span className={statusColors[appt.status]}>{appt.status}</span>
      </div>

      {caseData && (
        <div className="bg-white/5 rounded-lg px-3 py-2 text-xs">
          <div className="flex items-center gap-1.5 text-slate-400 mb-0.5">
            <FileText className="w-3 h-3" />
            Case #{appt.case_id}
          </div>
          <div className="text-slate-200">{caseData.chief_complaint}</div>
        </div>
      )}

      <div className="flex flex-wrap gap-3 text-xs text-slate-500">
        {appt.preferred_date && (
          <div className="flex items-center gap-1">
            <Calendar className="w-3 h-3" />
            Preferred: {appt.preferred_date}
          </div>
        )}
        <div className="flex items-center gap-1">
          <Clock className="w-3 h-3" />
          {formatDistanceToNow(new Date(appt.created_at), { addSuffix: true })}
        </div>
      </div>

      {appt.patient_notes && (
        <div className="text-slate-400 text-xs border-t border-white/10 pt-2">
          <strong className="text-slate-300">Patient's note:</strong> {appt.patient_notes}
        </div>
      )}

      {/* Doctor notes */}
      {showNotes && (
        <div>
          <label className="form-label text-xs">Response / Notes</label>
          <textarea
            value={doctorNotes}
            onChange={(e) => setDoctorNotes(e.target.value)}
            className="form-textarea text-sm py-2"
            rows={2}
            placeholder="Add a note for the patient..."
          />
        </div>
      )}

      {/* Actions */}
      {appt.status === 'pending' && (
        <div className="flex gap-2 pt-1">
          <button
            onClick={() => { setShowNotes(true); }}
            className="text-slate-400 text-xs hover:text-white transition-colors"
          >
            {showNotes ? '' : 'Add note'}
          </button>
          <div className="flex gap-2 ml-auto">
            <button
              onClick={() => update('cancelled')}
              disabled={updating}
              className="btn-danger text-xs py-2 px-3 flex items-center gap-1.5"
            >
              <XCircle className="w-3.5 h-3.5" />
              Decline
            </button>
            <button
              onClick={() => update('confirmed')}
              disabled={updating}
              className="btn-success text-xs py-2 px-3 flex items-center gap-1.5"
            >
              <CheckCircle className="w-3.5 h-3.5" />
              Confirm
            </button>
          </div>
        </div>
      )}

      {appt.status === 'confirmed' && (
        <div className="flex justify-end">
          <button
            onClick={() => update('completed')}
            disabled={updating}
            className="btn-primary text-xs py-2 px-3"
          >
            Mark Completed
          </button>
        </div>
      )}

      {appt.doctor_notes && !showNotes && (
        <div className="text-teal-400/80 text-xs border-t border-white/10 pt-2">
          <strong className="text-teal-300">Your response:</strong> {appt.doctor_notes}
        </div>
      )}
    </div>
  )
}

export default function DoctorAppointmentsPage() {
  const [appointments, setAppointments] = useState([])
  const [loading, setLoading] = useState(true)

  const load = () => {
    setLoading(true)
    appointmentsApi.listDoctorAppointments()
      .then((res) => setAppointments(res.data))
      .catch(console.error)
      .finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [])

  if (loading) return <PageLoader text="Loading appointments..." />

  const grouped = {
    pending: appointments.filter((a) => a.status === 'pending'),
    confirmed: appointments.filter((a) => a.status === 'confirmed'),
    past: appointments.filter((a) => ['cancelled', 'completed'].includes(a.status)),
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="section-title">Appointments</h1>
        <p className="section-subtitle">{appointments.length} total</p>
      </div>

      {appointments.length === 0 ? (
        <div className="glass-card p-12 text-center">
          <Calendar className="w-10 h-10 text-slate-600 mx-auto mb-3" />
          <p className="text-slate-400">No appointment requests yet.</p>
        </div>
      ) : (
        <div className="space-y-8">
          {grouped.pending.length > 0 && (
            <section>
              <h2 className="text-sm font-semibold text-amber-400 uppercase tracking-wider mb-3">⏳ Pending ({grouped.pending.length})</h2>
              <div className="grid gap-4 md:grid-cols-2">{grouped.pending.map((a) => <AppointmentCard key={a.id} appt={a} onUpdate={load} />)}</div>
            </section>
          )}
          {grouped.confirmed.length > 0 && (
            <section>
              <h2 className="text-sm font-semibold text-emerald-400 uppercase tracking-wider mb-3">✅ Confirmed ({grouped.confirmed.length})</h2>
              <div className="grid gap-4 md:grid-cols-2">{grouped.confirmed.map((a) => <AppointmentCard key={a.id} appt={a} onUpdate={load} />)}</div>
            </section>
          )}
          {grouped.past.length > 0 && (
            <section>
              <h2 className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-3">History ({grouped.past.length})</h2>
              <div className="grid gap-4 md:grid-cols-2">{grouped.past.map((a) => <AppointmentCard key={a.id} appt={a} onUpdate={load} />)}</div>
            </section>
          )}
        </div>
      )}
    </div>
  )
}
