// Sources: the 20 certificate images in src/assets/img (names, dates, and IDs read
// from the images, each Dicoding ID confirmed against dicoding.com), plus the
// "Licenses & certifications" section of the owner's LinkedIn profile (Dec 2026).
// url: null means the issuer offers no online verification page.

const dicoding = (code) => `https://www.dicoding.com/certificates/${code}`;
const coursera = (code) => `https://coursera.org/verify/${code}`;

const certificates = [
  // LinkedIn
  { id: 'fcc-python', name: 'Python', issuer: 'freeCodeCamp', date: '2026-12', url: 'https://freecodecamp.org/certification/rmdsketch/python-v9' },
  { id: 'columbia-llm', name: 'Building Customized LLMs with OpenAI', issuer: 'Columbia University', date: '2026-11', url: 'https://badges.plus.columbia.edu/8908a4fd-2e96-4f67-aa28-f026aa063172' },
  { id: 'columbia-prompt', name: 'Prompt Engineering & Programming with OpenAI', issuer: 'Columbia University', date: '2026-11', url: 'https://badges.plus.columbia.edu/c2d9aff4-cd3c-4c68-9ea6-602fab9a67cb' },
  { id: 'columbia-blockchain', name: 'Foundations of Blockchain', issuer: 'Columbia University', date: '2026-11', url: 'https://badges.plus.columbia.edu/ebcfb27d-2a77-4119-8a4a-c688cce552ac' },
  { id: 'imphnen', name: 'Member Resmi', issuer: 'IMPHNEN', date: '2026-11', url: 'https://imphnen.dev/sertifikat/muhamad_ramadani' },
  { id: 'ccep', name: 'Certified Cybersecurity Educator Professional (CCEP)', issuer: 'Red Team Leaders', date: '2026-10', url: 'https://courses.redteamleaders.com/exam-completion/360237e1267a2f85' },
  { id: 'ms-fabric', name: 'Data Science with Microsoft Fabric & Generative AI on Azure', issuer: 'Microsoft (Dicoding Elevate)', date: '2026-10', url: 'https://www.dicoding.com/elevate/certificates/PRE5WFZUXD' },
  { id: 'aws-restart', name: 'AWS re/Start', issuer: 'Orbit Future Academy', date: '2026-08', url: 'https://www.credly.com/badges/0016ee5a-86a7-4553-aa6c-909b01da34ca' },
  { id: 'aws-ai-academy', name: 'AWS AI Academy', issuer: 'Dicoding Indonesia', date: '2026-08', url: 'https://drive.google.com/file/d/1o8AWSqvxiK2_Vml9X4N3uCtDqsyhi0y0/view' },
  { id: 'ai-mini-camp', name: 'AI Mini Camp', issuer: 'Dicoding Indonesia', date: '2026-06', url: 'https://drive.google.com/file/d/1n6FGv8xhZauBuPKf_hy2TendopWGZzjc/view' },

  // Google AI Professional Certificate (Coursera)
  { id: 'google-ai', name: 'Google AI Professional Certificate (7 courses)', issuer: 'Google · Coursera', date: '2026-07', url: 'https://coursera.org/verify/professional-cert/9UPW299G0UPZ' },
  { id: 'google-ai-1', name: 'AI Fundamentals', issuer: 'Google · Coursera', date: '2026-07', url: coursera('1EIQQB3NXEXQ') },
  { id: 'google-ai-2', name: 'AI for Brainstorming and Planning', issuer: 'Google · Coursera', date: '2026-07', url: coursera('19GU63HRVGDG') },
  { id: 'google-ai-3', name: 'AI for Research and Insights', issuer: 'Google · Coursera', date: '2026-07', url: coursera('B8VJ72DAI2SY') },
  { id: 'google-ai-4', name: 'AI for Writing and Communicating', issuer: 'Google · Coursera', date: '2026-07', url: coursera('244EP5U6I4U2') },
  { id: 'google-ai-5', name: 'AI for Content Creation', issuer: 'Google · Coursera', date: '2026-07', url: coursera('SJKL3VGJM85U') },
  { id: 'google-ai-6', name: 'AI for Data Analysis', issuer: 'Google · Coursera', date: '2026-07', url: coursera('QZWZE3IPHAGT') },
  { id: 'google-ai-7', name: 'AI for App Building', issuer: 'Google · Coursera', date: '2026-07', url: coursera('I5CTVCLW56CA') },

  // BNSP
  { id: 'bnsp-mobile', name: 'Junior Mobile Programmer (Pemrogram Mobile Pratama)', issuer: 'BNSP · LSP Teknologi Digital', date: '2025-07', url: null },

  // Dicoding Academy — Dicoding only publishes its course titles in
  // Indonesian, so `nameEn` is the English rendering shown when the site
  // language is English.
  { id: 'dc-cloud-genai-aws', name: 'Belajar Dasar Cloud dan Gen AI di AWS', nameEn: 'Introduction to Cloud and Gen AI on AWS', issuer: 'Dicoding Indonesia', date: '2026-06', url: dicoding('ERZRLNQ2QZYV') },
  { id: 'dc-kiro', name: 'Spec-Driven Development dengan Kiro', nameEn: 'Spec-Driven Development with Kiro', issuer: 'Dicoding Indonesia', date: '2026-06', url: dicoding('RVZK0551OZD5') },
  { id: 'dc-ai-praktis', name: 'AI Praktis untuk Produktivitas', nameEn: 'Practical AI for Productivity', issuer: 'Dicoding Indonesia', date: '2026-05', url: dicoding('2VX30K9MJXYQ') },
  { id: 'dc-genai', name: 'Belajar Penggunaan Generative AI', nameEn: 'Getting Started with Generative AI', issuer: 'Dicoding Indonesia × AVPN', date: '2025-06', url: dicoding('L4PQEO2VOPO1') },
  { id: 'dc-visualisasi', name: 'Belajar Dasar Visualisasi Data', nameEn: 'Introduction to Data Visualization', issuer: 'Dicoding Indonesia', date: '2025-02', url: dicoding('EYX4GGR9WZDL') },
  { id: 'dc-data-science', name: 'Belajar Dasar Data Science', nameEn: 'Introduction to Data Science', issuer: 'Dicoding Indonesia', date: '2025-02', url: dicoding('L4PQE582QPO1') },
  { id: 'dc-python', name: 'Memulai Pemrograman dengan Python', nameEn: 'Introduction to Python Programming', issuer: 'Dicoding Indonesia', date: '2025-02', url: dicoding('MRZMNEQMLPYQ') },
  { id: 'dc-dasar-ai', name: 'Belajar Dasar AI', nameEn: 'Introduction to AI', issuer: 'Dicoding Indonesia', date: '2024-11', url: dicoding('QLZ9VNK4EX5D') },
  { id: 'dc-frontend', name: 'Belajar Membuat Front-End Web untuk Pemula', nameEn: 'Front-End Web Development for Beginners', issuer: 'Dicoding Indonesia', date: '2024-11', url: dicoding('07Z647N3MPQR') },
  { id: 'dc-js', name: 'Belajar Dasar Pemrograman JavaScript', nameEn: 'Introduction to JavaScript Programming', issuer: 'Dicoding Indonesia', date: '2024-10', url: dicoding('53XEQQY50XRN') },
  { id: 'dc-web', name: 'Belajar Dasar Pemrograman Web', nameEn: 'Introduction to Web Programming', issuer: 'Dicoding Indonesia', date: '2024-09', url: dicoding('JMZV4MYONXN9') },
];

