import React, { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Loader2,
  MapPin,
  Phone,
  Clock,
  Upload,
  Sparkles,
  AlertCircle,
} from 'lucide-react';
import { STUDIO_INFO, type ServiceItem, type SiteSettingsRecord } from '../data/studioData';
import { qualifyProjectLead } from '../lib/aiDesignService';
import { submitStudioEnquiry } from '../lib/cmsService';
import { ScrollReveal } from './ScrollReveal';

interface MultiStepEnquirySectionProps {
  services: ServiceItem[];
  settings: SiteSettingsRecord;
}

const PROPERTY_TYPES = ['Independent Residence / Villa', 'Apartment', 'Commercial Space', 'Renovation'];
const BUDGET_TIERS = ['₹15L – ₹35L', '₹35L – ₹75L', '₹75L – ₹1.5 Cr', '₹1.5 Cr+', 'Discuss With Architect'];
const STYLE_PREFS = [
  'Contemporary Warm Minimalism',
  'Tropical Kerala Modern',
  'Timeless Classic Elegance',
  'Quiet Luxury Sanctuary',
];

export const MultiStepEnquirySection: React.FC<MultiStepEnquirySectionProps> = ({
  services,
  settings,
}) => {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [location, setLocation] = useState('Ernakulam, Kerala');

  const [propertyType, setPropertyType] = useState(PROPERTY_TYPES[0]);
  const [discipline, setDiscipline] = useState(services[0]?.title || 'Interior Design');
  const [budget, setBudget] = useState(BUDGET_TIERS[1]);
  const [preferredStyle, setPreferredStyle] = useState(STYLE_PREFS[0]);

  const [message, setMessage] = useState('');
  const [attachments, setAttachments] = useState<string[]>([]);

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);

  const qualification = useMemo(
    () => qualifyProjectLead({ propertyType, discipline, budget, location }),
    [propertyType, discipline, budget, location]
  );

  const handleFileAttach = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;
    const names = Array.from(files).map((f) => f.name);
    setAttachments((prev) => [...prev, ...names].slice(0, 6));
    e.target.value = '';
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setErrorMsg(null);
    try {
      const refId = await submitStudioEnquiry({
        name,
        email,
        phone,
        location,
        propertyType,
        discipline,
        budget,
        preferredStyle,
        message,
        leadCategory: qualification.tier,
        attachmentNames: attachments.join(', '),
      });
      setSubmittedRef(refId);
    } catch (err) {
      const text = err instanceof Error ? err.message : 'Unable to submit enquiry right now.';
      setErrorMsg(text.startsWith('{') ? 'Unable to submit enquiry right now. Please try again.' : text);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      id="enquiry"
      className="relative w-full bg-[#F5F1EA] text-[#141311] py-24 lg:py-32 border-t border-[#141311]/10"
    >
      <div className="max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Left 5 Cols: Studio Invitation & Verified Address */}
          <div className="lg:col-span-5 space-y-8">
            <div>
              <span className="text-xs uppercase tracking-[0.24em] text-[#9E7B56]">
                11 · Private Project Consultation
              </span>
              <ScrollReveal className="mt-3">
                <h2 className="font-editorial text-[clamp(2.6rem,4.8vw,4.5rem)] leading-[1.03] font-light text-[#141311]">
                  Let&apos;s Begin Designing Your Space.
                </h2>
              </ScrollReveal>
              <p className="mt-4 text-sm sm:text-base text-[#524A41] font-light leading-relaxed">
                Complete this three-step project dossier so our architects can review your site,
                aesthetic preferences, and scope ahead of our discovery meeting.
              </p>
            </div>

            <div className="bg-[#141311] text-[#FAF8F4] p-7 space-y-5 text-xs">
              <div className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-[#B59168] shrink-0 mt-0.5" />
                <p className="text-[#DDD6CB] leading-relaxed">{STUDIO_INFO.address}</p>
              </div>
              <div className="flex items-start gap-3">
                <Phone className="w-4 h-4 text-[#B59168] shrink-0 mt-0.5" />
                <p className="text-[#DDD6CB]">
                  {settings.primaryPhone}
                  {settings.secondaryPhone ? ` · ${settings.secondaryPhone}` : ''}
                </p>
              </div>
              <div className="flex items-start gap-3">
                <Clock className="w-4 h-4 text-[#B59168] shrink-0 mt-0.5" />
                <p className="text-[#DDD6CB]">{settings.studioHours}</p>
              </div>
            </div>

            {/* Live AI Lead Qualification Classification Preview */}
            <div className="border border-[#141311]/12 bg-[#FAF8F4] p-6 space-y-2">
              <div className="flex items-center gap-2 text-[11px] uppercase tracking-[0.18em] text-[#9E7B56]">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Recommended Commission Track</span>
              </div>
              <p className="font-editorial text-2xl text-[#141311]">{qualification.tier}</p>
              <p className="text-xs text-[#524A41] font-light leading-relaxed">
                {qualification.summaryNote}
              </p>
            </div>
          </div>

          {/* Right 7 Cols: 3-Step Qualified Enquiry Form */}
          <div className="lg:col-span-7 bg-[#FAF8F4] border border-[#141311]/14 p-7 sm:p-10">
            {submittedRef ? (
              <div className="py-10 space-y-5">
                <CheckCircle2 className="w-11 h-11 text-[#9E7B56]" />
                <h3 className="font-editorial text-4xl font-light text-[#141311]">
                  Project Enquiry Received
                </h3>
                <p className="text-sm text-[#524A41] leading-relaxed max-w-xl">
                  Thank you, <strong className="text-[#141311] font-medium">{name}</strong>. Your
                  dossier for <strong className="text-[#141311] font-medium">{propertyType}</strong>{' '}
                  ({discipline}) has been logged under our{' '}
                  <strong className="text-[#141311] font-medium">{qualification.tier}</strong> track.
                </p>
                <p className="text-xs uppercase tracking-[0.16em] text-[#8B7F71] tabular-nums">
                  Studio Reference: {submittedRef}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSubmittedRef(null);
                    setStep(1);
                    setMessage('');
                    setAttachments([]);
                  }}
                  className="cursor-pointer mt-4 px-6 py-3 bg-[#141311] text-[#FAF8F4] text-xs uppercase tracking-[0.16em] hover:bg-[#9E7B56] transition-colors"
                >
                  Submit Another Enquiry
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit}>
                {/* Step Progress Bar */}
                <div className="flex items-center justify-between gap-2 pb-6 mb-7 border-b border-[#141311]/12 text-[11px] uppercase tracking-[0.16em]">
                  {[
                    { num: 1 as const, label: '01 · Contact' },
                    { num: 2 as const, label: '02 · Project Scope' },
                    { num: 3 as const, label: '03 · Vision & Files' },
                  ].map((s) => (
                    <button
                      key={s.num}
                      type="button"
                      onClick={() => setStep(s.num)}
                      className={`cursor-pointer pb-1 border-b-2 transition-colors ${
                        step === s.num
                          ? 'border-[#9E7B56] text-[#141311] font-medium'
                          : 'border-transparent text-[#8B7F71] hover:text-[#141311]'
                      }`}
                    >
                      {s.label}
                    </button>
                  ))}
                </div>

                {errorMsg && (
                  <div className="mb-5 flex items-start gap-2.5 p-3.5 bg-[#9E7B56]/12 border border-[#9E7B56]/40 text-xs text-[#141311]">
                    <AlertCircle className="w-4 h-4 text-[#9E7B56] shrink-0 mt-0.5" />
                    <span>{errorMsg}</span>
                  </div>
                )}

                <AnimatePresence mode="wait">
                  {step === 1 && (
                    <motion.div
                      key="step-1"
                      initial={{ opacity: 0, x: 12 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -12 }}
                      transition={{ duration: 0.25 }}
                      className="space-y-5"
                    >
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                        <div>
                          <label htmlFor="enq-name" className="block text-xs uppercase tracking-[0.14em] text-[#6E6357] mb-2">
                            Full Name *
                          </label>
                          <input
                            id="enq-name"
                            type="text"
                            required
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="Your full name"
                            className="w-full bg-transparent border-b border-[#141311]/25 py-2.5 text-sm text-[#141311] focus:outline-none focus:border-[#9E7B56]"
                          />
                        </div>
                        <div>
                          <label htmlFor="enq-email" className="block text-xs uppercase tracking-[0.14em] text-[#6E6357] mb-2">
                            Email Address *
                          </label>
                          <input
                            id="enq-email"
                            type="email"
                            required
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="you@domain.com"
                            className="w-full bg-transparent border-b border-[#141311]/25 py-2.5 text-sm text-[#141311] focus:outline-none focus:border-[#9E7B56]"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                        <div>
                          <label htmlFor="enq-phone" className="block text-xs uppercase tracking-[0.14em] text-[#6E6357] mb-2">
                            Phone Number
                          </label>
                          <input
                            id="enq-phone"
                            type="tel"
                            value={phone}
                            onChange={(e) => setPhone(e.target.value)}
                            placeholder="+91"
                            className="w-full bg-transparent border-b border-[#141311]/25 py-2.5 text-sm text-[#141311] focus:outline-none focus:border-[#9E7B56]"
                          />
                        </div>
                        <div>
                          <label htmlFor="enq-location" className="block text-xs uppercase tracking-[0.14em] text-[#6E6357] mb-2">
                            Project Location
                          </label>
                          <input
                            id="enq-location"
                            type="text"
                            value={location}
                            onChange={(e) => setLocation(e.target.value)}
                            placeholder="City / District"
                            className="w-full bg-transparent border-b border-[#141311]/25 py-2.5 text-sm text-[#141311] focus:outline-none focus:border-[#9E7B56]"
                          />
                        </div>
                      </div>

                      <div className="pt-4 flex justify-end">
                        <button
                          type="button"
                          onClick={() => setStep(2)}
                          className="cursor-pointer inline-flex items-center gap-2 bg-[#141311] text-[#FAF8F4] px-7 py-3.5 text-xs uppercase tracking-[0.18em] hover:bg-[#9E7B56] transition-colors"
                        >
                          <span>Continue to Scope</span>
                          <ArrowRight className="w-4 h-4" />
                        </button>
                      </div>
                    </motion.div>
                  )}

                  {step === 2 && (
                    <motion.div
                      key="step-2"
                      initial={{ opacity: 0, x: 12 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -12 }}
                      transition={{ duration: 0.25 }}
                      className="space-y-5"
                    >
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                        <div>
                          <label htmlFor="enq-prop" className="block text-xs uppercase tracking-[0.14em] text-[#6E6357] mb-2">
                            Property Type
                          </label>
                          <select
                            id="enq-prop"
                            value={propertyType}
                            onChange={(e) => setPropertyType(e.target.value)}
                            className="w-full bg-[#F5F1EA] border border-[#141311]/18 px-3 py-2.5 text-sm text-[#141311] focus:outline-none focus:border-[#9E7B56]"
                          >
                            {PROPERTY_TYPES.map((p) => (
                              <option key={p} value={p}>
                                {p}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label htmlFor="enq-disc" className="block text-xs uppercase tracking-[0.14em] text-[#6E6357] mb-2">
                            Project Type / Discipline
                          </label>
                          <select
                            id="enq-disc"
                            value={discipline}
                            onChange={(e) => setDiscipline(e.target.value)}
                            className="w-full bg-[#F5F1EA] border border-[#141311]/18 px-3 py-2.5 text-sm text-[#141311] focus:outline-none focus:border-[#9E7B56]"
                          >
                            {services.map((s) => (
                              <option key={s.id} value={s.title}>
                                {s.title}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                        <div>
                          <label htmlFor="enq-budget" className="block text-xs uppercase tracking-[0.14em] text-[#6E6357] mb-2">
                            Estimated Budget
                          </label>
                          <select
                            id="enq-budget"
                            value={budget}
                            onChange={(e) => setBudget(e.target.value)}
                            className="w-full bg-[#F5F1EA] border border-[#141311]/18 px-3 py-2.5 text-sm text-[#141311] focus:outline-none focus:border-[#9E7B56]"
                          >
                            {BUDGET_TIERS.map((b) => (
                              <option key={b} value={b}>
                                {b}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label htmlFor="enq-style" className="block text-xs uppercase tracking-[0.14em] text-[#6E6357] mb-2">
                            Preferred Style
                          </label>
                          <select
                            id="enq-style"
                            value={preferredStyle}
                            onChange={(e) => setPreferredStyle(e.target.value)}
                            className="w-full bg-[#F5F1EA] border border-[#141311]/18 px-3 py-2.5 text-sm text-[#141311] focus:outline-none focus:border-[#9E7B56]"
                          >
                            {STYLE_PREFS.map((st) => (
                              <option key={st} value={st}>
                                {st}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>

                      <div className="pt-4 flex items-center justify-between gap-4">
                        <button
                          type="button"
                          onClick={() => setStep(1)}
                          className="cursor-pointer inline-flex items-center gap-2 text-xs uppercase tracking-[0.16em] text-[#6E6357] hover:text-[#141311]"
                        >
                          <ArrowLeft className="w-4 h-4" />
                          <span>Back</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setStep(3)}
                          className="cursor-pointer inline-flex items-center gap-2 bg-[#141311] text-[#FAF8F4] px-7 py-3.5 text-xs uppercase tracking-[0.18em] hover:bg-[#9E7B56] transition-colors"
                        >
                          <span>Continue to Requirements</span>
                          <ArrowRight className="w-4 h-4" />
                        </button>
                      </div>
                    </motion.div>
                  )}

                  {step === 3 && (
                    <motion.div
                      key="step-3"
                      initial={{ opacity: 0, x: 12 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -12 }}
                      transition={{ duration: 0.25 }}
                      className="space-y-5"
                    >
                      <div>
                        <label htmlFor="enq-req" className="block text-xs uppercase tracking-[0.14em] text-[#6E6357] mb-2">
                          Project Requirements &amp; Target Timeline
                        </label>
                        <textarea
                          id="enq-req"
                          rows={4}
                          value={message}
                          onChange={(e) => setMessage(e.target.value)}
                          placeholder="Share plot size, rooms needed, renovation goals, or expected move-in timeframe..."
                          className="w-full bg-[#F5F1EA] border border-[#141311]/18 p-3.5 text-sm text-[#141311] focus:outline-none focus:border-[#9E7B56] resize-none"
                        />
                      </div>

                      <div>
                        <span className="block text-xs uppercase tracking-[0.14em] text-[#6E6357] mb-2">
                          Attach Floor Plans or Reference Images (Optional)
                        </span>
                        <label className="cursor-pointer flex items-center justify-center gap-2.5 border border-dashed border-[#141311]/25 bg-[#F5F1EA] py-4 px-4 text-xs text-[#524A41] hover:border-[#9E7B56] transition-colors">
                          <Upload className="w-4 h-4 text-[#9E7B56]" />
                          <span>Select Floor Plans, Site Photos, or PDFs</span>
                          <input
                            type="file"
                            multiple
                            accept="image/*,.pdf"
                            onChange={handleFileAttach}
                            className="hidden"
                          />
                        </label>
                        {attachments.length > 0 && (
                          <p className="mt-2 text-xs text-[#6E6357]">
                            Attached: {attachments.join(', ')}
                          </p>
                        )}
                      </div>

                      <div className="pt-4 flex items-center justify-between gap-4">
                        <button
                          type="button"
                          onClick={() => setStep(2)}
                          className="cursor-pointer inline-flex items-center gap-2 text-xs uppercase tracking-[0.16em] text-[#6E6357] hover:text-[#141311]"
                        >
                          <ArrowLeft className="w-4 h-4" />
                          <span>Back</span>
                        </button>
                        <button
                          type="submit"
                          disabled={submitting}
                          className="cursor-pointer inline-flex items-center gap-2.5 bg-[#141311] text-[#FAF8F4] px-8 py-4 text-xs uppercase tracking-[0.18em] font-medium hover:bg-[#9E7B56] transition-colors disabled:opacity-60"
                        >
                          {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                          <span>{submitting ? 'Submitting Enquiry...' : 'Submit Qualified Enquiry'}</span>
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
