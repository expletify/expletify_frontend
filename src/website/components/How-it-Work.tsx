import React, { useRef, useState, useEffect, useCallback } from 'react';
import { motion, useInView, AnimatePresence } from 'framer-motion';
import { Save, ScanSearch, MousePointerClick, Check, Upload, Sparkles, CheckCircle } from 'lucide-react';

/* ── Animation data for first tab ── */
const UPLOAD_DOC = { name: 'Aadhaar_Card.pdf', size: '312 KB' };

const EXTRACTED_ITEMS = [
  { label: 'Document', value: 'Aadhaar Card' },
  { label: 'Name', value: 'Sidharth patil' },
  { label: 'Aadhaar No.', value: '84XX XXXX 46' },
  { label: 'DOB', value: '15/XX/19XX' },
  { label: 'Address', value: 'Mumbai, Maharashtra' },
];

type UploadPhase = 'idle' | 'uploading' | 'scanning' | 'extracting' | 'done';

/* ── Animated first-tab preview ── */
function AnimatedUploadPreview({ isActive }: { isActive: boolean }) {
  const [phase, setPhase] = useState<UploadPhase>('idle');
  const [uploadProgress, setUploadProgress] = useState(0);
  const [scanPos, setScanPos] = useState(0);
  const [extractedCount, setExtractedCount] = useState(0);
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

  const runAnimation = useCallback(() => {
    clearAll();
    setPhase('idle');
    setUploadProgress(0);
    setScanPos(0);
    setExtractedCount(0);

    // Check reduced motion
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setPhase('done');
      setUploadProgress(100);
      setScanPos(100);
      setExtractedCount(EXTRACTED_ITEMS.length);
      return;
    }

    // Start uploading
    addTimeout(() => {
      setPhase('uploading');
      let prog = 0;
      const interval = window.setInterval(() => {
        prog += 3;
        if (prog >= 100) {
          prog = 100;
          clearInterval(interval);
        }
        setUploadProgress(prog);
      }, 30);
      intervalRefs.current.push(interval);
    }, 300);

    // Start scanning
    addTimeout(() => {
      setPhase('scanning');
      let sp = 0;
      const interval = window.setInterval(() => {
        sp += 2;
        if (sp >= 100) {
          sp = 100;
          clearInterval(interval);
        }
        setScanPos(sp);
      }, 25);
      intervalRefs.current.push(interval);
    }, 1800);

    // Start extracting
    addTimeout(() => {
      setPhase('extracting');
      EXTRACTED_ITEMS.forEach((_, i) => {
        addTimeout(() => {
          setExtractedCount((c) => c + 1);
        }, i * 300);
      });
    }, 3400);

    // Done
    addTimeout(() => {
      setPhase('done');
    }, 3400 + EXTRACTED_ITEMS.length * 300 + 400);

    // Restart after completion
    addTimeout(() => {
      runAnimation();
    }, 3400 + EXTRACTED_ITEMS.length * 300 + 3000);
  }, [clearAll, addTimeout]);

  useEffect(() => {
    if (isActive) {
      runAnimation();
    } else {
      clearAll();
      setPhase('idle');
      setUploadProgress(0);
      setScanPos(0);
      setExtractedCount(0);
    }
    return () => clearAll();
  }, [isActive, runAnimation, clearAll]);

  return (
    <div className="space-y-3">
      {/* Upload area */}
      <AnimatePresence mode="wait">
        {(phase === 'idle' || phase === 'uploading') && (
          <motion.div
            key="upload"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.3 }}
          >
            <div
              className={`border border-dashed rounded-lg p-3 text-center transition-colors duration-300 ${uploadProgress >= 100
                ? 'border-dc-green/50 bg-dc-green/5'
                : 'border-dc-border bg-dc-surface-3/30'
                }`}
            >
              <div className="flex items-center gap-3 justify-center">
                <div className="w-7 h-7 rounded-lg bg-dc-accent/10 flex items-center justify-center flex-shrink-0">
                  {uploadProgress >= 100 ? (
                    <CheckCircle className="w-3.5 h-3.5 text-dc-green" />
                  ) : (
                    <Upload className="w-3.5 h-3.5 text-dc-accent" />
                  )}
                </div>
                <div className="text-left">
                  <p className="text-dc-text text-xs font-semibold">{UPLOAD_DOC.name}</p>
                  <p className="text-dc-faint text-[10px]">{UPLOAD_DOC.size}</p>
                </div>
              </div>

              {phase === 'uploading' && uploadProgress < 100 && (
                <div className="mt-2 mx-auto max-w-[180px]">
                  <div className="h-1 bg-dc-surface-3 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-dc-accent rounded-full transition-all duration-100"
                      style={{ width: `${uploadProgress}%` }}
                    />
                  </div>
                  <p className="text-dc-faint text-[9px] mt-1">{uploadProgress}%</p>
                </div>
              )}
              {uploadProgress >= 100 && (
                <p className="text-dc-green text-[10px] font-medium mt-1.5">✓ Uploaded</p>
              )}
            </div>
          </motion.div>
        )}

        {(phase === 'scanning' || phase === 'extracting' || phase === 'done') && (
          <motion.div
            key="scan-extract"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.3 }}
          >
            <div className="flex gap-3">
              {/* Mini doc preview */}
              <div className="relative w-16 h-20 bg-dc-surface-3 rounded-lg border border-dc-border overflow-hidden flex-shrink-0">
                <div className="p-1.5 space-y-1">
                  {[...Array(6)].map((_, i) => (
                    <div
                      key={i}
                      className="h-1 rounded-full bg-dc-border"
                      style={{ width: `${55 + (i % 3) * 15}%` }}
                    />
                  ))}
                </div>
                {phase === 'scanning' && (
                  <div
                    className="absolute left-0 right-0 h-[2px] bg-dc-accent shadow-[0_0_6px_rgba(74,158,255,0.5)]"
                    style={{ top: `${scanPos}%`, transition: 'top 25ms linear' }}
                  />
                )}
                {phase !== 'scanning' && extractedCount > 0 && (
                  <>
                    {[{ top: '15%' }, { top: '35%' }, { top: '55%' }]
                      .slice(0, Math.min(extractedCount, 3))
                      .map((box, i) => (
                        <motion.div
                          key={i}
                          initial={{ opacity: 0, scaleX: 0 }}
                          animate={{ opacity: 1, scaleX: 1 }}
                          transition={{ delay: i * 0.1, duration: 0.2 }}
                          className="absolute left-1 right-1 h-1.5 bg-dc-accent/20 border border-dc-accent/40 rounded-sm origin-left"
                          style={{ top: box.top }}
                        />
                      ))}
                  </>
                )}
              </div>

              {/* Extracted data */}
              <div className="flex-1 space-y-1.5 min-w-0">
                {EXTRACTED_ITEMS.slice(0, extractedCount).map((item, i) => (
                  <motion.div
                    key={item.label}
                    initial={{ opacity: 0, x: 8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.05, duration: 0.2 }}
                    className="flex items-center justify-between bg-dc-surface-3 rounded px-2 py-1 border border-dc-border"
                  >
                    <span className="text-dc-faint text-[9px]">{item.label}</span>
                    <div className="flex items-center gap-1">
                      <span className="text-dc-text text-[9px] font-medium">{item.value}</span>
                      <Check className="w-2.5 h-2.5 text-dc-green" />
                    </div>
                  </motion.div>
                ))}
                {phase === 'done' && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.2 }}
                    className="flex items-center gap-1 mt-1"
                  >
                    <span className="w-2 h-2 rounded-full bg-dc-green" />
                    <span className="text-dc-green text-[10px] font-medium">Data Ready — Autofill available</span>
                  </motion.div>
                )}
              </div>
            </div>

            {/* Phase indicator */}
            <div className="mt-2 flex items-center gap-2 text-[9px]">
              <div
                className={`flex items-center gap-1 px-2 py-0.5 rounded-full ${phase === 'scanning'
                  ? 'bg-dc-accent/10 text-dc-accent'
                  : 'bg-dc-green/10 text-dc-green'
                  }`}
              >
                {phase === 'scanning' ? (
                  <>
                    <ScanSearch className="w-2.5 h-2.5" />
                    Scanning…
                  </>
                ) : phase === 'extracting' ? (
                  <>
                    <Sparkles className="w-2.5 h-2.5" />
                    Extracting… {extractedCount}/{EXTRACTED_ITEMS.length}
                  </>
                ) : (
                  <>
                    <CheckCircle className="w-2.5 h-2.5" />
                    Complete
                  </>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ── Animation data for second tab: Field Mapping ── */
const MAPPING_ITEMS = [
  { source: 'Full Name', target: 'Applicant Name', value: 'Sidharth Patil' },
  { source: 'Email Address', target: 'Email', value: 'xxxxxx@example.com' },
  { source: 'Phone Number', target: 'Contact Number', value: '+91 84XXXXXX45' },
  { source: 'Date of Birth', target: 'DOB', value: '15/XX/19XX' },
  { source: 'PAN Number', target: 'PAN', value: 'ABXXXXXXXF' },
];

type MappingPhase = 'idle' | 'mapping' | 'done';

function AnimatedMappingPreview({ isActive }: { isActive: boolean }) {
  const [phase, setPhase] = useState<MappingPhase>('idle');
  const [activeMappingIndex, setActiveMappingIndex] = useState<number>(-1);
  const [mappedCount, setMappedCount] = useState<number>(0);
  const timeoutRefs = useRef<number[]>([]);

  const clearAll = useCallback(() => {
    timeoutRefs.current.forEach(clearTimeout);
    timeoutRefs.current = [];
  }, []);

  const addTimeout = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(fn, ms);
    timeoutRefs.current.push(id);
    return id;
  }, []);

  const runAnimation = useCallback(() => {
    clearAll();
    setPhase('idle');
    setActiveMappingIndex(-1);
    setMappedCount(0);

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setPhase('done');
      setMappedCount(MAPPING_ITEMS.length);
      setActiveMappingIndex(-1);
      return;
    }

    // Step 1: Start mapping after brief pause
    addTimeout(() => {
      setPhase('mapping');

      // Staggered mapping for each field
      MAPPING_ITEMS.forEach((_, i) => {
        // Highlight source and start connector
        addTimeout(() => {
          setActiveMappingIndex(i);
        }, i * 550);

        // Complete mapping to target
        addTimeout(() => {
          setMappedCount(i + 1);
        }, i * 550 + 350);
      });
    }, 400);

    // Step 4: All mapped - success state
    const doneTime = 400 + MAPPING_ITEMS.length * 550 + 200;
    addTimeout(() => {
      setPhase('done');
      setActiveMappingIndex(-1);
    }, doneTime);

    // Restart after holding completed state
    addTimeout(() => {
      runAnimation();
    }, doneTime + 2800);
  }, [clearAll, addTimeout]);

  useEffect(() => {
    if (isActive) {
      runAnimation();
    } else {
      clearAll();
      setPhase('idle');
      setActiveMappingIndex(-1);
      setMappedCount(0);
    }
    return () => clearAll();
  }, [isActive, runAnimation, clearAll]);

  return (
    <div className="space-y-2">
      {/* Mapping Rows */}
      <div className="space-y-1.5">
        {MAPPING_ITEMS.map((item, i) => {
          const isMapped = mappedCount > i;
          const isCurrent = activeMappingIndex === i && !isMapped;

          return (
            <div key={item.source} className="flex items-center gap-1.5 text-xs">
              {/* Source Field (Extracted Data) */}
              <div
                className={`flex-1 rounded px-2 py-1 border transition-all duration-300 text-left ${isMapped
                  ? 'bg-dc-surface-3 border-dc-green/30 text-dc-text'
                  : isCurrent
                    ? 'bg-dc-accent/15 border-dc-accent shadow-[0_0_10px_rgba(74,158,255,0.3)] text-dc-accent'
                    : 'bg-dc-surface-3 border-dc-border text-dc-muted'
                  }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-[9px] font-semibold truncate">{item.source}</span>
                  <span className="text-[8px] text-dc-faint truncate ml-1">{item.value}</span>
                </div>
              </div>

              {/* Dynamic Connector */}
              <div className="flex items-center justify-center w-7 flex-shrink-0">
                <div className="relative w-full flex items-center justify-center">
                  <div
                    className={`h-px w-full transition-colors duration-300 ${isMapped
                      ? 'bg-dc-green'
                      : isCurrent
                        ? 'bg-dc-accent'
                        : 'bg-dc-border'
                      }`}
                  />
                  {isMapped ? (
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ type: 'spring', stiffness: 300, damping: 20 }}
                      className="absolute w-3.5 h-3.5 rounded-full bg-dc-surface-2 border border-dc-green flex items-center justify-center shadow-sm"
                    >
                      <Check className="w-2 h-2 text-dc-green" />
                    </motion.div>
                  ) : isCurrent ? (
                    <motion.div
                      animate={{ x: [-6, 6] }}
                      transition={{ duration: 0.35, repeat: Infinity, ease: 'linear' }}
                      className="absolute w-2 h-2 rounded-full bg-dc-accent shadow-[0_0_8px_rgba(74,158,255,0.8)]"
                    />
                  ) : (
                    <div className="absolute w-1.5 h-1.5 rounded-full bg-dc-border" />
                  )}
                </div>
              </div>

              {/* Target Field (Form Input) */}
              <div
                className={`flex-1 rounded px-2 py-1 border transition-all duration-300 text-left ${isMapped
                  ? 'bg-dc-green/10 border-dc-green/40 text-dc-green font-medium'
                  : isCurrent
                    ? 'bg-dc-accent/10 border-dc-accent/40 text-dc-accent'
                    : 'bg-dc-surface-3/60 border-dc-border text-dc-faint'
                  }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-[9px] font-semibold truncate">{item.target}</span>
                  {isMapped && (
                    <span className="text-[8px] text-dc-green/80 font-medium">Mapped</span>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Status Footer */}
      <div className="pt-1 flex items-center justify-between text-[9px]">
        <div
          className={`flex items-center gap-1 px-2 py-0.5 rounded-full transition-all duration-300 ${phase === 'mapping'
            ? 'bg-dc-accent/10 text-dc-accent'
            : phase === 'done'
              ? 'bg-dc-green/10 text-dc-green'
              : 'bg-dc-surface-3 text-dc-faint'
            }`}
        >
          {phase === 'mapping' ? (
            <>
              <Sparkles className="w-2.5 h-2.5 animate-spin" />
              <span>Matching fields… {mappedCount}/{MAPPING_ITEMS.length}</span>
            </>
          ) : phase === 'done' ? (
            <>
              <CheckCircle className="w-2.5 h-2.5" />
              <span className="font-medium">All fields mapped successfully</span>
            </>
          ) : (
            <>
              <ScanSearch className="w-2.5 h-2.5" />
              <span>Ready to map</span>
            </>
          )}
        </div>
        <span className="text-dc-faint text-[9px]">AI field matcher</span>
      </div>
    </div>
  );
}

/* ── Animation data for third tab: Fill ── */
const FILL_FIELDS = [
  { id: 'name', label: 'Full Name', value: 'Sidharth Patil' },
  { id: 'email', label: 'Email Address', value: 'XXXXXX@example.com' },
  { id: 'phone', label: 'Phone Number', value: '+91 84XXXXXX45' },
  { id: 'dob', label: 'Date of Birth', value: '15/XX/19XX' },
  { id: 'pan', label: 'PAN Number', value: 'ABXXXXXXXF' },
];

type FillPhase = 'idle' | 'filling' | 'done';

function AnimatedFillPreview({ isActive }: { isActive: boolean }) {
  const [phase, setPhase] = useState<FillPhase>('idle');
  const [activeFieldId, setActiveFieldId] = useState<string | null>(null);
  const [filledFields, setFilledFields] = useState<Set<string>>(new Set());
  const [fieldProgress, setFieldProgress] = useState<Record<string, string>>({});
  const timeoutRefs = useRef<number[]>([]);

  const clearAll = useCallback(() => {
    timeoutRefs.current.forEach(clearTimeout);
    timeoutRefs.current = [];
  }, []);

  const addTimeout = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(fn, ms);
    timeoutRefs.current.push(id);
    return id;
  }, []);

  const runAnimation = useCallback(() => {
    clearAll();
    setPhase('idle');
    setActiveFieldId(null);
    setFilledFields(new Set());
    setFieldProgress({});

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setPhase('done');
      setFilledFields(new Set(FILL_FIELDS.map((f) => f.id)));
      setFieldProgress(Object.fromEntries(FILL_FIELDS.map((f) => [f.id, f.value])));
      return;
    }

    // Step 1: Start filling after brief pause
    addTimeout(() => {
      setPhase('filling');

      // Sequential typing for each field
      FILL_FIELDS.forEach((field, i) => {
        const fieldStartTime = i * 600;

        // Focus field
        addTimeout(() => {
          setActiveFieldId(field.id);
        }, fieldStartTime);

        // Typing characters
        const chars = field.value.split('');
        chars.forEach((_, ci) => {
          addTimeout(() => {
            setFieldProgress((prev) => ({
              ...prev,
              [field.id]: field.value.slice(0, ci + 1),
            }));
          }, fieldStartTime + ci * 25);
        });

        // Mark field complete
        addTimeout(() => {
          setFilledFields((prev) => new Set([...prev, field.id]));
        }, fieldStartTime + chars.length * 25 + 50);
      });
    }, 400);

    // Step 3: Complete state
    const doneTime = 400 + FILL_FIELDS.length * 600 + 100;
    addTimeout(() => {
      setPhase('done');
      setActiveFieldId(null);
    }, doneTime);

    // Loop
    addTimeout(() => {
      runAnimation();
    }, doneTime + 2800);
  }, [clearAll, addTimeout]);

  useEffect(() => {
    if (isActive) {
      runAnimation();
    } else {
      clearAll();
      setPhase('idle');
      setActiveFieldId(null);
      setFilledFields(new Set());
      setFieldProgress({});
    }
    return () => clearAll();
  }, [isActive, runAnimation, clearAll]);

  return (
    <div className="space-y-2">
      {/* Form Fields List */}
      <div className="space-y-1.5">
        {FILL_FIELDS.map((field) => {
          const isFilled = filledFields.has(field.id);
          const isActive = activeFieldId === field.id && !isFilled;
          const displayValue = fieldProgress[field.id] || '';

          return (
            <div
              key={field.id}
              className={`flex items-center justify-between rounded px-2.5 py-1 border transition-all duration-200 ${isFilled
                ? 'bg-dc-surface-3 border-dc-green/30 shadow-[0_0_6px_rgba(34,197,94,0.1)]'
                : isActive
                  ? 'bg-dc-surface-3 border-dc-accent shadow-[0_0_10px_rgba(74,158,255,0.25)] ring-1 ring-dc-accent/30'
                  : 'bg-dc-surface-3/50 border-dc-border'
                }`}
            >
              {/* Field Label */}
              <span className="text-dc-faint text-[9px] font-medium">{field.label}</span>

              {/* Field Value with Cursor & Checkmark */}
              <div className="flex items-center gap-1.5 min-w-0">
                {isFilled ? (
                  <>
                    <span className="text-dc-text text-[9px] font-semibold truncate">{field.value}</span>
                    <Check className="w-2.5 h-2.5 text-dc-green flex-shrink-0" />
                  </>
                ) : displayValue ? (
                  <>
                    <span className="text-dc-accent text-[9px] font-semibold truncate">{displayValue}</span>
                    <span className="inline-block w-1 h-3 bg-dc-accent animate-pulse" />
                  </>
                ) : isActive ? (
                  <span className="inline-block w-1 h-3 bg-dc-accent animate-pulse" />
                ) : (
                  <span className="text-dc-faint/30 text-[9px]">Empty</span>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Status Footer */}
      <div className="pt-1 flex items-center justify-between text-[9px]">
        <div
          className={`flex items-center gap-1 px-2 py-0.5 rounded-full transition-all duration-300 ${phase === 'filling'
            ? 'bg-dc-accent/10 text-dc-accent'
            : phase === 'done'
              ? 'bg-dc-green/10 text-dc-green'
              : 'bg-dc-surface-3 text-dc-faint'
            }`}
        >
          {phase === 'filling' ? (
            <>
              <Sparkles className="w-2.5 h-2.5 animate-spin" />
              <span>Filling form… {filledFields.size}/{FILL_FIELDS.length}</span>
            </>
          ) : phase === 'done' ? (
            <>
              <CheckCircle className="w-2.5 h-2.5" />
              <span className="font-medium">Form filled successfully</span>
            </>
          ) : (
            <>
              <MousePointerClick className="w-2.5 h-2.5" />
              <span>Ready to fill</span>
            </>
          )}
        </div>
        <span className="text-dc-faint text-[9px]">
          {phase === 'done' ? '✓ In 0.8s' : '1-click autofill'}
        </span>
      </div>
    </div>
  );
}

/* ── Step definitions ── */
const steps = [
  {
    number: '01',
    icon: Save,
    title: 'Upload Documents',
    subtitle: '',
    description: 'Upload your Required/ Needed documents — PAN, Aadhaar, Passport, etc',
    color: 'from-dc-accent to-dc-accent',
    glow: 'shadow-[0_0_32px_rgba(99,102,241,0.3)]',
  },
  {
    number: '02',
    icon: ScanSearch,
    title: 'Field Mapping',
    subtitle: '',
    description: 'The extension automatically scans the page, identifies form fields, and maps them With Your Data',
    color: 'from-dc-accent to-dc-accent',
    glow: 'shadow-[0_0_32px_rgba(6,182,212,0.3)]',
  },
  {
    number: '03',
    icon: MousePointerClick,
    title: 'Fill',
    subtitle: '',
    description: 'One click fills all detected fields instantly. Review changes or let it complete automatically Under a Minute.',
    color: 'from-dc-accent to-dc-accent',
    glow: 'shadow-[0_0_32px_rgba(139,92,246,0.3)]',
  },
];

/* ── Main Component ── */
function HowItWork() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-80px' });
  const [activeIndex, setActiveIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);

  useEffect(() => {
    if (isHovered) return;
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % steps.length);
    }, 7000);
    return () => clearInterval(timer);
  }, [isHovered]);

  return (
    <section id="how-it-works" className="bg-dc-bg py-24 px-4" ref={ref}>
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="text-center mb-16 space-y-4"
        >
          <span className="text-xs font-semibold text-dc-accent tracking-widest uppercase">How It Works</span>
          <h2
            className="font-black text-dc-text"
            style={{ fontSize: 'clamp(2rem, 4vw, 3rem)' }}
          >
            Three steps. Less typing.
          </h2>

          <p className="text-dc-muted text-lg max-w-xl mx-auto">
            From documents to filled form in minutes.
          </p>
        </motion.div>

        {/* Steps */}
        <div
          className="relative"
          role="tablist"
          aria-label="How Expletify Works step by step"
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
        >
          {/* Connector line (desktop) */}
          <div className="hidden lg:block absolute top-[60px] left-[16.67%] right-[16.67%] h-px bg-gradient-to-r from-transparent via-dc-border to-transparent" />

          <div className="grid md:grid-cols-3 gap-8">
            {steps.map((step, i) => {
              const Icon = step.icon;
              const isActive = activeIndex === i;

              return (
                <motion.div
                  key={step.number}
                  role="tab"
                  id={`step-tab-${i}`}
                  aria-selected={isActive}
                  aria-controls={`step-tabpanel-${i}`}
                  tabIndex={0}
                  initial={{ opacity: 0, y: 40 }}
                  animate={inView ? { opacity: 1, y: 0 } : {}}
                  transition={{ duration: 0.6, delay: i * 0.15 }}
                  className="relative cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-dc-accent rounded-2xl"
                  onClick={() => setActiveIndex(i)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setActiveIndex(i);
                    } else if (e.key === 'ArrowRight') {
                      e.preventDefault();
                      setActiveIndex((i + 1) % steps.length);
                    } else if (e.key === 'ArrowLeft') {
                      e.preventDefault();
                      setActiveIndex((i - 1 + steps.length) % steps.length);
                    }
                  }}
                >
                  {/* Step number */}
                  <div className="flex items-center gap-4 mb-6">
                    <div
                      className={`relative w-14 h-14 rounded-2xl bg-gradient-to-br ${step.color}
                        flex items-center justify-center flex-shrink-0 transition-all duration-500
                        ${isActive ? `${step.glow} scale-110` : 'opacity-50 scale-100'}`}
                    >
                      <Icon className="w-6 h-6 text-white" />
                    </div>
                    <span className={`text-5xl font-black transition-colors duration-500 select-none
                      ${isActive ? 'text-dc-faint' : 'text-dc-surface-3'}`}>
                      {step.number}
                    </span>
                  </div>

                  {/* Card */}
                  <div className={`bg-dc-surface border rounded-2xl p-6 space-y-4 transition-all duration-500 flex flex-col justify-between
                    ${isActive
                      ? 'border-dc-faint shadow-[0_8px_32px_rgba(0,0,0,0.3)] scale-[1.02]'
                      : 'border-dc-border opacity-70 scale-100 hover:opacity-100'}`}
                  >
                    <div>
                      <h3 className="text-dc-text font-bold text-xl">{step.title}</h3>
                      <p className="text-dc-accent text-sm font-medium mt-0.5">{step.subtitle}</p>
                    </div>
                    <p className="text-dc-muted text-sm leading-relaxed min-h-[44px]">{step.description}</p>

                    {/* Preview widget */}
                    <div
                      id={`step-tabpanel-${i}`}
                      role="tabpanel"
                      aria-labelledby={`step-tab-${i}`}
                      className="bg-dc-surface-2 rounded-xl p-4 border border-dc-border min-h-[195px] flex flex-col justify-between"
                    >
                      {i === 0 && <AnimatedUploadPreview isActive={isActive} />}
                      {i === 1 && <AnimatedMappingPreview isActive={isActive} />}
                      {i === 2 && <AnimatedFillPreview isActive={isActive} />}
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

export { HowItWork };
