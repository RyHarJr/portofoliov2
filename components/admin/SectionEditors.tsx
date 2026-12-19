"use client"

import type {
  AboutContent,
  ContactContent,
  ContactIconKey,
  ExperienceContent,
  GitHubContent,
  HeroContent,
  MusicContent,
  PlaygroundContent,
  ProjectsContent,
  SkillsContent,
} from "@/lib/site-content"
import {
  Field,
  INPUT_CLASS,
  ItemToolbar,
  moveArrayItem,
  parseCsv,
  parseLines,
  SectionGroup,
  TEXTAREA_CLASS,
  UploadButton,
} from "./AdminFormPrimitives"

const CONTACT_ICON_OPTIONS: ContactIconKey[] = [
  "email",
  "whatsapp",
  "github",
  "linkedin",
  "instagram",
  "tiktok",
  "website",
]

export function HeroEditor({
  data,
  onChange,
  onNotifyError,
}: {
  data: HeroContent
  onChange: (next: HeroContent) => void
  onNotifyError: (msg: string) => void
}) {
  return (
    <div className="space-y-6">
      <SectionGroup title="Identity & Headline" description="Teks utama yang muncul di bagian atas halaman Hero.">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Field label="Role Eyebrow">
            <input
              type="text"
              value={data.roleLabel}
              onChange={(e) => onChange({ ...data, roleLabel: e.target.value })}
              className={INPUT_CLASS}
            />
          </Field>
          <Field label="First Name (Line 1)">
            <input
              type="text"
              value={data.firstName}
              onChange={(e) => onChange({ ...data, firstName: e.target.value })}
              className={INPUT_CLASS}
            />
          </Field>
          <Field label="Last Name (Line 2)">
            <input
              type="text"
              value={data.lastName}
              onChange={(e) => onChange({ ...data, lastName: e.target.value })}
              className={INPUT_CLASS}
            />
          </Field>
        </div>

        <Field label="Tagline">
          <textarea
            rows={2}
            value={data.tagline}
            onChange={(e) => onChange({ ...data, tagline: e.target.value })}
            className={TEXTAREA_CLASS}
          />
        </Field>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Field label="Location">
            <input
              type="text"
              value={data.location}
              onChange={(e) => onChange({ ...data, location: e.target.value })}
              className={INPUT_CLASS}
            />
          </Field>
          <Field label="Education">
            <input
              type="text"
              value={data.education}
              onChange={(e) => onChange({ ...data, education: e.target.value })}
              className={INPUT_CLASS}
            />
          </Field>
          <Field label="Stack Summary">
            <input
              type="text"
              value={data.stackSummary}
              onChange={(e) => onChange({ ...data, stackSummary: e.target.value })}
              className={INPUT_CLASS}
            />
          </Field>
        </div>
      </SectionGroup>

      <SectionGroup title="Right Rail & Stats" description="Status pekerjaan saat ini, angka ringkas, dan tautan CV.">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Field label="Current Role Title">
            <input
              type="text"
              value={data.currentTitle}
              onChange={(e) => onChange({ ...data, currentTitle: e.target.value })}
              className={INPUT_CLASS}
            />
          </Field>
          <Field label="Current Role Subtitle">
            <input
              type="text"
              value={data.currentSubtitle}
              onChange={(e) => onChange({ ...data, currentSubtitle: e.target.value })}
              className={INPUT_CLASS}
            />
          </Field>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Field label="Years Experience">
            <input
              type="text"
              value={data.yearsExp}
              onChange={(e) => onChange({ ...data, yearsExp: e.target.value })}
              className={INPUT_CLASS}
            />
          </Field>
          <Field label="Live Apps Count">
            <input
              type="text"
              value={data.liveAppsCount}
              onChange={(e) => onChange({ ...data, liveAppsCount: e.target.value })}
              className={INPUT_CLASS}
            />
          </Field>
          <Field label="CV File Path / URL">
            <div className="flex gap-2">
              <input
                type="text"
                value={data.cvUrl}
                onChange={(e) => onChange({ ...data, cvUrl: e.target.value })}
                className={INPUT_CLASS}
              />
              <UploadButton
                kind="file"
                label="Upload PDF"
                onUploaded={(url) => onChange({ ...data, cvUrl: url })}
                onError={onNotifyError}
              />
            </div>
          </Field>
        </div>
      </SectionGroup>

      <SectionGroup title="Portrait Cutout Layers" description="Dua lapisan PNG transparan (Monochrome Base & Color Art).">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Field label="Base Portrait Image">
            <div className="flex gap-2">
              <input
                type="text"
                value={data.baseImage}
                onChange={(e) => onChange({ ...data, baseImage: e.target.value })}
                className={INPUT_CLASS}
              />
              <UploadButton
                kind="image"
                label="Upload"
                onUploaded={(url) => onChange({ ...data, baseImage: url })}
                onError={onNotifyError}
              />
            </div>
          </Field>

          <Field label="Color Art Portrait Image">
            <div className="flex gap-2">
              <input
                type="text"
                value={data.artImage}
                onChange={(e) => onChange({ ...data, artImage: e.target.value })}
                className={INPUT_CLASS}
              />
              <UploadButton
                kind="image"
                label="Upload"
                onUploaded={(url) => onChange({ ...data, artImage: url })}
                onError={onNotifyError}
              />
            </div>
          </Field>
        </div>
      </SectionGroup>
    </div>
  )
}

