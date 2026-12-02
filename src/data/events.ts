// Viðburðir. Dagsetning á forminu YYYY-MM-DD.
export type EventItem = {
  date: string;
  time?: string;
  title: { is: string; en: string };
  location: { is: string; en: string };
  description: { is: string; en: string };
  link?: string;
};

export const events: EventItem[] = [];
