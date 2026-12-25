/** Centered panel shared by the sign-in, sign-up and password reset pages. */
export default function AuthPanel({ title, subtitle, children, footer }) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-4 pb-16 pt-28 text-foreground">
      <div className="w-full max-w-md">
        <h1 className="text-3xl font-semibold tracking-tight">{title}</h1>
        {subtitle && <p className="mt-3 text-base leading-7 text-secondary">{subtitle}</p>}
        <div className="mt-8 rounded-2xl border border-border bg-background p-6 sm:p-8">{children}</div>
        {footer && <div className="mt-6 text-center text-sm text-secondary">{footer}</div>}
      </div>
    </main>
  );
}
