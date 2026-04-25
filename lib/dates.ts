import {
  addDays,
  addMonths,
  differenceInCalendarDays,
  isBefore,
  parseISO,
  startOfDay,
  subDays,
} from 'date-fns';

import type { TrackedItem } from '@/lib/types';

export function returnDeadline(purchaseDateIso: string, returnWindowDays: number): Date {
  const start = startOfDay(parseISO(purchaseDateIso));
  return addDays(start, returnWindowDays);
}

export function warrantyEndDate(purchaseDateIso: string, warrantyMonths: number): Date {
  return addMonths(startOfDay(parseISO(purchaseDateIso)), warrantyMonths);
}

export function daysUntilReturn(item: TrackedItem): number {
  const end = returnDeadline(item.purchaseDate, item.returnWindowDays);
  return differenceInCalendarDays(startOfDay(end), startOfDay(new Date()));
}

export function isReturnExpired(item: TrackedItem): boolean {
  return daysUntilReturn(item) < 0;
}

export function daysUntilWarrantyEnd(item: TrackedItem): number | null {
  if (item.warrantyMonths == null) return null;
  const end = warrantyEndDate(item.purchaseDate, item.warrantyMonths);
  return differenceInCalendarDays(startOfDay(end), startOfDay(new Date()));
}

export function reminderInstants(deadline: Date): { dayMinus3: Date; dayMinus1: Date; lastDay: Date } {
  return {
    dayMinus3: atNineLocal(subDays(deadline, 3)),
    dayMinus1: atNineLocal(subDays(deadline, 1)),
    lastDay: atNineLocal(deadline),
  };
}

function atNineLocal(d: Date): Date {
  const x = new Date(d);
  x.setHours(9, 0, 0, 0);
  return x;
}

export function isFutureOrToday(d: Date): boolean {
  return !isBefore(d, new Date());
}
