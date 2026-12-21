import { ExternalLink } from 'lucide-react';

export function EnsoExternalLink({ href, label }: { href: string; label: string }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className="flex items-center gap-1 text-[11px] text-outline hover:text-secondary transition-colors"
    >
      {label}
      <ExternalLink className="w-3 h-3 shrink-0" aria-hidden />
    </a>
  );
}
