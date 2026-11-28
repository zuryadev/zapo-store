type IconName =
  | "home"
  | "box"
  | "info"
  | "mail"
  | "user"
  | "logout"
  | "menu"
  | "close"
  | "arrow"
  | "print"
  | "chart"
  | "card"
  | "receipt"
  | "check"
  | "chevron"
  | "shield"
  | "clock"
  | "minus"
  | "plus";

const paths: Record<IconName, React.ReactNode> = {
  home: <path d="M3 10.5 12 3l9 7.5M5.5 9.5V21h13V9.5M9.5 21v-6h5v6" />,
  box: <path d="M12 2.8 21 7.5v9L12 21.2 3 16.5v-9L12 2.8ZM3 7.5l9 4.7 9-4.7M12 12.2v9" />,
  info: <><circle cx="12" cy="12" r="9" /><path d="M12 11v5M12 7.8h.01" /></>,
  mail: <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3.5 7 8.5 6 8.5-6" /></>,
  user: <><circle cx="12" cy="8" r="3.6" /><path d="M4.5 20c1-4 3.8-6 7.5-6s6.5 2 7.5 6" /></>,
  logout: <><path d="M9 4H5v16h4M14 8l4 4-4 4M8 12h10" /></>,
  menu: <path d="M4 7h16M4 12h16M4 17h16" />,
  close: <path d="M5 5 19 19M19 5 5 19" />,
  arrow: <path d="M4 12h15M13 6l6 6-6 6" />,
  print: <><path d="M7 9V3h10v6M7 18H5a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" /><rect x="7" y="14" width="10" height="7" rx="1" /></>,
  chart: <><path d="M4 20V4M4 20h16" /><path d="M8 16v-4M13 16V8M18 16v-6" /></>,
  card: <><rect x="2.5" y="5" width="19" height="14" rx="2" /><path d="M2.5 10h19M6 15h4" /></>,
  receipt: <><path d="M6 3h12v18l-3-2-3 2-3-2-3 2V3Z" /><path d="M9 8h6M9 12h6" /></>,
  check: <path d="m4.5 12.5 5 5 10-11" />,
  chevron: <path d="m8 5 7 7-7 7" />,
  shield: <><path d="M12 2.8 20 6v6c0 4.5-3.2 7.7-8 9.2C7.2 19.7 4 16.5 4 12V6l8-3.2Z" /><path d="m9 12 2 2 4-4" /></>,
  clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3.5 2" /></>,
  minus: <path d="M5 12h14" />,
  plus: <path d="M12 5v14M5 12h14" />,
};

export function Icon({ name, size = 18 }: { name: IconName; size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {paths[name]}
    </svg>
  );
}
