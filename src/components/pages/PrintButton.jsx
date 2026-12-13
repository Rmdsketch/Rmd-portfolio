'use client';

import { PiPrinterFill } from 'react-icons/pi';

/**
 * Prints one document, not the desktop around it: the document is copied into
 * a top-level #print-root, the print CSS hides everything else, and the copy
 * is removed after the print dialog closes. The browser's "Save as PDF" turns
 * it into a PDF file.
 */
export function printDocument(targetId) {
  const src = document.getElementById(targetId);
  if (!src) return;
  document.getElementById('print-root')?.remove();
  const root = document.createElement('div');
  root.id = 'print-root';
  root.appendChild(src.cloneNode(true));
  document.body.appendChild(root);
  const done = () => {
    root.remove();
    window.removeEventListener('afterprint', done);
  };
  window.addEventListener('afterprint', done);
  window.print();
}

export default function PrintButton({ targetId, label, className = 'btn btn--primary btn--small' }) {
  return (
    <button type="button" className={className} onClick={() => printDocument(targetId)}>
      <PiPrinterFill aria-hidden="true" /> {label}
    </button>
  );
}
