import { NextResponse } from "next/server";

const recipient = "ayoub.dev.off@gmail.com";

const allowedTypes = new Set([
  "AI application",
  "Website",
  "SaaS platform",
  "Business automation",
  "MVP development",
  "Other",
]);

function failure(error: string, status: number) {
  return NextResponse.json({ error }, { status });
}

export async function POST(request: Request) {
  if (
    !request.headers
      .get("content-type")
      ?.toLowerCase()
      .includes("application/json")
  ) {
    return failure("Unsupported request format.", 415);
  }

  if (Number(request.headers.get("content-length")) > 32000) {
    return failure("The message is too large.", 413);
  }

  let body: Record<string, unknown>;

  try {
    const raw = await request.text();

    if (raw.length > 32000) {
      return failure("The message is too large.", 413);
    }

    const value: unknown = JSON.parse(raw);

    if (!value || typeof value !== "object" || Array.isArray(value)) {
      return failure("Invalid form data.", 400);
    }

    body = value as Record<string, unknown>;
  } catch {
    return failure("Invalid form data.", 400);
  }

  if (body.website) {
    return failure("Unable to accept this submission.", 400);
  }

  const clean = (value: unknown) =>
    typeof value === "string" ? value.trim() : "";

  const name = clean(body.name);
  const email = clean(body.email);
  const type = clean(body.type);
  const message = clean(body.message);

  if (name.length < 2 || name.length > 100 || /[\r\n]/.test(name)) {
    return failure("Please enter a valid name.", 400);
  }

  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return failure("Please enter a valid email address.", 400);
  }

  if (!allowedTypes.has(type)) {
    return failure("Please select a project type.", 400);
  }

  if (message.length < 20 || message.length > 5000) {
    return failure("Please describe your project in 20–5,000 characters.", 400);
  }

  const key = process.env.RESEND_API_KEY;
  const from = process.env.CONTACT_FROM;

  if (!key || !from) {
    return failure("The contact form is temporarily unavailable.", 503);
  }

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${key}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: [recipient],
        reply_to: email,
        subject: `AIDrops inquiry — ${type}`,
        text: [
          `Name: ${name}`,
          `Email: ${email}`,
          `Project type: ${type}`,
          "",
          message,
        ].join("\n"),
      }),
      signal: AbortSignal.timeout(10000),
    });

    if (!response.ok) {
      console.error("Contact delivery failed:", response.status);
      return failure("Your message could not be sent. Please try again.", 502);
    }

    const result = await response.json();

    if (!result.id) {
      return failure("Email confirmation was unavailable.", 502);
    }

    return NextResponse.json({ success: true });
  } catch {
    return failure("Email delivery is temporarily unavailable.", 503);
  }
}
