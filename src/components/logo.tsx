type Props = { className?: string; title?: string };

function a11y(title?: string) {
  return title ? { role: "img" as const, "aria-label": title } : { "aria-hidden": true as const };
}

export function Mark({ className, title }: Props) {
  return (
    <svg className={className} viewBox="0 0 64 64" focusable="false" {...a11y(title)}>
      <rect width="64" height="64" rx="14" fill="#00756b" />
      <g transform="scale(0.84)">
      <path d="M23.052 12.095L31.967 12.095L31.967 26.952L55.738 26.952L55.738 64.095L46.824 64.095L46.824 35.867L31.967 35.867L31.967 52.952A2.229 2.229 0 0 0 34.195 55.181L38.652 55.181L38.652 64.095L34.195 64.095A11.143 11.143 0 0 1 23.052 52.952L23.052 35.867L19.338 35.867L19.338 26.952L23.052 26.952Z" fill="#fbf3e2" />
      <rect x="45.71" y="12.095" width="11.143" height="11.143" rx="1.634" fill="#ff5f4a" />
      </g>
    </svg>
  );
}

export function Wordmark({ className, title }: Props) {
  return (
    <svg className={className} viewBox="0 0 121.086 66.857" focusable="false" {...a11y(title)}>
      <path d="M3.714 0L12.629 0L12.629 14.857L36.4 14.857L36.4 52L27.486 52L27.486 23.771L12.629 23.771L12.629 40.857A2.229 2.229 0 0 0 14.857 43.086L19.314 43.086L19.314 52L14.857 52A11.143 11.143 0 0 1 3.714 40.857L3.714 23.771L0 23.771L0 14.857L3.714 14.857Z" fill="#00756b" />
      <rect x="26.371" y="0" width="11.143" height="11.143" rx="1.634" fill="#ff5f4a" />
      <path d="M45.686 0L54.6 0L54.6 14.857L78.371 14.857L78.371 52L69.457 52L69.457 23.771L54.6 23.771L54.6 40.857A2.229 2.229 0 0 0 56.829 43.086L61.286 43.086L61.286 52L56.829 52A11.143 11.143 0 0 1 45.686 40.857L45.686 23.771L41.971 23.771L41.971 14.857L45.686 14.857Z" fill="#00756b" />
      <rect x="68.343" y="0" width="11.143" height="11.143" rx="1.634" fill="#ff5f4a" />
      <path d="M83.943 14.857L102.514 14.857A18.571 18.571 0 0 1 102.514 52L92.857 52L92.857 66.857L83.943 66.857ZM92.857 23.771L102.514 23.771A9.657 9.657 0 0 1 102.514 43.086L92.857 43.086Z" fill="#00756b" fillRule="evenodd" />
    </svg>
  );
}
