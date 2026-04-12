export interface AdSlot {
  readonly id: string;
  readonly active: boolean;
  readonly businessName: string;
  readonly tagline: string;
  readonly href: string;
  readonly imageUrl: string | null;
  readonly bgColor: string | null;
  readonly accentColor: string | null;
}

export const adSlots: AdSlot[] = [
  {
    id: "sidebar-1",
    active: true,
    businessName: "Tu Publicidad Acá",
    tagline: "Miles de personas miran la playa todos los días. Que vean tu negocio.",
    href: "mailto:publicidad@vermar.com",
    imageUrl: null,
    bgColor: null,
    accentColor: null,
  },
];

export function getActiveAds(): AdSlot[] {
  return adSlots.filter((ad) => ad.active);
}
