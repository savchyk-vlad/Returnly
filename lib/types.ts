export type TrackedItem = {
  id: string;
  name: string;
  store: string;
  purchaseDate: string;
  returnWindowDays: number;
  warrantyMonths?: number;
  notificationIds: string[];
};

export const FREE_TIER_MAX_ITEMS = 5;
