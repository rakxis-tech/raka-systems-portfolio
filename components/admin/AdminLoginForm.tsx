"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

interface AdminLoginFormProps {
  nextPath: string;
}

export function AdminLoginForm({ nextPath }: AdminLoginFormProps) {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });

      if (!res.ok) {
        const data = (await res.json().catch(() => ({}))) as {
          error?: string;
        };
        setError(data.error || "Autentikasi gagal");
        setLoading(false);
        return;
      }

      router.push(nextPath.startsWith("/admin") ? nextPath : "/admin");
      router.refresh();
    } catch {
      setError("Terjadi gangguan jaringan saat menghubungi server");
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} style={{ marginTop: "24px" }}>
      <div className="adm-field">
        <label htmlFor="admin-password">Kata sandi administrator</label>
        <input
          id="admin-password"
          type="password"
          autoComplete="current-password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Masukkan kata sandi admin"
        />
      </div>

      {error && (
        <p className="adm-err" role="alert" style={{ marginTop: "10px" }}>
          {error}
        </p>
      )}

      <button
        type="submit"
        className="adm-btn primary"
        disabled={loading}
        style={{ width: "100%", marginTop: "18px", height: "42px" }}
      >
        {loading ? "Memverifikasi..." : "Masuk ke Panel Admin"}
      </button>
    </form>
  );
}
