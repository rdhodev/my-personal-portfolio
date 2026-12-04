"use client";

import { Icon } from "@iconify/react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import OtpInput, { EMPTY_OTP } from "@/components/OtpInput";
import { createClient } from "@/utils/supabase/client";

interface Enrollment {
  factorId: string;
  qrCode: string; // SVG data URL
  secret: string;
}

export default function MfaSetupPage()
 {
  const router = useRouter();
  const [enrollment, setEnrollment] = useState<Enrollment | null>(null);
  const [digits, setDigits] = useState<string[]>(EMPTY_OTP);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const startedRef = useRef(false);

  useEffect(() => {
    // Guard against React strict-mode double effects creating two factors.
    if (startedRef.current) return;
    startedRef.current = true;

    const enroll = async () => {
      const supabase = createClient();
      const { data: factors, error: listError } = await supabase.auth.mfa.listFactors();
      if (listError) {
        router.replace("/admin/login");
        return;
      }

      // Already set up: go verify instead. (Supabase also refuses a new factor
      // without aal2 once one is verified, so a stolen password can't add one.)
      if ((factors?.totp ?? []).some((f) => f.status === "verified")) {
        router.replace("/admin/verify-otp");
        return;
      }

      // Remove leftovers from an abandoned setup.
      for (const f of factors?.all ?? []) {
        if (f.status === "unverified") await supabase.auth.mfa.unenroll({ factorId: f.id });
      }

      const { data, error } = await supabase.auth.mfa.enroll({
        factorType: "totp",
        friendlyName: "Portfolio Admin",
      });
      if (error || !data) {
        setError("Gagal menyiapkan 2FA. Pastikan MFA (TOTP) aktif di Supabase.");
        return;
      }
      setEnrollment({ factorId: data.id, qrCode: data.totp.qr_code, secret: data.totp.secret });
    };
    enroll();
  }, [router]);

  const handleVerify = async (code: string) => {
    if (!enrollment || isLoading) return;
    setError("");
    setIsLoading(true);

    try {
      const supabase = createClient();
      const { error } = await supabase.auth.mfa.challengeAndVerify({
        factorId: enrollment.factorId,
        code,
      });
      if (error) {
        setError("Kode salah. Pastikan jam di HP kamu akurat lalu coba lagi.");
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

  return (
    <section className="min-h-screen bg-coal-950 flex items-center justify-center px-4 py-10 text-bone">
      <div className="w-full max-w-sm">
        <div className="flex flex-col items-center mb-8">
          <div className="w-12 h-12 rounded-2xl bg-pine-600 flex items-center justify-center shadow-soft mb-3">
            <Icon icon="solar:shield-keyhole-bold" className="text-white text-2xl" />
          </div>
          <h1 className="font-semibold text-lg text-bone font-sans">Aktifkan Verifikasi 2 Langkah</h1>
        </div>

        <div className="bg-coal-900 border border-coal-800 rounded-2xl shadow-card p-7 space-y-5">
          <ol className="text-sm text-mist space-y-1 list-decimal list-inside">
            <li>Scan QR di bawah dengan Google Authenticator / Authy.</li>
            <li>Masukkan kode 6 digit yang muncul.</li>
          </ol>

          <div className="flex justify-center">
            {enrollment ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={enrollment.qrCode} alt="QR code 2FA" className="w-44 h-44 bg-white rounded-xl p-2" />
            ) : (
              <div className="w-44 h-44 rounded-xl bg-coal-800 flex items-center justify-center">
                <Icon icon="solar:spinner-bold" className="animate-spin text-2xl text-mist" />
              </div>
            )}
          </div>

          {enrollment && (
            <p className="text-[11px] text-mist text-center break-all">
              Tidak bisa scan? Masukkan kode ini manual:
              <br />
              <span className="font-mono text-bone select-all">{enrollment.secret}</span>
            </p>
          )}

          <OtpInput
            digits={digits}
            onChange={(d) => { setDigits(d); setError(""); }}
            onComplete={handleVerify}
            disabled={isLoading || !enrollment}
          />

          {error && (
            <div className="flex items-center gap-2 px-3 py-2.5 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs">
              <Icon icon="solar:danger-circle-bold" className="text-sm shrink-0" />
              {error}
            </div>
          )}

          <button
            onClick={() => handleVerify(digits.join(""))}
            disabled={isLoading || !enrollment || digits.join("").length < 6}
            className="w-full py-2.5 rounded-xl bg-pine-400 text-coal-950 font-bold text-sm shadow-soft hover:bg-pine-300 transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            <Icon icon={isLoading ? "solar:spinner-bold" : "solar:shield-check-bold"} className={`text-base ${isLoading ? "animate-spin" : ""}`} />
            {isLoading ? "Memverifikasi..." : "Aktifkan 2FA"}
          </button>
        </div>
      </div>
    </section>
  );
}
