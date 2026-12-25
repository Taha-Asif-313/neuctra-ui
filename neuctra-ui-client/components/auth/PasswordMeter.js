// A light strength hint while choosing a password. The server only requires 8+ characters;
// this nudges toward better ones without blocking.
const LEVELS = [
  { label: "Too short", tone: "bg-destructive" },
  { label: "Weak", tone: "bg-destructive" },
  { label: "Okay", tone: "bg-warning" },
  { label: "Good", tone: "bg-primary" },
  { label: "Strong", tone: "bg-success" },
];

export function passwordScore(value = "") {
  if (value.length < 8) return 0;
  let score = 1;
  if (value.length >= 12) score++;
  if (/[a-z]/.test(value) && /[A-Z]/.test(value)) score++;
  if (/\d/.test(value) && /[^A-Za-z0-9]/.test(value)) score++;
  return Math.min(score, 4);
}

export default function PasswordMeter({ value }) {
  if (!value) return null;
  const score = passwordScore(value);
  const level = LEVELS[score];
  return (
    <div className="mt-2 flex items-center gap-3" aria-live="polite">
      <div className="grid flex-1 grid-cols-4 gap-1" aria-hidden="true">
        {[1, 2, 3, 4].map((step) => (
          <span key={step} className={`h-1 rounded-full transition-colors duration-300 ${score >= step ? level.tone : "bg-muted"}`} />
        ))}
      </div>
      <span className="w-16 text-right text-xs text-muted-foreground">{level.label}</span>
    </div>
  );
}
