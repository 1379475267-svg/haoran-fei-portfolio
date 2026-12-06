// Hand-drawn replacements for the line icons: same 24-unit box and stroke weight as the icon
// set they replace, so existing size rules (`.icon-btn svg` etc.) keep working. Lines wobble a
// little on purpose, in the same ink as the sketch marks.
import type { ReactNode } from "react";

function Ink({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <svg className={`ink-icon ${className}`} width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {children}
    </svg>
  );
}

export const InkBook = () => (
  <Ink>
    <path d="M12 6.4C9.6 4.6 6.4 4.2 3.2 4.9L3.4 18.6C6.6 17.9 9.6 18.4 12.1 20.2C14.4 18.3 17.6 17.8 20.8 18.5L20.6 4.8C17.4 4.1 14.4 4.6 12 6.4Z" />
    <path d="M12 6.4C12.2 10.8 11.9 15.6 12.1 20.2" />
    <path d="M5.8 8.6C7.4 8.4 8.6 8.7 9.8 9.3M14.4 9.2C15.6 8.6 16.8 8.4 18.2 8.5" />
  </Ink>
);

export const InkMail = () => (
  <Ink>
    <path d="M3.4 6.2C9 5.6 15 5.9 20.7 5.8C20.9 9.8 20.6 14.2 20.8 18.2C15 18.6 9.2 18.3 3.3 18.4C3.1 14.4 3.5 10.2 3.4 6.2Z" />
    <path d="M3.8 6.8C6.4 9 9.2 11.2 12.1 13.2C15 11.1 17.8 9 20.3 6.6" />
  </Ink>
);

export const InkSound = ({ on }: { on: boolean }) => (
  <Ink>
    <path d="M3.6 9.4L7.4 9.2L12.2 4.8C12.4 9.6 12.1 14.6 12.3 19.4L7.6 15L3.5 14.8C3.3 13 3.4 11.2 3.6 9.4Z" />
    {on ? (
      <path d="M15.6 9.2C16.8 10.6 16.9 13.2 15.6 14.8M18.4 6.4C21 9.2 21.2 14.8 18.4 17.8" />
    ) : (
      <path d="M15.8 9.4C17.6 11 19.4 12.8 21 14.8M20.8 9.2C19.2 11 17.6 12.8 15.6 14.6" />
    )}
  </Ink>
);

export const InkArrowUpRight = () => (
  <Ink>
    <path d="M5.6 18.6C9.2 14.8 13.6 10.4 17.8 6.4" />
    <path d="M8.8 6.2C11.8 6 14.8 6 18 6.1C18.1 9.2 18 12.2 17.8 15.2" />
  </Ink>
);

export const InkArrowRight = () => (
  <Ink>
    <path d="M3.8 12.4C9 11.8 14.2 12.1 19.6 11.9" />
    <path d="M14.2 6.6C16 8.6 17.8 10.2 20 12C17.8 13.6 16 15.4 14.4 17.6" />
  </Ink>
);

/** Not the GitHub logo: a hand-drawn branch, which reads as "code" in the same ink. */
export const InkBranch = () => (
  <Ink>
    <path d="M6.8 3.6C7 8.8 6.6 14.6 6.9 20.4" />
    <path d="M17.4 8.6C17.2 13 13.6 14.2 7 15.2" />
    <path d="M17.4 3.4C19 3.4 19.9 4.6 19.8 6C19.6 7.6 18.6 8.6 17.2 8.5C15.6 8.4 14.8 7.2 14.9 5.8C15 4.4 16 3.4 17.6 3.5" />
  </Ink>
);

export const InkMerge = () => (
  <Ink>
    <path d="M6.6 8.6C6.8 12.4 6.5 16.4 6.8 20.6" />
    <path d="M6.7 8.2C8.6 13 12.8 15.6 17.2 15.8" />
    <path d="M6.6 3.2C8.2 3.2 9.1 4.4 9 5.8C8.8 7.4 7.8 8.4 6.4 8.3C4.8 8.2 4 7 4.1 5.6C4.2 4.2 5.2 3.2 6.8 3.3" />
    <path d="M17.6 13.2C19.2 13.2 20.1 14.4 20 15.8C19.8 17.4 18.8 18.4 17.4 18.3C15.8 18.2 15 17 15.1 15.6C15.2 14.2 16.2 13.2 17.8 13.3" />
  </Ink>
);

export const InkPlus = () => (
  <Ink className="ink-glyph">
    <path d="M12.2 4.6C11.8 9.4 12.1 14.4 11.9 19.4" />
    <path d="M4.8 12.2C9.6 11.8 14.6 12.1 19.4 11.8" />
  </Ink>
);

export const InkMinus = () => (
  <Ink className="ink-glyph">
    <path d="M4.8 12.2C9.6 11.8 14.6 12.1 19.4 11.8" />
  </Ink>
);

export const InkClose = () => (
  <Ink className="ink-glyph">
    <path d="M5.6 5.4C9.6 9.4 14 13.8 18.6 18.4" />
    <path d="M18.4 5.6C14.6 9.6 10.2 14 5.4 18.6" />
  </Ink>
);

export const InkMenu = () => (
  <Ink className="ink-glyph">
    <path d="M4.2 7C9.4 6.4 14.6 7.2 19.8 6.6" />
    <path d="M4.4 12.2C8.8 11.8 13.4 12.4 18 11.9" />
    <path d="M4.2 17.4C9.4 16.9 14.6 17.6 19.8 17" />
  </Ink>
);
