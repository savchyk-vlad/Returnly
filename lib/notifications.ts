import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import { SchedulableTriggerInputTypes } from 'expo-notifications';

import type { TrackedItem } from '@/lib/types';
import { isFutureOrToday, reminderInstants, returnDeadline } from '@/lib/dates';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

let channelReady = false;

export async function ensureNotificationChannel() {
  if (Platform.OS !== 'android' || channelReady) return;
  await Notifications.setNotificationChannelAsync('default', {
    name: 'default',
    importance: Notifications.AndroidImportance.HIGH,
  });
  channelReady = true;
}

export async function requestNotificationPermission(): Promise<Notifications.NotificationPermissionsStatus> {
  await ensureNotificationChannel();
  return Notifications.requestPermissionsAsync();
}

export async function cancelItemNotifications(item: TrackedItem): Promise<void> {
  for (const id of item.notificationIds) {
    await Notifications.cancelScheduledNotificationAsync(id);
  }
}

function bodyForWhen(daysLeft: number, name: string) {
  if (daysLeft <= 0) return `Last day to return “${name}”.`;
  if (daysLeft === 1) return `Return “${name}” in 1 day.`;
  return `Return “${name}” in ${daysLeft} days.`;
}

export async function scheduleReturnReminders(
  item: TrackedItem
): Promise<TrackedItem> {
  await ensureNotificationChannel();
  const deadline = returnDeadline(item.purchaseDate, item.returnWindowDays);
  const { dayMinus3, dayMinus1, lastDay } = reminderInstants(deadline);

  const toSchedule: { at: Date; daysLeft: number; tag: string }[] = [
    { at: dayMinus3, daysLeft: 3, tag: '3d' },
    { at: dayMinus1, daysLeft: 1, tag: '1d' },
    { at: lastDay, daysLeft: 0, tag: '0d' },
  ];

  const nextIds: string[] = [];
  for (const row of toSchedule) {
    if (!isFutureOrToday(row.at)) continue;
    const id = await Notifications.scheduleNotificationAsync({
      content: {
        title: 'Return deadline',
        body: bodyForWhen(row.daysLeft, item.name),
        data: { itemId: item.id, kind: `return-${row.tag}` },
        sound: 'default',
      },
      trigger: {
        type: SchedulableTriggerInputTypes.DATE,
        date: row.at,
        ...(Platform.OS === 'android' ? { channelId: 'default' } : {}),
      },
    });
    nextIds.push(id);
  }

  return { ...item, notificationIds: nextIds };
}

export async function syncItemReminders(
  before: TrackedItem | null,
  next: TrackedItem
): Promise<TrackedItem> {
  if (before) await cancelItemNotifications(before);
  return scheduleReturnReminders(next);
}
