import { Check, CheckCircle2, Pencil, Trash2 } from 'lucide-react';
import { MEMBERS } from '../constants';
import type { FridgeItem } from '../types';
import { toPersianDigits } from '../utils';

interface ProductCardProps {
  item: FridgeItem;
  showOwnerBadge?: boolean;
  onEdit: (id: string) => void;
  onDelete: (id: string) => void;
  onChangeQty: (id: string, delta: number) => void;
  onToggleRequest: (id: string) => void;
  onTogglePurchased: (id: string) => void;
}

export function ProductCard({
  item,
  showOwnerBadge = false,
  onEdit,
  onDelete,
  onChangeQty,
  onToggleRequest,
  onTogglePurchased,
}: ProductCardProps) {
  const member = MEMBERS[item.memberId];
  const isPurchased = item.status === 'purchased';

  return (
    <article
      className={`relative rounded-lg p-gutter-md note-shadow border flex flex-col justify-between gap-gutter-sm transition-transform duration-state-change hover:-translate-y-0.5 ${
        isPurchased
          ? 'bg-note-purchased border-light-tertiary-container'
          : 'bg-note-cream border-light-outline-variant'
      }`}
    >
      {/* Colorful Fridge Magnet Pin */}
      <div
        className={`absolute -top-2 left-1/2 -translate-x-1/2 w-4 h-4 sm:w-5 sm:h-5 rounded-full ${
          isPurchased ? 'bg-success' : member.magnetBg
        } magnet-dot border-2 border-light-surface-container-lowest`}
        aria-hidden="true"
      />

      <div className="space-y-gutter-sm pt-gutter-xs">
        <header className="flex items-start justify-between gap-gutter-sm">
          <div className="space-y-gutter-xs min-w-0">
            <div className="flex flex-wrap items-center gap-gutter-xs">
              <span className="px-gutter-sm py-0.5 rounded-full bg-fridge-ice text-light-primary font-label text-label-sm whitespace-nowrap">
                {item.category}
              </span>
              {showOwnerBadge && (
                <span
                  className={`px-gutter-sm py-0.5 rounded-full ${member.bgClass} ${member.accentClass} font-label text-label-sm whitespace-nowrap`}
                >
                  {member.name}
                </span>
              )}
            </div>
            <h3
              className={`font-title text-title-md text-light-on-surface break-words ${
                isPurchased ? 'line-through opacity-75' : ''
              }`}
            >
              {item.name}
            </h3>
          </div>

          <div className="flex items-center gap-gutter-xs shrink-0">
            <button
              type="button"
              onClick={() => onEdit(item.id)}
              aria-label="ویرایش محصول"
              className="w-8 h-8 rounded-full bg-light-surface-container-low text-light-on-surface-variant hover:bg-fridge-ice hover:text-light-primary flex items-center justify-center transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
            >
              <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => onDelete(item.id)}
              aria-label="حذف محصول"
              className="w-8 h-8 rounded-full bg-light-surface-container-low text-light-on-surface-variant hover:bg-light-error-container hover:text-light-error flex items-center justify-center transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-error"
            >
              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </header>

        {item.image && (
          <img
            src={item.image}
            alt={item.name}
            referrerPolicy="no-referrer"
            className="w-full h-32 object-cover rounded-md border border-light-outline-variant"
          />
        )}

        {item.notes && (
          <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
            {item.notes}
          </p>
        )}

        {/* Quantity Stepper & Dates */}
        <div className="flex flex-wrap items-center justify-between gap-gutter-sm text-label-sm font-label text-light-on-surface-variant">
          <div className="flex items-center gap-gutter-xs bg-light-surface-container-lowest border border-light-outline-variant rounded-full px-gutter-xs py-0.5">
            <button
              type="button"
              onClick={() => onChangeQty(item.id, -1)}
              aria-label="کاهش تعداد"
              disabled={item.qty <= 1}
              className="w-6 h-6 rounded-full hover:bg-fridge-ice flex items-center justify-center text-light-on-surface disabled:opacity-40 disabled:hover:bg-transparent transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
            >
              -
            </button>
            <span className="px-gutter-xs tabular-nums text-light-on-surface whitespace-nowrap">
              {toPersianDigits(item.qty)} عدد
            </span>
            <button
              type="button"
              onClick={() => onChangeQty(item.id, 1)}
              aria-label="افزایش تعداد"
              disabled={item.qty >= 99}
              className="w-6 h-6 rounded-full hover:bg-fridge-ice flex items-center justify-center text-light-on-surface disabled:opacity-40 disabled:hover:bg-transparent transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
            >
              +
            </button>
          </div>
          <span className="tabular-nums whitespace-nowrap">ثبت: {item.createdAt}</span>
        </div>
      </div>

      {/* Status & Actions Footer */}
      <footer className="pt-gutter-sm border-t border-light-outline-variant flex flex-wrap items-center justify-between gap-gutter-xs">
        {isPurchased ? (
          <>
            <div className="flex items-center gap-gutter-xs text-light-on-tertiary-container">
              <CheckCircle2 className="w-5 h-5 text-success shrink-0" aria-hidden="true" />
              <span className="font-label text-label-sm">
                خریداری شد ✅ ({item.purchasedAt})
              </span>
            </div>
            <button
              type="button"
              onClick={() => onTogglePurchased(item.id)}
              className="px-gutter-sm py-gutter-xs rounded-md bg-light-surface-container-lowest border border-light-outline-variant font-label text-label-sm text-light-on-surface-variant hover:bg-light-surface-container transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
            >
              برگشت به انتظار
            </button>
          </>
        ) : (
          <>
            <button
              type="button"
              onClick={() => onToggleRequest(item.id)}
              className={`inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-full border font-label text-label-sm transition-colors duration-state-change whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary ${
                item.requested
                  ? 'bg-note-pending text-light-secondary border-light-secondary-container'
                  : 'bg-light-surface-container-lowest text-light-on-surface-variant border-light-outline-variant hover:bg-note-pending'
              }`}
            >
              <span>{item.requested ? 'لطفاً بخر ❤️ (درخواستی)' : 'لطفاً بخر ❤️'}</span>
            </button>

            <button
              type="button"
              onClick={() => onTogglePurchased(item.id)}
              className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-md bg-light-tertiary text-light-on-tertiary font-label text-label-sm hover:opacity-90 active:scale-95 transition-all whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-tertiary"
            >
              <Check className="w-3.5 h-3.5" aria-hidden="true" />
              <span>خریداری شد</span>
            </button>
          </>
        )}
      </footer>
    </article>
  );
}
