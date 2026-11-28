// Supabase auth errors in words a person can act on. The raw "email rate limit
// exceeded" is Supabase's mail quota for the WHOLE site, not something the person did.
export function friendlyAuthError(message: string): string {
  const m = message.toLowerCase();
  if (m.includes("rate limit") || m.includes("too many requests") || m.includes("for security purposes"))
    return "We couldn't send the email just now because too many emails were sent recently. Please try again in a few minutes. If it keeps happening, write to us from the Contact page.";
  if (m.includes("error sending"))
    return "We couldn't send the email right now. Please try again in a few minutes. If it keeps happening, write to us from the Contact page.";
  if (m.includes("already registered") || m.includes("already been registered"))
    return "An account with this email already exists. Sign in, or use “Forgot password?” to set a new password.";
  return message;
}
