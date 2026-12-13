"use client";

import { useMemo } from "react";
import { Project } from "@/content/projects";
import { SKY_PHOTOS_FULL } from "@/lib/fragments";
import { hashSlug } from "@/lib/generative";
import SeededPageShell from "@/components/shared/SeededPageShell";
import { readingMinutes, type Block, type Inline } from "@/lib/writeup";

function Inlines({ inl }: { inl: Inline[] }) {
  return (
    <>
      {inl.map((x, i) =>
        x.k === "b" ? (
          <strong key={i} style={{ fontWeight: 600 }}>{x.text}</strong>
        ) : x.k === "i" ? (
          <em key={i}>{x.text}</em>
        ) : x.k === "code" ? (
          <code key={i} className="writeup-code">{x.text}</code>
        ) : x.k === "a" ? (
          <a
            key={i}
            href={x.href}
            className="writeup-link"
            {...(/^https?:/.test(x.href) ? { target: "_blank", rel: "noopener noreferrer" } : {})}
          >
            {x.text}
          </a>
        ) : (
          <span key={i}>{x.text}</span>
        )
      )}
    </>
  );
}

/** The long-form writeup: headings, prose, figures with captions. */
function Writeup({ blocks }: { blocks: Block[] }) {
  return (
    <div className="writeup">
      {blocks.map((b, i) => {
        switch (b.t) {
          case "h":
            return (
              <div key={i} className="caption-rule writeup-h">
                <h2>{b.text}</h2>
                <i />
              </div>
            );
          case "p":
            return (
              <p key={i}>
                <Inlines inl={b.inl} />
              </p>
            );
          case "quote":
            return (
              <blockquote key={i}>
                <Inlines inl={b.inl} />
              </blockquote>
            );
          case "ul":
            return (
              <ul key={i}>
                {b.items.map((it, j) => (
                  <li key={j}>
                    <Inlines inl={it} />
                  </li>
                ))}
              </ul>
            );
          case "img":
            return (
              <figure key={i}>
                <div className="sky-print">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={b.src} alt={b.alt} loading="lazy" decoding="async" />
                </div>
                {b.caption && <figcaption>{b.caption}</figcaption>}
              </figure>
            );
        }
      })}
    </div>
  );
}

/**
 * Case study template — SIGNAL/NOISE roadmap W8-9.
 * The full generative background carries over via SeededPageShell, but
 * RE-SEEDED per project: every case study gets its own line composition in
 * the same family. Density is pinned to "structured medium" — the content
 * is the signal here.
 */

interface CaseStudyProps {
  project: Project;
  kind: "experience" | "project";
  /** Parsed content/writeups/<id>.md; without one the page shows the summary only. */
  writeup?: Block[];
}

export default function CaseStudy({ project, kind, writeup }: CaseStudyProps) {
  const heroSky = useMemo(
    () => SKY_PHOTOS_FULL[hashSlug(project.id) % SKY_PHOTOS_FULL.length],
    [project.id]
  );
  const heroImage = project.coverImage ?? heroSky;
  const heroImageAlt = project.coverImage ? project.coverImageAlt ?? project.title : "";

  return (
    <SeededPageShell
      seedKey={project.id}
      breadcrumb={`${kind === "experience" ? "Experience file" : "Project file"} / ${project.id}`}
    >
      {/* Hero band */}
      <header className="px-6 md:px-12 lg:px-20 mt-16 md:mt-24">
        <h1
          className="uppercase"
          style={{
            fontFamily: "var(--font-display), var(--font-sans), sans-serif",
            fontWeight: 800,
            fontStretch: "122%",
            fontSize: "clamp(40px, 7vw, 110px)",
            lineHeight: 0.95,
            letterSpacing: "-0.015em",
            color: "#000000",
            maxWidth: "18ch",
          }}
        >
          {project.title}
        </h1>

        {/* Photograph band, screen-printed */}
        <div
          className="mt-10 relative overflow-hidden sky-print"
          style={{ height: "min(46vh, 460px)" }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={heroImage}
            alt={heroImageAlt}
            className="w-full h-full object-cover"
            style={{ transform: "scale(1.06)" }}
            decoding="async"
          />
          {project.image && (
            <div
              className="absolute bottom-6 left-6 flex items-center gap-3"
              style={{
                background: "rgba(255,255,255,0.9)",
                padding: "10px 14px",
              }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={project.image} alt={`${project.title} logo`} style={{ width: 28, height: 28, objectFit: "contain" }} />
              <span className="font-mono text-[10px] tracking-[0.2em] uppercase" style={{ color: "#1A1A1A" }}>
                {project.title}
              </span>
            </div>
          )}
        </div>
      </header>

      {/* Body: sticky metadata rail + prose */}
      <div className="px-6 md:px-12 lg:px-20 mt-16 md:mt-24 pb-32 grid grid-cols-1 md:grid-cols-[280px_1fr] gap-12 md:gap-20">
        <aside className="md:sticky md:top-12 self-start space-y-8">
          <div>
            <div className="caption-rule mb-3"><span>stack</span><i /></div>
            <p className="typed-list">{project.tags.map((t) => t.toLowerCase()).join(" / ")}</p>
          </div>
          {writeup && (
            <div>
              <div className="caption-rule mb-3"><span>read</span><i /></div>
              <p className="typed-list">{readingMinutes(writeup)} min</p>
            </div>
          )}
          {(project.url || project.github) && (
            <div>
              <div className="caption-rule mb-3"><span>channels</span><i /></div>
              <div className="flex flex-col gap-3 items-start">
                {project.url && (
                  <a href={project.url} target="_blank" rel="noopener noreferrer" className="typed-link">live &#8599;</a>
                )}
                {project.github && (
                  <a href={project.github} target="_blank" rel="noopener noreferrer" className="typed-link">source &#8599;</a>
                )}
              </div>
            </div>
          )}
        </aside>

        <article className="content-panel max-w-[720px]">
          {writeup ? (
            <Writeup blocks={writeup} />
          ) : (
            <p
              className="font-sans"
              style={{ fontSize: "17px", lineHeight: 1.75, color: "#1A1A1A" }}
            >
              {project.description}
            </p>
          )}
        </article>
      </div>
    </SeededPageShell>
  );
}
