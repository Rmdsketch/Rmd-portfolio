import Image from 'next/image';
import { PiArrowUpRightBold } from 'react-icons/pi';
import { getDict } from '@/lib/i18n';
import { site } from '@/content/site';
import skills, { brandColors } from '@/content/skills';
import SkillIcon from '@/components/pages/SkillIcon';
import ContactActions from '@/components/pages/ContactActions';
import ExperienceTimeline from '@/components/pages/ExperienceTimeline';
import Reveal from '@/components/pages/Reveal';
import certificates, { certificateGroups, certificateName, getCertificate } from '@/content/certificates';
import portrait from '@/assets/img/profile-card.jpeg';

export async function generateMetadata() {
  const { t } = await getDict();
  return { title: t.about.title, description: t.about.description };
}

// About Me as a macOS Contacts card, like the reference: round photo, name,
// role and status, four action buttons, then label/value rows. Skills and
// experience follow (Spotlight and Terminal link to #experience).
// Certificates are back as the last section (REDESIGN 14.31), all of them,
// grouped as in certificateGroups.
export default async function AboutPage() {
  const { t, lang } = await getDict();
  const a = t.about;
  const c = a.card;
  const exp = t.experience;
  const now = exp.items[0];

  const ext = (href, label) => (
    <a href={href} target="_blank" rel="noreferrer" className="cc__link">
      {label}
      <PiArrowUpRightBold aria-hidden="true" />
    </a>
  );

  const rows = [
    [c.work, `${now.role} · ${now.org}`],
    [c.education, `${exp.education.degree}, ${exp.education.school} (${exp.education.period})`],
    [c.focus, t.home.facts.focusValue],
    [c.lookingFor, c.lookingForValue],
    [
      c.email,
      <a key="e" href={`mailto:${site.email}`} className="cc__link">
        {site.email}
      </a>,
    ],
    [c.github, ext(site.social.github.url, `@${site.social.github.user}`)],
    [c.linkedinRow, ext(site.social.linkedin.url, site.social.linkedin.label)],
    [c.instagram, ext(site.social.instagram.url, site.social.instagram.label)],
    [c.location, `${site.location.city}, ${site.location.country} · ${site.location.utcLabel}`],
  ];

  return (
    <article className="cc" id="about-intro">
      <header className="cc__head">
        <Image src={portrait} alt={a.photoAlt} className="cc__photo" sizes="96px" placeholder="blur" priority />
        <h1 className="cc__name">{site.name}</h1>
        <p className="cc__role">{t.home.roles}</p>
        <p className="cc__status">
          {t.home.availability} · {site.location.city}, {site.location.country}
        </p>
        <ContactActions c={c} />
      </header>

      <dl className="cc__rows">
        {rows.map(([label, value]) => (
          <div key={label} className="cc__row">
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
        <div className="cc__row">
          <dt>{c.note}</dt>
          <dd>{a.description}</dd>
        </div>
      </dl>

      <section aria-labelledby="skills" className="cc__section">
        <h2 id="skills" className="cc__h2">
          {a.skillsTitle}
        </h2>
        {Object.entries(skills).map(([group, items]) => (
          <Reveal key={group} className="cc__tier">
            <h3 className="cc__h3">{a.skillGroups[group]}</h3>
            <ul className="techgrid">
              {items.map((x) => (
                <li key={x.name} className="tech" style={{ '--brand': brandColors[x.icon] }}>
                  <SkillIcon name={x.icon} />
                  <span className="visually-hidden">{x.name}</span>
                  <span className="tech__tip" aria-hidden="true">
                    {x.name}
                  </span>
                </li>
              ))}
            </ul>
          </Reveal>
        ))}
      </section>

      <section aria-labelledby="experience" className="cc__section">
        <h2 id="experience" className="cc__h2">
          {a.experienceTitle}
        </h2>
        <ExperienceTimeline items={exp.items} />
      </section>

      <section aria-labelledby="certificates" className="cc__section">
        <h2 id="certificates" className="cc__h2">
          {a.certificatesTitle}
          <span className="cc__count">{certificates.length}</span>
        </h2>
        {certificateGroups.map((g) => (
          <Reveal key={g.key} className="cc__tier">
            <h3 className="cc__h3">{g.label[lang]}</h3>
            <ul className="certs">
              {g.ids.map((id) => {
                const c = getCertificate(id);
                const title = certificateName(c, lang);
                return (
                  <li key={id} className="cert">
                    <span className="cert__body">
                      <span className="cert__name">{title}</span>
                      <span className="cert__meta">
                        {c.issuer} · {c.date}
                      </span>
                    </span>
                    {c.url ? (
                      <a className="cert__link" href={c.url} target="_blank" rel="noreferrer" aria-label={`${a.verify}: ${title}`}>
                        {a.verify}
                        <PiArrowUpRightBold aria-hidden="true" />
                      </a>
                    ) : (
                      <span className="cert__none">{a.noVerify}</span>
                    )}
                  </li>
                );
              })}
            </ul>
          </Reveal>
        ))}
      </section>
    </article>
  );
}
