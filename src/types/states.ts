// ── ADT State Types ──

export type CameraStatus =
  | { readonly tag: "active" }
  | { readonly tag: "offline" }
  | { readonly tag: "maintenance" };

export type PlayerState =
  | { readonly tag: "idle" }
  | { readonly tag: "loading" }
  | { readonly tag: "playing" }
  | { readonly tag: "error"; readonly message: string; readonly retryable: boolean }
  | { readonly tag: "offline"; readonly reason: "maintenance" | "stream_down" };

export type ReportFormState =
  | { readonly tag: "closed" }
  | { readonly tag: "open" }
  | { readonly tag: "submitting" }
  | { readonly tag: "success"; readonly reportId: string }
  | { readonly tag: "error"; readonly message: string };

// ── Smart constructors ──

export const PlayerState = {
  idle: (): PlayerState => ({ tag: "idle" }),
  loading: (): PlayerState => ({ tag: "loading" }),
  playing: (): PlayerState => ({ tag: "playing" }),
  error: (message: string, retryable = true): PlayerState => ({ tag: "error", message, retryable }),
  offline: (reason: "maintenance" | "stream_down"): PlayerState => ({ tag: "offline", reason }),
} as const;

export const ReportFormState = {
  closed: (): ReportFormState => ({ tag: "closed" }),
  open: (): ReportFormState => ({ tag: "open" }),
  submitting: (): ReportFormState => ({ tag: "submitting" }),
  success: (reportId: string): ReportFormState => ({ tag: "success", reportId }),
  error: (message: string): ReportFormState => ({ tag: "error", message }),
} as const;

// ── Pattern matching ──

type TaggedUnion = { readonly tag: string };

type MatchMap<U extends TaggedUnion, R> = {
  [K in U["tag"]]: (state: Extract<U, { tag: K }>) => R;
};

export function match<U extends TaggedUnion, R>(state: U, cases: MatchMap<U, R>): R {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return (cases as any)[state.tag](state);
}
