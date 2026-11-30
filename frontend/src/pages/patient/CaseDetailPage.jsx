import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import {
  AlertTriangle, Stethoscope, FileText, Brain, Star,
  MapPin, Calendar, CheckCircle, Clock, ArrowLeft, Info
} from 'lucide-react'
import { casesApi, matchingApi, appointmentsApi, patientApi } from '../../services/api'
import { PageLoader } from '../../components/LoadingStates'
import EmergencyBanner from '../../components/EmergencyBanner'
import toast from 'react-hot-toast'
import { format } from 'date-fns'

function DoctorCard({ doctor, caseId, onBooked }) {
  const [booking, setBooking] = useState(false)
  const [preferredDate, setPreferredDate] = useState('')
  const [showBooking, setShowBooking] = useState(false)

  const handleBook = async () => {
    setBooking(true)
    try {
      await appointmentsApi.create({
        case_id: caseId,
        doctor_id: doctor.id,
        preferred_date: preferredDate,
        patient_notes: '',
      })
      toast.success(`Appointment requested with ${doctor.name}!`)
      setShowBooking(false)
      onBooked?.()
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Failed to book appointment')
    } finally {
      setBooking(false)
    }
  }

  return (
    <div className="glass-card p-5 space-y-4">
      <div className="flex items-start gap-4">
        <div className="w-12 h-12 rounded-full bg-gradient-to-br from-brand-600 to-teal-600 flex items-center justify-center flex-shrink-0 text-white font-bold text-lg">
          {doctor.name[3]}
        </div>
        <div className="flex-1">
          <h3 className="text-white font-semibold">{doctor.name}</h3>
          <div className="flex items-center gap-2 text-sm text-slate-400 mt-0.5">
            <Stethoscope className="w-3.5 h-3.5 text-teal-400" />
            <span>{doctor.specialty}</span>
          </div>
          <div className="flex items-center gap-2 text-sm text-slate-400 mt-0.5">
            <MapPin className="w-3.5 h-3.5" />
            <span>{doctor.location} · {doctor.hospital}</span>
          </div>
          {doctor.rating && (
            <div className="flex items-center gap-1 mt-1">
              <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
              <span className="text-amber-400 text-sm font-medium">{doctor.rating}</span>
              <span className="text-slate-500 text-xs">· {doctor.experience_years} yrs exp</span>
            </div>
          )}
        </div>
        {doctor.consultation_fee && (
          <div className="text-right">
            <div className="text-white font-semibold text-sm">₹{doctor.consultation_fee}</div>
            <div className="text-slate-500 text-xs">consultation</div>
          </div>
        )}
      </div>

      {doctor.bio && (
        <p className="text-slate-400 text-xs leading-relaxed line-clamp-2">{doctor.bio}</p>
      )}

      {!showBooking ? (
        <button
          onClick={() => setShowBooking(true)}
          className="btn-primary w-full text-sm py-2"
        >
          Request Appointment
        </button>
      ) : (
        <div className="space-y-3 pt-2 border-t border-white/10">
          <div className="bg-amber-500/10 border border-amber-500/20 rounded-lg p-2 text-xs text-amber-300 flex items-start gap-2">
            <Info className="w-3.5 h-3.5 flex-shrink-0 mt-0.5" />
            By booking, you consent to share your structured case summary with this doctor.
          </div>
          <div>
            <label className="form-label text-xs">Preferred Date (optional)</label>
            <input
              type="date"
              value={preferredDate}
              onChange={(e) => setPreferredDate(e.target.value)}
              className="form-input text-sm py-2"
              min={new Date().toISOString().split('T')[0]}
            />
          </div>
          <div className="flex gap-2">
            <button onClick={() => setShowBooking(false)} className="btn-secondary text-sm py-2 flex-1">
              Cancel
            </button>
            <button onClick={handleBook} disabled={booking} className="btn-primary text-sm py-2 flex-1">
              {booking ? 'Booking...' : 'Confirm Request'}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export default function CaseDetailPage() {
  const { id } = useParams()
  const [caseData, setCaseData] = useState(null)
  const [doctors, setDoctors] = useState([])
  const [loading, setLoading] = useState(true)
  const [profile, setProfile] = useState(null)

  useEffect(() => {
    Promise.all([casesApi.get(id), patientApi.getProfile()])
      .then(([caseRes, profileRes]) => {
        const c = caseRes.data
        setCaseData(c)
        setProfile(profileRes.data)
        if (c.suggested_specialty) {
          return matchingApi.getMatchedDoctors(c.suggested_specialty, profileRes.data.location)
        }
      })
      .then((matchRes) => {
        if (matchRes) setDoctors(matchRes.data)
      })
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [id])

  if (loading) return <PageLoader text="Loading case details..." />
  if (!caseData) return <div className="text-center text-slate-400 py-20">Case not found</div>

  const summary = caseData.llm_summary

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Link to="/patient/cases" className="text-slate-400 hover:text-white transition-colors">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div>
          <h1 className="section-title">Case #{caseData.id}</h1>
          <p className="text-slate-400 text-sm">
            {caseData.created_at ? format(new Date(caseData.created_at), 'PPP') : ''}
          </p>
        </div>
        <div className="ml-auto">
          <span className={`badge-${caseData.status}`}>{caseData.status}</span>
        </div>
      </div>

      {/* Emergency banner */}
      {caseData.urgency_flag && (
        <EmergencyBanner reason={caseData.urgency_reason || summary?.urgency_reason} />
      )}

      {/* LLM Error */}
      {caseData.llm_error && (
        <div className="bg-amber-500/10 border border-amber-500/30 rounded-xl p-4 text-amber-300 text-sm flex items-start gap-3">
          <AlertTriangle className="w-4 h-4 flex-shrink-0 mt-0.5" />
          <div>
            <strong>AI processing was unavailable.</strong> Your case was saved with your original inputs.
            A doctor can still review the raw information.
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Case summary */}
        <div className="lg:col-span-2 space-y-5">
          {/* AI Summary */}
          {summary && !caseData.llm_error && (
            <div className="glass-card p-6 space-y-4">
              <div className="flex items-center gap-2 mb-2">
                <Brain className="w-5 h-5 text-brand-400" />
                <h2 className="text-white font-semibold">AI Case Summary</h2>
                <span className="text-xs text-slate-500 ml-auto bg-white/5 px-2 py-0.5 rounded-full">AI-generated</span>
              </div>

              {summary.doctor_summary && (
                <div className="bg-brand-500/10 border border-brand-500/20 rounded-xl p-4">
                  <div className="text-xs text-brand-300 font-medium mb-2">Doctor-readable Summary</div>
                  <p className="text-slate-200 text-sm leading-relaxed">{summary.doctor_summary}</p>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {[
                  { label: 'Chief Complaint', value: summary.chief_complaint },
                  { label: 'Timeline', value: summary.symptom_timeline },
                  { label: 'Relevant History', value: summary.relevant_history || '—' },
                  { label: 'Current Medications', value: summary.current_medications || '—' },
                  { label: 'Allergies', value: summary.allergies || '—' },
                  { label: 'Specialty Reasoning', value: summary.specialty_reasoning },
                ].filter(({ value }) => value && value !== '—').map(({ label, value }) => (
                  <div key={label} className="bg-white/5 rounded-xl p-3">
                    <div className="text-slate-400 text-xs font-medium mb-1">{label}</div>
                    <div className="text-slate-200 text-sm">{value}</div>
                  </div>
                ))}
              </div>

              {summary.key_findings_from_documents && (
                <div className="bg-white/5 rounded-xl p-3">
                  <div className="flex items-center gap-2 mb-1">
                    <FileText className="w-3.5 h-3.5 text-teal-400" />
                    <div className="text-slate-400 text-xs font-medium">Key Findings from Documents</div>
                  </div>
                  <div className="text-slate-200 text-sm whitespace-pre-line">{summary.key_findings_from_documents}</div>
                </div>
              )}

              <p className="text-slate-600 text-xs flex items-center gap-1">
                <Info className="w-3 h-3" />
                {summary.disclaimer}
              </p>
            </div>
          )}

          {/* Raw intake */}
          <div className="glass-card p-6 space-y-3">
            <h2 className="text-white font-semibold mb-3">Your Original Input</h2>
            {[
              { label: 'Chief Complaint', value: caseData.chief_complaint },
              { label: 'Symptoms', value: caseData.symptoms },
              { label: 'Duration', value: caseData.symptom_duration },
              { label: 'Medical History', value: caseData.medical_history },
              { label: 'Current Medications', value: caseData.current_medicines },
              { label: 'Allergies', value: caseData.allergies },
              { label: 'Additional Notes', value: caseData.additional_notes },
            ].filter(({ value }) => value).map(({ label, value }) => (
              <div key={label} className="bg-white/5 rounded-xl px-4 py-3">
                <div className="text-slate-400 text-xs font-medium mb-0.5">{label}</div>
                <div className="text-slate-200 text-sm">{value}</div>
              </div>
            ))}

            {caseData.ocr_text && (
              <div className="bg-white/5 rounded-xl px-4 py-3">
                <div className="flex items-center gap-2 mb-1">
                  <FileText className="w-3.5 h-3.5 text-teal-400" />
                  <div className="text-slate-400 text-xs font-medium">OCR Extracted Text ({caseData.document_filename})</div>
                </div>
                <div className="text-slate-400 text-xs font-mono whitespace-pre-wrap max-h-40 overflow-y-auto">{caseData.ocr_text}</div>
              </div>
            )}
          </div>
        </div>

        {/* Right: Specialty + Matched Doctors */}
        <div className="space-y-5">
          {/* Suggested specialty */}
          {caseData.suggested_specialty && (
            <div className="glass-card p-5">
              <div className="flex items-center gap-2 mb-3">
                <Stethoscope className="w-4 h-4 text-teal-400" />
                <h3 className="text-white font-medium text-sm">Suggested Specialty</h3>
              </div>
              <div className="text-xl font-bold gradient-text">{caseData.suggested_specialty}</div>
              {summary?.specialty_reasoning && (
                <p className="text-slate-400 text-xs mt-2">{summary.specialty_reasoning}</p>
              )}
            </div>
          )}

          {/* Matched Doctors */}
          <div>
            <h3 className="text-white font-medium text-sm mb-3">Matched Doctors ({doctors.length})</h3>
            {doctors.length === 0 ? (
              <div className="glass-card p-5 text-center text-slate-400 text-sm">
                No doctors found for this specialty.
              </div>
            ) : (
              <div className="space-y-3">
                {doctors.map((doc) => (
                  <DoctorCard
                    key={doc.id}
                    doctor={doc}
                    caseId={caseData.id}
                    onBooked={() => toast.success('Appointment booked!')}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
