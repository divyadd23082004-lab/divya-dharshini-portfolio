import { Award, ExternalLink } from 'lucide-react';
import type { AchievementItem, CertificationItem } from '../../types/portfolio';

interface CredentialsSectionProps {
  certifications: CertificationItem[];
  achievements: AchievementItem[];
}

export function CredentialsSection({ certifications, achievements }: CredentialsSectionProps) {
  return (
    <section
      id="certifications"
      className="py-xl lg:py-section border-t border-light-outline-variant dark:border-dark-outline-variant"
    >
      <div className="flex flex-col gap-xs lg:gap-sm mb-lg lg:mb-2xl">
        <span className="font-label text-label-sm lg:text-label-md uppercase text-light-primary dark:text-dark-primary">
          05 — CERTIFICATIONS &amp; ACHIEVEMENTS
        </span>
        <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface dark:text-dark-on-surface">
          Certifications &amp; Achievements
        </h2>
        <div className="w-12 lg:w-16 h-0.5 bg-light-primary dark:bg-dark-primary" />
      </div>

      <div className="flex flex-col gap-2xl">
        {/* Certifications Subsection */}
        <div className="flex flex-col gap-md">
          <h3 className="font-headline text-title-lg text-light-on-surface dark:text-dark-on-surface">
            Certifications &amp; Workshops
          </h3>

          {certifications.length === 0 ? (
            <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Certifications and workshop credentials will be listed here soon.
            </p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-md lg:gap-lg items-stretch">
              {certifications.map((cert) => (
                <article
                  key={cert.id}
                  className="rounded-xl border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container dark:bg-dark-surface-container p-md lg:p-lg flex flex-col justify-between gap-md"
                >
                  <div className="flex flex-col gap-xs">
                    <Award
                      className="w-5 h-5 text-light-primary dark:text-dark-primary"
                      aria-hidden="true"
                    />
                    <h4 className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface">
                      {cert.title}
                    </h4>
                    {cert.description && (
                      <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        {cert.description}
                      </p>
                    )}
                  </div>

                  <div className="pt-sm border-t border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-between gap-sm">
                    <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      {cert.issuer}
                      {cert.year ? ` • ${cert.year}` : ''}
                    </span>

                    {cert.certificate_url && (
                      <a
                        href={cert.certificate_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-xs font-label text-label-sm text-light-primary dark:text-dark-primary hover:underline shrink-0"
                      >
                        <span>View</span>
                        <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                      </a>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>

        {/* Achievements Subsection */}
        <div id="achievements" className="flex flex-col gap-md">
          <h3 className="font-headline text-title-lg text-light-on-surface dark:text-dark-on-surface">
            Achievements &amp; Recognition
          </h3>

          {achievements.length === 0 ? (
            <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Achievements and recognitions will be listed here soon.
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-md lg:gap-lg items-stretch">
              {achievements.map((item) => (
                <article
                  key={item.id}
                  className="rounded-xl border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container dark:bg-dark-surface-container p-md lg:p-lg flex flex-col gap-xs"
                >
                  <span className="font-headline text-headline-md lg:text-headline-lg text-light-tertiary dark:text-dark-tertiary tabular-nums">
                    {item.metric_value}
                  </span>
                  <h4 className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface">
                    {item.title}
                  </h4>
                  {item.description && item.description.trim() !== item.title.trim() && (
                    <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      {item.description}
                    </p>
                  )}
                </article>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
