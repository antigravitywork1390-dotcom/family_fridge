import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import { X } from 'lucide-react';
import { CATEGORIES, MEMBER_LIST } from '../constants';
import type { FridgeItem, MemberId } from '../types';

export interface ProductFormValues {
  id?: string;
  memberId: MemberId;
  name: string;
  category: string;
  qty: number;
  notes: string;
  image: string;
}

interface ProductModalProps {
  open: boolean;
  editingItem: FridgeItem | null;
  defaultMemberId: MemberId;
  showMemberPicker?: boolean;
  onClose: () => void;
  onSubmit: (values: ProductFormValues) => void;
}

export function ProductModal({
  open,
  editingItem,
  defaultMemberId,
  showMemberPicker = false,
  onClose,
  onSubmit,
}: ProductModalProps) {
  const [name, setName] = useState('');
  const [memberId, setMemberId] = useState<MemberId>(defaultMemberId);
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [qty, setQty] = useState(1);
  const [notes, setNotes] = useState('');
  const [image, setImage] = useState('');
  const [nameError, setNameError] = useState(false);

  const nameInputRef = useRef<HTMLInputElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open) {
      if (editingItem) {
        setName(editingItem.name);
        setMemberId(editingItem.memberId);
        setCategory(editingItem.category);
        setQty(editingItem.qty);
        setNotes(editingItem.notes || '');
        setImage(editingItem.image || '');
      } else {
        setName('');
        setMemberId(defaultMemberId);
        setCategory(CATEGORIES[0]);
        setQty(1);
        setNotes('');
        setImage('');
      }
      setNameError(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
      if (!dialog.open) dialog.showModal();
    } else if (dialog.open) {
      dialog.close();
    }
  }, [open, editingItem, defaultMemberId]);

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setImage(String(reader.result || ''));
    };
    reader.readAsDataURL(file);
  };

  const handleClearImage = () => {
    setImage('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) {
      setNameError(true);
      nameInputRef.current?.focus();
      return;
    }
    setNameError(false);
    onSubmit({
      id: editingItem?.id,
      memberId,
      name: trimmed,
      category,
      qty: Math.max(1, Math.min(99, Number(qty) || 1)),
      notes: notes.trim(),
      image,
    });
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
      className="m-auto rounded-xl bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant p-gutter-md sm:p-gutter-lg shadow-xl max-w-lg w-[92%] sm:w-full"
    >
      <form onSubmit={handleSubmit} className="space-y-gutter-md" noValidate>
        <header className="flex items-center justify-between gap-gutter-sm pb-gutter-sm border-b border-light-outline-variant">
          <div>
            <h2 className="font-headline text-headline-md text-light-on-surface">
              {editingItem ? 'ویرایش محصول' : 'افزودن محصول جدید'}
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant">
              یادداشت جدید روی درب یخچال بچسبانید.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="بستن پنجره"
            className="w-9 h-9 rounded-full bg-light-surface-container-low flex items-center justify-center text-light-on-surface-variant hover:bg-fridge-ice transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </header>

        <div className="space-y-gutter-md">
          {showMemberPicker && !editingItem && (
            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-lg text-light-on-surface">برای چه کسی؟</span>
              <select
                value={memberId}
                onChange={(e) => setMemberId(e.target.value as MemberId)}
                className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-lowest px-gutter-md py-gutter-sm text-body-md text-light-on-surface focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 focus:outline-none"
              >
                {MEMBER_LIST.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name}
                  </option>
                ))}
              </select>
            </label>
          )}

          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-lg text-light-on-surface">
              نام محصول <span className="text-light-error">*</span>
            </span>
            <input
              ref={nameInputRef}
              type="text"
              required
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (nameError && e.target.value.trim()) setNameError(false);
              }}
              placeholder="مثلاً: شیر پرچرب کاله"
              className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-lowest px-gutter-md py-gutter-sm text-body-md text-light-on-surface focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 focus:outline-none"
            />
            {nameError && (
              <span role="alert" className="font-label text-label-sm text-light-error">
                لطفاً نام محصول را وارد کنید.
              </span>
            )}
          </label>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-lg text-light-on-surface">دسته‌بندی محصول</span>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-lowest px-gutter-md py-gutter-sm text-body-md text-light-on-surface focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 focus:outline-none"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </label>

            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-lg text-light-on-surface">تعداد موردنیاز</span>
              <input
                type="number"
                min={1}
                max={99}
                value={qty}
                onChange={(e) => setQty(Number(e.target.value))}
                className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-lowest px-gutter-md py-gutter-sm text-body-md text-light-on-surface tabular-nums focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 focus:outline-none"
              />
            </label>
          </div>

          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-lg text-light-on-surface">
              توضیحات تکمیلی (اختیاری)
            </span>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="مثلاً: برند خاص، وزن یا نکته مهم برای خرید..."
              className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-lowest px-gutter-md py-gutter-sm text-body-md text-light-on-surface focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 focus:outline-none"
            />
          </label>

          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-lg text-light-on-surface">
              تصویر محصول (اختیاری)
            </span>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="w-full text-body-md text-light-on-surface-variant file:ml-gutter-sm file:py-gutter-xs file:px-gutter-md file:rounded-md file:border-0 file:bg-fridge-ice file:text-light-primary file:font-label file:text-label-sm hover:file:bg-fridge-frost file:cursor-pointer"
            />
            {image && (
              <div className="mt-gutter-xs flex items-center gap-gutter-sm">
                <img
                  src={image}
                  alt="پیش‌نمایش محصول"
                  className="w-14 h-14 rounded-md object-cover border border-light-outline-variant"
                />
                <button
                  type="button"
                  onClick={handleClearImage}
                  className="text-label-sm font-label text-light-error hover:underline"
                >
                  حذف تصویر
                </button>
              </div>
            )}
          </label>
        </div>

        <footer className="flex items-center justify-end gap-gutter-sm pt-gutter-sm border-t border-light-outline-variant">
          <button
            type="button"
            onClick={onClose}
            className="px-gutter-md py-gutter-sm rounded-md bg-light-surface-container text-light-on-surface font-label text-label-lg hover:bg-light-surface-container-high transition-colors whitespace-nowrap"
          >
            انصراف
          </button>
          <button
            type="submit"
            className="px-gutter-lg py-gutter-sm rounded-md bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container transition-colors whitespace-nowrap"
          >
            {editingItem ? 'ذخیره تغییرات' : 'ثبت در یخچال'}
          </button>
        </footer>
      </form>
    </dialog>
  );
}
