'use client';

import ResumeViewer, { ResumeActions, useResumeViewer } from './ResumeViewer';

export default function ResumePage({ r, title }) {
  const v = useResumeViewer();
  return (
    <div className="page resume">
      <div className="resume__bar">
        <p className="resume__hint">{r.printHint}</p>
        <div className="resume__actions">
          <ResumeActions r={r} onPrint={v.print} />
        </div>
      </div>
      <div className="resume__sheet">
        <ResumeViewer pageAlt={r.pageAlt} />
      </div>
    </div>
  );
}
