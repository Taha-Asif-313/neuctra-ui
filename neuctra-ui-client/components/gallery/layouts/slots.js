/** A labelled empty area. Replace each Slot with your own content. */
export default function Slot({ name, note, className = "" }) {
  return (
    <div className={`flex min-h-36 flex-col justify-end rounded-xl border border-dashed border-primary/50 bg-primary/5 p-5 ${className}`}>
      <p className="font-medium text-foreground">{name}</p>
      {note && <p className="mt-1 text-sm text-secondary">{note}</p>}
    </div>
  );
}