export function AboutEditor({
  data,
  onChange,
}: {
  data: AboutContent
  onChange: (next: AboutContent) => void
}) {
  return (
    <div className="space-y-6">
      <SectionGroup title="Header & Bio" description="Headline display 3 bagian, bio profil, dan prinsip kerja.">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Field label="Rail Eyebrow">
            <input
              type="text"
              value={data.eyebrow}
              onChange={(e) => onChange({ ...data, eyebrow: e.target.value })}
              className={INPUT_CLASS}
            />
          </Field>
          <Field label="Location Tag">
            <input
              type="text"
              value={data.locationTag}
              onChange={(e) => onChange({ ...data, locationTag: e.target.value })}
              className={INPUT_CLASS}
            />
          </Field>
          <Field label="Status Pill">
            <input
              type="text"
              value={data.statusBadge}
              onChange={(e) => onChange({ ...data, statusBadge: e.target.value })}
              className={INPUT_CLASS}
            />
          </Field>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Field label="Headline Lead">
            <input
              type="text"
              value={data.headlineLead}
              onChange={(e) => onChange({ ...data, headlineLead: e.target.value })}
              className={INPUT_CLASS}
            />
          </Field>
          <Field label="Headline Teal Accent">
            <input
              type="text"
              value={data.headlineAccent}
              onChange={(e) => onChange({ ...data, headlineAccent: e.target.value })}
              className={INPUT_CLASS}
            />
          </Field>
          <Field label="Headline End">
            <input
              type="text"
              value={data.headlineEnd}
              onChange={(e) => onChange({ ...data, headlineEnd: e.target.value })}
              className={INPUT_CLASS}
            />
          </Field>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Field label="Bio Intro">
            <input
              type="text"
              value={data.bio}
              onChange={(e) => onChange({ ...data, bio: e.target.value })}
              className={INPUT_CLASS}
            />
          </Field>
          <Field label="Bio Highlight (White Bold)">
            <input
              type="text"
              value={data.bioHighlight}
              onChange={(e) => onChange({ ...data, bioHighlight: e.target.value })}
              className={INPUT_CLASS}
            />
          </Field>
        </div>

        <Field label="Bio Continuation">
          <textarea
            rows={3}
            value={data.bioAfter}
            onChange={(e) => onChange({ ...data, bioAfter: e.target.value })}
            className={TEXTAREA_CLASS}
          />
        </Field>

        <Field label="Engineering Principles" hint="Pisahkan dengan koma">
          <input
            type="text"
            value={data.principles.join(", ")}
            onChange={(e) => onChange({ ...data, principles: parseCsv(e.target.value) })}
            className={INPUT_CLASS}
          />
        </Field>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Field label="Direct Email">
            <input
              type="email"
              value={data.email}
              onChange={(e) => onChange({ ...data, email: e.target.value })}
              className={INPUT_CLASS}
            />
          </Field>
          <Field label="Phone / WhatsApp Label">
            <input
              type="text"
              value={data.phone}
              onChange={(e) => onChange({ ...data, phone: e.target.value })}
              className={INPUT_CLASS}
            />
          </Field>
          <Field label="Phone Link (tel: / wa.me)">
            <input
              type="text"
              value={data.phoneHref}
              onChange={(e) => onChange({ ...data, phoneHref: e.target.value })}
              className={INPUT_CLASS}
            />
          </Field>
        </div>
      </SectionGroup>

      <SectionGroup title="Key Metrics (3 Columns)" description="Angka statistik dengan animasi count-up.">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {data.metrics.map((metric, idx) => (
            <div key={idx} className="rounded-lg border border-border-subtle bg-background/60 p-4 space-y-3">
              <span className="font-mono text-[10px] uppercase tracking-widest text-accent">
                Metric 0{idx + 1}
              </span>
              <div className="grid grid-cols-2 gap-2">
                <Field label="Number">
                  <input
                    type="number"
                    step="any"
                    value={metric.target}
                    onChange={(e) => {
                      const next = [...data.metrics]
                      next[idx] = { ...metric, target: Number(e.target.value) || 0 }
                      onChange({ ...data, metrics: next })
                    }}
                    className={INPUT_CLASS}
                  />
                </Field>
                <Field label="Suffix">
                  <input
                    type="text"
                    value={metric.suffix ?? ""}
                    placeholder="+"
                    onChange={(e) => {
                      const next = [...data.metrics]
                      next[idx] = { ...metric, suffix: e.target.value || undefined }
                      onChange({ ...data, metrics: next })
                    }}
                    className={INPUT_CLASS}
                  />
                </Field>
              </div>
              <Field label="Decimals">
                <input
                  type="number"
                  min={0}
                  max={2}
                  value={metric.decimals ?? 0}
                  onChange={(e) => {
                    const next = [...data.metrics]
                    next[idx] = { ...metric, decimals: Number(e.target.value) || 0 }
                    onChange({ ...data, metrics: next })
                  }}
                  className={INPUT_CLASS}
                />
              </Field>
              <Field label="Label">
                <input
                  type="text"
                  value={metric.label}
                  onChange={(e) => {
                    const next = [...data.metrics]
                    next[idx] = { ...metric, label: e.target.value }
                    onChange({ ...data, metrics: next })
                  }}
                  className={INPUT_CLASS}
                />
              </Field>
              <Field label="Sublabel">
                <input
                  type="text"
                  value={metric.sublabel}
                  onChange={(e) => {
                    const next = [...data.metrics]
                    next[idx] = { ...metric, sublabel: e.target.value }
                    onChange({ ...data, metrics: next })
                  }}
                  className={INPUT_CLASS}
                />
              </Field>
            </div>
          ))}
        </div>
      </SectionGroup>

      <SectionGroup
        title="Core Focus Capabilities"
        description="Kartu interaktif di kolom kanan About."
        action={
          <button
            type="button"
            onClick={() =>
              onChange({
                ...data,
                capabilities: [
                  ...data.capabilities,
                  {
                    code: String(data.capabilities.length + 1).padStart(2, "0"),
                    title: "New Capability",
                    summary: "Ringkasan singkat bidang fokus.",
                    deliverable: "Contoh hasil kerja nyata.",
                    stack: ["Next.js", "TypeScript"],
                  },
                ],
              })
            }
            className="cursor-pointer px-3.5 py-2 rounded-lg bg-text-primary hover:bg-accent text-background hover:text-white font-mono text-[11px] uppercase tracking-wider font-semibold transition-colors"
          >
            + Add Focus
          </button>
        }
      >
        <div className="space-y-4">
          {data.capabilities.map((cap, idx) => (
            <div key={idx} className="rounded-lg border border-border-subtle bg-background/60 p-4 space-y-3">
              <ItemToolbar
                index={idx}
                total={data.capabilities.length}
                title={cap.title || `Capability ${idx + 1}`}
                onMoveUp={() =>
                  onChange({ ...data, capabilities: moveArrayItem(data.capabilities, idx, idx - 1) })
                }
                onMoveDown={() =>
                  onChange({ ...data, capabilities: moveArrayItem(data.capabilities, idx, idx + 1) })
                }
                onRemove={() =>
                  onChange({
                    ...data,
                    capabilities: data.capabilities.filter((_, i) => i !== idx),
                  })
                }
              />
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                <Field label="Code">
                  <input
                    type="text"
                    value={cap.code}
                    onChange={(e) => {
                      const next = [...data.capabilities]
                      next[idx] = { ...cap, code: e.target.value }
                      onChange({ ...data, capabilities: next })
                    }}
                    className={INPUT_CLASS}
                  />
                </Field>
                <div className="sm:col-span-3">
                  <Field label="Title">
                    <input
                      type="text"
                      value={cap.title}
                      onChange={(e) => {
                        const next = [...data.capabilities]
                        next[idx] = { ...cap, title: e.target.value }
                        onChange({ ...data, capabilities: next })
                      }}
                      className={INPUT_CLASS}
                    />
                  </Field>
                </div>
              </div>
              <Field label="Summary">
                <input
                  type="text"
                  value={cap.summary}
                  onChange={(e) => {
                    const next = [...data.capabilities]
                    next[idx] = { ...cap, summary: e.target.value }
                    onChange({ ...data, capabilities: next })
                  }}
                  className={INPUT_CLASS}
                />
              </Field>
              <Field label="Deliverable Detail">
                <input
                  type="text"
                  value={cap.deliverable}
                  onChange={(e) => {
                    const next = [...data.capabilities]
                    next[idx] = { ...cap, deliverable: e.target.value }
                    onChange({ ...data, capabilities: next })
                  }}
                  className={INPUT_CLASS}
                />
              </Field>
              <Field label="Stack Badges" hint="Pisahkan dengan koma">
                <input
                  type="text"
                  value={cap.stack.join(", ")}
                  onChange={(e) => {
                    const next = [...data.capabilities]
                    next[idx] = { ...cap, stack: parseCsv(e.target.value) }
                    onChange({ ...data, capabilities: next })
                  }}
                  className={INPUT_CLASS}
                />
              </Field>
            </div>
          ))}
        </div>
      </SectionGroup>
    </div>
  )
}

