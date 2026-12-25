"use client";

import { useEffect, useState } from "react";
import {
  applicationControlKeys,
  applicationControlMeta,
  type ApplicationControlKey,
  type ApplicationControlsMap,
} from "@/lib/application-controls";

function formatUpdatedAt(iso: string) {
  if (!iso) return "Henüz değişiklik yapılmadı";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "Henüz değişiklik yapılmadı";
  return new Intl.DateTimeFormat("tr-TR", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Europe/Istanbul",
  }).format(date);
}

export default function ApplicationControlsAdmin({
  onUpdated,
}: {
  onUpdated?: () => void;
}) {
  const [controls, setControls] = useState<ApplicationControlsMap | null>(null);
  const [loading, setLoading] = useState(true);
  const [busyKey, setBusyKey] = useState<ApplicationControlKey | null>(null);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  async function loadControls() {
    setError("");
    try {
      const response = await fetch("/api/admin/application-controls", {
        cache: "no-store",
      });
      const payload: unknown = await response.json().catch(() => null);
      if (!response.ok) {
        const message =
          typeof payload === "object" &&
          payload !== null &&
          "error" in payload &&
          typeof payload.error === "string"
            ? payload.error
            : "Başvuru durumları yüklenemedi.";
        throw new Error(message);
      }
      setControls(payload as ApplicationControlsMap);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Başvuru durumları yüklenemedi.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadControls();
  }, []);

  async function setControlState(key: ApplicationControlKey, open: boolean) {
    setBusyKey(key);
    setNotice("");
    setError("");
    try {
      const response = await fetch("/api/admin/application-controls", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type: key, open }),
      });
      const payload: unknown = await response.json().catch(() => null);
      if (!response.ok) {
        const message =
          typeof payload === "object" &&
          payload !== null &&
          "error" in payload &&
          typeof payload.error === "string"
            ? payload.error
            : "Durum güncellenemedi.";
        throw new Error(message);
      }
      if (
        typeof payload === "object" &&
        payload !== null &&
        "controls" in payload &&
        payload.controls
      ) {
        setControls(payload.controls as ApplicationControlsMap);
      }
      if (
        typeof payload === "object" &&
        payload !== null &&
        "message" in payload &&
        typeof payload.message === "string"
      ) {
        setNotice(payload.message);
      }
      onUpdated?.();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Durum güncellenemedi.");
    } finally {
      setBusyKey(null);
    }
  }

  return (
    <section
      className="admin-panel-box"
      aria-labelledby="application-controls-heading"
      style={{ marginBottom: 20 }}
    >
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "space-between",
          alignItems: "baseline",
          gap: "6px 16px",
          marginBottom: 14,
        }}
      >
        <div>
          <h2 id="application-controls-heading" style={{ margin: 0 }}>
            Başvuru Yönetimi
          </h2>
          <p style={{ margin: "4px 0 0", fontSize: 13, color: "var(--muted)" }}>
            Her başvuru türünü birbirinden bağımsız olarak açıp kapatabilirsiniz. Önceki başvurular hiçbir zaman silinmez.
          </p>
        </div>
      </div>

      {notice && (
        <p
          role="status"
          style={{
            margin: "0 0 12px",
            padding: "8px 12px",
            fontSize: 13,
            border: "1px solid var(--ink)",
            background: "#fafafa",
            color: "var(--ink)",
          }}
        >
          {notice}
        </p>
      )}
      {error && (
        <p
          role="alert"
          style={{
            margin: "0 0 12px",
            padding: "8px 12px",
            fontSize: 13,
            border: "1px solid #0a0a0a",
            background: "#0a0a0a",
            color: "#ffffff",
          }}
        >
          {error}
        </p>
      )}

      {loading ? (
        <p style={{ fontSize: 13, color: "var(--muted)", margin: 0 }}>
          Başvuru durumları yükleniyor…
        </p>
      ) : controls ? (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
            gap: 12,
          }}
        >
          {applicationControlKeys.map((key) => {
            const meta = applicationControlMeta[key];
            const state = controls[key];
            const isBusy = busyKey === key;

            return (
              <div
                key={key}
                style={{
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                  gap: 14,
                  padding: 16,
                  border: "1px solid var(--border-strong)",
                  borderRadius: "var(--radius-sm)",
                  background: state.open ? "#ffffff" : "#f7f7f7",
                }}
              >
                <div>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      gap: 10,
                      marginBottom: 8,
                    }}
                  >
                    <h3
                      style={{
                        margin: 0,
                        fontSize: 15,
                        fontWeight: 600,
                        color: "var(--ink)",
                      }}
                    >
                      {meta.label}
                    </h3>
                    <span
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        padding: "3px 9px",
                        fontSize: 11,
                        fontWeight: 600,
                        letterSpacing: "0.06em",
                        textTransform: "uppercase",
                        borderRadius: 2,
                        border: "1px solid #0a0a0a",
                        background: state.open ? "#0a0a0a" : "#ffffff",
                        color: state.open ? "#ffffff" : "#525252",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {state.open ? "Açık" : "Kapalı"}
                    </span>
                  </div>
                  <p style={{ margin: "0 0 10px", fontSize: 12.5, color: "var(--muted)", lineHeight: 1.5 }}>
                    {meta.description}
                  </p>
                  <p style={{ margin: 0, fontSize: 11.5, color: "var(--muted-light)" }}>
                    Son değişiklik:{" "}
                    <strong style={{ color: "var(--ink)", fontWeight: 500 }}>
                      {formatUpdatedAt(state.updatedAt)}
                    </strong>
                  </p>
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
                  <button
                    type="button"
                    className={`btn btn-sm ${state.open ? "btn-primary" : "btn-secondary"}`}
                    disabled={isBusy || state.open}
                    onClick={() => void setControlState(key, true)}
                    style={{
                      width: "100%",
                      justifyContent: "center",
                      opacity: state.open ? 0.55 : 1,
                    }}
                  >
                    {isBusy && !state.open ? "Açılıyor…" : "Başvuruları Aç"}
                  </button>
                  <button
                    type="button"
                    className={`btn btn-sm ${!state.open ? "btn-primary" : "btn-secondary"}`}
                    disabled={isBusy || !state.open}
                    onClick={() => void setControlState(key, false)}
                    style={{
                      width: "100%",
                      justifyContent: "center",
                      opacity: !state.open ? 0.55 : 1,
                    }}
                  >
                    {isBusy && state.open ? "Kapatılıyor…" : "Başvuruları Kapat"}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      ) : null}
    </section>
  );
}
