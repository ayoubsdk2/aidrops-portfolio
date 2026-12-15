"use client";

import { useState, type CSSProperties } from "react";
import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

import { ArrowUpRight, Globe } from "lucide-react";
import { Reveal } from "./Experience";
import projects from "@/lib/projects.json";

const filters = [
  "All",
  "Commerce & Hospitality",
  "Services & Real Estate",
  "SaaS & Platforms",
  "AI Solutions",
];

type Project = (typeof projects)[number];

function Preview({ project }: { project: Project }) {
  const [failed, setFailed] = useState(false);
  const [loaded, setLoaded] = useState(false);

  return (
    <div
      className="project-visual"
      style={
        {
          "--project": project.color,
          "--project-accent": project.accent,
        } as CSSProperties
      }
    >
      <div className="visual-grid" />

      <div className="browser-mockup">
        <div className="browser-bar">
          <div>
            <i />
            <i />
            <i />
          </div>

          <span>
            <Globe size={10} />
            {new URL(project.url).hostname}
          </span>
        </div>

        <div className="browser-screen">
          {!loaded && (
            <div className="project-poster" aria-hidden="true">
              <span>{project.glyph}</span>
              <strong>{project.name}</strong>
              <small>{project.category}</small>
            </div>
          )}

          {!failed && (
            <Image
              src={`/projects/${project.id}.webp`}
              alt={`${project.name} website preview`}
              fill
              sizes="(max-width: 800px) 85vw, 45vw"
              className={`preview-image ${loaded ? "loaded" : ""}`}
              onLoad={() => setLoaded(true)}
              onError={() => setFailed(true)}
            />
          )}
        </div>
      </div>

      <span className="visual-arrow">
        <ArrowUpRight size={23} />
      </span>
    </div>
  );
}

export default function Projects() {
  const [filter, setFilter] = useState("All");
  const reduced = useReducedMotion();

  const filtered =
    filter === "All"
      ? projects
      : projects.filter((project) => project.group === filter);

  return (
    <section id="work" className="section container-main">
      <Reveal>
        <div className="section-kicker">
          <span>01 / Selected work</span>
          <span>Independent builds & demos</span>
        </div>

        <div className="work-heading">
          <h2>
            Ideas,
            <br />
            <em>shipped.</em>
          </h2>

          <p>
            Eight working products. Different problems, different interfaces,
            one focus: making the experience feel simple.
          </p>
        </div>
      </Reveal>

      <div className="filter-row">
        <div className="filters" role="group" aria-label="Filter projects">
          {filters.map((item) => (
            <button
              key={item}
              aria-pressed={filter === item}
              className={filter === item ? "selected" : ""}
              onClick={() => setFilter(item)}
            >
              {item}

              {filter === item && (
                <motion.span
                  layoutId="filter-underline"
                  className="filter-underline"
                  transition={{ duration: reduced ? 0 : 0.35 }}
                />
              )}
            </button>
          ))}
        </div>

        <span className="project-count" aria-live="polite">
          {String(filtered.length).padStart(2, "0")} PROJECTS
        </span>
      </div>

      <motion.div layout className="projects-grid">
        <AnimatePresence mode="popLayout">
          {filtered.map((project, index) => (
            <motion.article
              key={project.id}
              layout
              initial={reduced ? false : { opacity: 0, y: 24 }}
              animate={reduced ? { opacity: 1, y: 0 } : undefined}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: "some" }}
              exit={{ opacity: 0, scale: reduced ? 1 : 0.97 }}
              transition={{
                duration: reduced ? 0 : 0.48,
                delay: reduced ? 0 : (index % 2) * 0.06,
              }}
              className="project"
            >
              <a
                href={project.url}
                target="_blank"
                rel="noopener noreferrer"
                className="project-link"
                data-project
                aria-label={`View ${project.name} live project in a new tab`}
              >
                <Preview project={project} />
              </a>

              <div className="project-meta">
                <span>
                  {String(projects.indexOf(project) + 1).padStart(2, "0")}
                  {" / "}
                  {project.category}
                </span>

                <div>
                  <h3>{project.name}</h3>

                  <a
                    href={project.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="live-link"
                  >
                    View live project
                    <ArrowUpRight size={17} />
                  </a>
                </div>

                <p>{project.description}</p>

                <div className="stack-tags">
                  {project.stack.map((item) => (
                    <span key={item}>{item}</span>
                  ))}
                </div>

                <small>{project.features}</small>
              </div>
            </motion.article>
          ))}
        </AnimatePresence>
      </motion.div>
    </section>
  );
}
