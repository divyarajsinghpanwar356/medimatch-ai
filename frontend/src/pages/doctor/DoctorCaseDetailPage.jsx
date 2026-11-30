import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { ArrowLeft, Brain, FileText, AlertTriangle, User, Info, Stethoscope } from 'lucide-react'
import { portalApi } from '../../services/api'
import { PageLoader } from '../../components/LoadingStates'
import EmergencyBanner from '../../components/EmergencyBanner'
import { format } from 'date-fns'

export default function DoctorCaseDetailPage() {
  const { id } = useParams()
  const [caseData, setCaseData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    portalApi.getCase(id)
      .then((res) => setCaseData(res.data))
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [id])

  if (loading) return <PageLoader text="Loading case details..." />
  if (!caseData) return <div className="text-center text-slate-400 py-20">Case not found or access denied.</div>

  const summary = caseData.llm_summary

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Link to="/doctor/cases" className="text-slate-400 hover:text-white">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div>
          <h1 className="section-title">Case #{caseData.case_id}</h1>
          <p className="text-slate-400 text-sm">
            Submitted {caseData.created_at ? format(new Date(caseData.created_at), 'PPP') : ''} ·
            Consent granted {caseData.consent_granted_at ? format(new Date(caseData.consent_granted_at), 'PPP') : ''}
          </p>
        </div>
      </div>

      {/* Emergency */}
      {caseData.urgency_flag && (
        <EmergencyBanner reason={caseData.urgency_reason || summary?.urgency_reason} />
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: AI summary + raw data */}
        <div className="lg:col-span-2 space-y-5">
          {/* AI summary */}
          {summary && (
            <div className="glass-card p-6 space-y-4">
              <div className="flex items-center gap-2 mb-1">
                <Brain className="w-5 h-5 text-brand-400" />
                <h2 className="text-white font-semibold">AI-Organized Case Summary</h2>
                <span className="text-xs text-slate-500 ml-auto bg-white/5 px-2 py-0.5 rounded-full">AI-generated</span>
              </div>

              {summary.doctor_summary && (
                <div className="bg-brand-500/10 border border-brand-500/20 rounded-xl p-4">
                  <div className="text-xs text-brand-300 font-medium mb-2">Summary for Review</div>
                  <p className="text-slate-200 text-sm leading-relaxed">{summary.doctor_summary}</p>
                </div>
              )}

              <div className="grid sm:grid-cols-2 gap-3">
                {[
                  { label: 'Chief Complaint', value: summary.chief_complaint },
                  { label: 'Symptom Timeline', value: summary.symptom_timeline },
                  { label: 'Relevant History', value: summary.relevant_history },
                  { label: 'Current Medications', value: summary.current_medications },
                  { label: 'Allergies', value: summary.allergies },
                  { label: 'Specialty Reasoning', value: summary.specialty_reasoning },
                ].filter(({ value }) => value).map(({ label, value }) => (
                  <div key={label} className="bg-white/5 rounded-xl p-3">
                    <div className="text-slate-400 text-xs font-medium mb-1">{label}</div>
                    <div className="text-slate-200 text-sm">{value}</div>
                  </div>
                ))}
              </div>

              {summary.key_findings_from_documents && (
                <div className="bg-white/5 rounded-xl p-3">
                  <div className="flex items-center gap-1.5 mb-1">
                    <FileText className="w-3.5 h-3.5 text-teal-400" />
                    <div className="text-slate-400 text-xs font-medium">Document Findings (OCR)</div>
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

          {/* Raw input */}
          <div className="glass-card p-6 space-y-3">
            <h2 className="text-white font-semibold mb-3">Patient's Original Input</h2>
            {[
              { label: 'Chief Complaint', value: caseData.chief_complaint },
              { label: 'Symptoms', value: caseData.symptoms },
              { label: 'Duration', value: caseData.symptom_duration },
              { label: 'Medical History', value: caseData.medical_history },
              { label: 'Current Medicines', value: caseData.current_medicines },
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
                <div className="flex items-center gap-1.5 mb-1">
                  <FileText className="w-3.5 h-3.5 text-teal-400" />
                  <div className="text-slate-400 text-xs font-medium">OCR Text ({caseData.document_filename})</div>
                </div>
                <div className="text-slate-400 text-xs font-mono whitespace-pre-wrap max-h-48 overflow-y-auto">{caseData.ocr_text}</div>
              </div>
            )}
          </div>
        </div>

        {/* Right: Patient info + specialty */}
        <div className="space-y-5">
          <div className="glass-card p-5 space-y-3">
            <div className="flex items-center gap-2 mb-2">
              <User className="w-4 h-4 text-teal-400" />
              <h3 className="text-white font-medium">Patient Info</h3>
            </div>
            {[
              { label: 'Name', value: caseData.patient_name },
              { label: 'Gender', value: caseData.patient_gender },
              { label: 'Date of Birth', value: caseData.patient_dob },
              { label: 'Blood Group', value: caseData.patient_blood_group },
              { label: 'Location', value: caseData.patient_location },
            ].filter(({ value }) => value).map(({ label, value }) => (
              <div key={label} className="flex items-center justify-between text-sm">
                <span className="text-slate-400">{label}</span>
                <span className="text-white font-medium">{value}</span>
              </div>
            ))}
          </div>

          {caseData.suggested_specialty && (
            <div className="glass-card p-5">
              <div className="flex items-center gap-2 mb-2">
                <Stethoscope className="w-4 h-4 text-teal-400" />
                <h3 className="text-white font-medium text-sm">Suggested Specialty</h3>
              </div>
              <div className="text-xl font-bold gradient-text">{caseData.suggested_specialty}</div>
            </div>
          )}

          {caseData.urgency_flag && (
            <div className="glass-card p-5 border-red-500/30 bg-red-500/5">
              <div className="flex items-center gap-2 mb-2">
                <AlertTriangle className="w-4 h-4 text-red-400" />
                <h3 className="text-red-400 font-medium text-sm">Urgency Level</h3>
              </div>
              <div className="text-red-300 text-sm font-semibold">{summary?.urgency_level?.toUpperCase()}</div>
              {caseData.urgency_reason && (
                <p className="text-red-400/70 text-xs mt-1">{caseData.urgency_reason}</p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
