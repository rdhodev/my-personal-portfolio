"use client";

import { Icon } from "@iconify/react";
import { useLanguage } from "@/components/LanguageProvider";

export default function Footer() {
  const { t } = useLanguage();
  return (
    <footer className="bg-coal-950 border-t border-coal-700 py-8 font-sans">
      <div className="max-w-5xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-4">
        <p className="text-xs sm:text-sm text-mist text-center sm:text-left">
          &copy; {new Date().getFullYear()} Ridho Hidayat. {t.footer.rights}
        </p>
        <div className="flex gap-2 sm:gap-4">
          <a
            href="https://github.com"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="GitHub Profile"
            className="text-mist hover:text-pine-400 transition p-1.5"
          >
            <Icon icon="mdi:github" className="text-xl" />
          </a>
          <a
            href="https://linkedin.com"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="LinkedIn Profile"
            className="text-mist hover:text-pine-400 transition p-1.5"
          >
            <Icon icon="mdi:linkedin" className="text-xl" />
          </a>
          <a
            href="mailto:hello@example.com"
            aria-label="Send Email"
            className="text-mist hover:text-pine-400 transition p-1.5"
          >
            <Icon icon="solar:letter-linear" className="text-xl" />
          </a>
        </div>
      </div>
    </footer>
  );
}
