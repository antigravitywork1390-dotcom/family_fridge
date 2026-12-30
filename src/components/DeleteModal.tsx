import { useEffect, useRef } from 'react';
import { Trash2 } from 'lucide-react';

interface DeleteModalProps {
  open: boolean;
  itemName?: string;
  onClose: () => void;
  onConfirm: () => void;
}

export function DeleteModal({ open, itemName, onClose, onConfirm }: DeleteModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open) {
      if (!dialog.open) dialog.showModal();
    } else if (dialog.open) {
      dialog.close();
    }
  }, [open]);

  return (
    <dialog
      ref={dialogRef}
      role="alertdialog"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === dialogRef.current) onClose();
      }}
      className="m-auto rounded-xl bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant p-gutter-lg shadow-xl max-w-sm w-[92%] sm:w-full"
    >
      <header className="mb-gutter-sm flex items-center gap-gutter-sm">
        <Trash2 className="w-5 h-5 text-light-error shrink-0" aria-hidden="true" />
        <h2 className="font-title text-title-md">حذف این محصول؟</h2>
      </header>
      <p className="font-body text-body-md text-light-on-surface-variant mb-gutter-lg">
        {itemName
          ? `آیا مطمئن هستید که می‌خواهید «${itemName}» را از روی یخچال حذف کنید؟`
          : 'آیا مطمئن هستید که می‌خواهید این یادداشت را از روی یخچال حذف کنید؟'}
      </p>
      <footer className="flex items-center justify-end gap-gutter-sm">
        <button
          type="button"
          onClick={onClose}
          className="px-gutter-md py-gutter-sm rounded-md bg-light-surface-container text-light-on-surface font-label text-label-lg hover:bg-light-surface-container-high transition-colors whitespace-nowrap"
        >
          انصراف
        </button>
        <button
          type="button"
          onClick={onConfirm}
          className="px-gutter-md py-gutter-sm rounded-md bg-light-error text-light-on-error font-label text-label-lg hover:opacity-90 transition-opacity whitespace-nowrap"
        >
          بله، حذف شود
        </button>
      </footer>
    </dialog>
  );
}
