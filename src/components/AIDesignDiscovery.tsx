import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Sparkles,
  Upload,
  X,
  CheckCircle2,
  ArrowUpRight,
  Loader2,
  Image as ImageIcon,
  FileText,
  Palette,
} from 'lucide-react';
import {
  generatePreliminaryDesignBrief,
  type PreliminaryDesignBrief,
  type UploadedDesignFile,
} from '../lib/aiDesignService';
import { submitAIDesignRequest } from '../lib/cmsService';
import { ScrollReveal } from './ScrollReveal';

interface AIDesignDiscoveryProps {
  onOpenInquiry: (subject?: string) => void;
}

const PROPERTY_TYPES = [
  'Independent Villa',
  'Residence / Bungalow',
  'Luxury Apartment',
  'Commercial / Studio',
  'Renovation / Facelift',
];

const ROOM_TYPES = [
  'Living Room',
  'Open Dining & Kitchen',
  'Master Bedroom Suite',
  'Modular Kitchen',
  'Complete Residence',
];

const STYLE_OPTIONS = [
  'Contemporary Warm Minimalism',
  'Tropical Kerala Modern',
  'Timeless Classic Elegance',
  'Quiet Luxury Sanctuary',
];

const COLOR_PREFERENCES = [
  'Warm Ivory & Natural Teak',
  'Earthy Stone & Fluted Sage',
  'Deep Charcoal & Muted Bronze',
  'Soft Alabaster & Taupe Linen',
];

const BUDGET_RANGES = [
  '₹15L – ₹35L',
  '₹35L – ₹75L',
  '₹75L – ₹1.5 Cr',
  '₹1.5 Cr+',
  'Advised During Costing Stage',
];

