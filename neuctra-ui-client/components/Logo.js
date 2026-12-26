// The Neuctra mark, cropped to its edges so it lines up with the text beside it.
// Letters follow the text colour and the dot follows the theme's primary.
// public/logo.png and public/favicon.svg hold the same shapes for places that need a file.
export default function Logo({ className = "h-4" }) {
  return (
    <svg viewBox="8 367 1266 564" fill="currentColor" aria-hidden="true" className={`w-auto shrink-0 overflow-visible ${className}`}>
      <path d="M8 367H135L542 740V367H678V931H552L143 557.5V931H8Z" />
      <path d="M695 367H1115C1201 430 1274 530 1274 640V931H1052V547H695Z" />
      <path d="M695 692H1036V931H695Z" />
      <circle cx="452" cy="460" r="58" className="fill-primary" />
    </svg>
  );
}
