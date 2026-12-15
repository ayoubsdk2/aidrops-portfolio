import * as icons from "simple-icons";

const groups = [
  {
    label: "01 / Interface",
    items: [
      ["Next.js", "siNextdotjs", "Application framework"],
      ["React", "siReact", "Interactive interfaces"],
      ["TypeScript", "siTypescript", "Type-safe engineering"],
      ["JavaScript", "siJavascript", "Web development"],
      ["Tailwind CSS", "siTailwindcss", "Design systems"],
    ],
  },
  {
    label: "02 / Infrastructure",
    items: [
      ["Supabase", "siSupabase", "Backend and authentication"],
      ["PostgreSQL", "siPostgresql", "Relational data"],
      ["Stripe", "siStripe", "Payment infrastructure"],
      ["Git", "siGit", "Version control"],
      ["Vercel", "siVercel", "Deployment"],
    ],
  },
  {
    label: "03 / Intelligence",
    items: [
      ["OpenAI", "siOpenai", "Language model integration"],
      ["Claude", "siClaude", "Reasoning and generation"],
      ["n8n", "siN8n", "Workflow orchestration"],
    ],
  },
];

const library = icons as unknown as Record<string, { path: string } | undefined>;

export default function Technology() {
  return (
    <section id="stack" className="section container-main tech-section">
      <div className="section-kicker">
        <span>04 / Technology</span>
        <span>The working toolkit</span>
      </div>

      <h2>
        Tools with
        <br />
        <em>purpose.</em>
      </h2>

      <div className="tech-list">
        {groups.map((group) => (
          <div className="tech-group" key={group.label}>
            <span className="mono">{group.label}</span>

            <div className="tech-items">
              {group.items.map(([name, key, description]) => {
                const icon = library[key];

                return (
                  <div className="tech-item" key={name}>
                    {icon ? (
                      <svg
                        aria-hidden="true"
                        viewBox="0 0 24 24"
                        width="25"
                        height="25"
                        fill="currentColor"
                      >
                        <path d={icon.path} />
                      </svg>
                    ) : (
                      <span className="tech-monogram" aria-hidden="true">
                        {name.slice(0, 2)}
                      </span>
                    )}

                    <span>{name}</span>

                    <small>{description}</small>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
