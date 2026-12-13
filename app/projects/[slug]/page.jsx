import Link from 'next/link';
import { notFound } from 'next/navigation';
import { PiArrowLeftBold } from 'react-icons/pi';
import { getDict } from '@/lib/i18n';
import projects, { getProject } from '@/content/projects';
import Gallery from '@/components/pages/Gallery';
import SkillIcon from '@/components/pages/SkillIcon';
import { brandColors, stackIcons } from '@/content/skills';
import ProjectLinks from '@/components/pages/ProjectLinks';
import RememberProject from '@/components/pages/RememberProject';

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const { lang } = await getDict();
  const proj = getProject(slug);
  if (!proj) return {};
  return { title: proj.title, description: proj.summary[lang] };
}

export default async function ProjectPage({ params }) {
  const { slug } = await params;
  const proj = getProject(slug);
  if (!proj) notFound();
  const { t, lang } = await getDict();
  const p = t.projects;
  const idx = projects.indexOf(proj);
  const next = projects[(idx + 1) % projects.length];
  const labels = { gallery: p.gallery, imageOf: p.imageOf, prev: p.prev, next: p.next, goTo: p.goTo };

  return (
    <article className="page case">
      <RememberProject slug={proj.slug} />
      <Link href="/projects" className="back-link">
        <PiArrowLeftBold aria-hidden="true" />
        {t.apps.projects}
      </Link>
      <header className="page__head">
        <p className="project__kind">
          {proj.team ? p.team : p.solo} · {proj.year}
        </p>
        <h1 className="page__title">{proj.title}</h1>
        <p className="lead">{proj.summary[lang]}</p>
      </header>
      <div className="case__grid">
        <Gallery animated={proj.animated} device={proj.device} focus={proj.focus} images={proj.images} title={proj.title} labels={labels} priority sizes="(min-width: 1024px) 640px, 100vw" />
        <div className="case__side">
          <section className="case__block">
            <h2 className="h-small">{p.context}</h2>
            {proj.context[lang].map((para) => (
              <p key={para.slice(0, 24)}>{para}</p>
            ))}
          </section>
          <section className="case__block">
            <h2 className="h-small">{p.stack}</h2>
            <ul className="techgrid" aria-label={p.stack}>
              {proj.stack.map((name) => {
                const icon = stackIcons[name];
                return (
                  <li key={name} className="tech" tabIndex={0} style={{ '--brand': icon ? brandColors[icon] : undefined }}>
                    {icon ? <SkillIcon name={icon} /> : <span className="tech__text" aria-hidden="true">{name.slice(0, 2)}</span>}
                    <span className="visually-hidden">{name}</span>
                    <span className="tech__tip" aria-hidden="true">
                      {name}
                    </span>
                  </li>
                );
              })}
            </ul>
          </section>
          <section className="case__block">
            <h2 className="h-small">{p.contributions}</h2>
            <ul className="case__list">
              {proj.contributions[lang].map((item) => (
                <li key={item.slice(0, 24)}>{item}</li>
              ))}
            </ul>
          </section>
          <section className="case__block">
            <h2 className="h-small">{p.outcomes}</h2>
            <ul className="case__list">
              {proj.outcomes[lang].map((item) => (
                <li key={item.slice(0, 24)}>{item}</li>
              ))}
            </ul>
          </section>
          <ProjectLinks project={proj} t={p} showDetails={false} />
        </div>
      </div>
      <nav className="case__next" aria-label={p.nextProject}>
        <span className="muted">{p.nextProject}</span>
        <Link href={`/projects/${next.slug}`} className="case__next-link">
          {next.title}
        </Link>
      </nav>
    </article>
  );
}
