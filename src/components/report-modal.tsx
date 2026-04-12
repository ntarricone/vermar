"use client";

import { useState, useCallback } from "react";
import { ReportFormState, match } from "@/types/states";
import { AlertTriangle, X, Send, Loader2, CheckCircle } from "lucide-react";

type ReportType = "STREAM_DOWN" | "POOR_QUALITY" | "PRIVACY_CONCERN" | "OTHER";

const REPORT_TYPES: { value: ReportType; label: string }[] = [
  { value: "STREAM_DOWN", label: "Sin señal" },
  { value: "POOR_QUALITY", label: "Mala calidad" },
  { value: "PRIVACY_CONCERN", label: "Privacidad" },
  { value: "OTHER", label: "Otro" },
];

interface Props {
  cameraSlug: string;
  cameraName: string;
}

export function ReportModal({ cameraSlug, cameraName }: Props) {
  const [state, setState] = useState<ReportFormState>(ReportFormState.closed());
  const [type, setType] = useState<ReportType>("STREAM_DOWN");
  const [message, setMessage] = useState("");
  const [email, setEmail] = useState("");

  const open = useCallback(() => setState(ReportFormState.open()), []);
  const close = useCallback(() => {
    setState(ReportFormState.closed());
    setTimeout(() => {
      setType("STREAM_DOWN");
      setMessage("");
      setEmail("");
    }, 200);
  }, []);

  const submit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      setState(ReportFormState.submitting());

      try {
        const res = await fetch("/api/report", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            cameraSlug,
            type,
            message: message || undefined,
            email: email || undefined,
          }),
        });

        if (!res.ok) {
          const body = await res.json().catch(() => ({ error: "Unknown error" }));
          throw new Error(body.error ?? `HTTP ${res.status}`);
        }

        const body = await res.json();
        setState(ReportFormState.success(body.reportId));
        setTimeout(close, 2500);
      } catch (err) {
        setState(
          ReportFormState.error(
            err instanceof Error ? err.message : "Failed to submit",
          ),
        );
      }
    },
    [cameraSlug, type, message, email, close],
  );

  const isOpen = state.tag !== "closed";

  return (
    <>
      {/* ── Trigger ── */}
      <button
        onClick={open}
        className="glass glass-hover flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium text-white/70 transition-colors hover:text-white"
      >
        <AlertTriangle className="h-4 w-4" />
        Reportar Problema
      </button>

      {/* ── Backdrop + Modal ── */}
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm animate-fade-in"
          onClick={close}
        >
          <div
            className="glass w-full max-w-md rounded-2xl p-6 animate-slide-up"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="mb-6 flex items-center justify-between">
              <h3 className="text-xl font-semibold text-white">Reportar un Problema</h3>
              <button
                onClick={close}
                className="rounded-lg p-1 text-white/60 transition-colors hover:bg-white/10 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Body — pattern matched */}
            {match(state as ReportFormState, {
              closed: () => null,

              open: () => (
                <Form {...{ cameraName, type, setType, message, setMessage, email, setEmail, onSubmit: submit, disabled: false }} />
              ),

              submitting: () => (
                <Form {...{ cameraName, type, setType, message, setMessage, email, setEmail, onSubmit: submit, disabled: true }} />
              ),

              success: () => (
                <div className="py-8 text-center">
                  <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-green-500/20">
                    <CheckCircle className="h-7 w-7 text-green-400" />
                  </div>
                  <p className="text-lg font-semibold text-white">¡Gracias!</p>
                  <p className="mt-1 text-sm text-white/50">Vamos a revisar el problema.</p>
                </div>
              ),

              error: (s) => (
                <div className="space-y-4">
                  <div className="rounded-lg border border-red-500/30 bg-red-500/10 p-4">
                    <p className="text-sm text-red-300">{s.message}</p>
                  </div>
                  <Form {...{ cameraName, type, setType, message, setMessage, email, setEmail, onSubmit: submit, disabled: false }} />
                </div>
              ),
            })}
          </div>
        </div>
      )}
    </>
  );
}

/* ─── Form ──────────────────────────────────────────── */

function Form({
  cameraName,
  type,
  setType,
  message,
  setMessage,
  email,
  setEmail,
  onSubmit,
  disabled,
}: {
  cameraName: string;
  type: ReportType;
  setType: (t: ReportType) => void;
  message: string;
  setMessage: (m: string) => void;
  email: string;
  setEmail: (e: string) => void;
  onSubmit: (e: React.FormEvent) => void;
  disabled: boolean;
}) {
  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <p className="text-sm text-white/60">
        Reportando problema en <span className="text-white">{cameraName}</span>
      </p>

      {/* Type grid */}
      <fieldset className="space-y-2" disabled={disabled}>
        <legend className="text-sm font-medium text-white/80">Tipo de Problema</legend>
        <div className="grid grid-cols-2 gap-2">
          {REPORT_TYPES.map((rt) => (
            <button
              key={rt.value}
              type="button"
              onClick={() => setType(rt.value)}
              className={`rounded-lg border px-3 py-2 text-sm font-medium transition-all disabled:opacity-50 ${
                type === rt.value
                  ? "border-cyan-500/50 bg-cyan-500/30 text-cyan-300"
                  : "border-white/10 bg-white/5 text-white/60 hover:bg-white/10"
              }`}
            >
              {rt.label}
            </button>
          ))}
        </div>
      </fieldset>

      {/* Message */}
      <label className="block space-y-2">
        <span className="text-sm font-medium text-white/80">Detalles (opcional)</span>
        <textarea
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          disabled={disabled}
          placeholder="Describí el problema…"
          rows={3}
          className="w-full resize-none rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-white placeholder:text-white/30 focus:border-cyan-500/50 focus:outline-none focus:ring-1 focus:ring-cyan-500/50 disabled:opacity-50"
        />
      </label>

      {/* Email */}
      <label className="block space-y-2">
        <span className="text-sm font-medium text-white/80">Email (opcional)</span>
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          disabled={disabled}
          placeholder="Para seguimiento"
          className="w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-white placeholder:text-white/30 focus:border-cyan-500/50 focus:outline-none focus:ring-1 focus:ring-cyan-500/50 disabled:opacity-50"
        />
      </label>

      {/* Submit */}
      <button
        type="submit"
        disabled={disabled}
        className="flex w-full items-center justify-center gap-2 rounded-lg bg-cyan-500 px-4 py-3 font-medium text-white transition-colors hover:bg-cyan-600 disabled:cursor-not-allowed disabled:bg-cyan-500/50"
      >
        {disabled ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <>
            <Send className="h-4 w-4" />
            Enviar Reporte
          </>
        )}
      </button>
    </form>
  );
}
