"use client";

import { useState, type ReactNode } from "react";

import { motion, MotionConfig, useReducedMotion } from "motion/react";

import {
  ArrowDown,
  ArrowDownRight,
  ArrowUp,
  ArrowUpRight,
  BrainCircuit,
  CodeXml,
  Layers3,
  Plus,
  Minus,
  MapPin,
} from "lucide-react";

import Navigation from "./Navigation";
import NeuralSculpture from "./NeuralSculpture";
import Projects from "./Projects";
import Contact from "./Contact";

import { Magnetic, ProjectCursor, Reveal } from "./Experience";

const expertise = [
  {
    name: "AI Engineering",
    icon: BrainCircuit,
    description:
      "I connect language models to real business processes, with useful context, clear boundaries and human handoffs.",
    services: [
      "AI agents",
      "LLM integrations",
      "Intelligent automation",
      "AI-powered workflows",
      "Lead qualification systems",
    ],
  },
  {
    name: "Full-Stack Development",
    icon: CodeXml,
    description:
      "I build the interface and the infrastructure behind it, from the first interaction to the database and payment flow.",
    services: [
      "Modern web applications",
      "Authentication and databases",
      "SaaS platforms",
      "Payment integrations",
      "Admin dashboards",
    ],
  },
  {
    name: "Product Engineering",
    icon: Layers3,
    description:
      "I turn an early concept into a usable product, making decisions about scope, experience and architecture together.",
    services: [
      "MVP development",
      "UX/UI implementation",
      "System architecture",
      "API integrations",
      "Deployment and optimization",
    ],
  },
];

const process = [
  {
    title: "Discover",
    description:
      "Who is it for? What gets in their way? We define the problem before deciding what to build.",
  },
  {
    title: "Design",
    description:
      "Map the experience, establish the architecture and prototype the interactions that matter.",
  },
  {
    title: "Build",
    description:
      "Develop the product, connect its systems and refine the details through working iterations.",
  },
  {
    title: "Ship",
    description:
      "Test real journeys, optimize performance and prepare the product for production.",
  },
];

