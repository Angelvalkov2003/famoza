import { CheckCircle2, TriangleAlert } from "lucide-react";

/** Result banner for actions that redirect back with ?ok=… or ?greshka=… */
export function Flash({ ok, error }: { ok?: string | string[]; error?: string | string[] }) {
  const okText = typeof ok === "string" ? ok : null;
  const errText = typeof error === "string" ? error : null;
  if (!okText && !errText) return null;
  return errText ? (
    <p role="alert" className="mb-5 flex items-start gap-2 border-l-4 border-bad bg-white p-3 text-sm text-bad">
      <TriangleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" /> {errText}
    </p>
  ) : (
    <p role="status" className="mb-5 flex items-start gap-2 border-l-4 border-ok bg-white p-3 text-sm text-ok">
      <CheckCircle2 className="mt-0.5 size-4 shrink-0" aria-hidden="true" /> {okText}
    </p>
  );
}
