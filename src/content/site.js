// Single source for identity facts. Every widget and page reads from here,
// so a change of email or location happens in one place.
export const site = {
  name: 'Muhamad Ramadani',
  brand: 'RmdSketch',
  // Production domain is not recorded in the repo; set NEXT_PUBLIC_SITE_URL on Vercel
  // so Open Graph URLs resolve to the real domain.
  url: process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000',
  email: 'ramadani.dev@gmail.com',
  cvPath: '/CV.pdf',
  cvFileName: 'CV_Muhamad_Ramadani.pdf',
  location: {
    city: 'Yogyakarta',
    country: 'Indonesia',
    timeZone: 'Asia/Jakarta',
    utcLabel: 'UTC+7',
    latitude: -7.7956,
    longitude: 110.3695,
  },
  social: {
    github: { user: 'Rmdsketch', url: 'https://github.com/Rmdsketch' },
    linkedin: { label: 'Muhamad Ramadani', url: 'https://www.linkedin.com/in/muhamad-ramadani/' },
    instagram: { label: '@ramadani_sketch', url: 'https://www.instagram.com/ramadani_sketch/' },
  },
};

export const LANGS = ['en', 'id'];
export const DEFAULT_LANG = 'en';
