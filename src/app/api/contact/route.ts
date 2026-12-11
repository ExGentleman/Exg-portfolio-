import nodemailer from "nodemailer";

export const runtime = "nodejs";

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const configurationKeys = [
  "SMTP_HOST",
  "SMTP_USER",
  "SMTP_PASS",
  "MAIL_FROM",
  "MAIL_TO",
] as const;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export async function POST(request: Request) {
  let payload: unknown;

  try {
    payload = await request.json();
  } catch {
    return Response.json({ error: "Please submit a valid message." }, { status: 400 });
  }

  if (!isRecord(payload)) {
    return Response.json({ error: "Please submit a valid message." }, { status: 400 });
  }

  const { name, email, subject, message, website } = payload;

  if (typeof website === "string" && website.trim()) {
    return Response.json({ message: "Message sent." });
  }

  if (
    typeof name !== "string" ||
    typeof email !== "string" ||
    typeof subject !== "string" ||
    typeof message !== "string"
  ) {
    return Response.json({ error: "Please complete all required fields." }, { status: 400 });
  }

  const cleanName = name.trim().replace(/\s+/g, " ");
  const cleanEmail = email.trim();
  const cleanSubject = subject.trim().replace(/[\r\n]+/g, " ");
  const cleanMessage = message.trim();

  if (
    cleanName.length < 1 ||
    cleanName.length > 120 ||
    !emailPattern.test(cleanEmail) ||
    cleanEmail.length > 254 ||
    cleanSubject.length > 160 ||
    cleanMessage.length < 1 ||
    cleanMessage.length > 5000
  ) {
    return Response.json({ error: "Please check your details and try again." }, { status: 400 });
  }

  const missingSettings = configurationKeys.filter((key) => !process.env[key]?.trim());
  const smtpPort = Number(process.env.SMTP_PORT || 587);

  if (
    missingSettings.length > 0 ||
    !Number.isInteger(smtpPort) ||
    smtpPort < 1 ||
    smtpPort > 65535
  ) {
    console.error("Contact email is not configured.", missingSettings);
    return Response.json(
      { error: "Email service is not configured. Please contact us by email." },
      { status: 503 },
    );
  }

  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: smtpPort,
    secure: process.env.SMTP_SECURE === "true",
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });

  try {
    await transporter.sendMail({
      from: process.env.MAIL_FROM,
      to: process.env.MAIL_TO,
      replyTo: { name: cleanName, address: cleanEmail },
      subject: `Portfolio enquiry: ${cleanSubject || "No subject"}`,
      text: [
        `Name: ${cleanName}`,
        `Email: ${cleanEmail}`,
        `Subject: ${cleanSubject || "No subject"}`,
        "",
        cleanMessage,
      ].join("\n"),
    });

    return Response.json({ message: "Message sent." });
  } catch (error) {
    console.error("Contact email delivery failed:", error);
    return Response.json(
      { error: "We couldn't send your message. Please try again later." },
      { status: 500 },
    );
  }
}
