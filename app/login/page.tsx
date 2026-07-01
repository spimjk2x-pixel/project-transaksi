"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { toast } from "sonner";

export default function LoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    const session = localStorage.getItem("user_session");
    if (session) router.replace("/dashboard");
  }, [router]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    const trimmed = username.trim().toUpperCase();

    if (!trimmed) {
      setErrorMsg("Masukkan username Anda");
      toast.error("Masukkan username Anda");
      return;
    }
    if (!password) {
      setErrorMsg("Masukkan password Anda");
      toast.error("Masukkan password Anda");
      return;
    }

    setLoading(true);

    try {
      const { data, error } = await supabase.rpc("login_user", {
        p_username: trimmed,
        p_password: password,
      });

      setLoading(false);

      if (error) {
        console.error("Supabase RPC error:", error);
        const msg = `Gagal login: ${error.message}`;
        setErrorMsg(msg);
        toast.error(msg);
        return;
      }

      if (!data || !data.success) {
        const msg = data?.message || "Username atau password salah";
        setErrorMsg(msg);
        toast.error(msg);
        return;
      }

      localStorage.setItem("user_session", JSON.stringify(data.user));
      toast.success("Login berhasil!");
      router.replace("/dashboard");
    } catch (err) {
      setLoading(false);
      console.error("Login catch error:", err);
      const msg = "Terjadi kesalahan koneksi ke server";
      setErrorMsg(msg);
      toast.error(msg);
    }
  };

  return (
    <div style={{
      minHeight: "100vh",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      padding: "16px",
      background: "linear-gradient(135deg, #eef2ff 0%, #f1f5f9 50%, #f5f3ff 100%)",
      position: "relative",
    }}>
      {/* Background blobs */}
      <div style={{
        position: "fixed", inset: 0, overflow: "hidden", pointerEvents: "none",
      }}>
        <div style={{
          position: "absolute", top: "-160px", right: "-160px",
          width: "320px", height: "320px",
          background: "rgba(165, 180, 252, 0.25)",
          borderRadius: "50%", filter: "blur(80px)",
        }} />
        <div style={{
          position: "absolute", bottom: "-160px", left: "-160px",
          width: "320px", height: "320px",
          background: "rgba(196, 181, 253, 0.2)",
          borderRadius: "50%", filter: "blur(80px)",
        }} />
      </div>

      <div style={{ width: "100%", maxWidth: "400px", position: "relative", zIndex: 10 }}
        className="anim-fade-in">

        {/* Logo */}
        <div style={{ textAlign: "center", marginBottom: "32px" }}>
          <div style={{
            display: "inline-flex", alignItems: "center", justifyContent: "center",
            width: "64px", height: "64px",
            background: "linear-gradient(135deg, #6366f1, #9333ea)",
            borderRadius: "16px",
            boxShadow: "0 8px 24px rgba(99, 102, 241, 0.3)",
            marginBottom: "16px",
          }}>
            <svg style={{ width: "32px", height: "32px", color: "white" }} fill="none" viewBox="0 0 24 24" strokeWidth={1.8} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h3.75M9 15h3.75M9 18h3.75m3 .75H18a2.25 2.25 0 0 0 2.25-2.25V6.108c0-1.135-.845-2.098-1.976-2.192a48.424 48.424 0 0 0-1.123-.08m-5.801 0c-.065.21-.1.433-.1.664 0 .414.336.75.75.75h4.5a.75.75 0 0 0 .75-.75 2.25 2.25 0 0 0-.1-.664m-5.8 0A2.251 2.251 0 0 1 13.5 2.25H15a2.25 2.25 0 0 1 2.15 1.586m-5.8 0c-.376.023-.75.05-1.124.08C9.095 4.01 8.25 4.973 8.25 6.108V8.25m0 0H4.875c-.621 0-1.125.504-1.125 1.125v11.25c0 .621.504 1.125 1.125 1.125h9.75c.621 0 1.125-.504 1.125-1.125V9.375c0-.621-.504-1.125-1.125-1.125H8.25Z" />
            </svg>
          </div>
          <h1 style={{ fontSize: "24px", fontWeight: 700, color: "#0f172a", margin: 0 }}>
            Input Transaksi
          </h1>
          <p style={{ fontSize: "14px", color: "#64748b", marginTop: "4px" }}>
            Masuk dengan akun karyawan Anda
          </p>
        </div>

        {/* Card */}
        <div style={{
          background: "white",
          borderRadius: "20px",
          padding: "28px",
          boxShadow: "0 10px 40px rgba(0,0,0,0.08), 0 1px 3px rgba(0,0,0,0.05)",
          border: "1px solid rgba(226, 232, 240, 0.6)",
        }}>
          <form onSubmit={handleLogin}>
            {/* Error alert */}
            {errorMsg && (
              <div style={{
                background: "#fef2f2",
                border: "1px solid #fecaca",
                borderRadius: "12px",
                padding: "12px 14px",
                marginBottom: "20px",
                display: "flex",
                alignItems: "center",
                gap: "8px",
              }}>
                <svg style={{ width: "18px", height: "18px", color: "#ef4444", flexShrink: 0 }} fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9 3.75h.008v.008H12v-.008Z" />
                </svg>
                <span style={{ fontSize: "13px", color: "#dc2626", fontWeight: 500 }}>{errorMsg}</span>
              </div>
            )}

            {/* Username */}
            <div style={{ marginBottom: "20px" }}>
              <label htmlFor="username" style={{
                display: "block", fontSize: "13px", fontWeight: 600,
                color: "#374151", marginBottom: "8px",
              }}>Username</label>
              <div style={{ position: "relative" }}>
                <div style={{
                  position: "absolute", top: 0, bottom: 0, left: "14px",
                  display: "flex", alignItems: "center", pointerEvents: "none",
                }}>
                  <svg style={{ width: "20px", height: "20px", color: "#94a3b8" }} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0ZM4.501 20.118a7.5 7.5 0 0 1 14.998 0A17.933 17.933 0 0 1 12 21.75c-2.676 0-5.216-.584-7.499-1.632Z" />
                  </svg>
                </div>
                <input
                  id="username"
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value.toUpperCase())}
                  placeholder="Contoh: ALI"
                  maxLength={20}
                  autoComplete="username"
                  style={{
                    width: "100%",
                    paddingLeft: "44px", paddingRight: "16px",
                    paddingTop: "14px", paddingBottom: "14px",
                    fontSize: "16px", fontWeight: 500,
                    backgroundColor: "#f8fafc",
                    border: "1.5px solid #e2e8f0",
                    borderRadius: "12px",
                    color: "#0f172a",
                    textTransform: "uppercase",
                    transition: "border-color 0.2s, box-shadow 0.2s",
                    fontFamily: "inherit",
                  }}
                  onFocus={(e) => {
                    e.target.style.borderColor = "#6366f1";
                    e.target.style.boxShadow = "0 0 0 3px rgba(99,102,241,0.15)";
                  }}
                  onBlur={(e) => {
                    e.target.style.borderColor = "#e2e8f0";
                    e.target.style.boxShadow = "none";
                  }}
                />
              </div>
            </div>

            {/* Password */}
            <div style={{ marginBottom: "24px" }}>
              <label htmlFor="password" style={{
                display: "block", fontSize: "13px", fontWeight: 600,
                color: "#374151", marginBottom: "8px",
              }}>Password</label>
              <div style={{ position: "relative" }}>
                <div style={{
                  position: "absolute", top: 0, bottom: 0, left: "14px",
                  display: "flex", alignItems: "center", pointerEvents: "none",
                }}>
                  <svg style={{ width: "20px", height: "20px", color: "#94a3b8" }} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 10.5V6.75a4.5 4.5 0 1 0-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 0 0 2.25-2.25v-6.75a2.25 2.25 0 0 0-2.25-2.25H6.75a2.25 2.25 0 0 0-2.25 2.25v6.75a2.25 2.25 0 0 0 2.25 2.25Z" />
                  </svg>
                </div>
                <input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Masukkan password"
                  autoComplete="current-password"
                  style={{
                    width: "100%",
                    paddingLeft: "44px", paddingRight: "16px",
                    paddingTop: "14px", paddingBottom: "14px",
                    fontSize: "16px",
                    backgroundColor: "#f8fafc",
                    border: "1.5px solid #e2e8f0",
                    borderRadius: "12px",
                    color: "#0f172a",
                    transition: "border-color 0.2s, box-shadow 0.2s",
                    fontFamily: "inherit",
                  }}
                  onFocus={(e) => {
                    e.target.style.borderColor = "#6366f1";
                    e.target.style.boxShadow = "0 0 0 3px rgba(99,102,241,0.15)";
                  }}
                  onBlur={(e) => {
                    e.target.style.borderColor = "#e2e8f0";
                    e.target.style.boxShadow = "none";
                  }}
                />
              </div>
            </div>

            {/* Button */}
            <button
              id="btn-login"
              type="submit"
              disabled={loading}
              style={{
                width: "100%",
                padding: "14px 16px",
                background: loading ? "#a5b4fc" : "linear-gradient(135deg, #6366f1, #4f46e5)",
                color: "white",
                fontWeight: 600,
                fontSize: "16px",
                borderRadius: "12px",
                border: "none",
                cursor: loading ? "not-allowed" : "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: "8px",
                boxShadow: "0 4px 12px rgba(99, 102, 241, 0.35)",
                transition: "all 0.2s",
                opacity: loading ? 0.7 : 1,
                fontFamily: "inherit",
              }}
            >
              {loading ? (
                <>
                  <div style={{
                    width: "20px", height: "20px",
                    border: "2.5px solid rgba(255,255,255,0.3)",
                    borderTopColor: "white",
                    borderRadius: "50%",
                  }} className="anim-spin" />
                  <span>Memproses...</span>
                </>
              ) : (
                <>
                  <svg style={{ width: "20px", height: "20px" }} fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 9V5.25A2.25 2.25 0 0 0 13.5 3h-6a2.25 2.25 0 0 0-2.25 2.25v13.5A2.25 2.25 0 0 0 7.5 21h6a2.25 2.25 0 0 0 2.25-2.25V15m3 0 3-3m0 0-3-3m3 3H9" />
                  </svg>
                  <span>Masuk</span>
                </>
              )}
            </button>
          </form>
        </div>

        <p style={{
          textAlign: "center", fontSize: "12px",
          color: "#94a3b8", marginTop: "24px",
        }}>
          Hubungi admin jika lupa password
        </p>
      </div>
    </div>
  );
}
