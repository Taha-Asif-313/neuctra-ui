import { MotionPreferenceProvider } from "@/components/patterns/MotionPreference";

// Sign-in, sign-up and password reset: full-screen pages without the site's
// navbar and footer (the URLs stay /login, /signup, /forgot-password).
export default function AuthGroupLayout({ children }) {
  return <MotionPreferenceProvider>{children}</MotionPreferenceProvider>;
}
