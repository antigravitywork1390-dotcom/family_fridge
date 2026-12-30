export type MemberId = 'ghazal' | 'kiarash' | 'kiasha';

export type ItemStatus = 'pending' | 'purchased';

export type ViewMode = 'home' | 'member' | 'dad';

export type SortOrder = 'newest' | 'oldest';

export type StatusFilter = 'all' | 'pending' | 'purchased';

export interface Member {
  id: MemberId;
  name: string;
  shortName: string;
  avatar: string;
  accentClass: string;
  bgClass: string;
  borderClass: string;
  magnetBg: string;
}

export interface FridgeItem {
  id: string;
  memberId: MemberId;
  name: string;
  category: string;
  qty: number;
  notes: string;
  image?: string;
  requested: boolean;
  status: ItemStatus;
  createdAt: string;
  timestamp: number;
  purchasedAt: string;
}

export interface SupabaseConfig {
  url: string;
  key: string;
}
