import Image from 'next/image';
import Link from 'next/link';
import { PiArrowUpRightBold } from 'react-icons/pi';
import { getDict } from '@/lib/i18n';
import { site } from '@/content/site';
// Head-and-shoulders crop (432x432) of the About photo, poto-personal.jpeg.
import profile from '@/assets/img/profile-card.jpeg';

export async function generateMetadata() {
  const { t } = await getDict();
  return { title: { absolute: t.meta.title } };
}

// Home is a profile card, like the reference desktop: on the macOS desktop it
// sits in the widget row as one more tile, on the iOS home screen it is the
// wide card at the top. Projects, About and CV are one tap away in the dock
// and app icons, so the card only carries who, what, and two links.
export default async function HomePage() {
  const { t } = await getDict();
  const h = t.home;
  return (
    <article className="profile">
      <Image src={profile} alt={h.photoAlt} className="profile__photo" priority placeholder="blur" sizes="(min-width: 1024px) 176px, 40vw" />
      <div className="profile__body">
        <p className="profile__status">
          <span className="status-dot" aria-hidden="true" />
          <span className="profile__status-long">{h.availability}</span>
          <span className="profile__status-short">
            {h.openShort}
          </span>
        </p>
        <h1 className="profile__name">{site.name}</h1>
        <p className="profile__role">
          <span className="profile__role-long">{h.roles}</span>
          <span className="profile__role-short">
            {h.roleShort}
          </span>
        </p>
        <div className="profile__actions">
          <Link href="/about" className="profile__btn" aria-label={h.bioLabel}>
            {h.bio}
            <PiArrowUpRightBold aria-hidden="true" />
          </Link>
          <a href={site.social.github.url} className="profile__btn" target="_blank" rel="noreferrer" aria-label={h.githubLabel}>
            {h.github}
            <PiArrowUpRightBold aria-hidden="true" />
          </a>
        </div>
      </div>
    </article>
  );
}