export const AIDesignDiscovery: React.FC<AIDesignDiscoveryProps> = ({ onOpenInquiry }) => {
  const [propertyType, setPropertyType] = useState(PROPERTY_TYPES[0]);
  const [roomType, setRoomType] = useState(ROOM_TYPES[0]);
  const [preferredStyle, setPreferredStyle] = useState(STYLE_OPTIONS[0]);
  const [colorPreference, setColorPreference] = useState(COLOR_PREFERENCES[0]);
  const [budget, setBudget] = useState(BUDGET_RANGES[1]);
  const [notes, setNotes] = useState('');
  const [files, setFiles] = useState<UploadedDesignFile[]>([]);

  const [generating, setGenerating] = useState(false);
  const [brief, setBrief] = useState<PreliminaryDesignBrief | null>(null);

  const [clientName, setClientName] = useState('');
  const [clientEmail, setClientEmail] = useState('');
  const [savingBrief, setSavingBrief] = useState(false);
  const [savedBriefRef, setSavedBriefRef] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);

  const handleFileUpload = (
    category: UploadedDesignFile['category'],
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const selected = e.target.files;
    if (!selected) return;
    const next: UploadedDesignFile[] = [];
    Array.from(selected).forEach((file) => {
      const previewUrl = file.type.startsWith('image/') ? URL.createObjectURL(file) : '';
      next.push({
        id: `${category}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        name: file.name,
        category,
        previewUrl,
        sizeLabel: `${Math.max(1, Math.round(file.size / 1024))} KB`,
      });
    });
    setFiles((prev) => [...prev, ...next].slice(0, 9));
    e.target.value = '';
  };

  const removeFile = (id: string) => {
    setFiles((prev) => prev.filter((f) => f.id !== id));
  };

  const handleGenerateBrief = async (e: React.FormEvent) => {
    e.preventDefault();
    setGenerating(true);
    setSavedBriefRef(null);
    setSaveError(null);
    try {
      const result = await generatePreliminaryDesignBrief({
        propertyType,
        roomType,
        preferredStyle,
        colorPreference,
        budget,
        notes,
        files,
      });
      setBrief(result);
    } finally {
      setGenerating(false);
    }
  };

  const handleSubmitBriefToStudio = async () => {
    if (!brief) return;
    setSavingBrief(true);
    setSaveError(null);
    try {
      const summaryText = `${brief.headline} | Style: ${brief.styleProfile} | Strategy: ${brief.spatialStrategy} | Files attached: ${files.map((f) => f.name).join(', ') || 'None'} | Notes: ${notes || 'None'}`;
      const id = await submitAIDesignRequest({
        clientName: clientName || undefined,
        clientEmail: clientEmail || undefined,
        propertyType,
        roomType,
        preferredStyle,
        colorPreference,
        budget,
        briefSummary: summaryText,
      });
      setSavedBriefRef(id);
    } catch (err) {
      setSaveError(
        err instanceof Error
          ? err.message
          : 'Could not save design brief right now. Please try again.'
      );
    } finally {
      setSavingBrief(false);
    }
  };

  return (
    <section
      id="ai-discovery"
      className="relative w-full bg-[#F5F1EA] text-[#141311] py-24 lg:py-32 border-t border-[#141311]/10"
    >
      <div className="max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-16">
        {/* Section Header */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end pb-12 border-b border-[#141311]/12">
          <div className="lg:col-span-7">
            <span className="text-xs uppercase tracking-[0.24em] text-[#9E7B56]">
              05 · AI Design Discovery Studio
            </span>
            <ScrollReveal className="mt-3">
              <h2 className="font-editorial text-[clamp(2.6rem,5.2vw,5rem)] leading-[1.02] font-light text-[#141311]">
                LET&apos;S IMAGINE YOUR SPACE.
              </h2>
            </ScrollReveal>
          </div>
          <div className="lg:col-span-5">
            <p className="text-sm sm:text-base text-[#524A41] font-light leading-relaxed">
              Share your room photographs, floor plans, style sensibilities, and budget range to
              generate a structured preliminary design brief, curated material direction, and
              conceptual inspiration moodboard for our architects.
            </p>
          </div>
        </div>

        <div className="mt-12 grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* LEFT 5 COLS: Interactive Configuration & Multi-File Upload */}
          <form
            onSubmit={handleGenerateBrief}
            className="lg:col-span-5 bg-[#FAF8F4] border border-[#141311]/12 p-7 sm:p-9 space-y-6"
          >
            <div>
              <span className="block text-[11px] uppercase tracking-[0.18em] text-[#8B7F71] mb-2.5">
                01 · Property Type
              </span>
              <div className="grid grid-cols-2 gap-2">
                {PROPERTY_TYPES.map((pt) => (
                  <button
                    key={pt}
                    type="button"
                    onClick={() => setPropertyType(pt)}
                    className={`cursor-pointer px-3 py-2 text-left text-xs transition-colors border ${
                      propertyType === pt
                        ? 'bg-[#141311] text-[#FAF8F4] border-[#141311]'
                        : 'bg-transparent text-[#2D2924] border-[#141311]/15 hover:border-[#9E7B56]'
                    }`}
                  >
                    {pt}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="ai-room-type"
                  className="block text-[11px] uppercase tracking-[0.18em] text-[#8B7F71] mb-2"
                >
                  02 · Room Focus
                </label>
                <select
                  id="ai-room-type"
                  value={roomType}
                  onChange={(e) => setRoomType(e.target.value)}
                  className="w-full bg-[#F5F1EA] border border-[#141311]/18 px-3 py-2.5 text-xs text-[#141311] focus:outline-none focus:border-[#9E7B56]"
                >
                  {ROOM_TYPES.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="ai-budget"
                  className="block text-[11px] uppercase tracking-[0.18em] text-[#8B7F71] mb-2"
                >
                  05 · Approximate Budget
                </label>
                <select
                  id="ai-budget"
                  value={budget}
                  onChange={(e) => setBudget(e.target.value)}
                  className="w-full bg-[#F5F1EA] border border-[#141311]/18 px-3 py-2.5 text-xs text-[#141311] focus:outline-none focus:border-[#9E7B56]"
                >
                  {BUDGET_RANGES.map((b) => (
                    <option key={b} value={b}>
                      {b}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <span className="block text-[11px] uppercase tracking-[0.18em] text-[#8B7F71] mb-2.5">
                03 · Preferred Interior Aesthetic
              </span>
              <div className="space-y-2">
                {STYLE_OPTIONS.map((style) => (
                  <button
                    key={style}
                    type="button"
                    onClick={() => setPreferredStyle(style)}
                    className={`cursor-pointer w-full px-3.5 py-2.5 text-left text-xs flex items-center justify-between border transition-colors ${
                      preferredStyle === style
                        ? 'bg-[#141311] text-[#FAF8F4] border-[#141311]'
                        : 'bg-transparent text-[#2D2924] border-[#141311]/15 hover:border-[#9E7B56]'
                    }`}
                  >
                    <span>{style}</span>
                    {preferredStyle === style && <Sparkles className="w-3.5 h-3.5 text-[#B59168]" />}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label
                htmlFor="ai-color-pref"
                className="block text-[11px] uppercase tracking-[0.18em] text-[#8B7F71] mb-2"
              >
                04 · Colour Palette Direction
              </label>
              <select
                id="ai-color-pref"
                value={colorPreference}
                onChange={(e) => setColorPreference(e.target.value)}
                className="w-full bg-[#F5F1EA] border border-[#141311]/18 px-3 py-2.5 text-xs text-[#141311] focus:outline-none focus:border-[#9E7B56]"
              >
                {COLOR_PREFERENCES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            {/* 06–08: Multi-Category File Upload */}
            <div>
              <span className="block text-[11px] uppercase tracking-[0.18em] text-[#8B7F71] mb-2.5">
                06–08 · Upload Space Photos, Floor Plans &amp; References
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <label className="cursor-pointer border border-dashed border-[#141311]/25 hover:border-[#9E7B56] bg-[#F5F1EA]/60 p-3 flex flex-col items-center justify-center text-center transition-colors">
                  <ImageIcon className="w-4 h-4 text-[#9E7B56] mb-1.5" />
                  <span className="text-[11px] font-medium text-[#141311]">Room Photos</span>
                  <span className="text-[10px] text-[#8B7F71]">JPG / PNG / WebP</span>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={(e) => handleFileUpload('room-photo', e)}
                    className="hidden"
                  />
                </label>

                <label className="cursor-pointer border border-dashed border-[#141311]/25 hover:border-[#9E7B56] bg-[#F5F1EA]/60 p-3 flex flex-col items-center justify-center text-center transition-colors">
                  <FileText className="w-4 h-4 text-[#9E7B56] mb-1.5" />
                  <span className="text-[11px] font-medium text-[#141311]">Floor Plans</span>
                  <span className="text-[10px] text-[#8B7F71]">Image / PDF</span>
                  <input
                    type="file"
                    accept="image/*,.pdf"
                    multiple
                    onChange={(e) => handleFileUpload('floor-plan', e)}
                    className="hidden"
                  />
                </label>

                <label className="cursor-pointer border border-dashed border-[#141311]/25 hover:border-[#9E7B56] bg-[#F5F1EA]/60 p-3 flex flex-col items-center justify-center text-center transition-colors">
                  <Upload className="w-4 h-4 text-[#9E7B56] mb-1.5" />
                  <span className="text-[11px] font-medium text-[#141311]">Inspiration</span>
                  <span className="text-[10px] text-[#8B7F71]">Reference Images</span>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={(e) => handleFileUpload('inspiration', e)}
                    className="hidden"
                  />
                </label>
              </div>

              {files.length > 0 && (
                <div className="mt-3 space-y-2">
                  {files.map((f) => (
                    <div
                      key={f.id}
                      className="flex items-center justify-between gap-3 bg-[#F5F1EA] border border-[#141311]/10 px-3 py-2 text-xs"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        {f.previewUrl ? (
                          <img
                            src={f.previewUrl}
                            alt={f.name}
                            className="w-8 h-8 object-cover shrink-0 border border-[#141311]/15"
                          />
                        ) : (
                          <FileText className="w-4 h-4 text-[#9E7B56] shrink-0" />
                        )}
                        <div className="min-w-0">
                          <p className="truncate text-[#141311] font-medium">{f.name}</p>
                          <p className="text-[10px] uppercase tracking-wider text-[#8B7F71]">
                            {f.category.replace('-', ' ')} · {f.sizeLabel}
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeFile(f.id)}
                        aria-label={`Remove ${f.name}`}
                        className="cursor-pointer p-1 text-[#6E6357] hover:text-[#141311]"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div>
              <label
                htmlFor="ai-notes"
                className="block text-[11px] uppercase tracking-[0.18em] text-[#8B7F71] mb-2"
              >
                Lifestyle Notes (Optional)
              </label>
              <textarea
                id="ai-notes"
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="E.g. Needs calm reading nook, warm wood dining, generous hidden storage..."
                className="w-full bg-[#F5F1EA] border border-[#141311]/18 p-3 text-xs text-[#141311] focus:outline-none focus:border-[#9E7B56] resize-none"
              />
            </div>

            <button
              type="submit"
              disabled={generating}
              className="cursor-pointer w-full inline-flex items-center justify-center gap-2.5 bg-[#141311] text-[#FAF8F4] px-6 py-4 text-xs uppercase tracking-[0.18em] font-medium hover:bg-[#9E7B56] transition-colors disabled:opacity-60"
            >
              {generating ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Synthesizing Preliminary Brief &amp; Moodboard...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 text-[#B59168]" />
                  <span>Generate AI Design Brief &amp; Moodboard</span>
                </>
              )}
            </button>
          </form>

          {/* RIGHT 7 COLS: Generated Preliminary Brief + Conceptual Moodboard */}
          <div className="lg:col-span-7">
            <AnimatePresence mode="wait">
              {!brief ? (
                <motion.div
                  key="ai-placeholder"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="bg-[#141311] text-[#FAF8F4] p-8 sm:p-12 border border-[#141311]"
                >
                  <span className="text-xs uppercase tracking-[0.22em] text-[#B59168]">
                    Structured Design Intelligence
                  </span>
                  <h3 className="font-editorial text-3xl sm:text-4xl font-light mt-3 leading-tight">
                    Your Preliminary Architectural Brief Appears Here.
                  </h3>
                  <p className="mt-4 text-sm text-[#DDD6CB]/80 font-light leading-relaxed max-w-xl">
                    Configure your property, room focus, preferred aesthetic, and optionally upload
                    space photographs or floor plans. Our AI design discovery engine translates your
                    inputs into a clear spatial strategy, material schedule, and conceptual
                    moodboard ready for LIKAH&apos;s architects.
                  </p>

                  <div className="mt-10 grid grid-cols-1 sm:grid-cols-3 gap-5 pt-8 border-t border-[#FAF8F4]/12">
                    <div>
                      <Palette className="w-5 h-5 text-[#B59168] mb-2.5" />
                      <p className="text-xs uppercase tracking-[0.14em] text-[#FAF8F4]">
                        Style &amp; Palette
                      </p>
                      <p className="mt-1 text-xs text-[#C7BEB1] font-light">
                        Curated architectural colour registers and tactile surface finishes.
                      </p>
                    </div>
                    <div>
                      <ImageIcon className="w-5 h-5 text-[#B59168] mb-2.5" />
                      <p className="text-xs uppercase tracking-[0.14em] text-[#FAF8F4]">
                        Photo Understanding
                      </p>
                      <p className="mt-1 text-xs text-[#C7BEB1] font-light">
                        Daylight, proportion, and circulation opportunities from your uploads.
                      </p>
                    </div>
                    <div>
                      <FileText className="w-5 h-5 text-[#B59168] mb-2.5" />
                      <p className="text-xs uppercase tracking-[0.14em] text-[#FAF8F4]">
                        Studio-Ready Brief
                      </p>
                      <p className="mt-1 text-xs text-[#C7BEB1] font-light">
                        Submit directly to LIKAH&apos;s design desk for your discovery session.
                      </p>
                    </div>
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  key={brief.briefCode}
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                  className="bg-[#FAF8F4] border border-[#141311]/15 p-7 sm:p-10 space-y-8"
                >
                  {/* Brief Header */}
                  <div className="flex flex-wrap items-start justify-between gap-4 pb-6 border-b border-[#141311]/12">
                    <div>
                      <span className="text-[11px] uppercase tracking-[0.2em] text-[#9E7B56] tabular-nums">
                        Preliminary Brief · {brief.briefCode}
                      </span>
                      <h3 className="font-editorial text-3xl sm:text-4xl font-light text-[#141311] mt-1.5">
                        {brief.headline}
                      </h3>
                      <p className="mt-2 text-xs text-[#6E6357]">{brief.styleProfile}</p>
                    </div>
                  </div>

                  {/* Spatial Strategy & Image Analysis */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <h4 className="text-[11px] uppercase tracking-[0.18em] text-[#8B7F71] mb-2">
                        Spatial &amp; Lighting Direction
                      </h4>
                      <p className="text-sm text-[#2D2924] font-light leading-relaxed">
                        {brief.spatialStrategy}
                      </p>
                      <p className="mt-3 text-xs text-[#524A41] leading-relaxed">
                        <strong className="font-medium text-[#141311]">Lighting:</strong>{' '}
                        {brief.lightingDirection}
                      </p>
                    </div>
                    <div className="bg-[#F5F1EA] p-5 border border-[#141311]/10">
                      <h4 className="text-[11px] uppercase tracking-[0.18em] text-[#9E7B56] mb-2.5">
                        Space &amp; Upload Assessment
                      </h4>
                      <ul className="space-y-2 text-xs text-[#2D2924] font-light">
                        {brief.imageAnalysis.detectedCharacteristics.map((c, idx) => (
                          <li key={idx} className="leading-relaxed">
                            · {c}
                          </li>
                        ))}
                        {brief.imageAnalysis.spatialOpportunities.slice(0, 2).map((op, idx) => (
                          <li key={`op-${idx}`} className="leading-relaxed text-[#524A41]">
                            · {op}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  {/* Colour Palette */}
                  <div>
                    <h4 className="text-[11px] uppercase tracking-[0.18em] text-[#8B7F71] mb-3">
                      Recommended Architectural Palette
                    </h4>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      {brief.colorPalette.map((swatch) => (
                        <div
                          key={swatch.name}
                          className="border border-[#141311]/12 bg-[#F5F1EA] p-2.5"
                        >
                          <div
                            style={{ backgroundColor: swatch.hex }}
                            className="w-full h-11 border border-[#141311]/10"
                          />
                          <p className="mt-2 text-xs font-medium text-[#141311]">{swatch.name}</p>
                          <p className="text-[10px] text-[#6E6357]">{swatch.role}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Material Schedule */}
                  <div>
                    <h4 className="text-[11px] uppercase tracking-[0.18em] text-[#8B7F71] mb-3">
                      Material &amp; Finish Suggestions
                    </h4>
                    <div className="divide-y divide-[#141311]/10 border-y border-[#141311]/10">
                      {brief.materialRecommendations.map((mat) => (
                        <div
                          key={mat.material}
                          className="py-2.5 grid grid-cols-1 sm:grid-cols-12 gap-2 text-xs"
                        >
                          <span className="sm:col-span-4 font-medium text-[#141311]">
                            {mat.material}
                          </span>
                          <span className="sm:col-span-5 text-[#524A41] font-light">
                            {mat.application}
                          </span>
                          <span className="sm:col-span-3 sm:text-right text-[#8B7F71]">
                            {mat.finish}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Conceptual Inspiration Moodboard (Strictly Labelled) */}
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                      <h4 className="text-[11px] uppercase tracking-[0.18em] text-[#8B7F71]">
                        Conceptual Inspiration Moodboard
                      </h4>
                      <span className="text-[10px] uppercase tracking-[0.14em] text-[#9E7B56]">
                        Conceptual Inspiration Only · Not an Approved Architectural Design
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      {brief.moodboard.map((tile) => (
                        <div key={tile.id} className="border border-[#141311]/12 bg-[#141311]">
                          <div className="aspect-[4/3] overflow-hidden relative">
                            <img
                              src={tile.referenceImage}
                              alt={tile.title}
                              className="w-full h-full object-cover"
                            />
                            <span className="absolute bottom-0 inset-x-0 bg-[#141311]/85 px-2.5 py-1 text-[9px] uppercase tracking-[0.14em] text-[#DDD6CB]">
                              Conceptual Inspiration
                            </span>
                          </div>
                          <div className="p-3 text-[#FAF8F4]">
                            <p className="font-editorial text-lg leading-tight">{tile.title}</p>
                            <p className="mt-1 text-[11px] text-[#C7BEB1] font-light leading-snug">
                              {tile.materialNote}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Submit Brief to LIKAH Studio (Persists to Firebase aiDesignRequests) */}
                  <div className="bg-[#141311] text-[#FAF8F4] p-6 space-y-4">
                    {savedBriefRef ? (
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div className="flex items-start gap-3">
                          <CheckCircle2 className="w-5 h-5 text-[#B59168] shrink-0 mt-0.5" />
                          <div>
                            <p className="font-editorial text-2xl">Design Brief Shared With LIKAH</p>
                            <p className="text-xs text-[#C7BEB1] mt-1">
                              Reference <span className="text-[#FAF8F4]">{savedBriefRef}</span>{' '}
                              recorded for our studio team.
                            </p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            onOpenInquiry(
                              `AI Design Brief ${brief.briefCode}: ${propertyType} — ${roomType} (${preferredStyle})`
                            )
                          }
                          className="cursor-pointer inline-flex items-center gap-2 bg-[#FAF8F4] text-[#141311] px-5 py-2.5 text-xs uppercase tracking-[0.16em] hover:bg-[#9E7B56] hover:text-[#FAF8F4] transition-colors shrink-0"
                        >
                          <span>Book Consultation</span>
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ) : (
                      <>
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <p className="font-editorial text-2xl">
                            Review &amp; Submit Brief to LIKAH Architects
                          </p>
                          <span className="text-[11px] text-[#B59168] uppercase tracking-[0.14em]">
                            Optional Contact Details
                          </span>
                        </div>
                        {saveError && <p className="text-xs text-[#E39C82]">{saveError}</p>}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <input
                            type="text"
                            value={clientName}
                            onChange={(e) => setClientName(e.target.value)}
                            placeholder="Your Name"
                            className="bg-[#1E1C19] border border-[#FAF8F4]/18 px-3.5 py-2.5 text-xs text-[#FAF8F4] placeholder:text-[#8B7F71] focus:outline-none focus:border-[#B59168]"
                          />
                          <input
                            type="email"
                            value={clientEmail}
                            onChange={(e) => setClientEmail(e.target.value)}
                            placeholder="Your Email Address"
                            className="bg-[#1E1C19] border border-[#FAF8F4]/18 px-3.5 py-2.5 text-xs text-[#FAF8F4] placeholder:text-[#8B7F71] focus:outline-none focus:border-[#B59168]"
                          />
                        </div>
                        <div className="flex flex-wrap items-center gap-3 pt-1">
                          <button
                            type="button"
                            disabled={savingBrief}
                            onClick={handleSubmitBriefToStudio}
                            className="cursor-pointer inline-flex items-center gap-2 bg-[#FAF8F4] text-[#141311] px-6 py-3 text-xs uppercase tracking-[0.16em] font-medium hover:bg-[#9E7B56] hover:text-[#FAF8F4] transition-colors disabled:opacity-60"
                          >
                            {savingBrief && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                            <span>Submit Brief to LIKAH Studio</span>
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              onOpenInquiry(
                                `AI Design Brief ${brief.briefCode}: ${propertyType} — ${roomType} (${preferredStyle})`
                              )
                            }
                            className="cursor-pointer inline-flex items-center gap-2 border border-[#FAF8F4]/25 px-5 py-3 text-xs uppercase tracking-[0.16em] text-[#FAF8F4] hover:border-[#B59168] transition-colors"
                          >
                            <span>Full Consultation Form</span>
                            <ArrowUpRight className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </>
                    )}
                  </div>

                  <p className="text-[11px] text-[#8B7F71] leading-relaxed">{brief.disclaimer}</p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
};
