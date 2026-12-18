import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Chrome, CheckCircle, FileText, Upload, ScanLine, Sparkles } from 'lucide-react';

/* ── Types ── */
type AnimPhase = 'upload' | 'scanning' | 'extracting' | 'form-fill' | 'done';

type ExtractedField = {
  id: string;
  label: string;
  value: string;
};

/* ── Demo data ── */
const SAMPLE_DOC = {
  name: 'PAN_Card.pdf',
  size: '245 KB',
  type: 'PDF',
};

const EXTRACTED_FIELDS: ExtractedField[] = [
  { id: 'name', label: 'Full Name', value: 'Sidharth Patil' },
  { id: 'email', label: 'Email', value: 'XXXXXX@email.com' },
  { id: 'phone', label: 'Phone', value: '+91 XXXXX X3210' },
  { id: 'pan', label: 'PAN Number', value: 'ABXXXXXXXF' },
  { id: 'address', label: 'Address', value: '42 MG Road, Bandra West' },
  { id: 'city', label: 'City', value: 'Mumbai' },
];

const PHASE_LABELS: Record<AnimPhase, string> = {
  upload: 'Uploading document…',
  scanning: 'Reading document…',
  extracting: 'Extracting details…',
  'form-fill': 'Filling form…',
  done: 'Form filled successfully ✓',
};

/* ── Timing constants (ms) ── */
const T = {
  UPLOAD_START: 200,
  UPLOAD_PROGRESS_DONE: 2200,
  SCAN_START: 2800,
  EXTRACT_START: 4600,
  FORM_START: 6200,
  FIELD_INTERVAL: 450,
  CHAR_SPEED: 30,
  DONE_OFFSET: 600,
  RESTART_DELAY: 2500,
};

/* ── Hero animation hook ── */
function useHeroAnimation() {
  const [phase, setPhase] = useState<AnimPhase>('upload');
  const [uploadProgress, setUploadProgress] = useState(0);
  const [scanPosition, setScanPosition] = useState(0);
  const [extractedCount, setExtractedCount] = useState(0);
  const [filledFields, setFilledFields] = useState<Set<string>>(new Set());
  const [fieldProgress, setFieldProgress] = useState<Record<string, string>>({});
  const timeoutRefs = useRef<number[]>([]);
  const intervalRefs = useRef<number[]>([]);

  const clearAll = useCallback(() => {
    timeoutRefs.current.forEach(clearTimeout);
    intervalRefs.current.forEach(clearInterval);
    timeoutRefs.current = [];
    intervalRefs.current = [];
  }, []);

  const addTimeout = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(fn, ms);
    timeoutRefs.current.push(id);
    return id;
  }, []);

  const startDemo = useCallback(() => {
    clearAll();
    setPhase('upload');
    setUploadProgress(0);
    setScanPosition(0);
    setExtractedCount(0);
    setFilledFields(new Set());
    setFieldProgress({});

    // Phase 1: Upload progress
    let prog = 0;
    const uploadInterval = window.setInterval(() => {
      prog += 2;
      if (prog >= 100) {
        prog = 100;
        clearInterval(uploadInterval);
      }
      setUploadProgress(prog);
    }, 40);
    intervalRefs.current.push(uploadInterval);

    // Phase 2: Scanning
    addTimeout(() => {
      setPhase('scanning');
      let scanProg = 0;
      const scanInterval = window.setInterval(() => {
        scanProg += 1.5;
        if (scanProg >= 100) {
          scanProg = 100;
          clearInterval(scanInterval);
        }
        setScanPosition(scanProg);
      }, 25);
      intervalRefs.current.push(scanInterval);
    }, T.SCAN_START);

    // Phase 3: Extracting
    addTimeout(() => {
      setPhase('extracting');
      EXTRACTED_FIELDS.forEach((_, i) => {
        addTimeout(() => {
          setExtractedCount((c) => c + 1);
        }, i * 250);
      });
    }, T.EXTRACT_START);

    // Phase 4: Form filling
    addTimeout(() => {
      setPhase('form-fill');
      EXTRACTED_FIELDS.forEach((field, i) => {
        addTimeout(() => {
          const chars = field.value.split('');
          chars.forEach((_, ci) => {
            addTimeout(() => {
              setFieldProgress((prev) => ({
                ...prev,
                [field.id]: field.value.slice(0, ci + 1),
              }));
            }, ci * T.CHAR_SPEED);
          });
          addTimeout(() => {
            setFilledFields((prev) => new Set([...prev, field.id]));
          }, chars.length * T.CHAR_SPEED + 50);
        }, i * T.FIELD_INTERVAL);
      });
    }, T.FORM_START);

    // Phase 5: Done
    const doneTime = T.FORM_START + EXTRACTED_FIELDS.length * T.FIELD_INTERVAL + T.DONE_OFFSET;
    addTimeout(() => {
      setPhase('done');
    }, doneTime);
  }, [clearAll, addTimeout]);

  useEffect(() => {
    // Check reduced motion preference
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setPhase('done');
      setUploadProgress(100);
      setScanPosition(100);
      setExtractedCount(EXTRACTED_FIELDS.length);
      setFilledFields(new Set(EXTRACTED_FIELDS.map((f) => f.id)));
      setFieldProgress(Object.fromEntries(EXTRACTED_FIELDS.map((f) => [f.id, f.value])));
      return;
    }
    startDemo();
    return () => clearAll();
  }, [startDemo, clearAll]);

  // Auto-restart loop
  useEffect(() => {
    if (phase === 'done') {
      const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (prefersReduced) return;
      const timer = window.setTimeout(startDemo, T.RESTART_DELAY);
      return () => clearTimeout(timer);
    }
  }, [phase, startDemo]);

  return { phase, uploadProgress, scanPosition, extractedCount, filledFields, fieldProgress };
}

