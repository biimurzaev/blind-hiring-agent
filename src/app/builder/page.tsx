"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Sparkles,
  ShieldCheck,
  Copy,
  Check,
  ExternalLink,
  Lock,
  Loader2,
  AlertTriangle,
  Image as ImageIcon,
  FileText,
  Link2,
} from "lucide-react";
import { DeliverableFormat, SandboxTask } from "@/lib/types";
import { useLanguage } from "@/components/LanguageProvider";

interface CreatedRoleResponse {
  roleId: string;
  dashboardKey: string;
  candidatePath: string;
  dashboardPath: string;
  usedLiveGemini: boolean;
  storageMode: "supabase" | "local";
  role: {
    id: string;
    companyLabel: string;
    roleTitle: string;
    deliverableFormat: DeliverableFormat;
    purpleStyle: string;
    dealbreakers: string;
    task: SandboxTask;
  };
}

const PRESETS = [
  {
    label: "Podcast Video Editor",
    companyLabel: "Nomad Podcast Studio",
    roleTitle: "Podcast Video Editor",
    deliverableFormat: "link-breakdown" as DeliverableFormat,
    purpleStyle: "Fast, punchy cuts with strong 2-second hooks and reliable 24h turnaround",
    dealbreakers: "Over-edited flashy effects, dead air, or missing deadlines",
    tuesdayHeadache:
      "Turning a raw 60-minute Zoom podcast with mild echo and a frozen host camera into 1 clean YouTube video + 3 vertical Reels in 24 hours.",
  },
  {
    label: "Event & Brand Photographer",
    companyLabel: "Bishkek Lifestyle Brand",
    roleTitle: "Event & Brand Photographer",
    deliverableFormat: "visual" as DeliverableFormat,
    purpleStyle: "Natural candid storytelling, warm skin tones, and fast same-night selects",
    dealbreakers: "Harsh direct flash shadows or stiff posed corporate photos",
    tuesdayHeadache:
      "Shooting a 3-hour dim evening launch solo and delivering 10 vertical Instagram Story selects by 10 PM the same night.",
  },
  {
    label: "Event Coordinator",
    companyLabel: "Youth Tech Summit",
    roleTitle: "Event Coordinator",
    deliverableFormat: "written" as DeliverableFormat,
    purpleStyle: "Calm under chaos, proactive problem-solving without waiting for permission",
    dealbreakers: "Panicking in front of guests or blaming vendors",
    tuesdayHeadache:
      "90 minutes before a 150-person meetup, the keynote flight is delayed 2 hours, veg lunches are missing, and the HDMI cable is dead.",
  },
];

const PRESETS_BY_LOCALE = {
  en: PRESETS,
  ru: [
    {
      label: "Видеомонтажёр подкастов",
      companyLabel: "Nomad Podcast Studio",
      roleTitle: "Видеомонтажёр подкастов",
      deliverableFormat: "link-breakdown" as DeliverableFormat,
      purpleStyle: "Бодрый темп, сильный хук в первые 2 секунды, чёткая сдача за 24 часа",
      dealbreakers: "Перегруженные эффекты, пустые паузы или срыв сроков",
      tuesdayHeadache:
        "Превратить сырую 60-минутную запись Zoom с лёгким эхом и зависшей камерой ведущего в 1 выпуск YouTube и 3 вертикальных Reels за 24 часа.",
    },
    {
      label: "Ивент- и бренд-фотограф",
      companyLabel: "Локальный бренд в Бишкеке",
      roleTitle: "Ивент- и бренд-фотограф",
      deliverableFormat: "visual" as DeliverableFormat,
      purpleStyle: "Живые репортажные эмоции, естественные цвета и быстрая отдача в тот же вечер",
      dealbreakers: "Жёсткая вспышка в лоб и натянутые постановочные кадры",
      tuesdayHeadache:
        "Снять 3-часовой вечерний запуск в тёмном лофте в одиночку и отдать 10 готовых вертикальных фото для Stories к 22:00 в тот же вечер.",
    },
    {
      label: "Ивент-координатор",
      companyLabel: "Молодёжный тех-митап",
      roleTitle: "Ивент-координатор",
      deliverableFormat: "written" as DeliverableFormat,
      purpleStyle: "Спокойствие в хаосе, здравый смысл и инициатива без лишней паники",
      dealbreakers: "Паника перед гостями или ожидание разрешения на каждый мелкий шаг",
      tuesdayHeadache:
        "За 90 минут до митапа на 150 человек задержали рейс спикера, забыли вегетарианские обеды и сгорел HDMI-кабель.",
    },
  ],
};

