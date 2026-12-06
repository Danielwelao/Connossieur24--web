"use client";

import { FormEvent, useRef, useState } from "react";
import styles from "./AudienceAndClosing.module.css";

type FormStatus = "idle" | "loading" | "success" | "error";
type InvalidField = "fn" | "em" | null;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export default function JoinForm() {
  const [firstName, setFirstName] = useState("");
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<FormStatus>("idle");
  const [message, setMessage] = useState("");
  const [invalidField, setInvalidField] = useState<InvalidField>(null);

  const firstNameRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);

  const clearFeedback = () => {
    if (status !== "idle") {
      setStatus("idle");
      setMessage("");
    }
    if (invalidField !== null) {
      setInvalidField(null);
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (status === "loading") return;

    const trimmedName = firstName.trim();
    const trimmedEmail = email.trim();

    if (!trimmedName) {
      setStatus("error");
      setInvalidField("fn");
      setMessage("Enter your first name.");
      firstNameRef.current?.focus();
      return;
    }

    if (!EMAIL_PATTERN.test(trimmedEmail)) {
      setStatus("error");
      setInvalidField("em");
      setMessage(
        "Enter a valid email address, for example name@example.com."
      );
      emailRef.current?.focus();
      return;
    }

    setStatus("loading");
    setInvalidField(null);
    setMessage("");

    try {
      const response = await fetch("/api/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          firstName: trimmedName,
          email: trimmedEmail,
          source: "programme",
        }),
      });

      const data: { success?: string; error?: string } = await response
        .json()
        .catch(() => ({}));

      if (!response.ok) {
        setStatus("error");
        setMessage(
          data.error || "Could not complete your sign-up. Please try again."
        );
        if (response.status === 400 || response.status === 409) {
          setInvalidField("em");
          emailRef.current?.focus();
        }
        return;
      }

      setStatus("success");
      setMessage(
        data.success ||
          "You're in. Your first lesson will arrive when your cohort opens."
      );
      setFirstName("");
      setEmail("");
    } catch {
      setStatus("error");
      setMessage(
        "Could not reach the server. Check your connection and try again."
      );
    }
  };

  const isLoading = status === "loading";

  return (
    <form
      className={styles.form}
      id="form"
      onSubmit={handleSubmit}
      noValidate
      aria-busy={isLoading}
      data-c24-rv=""
    >
      <div>
        <label htmlFor="fn">First name</label>
        <input
          ref={firstNameRef}
          id="fn"
          name="fn"
          type="text"
          autoComplete="given-name"
          maxLength={80}
          disabled={isLoading}
          aria-invalid={invalidField === "fn" || undefined}
          value={firstName}
          onChange={(event) => {
            setFirstName(event.target.value);
            clearFeedback();
          }}
        />
      </div>

      <div>
        <label htmlFor="em">Email address</label>
        <input
          ref={emailRef}
          id="em"
          name="em"
          type="email"
          autoComplete="email"
          inputMode="email"
          maxLength={254}
          disabled={isLoading}
          aria-invalid={invalidField === "em" || undefined}
          value={email}
          onChange={(event) => {
            setEmail(event.target.value);
            clearFeedback();
          }}
        />
      </div>

      <button
        className={`c24-btn ${styles.formSubmit}`}
        type="submit"
        disabled={isLoading}
      >
        {isLoading ? "Joining..." : "Join the programme"}
      </button>

      <p
        className={`${styles.msg} ${
          status === "error"
            ? styles.msgErr
            : status === "success"
              ? styles.msgOk
              : ""
        }`}
        id="msg"
        role="status"
        aria-live="polite"
      >
        {message}
      </p>
    </form>
  );
}