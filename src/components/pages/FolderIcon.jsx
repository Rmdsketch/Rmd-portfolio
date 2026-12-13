// Folder drawn here (REDESIGN 14.17): a blue squircle-ish folder with a back
// panel, a lighter front panel and a top highlight, in the same glossy family
// as the app icons. Apple's folder artwork is not used.
//
// The gradients live once in <FolderDefs /> (render it once per page) and are
// referenced by id, so a grid of folders does not repeat them.

export function FolderDefs() {
  return (
    <svg width="0" height="0" aria-hidden="true" focusable="false" style={{ position: 'absolute' }}>
      <defs>
        <linearGradient id="folder-back" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#4aa8e6" />
          <stop offset="1" stopColor="#2b86cf" />
        </linearGradient>
        <linearGradient id="folder-front" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#8ad6fa" />
          <stop offset="0.45" stopColor="#52b8ee" />
          <stop offset="1" stopColor="#2f9be0" />
        </linearGradient>
      </defs>
    </svg>
  );
}

export default function FolderIcon({ className = '' }) {
  return (
    <svg className={className} viewBox="0 0 64 52" aria-hidden="true" focusable="false">
      <path
        d="M6 3h16q2 0 3.4 1.4L29 8h29q4 0 4 4v32q0 4-4 4H6q-4 0-4-4V7q0-4 4-4Z"
        fill="url(#folder-back)"
      />
      <path
        d="M2 17q0-4 4-4h52q4 0 4 4v27q0 5-4 5H6q-4 0-4-5Z"
        fill="url(#folder-front)"
      />
      <path d="M3 15.5q.6-2 3-2h52q2.4 0 3 2" fill="none" stroke="#fff" strokeOpacity=".55" strokeWidth="1" />
    </svg>
  );
}
