import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Cloud, X } from 'lucide-react';
import type { SupabaseConfig } from '../types';

interface SyncModalProps {
  open: boolean;
  config: SupabaseConfig;
  onClose: () => void;
  onSave: (config: SupabaseConfig) => void;
}

export function SyncModal({ open, config, onClose, onSave }: SyncModalProps) {
  const [url, setUrl] = useState(config.url);
  const [key, setKey] = useState(config.key);
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open) {
      setUrl(config.url);
      setKey(config.key);
      if (!dialog.open) dialog.showModal();
    } else if (dialog.open) {
      dialog.close();
    }
  }, [open, config]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onSave({ url: url.trim(), key: key.trim() });
  };

  return (
    <dialog
      ref={dialogRef}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === dialogRef.current) onClose();
      }}
      className="m-auto rounded-xl bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant p-gutter-lg shadow-xl max-w-md w-[92%] sm:w-full"
    >
      <form onSubmit={handleSubmit} className="space-y-gutter-md">
        <header className="flex items-center justify-between pb-gutter-sm border-b border-light-outline-variant">
          <div className="flex items-center gap-gutter-sm">
            <Cloud className="w-5 h-5 text-light-primary shrink-0" aria-hidden="true" />
            <h2 className="font-headline text-headline-md">همگام‌سازی آنلاین (Supabase)</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="بستن"
            className="w-8 h-8 rounded-full bg-light-surface-container-low flex items-center justify-center hover:bg-fridge-ice transition-colors"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </header>

        <p className="font-body text-body-md text-light-on-surface-variant">
          اطلاعات به‌صورت خودکار در حافظه مرورگر ذخیره می‌شوند. برای همگام‌سازی لحظه‌ای بین گوشی
          بچه‌ها و پدر، مشخصات پروژه Supabase خود را وارد کنید (جدول{' '}
          <code className="font-mono text-mono-sm">fridge_items</code>).
        </p>

        <label className="flex flex-col gap-gutter-xs">
          <span className="font-label text-label-sm">Supabase URL</span>
          <input
            type="url"
            dir="ltr"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://xyzcompany.supabase.co"
            className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-low px-gutter-md py-gutter-sm font-mono text-mono-sm focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 focus:outline-none"
          />
        </label>

        <label className="flex flex-col gap-gutter-xs">
          <span className="font-label text-label-sm">Supabase Anon Key</span>
          <input
            type="text"
            dir="ltr"
            value={key}
            onChange={(e) => setKey(e.target.value)}
            placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6..."
            className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-low px-gutter-md py-gutter-sm font-mono text-mono-sm focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 focus:outline-none"
          />
        </label>

        <footer className="flex items-center justify-between gap-gutter-sm pt-gutter-sm">
          {config.url || config.key ? (
            <button
              type="button"
              onClick={() => onSave({ url: '', key: '' })}
              className="px-gutter-sm py-gutter-xs text-label-sm font-label text-light-error hover:underline whitespace-nowrap"
            >
              قطع اتصال ابری
            </button>
          ) : (
            <span />
          )}
          <div className="flex items-center gap-gutter-sm">
            <button
              type="button"
              onClick={onClose}
              className="px-gutter-md py-gutter-sm rounded-md bg-light-surface-container text-light-on-surface font-label text-label-lg hover:bg-light-surface-container-high transition-colors whitespace-nowrap"
            >
              بستن
            </button>
            <button
              type="submit"
              className="px-gutter-lg py-gutter-sm rounded-md bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container transition-colors whitespace-nowrap"
            >
              ذخیره و اتصال
            </button>
          </div>
        </footer>
      </form>
    </dialog>
  );
}
