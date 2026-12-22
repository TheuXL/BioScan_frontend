interface EnsoOptionButtonProps {
  active: boolean;
  label: string;
  onClick: () => void;
}

export function EnsoOptionButton({ active, label, onClick }: EnsoOptionButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`rounded px-2 py-1 text-xs transition-colors border ${
        active
          ? 'bg-secondary-container/20 text-secondary-container border-secondary-container/40'
          : 'text-on-surface-variant border-white/10 hover:text-secondary'
      }`}
    >
      {label}
    </button>
  );
}
