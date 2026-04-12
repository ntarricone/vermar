import type { CameraStatus } from "@/types/states";
import type { CameraStatusValue } from "@/config/cameras";

export function toCameraStatus(status: CameraStatusValue): CameraStatus {
  switch (status) {
    case "ACTIVE":
      return { tag: "active" };
    case "OFFLINE":
      return { tag: "offline" };
    case "MAINTENANCE":
      return { tag: "maintenance" };
  }
}
