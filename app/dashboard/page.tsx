"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { toast } from "sonner";

interface Transaction {
  id: string;
  no_transaksi: string;
  created_at: string;
}

interface UserSession {
  id: string;
  username: string;
}

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<UserSession | null>(null);
  const [noTransaksi, setNoTransaksi] = useState("");
  const [loading, setLoading] = useState(false);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loadingTx, setLoadingTx] = useState(true);

  useEffect(() => {
    const session = localStorage.getItem("user_session");
    if (!session) { router.replace("/login"); return; }
    try { setUser(JSON.parse(session)); }
    catch { localStorage.removeItem("user_session"); router.replace("/login"); }
  }, [router]);

  const fetchTransactions = useCallback(async () => {
    if (!user) return;
    setLoadingTx(true);
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    const { data, error } = await supabase
      .from("transactions")
      .select("id, no_transaksi, created_at")
      .eq("username", user.username)
      .gte("created_at", todayStart.toISOString())
      .order("created_at", { ascending: false })
      .limit(10);
    if (error) console.error("Fetch error:", error);
    else setTransactions(data || []);
    setLoadingTx(false);
  }, [user]);

  useEffect(() => { if (user) fetchTransactions(); }, [user, fetchTransactions]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = noTransaksi.trim();
    if (!trimmed) { toast.error("Masukkan nomor transaksi"); return; }
    if (!user) return;
    setLoading(true);
    const { error } = await supabase.from("transactions").insert({
      no_transaksi: trimmed, username: user.username,
    });
    setLoading(false);
    if (error) {
      if (error.code === "23505") toast.error("Nomor transaksi sudah ada (duplikat)");
      else toast.error(error.message);
      return;
    }
    toast.success("Transaksi berhasil disimpan!");
    setNoTransaksi("");
    fetchTransactions();
  };

  const handleLogout = () => {
    localStorage.removeItem("user_session");
    router.replace("/login");
  };

  const formatTime = (dateStr: string) =>
    new Date(dateStr).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" });

  if (!user) {
    return (
      <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div style={{
          width: "32px", height: "32px",
          border: "3px solid #6366f1", borderTopColor: "transparent", borderRadius: "50%",
        }} className="anim-spin" />
      </div>
    );
  }

  return (
    <div style={{ minHeight: "100vh", backgroundColor: "#f1f5f9" }}>
      {/* Header */}
      <header style={{
        backgroundColor: "white",
        borderBottom: "1px solid #e2e8f0",
        position: "sticky", top: 0, zIndex: 30,
      }}>
        <div style={{
          maxWidth: "480px", margin: "0 auto",
          padding: "0 16px", height: "56px",
          display: "flex", alignItems: "center", justifyContent: "space-between",
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <div style={{
              width: "36px", height: "36px",
              background: "linear-gradient(135deg, #6366f1, #9333ea)",
              borderRadius: "10px",
              display: "flex", alignItems: "center", justifyContent: "center",
            }}>
              <span style={{ color: "white", fontSize: "13px", fontWeight: 700 }}>
                {user.username.slice(0, 2)}
              </span>
            </div>
            <div>
              <p style={{ fontSize: "14px", fontWeight: 600, color: "#1e293b", margin: 0 }}>
                Halo, {user.username}
              </p>
              <p style={{ fontSize: "11px", color: "#94a3b8", margin: 0 }}>
                Input Transaksi
              </p>
            </div>
          </div>
          <button id="btn-logout" onClick={handleLogout} style={{
            display: "flex", alignItems: "center", gap: "6px",
            padding: "6px 12px", fontSize: "13px",
            color: "#64748b", background: "transparent",
            border: "1px solid #e2e8f0", borderRadius: "8px",
            cursor: "pointer", transition: "all 0.2s",
            fontFamily: "inherit",
          }}>
            <svg style={{ width: "16px", height: "16px" }} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 9V5.25A2.25 2.25 0 0 0 13.5 3h-6a2.25 2.25 0 0 0-2.25 2.25v13.5A2.25 2.25 0 0 0 7.5 21h6a2.25 2.25 0 0 0 2.25-2.25V15M12 9l-3 3m0 0 3 3m-3-3h12.75" />
            </svg>
            Keluar
          </button>
        </div>
      </header>

      {/* Main */}
      <main style={{ maxWidth: "480px", margin: "0 auto", padding: "20px 16px 80px" }}>
        {/* Form Card */}
        <div style={{
          background: "white", borderRadius: "16px",
          padding: "20px",
          boxShadow: "0 1px 3px rgba(0,0,0,0.06)",
          border: "1px solid rgba(226,232,240,0.6)",
          marginBottom: "24px",
        }} className="anim-fade-in">
          <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "16px" }}>
            <div style={{
              width: "32px", height: "32px",
              backgroundColor: "#eef2ff", borderRadius: "8px",
              display: "flex", alignItems: "center", justifyContent: "center",
            }}>
              <svg style={{ width: "18px", height: "18px", color: "#6366f1" }} fill="none" viewBox="0 0 24 24" strokeWidth={1.8} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
              </svg>
            </div>
            <h2 style={{ fontSize: "16px", fontWeight: 600, color: "#1e293b", margin: 0 }}>
              Input Nomor Transaksi
            </h2>
          </div>

          <form onSubmit={handleSubmit}>
            <input
              id="input-no-transaksi"
              type="text"
              value={noTransaksi}
              onChange={(e) => setNoTransaksi(e.target.value)}
              placeholder="Ketik nomor transaksi..."
              autoComplete="off"
              style={{
                width: "100%",
                padding: "16px",
                fontSize: "18px", fontWeight: 500,
                backgroundColor: "#f8fafc",
                border: "1.5px solid #e2e8f0",
                borderRadius: "12px",
                color: "#0f172a",
                marginBottom: "12px",
                letterSpacing: "0.5px",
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
            <button id="btn-simpan" type="submit" disabled={loading} style={{
              width: "100%", padding: "14px",
              background: loading ? "#a5b4fc" : "linear-gradient(135deg, #6366f1, #4f46e5)",
              color: "white", fontWeight: 600, fontSize: "15px",
              borderRadius: "12px", border: "none",
              cursor: loading ? "not-allowed" : "pointer",
              display: "flex", alignItems: "center", justifyContent: "center", gap: "8px",
              boxShadow: "0 4px 12px rgba(99,102,241,0.3)",
              opacity: loading ? 0.7 : 1,
              transition: "all 0.2s",
              fontFamily: "inherit",
            }}>
              {loading ? (
                <>
                  <div style={{
                    width: "20px", height: "20px",
                    border: "2.5px solid rgba(255,255,255,0.3)",
                    borderTopColor: "white", borderRadius: "50%",
                  }} className="anim-spin" />
                  <span>Menyimpan...</span>
                </>
              ) : (
                <>
                  <svg style={{ width: "20px", height: "20px" }} fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75 11.25 15 15 9.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
                  </svg>
                  <span>Simpan</span>
                </>
              )}
            </button>
          </form>
        </div>

        {/* History */}
        <div className="anim-fade-in">
          <div style={{
            display: "flex", alignItems: "center", justifyContent: "space-between",
            marginBottom: "12px",
          }}>
            <h3 style={{ fontSize: "14px", fontWeight: 600, color: "#475569", margin: 0 }}>
              Riwayat Hari Ini
            </h3>
            <span style={{
              fontSize: "12px", fontWeight: 500,
              color: "#6366f1", backgroundColor: "#eef2ff",
              padding: "4px 10px", borderRadius: "20px",
            }}>
              {transactions.length} item
            </span>
          </div>

          {loadingTx ? (
            <div>
              {[1, 2, 3].map((i) => (
                <div key={i} style={{
                  background: "white", borderRadius: "12px",
                  padding: "16px", border: "1px solid #f1f5f9",
                  marginBottom: "8px",
                }} className="anim-pulse">
                  <div style={{ height: "14px", background: "#f1f5f9", borderRadius: "4px", width: "70%", marginBottom: "8px" }} />
                  <div style={{ height: "10px", background: "#f1f5f9", borderRadius: "4px", width: "30%" }} />
                </div>
              ))}
            </div>
          ) : transactions.length === 0 ? (
            <div style={{
              background: "white", borderRadius: "16px",
              padding: "40px 20px", border: "1px solid rgba(226,232,240,0.6)",
              textAlign: "center",
            }}>
              <div style={{
                width: "48px", height: "48px",
                backgroundColor: "#f1f5f9", borderRadius: "50%",
                display: "flex", alignItems: "center", justifyContent: "center",
                margin: "0 auto 12px",
              }}>
                <svg style={{ width: "24px", height: "24px", color: "#94a3b8" }} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m2.25 0H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z" />
                </svg>
              </div>
              <p style={{ fontSize: "14px", color: "#64748b", margin: "0 0 4px" }}>Belum ada transaksi hari ini</p>
              <p style={{ fontSize: "12px", color: "#94a3b8", margin: 0 }}>Mulai input di form di atas</p>
            </div>
          ) : (
            <div>
              {transactions.map((tx, idx) => (
                <div key={tx.id} className="anim-slide-up" style={{
                  background: "white", borderRadius: "12px",
                  padding: "14px 16px",
                  border: "1px solid rgba(226,232,240,0.6)",
                  boxShadow: "0 1px 2px rgba(0,0,0,0.04)",
                  marginBottom: "8px",
                  animationDelay: `${idx * 0.05}s`,
                }}>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                      <div style={{
                        width: "32px", height: "32px",
                        backgroundColor: "#ecfdf5", borderRadius: "8px",
                        display: "flex", alignItems: "center", justifyContent: "center",
                        flexShrink: 0,
                      }}>
                        <svg style={{ width: "16px", height: "16px", color: "#10b981" }} fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" />
                        </svg>
                      </div>
                      <div>
                        <p style={{ fontSize: "14px", fontWeight: 600, color: "#1e293b", margin: 0, letterSpacing: "0.3px" }}>
                          {tx.no_transaksi}
                        </p>
                        <p style={{ fontSize: "11px", color: "#94a3b8", margin: "2px 0 0" }}>
                          {formatTime(tx.created_at)}
                        </p>
                      </div>
                    </div>
                    <span style={{ fontSize: "11px", color: "#cbd5e1", fontFamily: "monospace" }}>
                      #{idx + 1}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
