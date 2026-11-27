"use client";

import Link from "next/link";
import Image from "next/image";
import { Icon } from "@iconify/react";
import { AnimatePresence, motion, useInView } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { createClient } from "@/utils/supabase/client";

// ─── Shared Button Styles ─────────────────────────────────────────────────────
const BTN_PRESS = "inline-flex items-center justify-center font-bold shadow-[4px_4px_0px_#000000] hover:shadow-[2px_2px_0px_#000000] hover:translate-x-[2px] hover:translate-y-[2px] transition-all duration-150 active:shadow-none active:translate-x-1 active:translate-y-1 cursor-pointer";
const BTN_PRIMARY = `${BTN_PRESS} gap-2 bg-pine-400 text-coal-950 text-xs sm:text-sm px-5 py-2.5`;
const BTN_SECONDARY = `${BTN_PRESS} gap-2 bg-coal-900 text-bone text-xs sm:text-sm px-5 py-2.5 border-2 border-coal-600`;

// ─── Animation Variants ───────────────────────────────────────────────────────
const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: (delay = 0) => ({
    opacity: 1,
    transition: { duration: 0.6, ease: EASE, delay },
    y: 0,
  }),
};

const fadeLeft = {
  hidden: { opacity: 0, x: 32 },
  visible: { opacity: 1, x: 0, transition: { duration: 0.7, ease: EASE } },
};

const stagger = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.1 } },
};

const staggerItem = {
  hidden: { opacity: 0, y: 18 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: EASE } },
};

