"use client";

import { useState } from "react";
import Link from "next/link";

export default function RegisterPage() {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [school, setSchool] = useState("");
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fullName, email, password, school, phone }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Kayıt tamamlanamadı.");
        setLoading(false);
        return;
      }
      window.location.href = data.user?.role === "Genel Koordinatör" ? "/admin" : "/";
    } catch {
      setError("Sunucuyla bağlantı kurulamadı.");
      setLoading(false);
    }
  };

  return (
    <main
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "24px",
        background:
          "radial-gradient(circle at 80% 20%, rgba(14,165,233,0.18), transparent 45%), linear-gradient(160deg, #06142e 0%, #0b2247 55%, #041024 100%)",
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: "460px",
          background: "#ffffff",
          borderRadius: "16px",
          padding: "36px 32px",
          boxShadow: "0 24px 60px rgba(3, 12, 30, 0.45)",
          border: "1px solid rgba(14, 165, 233, 0.25)",
          color: "#06142e",
        }}
      >
        <div
          style={{
            fontSize: "11px",
            fontWeight: 700,
            letterSpacing: "0.18em",
            textTransform: "uppercase",
            color: "#0284c7",
          }}
        >
          ELİS ÇALIŞTAY • HESAP OLUŞTUR
        </div>
        <h1 style={{ fontSize: "26px", fontWeight: 700, margin: "8px 0 6px", color: "#06142e" }}>
          Kayıt Ol
        </h1>
        <p style={{ fontSize: "13px", color: "#475569", margin: "0 0 22px" }}>
          Başvuru, rol ataması ve duyuru takibi için kendi ELİS hesabınızı oluşturun.
        </p>

        <form onSubmit={handleSubmit} style={{ display: "grid", gap: "12px" }}>
          <label style={{ display: "grid", gap: "5px", fontSize: "13px", fontWeight: 600 }}>
            Ad Soyad
            <input required value={fullName} onChange={(e) => setFullName(e.target.value)} style={{ borderRadius: "8px", border: "1px solid #cbd5e1", padding: "10px 12px", background: "#f8fafc" }} />
          </label>
          <label style={{ display: "grid", gap: "5px", fontSize: "13px", fontWeight: 600 }}>
            E-posta
            <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} style={{ borderRadius: "8px", border: "1px solid #cbd5e1", padding: "10px 12px", background: "#f8fafc" }} />
          </label>
          <label style={{ display: "grid", gap: "5px", fontSize: "13px", fontWeight: 600 }}>
            Şifre (en az 8 karakter)
            <input type="password" minLength={8} required value={password} onChange={(e) => setPassword(e.target.value)} style={{ borderRadius: "8px", border: "1px solid #cbd5e1", padding: "10px 12px", background: "#f8fafc" }} />
          </label>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
            <label style={{ display: "grid", gap: "5px", fontSize: "13px", fontWeight: 600 }}>
              Okul / Kurum
              <input value={school} onChange={(e) => setSchool(e.target.value)} style={{ borderRadius: "8px", border: "1px solid #cbd5e1", padding: "10px 12px", background: "#f8fafc" }} />
            </label>
            <label style={{ display: "grid", gap: "5px", fontSize: "13px", fontWeight: 600 }}>
              Telefon
              <input value={phone} onChange={(e) => setPhone(e.target.value)} style={{ borderRadius: "8px", border: "1px solid #cbd5e1", padding: "10px 12px", background: "#f8fafc" }} />
            </label>
          </div>

          {error && (
            <div role="alert" style={{ borderRadius: "8px", background: "#fee2e2", color: "#991b1b", padding: "10px 12px", fontSize: "12px" }}>
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            style={{
              marginTop: "6px",
              borderRadius: "8px",
              padding: "12px",
              fontSize: "14px",
              fontWeight: 600,
              color: "#ffffff",
              background: "linear-gradient(135deg, #0284c7 0%, #0b2247 100%)",
              cursor: loading ? "wait" : "pointer",
            }}
          >
            {loading ? "Hesap oluşturuluyor..." : "Hesap Oluştur"}
          </button>
        </form>

        <div style={{ marginTop: "18px", fontSize: "13px", color: "#475569", textAlign: "center" }}>
          Zaten hesabınız var mı?{" "}
          <Link href="/giris" style={{ color: "#0284c7", fontWeight: 600 }}>
            Giriş Yap
          </Link>
        </div>
      </div>
    </main>
  );
}
