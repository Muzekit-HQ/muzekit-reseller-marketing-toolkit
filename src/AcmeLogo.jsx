// The invented supplier's wordmark. Replace with your own logo.
export default function AcmeLogo({ height = 30 }) {
  return (
    <svg height={height} viewBox="0 0 214 32" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Acme Workwear">
      <rect width="32" height="32" rx="9" fill="#3B6EF5" />
      <path d="M9 22l7-13 7 13h-4l-3-6-3 6z" fill="#fff" />
      <text x="42" y="22.5" fontFamily="Poppins, Arial, sans-serif" fontSize="18" fontWeight="700" fill="#111827">
        Acme Workwear
      </text>
    </svg>
  );
}
