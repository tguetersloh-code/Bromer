type AvatarProps = {
  active?: boolean;
};

export function DadAvatar({ active = false }: AvatarProps) {
  return (
    <svg viewBox="0 0 88 96" className="h-[4.6rem] w-[4.2rem]" aria-hidden="true">
      <ellipse cx="44" cy="90" rx="28" ry="5" fill="#111318" opacity="0.12" />
      <path
        d="M16 78c2-16 12-24 28-24s26 8 28 24c-8 8-48 8-56 0Z"
        fill="#7DD3FC"
        stroke="#111318"
        strokeWidth="2.5"
      />
      <path d="M30 62h28l-4 10H34l-4-10Z" fill="#BAE6FD" stroke="#111318" strokeWidth="2" />
      <circle cx="44" cy="40" r="22" fill="#7DD3FC" stroke="#111318" strokeWidth="2.5" />
      <path d="M24 30c4-14 36-14 40 0" fill="#38BDF8" stroke="#111318" strokeWidth="2" />
      <rect x="24" y="36" width="16" height="11" rx="3" fill="none" stroke="#F8FAFC" strokeWidth="2.4" />
      <rect x="48" y="36" width="16" height="11" rx="3" fill="none" stroke="#F8FAFC" strokeWidth="2.4" />
      <path d="M40 41h8" stroke="#F8FAFC" strokeWidth="2.4" />
      <circle cx="32" cy="41.5" r="1.6" fill="#111318" />
      <circle cx="56" cy="41.5" r="1.6" fill="#111318" />
      {active ? <circle cx="44" cy="40" r="30" fill="none" stroke="#1D4ED8" strokeWidth="3" /> : null}
    </svg>
  );
}

export function TeenAvatar({ active = false }: AvatarProps) {
  return (
    <svg viewBox="0 0 88 96" className="h-[4.6rem] w-[4.2rem]" aria-hidden="true">
      <ellipse cx="44" cy="90" rx="28" ry="5" fill="#111318" opacity="0.12" />
      <path
        d="M16 78c2-16 12-24 28-24s26 8 28 24c-8 8-48 8-56 0Z"
        fill="#FB923C"
        stroke="#111318"
        strokeWidth="2.5"
      />
      <circle cx="44" cy="46" r="20" fill="#FDBA74" stroke="#111318" strokeWidth="2.5" />
      <path
        d="M22 40c0-16 10-26 22-26 14 0 24 10 24 24 0 4-3 6-6 4-2 6-8 8-12 4-4 5-12 4-16-2-4 2-8 0-12-4Z"
        fill="#C4B5FD"
        stroke="#111318"
        strokeWidth="2.5"
      />
      <circle cx="36" cy="48" r="1.7" fill="#111318" />
      <circle cx="52" cy="48" r="1.7" fill="#111318" />
      {active ? <circle cx="44" cy="46" r="30" fill="none" stroke="#C2410C" strokeWidth="3" /> : null}
    </svg>
  );
}