// Groups shown on the About page, in reading order. The Google track is one
// program, so its 7 courses sit under the professional certificate.
export const certificateGroups = [
  { key: 'recent', label: { en: 'Latest (from LinkedIn)', id: 'Terbaru (dari LinkedIn)' }, ids: ['fcc-python', 'columbia-llm', 'columbia-prompt', 'columbia-blockchain', 'ccep', 'ms-fabric', 'aws-restart', 'aws-ai-academy', 'ai-mini-camp', 'imphnen'] },
  { key: 'google', label: { en: 'Google AI Professional Certificate', id: 'Google AI Professional Certificate' }, ids: ['google-ai', 'google-ai-1', 'google-ai-2', 'google-ai-3', 'google-ai-4', 'google-ai-5', 'google-ai-6', 'google-ai-7'] },
  { key: 'bnsp', label: { en: 'National competency (BNSP)', id: 'Kompetensi nasional (BNSP)' }, ids: ['bnsp-mobile'] },
  { key: 'dicoding', label: { en: 'Dicoding Academy', id: 'Dicoding Academy' }, ids: ['dc-cloud-genai-aws', 'dc-kiro', 'dc-ai-praktis', 'dc-genai', 'dc-visualisasi', 'dc-data-science', 'dc-python', 'dc-dasar-ai', 'dc-frontend', 'dc-js', 'dc-web'] },
];

export default certificates;

// The certificate title in the active language: Indonesian by default, the
// English rendering (`nameEn`) when there is one and the site is in English.
export function certificateName(cert, lang) {
  return lang === 'id' ? cert.name : (cert.nameEn ?? cert.name);
}

export function getCertificate(id) {
  return certificates.find((c) => c.id === id);
}