/* ── Background particles ── */
function Particles() {
  const particles = useMemo(
    () =>
      [...Array(20)].map((_, i) => ({
        key: i,
        left: `${(i * 47 + 11) % 100}%`,
        top: `${(i * 31 + 23) % 100}%`,
        animationDelay: `${i * 0.3}s`,
        animationDuration: `${3 + (i % 3)}s`,
      })),
    [],
  );

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none" aria-hidden="true">
      {particles.map((p) => (
        <div
          key={p.key}
          className="absolute w-1 h-1 rounded-full bg-dc-accent/30 animate-float"
          style={{
            left: p.left,
            top: p.top,
            animationDelay: p.animationDelay,
            animationDuration: p.animationDuration,
          }}
        />
      ))}
    </div>
  );
}

/* ── Step 1: Upload Card ── */
function UploadCard({ progress, visible }: { progress: number; visible: boolean }) {
  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.98 }}
          transition={{ duration: 0.35, ease: 'easeInOut' }}
          className="absolute inset-3 sm:inset-4 bg-white rounded-xl shadow-[0_8px_32px_rgba(0,0,0,0.12)] border border-gray-100 overflow-hidden flex flex-col justify-between"
        >
          {/* Upload header */}
          <div className="px-4 py-2.5 sm:py-3 border-b border-gray-100 flex items-center gap-2 flex-shrink-0">
            <Upload className="w-4 h-4 text-indigo-500" />
            <span className="text-gray-700 text-sm font-semibold">Upload Document</span>
          </div>

          {/* Upload zone */}
          <div className="p-3 sm:p-4 flex-1 flex flex-col justify-center">
            <div
              className={`border-2 border-dashed rounded-lg p-4 sm:p-6 text-center transition-colors duration-300 flex-1 flex flex-col items-center justify-center ${progress >= 100 ? 'border-green-300 bg-green-50/50' : 'border-indigo-200 bg-indigo-50/30'
                }`}
            >
              {/* Document card */}
              <motion.div
                initial={{ y: -15, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
                className="inline-flex items-center gap-3 bg-white rounded-lg px-4 py-2.5 shadow-sm border border-gray-100"
              >
                <div className="w-8 h-8 rounded-lg bg-red-50 flex items-center justify-center flex-shrink-0">
                  <FileText className="w-4 h-4 text-red-500" />
                </div>
                <div className="text-left">
                  <p className="text-gray-800 text-xs font-semibold">{SAMPLE_DOC.name}</p>
                  <p className="text-gray-400 text-[10px]">{SAMPLE_DOC.size} · {SAMPLE_DOC.type}</p>
                </div>
                {progress >= 100 && (
                  <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring' }}>
                    <CheckCircle className="w-4 h-4 text-green-500" />
                  </motion.div>
                )}
              </motion.div>

              {/* Progress bar */}
              {progress < 100 && (
                <div className="mt-3.5 mx-auto w-full max-w-[220px]">
                  <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                    <motion.div
                      className="h-full bg-gradient-to-r from-indigo-500 to-violet-500 rounded-full"
                      style={{ width: `${progress}%` }}
                      transition={{ duration: 0.1 }}
                    />
                  </div>
                  <p className="text-gray-400 text-[10px] mt-1.5">{progress}% uploaded</p>
                </div>
              )}
              {progress >= 100 && (
                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="text-green-600 text-[10px] font-medium mt-2"
                >
                  ✓ Document uploaded
                </motion.p>
              )}
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/* ── Step 2: Scanning & Extraction Card ── */
function ScanCard({
  scanPos,
  extractedCount,
  visible,
  phase,
}: {
  scanPos: number;
  extractedCount: number;
  visible: boolean;
  phase: AnimPhase;
}) {
  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.98 }}
          transition={{ duration: 0.35, ease: 'easeInOut' }}
          className="absolute inset-3 sm:inset-4 bg-white rounded-xl shadow-[0_8px_32px_rgba(0,0,0,0.12)] border border-gray-100 overflow-hidden flex flex-col justify-between"
        >
          {/* Header */}
          <div className="px-4 py-2.5 sm:py-3 border-b border-gray-100 flex items-center justify-between flex-shrink-0">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-violet-500" />
              <span className="text-gray-700 text-sm font-semibold">Intelligent Extraction</span>
            </div>
            <span className="text-[10px] text-gray-400">
              {phase === 'scanning' ? 'Reading document…' : phase === 'extracting' ? 'Extracting details…' : 'Data extracted ✓'}
            </span>
          </div>

          {/* Document preview with scan line */}
          <div className="p-3 sm:p-4 flex-1 flex items-center">
            <div className="flex gap-3 sm:gap-4 w-full items-center">
              {/* Mini document preview */}
              <div className="relative w-24 sm:w-28 h-40 sm:h-44 bg-gray-50 rounded-lg border border-gray-200 overflow-hidden flex-shrink-0 shadow-inner">
                {/* Document text lines */}
                <div className="p-2 sm:p-2.5 space-y-2">
                  {[...Array(9)].map((_, i) => (
                    <div
                      key={i}
                      className="h-1.5 rounded-full bg-gray-200"
                      style={{ width: `${55 + (i % 3) * 18}%` }}
                    />
                  ))}
                </div>

                {/* Scan line */}
                {phase === 'scanning' && (
                  <motion.div
                    className="absolute left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-violet-500 to-transparent shadow-[0_0_8px_rgba(139,92,246,0.8)]"
                    style={{ top: `${scanPos}%` }}
                  />
                )}

                {/* Extraction highlights */}
                {phase !== 'scanning' && extractedCount > 0 && (
                  <>
                    {[
                      { top: '12%', width: '60%', left: '10%' },
                      { top: '30%', width: '70%', left: '10%' },
                      { top: '48%', width: '50%', left: '10%' },
                    ]
                      .slice(0, Math.min(extractedCount, 3))
                      .map((box, i) => (
                        <motion.div
                          key={i}
                          initial={{ opacity: 0, scaleX: 0 }}
                          animate={{ opacity: 1, scaleX: 1 }}
                          transition={{ delay: i * 0.15, duration: 0.3 }}
                          className="absolute h-2.5 bg-violet-500/15 border border-violet-400/40 rounded-sm origin-left"
                          style={{ top: box.top, left: box.left, width: box.width }}
                        />
                      ))}
                  </>
                )}
              </div>

              {/* Extracted data panel */}
              <div className="flex-1 space-y-2 min-w-0">
                {EXTRACTED_FIELDS.slice(0, Math.min(extractedCount, 6)).map((field, i) => (
                  <motion.div
                    key={field.id}
                    initial={{ opacity: 0, x: 10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.08, duration: 0.25 }}
                    className="flex items-center gap-1.5"
                  >
                    <CheckCircle className="w-3 h-3 text-green-500 flex-shrink-0" />
                    <span className="text-gray-400 text-[10px] font-medium">{field.label}:</span>
                    <span className="text-gray-700 text-[10px] font-semibold truncate">{field.value}</span>
                  </motion.div>
                ))}
                {extractedCount >= EXTRACTED_FIELDS.length && (
                  <motion.div
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    className="mt-2 pt-2 border-t border-gray-100 flex items-center gap-1.5 text-green-600 text-[11px] font-semibold"
                  >
                    <CheckCircle className="w-3.5 h-3.5" />
                    Data extracted successfully
                  </motion.div>
                )}
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/* ── Step 3: Form Auto-Fill Card ── */
function FormFillCard({
  filledFields,
  fieldProgress,
  visible,
  phase,
}: {
  filledFields: Set<string>;
  fieldProgress: Record<string, string>;
  visible: boolean;
  phase: AnimPhase;
}) {
  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.98 }}
          transition={{ duration: 0.35, ease: 'easeInOut' }}
          className="absolute inset-3 sm:inset-4 bg-white rounded-xl shadow-[0_8px_32px_rgba(0,0,0,0.12)] border border-gray-100 overflow-hidden flex flex-col justify-between"
        >
          {/* Header */}
          <div className="px-4 py-2.5 sm:py-3 border-b border-gray-100 flex items-center justify-between flex-shrink-0">
            <div className="flex items-center gap-2">
              <FileText className="w-4 h-4 text-indigo-500" />
              <span className="text-gray-700 text-sm font-semibold">Application Form</span>
            </div>
            <span className="text-gray-400 text-[10px] font-mono">apply.company.io</span>
          </div>

          {/* Form fields */}
          <div className="p-3 sm:p-4 flex-1 flex flex-col justify-between">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <p className="text-gray-400 text-[10px] font-medium">Online Registration Form</p>
                <span className="text-[9px] px-1.5 py-0.5 rounded bg-indigo-50 text-indigo-600 font-semibold">Auto-fill Demo</span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {EXTRACTED_FIELDS.map((field) => {
                  const isFilled = filledFields.has(field.id);
                  const isActive = !isFilled && fieldProgress[field.id] !== undefined;
                  const displayValue = fieldProgress[field.id] || '';
                  const isFullWidth = field.id === 'address';

                  return (
                    <div key={field.id} className={isFullWidth ? 'col-span-2' : ''}>
                      <label className="block text-gray-500 text-[9px] font-medium mb-0.5">{field.label}</label>
                      <div
                        className={`relative h-6 sm:h-6.5 rounded-md border text-[10px] px-2 flex items-center transition-all duration-300 ${isFilled
                          ? 'border-green-400 bg-green-50'
                          : isActive
                            ? 'border-indigo-400 bg-indigo-50/50'
                            : 'border-gray-200 bg-white'
                          }`}
                      >
                        {isFilled ? (
                          <>
                            <span className="text-gray-700 truncate flex-1">{field.value}</span>
                            <CheckCircle className="w-3 h-3 text-green-500 flex-shrink-0" />
                          </>
                        ) : displayValue ? (
                          <>
                            <span className="text-gray-700 truncate">{displayValue}</span>
                            <span className="animate-blink-cursor text-indigo-500 text-sm ml-0.5">|</span>
                          </>
                        ) : (
                          <span className="text-gray-300">Enter {field.label.toLowerCase()}</span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Status bar */}
            <div className="pt-2 border-t border-gray-100 flex-shrink-0">
              <div className="flex items-center justify-between">
                <span className="text-[10px] text-gray-500">
                  {phase === 'done' ? 'All fields populated ✓' : `${filledFields.size}/${EXTRACTED_FIELDS.length} fields filled`}
                </span>
                {phase === 'done' && (
                  <motion.span
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="text-[10px] text-green-600 font-semibold flex items-center gap-1"
                  >
                    <CheckCircle className="w-3 h-3" />
                    Complete
                  </motion.span>
                )}
              </div>
              {phase !== 'done' && (
                <div className="mt-1.5 h-1 bg-gray-100 rounded-full overflow-hidden">
                  <motion.div
                    className="h-full bg-gradient-to-r from-indigo-500 to-violet-500 rounded-full"
                    animate={{
                      width: `${(filledFields.size / EXTRACTED_FIELDS.length) * 100}%`,
                    }}
                    transition={{ duration: 0.3 }}
                  />
                </div>
              )}
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/* ── Combined Demo Mockup ── */
function DemoMockup({
  phase,
  uploadProgress,
  scanPosition,
  extractedCount,
  filledFields,
  fieldProgress,
}: {
  phase: AnimPhase;
  uploadProgress: number;
  scanPosition: number;
  extractedCount: number;
  filledFields: Set<string>;
  fieldProgress: Record<string, string>;
}) {
  const showUpload = phase === 'upload';
  const showScan = phase === 'scanning' || phase === 'extracting';
  const showForm = phase === 'form-fill' || phase === 'done';

  return (
    <div className="relative w-full max-w-[520px] mx-auto" role="img" aria-label="Product demonstration showing document upload, AI data extraction, and automatic form filling">
      {/* Phase indicator pills */}
      <div className="flex items-center gap-2 mb-4 justify-center" aria-hidden="true">
        {(['Upload', 'Extract', 'Auto-Fill'] as const).map((label, i) => {
          const phases: AnimPhase[][] = [['upload'], ['scanning', 'extracting'], ['form-fill', 'done']];
          const isActive = phases[i].includes(phase);
          const isPast =
            i === 0 ? !showUpload :
              i === 1 ? showForm :
                false;

          return (
            <React.Fragment key={label}>
              {i > 0 && (
                <div className={`h-px w-6 transition-colors duration-300 ${isPast || isActive ? 'bg-dc-green' : 'bg-dc-border'}`} />
              )}
              <div
                className={`px-3 py-1 rounded-full text-[10px] font-semibold transition-all duration-300 ${isActive
                  ? 'bg-dc-accent text-white shadow-[0_0_12px_rgba(74,158,255,0.4)]'
                  : isPast
                    ? 'bg-dc-green/20 text-dc-green'
                    : 'bg-dc-surface-2 text-dc-faint'
                  }`}
              >
                {isPast && !isActive ? '✓ ' : ''}{label}
              </div>
            </React.Fragment>
          );
        })}
      </div>

      {/* Main animation area */}
      <div className="rounded-xl overflow-hidden border border-dc-border shadow-[0_24px_64px_rgba(0,0,0,0.5)] bg-dc-surface-2">
        {/* Browser toolbar */}
        <div className="bg-dc-surface-3 px-4 py-2.5 flex items-center gap-3 border-b border-dc-border">
          <div className="flex gap-1.5" aria-hidden="true">
            <div className="w-3 h-3 rounded-full bg-red-500/70" />
            <div className="w-3 h-3 rounded-full bg-dc-amber/70" />
            <div className="w-3 h-3 rounded-full bg-dc-green/70" />
          </div>
          <div className="flex-1 flex items-center gap-2 bg-dc-surface rounded-md px-3 py-1.5 border border-dc-border">
            <span className="text-dc-faint text-xs font-mono truncate">
              {showForm ? 'apply.company.io/registration' : 'app.expletify.com/upload'}
            </span>
          </div>
        </div>

        {/* Content area with strictly fixed height to prevent any layout shift */}
        <div className="relative h-[350px] sm:h-[370px] p-3 sm:p-4 overflow-hidden">
          <UploadCard progress={uploadProgress} visible={showUpload} />
          <ScanCard scanPos={scanPosition} extractedCount={extractedCount} visible={showScan} phase={phase} />
          <FormFillCard filledFields={filledFields} fieldProgress={fieldProgress} visible={showForm} phase={phase} />
        </div>

        {/* Status footer */}
        <div className="px-4 py-2 border-t border-dc-border flex items-center justify-between bg-dc-surface-3/50">
          <div className="flex items-center gap-2">
            <motion.div
              className={`w-2 h-2 rounded-full ${phase === 'done' ? 'bg-dc-green' : 'bg-dc-accent'}`}
              animate={phase !== 'done' ? { opacity: [1, 0.4, 1] } : { opacity: 1 }}
              transition={phase !== 'done' ? { duration: 1.2, repeat: Infinity } : {}}
            />
            <span className="text-dc-muted text-[10px]" aria-live="polite">
              {PHASE_LABELS[phase]}
            </span>
          </div>
          <img src="/logo.svg" alt="" className="h-4 opacity-50" aria-hidden="true" />
        </div>
      </div>

      {/* Ambient glow */}
      <div className="absolute -inset-4 bg-gradient-to-br from-dc-accent/10 via-transparent to-dc-accent-2/10 rounded-3xl blur-2xl -z-10 pointer-events-none" aria-hidden="true" />
    </div>
  );
}

/* ── Typewriter heading ── */
const TYPEWRITER_WORDS = ['Seconds', 'One Click', 'Expletify'];

function TypewriterHeading() {
  const [wordIndex, setWordIndex] = useState(0);
  const [text, setText] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setText('Expletify');
      return;
    }

    const currentWord = TYPEWRITER_WORDS[wordIndex];
    const typingSpeed = isDeleting ? 40 : 80;

    if (!isDeleting && text === currentWord) {
      const timer = setTimeout(() => setIsDeleting(true), 2000);
      return () => clearTimeout(timer);
    } else if (isDeleting && text === '') {
      setIsDeleting(false);
      setWordIndex((prev) => (prev + 1) % TYPEWRITER_WORDS.length);
      return;
    }

    const timer = setTimeout(() => {
      setText(currentWord.substring(0, text.length + (isDeleting ? -1 : 1)));
    }, typingSpeed);

    return () => clearTimeout(timer);
  }, [text, isDeleting, wordIndex]);

  return (
    <h1
      className="font-black text-dc-text leading-[1.05] tracking-tight"
      style={{ fontSize: 'clamp(3rem, 7vw, 5.5rem)' }}
    >
      Fill Any Form in{' '}
      <span className="relative inline-block text-dc-accent-1 whitespace-nowrap">
        <span className="invisible pointer-events-none select-none">Expletify</span>
        <span className="absolute left-0 top-0 whitespace-nowrap">
          {text}
          <motion.span
            animate={{ opacity: [1, 0] }}
            transition={{ duration: 0.8, repeat: Infinity, ease: 'linear' }}
            className="font-light ml-1 md:ml-2"
          >
            |
          </motion.span>
        </span>
      </span>
    </h1>
  );
}

/* ── Main Hero ── */
function Hero() {
  const { phase, uploadProgress, scanPosition, extractedCount, filledFields, fieldProgress } = useHeroAnimation();

  return (
    <section
      id="about"
      className="relative min-h-screen bg-dc-bg flex items-center overflow-hidden pt-20"
      aria-label="Hero section"
    >
      {/* Background radial glow */}
      <div
        className="absolute top-0 left-1/2 -translate-x-1/2 w-[900px] h-[600px] pointer-events-none"
        aria-hidden="true"
      >
        <div className="absolute inset-0 bg-gradient-radial from-dc-accent/12 via-dc-accent-2/6 to-transparent rounded-full blur-3xl" />
      </div>

      {/* Grid texture */}
      <div
        className="absolute inset-0 pointer-events-none opacity-[0.025]"
        style={{
          backgroundImage: `linear-gradient(rgba(99,102,241,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(99,102,241,0.5) 1px, transparent 1px)`,
          backgroundSize: '64px 64px',
        }}
        aria-hidden="true"
      />

      <Particles />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full py-16 lg:py-24">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          {/* Left: Copy */}
          <div className="space-y-8">
            {/* Eyebrow badge */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            />

            {/* Headline */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="space-y-2"
            >
              <TypewriterHeading />
            </motion.div>

            {/* Subtext */}
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.25 }}
              className="text-dc-muted text-lg leading-relaxed max-w-md"
            >
              A smarter way to fill online forms. Let Expletify read your documents and fill your forms for you
            </motion.p>

            {/* CTAs */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.35 }}
              className="flex flex-col sm:flex-row gap-3"
            >
              <motion.button
                whileHover={{ scale: 1.04, boxShadow: '0 0 32px rgba(99,102,241,0.5)' }}
                whileTap={{ scale: 0.97 }}
                onClick={() => window.open('https://chromewebstore.google.com/search/expletify', '_blank')}
                className="flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-xl text-base font-semibold text-white
                  bg-gradient-to-r from-dc-accent to-dc-accent-2
                  shadow-[0_0_32px_rgba(99,102,241,0.4)]
	              transition-all duration-300"
                id="hero-add-to-chrome"
              >
                <Chrome className="w-5 h-5" />
                Add to Chrome — It's Free
              </motion.button>
            </motion.div>

            {/* Trust signals */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.5 }}
              className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-dc-muted"
            >
              {['Free to install'].map((item) => (
                <div key={item} className="flex items-center gap-1.5">
                  <CheckCircle className="w-3.5 h-3.5 text-dc-green flex-shrink-0" />
                  <span>{item}</span>
                </div>
              ))}
            </motion.div>
          </div>

          {/* Right: Interactive Demo */}
          <motion.div
            initial={{ opacity: 0, x: 40, scale: 0.95 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            transition={{ duration: 0.7, delay: 0.2, type: 'spring', damping: 20 }}
            className="w-full"
          >
            <DemoMockup
              phase={phase}
              uploadProgress={uploadProgress}
              scanPosition={scanPosition}
              extractedCount={extractedCount}
              filledFields={filledFields}
              fieldProgress={fieldProgress}
            />
          </motion.div>
        </div>
      </div>

      {/* Bottom fade */}
      <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-dc-bg to-transparent pointer-events-none" aria-hidden="true" />
    </section>
  );
}

export { Hero };