export function ExperienceEditor({
  data,
  onChange,
  onNotifyError,
}: {
  data: ExperienceContent
  onChange: (next: ExperienceContent) => void
  onNotifyError: (msg: string) => void
}) {
  return (
    <div className="space-y-6">
      <SectionGroup title="Section Heading">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Field label="Rail Eyebrow">
            <input
              type="text"
              value={data.eyebrow}
              onChange={(e) => onChange({ ...data, eyebrow: e.target.value })}
              className={INPUT_CLASS}
            />
          </Field>
          <Field label="Rail Subtitle">
            <input
              type="text"
              value={data.subtitle}
              onChange={(e) => onChange({ ...data, subtitle: e.target.value })}
              className={INPUT_CLASS}
            />
          </Field>
          <Field label="Heading Line 1">
            <input
              type="text"
              value={data.headingLine1}
              onChange={(e) => onChange({ ...data, headingLine1: e.target.value })}
              className={INPUT_CLASS}
            />
          </Field>
          <Field label="Heading Teal Line 2">
            <input
              type="text"
              value={data.headingAccent}
              onChange={(e) => onChange({ ...data, headingAccent: e.target.value })}
              className={INPUT_CLASS}
            />
          </Field>
        </div>
        <Field label="Intro Text">
          <textarea
            rows={2}
            value={data.intro}
            onChange={(e) => onChange({ ...data, intro: e.target.value })}
            className={TEXTAREA_CLASS}
          />
        </Field>
      </SectionGroup>

      <SectionGroup
        title={`Experience Entries (${data.items.length})`}
        description="Tambah, urutkan, ubah deskripsi, dan unggah foto dokumentasi per pengalaman."
        action={
          <button
            type="button"
            onClick={() => {
              const nextId = Math.max(0, ...data.items.map((i) => i.id)) + 1
              onChange({
                ...data,
                items: [
                  {
                    id: nextId,
                    company: "New Company",
                    role: "Software Engineer",
                    date: "2026 — Present",
                    type: "Full-Time",
                    description: "Deskripsi kontribusi dan hasil kerja.",
                    skills: ["Next.js", "TypeScript"],
                    photos: [],
                  },
                  ...data.items,
                ],
              })
            }}
            className="cursor-pointer px-3.5 py-2 rounded-lg bg-text-primary hover:bg-accent text-background hover:text-white font-mono text-[11px] uppercase tracking-wider font-semibold transition-colors"
          >
            + Add Role
          </button>
        }
      >
        <div className="space-y-5">
          {data.items.map((exp, idx) => (
            <div key={exp.id} className="rounded-lg border border-border-subtle bg-background/60 p-4 sm:p-5 space-y-4">
              <ItemToolbar
                index={idx}
                total={data.items.length}
                title={`${exp.company} — ${exp.role}`}
                onMoveUp={() =>
                  onChange({ ...data, items: moveArrayItem(data.items, idx, idx - 1) })
                }
                onMoveDown={() =>
                  onChange({ ...data, items: moveArrayItem(data.items, idx, idx + 1) })
                }
                onRemove={() =>
                  onChange({ ...data, items: data.items.filter((_, i) => i !== idx) })
                }
              />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                <Field label="Company / Organization">
                  <input
                    type="text"
                    value={exp.company}
                    onChange={(e) => {
                      const next = [...data.items]
                      next[idx] = { ...exp, company: e.target.value }
                      onChange({ ...data, items: next })
                    }}
                    className={INPUT_CLASS}
                  />
                </Field>
                <Field label="Role Title">
                  <input
                    type="text"
                    value={exp.role}
                    onChange={(e) => {
                      const next = [...data.items]
                      next[idx] = { ...exp, role: e.target.value }
                      onChange({ ...data, items: next })
                    }}
                    className={INPUT_CLASS}
                  />
                </Field>
                <Field label="Date Range">
                  <input
                    type="text"
                    value={exp.date}
                    onChange={(e) => {
                      const next = [...data.items]
                      next[idx] = { ...exp, date: e.target.value }
                      onChange({ ...data, items: next })
                    }}
                    className={INPUT_CLASS}
                  />
                </Field>
                <Field label="Type Badge">
                  <input
                    type="text"
                    value={exp.type}
                    onChange={(e) => {
                      const next = [...data.items]
                      next[idx] = { ...exp, type: e.target.value }
                      onChange({ ...data, items: next })
                    }}
                    className={INPUT_CLASS}
                  />
                </Field>
              </div>

              <Field label="Description">
                <textarea
                  rows={3}
                  value={exp.description}
                  onChange={(e) => {
                    const next = [...data.items]
                    next[idx] = { ...exp, description: e.target.value }
                    onChange({ ...data, items: next })
                  }}
                  className={TEXTAREA_CLASS}
                />
              </Field>

              <Field label="Skills" hint="Pisahkan dengan koma">
                <input
                  type="text"
                  value={exp.skills.join(", ")}
                  onChange={(e) => {
                    const next = [...data.items]
                    next[idx] = { ...exp, skills: parseCsv(e.target.value) }
                    onChange({ ...data, items: next })
                  }}
                  className={INPUT_CLASS}
                />
              </Field>

              {/* Experience Photos Manager */}
              <div className="pt-3 border-t border-border-subtle space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-text-secondary">
                    Photos ({exp.photos.length})
                  </span>
                  <div className="flex items-center gap-2">
                    <UploadButton
                      kind="image"
                      label="+ Upload Photo"
                      onUploaded={(url) => {
                        const next = [...data.items]
                        next[idx] = {
                          ...exp,
                          photos: [
                            ...exp.photos,
                            { src: url, alt: `${exp.company} photo`, caption: "" },
                          ],
                        }
                        onChange({ ...data, items: next })
                      }}
                      onError={onNotifyError}
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const next = [...data.items]
                        next[idx] = {
                          ...exp,
                          photos: [
                            ...exp.photos,
                            { src: "/images/experience/", alt: exp.company, caption: "" },
                          ],
                        }
                        onChange({ ...data, items: next })
                      }}
                      className="cursor-pointer min-h-[42px] px-3 rounded-lg border border-border-subtle hover:border-text-primary font-mono text-[10.5px] uppercase tracking-wider text-text-secondary hover:text-text-primary transition-colors"
                    >
                      + URL
                    </button>
                  </div>
                </div>

                {exp.photos.length > 0 && (
                  <div className="space-y-2.5">
                    {exp.photos.map((photo, pIdx) => (
                      <div
                        key={pIdx}
                        className="grid grid-cols-1 md:grid-cols-12 gap-2.5 p-3 rounded-lg bg-foreground border border-border-subtle items-center"
                      >
                        <div className="md:col-span-4">
                          <input
                            type="text"
                            value={photo.src}
                            placeholder="/images/experience/..."
                            onChange={(e) => {
                              const next = [...data.items]
                              const nextPhotos = [...exp.photos]
                              nextPhotos[pIdx] = { ...photo, src: e.target.value }
                              next[idx] = { ...exp, photos: nextPhotos }
                              onChange({ ...data, items: next })
                            }}
                            className={INPUT_CLASS}
                          />
                        </div>
                        <div className="md:col-span-3">
                          <input
                            type="text"
                            value={photo.alt}
                            placeholder="Alt text"
                            onChange={(e) => {
                              const next = [...data.items]
                              const nextPhotos = [...exp.photos]
                              nextPhotos[pIdx] = { ...photo, alt: e.target.value }
                              next[idx] = { ...exp, photos: nextPhotos }
                              onChange({ ...data, items: next })
                            }}
                            className={INPUT_CLASS}
                          />
                        </div>
                        <div className="md:col-span-4">
                          <input
                            type="text"
                            value={photo.caption ?? ""}
                            placeholder="Caption (opsional)"
                            onChange={(e) => {
                              const next = [...data.items]
                              const nextPhotos = [...exp.photos]
                              nextPhotos[pIdx] = { ...photo, caption: e.target.value }
                              next[idx] = { ...exp, photos: nextPhotos }
                              onChange({ ...data, items: next })
                            }}
                            className={INPUT_CLASS}
                          />
                        </div>
                        <div className="md:col-span-1 flex justify-end">
                          <button
                            type="button"
                            onClick={() => {
                              const next = [...data.items]
                              next[idx] = {
                                ...exp,
                                photos: exp.photos.filter((_, i) => i !== pIdx),
                              }
                              onChange({ ...data, items: next })
                            }}
                            aria-label="Hapus foto"
                            className="cursor-pointer px-2.5 h-9 rounded-lg border border-rose-500/30 hover:bg-rose-500 hover:text-white text-rose-500 font-mono text-[10px] uppercase transition-colors"
                          >
                            Del
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </SectionGroup>
    </div>
  )
}

export function SkillsEditor({
  data,
  onChange,
}: {
  data: SkillsContent
  onChange: (next: SkillsContent) => void
}) {
  return (
    <div className="space-y-6">
      <SectionGroup title="Section Heading">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Field label="Rail Eyebrow">
            <input
              type="text"
              value={data.eyebrow}
              onChange={(e) => onChange({ ...data, eyebrow: e.target.value })}
              className={INPUT_CLASS}
            />
          </Field>
          <Field label="Rail Subtitle">
            <input
              type="text"
              value={data.subtitle}
              onChange={(e) => onChange({ ...data, subtitle: e.target.value })}
              className={INPUT_CLASS}
            />
          </Field>
          <Field label="Heading Lead">
            <input
              type="text"
              value={data.headingLead}
              onChange={(e) => onChange({ ...data, headingLead: e.target.value })}
              className={INPUT_CLASS}
            />
          </Field>
          <Field label="Heading Teal Accent">
            <input
              type="text"
              value={data.headingAccent}
              onChange={(e) => onChange({ ...data, headingAccent: e.target.value })}
              className={INPUT_CLASS}
            />
          </Field>
        </div>
        <Field label="Intro">
          <textarea
            rows={2}
            value={data.intro}
            onChange={(e) => onChange({ ...data, intro: e.target.value })}
            className={TEXTAREA_CLASS}
          />
        </Field>
      </SectionGroup>

      <SectionGroup
        title={`Skill Domains (${data.categories.length})`}
        action={
          <button
            type="button"
            onClick={() =>
              onChange({
                ...data,
                categories: [
                  ...data.categories,
                  {
                    code: String(data.categories.length + 1).padStart(2, "0"),
                    title: "New Domain",
                    description: "Deskripsi singkat domain.",
                    technologies: [{ name: "Tool", svg: "/icons/react.svg", role: "Role" }],
                  },
                ],
              })
            }
            className="cursor-pointer px-3.5 py-2 rounded-lg bg-text-primary hover:bg-accent text-background hover:text-white font-mono text-[11px] uppercase tracking-wider font-semibold transition-colors"
          >
            + Add Domain
          </button>
        }
      >
        <div className="space-y-5">
          {data.categories.map((cat, cIdx) => (
            <div key={cIdx} className="rounded-lg border border-border-subtle bg-background/60 p-4 space-y-4">
              <ItemToolbar
                index={cIdx}
                total={data.categories.length}
                title={`${cat.code} — ${cat.title}`}
                onMoveUp={() =>
                  onChange({ ...data, categories: moveArrayItem(data.categories, cIdx, cIdx - 1) })
                }
                onMoveDown={() =>
                  onChange({ ...data, categories: moveArrayItem(data.categories, cIdx, cIdx + 1) })
                }
                onRemove={() =>
                  onChange({
                    ...data,
                    categories: data.categories.filter((_, i) => i !== cIdx),
                  })
                }
              />

              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                <Field label="Code">
                  <input
                    type="text"
                    value={cat.code}
                    onChange={(e) => {
                      const next = [...data.categories]
                      next[cIdx] = { ...cat, code: e.target.value }
                      onChange({ ...data, categories: next })
                    }}
                    className={INPUT_CLASS}
                  />
                </Field>
                <div className="sm:col-span-3">
                  <Field label="Domain Title">
                    <input
                      type="text"
                      value={cat.title}
                      onChange={(e) => {
                        const next = [...data.categories]
                        next[cIdx] = { ...cat, title: e.target.value }
                        onChange({ ...data, categories: next })
                      }}
                      className={INPUT_CLASS}
                    />
                  </Field>
                </div>
              </div>

              <Field label="Description">
                <input
                  type="text"
                  value={cat.description}
                  onChange={(e) => {
                    const next = [...data.categories]
                    next[cIdx] = { ...cat, description: e.target.value }
                    onChange({ ...data, categories: next })
                  }}
                  className={INPUT_CLASS}
                />
              </Field>

              <div className="pt-2 border-t border-border-subtle space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-text-secondary">
                    Technologies ({cat.technologies.length})
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      const next = [...data.categories]
                      next[cIdx] = {
                        ...cat,
                        technologies: [
                          ...cat.technologies,
                          { name: "New Tool", svg: "/icons/react.svg", role: "Specialty" },
                        ],
                      }
                      onChange({ ...data, categories: next })
                    }}
                    className="cursor-pointer px-3 py-1.5 rounded-lg border border-border-strong/60 hover:border-accent hover:text-accent font-mono text-[10.5px] uppercase tracking-wider transition-colors"
                  >
                    + Add Tool
                  </button>
                </div>

                {cat.technologies.map((tech, tIdx) => (
                  <div
                    key={tIdx}
                    className="grid grid-cols-1 md:grid-cols-12 gap-2.5 p-2.5 rounded-lg bg-foreground border border-border-subtle items-center"
                  >
                    <div className="md:col-span-3">
                      <input
                        type="text"
                        value={tech.name}
                        placeholder="Name"
                        onChange={(e) => {
                          const next = [...data.categories]
                          const nextTech = [...cat.technologies]
                          nextTech[tIdx] = { ...tech, name: e.target.value }
                          next[cIdx] = { ...cat, technologies: nextTech }
                          onChange({ ...data, categories: next })
                        }}
                        className={INPUT_CLASS}
                      />
                    </div>
                    <div className="md:col-span-4">
                      <input
                        type="text"
                        value={tech.role}
                        placeholder="Role (e.g. App Router & SSR)"
                        onChange={(e) => {
                          const next = [...data.categories]
                          const nextTech = [...cat.technologies]
                          nextTech[tIdx] = { ...tech, role: e.target.value }
                          next[cIdx] = { ...cat, technologies: nextTech }
                          onChange({ ...data, categories: next })
                        }}
                        className={INPUT_CLASS}
                      />
                    </div>
                    <div className="md:col-span-4">
                      <input
                        type="text"
                        value={tech.svg}
                        placeholder="/icons/react.svg"
                        onChange={(e) => {
                          const next = [...data.categories]
                          const nextTech = [...cat.technologies]
                          nextTech[tIdx] = { ...tech, svg: e.target.value }
                          next[cIdx] = { ...cat, technologies: nextTech }
                          onChange({ ...data, categories: next })
                        }}
                        className={INPUT_CLASS}
                      />
                    </div>
                    <div className="md:col-span-1 flex justify-end">
                      <button
                        type="button"
                        onClick={() => {
                          const next = [...data.categories]
                          next[cIdx] = {
                            ...cat,
                            technologies: cat.technologies.filter((_, i) => i !== tIdx),
                          }
                          onChange({ ...data, categories: next })
                        }}
                        className="cursor-pointer px-2.5 h-9 rounded-lg border border-rose-500/30 hover:bg-rose-500 hover:text-white text-rose-500 font-mono text-[10px] uppercase transition-colors"
                      >
                        Del
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </SectionGroup>
    </div>
  )
}

export function ProjectsEditor({
  data,
  onChange,
  onNotifyError,
}: {
  data: ProjectsContent
  onChange: (next: ProjectsContent) => void
  onNotifyError: (msg: string) => void
}) {
  const reindex = (items: ProjectsContent["items"]) =>
    items.map((item, i) => ({ ...item, index: i }))

  return (
    <div className="space-y-6">
      <SectionGroup title="Section Heading">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Field label="Rail Eyebrow">
            <input
              type="text"
              value={data.eyebrow}
              onChange={(e) => onChange({ ...data, eyebrow: e.target.value })}
              className={INPUT_CLASS}
            />
          </Field>
          <Field label="Rail Subtitle">
            <input
              type="text"
              value={data.subtitle}
              onChange={(e) => onChange({ ...data, subtitle: e.target.value })}
              className={INPUT_CLASS}
            />
          </Field>
          <Field label="Heading Lead">
            <input
              type="text"
              value={data.headingLead}
              onChange={(e) => onChange({ ...data, headingLead: e.target.value })}
              className={INPUT_CLASS}
            />
          </Field>
          <Field label="Heading Teal Accent">
            <input
              type="text"
              value={data.headingAccent}
              onChange={(e) => onChange({ ...data, headingAccent: e.target.value })}
              className={INPUT_CLASS}
            />
          </Field>
        </div>
        <Field label="GitHub Archive URL">
          <input
            type="url"
            value={data.githubArchiveUrl}
            onChange={(e) => onChange({ ...data, githubArchiveUrl: e.target.value })}
            className={INPUT_CLASS}
          />
        </Field>
      </SectionGroup>

      <SectionGroup
        title={`Projects (${data.items.length})`}
        description="Proyek urutan 01 otomatis tampil sebagai Flagship Spread utama."
        action={
          <button
            type="button"
            onClick={() =>
              onChange({
                ...data,
                items: reindex([
                  ...data.items,
                  {
                    index: data.items.length,
                    imagePath: "/images/project-portfolio.jpg",
                    title: "New Project",
                    category: "Web Application",
                    shortDescription: "Deskripsi singkat proyek.",
                    createdAt: new Date().toISOString().slice(0, 10),
                    features: ["Responsive UI", "Clean Architecture"],
                    tech: ["Next.js", "TypeScript"],
                    githubUrl: "https://github.com/RyHarJr",
                    liveDemoUrl: "https://ryhar.my.id",
                    isPrivateRepo: false,
                    useLivePreview: false,
                    gallery: [],
                  },
                ]),
              })
            }
            className="cursor-pointer px-3.5 py-2 rounded-lg bg-text-primary hover:bg-accent text-background hover:text-white font-mono text-[11px] uppercase tracking-wider font-semibold transition-colors"
          >
            + Add Project
          </button>
        }
      >
        <div className="space-y-5">
          {data.items.map((proj, idx) => (
            <div key={idx} className="rounded-lg border border-border-subtle bg-background/60 p-4 sm:p-5 space-y-4">
              <ItemToolbar
                index={idx}
                total={data.items.length}
                title={idx === 0 ? `${proj.title} (Flagship)` : proj.title}
                onMoveUp={() =>
                  onChange({ ...data, items: reindex(moveArrayItem(data.items, idx, idx - 1)) })
                }
                onMoveDown={() =>
                  onChange({ ...data, items: reindex(moveArrayItem(data.items, idx, idx + 1)) })
                }
                onRemove={() =>
                  onChange({
                    ...data,
                    items: reindex(data.items.filter((_, i) => i !== idx)),
                  })
                }
              />

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
                <Field label="Project Title">
                  <input
                    type="text"
                    value={proj.title}
                    onChange={(e) => {
                      const next = [...data.items]
                      next[idx] = { ...proj, title: e.target.value }
                      onChange({ ...data, items: next })
                    }}
                    className={INPUT_CLASS}
                  />
                </Field>
                <Field label="Category">
                  <input
                    type="text"
                    value={proj.category}
                    onChange={(e) => {
                      const next = [...data.items]
                      next[idx] = { ...proj, category: e.target.value }
                      onChange({ ...data, items: next })
                    }}
                    className={INPUT_CLASS}
                  />
                </Field>
                <Field label="Date (YYYY-MM-DD)">
                  <input
                    type="text"
                    value={proj.createdAt}
                    onChange={(e) => {
                      const next = [...data.items]
                      next[idx] = { ...proj, createdAt: e.target.value }
                      onChange({ ...data, items: next })
                    }}
                    className={INPUT_CLASS}
                  />
                </Field>
              </div>

              <Field label="Cover Image">
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={proj.imagePath}
                    onChange={(e) => {
                      const next = [...data.items]
                      next[idx] = { ...proj, imagePath: e.target.value }
                      onChange({ ...data, items: next })
                    }}
                    className={INPUT_CLASS}
                  />
                  <UploadButton
                    kind="image"
                    label="Upload"
                    onUploaded={(url) => {
                      const next = [...data.items]
                      next[idx] = { ...proj, imagePath: url }
                      onChange({ ...data, items: next })
                    }}
                    onError={onNotifyError}
                  />
                </div>
              </Field>

              <Field label="Description">
                <textarea
                  rows={2}
                  value={proj.shortDescription}
                  onChange={(e) => {
                    const next = [...data.items]
                    next[idx] = { ...proj, shortDescription: e.target.value }
                    onChange({ ...data, items: next })
                  }}
                  className={TEXTAREA_CLASS}
                />
              </Field>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                <Field label="Key Features" hint="1 fitur per baris">
                  <textarea
                    rows={4}
                    value={proj.features.join("\n")}
                    onChange={(e) => {
                      const next = [...data.items]
                      next[idx] = { ...proj, features: parseLines(e.target.value) }
                      onChange({ ...data, items: next })
                    }}
                    className={TEXTAREA_CLASS}
                  />
                </Field>
                <div className="space-y-3.5">
                  <Field label="Tech Stack" hint="Pisahkan dengan koma">
                    <input
                      type="text"
                      value={proj.tech.join(", ")}
                      onChange={(e) => {
                        const next = [...data.items]
                        next[idx] = { ...proj, tech: parseCsv(e.target.value) }
                        onChange({ ...data, items: next })
                      }}
                      className={INPUT_CLASS}
                    />
                  </Field>
                  <Field label="Live Demo URL">
                    <input
                      type="url"
                      value={proj.liveDemoUrl}
                      onChange={(e) => {
                        const next = [...data.items]
                        next[idx] = { ...proj, liveDemoUrl: e.target.value }
                        onChange({ ...data, items: next })
                      }}
                      className={INPUT_CLASS}
                    />
                  </Field>
                  <Field label="GitHub Repo URL">
                    <input
                      type="url"
                      value={proj.githubUrl}
                      onChange={(e) => {
                        const next = [...data.items]
                        next[idx] = { ...proj, githubUrl: e.target.value }
                        onChange({ ...data, items: next })
                      }}
                      className={INPUT_CLASS}
                    />
                  </Field>
                  <label className="inline-flex items-center gap-2.5 cursor-pointer pt-1">
                    <input
                      type="checkbox"
                      checked={proj.isPrivateRepo}
                      onChange={(e) => {
                        const next = [...data.items]
                        next[idx] = { ...proj, isPrivateRepo: e.target.checked }
                        onChange({ ...data, items: next })
                      }}
                      className="w-4 h-4 accent-teal-600"
                    />
                    <span className="text-xs font-medium text-text-primary">
                      Private Repository (nonaktifkan tombol Source Code)
                    </span>
                  </label>

                  <label className="flex items-start gap-2.5 cursor-pointer pt-1">
                    <input
                      type="checkbox"
                      checked={Boolean(proj.useLivePreview)}
                      onChange={(e) => {
                        const next = [...data.items]
                        next[idx] = { ...proj, useLivePreview: e.target.checked }
                        onChange({ ...data, items: next })
                      }}
                      className="w-4 h-4 mt-0.5 accent-teal-600 shrink-0"
                    />
                    <span className="text-xs font-medium text-text-primary leading-relaxed">
                      Live Iframe Preview sebagai sampul{" "}
                      <span className="text-text-secondary font-normal">
                        (menampilkan web asli 16:9; matikan jika situs memblokir iframe)
                      </span>
                    </span>
                  </label>
                </div>
              </div>

              {/* Project Documentation Photos Gallery Manager */}
              <div className="pt-3 border-t border-border-subtle space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-text-secondary">
                    Documentation Photos ({(proj.gallery ?? []).length})
                  </span>
                  <div className="flex items-center gap-2">
                    <UploadButton
                      kind="image"
                      label="+ Upload Doc Photo"
                      onUploaded={(url) => {
                        const next = [...data.items]
                        const currentGallery = proj.gallery ?? []
                        next[idx] = {
                          ...proj,
                          gallery: [
                            ...currentGallery,
                            { src: url, alt: `${proj.title} screenshot`, caption: "" },
                          ],
                        }
                        onChange({ ...data, items: next })
                      }}
                      onError={onNotifyError}
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const next = [...data.items]
                        const currentGallery = proj.gallery ?? []
                        next[idx] = {
                          ...proj,
                          gallery: [
                            ...currentGallery,
                            { src: "/images/", alt: `${proj.title} screenshot`, caption: "" },
                          ],
                        }
                        onChange({ ...data, items: next })
                      }}
                      className="cursor-pointer min-h-[42px] px-3 rounded-lg border border-border-subtle hover:border-text-primary font-mono text-[10.5px] uppercase tracking-wider text-text-secondary hover:text-text-primary transition-colors"
                    >
                      + URL
                    </button>
                  </div>
                </div>

                {(proj.gallery ?? []).length > 0 && (
                  <div className="space-y-2.5">
                    {(proj.gallery ?? []).map((photo, pIdx) => (
                      <div
                        key={pIdx}
                        className="grid grid-cols-1 md:grid-cols-12 gap-2.5 p-3 rounded-lg bg-foreground border border-border-subtle items-center"
                      >
                        <div className="md:col-span-4">
                          <input
                            type="text"
                            value={photo.src}
                            placeholder="/images/uploads/..."
                            onChange={(e) => {
                              const next = [...data.items]
                              const nextGallery = [...(proj.gallery ?? [])]
                              nextGallery[pIdx] = { ...photo, src: e.target.value }
                              next[idx] = { ...proj, gallery: nextGallery }
                              onChange({ ...data, items: next })
                            }}
                            className={INPUT_CLASS}
                          />
                        </div>
                        <div className="md:col-span-3">
                          <input
                            type="text"
                            value={photo.alt}
                            placeholder="Alt text"
                            onChange={(e) => {
                              const next = [...data.items]
                              const nextGallery = [...(proj.gallery ?? [])]
                              nextGallery[pIdx] = { ...photo, alt: e.target.value }
                              next[idx] = { ...proj, gallery: nextGallery }
                              onChange({ ...data, items: next })
                            }}
                            className={INPUT_CLASS}
                          />
                        </div>
                        <div className="md:col-span-4">
                          <input
                            type="text"
                            value={photo.caption ?? ""}
                            placeholder="Caption dokumentasi (opsional)"
                            onChange={(e) => {
                              const next = [...data.items]
                              const nextGallery = [...(proj.gallery ?? [])]
                              nextGallery[pIdx] = { ...photo, caption: e.target.value }
                              next[idx] = { ...proj, gallery: nextGallery }
                              onChange({ ...data, items: next })
                            }}
                            className={INPUT_CLASS}
                          />
                        </div>
                        <div className="md:col-span-1 flex justify-end">
                          <button
                            type="button"
                            onClick={() => {
                              const next = [...data.items]
                              next[idx] = {
                                ...proj,
                                gallery: (proj.gallery ?? []).filter((_, i) => i !== pIdx),
                              }
                              onChange({ ...data, items: next })
                            }}
                            aria-label="Hapus foto dokumentasi"
                            className="cursor-pointer px-2.5 h-9 rounded-lg border border-rose-500/30 hover:bg-rose-500 hover:text-white text-rose-500 font-mono text-[10px] uppercase transition-colors"
                          >
                            Del
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </SectionGroup>
    </div>
  )
}

export function GitHubEditor({
  data,
  onChange,
}: {
  data: GitHubContent
  onChange: (next: GitHubContent) => void
}) {
  return (
    <SectionGroup
      title="GitHub Activity Settings"
      description="Grafik kontribusi, statistik, dan repositori akan otomatis sinkron dengan username GitHub ini."
    >
      <Field label="GitHub Username">
        <input
          type="text"
          value={data.username}
          onChange={(e) => onChange({ ...data, username: e.target.value })}
          className={INPUT_CLASS}
        />
      </Field>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Field label="Rail Eyebrow">
          <input
            type="text"
            value={data.eyebrow}
            onChange={(e) => onChange({ ...data, eyebrow: e.target.value })}
            className={INPUT_CLASS}
          />
        </Field>
        <Field label="Rail Subtitle">
          <input
            type="text"
            value={data.subtitle}
            onChange={(e) => onChange({ ...data, subtitle: e.target.value })}
            className={INPUT_CLASS}
          />
        </Field>
        <Field label="Heading Lead">
          <input
            type="text"
            value={data.headingLead}
            onChange={(e) => onChange({ ...data, headingLead: e.target.value })}
            className={INPUT_CLASS}
          />
        </Field>
        <Field label="Heading Teal Accent">
          <input
            type="text"
            value={data.headingAccent}
            onChange={(e) => onChange({ ...data, headingAccent: e.target.value })}
            className={INPUT_CLASS}
          />
        </Field>
      </div>
    </SectionGroup>
  )
}

export function PlaygroundEditor({
  data,
  onChange,
}: {
  data: PlaygroundContent
  onChange: (next: PlaygroundContent) => void
}) {
  return (
    <SectionGroup title="Playground Arcade" description="Atur visibilitas dan teks pengantar section mini-game Byte Runner.">
      <label className="inline-flex items-center gap-3 cursor-pointer p-3 rounded-lg bg-background border border-border-subtle">
        <input
          type="checkbox"
          checked={data.enabled}
          onChange={(e) => onChange({ ...data, enabled: e.target.checked })}
          className="w-4 h-4 accent-teal-600"
        />
        <span className="text-sm font-medium text-text-primary">
          Tampilkan section Playground di halaman utama
        </span>
      </label>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Field label="Rail Eyebrow">
          <input
            type="text"
            value={data.eyebrow}
            onChange={(e) => onChange({ ...data, eyebrow: e.target.value })}
            className={INPUT_CLASS}
          />
        </Field>
        <Field label="Rail Subtitle">
          <input
            type="text"
            value={data.subtitle}
            onChange={(e) => onChange({ ...data, subtitle: e.target.value })}
            className={INPUT_CLASS}
          />
        </Field>
        <Field label="Heading Lead">
          <input
            type="text"
            value={data.headingLead}
            onChange={(e) => onChange({ ...data, headingLead: e.target.value })}
            className={INPUT_CLASS}
          />
        </Field>
        <Field label="Heading Teal Accent">
          <input
            type="text"
            value={data.headingAccent}
            onChange={(e) => onChange({ ...data, headingAccent: e.target.value })}
            className={INPUT_CLASS}
          />
        </Field>
      </div>

      <Field label="Intro Description">
        <textarea
          rows={2}
          value={data.intro}
          onChange={(e) => onChange({ ...data, intro: e.target.value })}
          className={TEXTAREA_CLASS}
        />
      </Field>
    </SectionGroup>
  )
}

export function ContactEditor({
  data,
  onChange,
}: {
  data: ContactContent
  onChange: (next: ContactContent) => void
}) {
  return (
    <div className="space-y-6">
      <SectionGroup title="Closing Header & Map">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Field label="Rail Eyebrow">
            <input
              type="text"
              value={data.eyebrow}
              onChange={(e) => onChange({ ...data, eyebrow: e.target.value })}
              className={INPUT_CLASS}
            />
          </Field>
          <Field label="Location Tag">
            <input
              type="text"
              value={data.locationTag}
              onChange={(e) => onChange({ ...data, locationTag: e.target.value })}
              className={INPUT_CLASS}
            />
          </Field>
          <Field label="Heading Lead">
            <input
              type="text"
              value={data.headingLead}
              onChange={(e) => onChange({ ...data, headingLead: e.target.value })}
              className={INPUT_CLASS}
            />
          </Field>
          <Field label="Heading Teal Accent">
            <input
              type="text"
              value={data.headingAccent}
              onChange={(e) => onChange({ ...data, headingAccent: e.target.value })}
              className={INPUT_CLASS}
            />
          </Field>
        </div>

        <Field label="Intro Text">
          <textarea
            rows={2}
            value={data.intro}
            onChange={(e) => onChange({ ...data, intro: e.target.value })}
            className={TEXTAREA_CLASS}
          />
        </Field>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Field label="Primary Email CTA">
            <input
              type="email"
              value={data.email}
              onChange={(e) => onChange({ ...data, email: e.target.value })}
              className={INPUT_CLASS}
            />
          </Field>
          <Field label="Map Title">
            <input
              type="text"
              value={data.mapLocationTitle}
              onChange={(e) => onChange({ ...data, mapLocationTitle: e.target.value })}
              className={INPUT_CLASS}
            />
          </Field>
          <Field label="Map Coordinates Label">
            <input
              type="text"
              value={data.mapCoords}
              onChange={(e) => onChange({ ...data, mapCoords: e.target.value })}
              className={INPUT_CLASS}
            />
          </Field>
        </div>

        <Field label="Google Maps Embed URL">
          <input
            type="url"
            value={data.mapEmbedUrl}
            onChange={(e) => onChange({ ...data, mapEmbedUrl: e.target.value })}
            className={INPUT_CLASS}
          />
        </Field>
      </SectionGroup>

      <SectionGroup
        title={`Contact Channels (${data.channels.length})`}
        action={
          <button
            type="button"
            onClick={() =>
              onChange({
                ...data,
                channels: [
                  ...data.channels,
                  { name: "Website", handle: "ryhar.my.id", href: "https://ryhar.my.id", iconKey: "website" },
                ],
              })
            }
            className="cursor-pointer px-3.5 py-2 rounded-lg bg-text-primary hover:bg-accent text-background hover:text-white font-mono text-[11px] uppercase tracking-wider font-semibold transition-colors"
          >
            + Add Channel
          </button>
        }
      >
        <div className="space-y-3.5">
          {data.channels.map((ch, idx) => (
            <div key={idx} className="rounded-lg border border-border-subtle bg-background/60 p-4">
              <ItemToolbar
                index={idx}
                total={data.channels.length}
                title={ch.name || `Channel ${idx + 1}`}
                onMoveUp={() =>
                  onChange({ ...data, channels: moveArrayItem(data.channels, idx, idx - 1) })
                }
                onMoveDown={() =>
                  onChange({ ...data, channels: moveArrayItem(data.channels, idx, idx + 1) })
                }
                onRemove={() =>
                  onChange({
                    ...data,
                    channels: data.channels.filter((_, i) => i !== idx),
                  })
                }
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
                <Field label="Name">
                  <input
                    type="text"
                    value={ch.name}
                    onChange={(e) => {
                      const next = [...data.channels]
                      next[idx] = { ...ch, name: e.target.value }
                      onChange({ ...data, channels: next })
                    }}
                    className={INPUT_CLASS}
                  />
                </Field>
                <Field label="Handle / Display">
                  <input
                    type="text"
                    value={ch.handle}
                    onChange={(e) => {
                      const next = [...data.channels]
                      next[idx] = { ...ch, handle: e.target.value }
                      onChange({ ...data, channels: next })
                    }}
                    className={INPUT_CLASS}
                  />
                </Field>
                <Field label="Target URL">
                  <input
                    type="text"
                    value={ch.href}
                    onChange={(e) => {
                      const next = [...data.channels]
                      next[idx] = { ...ch, href: e.target.value }
                      onChange({ ...data, channels: next })
                    }}
                    className={INPUT_CLASS}
                  />
                </Field>
                <Field label="Icon">
                  <select
                    value={ch.iconKey}
                    onChange={(e) => {
                      const next = [...data.channels]
                      next[idx] = { ...ch, iconKey: e.target.value as ContactIconKey }
                      onChange({ ...data, channels: next })
                    }}
                    className={INPUT_CLASS}
                  >
                    {CONTACT_ICON_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </Field>
              </div>
            </div>
          ))}
        </div>
      </SectionGroup>
    </div>
  )
}

export function MusicEditor({
  data,
  onChange,
  onNotifyError,
}: {
  data: MusicContent
  onChange: (next: MusicContent) => void
  onNotifyError: (msg: string) => void
}) {
  return (
    <SectionGroup
      title={`Music Drawer Playlist (${data.tracks.length})`}
      description="Atur visibilitas slide lagu di pinggir halaman, ubah urutan, atau unggah file MP3 baru."
      action={
        <button
          type="button"
          onClick={() =>
            onChange({
              ...data,
              tracks: [
                ...data.tracks,
                {
                  id: `track-${Date.now()}`,
                  title: "New Track",
                  artist: "Artist Name",
                  src: "/audio/track-1.mp3",
                  duration: "3:30",
                  tag: "Chill",
                },
              ],
            })
          }
          className="cursor-pointer px-3.5 py-2 rounded-lg bg-text-primary hover:bg-accent text-background hover:text-white font-mono text-[11px] uppercase tracking-wider font-semibold transition-colors"
        >
          + Add Track
        </button>
      }
    >
      <label className="inline-flex items-center gap-3 cursor-pointer p-3 rounded-lg bg-background border border-border-subtle">
        <input
          type="checkbox"
          checked={data.enabled}
          onChange={(e) => onChange({ ...data, enabled: e.target.checked })}
          className="w-4 h-4 accent-teal-600"
        />
        <span className="text-sm font-medium text-text-primary">
          Aktifkan Slide Pemutar Lagu di halaman portofolio
        </span>
      </label>

      <div className="space-y-4">
        {data.tracks.map((track, idx) => (
          <div key={track.id} className="rounded-lg border border-border-subtle bg-background/60 p-4 space-y-3">
            <ItemToolbar
              index={idx}
              total={data.tracks.length}
              title={`${track.title} — ${track.artist}`}
              onMoveUp={() =>
                onChange({ ...data, tracks: moveArrayItem(data.tracks, idx, idx - 1) })
              }
              onMoveDown={() =>
                onChange({ ...data, tracks: moveArrayItem(data.tracks, idx, idx + 1) })
              }
              onRemove={() =>
                onChange({
                  ...data,
                  tracks: data.tracks.filter((_, i) => i !== idx),
                })
              }
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
              <Field label="Title">
                <input
                  type="text"
                  value={track.title}
                  onChange={(e) => {
                    const next = [...data.tracks]
                    next[idx] = { ...track, title: e.target.value }
                    onChange({ ...data, tracks: next })
                  }}
                  className={INPUT_CLASS}
                />
              </Field>
              <Field label="Artist">
                <input
                  type="text"
                  value={track.artist}
                  onChange={(e) => {
                    const next = [...data.tracks]
                    next[idx] = { ...track, artist: e.target.value }
                    onChange({ ...data, tracks: next })
                  }}
                  className={INPUT_CLASS}
                />
              </Field>
              <Field label="Duration">
                <input
                  type="text"
                  value={track.duration ?? ""}
                  placeholder="3:50"
                  onChange={(e) => {
                    const next = [...data.tracks]
                    next[idx] = { ...track, duration: e.target.value }
                    onChange({ ...data, tracks: next })
                  }}
                  className={INPUT_CLASS}
                />
              </Field>
              <Field label="Genre / Tag">
                <input
                  type="text"
                  value={track.tag ?? ""}
                  placeholder="Pop"
                  onChange={(e) => {
                    const next = [...data.tracks]
                    next[idx] = { ...track, tag: e.target.value }
                    onChange({ ...data, tracks: next })
                  }}
                  className={INPUT_CLASS}
                />
              </Field>
            </div>

            <Field label="Audio File Path">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={track.src}
                  onChange={(e) => {
                    const next = [...data.tracks]
                    next[idx] = { ...track, src: e.target.value }
                    onChange({ ...data, tracks: next })
                  }}
                  className={INPUT_CLASS}
                />
                <UploadButton
                  kind="audio"
                  label="Upload MP3"
                  onUploaded={(url) => {
                    const next = [...data.tracks]
                    next[idx] = { ...track, src: url }
                    onChange({ ...data, tracks: next })
                  }}
                  onError={onNotifyError}
                />
              </div>
            </Field>
          </div>
        ))}
      </div>
    </SectionGroup>
  )
}

