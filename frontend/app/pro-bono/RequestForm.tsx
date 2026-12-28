"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { useBrand } from "@/components/BrandContext";
import { PRO_BONO_ELIGIBLE, PRO_BONO_SERVICES } from "@/lib/pro-bono";

const FIELD = "mt-1 block w-full px-4 py-3 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-base text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-600";

/** Opens the visitor's own mail program with the request written out. The site
 *  has no outgoing mail service, so a form that claimed to send would lose requests. */
export default function RequestForm() {
  const { contactEmail } = useBrand();
  const from = useSearchParams().get("from");
  const [opened, setOpened] = useState(false);

  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const get = (k: string) => String(f.get(k) ?? "").trim();
    const body = [
      `Name: ${get("name")}`,
      `Organization: ${get("org")}`,
      `Type: ${get("type")}`,
      `Help with: ${get("service")}`,
      ...(from ? [`Tool used: ${from}`] : []),
      "",
      get("message"),
    ].join("\r\n");
    window.location.href = `mailto:${contactEmail}?subject=${encodeURIComponent(`Pro bono request: ${get("org")}`)}&body=${encodeURIComponent(body)}`;
    setOpened(true);
  }

  return (
    <form onSubmit={submit} className="space-y-5">
      <p className="leading-relaxed">
        This opens an email in your own mail program, ready to send. You can also write directly to{" "}
        <a href={`mailto:${contactEmail}`} className="font-bold text-emerald-800 dark:text-emerald-300 underline underline-offset-2 break-all">{contactEmail}</a>.
        Please leave out any patient information.
      </p>
      <div className="grid sm:grid-cols-2 gap-5">
        <label className="font-bold text-sm">Your name<input name="name" required autoComplete="name" className={FIELD} /></label>
        <label className="font-bold text-sm">Organization<input name="org" required autoComplete="organization" className={FIELD} /></label>
        <label className="font-bold text-sm">Type of organization
          <select name="type" required defaultValue="" className={FIELD}>
            <option value="" disabled>Choose one</option>
            {PRO_BONO_ELIGIBLE.map((o) => <option key={o}>{o}</option>)}
            <option>Other public or nonprofit organization</option>
          </select>
        </label>
        <label className="font-bold text-sm">Help with
          <select name="service" required defaultValue="" className={FIELD}>
            <option value="" disabled>Choose one</option>
            {PRO_BONO_SERVICES.map((s) => <option key={s.id}>{s.title}</option>)}
            <option>Not sure yet</option>
          </select>
        </label>
      </div>
      <label className="block font-bold text-sm">What are you working on, and when do you need it?
        <textarea name="message" required rows={5} maxLength={1500} className={FIELD} />
      </label>
      <button type="submit" className="px-6 py-3 rounded-lg bg-emerald-800 text-white font-bold hover:bg-emerald-900">Write the email</button>
      {opened && (
        <p role="status" className="leading-relaxed">
          Your mail program should now show the message. Press Send there to finish. If nothing opened, write to {contactEmail}.
        </p>
      )}
    </form>
  );
}
