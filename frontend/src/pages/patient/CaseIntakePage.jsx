import { useState, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { useDropzone } from 'react-dropzone'
import { Upload, ChevronRight, ChevronLeft, FileText, X, Info } from 'lucide-react'
import { casesApi } from '../../services/api'
import toast from 'react-hot-toast'

const STEPS = ['Symptoms', 'History', 'Documents', 'Review']

const SPECIALTIES = [
  'General Medicine', 'Cardiology', 'Dermatology', 'Orthopedics',
  'Neurology', 'Psychiatry', 'Gynecology', 'Pediatrics',
  'Endocrinology', 'Gastroenterology', 'Pulmonology', 'Nephrology',
]

function StepIndicator({ current, steps }) {
  return (
    <div className="flex items-center gap-0 mb-8">
      {steps.map((s, i) => (
        <div key={s} className="flex items-center flex-1">
          <div className="flex items-center gap-2">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
              i < current ? 'bg-teal-500 text-white' :
              i === current ? 'bg-brand-500 text-white' :
              'bg-white/10 text-slate-500'
            }`}>
              {i < current ? '✓' : i + 1}
            </div>
            <span className={`text-sm font-medium hidden sm:block ${i === current ? 'text-white' : 'text-slate-500'}`}>
              {s}
            </span>
          </div>
          {i < steps.length - 1 && (
            <div className={`flex-1 h-0.5 mx-2 transition-all ${i < current ? 'bg-teal-500' : 'bg-white/10'}`} />
          )}
        </div>
      ))}
    </div>
  )
}

export default function CaseIntakePage() {
  const navigate = useNavigate()
  const [step, setStep] = useState(0)
  const [loading, setLoading] = useState(false)
  const [uploadedFile, setUploadedFile] = useState(null)
  const [createdCaseId, setCreatedCaseId] = useState(null)

  const [form, setForm] = useState({
    chief_complaint: '',
    symptoms: '',
    symptom_duration: '',
    medical_history: '',
    current_medicines: '',
    allergies: '',
    additional_notes: '',
  })

  const setField = (key, val) => setForm((f) => ({ ...f, [key]: val }))

  const onDrop = useCallback((accepted) => {
    if (accepted[0]) setUploadedFile(accepted[0])
  }, [])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'image/*': ['.png', '.jpg', '.jpeg', '.bmp', '.tiff'],
      'application/pdf': ['.pdf'],
    },
    maxFiles: 1,
    maxSize: 10 * 1024 * 1024, // 10MB
  })

  const handleSubmit = async () => {
    if (!form.chief_complaint.trim()) {
      toast.error('Please describe your chief complaint')
      return
    }
    if (!form.symptoms.trim()) {
      toast.error('Please describe your symptoms')
      return
    }

    setLoading(true)
    try {
      // Step 1: Create case
      toast.loading('Creating case and running AI analysis...', { id: 'case-create' })
      const res = await casesApi.create(form)
      const newCase = res.data
      setCreatedCaseId(newCase.id)

      // Step 2: Upload document if provided
      if (uploadedFile) {
        toast.loading('Uploading and extracting document text (OCR)...', { id: 'case-create' })
        const formData = new FormData()
        formData.append('file', uploadedFile)
        await casesApi.uploadDocument(newCase.id, formData)
      }

      toast.success('Case submitted! AI analysis complete.', { id: 'case-create' })
      navigate(`/patient/case/${newCase.id}`)
    } catch (err) {
      toast.dismiss('case-create')
      const msg = err.response?.data?.detail || 'Failed to submit case. Please try again.'
      toast.error(msg)
    } finally {
      setLoading(false)
    }
  }

  const canNext = () => {
    if (step === 0) return form.chief_complaint.trim() && form.symptoms.trim()
    return true
  }

  return (
    <div className="max-w-2xl mx-auto animate-fade-in">
      <div className="mb-6">
        <h1 className="section-title">New Case</h1>
        <p className="section-subtitle">Tell us about your symptoms and we'll match you to the right doctor</p>
      </div>

      <div className="glass-card p-6 lg:p-8">
        <StepIndicator current={step} steps={STEPS} />

        {/* Step 0: Symptoms */}
        {step === 0 && (
          <div className="space-y-5 animate-slide-up">
            <h2 className="text-lg font-semibold text-white mb-4">What brings you in today?</h2>

            <div>
              <label className="form-label">Chief Complaint <span className="text-red-400">*</span></label>
              <input
                id="intake-chief-complaint"
                type="text"
                placeholder="e.g., Chest pain and shortness of breath"
                value={form.chief_complaint}
                onChange={(e) => setField('chief_complaint', e.target.value)}
                className="form-input"
              />
            </div>

            <div>
              <label className="form-label">Describe your symptoms in detail <span className="text-red-400">*</span></label>
              <textarea
                id="intake-symptoms"
                placeholder="Describe all symptoms you're experiencing — location, nature, severity..."
                value={form.symptoms}
                onChange={(e) => setField('symptoms', e.target.value)}
                className="form-textarea"
                rows={5}
              />
            </div>

            <div>
              <label className="form-label">How long have you had these symptoms?</label>
              <input
                id="intake-duration"
                type="text"
                placeholder="e.g., 3 days, 2 weeks, 1 month"
                value={form.symptom_duration}
                onChange={(e) => setField('symptom_duration', e.target.value)}
                className="form-input"
              />
            </div>
          </div>
        )}

        {/* Step 1: History */}
        {step === 1 && (
          <div className="space-y-5 animate-slide-up">
            <h2 className="text-lg font-semibold text-white mb-4">Your Medical History</h2>

            <div>
              <label className="form-label">Past Medical History</label>
              <textarea
                id="intake-history"
                placeholder="Past conditions, surgeries, hospitalizations..."
                value={form.medical_history}
                onChange={(e) => setField('medical_history', e.target.value)}
                className="form-textarea"
                rows={4}
              />
            </div>

            <div>
              <label className="form-label">Current Medications</label>
              <textarea
                id="intake-medicines"
                placeholder="List all medicines you're currently taking with dosages..."
                value={form.current_medicines}
                onChange={(e) => setField('current_medicines', e.target.value)}
                className="form-textarea"
                rows={3}
              />
            </div>

            <div>
              <label className="form-label">Known Allergies</label>
              <input
                id="intake-allergies"
                type="text"
                placeholder="e.g., Penicillin, Sulfa drugs, None known"
                value={form.allergies}
                onChange={(e) => setField('allergies', e.target.value)}
                className="form-input"
              />
            </div>

            <div>
              <label className="form-label">Additional Notes</label>
              <textarea
                id="intake-notes"
                placeholder="Family history, lifestyle factors, or anything else relevant..."
                value={form.additional_notes}
                onChange={(e) => setField('additional_notes', e.target.value)}
                className="form-textarea"
                rows={3}
              />
            </div>
          </div>
        )}

        {/* Step 2: Documents */}
        {step === 2 && (
          <div className="space-y-5 animate-slide-up">
            <h2 className="text-lg font-semibold text-white mb-2">Upload Reports or Prescriptions</h2>
            <p className="text-slate-400 text-sm mb-4">Optional — upload a prescription, lab report, or medical document. We'll extract the text automatically.</p>

            <div
              {...getRootProps()}
              className={`border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition-all ${
                isDragActive
                  ? 'border-brand-400 bg-brand-500/10'
                  : uploadedFile
                  ? 'border-teal-500/50 bg-teal-500/5'
                  : 'border-white/20 hover:border-white/40 hover:bg-white/5'
              }`}
            >
              <input {...getInputProps()} id="intake-document" />
              {uploadedFile ? (
                <div className="flex items-center justify-center gap-3">
                  <FileText className="w-8 h-8 text-teal-400" />
                  <div className="text-left">
                    <div className="text-white font-medium text-sm">{uploadedFile.name}</div>
                    <div className="text-slate-400 text-xs">{(uploadedFile.size / 1024).toFixed(1)} KB</div>
                  </div>
                  <button
                    type="button"
                    onClick={(e) => { e.stopPropagation(); setUploadedFile(null) }}
                    className="ml-2 text-slate-500 hover:text-red-400"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <div>
                  <Upload className="w-10 h-10 text-slate-500 mx-auto mb-3" />
                  <p className="text-slate-300 font-medium text-sm mb-1">
                    {isDragActive ? 'Drop it here!' : 'Drag & drop or click to upload'}
                  </p>
                  <p className="text-slate-500 text-xs">PNG, JPG, PDF up to 10MB</p>
                </div>
              )}
            </div>

            <div className="flex items-start gap-2 bg-brand-500/10 border border-brand-500/20 rounded-xl p-3">
              <Info className="w-4 h-4 text-brand-400 flex-shrink-0 mt-0.5" />
              <p className="text-brand-300 text-xs">
                Uploaded documents are processed with OCR to extract text. Original files are stored securely and not publicly accessible.
              </p>
            </div>
          </div>
        )}

        {/* Step 3: Review */}
        {step === 3 && (
          <div className="space-y-4 animate-slide-up">
            <h2 className="text-lg font-semibold text-white mb-4">Review your case</h2>

            <div className="space-y-3">
              {[
                { label: 'Chief Complaint', value: form.chief_complaint },
                { label: 'Symptoms', value: form.symptoms },
                { label: 'Duration', value: form.symptom_duration || '—' },
                { label: 'Medical History', value: form.medical_history || '—' },
                { label: 'Current Medications', value: form.current_medicines || '—' },
                { label: 'Allergies', value: form.allergies || '—' },
              ].map(({ label, value }) => (
                <div key={label} className="bg-white/5 rounded-xl px-4 py-3">
                  <div className="text-slate-400 text-xs font-medium mb-0.5">{label}</div>
                  <div className="text-white text-sm">{value}</div>
                </div>
              ))}

              {uploadedFile && (
                <div className="bg-white/5 rounded-xl px-4 py-3">
                  <div className="text-slate-400 text-xs font-medium mb-0.5">Document</div>
                  <div className="text-white text-sm flex items-center gap-2">
                    <FileText className="w-3.5 h-3.5 text-teal-400" />
                    {uploadedFile.name}
                  </div>
                </div>
              )}
            </div>

            <div className="bg-amber-500/10 border border-amber-500/20 rounded-xl p-3 text-xs text-amber-300">
              <strong>Consent Notice:</strong> By submitting, you consent to this case being structured by AI and shared with matched doctors you select. AI provides organizational assistance only — not medical diagnosis or advice.
            </div>
          </div>
        )}

        {/* Navigation */}
        <div className="flex items-center justify-between mt-8">
          <button
            type="button"
            onClick={() => setStep((s) => s - 1)}
            disabled={step === 0}
            className="btn-secondary flex items-center gap-2 disabled:opacity-30"
          >
            <ChevronLeft className="w-4 h-4" />
            Back
          </button>

          {step < STEPS.length - 1 ? (
            <button
              type="button"
              onClick={() => setStep((s) => s + 1)}
              disabled={!canNext()}
              className="btn-primary flex items-center gap-2"
            >
              Next
              <ChevronRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              id="intake-submit"
              type="button"
              onClick={handleSubmit}
              disabled={loading}
              className="btn-primary flex items-center gap-2"
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Submitting...
                </>
              ) : (
                <>Submit Case & Analyze</>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
