// A modal dialog: the dossier slides in from the right, the comparison sits in the middle. Escape and
// the backdrop close it, Tab stays inside it, the page behind is inert (out of reach of the keyboard, a
// screen reader's virtual cursor and the pointer), and focus goes back where it was when it closes.
import React, { useContext, useEffect, useRef, useState } from 'react';
import { Icon } from './Icon';
import { Prerendering } from '../lib/prerendering';
import { measureTag } from '../config';

interface Props {
  labelledBy: string;
  onClose: () => void;
  /** Where closing leads: the close button is a link there in the static HTML (src/prerender.tsx). */
  closeHref: string;
  variant: 'sheet' | 'centre';
  closeLabel: string;
  /** No slide-in: the dialog was open when the page loaded, and its static HTML is already in place. */
  still?: boolean;
  children: React.ReactNode;
}

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea, [tabindex]:not([tabindex="-1"])';

export const Dialog: React.FC<Props> = ({ labelledBy, onClose, closeHref, variant, closeLabel, still = false, children }) => {
  const prerendering = useContext(Prerendering);
  const [slideIn] = useState(!still);
  const outer = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    const heading = panel.current?.querySelector<HTMLElement>(`#${CSS.escape(labelledBy)}`);
    (heading ?? panel.current)?.focus({ preventScroll: true });
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    // Everything beside the dialog, at each level up to the body, is made inert; only what this dialog made
    // inert is restored
    const madeInert: HTMLElement[] = [];
    for (let node: HTMLElement | null = outer.current; node && node !== document.body; node = node.parentElement) {
      for (const sibling of Array.from(node.parentElement?.children ?? [])) {
        if (sibling !== node && sibling instanceof HTMLElement && !sibling.inert) {
          sibling.inert = true;
          madeInert.push(sibling);
        }
      }
    }

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onCloseRef.current();
        return;
      }
      if (e.key !== 'Tab' || !panel.current) return;
      const items = Array.from(panel.current.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(el => el.offsetParent !== null);
      if (items.length === 0) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && (document.activeElement === first || !panel.current.contains(document.activeElement))) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = overflow;
      for (const el of madeInert) el.inert = false;
      // Back where it was; for a dialog opened from its own address, to the map's heading rather than nowhere
      const back = previous && previous !== document.body && document.contains(previous) ? previous : document.getElementById('map-title');
      back?.focus({ preventScroll: true });
    };
  }, [labelledBy]);

  const frame =
    variant === 'sheet'
      ? `fixed inset-y-0 right-0 w-full sm:w-[36rem] lg:w-[40rem] border-l border-rule${slideIn ? ' sheet-in' : ''}`
      : 'fixed inset-0 sm:inset-x-4 sm:inset-y-6 md:inset-y-10 mx-auto max-w-5xl sm:border border-rule';

  const closeClass = 'wts-button wts-button--secondary px-0';

  return (
    <div ref={outer} className="print-dialog fixed inset-0 z-50">
      <div className="absolute inset-0 backdrop" onClick={onClose} aria-hidden="true" />
      <div ref={panel} role="dialog" aria-modal="true" aria-labelledby={labelledBy} tabIndex={-1} className={`${frame} app-ui bg-page flex flex-col outline-hidden`}>
        {/* The close button has a strip of its own that doesn't scroll, so that the figures scroll under it rather
            than behind the button (docs/DECISIONS.md, 38) */}
        <div className="shrink-0 flex justify-end px-3 pt-3 pb-2 border-b border-faint no-print">
          {prerendering ? (
            <a href={closeHref} className={closeClass} aria-label={closeLabel} title={closeLabel}>
              <Icon name="close" className="w-5 h-5" />
            </a>
          ) : (
            <button type="button" onClick={onClose} className={closeClass} aria-label={closeLabel} title={`${closeLabel} (Escape)`}>
              <Icon name="close" className="w-5 h-5" />
            </button>
          )}
        </div>
        {/* While measuring (src/config.ts, ADS), the family kit's banner moves here while the dialog is open, since
            the page behind is inert; empty, it takes no room (the kit's family.css) (docs/DECISIONS.md, 19) */}
        {measureTag() ? <div data-wts-measure-slot="" className="shrink-0 px-5 sm:px-7" /> : null}
        {children}
      </div>
    </div>
  );
};