export default function BuilderPage() {
  const { locale, t } = useLanguage();
  const b = t.builder;
  const activePresets = PRESETS_BY_LOCALE[locale];
  const [companyLabel, setCompanyLabel] = useState("");
  const [roleTitle, setRoleTitle] = useState("");
  const [deliverableFormat, setDeliverableFormat] = useState<DeliverableFormat>("written");
  const [purpleStyle, setPurpleStyle] = useState("");
  const [dealbreakers, setDealbreakers] = useState("");
  const [tuesdayHeadache, setTuesdayHeadache] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [created, setCreated] = useState<CreatedRoleResponse | null>(null);
  const [copiedWhich, setCopiedWhich] = useState<null | "candidate" | "dashboard">(null);

  const applyPreset = (preset: (typeof PRESETS)[number]) => {
    setCompanyLabel(preset.companyLabel);
    setRoleTitle(preset.roleTitle);
    setDeliverableFormat(preset.deliverableFormat);
    setPurpleStyle(preset.purpleStyle);
    setDealbreakers(preset.dealbreakers);
    setTuesdayHeadache(preset.tuesdayHeadache);
    setError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await fetch("/api/roles", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          companyLabel,
          roleTitle,
          deliverableFormat,
          purpleStyle,
          dealbreakers,
          tuesdayHeadache,
          lang: locale,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Could not create screening task.");
      }
      setCreated(data as CreatedRoleResponse);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to generate task.");
    } finally {
      setLoading(false);
    }
  };

  const copyFullUrl = async (relativePath: string, which: "candidate" | "dashboard") => {
    if (typeof window === "undefined") return;
    try {
      await navigator.clipboard.writeText(`${window.location.origin}${relativePath}`);
      setCopiedWhich(which);
      setTimeout(() => setCopiedWhich(null), 2200);
    } catch {
      // Ignore clipboard failures
    }
  };

  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-6 py-10 space-y-8">
      <div className="space-y-2">
        <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800">
          <Sparkles className="h-3.5 w-3.5" />
          <span>{b.badge}</span>
        </div>
        <h1 className="text-3xl font-extrabold text-slate-900 text-balance">{b.title}</h1>
        <p className="text-sm text-slate-600 max-w-2xl text-pretty">{b.subtitle}</p>
      </div>

      {created ? (
        <div className="space-y-6">
          <div className="rounded-3xl border-2 border-emerald-300 bg-white p-6 sm:p-8 shadow-xs space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-900">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  Live Screening Link Ready ({created.storageMode === "supabase" ? "Supabase DB" : "Local Dev DB"})
                </span>
                <h2 className="text-xl font-extrabold text-slate-900 mt-2">
                  {created.role.task.title}
                </h2>
              </div>

              <button
                type="button"
                onClick={() => setCreated(null)}
                className="rounded-lg border border-slate-300 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                Build Another Role
              </button>
            </div>

            {/* Two Links Box */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5 space-y-3">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-700">
                  1. Candidate Screening Link (Public)
                </p>
                <p className="text-xs text-slate-600">
                  Paste this into your LinkedIn post, Telegram group, or hh.kg listing.
                </p>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => copyFullUrl(created.candidatePath, "candidate")}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800"
                  >
                    {copiedWhich === "candidate" ? (
                      <Check className="h-3.5 w-3.5 text-emerald-400" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )}
                    {copiedWhich === "candidate" ? "Copied!" : "Copy Candidate Link"}
                  </button>
                  <Link
                    href={created.candidatePath}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50"
                  >
                    Preview as Candidate <ExternalLink className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>

              <div className="rounded-2xl border border-amber-200 bg-amber-50/60 p-5 space-y-3">
                <p className="text-xs font-bold uppercase tracking-wider text-amber-900 flex items-center gap-1.5">
                  <Lock className="h-3.5 w-3.5" />
                  2. Private Recruiter Inbox (Bookmark This!)
                </p>
                <p className="text-xs text-amber-900/80">
                  Keep this secret link safe. Watch applicants rank blind and reveal contacts only
                  for your Top 3–5.
                </p>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => copyFullUrl(created.dashboardPath, "dashboard")}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-amber-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-amber-800"
                  >
                    {copiedWhich === "dashboard" ? (
                      <Check className="h-3.5 w-3.5 text-emerald-300" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )}
                    {copiedWhich === "dashboard" ? "Copied!" : "Copy Secret Inbox Link"}
                  </button>
                  <Link
                    href={created.dashboardPath}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-amber-300 bg-white px-3.5 py-2 text-xs font-semibold text-amber-950 hover:bg-amber-50"
                  >
                    Open Blind Inbox <ExternalLink className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            </div>

            {/* Generated Fictionalized Sandbox Preview */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm font-bold text-slate-900">
                  Generated Non-Commercial Sandbox Preview
                </h3>
                <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 rounded-full px-2.5 py-0.5">
                  {created.role.task.nonCommercialBadge}
                </span>
              </div>
              <p className="text-sm text-slate-700 leading-relaxed">{created.role.task.scenario}</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                {created.role.task.rubric.map((r) => (
                  <div key={r.id} className="rounded-xl bg-slate-50 border border-slate-200 p-3 text-xs">
                    <p className="font-bold text-slate-900">{r.label}</p>
                    <p className="text-slate-600 mt-0.5">{r.description}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      ) : (
        <form
          onSubmit={handleSubmit}
          className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-xs space-y-6"
        >
          {/* Quick Presets */}
          <div className="space-y-2">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
              {b.presetsLabel}
            </p>
            <div className="flex flex-wrap gap-2">
              {activePresets.map((p) => (
                <button
                  key={p.label}
                  type="button"
                  onClick={() => applyPreset(p)}
                  className="rounded-full border border-slate-200 bg-slate-50 px-3.5 py-1.5 text-xs font-semibold text-slate-700 hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-900 transition-colors"
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                {b.companyLabel}
              </label>
              <input
                type="text"
                required
                value={companyLabel}
                onChange={(e) => setCompanyLabel(e.target.value)}
                placeholder={b.companyPlaceholder}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                {b.roleLabel}
              </label>
              <input
                type="text"
                required
                value={roleTitle}
                onChange={(e) => setRoleTitle(e.target.value)}
                placeholder={b.rolePlaceholder}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
              />
            </div>
          </div>

          {/* Format Selector */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-2">
              {b.formatLabel}
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {[
                {
                  id: "written" as DeliverableFormat,
                  title: b.formats.written.title,
                  desc: b.formats.written.desc,
                  Icon: FileText,
                },
                {
                  id: "visual" as DeliverableFormat,
                  title: b.formats.visual.title,
                  desc: b.formats.visual.desc,
                  Icon: ImageIcon,
                },
                {
                  id: "link-breakdown" as DeliverableFormat,
                  title: b.formats.linkBreakdown.title,
                  desc: b.formats.linkBreakdown.desc,
                  Icon: Link2,
                },
              ].map(({ id, title, desc, Icon }) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setDeliverableFormat(id)}
                  className={`rounded-xl border p-3.5 text-left transition-[background-color,border-color,box-shadow,transform] duration-150 ease-out active:scale-[0.98] ${
                    deliverableFormat === id
                      ? "border-emerald-600 bg-emerald-50/70 ring-2 ring-emerald-500/20"
                      : "border-slate-200 bg-white hover:bg-slate-50"
                  }`}
                >
                  <Icon
                    className={`h-4 w-4 mb-1.5 ${
                      deliverableFormat === id ? "text-emerald-700" : "text-slate-500"
                    }`}
                  />
                  <p className="text-xs font-bold text-slate-900">{title}</p>
                  <p className="text-[11px] text-slate-500">{desc}</p>
                </button>
              ))}
            </div>
          </div>

          {/* Purple vs Green Fit */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                {b.purpleLabel}
              </label>
              <textarea
                required
                rows={3}
                value={purpleStyle}
                onChange={(e) => setPurpleStyle(e.target.value)}
                placeholder={b.purplePlaceholder}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                {b.dealbreakersLabel}
              </label>
              <textarea
                required
                rows={3}
                value={dealbreakers}
                onChange={(e) => setDealbreakers(e.target.value)}
                placeholder={b.dealbreakersPlaceholder}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              {b.headacheLabel}
            </label>
            <textarea
              required
              rows={3}
              value={tuesdayHeadache}
              onChange={(e) => setTuesdayHeadache(e.target.value)}
              placeholder={b.headachePlaceholder}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
            />
            <p className="mt-1.5 text-[11px] text-slate-500">{b.antiExploitNote}</p>
          </div>

          {error && (
            <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-800">
              <AlertTriangle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="flex items-center justify-end">
            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-6 py-3.5 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-60 transition-colors"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  {b.submitLoading}
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4 text-emerald-400" />
                  {b.submitIdle}
                </>
              )}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
