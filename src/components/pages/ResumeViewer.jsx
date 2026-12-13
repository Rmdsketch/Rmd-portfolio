'use client';

import Image from 'next/image';
import { PiDownloadSimpleBold, PiPrinterFill } from 'react-icons/pi';
import { site } from '@/content/site';
import { printDocument } from './PrintButton';
import page1 from '@/assets/img/cv-page-1.webp';
import page2 from '@/assets/img/cv-page-2.webp';

// The CV is the original file, public/CV.pdf (REDESIGN 14.35, revised 14.39).
// The two pages are shown as images rendered from that file, because an inline
// <iframe> PDF viewer is not available everywhere: Brave showed "This page has
// been blocked", and most phones cannot show a PDF inline at all. Pictures
// work in every browser. Download saves the original PDF; Print prints the
// pages full-bleed on A4. Nothing re-types the CV.
export function useResumeViewer() {
  return { print: () => printDocument('cv-print') };
}

export function ResumeActions({ r, onPrint }) {
  return (
    <>
      <a className="btn btn--secondary btn--small" href={site.cvPath} download="Muhamad-Ramadani-CV.pdf">
        <PiDownloadSimpleBold aria-hidden="true" /> {r.download}
      </a>
      <button type="button" className="btn btn--primary btn--small" onClick={onPrint}>
        <PiPrinterFill aria-hidden="true" /> {r.print}
      </button>
    </>
  );
}

export default function ResumeViewer({ pageAlt }) {
  return (
    <div className="cv-pages" id="cv-print">
      {[page1, page2].map((p, i) => (
        <Image key={i} src={p} alt={`${pageAlt} ${i + 1}/2`} className="cv-page" sizes="(min-width: 800px) 720px, 100vw" priority={i === 0} />
      ))}
    </div>
  );
}
