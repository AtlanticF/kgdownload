export default function StatusDot({ label, muted = false }) {
  return (
    <span className="inline-flex items-center gap-2 text-xs text-muted">
      <span
        className={`breath h-1.5 w-1.5 rounded-full ${muted ? 'bg-muted' : 'bg-accent'}`}
        aria-hidden="true"
      />
      {label}
    </span>
  );
}
