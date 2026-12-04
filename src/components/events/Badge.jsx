const variants = {
  "selling-fast": { label: "SELLING FAST", className: "bg-plum text-canvas" },
  free: { label: "FREE", className: "bg-sand text-plum" },
  "sold-out": { label: "SOLD OUT", className: "bg-mist/60 text-plum" },
  "new-hot-topic": { label: "NEW HOT TOPIC", className: "bg-brand text-white" },
};

export default function Badge({ variant, className = "" }) {
  const badge = variants[variant];
  if (!badge) return null;

  return (
    <span className={`inline-flex items-center rounded-full px-3 py-1.5 text-[10px] font-bold tracking-[.1em] ${badge.className} ${className}`}>
      {badge.label}
    </span>
  );
}
