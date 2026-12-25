import { useEffect, useRef } from 'react';

interface DuplicateConfirmModalProps {
  open: boolean;
  message: string;
  submitting: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export function DuplicateConfirmModal({
  open,
  message,
  submitting,
  onConfirm,
  onCancel,
}: DuplicateConfirmModalProps) {
  const okButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const focusTimer = window.setTimeout(() => okButtonRef.current?.focus(), 40);
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !submitting) {
        onCancel();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [open, submitting, onCancel]);

  if (!open) return null;

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-[1px]"
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="duplicate-modal-message"
      data-testid="duplicate-confirm-modal"
      onClick={(e) => {
        if (e.target === e.currentTarget && !submitting) {
          onCancel();
        }
      }}
    >
      <div className="w-full max-w-[420px] rounded-xl border border-slate-200 bg-white p-5 shadow-xl sm:p-6">
        <p
          id="duplicate-modal-message"
          className="m-0 mb-5 text-center text-[16px] font-semibold leading-relaxed text-[#102438]"
        >
          {message}
        </p>
        <div className="grid grid-cols-2 gap-3">
          <button
            ref={okButtonRef}
            type="button"
            disabled={submitting}
            onClick={onConfirm}
            className="min-h-[46px] w-full cursor-pointer rounded-lg bg-[#0b4f8a] px-4 py-2.5 text-[15px] font-bold text-white transition hover:bg-[#083b68] disabled:cursor-not-allowed disabled:opacity-75"
          >
            {submitting ? 'अपडेट हो रहा है...' : 'ओके'}
          </button>
          <button
            type="button"
            disabled={submitting}
            onClick={onCancel}
            className="min-h-[46px] w-full cursor-pointer rounded-lg border-[1.5px] border-[#0b4f8a] bg-white px-4 py-2.5 text-[15px] font-bold text-[#0b4f8a] transition hover:bg-[#eef5fc] disabled:cursor-not-allowed disabled:opacity-75"
          >
            कैंसिल
          </button>
        </div>
      </div>
    </div>
  );
}
