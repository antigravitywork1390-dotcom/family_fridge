import { MEMBER_LIST } from '../constants';
import type { FridgeItem, MemberId, ViewMode } from '../types';
import { toPersianDigits } from '../utils';
import { Avatar } from './Avatar';

interface MemberCardsRowProps {
  items: FridgeItem[];
  view: ViewMode;
  selectedMember: MemberId | null;
  onSelectMember: (memberId: MemberId) => void;
}

export function MemberCardsRow({
  items,
  view,
  selectedMember,
  onSelectMember,
}: MemberCardsRowProps) {
  return (
    <section className="mt-gutter-md md:mt-gutter-lg" aria-label="انتخاب اعضای خانواده">
      <div className="flex md:grid md:grid-cols-3 gap-gutter-sm md:gap-gutter-md overflow-x-auto pb-gutter-xs snap-x">
        {MEMBER_LIST.map((member) => {
          const memberItems = items.filter((i) => i.memberId === member.id);
          const unpurchased = memberItems.filter((i) => i.status === 'pending').length;
          const isSelected = view === 'member' && selectedMember === member.id;

          return (
            <button
              key={member.id}
              type="button"
              onClick={() => onSelectMember(member.id)}
              aria-pressed={isSelected}
              className={`min-w-[220px] md:min-w-0 snap-start text-right rounded-lg p-gutter-sm md:p-gutter-md cursor-pointer transition-all duration-state-change hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2 ${
                isSelected
                  ? `${member.bgClass} border-2 ${member.borderClass} shadow-md`
                  : 'bg-light-surface-container-lowest border border-light-outline-variant shadow-sm hover:border-light-primary'
              }`}
            >
              <div className="flex items-center justify-between gap-gutter-sm">
                <div className="flex items-center gap-gutter-sm min-w-0">
                  <Avatar member={member} sizeClass="w-10 h-10 md:w-12 md:h-12" />
                  <div className="min-w-0">
                    <h3 className="font-title text-title-md text-light-on-surface truncate">
                      {member.name}
                    </h3>
                    <p
                      className={`font-label text-label-sm ${member.accentClass} tabular-nums whitespace-nowrap`}
                    >
                      <span className="hidden sm:inline">
                        {toPersianDigits(unpurchased)} محصول خریداری‌نشده
                      </span>
                      <span className="sm:hidden">
                        {toPersianDigits(unpurchased)} در انتظار · {toPersianDigits(memberItems.length)} کل
                      </span>
                    </p>
                  </div>
                </div>
                <span
                  className={`hidden sm:inline-flex shrink-0 px-gutter-sm py-gutter-xs rounded-full ${member.bgClass} ${member.accentClass} font-label text-label-sm tabular-nums whitespace-nowrap`}
                >
                  {toPersianDigits(memberItems.length)} کل
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
