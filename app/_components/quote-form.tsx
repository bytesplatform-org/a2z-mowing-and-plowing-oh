"use client";

import { useId, useRef, useState } from "react";
import { BIZ, LINKS } from "../_lib/site";
import { ArrowUpRight, Check, ServiceIcon } from "./ui";

const NEEDS = [
  { id: "mowing", label: "Mowing", icon: "mower" },
  { id: "landscaping", label: "Mulch & landscaping", icon: "mulch" },
  { id: "cleanup", label: "Yard cleanup", icon: "leaf" },
  { id: "plowing", label: "Snow plowing", icon: "plow" },
  { id: "salting", label: "Salting", icon: "salt" },
] as const;

type Status = "idle" | "sending" | "sent";

const field =
  "block w-full rounded-2xl bg-white px-4 text-[16px] text-coal ring-1 ring-coal/12 transition-shadow outline-none placeholder:text-coal/35 focus:ring-2 focus:ring-red aria-[invalid=true]:ring-2 aria-[invalid=true]:ring-red/70";

/**
 * Native quote form in the site's own style. It is a front-end mock for now:
 * it validates and shows a confirmation but does not send the request anywhere
 * yet. Wire `send` to the client's CRM (or an API route) before launch.
 */
export function QuoteForm() {
  const uid = useId();
  const [status, setStatus] = useState<Status>("idle");
  const [needs, setNeeds] = useState<string[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [name, setName] = useState("");
  // the confirmation keeps the form's height, so nothing below it shifts and
  // the scroll-driven sections further down stay lined up
  const formRef = useRef<HTMLFormElement>(null);
  const [height, setHeight] = useState<number>();

  const toggle = (id: string) => setNeeds((n) => (n.includes(id) ? n.filter((x) => x !== id) : [...n, id]));

  async function send(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const next: Record<string, string> = {};
    const fullName = String(data.get("name") ?? "").trim();
    const phone = String(data.get("phone") ?? "").replace(/\D/g, "");
    if (!fullName) next.name = "Tell us who to ask for.";
    if (phone.length < 10) next.phone = "Enter a 10-digit phone number.";
    if (!String(data.get("message") ?? "").trim()) next.message = "A line or two about the job helps us quote it.";
    if (!data.get("consent")) next.consent = "Please agree so we can text you back.";
    setErrors(next);
    if (Object.keys(next).length) {
      document.getElementById(`${uid}-${Object.keys(next)[0]}`)?.focus();
      return;
    }
    setName(fullName.split(" ")[0]);
    setHeight(formRef.current?.offsetHeight);
    setStatus("sending");
    // mock: no request is made yet
    await new Promise((r) => setTimeout(r, 900));
    setStatus("sent");
  }

  if (status === "sent") {
    return (
      <div className="flex flex-col items-start justify-center rounded-[30px] bg-paper p-8 text-coal shadow-[0_30px_80px_-30px_rgba(0,0,0,.6)] sm:p-12" style={{ minHeight: height }} role="status">
        <span className="grid size-14 place-items-center rounded-full bg-red text-bone">
          <Check className="size-7" />
        </span>
        <p className="display mt-8 text-[clamp(2.4rem,4vw,3.6rem)]">Thanks{name ? `, ${name}` : ""}.</p>
        <p className="mt-4 max-w-sm text-[17px] leading-snug text-coal/70">
          Alec or Zach will text you back, usually the same day. If it&apos;s urgent, call {BIZ.phone}.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <a href={LINKS.phone} className="inline-flex h-12 items-center rounded-full bg-coal px-6 text-sm font-medium text-bone">
            Call {BIZ.phone}
          </a>
          <button
            type="button"
            onClick={() => {
              setStatus("idle");
              setNeeds([]);
            }}
            className="inline-flex h-12 items-center rounded-full px-6 text-sm font-medium ring-1 ring-coal/15 hover:bg-coal/5"
          >
            Send another
          </button>
        </div>
      </div>
    );
  }

  const err = (k: string) =>
    errors[k] ? (
      <p id={`${uid}-${k}-err`} className="mt-2 text-[13px] text-red">
        {errors[k]}
      </p>
    ) : null;
  const a11y = (k: string) => ({ id: `${uid}-${k}`, "aria-invalid": !!errors[k], "aria-describedby": errors[k] ? `${uid}-${k}-err` : undefined });

  return (
    <form ref={formRef} onSubmit={send} noValidate className="rounded-[30px] bg-paper p-6 text-coal shadow-[0_30px_80px_-30px_rgba(0,0,0,.6)] sm:p-10">
      <div className="flex items-end justify-between gap-4">
        <p className="display text-[clamp(2rem,3.4vw,3rem)]">Free quote</p>
        <p className="eyebrow pb-2 text-coal/45">Takes a minute</p>
      </div>

      <div className="mt-8 grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor={`${uid}-name`} className="text-sm font-medium">
            Full name
          </label>
          <input {...a11y("name")} name="name" autoComplete="name" placeholder="John Smith" className={`${field} mt-2 h-13`} />
          {err("name")}
        </div>
        <div>
          <label htmlFor={`${uid}-phone`} className="text-sm font-medium">
            Phone
          </label>
          <input {...a11y("phone")} name="phone" type="tel" inputMode="tel" autoComplete="tel" placeholder="(740) 555-1234" className={`${field} mt-2 h-13`} />
          {err("phone")}
        </div>
        <div className="sm:col-span-2">
          <label htmlFor={`${uid}-address`} className="text-sm font-medium">
            Property address <span className="font-normal text-coal/45">(optional)</span>
          </label>
          <input id={`${uid}-address`} name="address" autoComplete="street-address" placeholder="Street, town" className={`${field} mt-2 h-13`} />
        </div>
      </div>

      <fieldset className="mt-6">
        <legend className="text-sm font-medium">What do you need?</legend>
        <div className="mt-3 flex flex-wrap gap-2">
          {NEEDS.map((n) => {
            const on = needs.includes(n.id);
            return (
              <button
                key={n.id}
                type="button"
                aria-pressed={on}
                onClick={() => toggle(n.id)}
                className={`inline-flex h-10 items-center gap-2 rounded-full px-4 text-sm font-medium transition-colors duration-300 ${on ? "bg-coal text-bone" : "bg-white text-coal ring-1 ring-coal/12 hover:ring-coal/30"}`}
              >
                <ServiceIcon name={n.icon} className={`size-4 ${on ? "text-flare" : "text-coal/60"}`} />
                {n.label}
              </button>
            );
          })}
        </div>
        <input type="hidden" name="needs" value={needs.join(",")} />
      </fieldset>

      <div className="mt-6">
        <label htmlFor={`${uid}-message`} className="text-sm font-medium">
          About the job
        </label>
        <textarea {...a11y("message")} name="message" rows={4} placeholder="Weekly mowing for a corner lot, plus plowing this winter…" className={`${field} mt-2 resize-none py-3`} />
        {err("message")}
      </div>

      <label className="mt-6 flex cursor-pointer items-start gap-3 text-[13px] leading-snug text-coal/70">
        <input {...a11y("consent")} name="consent" type="checkbox" className="mt-0.5 size-5 shrink-0 accent-red" />
        <span>I agree to the terms provided by the company. By providing my phone number, I agree to receive text messages from the business.</span>
      </label>
      {err("consent")}

      <button
        type="submit"
        disabled={status === "sending"}
        data-magnetic
        className="group mt-8 flex h-14 w-full items-center justify-between rounded-full bg-red pr-2 pl-6 text-[15px] font-medium text-bone transition-opacity disabled:opacity-70"
      >
        {status === "sending" ? "Sending…" : "Send my request"}
        <span className="grid size-10 place-items-center rounded-full bg-coal text-flare transition-transform duration-500 group-hover:rotate-45">
          <ArrowUpRight className="size-5" />
        </span>
      </button>
    </form>
  );
}