// ─── Scroll Section Wrapper ───────────────────────────────────────────────────
function RevealSection({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  const ref = useRef(null);
  const inView = useInView(ref, { margin: "-80px", once: true });
  return (
    <motion.div
      ref={ref}
      initial="hidden"
      animate={inView ? "visible" : "hidden"}
      variants={stagger}
      className={className}
    >
      {children}
    </motion.div>
  );
}

// ─── Types ────────────────────────────────────────────────────────────────────
interface Profile {
  about_me: string;
  avatar_url: string | null;
  city: string | null;
  email: string | null;
  full_name: string;
  github_url: string | null;
  hero_bio: string | null;
  hero_headline: string;
  instagram_url: string | null;
  is_available: boolean;
  linkedin_url: string | null;
  resume_url: string | null;
  role_tagline: string;
}

interface Skill { id: string; category: string; icon: string | null; level: number; name: string; }
interface Experience { id: string; company: string; description: string; is_current: boolean; period: string; role: string; }
interface Certificate { id: string; color: string; date: string; issuer: string; title: string; }
interface Service { id: string; description: string; icon: string; price: string; title: string; }
interface Project { id: string; demo_url: string | null; description: string; github_url: string | null; gradient: string; image_url?: string | null; is_featured: boolean; status: string; tags: string[]; title: string; }

// ─── Component ────────────────────────────────────────────────────────────────
export default function Home() {
  const heroRef = useRef(null);
  const supabase = createClient();

  const [profile, setProfile] = useState<Profile | null>(null);
  const [skills, setSkills] = useState<Skill[]>([]);
  const [experiences, setExperiences] = useState<Experience[]>([]);
  const [certificates, setCertificates] = useState<Certificate[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeSkillCategory, setActiveSkillCategory] = useState<string>("All");

  useEffect(() => {
    async function fetchAll() {
      const [profileRes, skillsRes, expRes, certsRes, servicesRes, projectsRes] = await Promise.all([
        supabase.from("profile").select("*").limit(1).single(),
        supabase.from("skills").select("*").order("created_at", { ascending: true }),
        supabase.from("experience").select("*").order("created_at", { ascending: false }),
        supabase.from("certificates").select("*").order("created_at", { ascending: false }),
        supabase.from("services").select("*").order("created_at", { ascending: true }),
        supabase.from("projects").select("*").eq("status", "PUBLISHED").order("is_featured", { ascending: false }).order("created_at", { ascending: false }),
      ]);

      if (profileRes.data) setProfile(profileRes.data as Profile);
      if (skillsRes.data) setSkills(skillsRes.data as Skill[]);
      if (expRes.data) setExperiences(expRes.data as Experience[]);
      if (certsRes.data) setCertificates(certsRes.data as Certificate[]);
      if (servicesRes.data) setServices(servicesRes.data as Service[]);
      if (projectsRes.data) setProjects(projectsRes.data as Project[]);
      setIsLoading(false);
    }
    fetchAll();
  }, []);

  const skillGroups = ["Programming", "Mobile", "Web", "AI", "Tools", "Others"].map((cat) => ({
    label: cat,
    skills: skills.filter((s) => s.category === cat),
  })).filter((g) => g.skills.length > 0);

  const filteredSkills = activeSkillCategory === "All"
    ? skills
    : skills.filter((s) => s.category === activeSkillCategory);

  const displayName = profile?.full_name ?? "Ridho";
  const displayHeroHeadline = profile?.hero_headline ?? "Building products that feel obvious to use.";
  const displayHeroBio = profile?.hero_bio ?? null;
  const displayRole = profile?.role_tagline ?? "Front-End Developer & UI Designer";
  const displayCity = profile?.city ?? "Pekanbaru";
  const displayAbout = profile?.about_me ?? "Freelance developer with 4+ years of experience building websites and web applications for local and international clients.";

  return (
    <div className="font-sans text-bone bg-coal-950 overflow-x-hidden">

      {/* ── HERO ─────────────────────────────────────────────────────────── */}
      <section className="relative overflow-hidden min-h-[90vh] sm:min-h-screen flex items-center">
        {/* Paper texture noise overlay */}
        <div className="pointer-events-none absolute inset-0 opacity-[0.03]" style={{ backgroundImage: "url('data:image/svg+xml,%3Csvg viewBox=%220 0 256 256%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cfilter id=%22n%22%3E%3CfeTurbulence type=%22fractalNoise%22 baseFrequency=%220.9%22 numOctaves=%224%22 stitchTiles=%22stitch%22/%3E%3C/filter%3E%3Crect width=%22256%22 height=%22256%22 filter=%22url(%23n)%22 opacity=%221%22/%3E%3C/svg%3E')" }} />

        {/* Decorative torn paper shapes in background */}
        <div className="pointer-events-none absolute -top-20 -right-20 w-72 h-72 bg-coal-900 rotate-12 border-2 border-coal-800 shadow-[8px_8px_0px_#0a0d0b] paper-cutout" />
        <div className="pointer-events-none absolute -bottom-16 -left-16 w-56 h-56 bg-coal-900/60 -rotate-6 border-2 border-coal-800 paper-cutout" />
        <div className="pointer-events-none absolute top-1/4 right-1/3 w-32 h-32 bg-pine-900/10 rotate-45 border border-pine-800/20 paper-cutout-sm" />

        <div className="max-w-5xl mx-auto px-4 pt-8 sm:pt-14 pb-12 sm:pb-24 w-full flex flex-col-reverse lg:grid lg:grid-cols-2 gap-9 sm:gap-12 items-center relative z-10">
          {/* Text — layered paper card */}
          <motion.div
            ref={heroRef}
            initial="hidden"
            animate="visible"
            variants={stagger}
            className="w-full text-center lg:text-left relative"
          >
            {/* Paper cutout tag — tilted tape label */}
            <motion.div variants={fadeUp} className="inline-block mb-5">
              <div className="relative inline-flex items-center gap-1.5 px-4 py-1.5 bg-pine-500 text-coal-950 font-mono text-xs font-bold -rotate-2 shadow-[4px_4px_0px_#000000] paper-cutout-sm">
                {/* Tape strips */}
                <span className="absolute -top-1.5 left-3 w-8 h-3 bg-coal-800/40 rotate-3" />
                <span className="absolute -top-1.5 right-3 w-6 h-3 bg-coal-800/40 -rotate-2" />
                {isLoading ? (
                  <span className="animate-pulse inline-block h-3 w-32 rounded bg-pine-700/60" />
                ) : (
                  <span>Hi everyone 👋, I'm {displayName}</span>
                )}
              </div>
            </motion.div>

            {/* Headline */}
            <motion.div variants={fadeUp} custom={0.08} className="mb-3.5">
              {isLoading ? (
                <div className="space-y-3 animate-pulse">
                  <div className="h-8 sm:h-10 rounded bg-coal-800 w-64 sm:w-96 mx-auto lg:mx-0" />
                  <div className="h-8 sm:h-10 rounded bg-coal-800 w-48 sm:w-72 mx-auto lg:mx-0" />
                </div>
              ) : (
                <h1 className="font-display font-bold text-2xl sm:text-3xl lg:text-4xl text-bone tracking-tight leading-snug">
                  {displayHeroHeadline}
                </h1>
              )}
            </motion.div>

            {/* Bio */}
            <motion.div
              variants={fadeUp}
              custom={0.16}
              className="text-mist text-xs sm:text-sm max-w-md mx-auto lg:mx-0 mb-6 sm:mb-7 font-mono"
            >
              {isLoading ? (
                <div className="space-y-2 animate-pulse flex flex-col items-center lg:items-start">
                  <div className="h-3 rounded bg-coal-800 w-full" />
                  <div className="h-3 rounded bg-coal-800 w-4/5" />
                  <div className="h-3 rounded bg-coal-800 w-3/5" />
                </div>
              ) : (
                <p className="leading-relaxed">
                  {displayRole} · {displayCity}{displayHeroBio ? `. ${displayHeroBio}` : "."}
                </p>
              )}
            </motion.div>

            {/* CTA buttons — paper cutout buttons */}
            <motion.div variants={fadeUp} custom={0.24} className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center lg:justify-start gap-3 sm:gap-4 mb-7 sm:mb-10">
              <a href="#work" className={BTN_PRIMARY}>
                View my work <Icon icon="solar:arrow-right-linear" />
              </a>
              <a
                href={profile?.resume_url ?? "/api/download-cv"}
                target="_blank"
                rel="noopener noreferrer"
                className={BTN_SECONDARY}
              >
                <Icon icon="solar:download-minimalistic-bold" /> Download CV
              </a>
            </motion.div>

            {/* Social links — small paper tags */}
            <motion.div variants={fadeUp} custom={0.32} className="flex flex-wrap items-center justify-center lg:justify-start gap-3 text-xs font-mono">
              {[
                {
                  href: profile?.github_url || "https://github.com",
                  icon: "mdi:github",
                  label: "GitHub",
                },
                {
                  href: profile?.linkedin_url || "https://linkedin.com",
                  icon: "mdi:linkedin",
                  label: "LinkedIn",
                },
                {
                  href: profile?.instagram_url || "https://instagram.com",
                  icon: "mdi:instagram",
                  label: "Instagram",
                },
              ]
                .filter((social) => Boolean(social.href))
                .map((social, i) => (
                  <a
                    key={social.label}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={social.label}
                    className={`group ${BTN_PRESS} gap-1.5 px-3 py-1.5 bg-coal-900 border-2 border-coal-600 text-bone hover:text-pine-300 text-xs`}
                    title={social.label}
                    style={{ rotate: `${i % 2 === 0 ? "1" : "-1"}deg` }}
                  >
                    <Icon icon={social.icon} className="text-base text-pine-400 group-hover:scale-110 transition-transform" />
                    <span className="hidden sm:inline font-sans">{social.label}</span>
                  </a>
                ))}
            </motion.div>
          </motion.div>

          {/* Papercutout Profile Photo — stacked layered paper */}
          <motion.div
            initial="hidden"
            animate="visible"
            variants={fadeLeft}
            className="relative mx-auto w-[220px] sm:w-[260px] lg:w-[310px] aspect-[4/5] flex items-center justify-center select-none"
          >
            {/* Layer 3 — deepest shadow */}
            <div className="absolute inset-0 bg-coal-800 translate-x-4 translate-y-4 rotate-3 border-2 border-coal-700 paper-cutout" />
            {/* Layer 2 — green accent paper */}
            <div className="absolute inset-0 bg-pine-500 translate-x-2 translate-y-2 -rotate-1 border-2 border-coal-950 paper-cutout" />
            {/* Layer 1 — main photo frame */}
            <div className="absolute inset-0 bg-coal-900 border-2 border-coal-700 shadow-[6px_6px_0px_#000000] overflow-hidden rotate-[0.5deg] paper-cutout">
              {profile?.avatar_url ? (
                <Image
                  src={profile.avatar_url}
                  alt={displayName}
                  fill
                  priority
                  fetchPriority="high"
                  sizes="(max-width: 640px) 220px, (max-width: 1024px) 260px, 310px"
                  className="object-cover object-top filter grayscale contrast-125 hover:grayscale-0 transition-all duration-300"
                />
              ) : (
                <div
                  className="w-full h-full flex items-center justify-center bg-coal-900"
                >
                  <Icon icon="solar:user-id-bold" className="text-pine-400/30 text-7xl sm:text-8xl" />
                </div>
              )}
            </div>
          </motion.div>
        </div>
      </section>

      {/* ── ABOUT ────────────────────────────────────────────────────────── */}
      <section id="about" className="max-w-5xl mx-auto px-4  py-14 sm:py-20 md:py-28">
        <RevealSection>
          <motion.p variants={staggerItem} className="font-mono text-xs font-medium text-pine-400 mb-3">
            // about
          </motion.p>
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 lg:gap-10 items-start">
            <div className="lg:col-span-3">
              <motion.h2 variants={staggerItem} className="font-display font-bold text-xl sm:text-2xl text-bone mb-3 tracking-tight">
                A little about me
              </motion.h2>
              <motion.p variants={staggerItem} className="text-mist leading-relaxed mb-4 text-xs sm:text-sm">
                {displayAbout}
              </motion.p>
              <motion.div variants={staggerItem} className="flex flex-wrap gap-2">
                {[
                  ...displayRole.split("&").map(s => s.trim()),
                  ...skills.slice(0, 5).map(s => s.name),
                ]
                  .filter((tag, idx, arr) => tag && arr.indexOf(tag) === idx)
                  .slice(0, 8)
                  .map((tag) => (
                    <span
                      key={tag}
                      className="font-mono text-xs text-mist px-3 py-1.5 rounded-sm"
                      style={{ background: "#0A0D0B", border: "1px solid #212922" }}
                    >
                      {tag}
                    </span>
                  ))}
              </motion.div>
            </div>

            <div className="lg:col-span-2 grid grid-cols-2 gap-3 sm:gap-4">
              {[
                { highlight: false, icon: "solar:gallery-wide-bold-duotone", label: "Projects", value: String(projects.length || "—") },
                { highlight: false, icon: "solar:diploma-verified-bold-duotone", label: "Certificates", value: String(certificates.length || "—") },
                { highlight: false, icon: "solar:case-round-minimalistic-bold-duotone", label: "Experience", value: String(experiences.length || "—") },
                { highlight: true, icon: "solar:map-point-bold-duotone", label: "Location", value: "Pekanbaru" },
              ].map((stat, i) => (
                <motion.div
                  key={i}
                  variants={staggerItem}
                  className="rounded-sm p-3.5 sm:p-4 border-2 transition-transform hover:-translate-y-1 min-w-0"
                  style={{
                    background: stat.highlight ? "#0D2B1C" : "#0A0D0B",
                    borderColor: stat.highlight ? "#3FBB7D" : "#212922",
                    boxShadow: stat.highlight ? "4px 4px 0px #1F7A4C" : "4px 4px 0px #000000",
                  }}
                >
                  <Icon icon={stat.icon} className={`text-xl sm:text-2xl mb-1 ${stat.highlight ? "text-pine-300" : "text-pine-400"}`} />
                  <p className="font-bold font-mono text-base sm:text-xl text-bone truncate">{stat.value}</p>
                  <p className="text-[11px] font-mono text-mist">{stat.label}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </RevealSection>
      </section>

      {/* ── SKILLS ───────────────────────────────────────────────────────── */}
      <section id="skills" className="max-w-5xl mx-auto px-4 py-14 sm:py-20 md:py-28">
        <RevealSection>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-2 sm:gap-4 mb-6 sm:mb-8">
            <div>
              <motion.p variants={staggerItem} className="font-mono text-xs font-medium text-pine-400 mb-2 sm:mb-3">// skills</motion.p>
              <motion.h2 variants={staggerItem} className="font-display font-bold text-xl sm:text-2xl text-bone tracking-tight">
                Tools I use on a daily basis
              </motion.h2>
            </div>
            {skills.length > 0 && (
              <motion.p variants={staggerItem} className="font-mono text-xs text-mist">
                {filteredSkills.length} {filteredSkills.length === 1 ? "tool" : "tools"} {activeSkillCategory !== "All" ? `in ${activeSkillCategory}` : "total"}
              </motion.p>
            )}
          </div>

          {/* Category Filter Tabs */}
          {skillGroups.length > 1 && (
            <motion.div variants={staggerItem} className="flex flex-wrap gap-2.5 sm:gap-3 mb-7 sm:mb-8">
              <button
                type="button"
                onClick={() => setActiveSkillCategory("All")}
                className={`${BTN_PRESS} gap-1.5 px-3 py-1.5 sm:px-3.5 font-mono text-[11px] sm:text-xs ${
                  activeSkillCategory === "All"
                    ? "bg-pine-400 text-coal-950"
                    : "bg-coal-900 text-bone border-2 border-coal-600"
                }`}
              >
                All <span className="opacity-70">({skills.length})</span>
              </button>
              {skillGroups.map((group) => {
                const isActive = activeSkillCategory === group.label;
                return (
                  <button
                    key={group.label}
                    type="button"
                    onClick={() => setActiveSkillCategory(group.label)}
                    className={`${BTN_PRESS} gap-1.5 px-3 py-1.5 sm:px-3.5 font-mono text-[11px] sm:text-xs ${
                      isActive
                        ? "bg-pine-400 text-coal-950"
                        : "bg-coal-900 text-bone border-2 border-coal-600"
                    }`}
                  >
                    {group.label} <span className="opacity-70">({group.skills.length})</span>
                  </button>
                );
              })}
            </motion.div>
          )}

          {isLoading ? (
            <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-x-3 gap-y-6 sm:gap-x-4 sm:gap-y-8 pt-2">
              {Array.from({ length: 12 }).map((_, i) => (
                <div key={i} className="animate-pulse flex flex-col items-center gap-2.5">
                  <div className="w-9 h-9 sm:w-10 sm:h-10 bg-coal-800/70 rounded" />
                  <div className="w-12 sm:w-14 h-3 bg-coal-800/70 rounded" />
                </div>
              ))}
            </div>
          ) : skills.length === 0 ? (
            <p className="text-mist text-sm">No skills added yet.</p>
          ) : (
            <motion.div layout className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-x-3 gap-y-6 sm:gap-x-4 sm:gap-y-8 pt-2">
              <AnimatePresence mode="popLayout">
                {filteredSkills.map((skill) => (
                  <motion.div
                    key={skill.id}
                    layout
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.85 }}
                    whileHover={{ y: -4, scale: 1.05 }}
                    transition={{ duration: 0.2, ease: EASE }}
                    className="group flex flex-col items-center text-center gap-2 sm:gap-2.5 cursor-default min-w-0"
                  >
                    <Icon
                      icon={skill.icon || "solar:widget-2-bold-duotone"}
                      className="text-3xl sm:text-5xl text-pine-400 group-hover:drop-shadow-[0_0_12px_rgba(63,187,125,0.35)] transition-all duration-200"
                    />
                    <p className="text-xs sm:text-sm font-medium text-mist group-hover:text-bone transition-colors truncate max-w-full">
                      {skill.name}
                    </p>
                  </motion.div>
                ))}
              </AnimatePresence>
            </motion.div>
          )}
        </RevealSection>
      </section>

      {/* ── EXPERIENCE ───────────────────────────────────────────────────── */}
      {experiences.length > 0 && (
        <section id="experience" className="max-w-5xl mx-auto px-4 py-14 sm:py-16 md:py-20">
          <RevealSection>
            <motion.p variants={staggerItem} className="font-mono text-xs font-medium text-pine-400 mb-3">// experience</motion.p>
            <motion.h2 variants={staggerItem} className="font-display font-bold text-xl sm:text-2xl text-bone mb-8 tracking-tight">
              Work experience
            </motion.h2>
            <div className="relative pl-8 max-w-3xl">
              {/* Timeline vertical line: centered exactly at left-3 (12px), dot center at 12px */}
              <div className="absolute left-[11px] top-2 bottom-2 w-0.5 bg-coal-700" />
              {experiences.map((exp) => (
                <motion.div key={exp.id} variants={staggerItem} className="relative mb-8 sm:mb-10 last:mb-0">
                  {/* Timeline dot: 10x10px, centered on the line (left: 7px = 12px - 5px) */}
                  <div
                    className="absolute left-[-25px] top-2.5 w-2.5 h-2.5 rounded-full"
                    style={{
                      background: exp.is_current ? "#3FBB7D" : "#333F35",
                      boxShadow: exp.is_current
                        ? "0 0 0 4px #050705, 0 0 0 5px #1F7A4C"
                        : "0 0 0 4px #050705, 0 0 0 5px #212922",
                    }}
                  />
                  <span className="font-mono text-[11px] sm:text-xs text-mist">{exp.period}</span>
                  <h3 className="font-display font-semibold text-base sm:text-lg text-bone mt-1">{exp.role}</h3>
                  <p className="text-xs sm:text-sm text-pine-400/90 font-medium mb-2">{exp.company}</p>
                  <p className="text-xs sm:text-sm text-mist leading-relaxed">{exp.description}</p>
                </motion.div>
              ))}
            </div>
          </RevealSection>
        </section>
      )}

      {/* ── WORK / PROJECTS ──────────────────────────────────────────────── */}
      {projects.length > 0 && (
        <section id="work" className="max-w-5xl mx-auto px-4 py-14 sm:py-20 md:py-28">
          <RevealSection>
            <motion.p variants={staggerItem} className="font-mono text-xs font-medium text-pine-400 mb-3">// recent work</motion.p>
            <motion.h2 variants={staggerItem} className="font-display font-bold text-xl sm:text-2xl text-bone mb-8 tracking-tight">
              Selected projects
            </motion.h2>
            <motion.div variants={stagger} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7 sm:gap-8">
              {projects.slice(0, 6).map((proj) => (
                <motion.a
                  key={proj.id}
                  href={proj.demo_url ?? proj.github_url ?? "#"}
                  target={proj.demo_url || proj.github_url ? "_blank" : undefined}
                  rel="noopener noreferrer"
                  aria-label={proj.title}
                  variants={staggerItem}
                  whileHover={{ y: -3 }}
                  className="group block transition-all duration-300"
                >
                  {/* Image: bordered and rounded, no card border */}
                  <div className="relative overflow-hidden aspect-[4/3] w-full border border-coal-700 mb-4">
                    {proj.image_url ? (
                      <Image
                        src={proj.image_url}
                        alt={proj.title}
                        fill
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                        className="object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    ) : (
                      <div className={`w-full h-full bg-gradient-to-br ${proj.gradient} flex items-center justify-center`}>
                        <Icon icon="solar:widget-4-bold-duotone" className="text-white/40 text-6xl" />
                      </div>
                    )}
                    {proj.is_featured && (
                      <span className="absolute top-3 left-3 text-coal-950 bg-pine-400 text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-full">
                        FEATURED
                      </span>
                    )}
                  </div>

                  {/* Text content — no border, no card bg */}
                  <h3 className="font-display font-bold text-base text-bone leading-snug mb-1.5 group-hover:text-pine-400 transition-colors duration-200">
                    {proj.title}
                  </h3>
                  <p className="text-xs text-mist leading-relaxed mb-3 line-clamp-2">
                    {proj.description}
                  </p>
                  {proj.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mb-3">
                      {proj.tags.slice(0, 3).map((tag) => (
                        <span
                          key={tag}
                          className="text-[10px] font-mono text-mist px-2.5 py-0.5 rounded-full border border-coal-600"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}

                  {/* Links */}
                  <div className="flex items-center gap-2.5 pt-3 border-t border-coal-800">
                    {proj.demo_url ? (
                      <button
                        type="button"
                        onClick={(e) => { e.preventDefault(); window.open(proj.demo_url!, "_blank"); }}
                        className={`${BTN_PRESS} gap-1.5 bg-pine-400 text-coal-950 text-[11px] px-3 py-1.5`}
                      >
                        <Icon icon="solar:global-linear" /> Live Demo
                      </button>
                    ) : (
                      <span className="text-[11px] text-coal-600 italic">No live demo</span>
                    )}
                    {proj.github_url && (
                      <button
                        type="button"
                        onClick={(e) => { e.preventDefault(); window.open(proj.github_url!, "_blank"); }}
                        className={`${BTN_PRESS} gap-1.5 bg-coal-900 text-bone text-[11px] px-3 py-1.5 border-2 border-coal-600 ml-auto`}
                      >
                        <Icon icon="mdi:github" className="text-sm" /> GitHub
                      </button>
                    )}
                  </div>
                </motion.a>
              ))}
            </motion.div>

            {projects.length > 6 && (
              <motion.div variants={staggerItem} className="flex justify-center mt-12">
                <Link href="/projects" className={BTN_SECONDARY}>
                  View All Projects <Icon icon="solar:arrow-right-linear" />
                </Link>
              </motion.div>
            )}
          </RevealSection>
        </section>
      )}

      {/* ── CERTIFICATES ─────────────────────────────────────────────────── */}
      {certificates.length > 0 && (
        <section id="certificates" className="max-w-5xl mx-auto px-4 py-14 sm:py-20 md:py-28">
          <RevealSection>
            <motion.p variants={staggerItem} className="font-mono text-xs font-medium text-pine-400 mb-2">// certificates</motion.p>
            <motion.h2 variants={staggerItem} className="font-display font-bold text-xl sm:text-2xl text-bone mb-8 tracking-tight">
              Certificates &amp; Credentials
            </motion.h2>

            {/* Table-style list */}
            <motion.div variants={stagger} className="flex flex-col divide-y divide-coal-800/60">
              {certificates.map((cert, idx) => (
                <motion.div
                  key={cert.id}
                  variants={staggerItem}
                  whileHover={{ x: 4 }}
                  transition={{ duration: 0.2 }}
                  className="group flex items-center gap-3 sm:gap-4 py-3.5 sm:py-5 cursor-default"
                >
                  {/* Index */}
                  <span className="hidden sm:block font-mono text-[11px] text-coal-600 w-5 shrink-0 group-hover:text-pine-500 transition-colors">
                    {String(idx + 1).padStart(2, "0")}
                  </span>

                  {/* Color dot badge */}
                  <div className={`w-8 h-8 rounded-sm bg-gradient-to-br ${cert.color} flex items-center justify-center shrink-0 shadow-sm`}>
                    <Icon icon="solar:diploma-verified-bold-duotone" className="text-white/90 text-sm" />
                  </div>

                  {/* Title + issuer */}
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-bone text-xs sm:text-sm truncate group-hover:text-pine-300 transition-colors">{cert.title}</p>
                    <p className="text-[11px] sm:text-xs text-mist mt-0.5 truncate">{cert.issuer}</p>
                  </div>

                  {/* Date — pushed to right */}
                  <span className="font-mono text-[10px] sm:text-[11px] text-coal-500 shrink-0 ml-auto">{cert.date}</span>

                  {/* Arrow hint */}
                  <Icon
                    icon="solar:arrow-right-linear"
                    className="hidden sm:block text-coal-700 group-hover:text-pine-400 text-base shrink-0 transition-colors"
                  />
                </motion.div>
              ))}
            </motion.div>
          </RevealSection>
        </section>
      )}

      {/* ── SERVICES ─────────────────────────────────────────────────────── */}
      {services.length > 0 && (
        <section id="services" className="max-w-5xl mx-auto px-4 py-14 sm:py-20 md:py-28">
          <RevealSection>
            <motion.p variants={staggerItem} className="font-mono text-xs font-medium text-pine-400 mb-2">// services</motion.p>
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
              <motion.h2 variants={staggerItem} className="font-display font-bold text-xl sm:text-2xl text-bone tracking-tight">
                How I can help you
              </motion.h2>
              <motion.div
                variants={staggerItem}
                className="inline-flex items-center gap-2 px-3 py-1.5 bg-coal-900 border border-coal-700 shadow-[2px_2px_0px_#000000] w-fit"
              >
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-pine-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-pine-400" />
                </span>
                <span className="text-[11px] text-mist font-mono">
                  Available for freelance &amp; contracts
                </span>
              </motion.div>
            </div>

            <motion.div variants={stagger} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
              {services.map((srv, idx) => (
                <motion.div
                  key={srv.id}
                  variants={staggerItem}
                  whileHover={{ y: -5 }}
                  transition={{ duration: 0.2, ease: EASE }}
                  className="group relative bg-coal-900 border-2 border-coal-700 hover:border-pine-400 shadow-[4px_4px_0px_#000000] hover:shadow-[4px_4px_0px_#1F7A4C] flex flex-col transition-all duration-200 overflow-hidden"
                >
                  {/* Top accent strip */}
                  <div className="h-1 w-full bg-coal-800 group-hover:bg-pine-400 transition-colors duration-200" />

                  <div className="p-5 sm:p-6 flex flex-col flex-1 gap-5">
                    {/* Top row: icon + index stamp */}
                    <div className="flex items-start justify-between">
                      <div className="w-12 h-12 rounded-sm flex items-center justify-center bg-coal-950 border-2 border-coal-700 group-hover:border-pine-400 group-hover:bg-pine-950/40 text-pine-400 group-hover:text-pine-300 shadow-[2px_2px_0px_#000000] transition-all duration-200">
                        <Icon icon={srv.icon || "solar:widget-bold-duotone"} className="text-2xl group-hover:scale-110 transition-transform duration-200" />
                      </div>
                      <span className="font-mono text-[11px] font-bold px-2 py-0.5 bg-coal-950 border border-coal-800 text-coal-500 group-hover:text-pine-400 group-hover:border-pine-800/70 transition-colors">
                        {String(idx + 1).padStart(2, "0")}
                      </span>
                    </div>

                    {/* Content */}
                    <div className="flex flex-col gap-2 flex-1">
                      <h3 className="font-display font-bold text-base sm:text-lg text-bone group-hover:text-pine-300 transition-colors leading-snug">
                        {srv.title}
                      </h3>
                      <p className="text-xs sm:text-sm text-mist leading-relaxed">
                        {srv.description}
                      </p>
                    </div>

                    {/* Bottom: price badge + inquire CTA */}
                    <div className="mt-auto pt-4 border-t border-coal-800 flex flex-wrap items-center justify-between gap-3">
                      {srv.price ? (
                        <span className="font-mono text-xs font-semibold text-pine-300 bg-pine-950/80 border border-pine-800/70 px-2.5 py-1">
                          {srv.price}
                        </span>
                      ) : (
                        <span className="font-mono text-[11px] text-coal-500">
                          Custom quote
                        </span>
                      )}

                      <a
                        href={`mailto:${profile?.email || "hello@example.com"}?subject=${encodeURIComponent(`Service Inquiry: ${srv.title}`)}`}
                        className={`${BTN_PRESS} gap-1.5 bg-pine-400 text-coal-950 text-xs px-3.5 py-1.5`}
                      >
                        Inquire
                        <Icon icon="solar:arrow-right-linear" className="text-sm" />
                      </a>
                    </div>
                  </div>
                </motion.div>
              ))}
            </motion.div>
          </RevealSection>
        </section>
      )}

      {/* ── CONTACT ──────────────────────────────────────────────────────── */}
      <section id="contact" className="max-w-5xl mx-auto px-4 py-14 sm:py-20 md:py-28">
        <RevealSection>
          <motion.div
            variants={staggerItem}
            className="rounded-sm px-5 py-8 sm:p-10 md:p-16 text-center relative overflow-hidden"
            style={{ background: "#0A0D0B", border: "1px solid #212922" }}
          >
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
              <div className="w-[20rem] sm:w-[30rem] h-[20rem] sm:h-[30rem] rounded-full bg-pine-900/20 blur-[80px] sm:blur-[100px]" />
            </div>
            <div className="relative z-10">
              <motion.p variants={staggerItem} className="font-mono text-xs font-medium text-pine-400 mb-2 sm:mb-3">// contact</motion.p>
              <motion.h2 variants={staggerItem} className="font-bold text-xl sm:text-2xl md:text-3xl text-bone mb-3 font-display tracking-tight">
                Let's work together
              </motion.h2>
              <motion.p variants={staggerItem} className="text-mist max-w-md mx-auto mb-6 leading-relaxed text-xs sm:text-sm">
                I'm open to freelance projects, full-time opportunities, or collaboration. Tell me about your project and let's discuss.
              </motion.p>
              <motion.div variants={staggerItem} className="flex flex-col sm:flex-row justify-center gap-3 w-full sm:w-auto">
                <a
                  href={profile?.email ? `mailto:${profile.email}` : "mailto:hello@example.com"}
                  className={BTN_PRIMARY}
                >
                  <Icon icon="solar:letter-bold" /> Send Email
                </a>
                {profile?.linkedin_url && (
                  <a
                    href={profile.linkedin_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={BTN_SECONDARY}
                  >
                    <Icon icon="mdi:linkedin" /> LinkedIn
                  </a>
                )}
                {profile?.github_url && (
                  <a
                    href={profile.github_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={BTN_SECONDARY}
                  >
                    <Icon icon="mdi:github" /> GitHub
                  </a>
                )}
              </motion.div>
            </div>
          </motion.div>
        </RevealSection>
      </section>

    </div>
  );
}
