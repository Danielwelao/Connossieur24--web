import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const MAX_EMAIL_LENGTH = 254;
const MAX_NAME_LENGTH = 80;
const ALLOWED_SOURCES = new Set([
  "newsletter",
  "footer",
  "waitlist",
  "programme",
]);

interface SubscribePayload {
  email?: unknown;
  firstName?: unknown;
  source?: unknown;
}

export async function POST(req: Request) {
  let body: SubscribePayload;

  try {
    const parsed: unknown = await req.json();
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return NextResponse.json(
        { error: "Invalid request payload." },
        { status: 400 }
      );
    }
    body = parsed as SubscribePayload;
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON payload." },
      { status: 400 }
    );
  }

  const rawEmail = typeof body.email === "string" ? body.email : "";
  const normalizedEmail = rawEmail.trim().toLowerCase();

  if (
    !normalizedEmail ||
    normalizedEmail.length > MAX_EMAIL_LENGTH ||
    !EMAIL_PATTERN.test(normalizedEmail)
  ) {
    return NextResponse.json(
      {
        error:
          "Enter a valid email address, for example name@example.com.",
      },
      { status: 400 }
    );
  }

  const rawFirstName =
    typeof body.firstName === "string"
      ? body.firstName.trim().slice(0, MAX_NAME_LENGTH)
      : "";

  const rawSource =
    typeof body.source === "string" ? body.source.trim().toLowerCase() : "";
  const finalSource = ALLOWED_SOURCES.has(rawSource)
    ? rawSource
    : "newsletter";

  try {
    const existingSubscriber = await prisma.subscriber.findUnique({
      where: { email: normalizedEmail },
    });

    if (existingSubscriber) {
      return NextResponse.json(
        { error: "Looks like this email is already subscribed." },
        { status: 409 }
      );
    }

    const newSubscriber = await prisma.subscriber.create({
      data: {
        email: normalizedEmail,
        source: finalSource,
      },
    });

    let successMessage: string;
    if (finalSource === "programme") {
      successMessage = rawFirstName
        ? `You're in, ${rawFirstName}. Your first lesson will arrive when your cohort opens.`
        : "You're in. Your first lesson will arrive when your cohort opens.";
    } else if (finalSource === "waitlist") {
      successMessage =
        "You're on the waitlist! We'll email you as soon as we open up access.";
    } else {
      successMessage =
        "Thanks for subscribing! We'll send the latest security tips straight to your inbox.";
    }

    return NextResponse.json(
      {
        success: successMessage,
        subscriber: newSubscriber,
      },
      { status: 201 }
    );
  } catch (error: unknown) {
    const prismaErrorCode =
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      typeof (error as { code?: unknown }).code === "string"
        ? (error as { code: string }).code
        : null;

    if (prismaErrorCode === "P2002") {
      return NextResponse.json(
        { error: "Looks like this email is already subscribed." },
        { status: 409 }
      );
    }

    console.error("Subscription error:", error);
    return NextResponse.json(
      { error: "Something went wrong. Please try again later." },
      { status: 500 }
    );
  }
}