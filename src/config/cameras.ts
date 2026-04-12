import type { Camera, CameraStatusValue } from "@/types/camera";

export type { CameraStatusValue };

const cameras: Camera[] = [
  {
    slug: "la-malagueta",
    name: "La Malagueta",
    description: "Panorámica de la playa urbana de Málaga",
    location: "Málaga",
    zone: "Málaga Centro",
    timezone: "Europe/Madrid",
    youtubeVideoId: "jfKfPfyJRdk",
    status: "ACTIVE",
    displayOrder: 1,
  },
  {
    slug: "burriana",
    name: "Playa de Burriana",
    description: "La playa más famosa de Nerja y sus acantilados",
    location: "Nerja",
    zone: "Axarquía",
    timezone: "Europe/Madrid",
    youtubeVideoId: "5qap5aO4i9A",
    status: "ACTIVE",
    displayOrder: 2,
  },
  {
    slug: "la-carihuela",
    name: "La Carihuela",
    description: "Antiguo barrio pesquero y paseo marítimo",
    location: "Torremolinos",
    zone: "Costa Occidental",
    timezone: "Europe/Madrid",
    youtubeVideoId: "4xDzrJKXOOY",
    status: "ACTIVE",
    displayOrder: 3,
  },
  {
    slug: "puerto-banus",
    name: "Puerto Banús",
    description: "Vista del puerto deportivo y la playa de Levante",
    location: "Marbella",
    zone: "Marbella",
    timezone: "Europe/Madrid",
    youtubeVideoId: "rUxyKA_-grg",
    status: "ACTIVE",
    displayOrder: 4,
  },
  {
    slug: "playa-del-cristo",
    name: "Playa del Cristo",
    description: "Cala protegida de aguas tranquilas",
    location: "Estepona",
    zone: "Costa Occidental",
    timezone: "Europe/Madrid",
    youtubeVideoId: "DWcJFNfaw9c",
    status: "MAINTENANCE",
    displayOrder: 5,
  },
  {
    slug: "calahonda",
    name: "Calahonda",
    description: "Playa entre Marbella y Fuengirola",
    location: "Mijas Costa",
    zone: "Costa Occidental",
    timezone: "Europe/Madrid",
    youtubeVideoId: "lTRiuFIWV54",
    status: "ACTIVE",
    displayOrder: 6,
  },
];

export function getAllCameras(): Camera[] {
  return cameras.toSorted((a, b) => a.displayOrder - b.displayOrder);
}

export function getActiveCamera(): Camera | undefined {
  return cameras
    .filter((c) => c.status === "ACTIVE")
    .toSorted((a, b) => a.displayOrder - b.displayOrder)[0];
}

export function getCameraBySlug(slug: string): Camera | undefined {
  return cameras.find((c) => c.slug === slug);
}
