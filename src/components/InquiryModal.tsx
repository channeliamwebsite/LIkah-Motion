import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, MapPin, Phone, Clock, CheckCircle2, Loader2, AlertCircle } from 'lucide-react';
import { STUDIO_INFO, type ServiceItem } from '../data/studioData';
import { submitStudioEnquiry } from '../lib/cmsService';

interface InquiryModalProps {
  open: boolean;
  initialSubject?: string;
  services: ServiceItem[];
  onClose: () => void;
}

export const InquiryModal: React.FC<InquiryModalProps> = ({
  open,
  initialSubject = '',
  services,
  onClose,
}) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [discipline, setDiscipline] = useState(services[0]?.title || 'Interior Design');
  const [notes, setNotes] = useState(initialSubject);
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);

  useEffect(() => {
    if (initialSubject) {
      setNotes(initialSubject);
    }
  }, [initialSubject]);

  useEffect(() => {
    if (services.length > 0 && !services.some((s) => s.title === discipline)) {
      setDiscipline(services[0].title);
    }
  }, [services, discipline]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) return;

    setSubmitting(true);
    setErrorMessage(null);
    try {
      const refId = await submitStudioEnquiry({
        name,
        email,
        phone,
        discipline,
        message: notes,
      });
      setSubmittedRef(refId);
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Unable to record your consultation request right now. Please try again or call our studio directly.';
      setErrorMessage(msg.startsWith('{') ? 'Unable to submit enquiry right now. Please try again.' : msg);
    } finally {
      setSubmitting(false);
    }
  };

  const handleResetAndClose = () => {
    setSubmittedRef(null);
    setErrorMessage(null);
    setName('');
    setEmail('');
    setPhone('');
    setNotes('');
    onClose();
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={handleResetAndClose}
          className="fixed inset-0 z-[125] bg-[#141311]/82 backdrop-blur-sm flex items-center justify-center p-4 sm:p-8 overflow-y-auto"
        >
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-4xl bg-[#F5F1EA] text-[#141311] border border-[#141311]/15 grid grid-cols-1 lg:grid-cols-12 overflow-hidden shadow-2xl"
          >
            <button
              type="button"
              onClick={handleResetAndClose}
              aria-label="Close studio inquiry dialog"
              className="cursor-pointer absolute top-5 right-5 z-10 p-2 text-[#141311] hover:text-[#9E7B56] transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Left Column: Verified LIKAH Studio Details */}
            <div className="lg:col-span-5 bg-[#141311] text-[#FAF8F4] p-8 sm:p-10 flex flex-col justify-between">
              <div>
                <span className="text-xs uppercase tracking-[0.22em] text-[#B59168]">
                  Studio Consultation
                </span>
                <h2 className="font-editorial text-4xl font-light mt-3 leading-tight">
                  Start Your Space With LIKAH
                </h2>
                <p className="mt-4 text-sm text-[#DDD6CB]/80 leading-relaxed font-light">
                  Share your site, aspirations, and timeline. Our studio team in Kerala will
                  schedule a private discovery consultation.
                </p>
              </div>

              <div className="mt-10 space-y-5 text-xs text-[#DDD6CB]/85">
                <div className="flex items-start gap-3">
                  <MapPin className="w-4 h-4 text-[#B59168] shrink-0 mt-0.5" />
                  <p className="leading-relaxed">{STUDIO_INFO.address}</p>
                </div>
                <div className="flex items-start gap-3">
                  <Phone className="w-4 h-4 text-[#B59168] shrink-0 mt-0.5" />
                  <p>{STUDIO_INFO.phones.join(' · ')}</p>
                </div>
                <div className="flex items-start gap-3">
                  <Clock className="w-4 h-4 text-[#B59168] shrink-0 mt-0.5" />
                  <p>{STUDIO_INFO.hours}</p>
                </div>
              </div>
            </div>

            {/* Right Column: Consultation Brief Form */}
            <div className="lg:col-span-7 p-8 sm:p-10">
              {submittedRef ? (
                <div className="h-full flex flex-col justify-center py-10">
                  <CheckCircle2 className="w-10 h-10 text-[#9E7B56] mb-5" />
                  <h3 className="font-editorial text-3xl text-[#141311]">
                    Consultation Request Received
                  </h3>
                  <p className="mt-3 text-sm text-[#524A41] leading-relaxed">
                    Thank you, {name}. Your brief for{' '}
                    <strong className="text-[#141311] font-medium">{discipline}</strong> has been
                    logged with our studio desk in Mulanthuruthy, Kerala. You may also reach us
                    directly at {STUDIO_INFO.phones[0]}.
                  </p>
                  <p className="mt-3 text-[11px] tracking-[0.14em] text-[#8B7F71] uppercase tabular-nums">
                    Reference: {submittedRef}
                  </p>
                  <div className="mt-8">
                    <button
                      type="button"
                      onClick={handleResetAndClose}
                      className="cursor-pointer px-6 py-3 bg-[#141311] text-[#FAF8F4] text-xs uppercase tracking-[0.16em] hover:bg-[#9E7B56] transition-colors"
                    >
                      Return to LIKAH
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5">
                  {errorMessage && (
                    <div className="flex items-start gap-2.5 p-3.5 bg-[#9E7B56]/12 border border-[#9E7B56]/40 text-xs text-[#141311]">
                      <AlertCircle className="w-4 h-4 text-[#9E7B56] shrink-0 mt-0.5" />
                      <span>{errorMessage}</span>
                    </div>
                  )}

                  <div>
                    <label
                      htmlFor="likah-name"
                      className="block text-xs uppercase tracking-[0.14em] text-[#6E6357] mb-2"
                    >
                      Full Name *
                    </label>
                    <input
                      id="likah-name"
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Your name"
                      className="w-full bg-transparent border-b border-[#141311]/25 py-2.5 text-sm text-[#141311] focus:outline-none focus:border-[#9E7B56]"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label
                        htmlFor="likah-email"
                        className="block text-xs uppercase tracking-[0.14em] text-[#6E6357] mb-2"
                      >
                        Email Address *
                      </label>
                      <input
                        id="likah-email"
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@domain.com"
                        className="w-full bg-transparent border-b border-[#141311]/25 py-2.5 text-sm text-[#141311] focus:outline-none focus:border-[#9E7B56]"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="likah-phone"
                        className="block text-xs uppercase tracking-[0.14em] text-[#6E6357] mb-2"
                      >
                        Phone Number
                      </label>
                      <input
                        id="likah-phone"
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+91"
                        className="w-full bg-transparent border-b border-[#141311]/25 py-2.5 text-sm text-[#141311] focus:outline-none focus:border-[#9E7B56]"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="likah-discipline"
                      className="block text-xs uppercase tracking-[0.14em] text-[#6E6357] mb-2"
                    >
                      Primary Discipline
                    </label>
                    <select
                      id="likah-discipline"
                      value={discipline}
                      onChange={(e) => setDiscipline(e.target.value)}
                      className="w-full bg-[#F5F1EA] border-b border-[#141311]/25 py-2.5 text-sm text-[#141311] focus:outline-none focus:border-[#9E7B56]"
                    >
                      {services.map((s) => (
                        <option key={s.id} value={s.title}>
                          {s.title}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="likah-notes"
                      className="block text-xs uppercase tracking-[0.14em] text-[#6E6357] mb-2"
                    >
                      Project Vision &amp; Location
                    </label>
                    <textarea
                      id="likah-notes"
                      rows={3}
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Tell us about your space, plot, or interior goals..."
                      className="w-full bg-transparent border-b border-[#141311]/25 py-2.5 text-sm text-[#141311] focus:outline-none focus:border-[#9E7B56] resize-none"
                    />
                  </div>

                  <div className="pt-3">
                    <button
                      type="submit"
                      disabled={submitting}
                      className="cursor-pointer disabled:opacity-60 inline-flex items-center justify-center gap-2.5 w-full sm:w-auto px-8 py-3.5 bg-[#141311] text-[#FAF8F4] text-xs uppercase tracking-[0.18em] font-medium hover:bg-[#9E7B56] transition-colors"
                    >
                      {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                      <span>{submitting ? 'Submitting Brief...' : 'Send Consultation Brief'}</span>
                    </button>
                  </div>
                </form>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
