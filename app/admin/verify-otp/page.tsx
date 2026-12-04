"use client";

import { Icon } from "@iconify/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import OtpInput, { EMPTY_OTP } from "@/components/OtpInput";
import { createClient } from "@/utils/supabase/client";

export default function VerifyOtpPage() {
  const router = useRouter();
  const [factorId, setFactorId] = useState<string | null>(null);
  const [digits, setDigits] = useState<string[]>(EMPTY_OTP);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const loadFactor = async () => {
      const supabase = createClient();
      const { data, error } = await supabase.auth.mfa.listFactors();
      if (error) {
        router.replace("/admin/login");
        return;
      }
      const totp = (data?.totp ?? []).find((f) => f.status === "verified");
      if (!totp) {
        router.replace("/admin/mfa-setup");
        return;
      }
      setFactorId(totp.id);
    };
    loadFactor();
  }, [router]);

  const handleVerify = async (code: string) => {
    if (!factorId || isLoading) return;
    setError("");
    setIsLoading(true);

    try {
      const supabase = createClient();
      const { error } = await supabase.auth.mfa.challengeAndVerify({ factorId, code });

      if (error) {
        setError("Kode salah atau sudah kedaluwarsa. Coba kode terbaru.");
        setDigits(EMPTY_OTP);
        return;
      }

      router.push("/admin/dashboard");
      router.refresh();
    } catch {
      setError("Terjadi kesalahan. Periksa koneksi internet kamu.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const code = digits.join("");
    if (code.length < 6) {
      setError("Masukkan 6 digit kode.");
      return;
    }
    handleVerify(code);
  };

  const handleBackToLogin = async () => {
    await createClient().auth.signOut();
    router.push("/admin/login");
  };

  return (
    <section className="min-h-screen bg-coal-950 flex items-center justify-center px-4 py-10 text-bone">
      <div className="w-full max-w-sm">
        <div className="flex flex-col items-center mb-8">
          <div className="w-12 h-12 rounded-2xl bg-pine-600 flex items-center justify-center shadow-soft mb-3 relative">
            <Icon icon="solar:smartphone-bold" className="text-white text-2xl" />
            <span className="absolute -top-1 -right-1 w-5 h-5 bg-pine-400 rounded-full flex items-center justify-center">
              <Icon icon="solar:lock-bold" className="text-coal-950 text-[10px]" />
            </span>
          </div>
          <h1 className="font-semibold text-lg text-bone font-sans">Verifikasi 2 Langkah</h1>
        </div>

        <div className="bg-coal-900 border border-coal-800 rounded-2xl shadow-card p-7">
          <h2 className="text-xl font-semibold text-bone mb-1">Buka aplikasi authenticator</h2>
          <p className="text-sm text-mist mb-6">
            Masukkan kode 6 digit dari Google Authenticator, Authy, atau aplikasi sejenis.
          </p>

          <form onSubmit={handleSubmit} className="space-y-5">
            <OtpInput
              digits={digits}
              onChange={(d) => { setDigits(d); setError(""); }}
              onComplete={handleVerify}
              disabled={isLoading || !factorId}
            />

            {error && (
              <div className="flex items-center gap-2 px-3 py-2.5 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs">
                <Icon icon="solar:danger-circle-bold" className="text-sm shrink-0" />
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={isLoading || !factorId || digits.join("").length < 6}
              className="w-full py-2.5 rounded-xl bg-pine-400 text-coal-950 font-bold text-sm shadow-soft hover:bg-pine-300 transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {isLoading ? (
                <>
                  <Icon icon="solar:spinner-bold" className="animate-spin text-base" />
                  Memverifikasi...
                </>
              ) : (
                <>
                  <Icon icon="solar:shield-check-bold" className="text-base" />
                  Verifikasi
                </>
              )}
            </button>
          </form>
        </div>

        <button
          onClick={handleBackToLogin}
          className="flex items-center gap-1.5 text-xs text-coal-500 hover:text-mist transition mx-auto mt-5"
        >
          <Icon icon="solar:arrow-left-linear" />
          Kembali ke halaman login
        </button>
      </div>
    </section>
  );
}
