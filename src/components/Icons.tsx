export function ArrowRightIcon({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
      className={className}
      style={{
        width: '1.05em',
        height: '1.05em',
        display: 'inline-block',
        verticalAlign: '-0.17em',
      }}
    >
      <path
        d="M2 8h11M9 4l4 4-4 4"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="square"
      />
    </svg>
  );
}

export function ArrowDownIcon({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
      className={className}
      style={{
        width: '1.05em',
        height: '1.05em',
        display: 'inline-block',
        verticalAlign: '-0.17em',
      }}
    >
      <path
        d="M8 2v11M4 9l4 4 4-4"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="square"
      />
    </svg>
  );
}

/** 8x8 crisp pixel-art CRT screen face icon matching the PHOSPHOR about statement */
export function PixelFaceIcon() {
  return (
    <svg
      viewBox="0 0 8 8"
      aria-hidden="true"
      style={{
        width: '0.78em',
        height: '0.78em',
        display: 'inline-block',
        margin: '0 0.08em',
        verticalAlign: '-0.06em',
        imageRendering: 'pixelated',
      }}
    >
      <path
        fill="#ffb36b"
        d="M0 0h8v1H0zM0 7h8v1H0zM0 1h1v6H0zM7 1h1v6H7zM2 2h1v2H2zM5 2h1v2H5zM2 5h4v1H2z"
      />
    </svg>
  );
}
