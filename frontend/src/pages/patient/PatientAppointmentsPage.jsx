import { useState, useEffect } from 'react'
import { Calendar, MapPin, Stethoscope, Clock, FileText } from 'lucide-react'
import { appointmentsApi, doctorsApi, casesApi } from '../../services/api'
import { PageLoader } from '../../components/LoadingStates'
import { formatDistanceToNow } from 'date-fns'
import toast from 'react-hot-toast'

function AppointmentCard({ appt }) {
  const [doctor, setDoctor] = useState(null)
  const [caseData, setCaseData] = useState(null)

  useEffect(() => {
    Promise.all([
      doctorsApi.get(appt.doctor_id),
      casesApi.get(appt.case_id),
    ]).then(([docRes, caseRes]) => {
      setDoctor(docRes.data)
      setCaseData(caseRes.data)
    }).catch(() => {})
  }, [appt.doctor_id, appt.case_id])

  const statusColors = {
    pending: 'badge-pending',
    confirmed: 'badge-confirmed',
    cancelled: 'badge-cancelled',
    completed: 'badge-completed',
  }

  return (
    <div className="glass-card p-5 space-y-3">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="text-white font-medium">
            {doctor ? doctor.name : `Doctor #${appt.doctor_id}`}
          </h3>
          <div className="flex items-center gap-1 text-slate-400 text-sm mt-0.5">
            <Stethoscope className="w-3.5 h-3.5 text-teal-400" />
            {doctor?.specialty}
          </div>
          {doctor?.location && (
            <div className="flex items-center gap-1 text-slate-400 text-xs mt-0.5">
              <MapPin className="w-3 h-3" />
              {doctor.location}
            </div>
          )}
        </div>
        <span className={statusColors[appt.status] || 'badge'}>{appt.status}</span>
      </div>

      {caseData && (
        <div className="bg-white/5 rounded-lg px-3 py-2 text-xs">
          <div className="flex items-center gap-1.5 text-slate-400 mb-0.5">
            <FileText className="w-3 h-3" />
            Case
          </div>
          <div className="text-slate-200 line-clamp-1">{caseData.chief_complaint}</div>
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
          <strong className="text-slate-300">Your notes:</strong> {appt.patient_notes}
        </div>
      )}
      {appt.doctor_notes && (
        <div className="text-teal-400/80 text-xs border-t border-white/10 pt-2">
          <strong className="text-teal-300">Doctor's response:</strong> {appt.doctor_notes}
        </div>
      )}
    </div>
  )
}

export default function PatientAppointmentsPage() {
  const [appointments, setAppointments] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    appointmentsApi.listMine()
      .then((res) => setAppointments(res.data))
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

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
        <p className="section-subtitle">{appointments.length} total appointment(s)</p>
      </div>

      {appointments.length === 0 ? (
        <div className="glass-card p-12 text-center">
          <Calendar className="w-10 h-10 text-slate-600 mx-auto mb-3" />
          <p className="text-slate-400">No appointments yet. Submit a case to get matched with a doctor.</p>
        </div>
      ) : (
        <div className="space-y-8">
          {grouped.pending.length > 0 && (
            <section>
              <h2 className="text-sm font-semibold text-amber-400 uppercase tracking-wider mb-3">⏳ Pending ({grouped.pending.length})</h2>
              <div className="grid gap-4 md:grid-cols-2">{grouped.pending.map((a) => <AppointmentCard key={a.id} appt={a} />)}</div>
            </section>
          )}
          {grouped.confirmed.length > 0 && (
            <section>
              <h2 className="text-sm font-semibold text-emerald-400 uppercase tracking-wider mb-3">✅ Confirmed ({grouped.confirmed.length})</h2>
              <div className="grid gap-4 md:grid-cols-2">{grouped.confirmed.map((a) => <AppointmentCard key={a.id} appt={a} />)}</div>
            </section>
          )}
          {grouped.past.length > 0 && (
            <section>
              <h2 className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-3">History ({grouped.past.length})</h2>
              <div className="grid gap-4 md:grid-cols-2">{grouped.past.map((a) => <AppointmentCard key={a.id} appt={a} />)}</div>
            </section>
          )}
        </div>
      )}
    </div>
  )
}
