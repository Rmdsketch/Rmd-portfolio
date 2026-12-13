import { getDict } from '@/lib/i18n';
import ProjectBrowser from '@/components/pages/ProjectBrowser';

export async function generateMetadata() {
  const { t } = await getDict();
  return { title: t.projects.title, description: t.projects.intro };
}

export default async function ProjectsPage() {
  const { t, lang } = await getDict();
  const p = t.projects;

  return (
    <article className="page projects finder-page">
      <header className="page__head finder-page__head">
        <h1 className="page__title">{p.title}</h1>
        <p className="lead">{p.intro}</p>
      </header>
      <ProjectBrowser p={p} lang={lang} />
    </article>
  );
}
