import { useId } from 'react';
import { logoFor } from '../utils/logos';

export type PinStatus = 'full' | 'partial' | 'none';

const shape =
  'M51.8367 24.3682C51.8367 36.5008 34.222 57.9963 29.8183 57.9963C25.4147 57.9963 7.8 36.5008 7.8 24.3682C7.8 12.2355 17.658 2.4 29.8183 2.4C41.9787 2.4 51.8367 12.2355 51.8367 24.3682Z';

type Props = { name: string; url: string; status: PinStatus; size?: number };

export default function Pin({ name, url, status, size = 60 }: Props) {
  const id = useId();
  const gradient = `${id}-gradient`;
  const half = `${id}-half`;
  const clip = `${id}-clip`;
  const logo = logoFor(url);
  const [from, to] = status === 'none' ? ['#FF8934', '#C92C6E'] : ['#34FF91', '#2CC974'];

  return (
    <svg width={size} height={size} viewBox="0 0 60 60" aria-hidden="true">
      <defs>
        <radialGradient
          id={gradient}
          cx="0"
          cy="0"
          r="1"
          gradientUnits="userSpaceOnUse"
          gradientTransform="translate(7.8 7.0789) rotate(36.2063) scale(71.2892 56.4667)"
        >
          <stop stopColor={from} />
          <stop offset="1" stopColor={to} />
        </radialGradient>
        <clipPath id={half}>
          <rect width="30" height="60" />
        </clipPath>
        <clipPath id={clip}>
          <rect x="22" y="17" width="16" height="16" rx="2" />
        </clipPath>
      </defs>
      {status === 'partial' && <path d={shape} fill="#C3CAD7" />}
      <path d={shape} fill={`url(#${gradient})`} clipPath={status === 'partial' ? `url(#${half})` : undefined} />
      <circle cx="30" cy="25" r="14" fill="white" />
      {logo ? (
        <image href={logo} x="22" y="17" width="16" height="16" clipPath={`url(#${clip})`} />
      ) : (
        <text x="30" y="30" textAnchor="middle" fontSize="14" fontWeight="700" fill="#1a1a1a">
          {name.charAt(0)}
        </text>
      )}
    </svg>
  );
}
