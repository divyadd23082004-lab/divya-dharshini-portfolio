import type { EducationItem } from '../../types/portfolio';

interface EducationSectionProps {
  education: EducationItem[];
}

export function EducationSection({ education }: EducationSectionProps) {
  return (
    <section
      id="education"
      className="py-xl lg:py-section border-t border-light-outline-variant dark:border-dark-outline-variant"
    >
      <div className="flex flex-col gap-xs lg:gap-sm mb-lg lg:mb-2xl">
        <span className="font-label text-label-sm lg:text-label-md uppercase text-light-primary dark:text-dark-primary">
          04 — EDUCATION
        </span>
        <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface dark:text-dark-on-surface">
          Academic Foundation
        </h2>
        <div className="w-12 lg:w-16 h-0.5 bg-light-primary dark:bg-dark-primary" />
      </div>

      {education.length === 0 ? (
        <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
          Verified education records can be managed via the Admin Dashboard.
        </p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-md lg:gap-lg items-stretch">
          {education.map((item) => (
            <article
              key={item.id}
              className={`rounded-xl border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container dark:bg-dark-surface-container p-md lg:p-lg flex flex-col justify-between gap-md ${
                item.is_brief ? 'md:col-span-1' : ''
              }`}
            >
              <div className="flex flex-col gap-xs">
                <div className="flex items-center justify-between gap-sm">
                  <span className="font-label text-label-sm text-light-primary dark:text-dark-primary tabular-nums">
                    {item.period}
                  </span>
                  <span className="font-label text-label-sm uppercase text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {item.level}
                  </span>
                </div>
                <h3 className="font-headline text-title-md lg:text-title-lg text-light-on-surface dark:text-dark-on-surface">
                  {item.degree}
                </h3>
                <p className="font-body text-body-sm lg:text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {item.institution}
                </p>
              </div>

              {(item.highlights || item.score) && (
                <div className="pt-md border-t border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-between gap-md">
                  <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {item.is_brief ? 'Secondary Schooling' : item.highlights || item.level}
                  </span>
                  {item.score && (
                    <span className="font-label text-label-md text-light-tertiary dark:text-dark-tertiary tabular-nums shrink-0">
                      {item.score}
                    </span>
                  )}
                </div>
              )}
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
