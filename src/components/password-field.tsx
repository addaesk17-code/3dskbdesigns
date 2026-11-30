"use client";

import { useEffect, useRef, useState } from "react";

/** A password input with an eye button that shows or hides what's typed. */
export function PasswordField({
  label,
  id = "password",
  ...input
}: { label: string } & Omit<React.InputHTMLAttributes<HTMLInputElement>, "type">) {
  const [show, setShow] = useState(false);
  const ref = useRef<HTMLInputElement>(null);
  // Hide again the moment the form is sent, so the browser never submits (or saves to
  // form history) a password field that is showing as plain text.
  useEffect(() => {
    const form = ref.current?.form;
    if (!form) return;
    const hide = () => {
      if (ref.current) ref.current.type = "password";
      setShow(false);
    };
    form.addEventListener("submit", hide, true);
    return () => form.removeEventListener("submit", hide, true);
  }, []);
  return (
    <div>
      <label htmlFor={id} className="label">{label}</label>
      <div className="relative">
        <input
          ref={ref}
          id={id}
          name="password"
          required
          {...input}
          type={show ? "text" : "password"}
          spellCheck={false}
          autoCorrect="off"
          autoCapitalize="off"
          className="field pr-12"
        />
        <button
          type="button"
          onClick={() => setShow((s) => !s)}
          aria-label={show ? "Hide password" : "Show password"}
          aria-pressed={show}
          aria-controls={id}
          className="absolute inset-y-0 right-0 grid w-12 place-items-center rounded-r-xl text-night/45 transition hover:text-night focus-visible:text-night focus-visible:outline-2 focus-visible:outline-brand"
        >
          <svg aria-hidden viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" />
            <circle cx="12" cy="12" r="3" />
            {show && <path d="M3 3l18 18" />}
          </svg>
        </button>
      </div>
    </div>
  );
}
