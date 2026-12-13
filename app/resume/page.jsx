import { getDict } from '@/lib/i18n';
import ResumePage from '@/components/pages/ResumePage';

export async function generateMetadata() {
  const { t } = await getDict();
  return { title: t.apps.cv, description: t.resume.description };
}

// The CV page shows the original PDF (public/CV.pdf), not a re-typed copy.
export default async function Page() {
  const { t } = await getDict();
  return <ResumePage r={t.resume} title={t.apps.cv} />;
}
