import { cookies } from 'next/headers';
import en from '@/content/dict/en';
import id from '@/content/dict/id';
import { DEFAULT_LANG, LANGS } from '@/content/site';

const dictionaries = { en, id };

// Language lives in a cookie so the server renders the right language on the
// first paint. Reading cookies makes routes dynamic, which is fine on Vercel.
export async function getLang() {
  const store = await cookies();
  const value = store.get('lang')?.value;
  return LANGS.includes(value) ? value : DEFAULT_LANG;
}

export async function getDict() {
  const lang = await getLang();
  return { lang, t: dictionaries[lang] };
}

export async function getThemeCookie() {
  const store = await cookies();
  const value = store.get('theme')?.value;
  return value === 'light' || value === 'dark' ? value : null;
}
