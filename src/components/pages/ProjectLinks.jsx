import Link from 'next/link';
import { PiArrowSquareOutBold, PiGithubLogoFill } from 'react-icons/pi';

export default function ProjectLinks({ project, t, showDetails = true }) {
  return (
    <div className="project__links">
      {project.liveUrl ? (
        <a href={project.liveUrl} target="_blank" rel="noreferrer" className="btn btn--primary btn--small">
          {t.live}
          <PiArrowSquareOutBold aria-hidden="true" />
        </a>
      ) : (
        <span className="project__nolive">{t.noLive}</span>
      )}
      <a href={project.codeUrl} target="_blank" rel="noreferrer" className="btn btn--secondary btn--small">
        <PiGithubLogoFill aria-hidden="true" />
        {t.code}
      </a>
      {showDetails && (
        <Link href={`/projects/${project.slug}`} className="btn btn--ghost btn--small">
          {t.details}
          <span className="visually-hidden">: {project.title}</span>
        </Link>
      )}
    </div>
  );
}
