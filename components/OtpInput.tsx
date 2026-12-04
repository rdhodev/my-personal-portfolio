"use client";

import { useEffect, useRef } from "react";

interface OtpInputProps {
  digits: string[];
  onChange: (digits: string[]) => void;
  /** Called once all 6 digits are filled (typing or paste). */
  onComplete: (code: string) => void;
  disabled?: boolean;
}

export const EMPTY_OTP = ["", "", "", "", "", ""];

export default function OtpInput({ digits, onChange, onComplete, disabled }: OtpInputProps) {
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    if (digits.every((d) => !d)) inputRefs.current[0]?.focus();
  }, [digits]);

  const handleChange = (index: number, value: string) => {
    const cleaned = value.replace(/\D/g, "").slice(-1);
    const next = [...digits];
    next[index] = cleaned;
    onChange(next);

    if (cleaned && index < 5) inputRefs.current[index + 1]?.focus();

    const code = next.join("");
    if (cleaned && code.length === 6) onComplete(code);
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent) => {
    if (e.key === "Backspace" && !digits[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
    if (pasted.length === 6) {
      onChange(pasted.split(""));
      onComplete(pasted);
    }
  };

  return (
    <div className="flex gap-2 justify-between" onPaste={handlePaste}>
      {digits.map((digit, i) => (
        <input
          key={i}
          ref={(el) => { inputRefs.current[i] = el; }}
          type="text"
          inputMode="numeric"
          autoComplete={i === 0 ? "one-time-code" : "off"}
          aria-label={`Digit ${i + 1}`}
          maxLength={1}
          value={digit}
          onChange={(e) => handleChange(i, e.target.value)}
          onKeyDown={(e) => handleKeyDown(i, e)}
          disabled={disabled}
          className={`w-full aspect-square text-center text-xl font-bold rounded-xl border bg-coal-950 text-bone focus:outline-none focus:ring-2 transition
            ${digit ? "border-pine-500 ring-pine-500/20" : "border-coal-700"}
            ${disabled ? "opacity-50 cursor-not-allowed" : "focus:ring-pine-500/20 focus:border-pine-500"}
          `}
        />
      ))}
    </div>
  );
}
