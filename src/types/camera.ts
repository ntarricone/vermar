export type CameraStatusValue = "ACTIVE" | "OFFLINE" | "MAINTENANCE";

export interface Camera {
  readonly slug: string;
  readonly name: string;
  readonly description: string;
  readonly location: string;
  readonly zone: string;
  readonly timezone: string;
  readonly youtubeVideoId: string;
  readonly status: CameraStatusValue;
  readonly displayOrder: number;
}
