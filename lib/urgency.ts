import type { TrackedItem } from '@/lib/types';
import { daysUntilReturn, isReturnExpired } from '@/lib/dates';

import Colors from '@/constants/Theme';

export function urgencyForItem(item: TrackedItem) {
  if (isReturnExpired(item)) {
    return { label: 'Expired', color: Colors.textSecondary, background: '#F3F4F6' };
  }
  const d = daysUntilReturn(item);
  if (d <= 2) {
    return { label: d === 0 ? 'Last day' : d === 1 ? '1 day' : '2 days', color: Colors.urgent, background: '#FFF1F0' };
  }
  if (d <= 7) {
    return { label: `${d} days`, color: Colors.warning, background: '#FFFBE6' };
  }
  return { label: `${d} days`, color: Colors.textPrimary, background: '#F5F5F5' };
}
