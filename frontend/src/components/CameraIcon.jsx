// simple outline camera, it takes the text colour around it (currentColor)
function CameraIcon({ size = 26 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="7.5" cy="6.5" r="3" />
      <circle cx="13.5" cy="6.5" r="3" />
      <rect x="3" y="9.5" width="14" height="9.5" rx="2.2" />
      <rect x="6" y="12.2" width="8" height="4.2" rx="0.6" />
      <path d="M17 13.2 L21.5 10.5 V18 L17 15.3" />
    </svg>
  );
}

export default CameraIcon;