function Expertise() {
  const [active, setActive] = useState<number | null>(0);

  return (
    <section id="expertise" className="section container-main">
      <Reveal>
        <div className="section-kicker">
          <span>03 / Expertise</span>
          <span>Design meets engineering</span>
        </div>

        <h2>
          What I bring
          <br />
          <em>to the table.</em>
        </h2>
      </Reveal>

      <div className="expertise-list">
        {expertise.map((item, index) => {
          const Icon = item.icon;
          const expanded = active === index;

          return (
            <div
              key={item.name}
              className={`expertise-row ${expanded ? "expanded" : ""}`}
            >
              <h3>
                <button
                  className="expertise-trigger"
                  aria-expanded={expanded}
                  aria-controls={`expertise-${index}`}
                  onClick={() => setActive(expanded ? null : index)}
                >
                  <span className="mono">0{index + 1}</span>
                  <Icon strokeWidth={1.3} size={34} aria-hidden="true" />
                  <span>{item.name}</span>
                  {expanded ? (
                    <Minus aria-hidden="true" />
                  ) : (
                    <Plus aria-hidden="true" />
                  )}
                </button>
              </h3>

              <div
                id={`expertise-${index}`}
                className="expertise-panel"
                hidden={!expanded}
              >
                <p>{item.description}</p>

                <ul>
                  {item.services.map((service) => (
                    <li key={service}>
                      <ArrowDownRight size={15} aria-hidden="true" />
                      {service}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

export default function Portfolio({
  children,
  year,
}: {
  children: ReactNode;
  year: number;
}) {
  const reduced = useReducedMotion();

  return (
    <MotionConfig reducedMotion="user">
      <a href="#main" className="skip">
        Skip to content
      </a>

      <Navigation />
      <ProjectCursor />

      <main id="main">
        <section id="top" className="hero">
          <div className="hero-grid" />

          <div className="container-main hero-inner">
            <div className="hero-content">
              <motion.div
                className="availability"
                initial={reduced ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.65 }}
              >
                <i />
                Available for freelance projects
              </motion.div>

              <h1>
                {["I build", "things that", "think."].map((line, index) => (
                  <span className="headline-mask" key={line}>
                    <motion.span
                      className={index === 2 ? "hero-serif" : ""}
                      initial={reduced ? false : { y: "108%" }}
                      animate={{ y: 0 }}
                      transition={{
                        delay: reduced ? 0 : 0.1 + index * 0.12,
                        duration: reduced ? 0 : 0.95,
                        ease: [0.22, 1, 0.36, 1],
                      }}
                    >
                      {line}
                    </motion.span>
                  </span>
                ))}
              </h1>

              <Reveal delay={0.35}>
                <p className="hero-copy">
                  I&apos;m <strong>Ayoub</strong>, an AI engineer and
                  full-stack developer building intelligent applications, SaaS
                  platforms and automation systems.
                </p>

                <div className="hero-actions">
                  <Magnetic href="#work" className="button primary">
                    Explore my work
                    <ArrowDownRight size={19} />
                  </Magnetic>

                  <Magnetic href="#contact" className="button secondary">
                    Let&apos;s talk
                    <ArrowUpRight size={19} />
                  </Magnetic>
                </div>
              </Reveal>
            </div>

            <motion.div
              className="hero-art"
              initial={reduced ? false : { opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: reduced ? 0 : 1.5 }}
            >
              <NeuralSculpture />
            </motion.div>

            <div className="hero-footer">
              <span>
                <MapPin size={14} />
                Morocco · Working worldwide
              </span>

              <a href="#work">
                Scroll to explore
                <ArrowDown size={14} />
              </a>

              <span>AI / Full-stack / Product</span>
            </div>
          </div>
        </section>

        <Projects />

        <section id="about" className="about">
          <div className="container-main section">
            <div className="section-kicker">
              <span>02 / About</span>
              <span>Ayoub — AIDrops</span>
            </div>

            <Reveal>
              <h2>
                I turn ambitious ideas into <em>intelligent</em> digital
                products.
              </h2>
            </Reveal>

            <div className="about-bottom">
              <div className="about-mark" aria-hidden="true">
                A<span>.</span>
              </div>

              <Reveal className="about-copy">
                <p>
                  I&apos;m Ayoub, an independent AI engineer and full-stack
                  developer based in Morocco.
                </p>

                <p>
                  I like working on the whole problem. What should the product
                  do? Where does a user get stuck? What needs to happen behind
                  the interface when someone books a room, makes a payment or
                  starts a conversation?
                </p>

                <p>
                  I move between product decisions, interface design, backend
                  engineering and AI integration. That means I can prototype an
                  idea quickly, test the important assumptions and turn it into
                  working software.
                </p>

                <p>
                  From AI-powered applications to scalable SaaS platforms and
                  business automation systems, I design and build digital
                  products that solve real problems.
                </p>

                <a className="text-link" href="#contact">
                  Tell me what you&apos;re building
                  <ArrowUpRight size={19} />
                </a>
              </Reveal>
            </div>
          </div>
        </section>

        <Expertise />

        {children}

        <section id="process" className="section container-main">
          <Reveal>
            <div className="section-kicker">
              <span>05 / Process</span>
              <span>From concept to production</span>
            </div>

            <h2>
              A clear path
              <br />
              <em>to launch.</em>
            </h2>
          </Reveal>

          <div className="process-grid">
            {process.map((item, index) => (
              <Reveal
                className="process-step"
                delay={index * 0.09}
                key={item.title}
              >
                <div>
                  <span>0{index + 1}</span>
                  <ArrowUpRight size={20} />
                </div>

                <h3>{item.title}</h3>
                <p>{item.description}</p>
              </Reveal>
            ))}
          </div>
        </section>

        <Contact />
      </main>

      <footer className="container-main footer">
        <span>© {year} AIDrops — Ayoub.</span>

        <a href="#top">
          Back to top <ArrowUp size={16} />
        </a>
      </footer>
    </MotionConfig>
  );
}
