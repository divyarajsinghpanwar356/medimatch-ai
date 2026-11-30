import { AlertTriangle, Phone } from 'lucide-react'

export default function EmergencyBanner({ reason }) {
  return (
    <div className="emergency-banner animate-fade-in">
      <div className="w-10 h-10 rounded-full bg-red-500/20 flex items-center justify-center flex-shrink-0 mt-0.5">
        <AlertTriangle className="w-5 h-5 text-red-400 animate-pulse" />
      </div>
      <div className="flex-1">
        <h3 className="text-red-400 font-bold text-sm mb-1">⚠️ Potential Emergency Detected</h3>
        <p className="text-red-300 text-sm leading-relaxed">
          {reason || 'Your symptoms may indicate a medical emergency.'}
        </p>
        <p className="text-red-300/80 text-xs mt-2 font-medium">
          Please seek immediate in-person emergency care or call emergency services.
        </p>
        <div className="flex gap-3 mt-3">
          <a
            href="tel:102"
            className="inline-flex items-center gap-2 bg-red-500 text-white text-xs font-bold px-4 py-2 rounded-lg hover:bg-red-400 transition-colors"
          >
            <Phone className="w-3 h-3" />
            Call 102 (Ambulance)
          </a>
          <a
            href="tel:112"
            className="inline-flex items-center gap-2 bg-red-500/20 text-red-300 border border-red-500/40 text-xs font-bold px-4 py-2 rounded-lg hover:bg-red-500/30 transition-colors"
          >
            <Phone className="w-3 h-3" />
            Call 112 (Emergency)
          </a>
        </div>
      </div>
    </div>
  )
}
