import Link from 'next/link';
import { getDict } from '@/lib/i18n';

export default async function NotFound() {
  const { t } = await getDict();
  return (
    <article className="page notfound">
      <h1 className="page__title">{t.notFound.title}</h1>
      <p className="lead">{t.notFound.body}</p>
      <Link href="/" className="btn btn--primary">
        {t.notFound.home}
      </Link>
    </article>
  );
}
