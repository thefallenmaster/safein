import { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  ClipboardPaste,
  ImagePlus,
  Loader2,
  QrCode,
  X,
} from 'lucide-react';
import { detectInputType } from '../engine/analyser';
import { ImageScanStage, scanImageLocally } from '../engine/imageScan';
import { SAMPLE_EXAMPLES, SampleExample } from '../engine/rules';

interface ScannerInputProps {
  value: string;
  onChange: (value: string) => void;
  onScan: (value: string) => void;
  onClear: () => void;
  onNotify: (message: string) => void;
}

const TYPE_LABEL: Record<string, string> = {
  sms: 'SMS / WhatsApp',
  url: 'Website link',
  upi: 'UPI ID',
  phone: 'Phone number',
};

interface AttachedImageState {
  name: string;
  previewUrl: string;
  status: 'scanning' | 'done' | 'error';
  stage: ImageScanStage;
  progress: number;
  source?: 'qr' | 'ocr';
  error?: string;
}

export function ScannerInput({
  value,
  onChange,
  onScan,
  onClear,
  onNotify,
}: ScannerInputProps) {
  const [examplesOpen, setExamplesOpen] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [attachedImage, setAttachedImage] = useState<AttachedImageState | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const previewUrlRef = useRef<string | null>(null);
  const activeRunRef = useRef(0);
  const detectedType = detectInputType(value);

  useEffect(() => {
    return () => {
      if (previewUrlRef.current) {
        URL.revokeObjectURL(previewUrlRef.current);
      }
    };
  }, []);

  const clearAttachedImage = () => {
    activeRunRef.current += 1;
    if (previewUrlRef.current) {
      URL.revokeObjectURL(previewUrlRef.current);
      previewUrlRef.current = null;
    }
    setAttachedImage(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleFullClear = () => {
    clearAttachedImage();
    onClear();
  };

  const processImageFile = async (file: File) => {
    const runId = ++activeRunRef.current;
    if (previewUrlRef.current) {
      URL.revokeObjectURL(previewUrlRef.current);
    }
    const previewUrl = URL.createObjectURL(file);
    previewUrlRef.current = previewUrl;

    setAttachedImage({
      name: file.name || 'pasted-screenshot.png',
      previewUrl,
      status: 'scanning',
      stage: 'qr',
      progress: 10,
    });

    try {
      const scanResult = await scanImageLocally(file, (stage, progress) => {
        if (activeRunRef.current !== runId) return;
        setAttachedImage((prev) =>
          prev ? { ...prev, stage, progress } : prev
        );
      });

      if (activeRunRef.current !== runId) return;

      setAttachedImage((prev) =>
        prev
          ? {
              ...prev,
              status: 'done',
              stage: 'done',
              progress: 100,
              source: scanResult.source,
            }
          : prev
      );

      onChange(scanResult.text);
      onScan(scanResult.text);
      onNotify(
        scanResult.source === 'qr'
          ? 'QR code decoded and checked locally.'
          : 'Text extracted from image and checked.'
      );
    } catch (err) {
      if (activeRunRef.current !== runId) return;
      const message =
        err instanceof Error
          ? err.message
          : 'Could not read text from this image. Try a clearer crop.';
      setAttachedImage((prev) =>
        prev
          ? {
              ...prev,
              status: 'error',
              error: message,
            }
          : prev
      );
      onNotify(message);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (file) {
      void processImageFile(file);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file && file.type.startsWith('image/')) {
      void processImageFile(file);
    } else if (file) {
      onNotify('Drop a PNG, JPG, or WebP image screenshot.');
    }
  };

  const handleTextareaPaste = (e: React.ClipboardEvent<HTMLTextAreaElement>) => {
    const items = e.clipboardData?.items;
    if (!items) return;
    for (let i = 0; i < items.length; i += 1) {
      const item = items[i];
      if (item.type.startsWith('image/')) {
        const file = item.getAsFile();
        if (file) {
          e.preventDefault();
          void processImageFile(file);
          return;
        }
      }
    }
  };

  const handlePasteButton = async () => {
    try {
      const clipText = await navigator.clipboard.readText();
      if (!clipText.trim()) {
        onNotify('Clipboard is empty.');
        return;
      }
      onChange(clipText);
      onScan(clipText);
    } catch {
      textareaRef.current?.focus();
      onNotify('Press Ctrl+V / Cmd+V to paste text or a screenshot.');
    }
  };

  const handleSelect = (example: SampleExample) => {
    clearAttachedImage();
    onChange(example.text);
    onScan(example.text);
    setExamplesOpen(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
      e.preventDefault();
      if (value.trim()) onScan(value);
    }
  };

  const isScanningImage = attachedImage?.status === 'scanning';

  return (
    <section
      aria-label="Scam checker input"
      onDragOver={(e) => {
        e.preventDefault();
        setIsDragging(true);
      }}
      onDragLeave={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node)) {
          setIsDragging(false);
        }
      }}
      onDrop={handleDrop}
      className={`relative bg-white dark:bg-[#0D1833] rounded-3xl shadow-checker transition-all duration-150 px-5 pt-5 pb-4 sm:px-6 sm:pt-6 sm:pb-5 ${
        isDragging
          ? 'border-2 border-dashed border-[#1D4ED8] bg-blue-50/50 dark:bg-blue-950/30 ring-4 ring-blue-500/15'
          : 'border border-blue-200/80 dark:border-blue-800/60 focus-within:border-blue-600 focus-within:ring-4 focus-within:ring-blue-500/10'
      }`}
    >
      <input
        ref={fileInputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp,image/gif"
        onChange={handleFileChange}
        className="hidden"
        aria-label="Upload a screenshot or QR code image"
      />

      {/* Top row: Detected input type & Clear */}
      {(value.trim() || attachedImage) && (
        <div className="flex items-center justify-between gap-2 mb-2 text-[11px] font-medium text-blue-700 dark:text-blue-300">
          <span className="font-mono">
            {value.trim() ? TYPE_LABEL[detectedType] : 'Screenshot ready'}
          </span>
          <button
            type="button"
            onClick={handleFullClear}
            className="inline-flex items-center gap-1 text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer transition-colors"
          >
            <X className="w-3 h-3" />
            <span>Clear</span>
          </button>
        </div>
      )}

      {/* Clean textarea */}
      <textarea
        ref={textareaRef}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onPaste={handleTextareaPaste}
        onKeyDown={handleKeyDown}
        rows={3}
        spellCheck={false}
        aria-label="Paste a website link, SMS, WhatsApp message, UPI ID, phone number, or screenshot"
        placeholder="Paste a website link, message, UPI ID, or drop a screenshot"
        className="w-full resize-none min-h-[78px] max-h-[240px] bg-transparent text-[15px] sm:text-base leading-relaxed text-[#0B1F4D] dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none"
      />

      {/* Attached image preview & live local scan status */}
      {attachedImage && (
        <div className="mt-2 p-2.5 rounded-2xl bg-[#F6F9FF] dark:bg-[#09132B] border border-blue-100 dark:border-blue-900/50 flex items-center gap-3 animate-reveal">
          <img
            src={attachedImage.previewUrl}
            alt={attachedImage.name}
            className="w-11 h-11 rounded-xl object-cover border border-blue-100 dark:border-blue-900/60 shrink-0 bg-white"
          />
          <div className="min-w-0 flex-1 space-y-1">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-[#0B1F4D] dark:text-slate-100 truncate">
                {attachedImage.name}
              </span>
              {attachedImage.status === 'scanning' && (
                <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#1D4ED8] dark:text-blue-400 whitespace-nowrap shrink-0 tabular-nums">
                  <Loader2 className="w-3 h-3 animate-spin" />
                  <span>
                    {attachedImage.stage === 'qr'
                      ? 'Checking QR…'
                      : `Reading text ${attachedImage.progress}%`}
                  </span>
                </span>
              )}
              {attachedImage.status === 'done' && (
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 whitespace-nowrap shrink-0">
                  {attachedImage.source === 'qr' ? (
                    <QrCode className="w-3 h-3" />
                  ) : (
                    <CheckCircle2 className="w-3 h-3" />
                  )}
                  <span>{attachedImage.source === 'qr' ? 'QR decoded' : 'Text extracted'}</span>
                </span>
              )}
            </div>

            {attachedImage.status === 'scanning' && (
              <div className="w-full h-1.5 rounded-full bg-blue-100 dark:bg-blue-950 overflow-hidden">
                <div
                  className="h-full rounded-full bg-[#1D4ED8] transition-all duration-150"
                  style={{ width: `${attachedImage.progress}%` }}
                />
              </div>
            )}

            {attachedImage.status === 'error' && (
              <p className="text-[11px] text-red-600 dark:text-red-400 leading-snug">
                {attachedImage.error}
              </p>
            )}

            {attachedImage.status === 'done' && (
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Scanned privately on your device · Nothing uploaded
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={clearAttachedImage}
            aria-label="Remove attached image"
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white transition-colors shrink-0 cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Drag overlay caption */}
      {isDragging && (
        <div className="pointer-events-none mt-2 text-center text-xs font-semibold text-[#1D4ED8] dark:text-blue-400">
          Drop screenshot or UPI QR code to scan locally
        </div>
      )}

      {/* Bottom Action Row: matches mobile reference (Attach image + Check now side-by-side) */}
      <div className="pt-4 space-y-2.5 sm:space-y-0 sm:flex sm:items-center sm:justify-between sm:gap-3">
        {/* Mobile-only quiet secondary links above primary buttons */}
        <div className="flex sm:hidden items-center justify-between gap-2 px-1 text-xs text-slate-500 dark:text-slate-400">
          <button
            type="button"
            onClick={handlePasteButton}
            className="inline-flex items-center gap-1.5 py-1 hover:text-[#1D4ED8] dark:hover:text-blue-400 transition-colors cursor-pointer"
          >
            <ClipboardPaste className="w-3.5 h-3.5" />
            <span>Paste text</span>
          </button>

          <div className="relative">
            <button
              type="button"
              onClick={() => setExamplesOpen((prev) => !prev)}
              aria-expanded={examplesOpen}
              className="inline-flex items-center gap-1 py-1 font-medium hover:text-[#1D4ED8] dark:hover:text-blue-400 transition-colors cursor-pointer"
            >
              <span>Try sample</span>
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform duration-150 ${examplesOpen ? 'rotate-180' : ''}`}
              />
            </button>

            {examplesOpen && (
              <>
                <div
                  className="fixed inset-0 z-20"
                  onClick={() => setExamplesOpen(false)}
                  aria-hidden="true"
                />
                <div className="absolute right-0 mt-1.5 w-72 max-w-[calc(100vw-2.5rem)] bg-white dark:bg-[#0D1833] border border-blue-100 dark:border-blue-800 rounded-2xl shadow-xl z-30 py-1.5 animate-scale-in origin-top-right">
                  {SAMPLE_EXAMPLES.map((ex) => {
                    const color =
                      ex.expected === 'high_risk'
                        ? 'text-red-600 dark:text-red-400'
                        : ex.expected === 'suspicious'
                        ? 'text-amber-600 dark:text-amber-400'
                        : 'text-emerald-600 dark:text-emerald-400';
                    return (
                      <button
                        key={`m-${ex.id}`}
                        type="button"
                        onClick={() => handleSelect(ex)}
                        className="w-full text-left px-4 py-2.5 hover:bg-blue-50/70 dark:hover:bg-blue-900/30 transition-colors cursor-pointer flex items-center justify-between gap-2"
                      >
                        <span className="text-xs font-semibold text-[#0B1F4D] dark:text-slate-100 truncate">
                          {ex.label}
                        </span>
                        <span className={`text-[11px] font-semibold whitespace-nowrap shrink-0 ${color}`}>
                          {ex.tag}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </>
            )}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2.5 sm:flex sm:items-center sm:justify-between sm:w-full sm:gap-3">
          <div className="flex items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={isScanningImage}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-3 sm:px-4 py-2.5 text-[13px] font-semibold text-[#0B1F4D] dark:text-slate-100 bg-white dark:bg-[#09132B] border border-[#0B1F4D]/75 dark:border-blue-400/50 hover:bg-blue-50 dark:hover:bg-blue-900/30 disabled:opacity-60 rounded-full transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ImagePlus className="w-4 h-4 shrink-0" />
              <span>Attach image</span>
            </button>

            <button
              type="button"
              onClick={handlePasteButton}
              className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2.5 text-[13px] font-medium text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-blue-800/70 hover:border-blue-400 hover:text-blue-700 dark:hover:text-white rounded-full transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ClipboardPaste className="w-3.5 h-3.5" />
              <span>Paste</span>
            </button>

            <div className="hidden sm:block relative">
              <button
                type="button"
                onClick={() => setExamplesOpen((prev) => !prev)}
                aria-expanded={examplesOpen}
                className="inline-flex items-center gap-1 px-3.5 py-2.5 text-[13px] font-medium text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-blue-800/70 hover:border-blue-400 hover:text-blue-700 dark:hover:text-white rounded-full transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Samples</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform duration-150 ${examplesOpen ? 'rotate-180' : ''}`}
                />
              </button>

              {examplesOpen && (
                <>
                  <div
                    className="fixed inset-0 z-20"
                    onClick={() => setExamplesOpen(false)}
                    aria-hidden="true"
                  />
                  <div className="absolute left-0 mt-2 w-72 max-w-[calc(100vw-3rem)] bg-white dark:bg-[#0D1833] border border-blue-100 dark:border-blue-800 rounded-2xl shadow-xl z-30 py-1.5 animate-scale-in origin-top-left">
                    {SAMPLE_EXAMPLES.map((ex) => {
                      const color =
                        ex.expected === 'high_risk'
                          ? 'text-red-600 dark:text-red-400'
                          : ex.expected === 'suspicious'
                          ? 'text-amber-600 dark:text-amber-400'
                          : 'text-emerald-600 dark:text-emerald-400';
                      return (
                        <button
                          key={ex.id}
                          type="button"
                          onClick={() => handleSelect(ex)}
                          className="w-full text-left px-4 py-2.5 hover:bg-blue-50/70 dark:hover:bg-blue-900/30 transition-colors cursor-pointer flex items-center justify-between gap-2"
                        >
                          <span className="text-xs font-semibold text-[#0B1F4D] dark:text-slate-100 truncate">
                            {ex.label}
                          </span>
                          <span className={`text-[11px] font-semibold whitespace-nowrap shrink-0 ${color}`}>
                            {ex.tag}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={() => onScan(value)}
            disabled={!value.trim() || isScanningImage}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 sm:px-6 py-2.5 text-[13.5px] sm:text-[14px] font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] disabled:bg-blue-300 dark:disabled:bg-slate-800 dark:disabled:text-slate-500 rounded-full transition-all duration-150 active:scale-[0.98] disabled:cursor-not-allowed whitespace-nowrap shrink-0 cursor-pointer shadow-sm"
          >
            <span>Check now</span>
            <ArrowRight className="w-4 h-4 shrink-0" />
          </button>
        </div>
      </div>
    </section>
  );
}
