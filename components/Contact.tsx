"use client";

import { useState, type FormEvent } from "react";
import { ArrowUpRight, Check, LoaderCircle, Send } from "lucide-react";

import { Reveal } from "./Experience";

const social = [
  {
    name: "LinkedIn",
    url: "https://linkedin.com/in/as-developers-b882a5309",
  },
  {
    name: "GitHub",
    url: "https://github.com/ayoubsdk2",
  },
  {
    name: "X / Twitter",
    url: "https://x.com/buildwithme_ai",
  },
];

const email = "ayoub.dev.off@gmail.com";

export default function Contact() {
  const [status, setStatus] = useState<
    "idle" | "loading" | "success" | "error"
  >("idle");

  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (status === "loading") return;

    const form = event.currentTarget;
    const data = Object.fromEntries(new FormData(form));

    setStatus("loading");
    setError("");

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        signal: AbortSignal.timeout(15000),
      });

      const result = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(result.error || "Unable to send your message.");
      }

      setStatus("success");
      form.reset();
    } catch (error) {
      setStatus("error");
      setError(
        error instanceof Error
          ? error.message
          : "Connection error. Please try again."
      );
    }
  }

  return (
    <section id="contact" className="contact">
      <div className="container-main section">
        <div className="section-kicker">
          <span>06 / Contact</span>
          <span>Open to new projects</span>
        </div>

        <Reveal>
          <h2>
            Have an idea?
            <br />
            <em>Let&apos;s make it real.</em>
          </h2>
        </Reveal>

        <div className="contact-grid">
          <div className="contact-info">
            <p>
              Tell me what you&apos;re working on, what you need, and where you
              want to take it.
            </p>

            <a className="email" href={`mailto:${email}`}>
              {email}
              <ArrowUpRight size={23} />
            </a>

            <div className="socials">
              {social.map((item) => (
                <a
                  key={item.name}
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {item.name}
                  <ArrowUpRight size={15} />
                </a>
              ))}
            </div>
          </div>

          <form
            className="contact-form"
            onSubmit={submit}
            aria-busy={status === "loading"}
          >
            <div className="form-pair">
              <label>
                Your name
                <input
                  type="text"
                  name="name"
                  autoComplete="name"
                  placeholder="Full name"
                  minLength={2}
                  maxLength={100}
                  required
                />
              </label>

              <label>
                Email address
                <input
                  type="email"
                  name="email"
                  autoComplete="email"
                  placeholder="you@company.com"
                  maxLength={254}
                  required
                />
              </label>
            </div>

            <label>
              Project type
              <select name="type" required defaultValue="">
                <option value="" disabled>
                  Select a project type
                </option>
                <option>AI application</option>
                <option>Website</option>
                <option>SaaS platform</option>
                <option>Business automation</option>
                <option>MVP development</option>
                <option>Other</option>
              </select>
            </label>

            <label>
              Project description
              <textarea
                name="message"
                rows={5}
                required
                minLength={20}
                maxLength={5000}
                placeholder="What are you hoping to build?"
              />
            </label>

            <div className="honeypot" aria-hidden="true">
              <input
                name="website"
                tabIndex={-1}
                autoComplete="off"
                aria-label="Leave this field empty"
              />
            </div>

            <button
              type="submit"
              className="button primary"
              disabled={status === "loading"}
            >
              {status === "loading" ? (
                <>
                  Sending
                  <LoaderCircle size={19} className="animate-spin" />
                </>
              ) : (
                <>
                  Send message
                  <Send size={18} />
                </>
              )}
            </button>

            <div aria-live="polite">
              {status === "success" && (
                <p className="success">
                  <Check size={18} />
                  Message sent. Thank you for getting in touch.
                </p>
              )}

              {status === "error" && (
                <p className="form-error" role="alert">
                  {error} <a href={`mailto:${email}`}>Email me directly.</a>
                </p>
              )}
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}
