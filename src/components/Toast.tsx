import { CheckCircle2 } from 'lucide-react';

interface ToastProps {
  message: string | null;
}

export function Toast({ message }: ToastProps) {
  if (!message) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 flex items-center gap-gutter-sm px-gutter-lg py-gutter-sm rounded-full bg-light-on-surface text-light-surface-container-lowest shadow-lg max-w-[90vw]"
    >
      <CheckCircle2 className="w-4 h-4 text-note-purchased shrink-0" aria-hidden="true" />
      <span className="font-label text-label-lg whitespace-nowrap truncate">{message}</span>
    </div>
  );
}
