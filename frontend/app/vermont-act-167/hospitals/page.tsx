import { redirect } from "next/navigation";

// /vermont-act-167/hospitals had no page of its own, so the host served a raw
// "Index of" listing of build files there (site sweep, 2026-11-28). The full list
// of Vermont's 14 hospitals is the hospital profiles page.
export default function Act167HospitalsIndex() {
  redirect("/dashboard/vermont/hospitals");
}
