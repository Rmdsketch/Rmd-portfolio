import { site } from '@/content/site';
import projects from '@/content/projects';
import skills from '@/content/skills';
import { descriptionPoints, isBulleted } from '@/lib/text';

/**
 * The CV as a page, built from the same content as the site, so it never
 * drifts from About and Projects. Shown in the Preview window and at /resume;
 * "Print / PDF" prints only this document on A4 (see the print CSS).
 */
export default function ResumeDocument({ t, lang, id }) {
  const r = t.resume;
  const exp = t.experience;
  return (
    <article className="resume-doc" id={id} lang={lang}>
      <header className="resume-doc__head">
        <h1>{site.name}</h1>
        <p className="resume-doc__role">{t.home.roles}</p>
        <p className="resume-doc__contact">
          <a href={`mailto:${site.email}`}>{site.email}</a>
          <span aria-hidden="true"> · </span>
          {site.location.city}, {site.location.country}
          <span aria-hidden="true"> · </span>
          <a href={site.social.github.url}>github.com/{site.social.github.user}</a>
          <span aria-hidden="true"> · </span>
          <a href={site.social.linkedin.url}>LinkedIn</a>
        </p>
      </header>

      <section>
        <h2>{r.summary}</h2>
        <p>{t.about.description}</p>
      </section>

      <section>
        <h2>{r.experience}</h2>
        {exp.items.map((x) => (
          <div key={x.role} className="resume-doc__item">
            <div className="resume-doc__line">
              <strong>{x.role}</strong>
              <span>{x.period}</span>
            </div>
            <p className="resume-doc__sub">
              {x.org} · {x.type} · {x.place}
            </p>
            {x.description &&
              (isBulleted(x.description) ? (
                <ul className="resume-doc__points">
                  {descriptionPoints(x.description).map((point) => (
                    <li key={point}>{point}</li>
                  ))}
                </ul>
              ) : (
                <p className="prewrap">{x.description}</p>
              ))}
          </div>
        ))}
      </section>

      <section>
        <h2>{r.projects}</h2>
        {projects.map((p) => (
          <div key={p.slug} className="resume-doc__item">
            <div className="resume-doc__line">
              <strong>{p.title}</strong>
              <span>{p.team ? t.projects.team : t.projects.solo}</span>
            </div>
            <p>{p.summary[lang]}</p>
            <p className="resume-doc__sub">
              {p.stack.join(', ')} · <a href={p.codeUrl}>{p.codeUrl.replace('https://', '')}</a>
            </p>
          </div>
        ))}
      </section>

      <section>
        <h2>{r.education}</h2>
        <div className="resume-doc__item">
          <div className="resume-doc__line">
            <strong>{exp.education.school}</strong>
            <span>{exp.education.period}</span>
          </div>
          <p className="resume-doc__sub">{exp.education.degree}</p>
        </div>
      </section>

      <section>
        <h2>{r.skills}</h2>
        <dl className="resume-doc__skills">
          {Object.entries(skills).map(([group, items]) => (
            <div key={group}>
              <dt>{t.about.skillGroups[group]}</dt>
              <dd>{items.map((s) => s.name).join(', ')}</dd>
            </div>
          ))}
        </dl>
      </section>
    </article>
  );
}
