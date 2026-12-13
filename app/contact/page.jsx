import Image from 'next/image';
import { getDict } from '@/lib/i18n';
import { site } from '@/content/site';
import MailCompose from '@/components/pages/MailCompose';
import photo from '@/assets/img/profile-contact.webp';

export async function generateMetadata() {
  const { t } = await getDict();
  return { title: t.contact.title, description: t.contact.description };
}

export default async function ContactPage() {
  const { t } = await getDict();
  const c = t.contact;

  return (
    <article className="page contact">
      <header className="contact__head">
        <Image src={photo} alt={c.photoAlt} className="contact__photo" sizes="112px" placeholder="blur" />
        <div>
          <h1 className="page__title">{c.title}</h1>
          <p className="lead">{c.description}</p>
        </div>
      </header>

      {/* Straight to the compose box: the address, subject and message are
          already filled in, so there is no second form to fill out. */}
      <div className="form-card contact__compose">
        <MailCompose to={site.email} m={c.compose} />
      </div>
    </article>
  );
}
