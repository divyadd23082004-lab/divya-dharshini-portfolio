import { BarChart3, GraduationCap, MapPin, Target, Terminal } from 'lucide-react';
import type { AboutData } from '../../types/portfolio';

interface AboutSectionProps {
  about: AboutData;
  fullName: string;
  fallbackPhotoUrl: string | null;
}

export function AboutSection({ about, fullName, fallbackPhotoUrl }: AboutSectionProps) {
  const photoSrc = about.profile_image_url || fallbackPhotoUrl || '/images/profile-photo.png';

  const glanceItems = [
    {
      icon: GraduationCap,
      label: 'Education',
      value: about.education_summary,
    },
    {
      icon: Target,
      label: 'Career Interests',
      value: about.career_interests,
    },
    {
      icon: Terminal,
      label: 'Core Stack',
      value: about.core_stack,
    },
    {
      icon: MapPin,
      label: 'Location',
      value: about.location_note,
    },
  ].filter((item) => Boolean(item.value));

  return (
    <section
      id="about"
      className="py-xl lg:py-section border-t border-light-outline-variant dark:border-dark-outline-variant"
    >
      <div className="flex flex-col gap-xs lg:gap-sm mb-lg lg:mb-2xl">
        <span className="font-label text-label-sm lg:text-label-md uppercase text-light-primary dark:text-dark-primary">
          01 — ABOUT
        </span>
        <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface dark:text-dark-on-surface">
          About Me
        </h2>
        <div className="w-12 lg:w-16 h-0.5 bg-light-primary dark:bg-dark-primary" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-lg lg:gap-2xl items-start">
        {/* Narrative + Profile Photo (Left 7 cols on desktop) */}
        <div className="lg:col-span-7 flex flex-col gap-lg">
          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-lg">
            {/* Profile Photo in About Section */}
            <div className="shrink-0 w-36 sm:w-40 rounded-xl p-1 bg-gradient-to-br from-electric-teal via-soft-violet to-electric-teal/40">
              <div className="rounded-xl overflow-hidden bg-light-surface-container dark:bg-dark-surface-container">
                <img
                  src={photoSrc}
                  alt={`${fullName} portrait`}
                  className="w-full h-44 sm:h-48 object-cover object-top"
                  loading="lazy"
                />
              </div>
            </div>

            <div className="flex flex-col gap-md">
              <p className="font-body text-body-sm lg:text-body-lg text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty">
                {about.bio_primary}
              </p>
              {about.bio_secondary && (
                <p className="font-body text-body-sm lg:text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty">
                  {about.bio_secondary}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* At a Glance Card (Right 5 cols on desktop) */}
        <article className="lg:col-span-5 rounded-xl border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container dark:bg-dark-surface-container p-md lg:p-lg flex flex-col gap-md">
          <header className="pb-sm border-b border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-between">
            <h3 className="font-headline text-title-md lg:text-title-lg text-light-on-surface dark:text-dark-on-surface">
              At a Glance
            </h3>
            <BarChart3 className="w-5 h-5 text-light-primary dark:text-dark-primary" aria-hidden="true" />
          </header>

          <div className="flex flex-col gap-md">
            {glanceItems.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.label} className="flex items-start gap-md">
                  <Icon
                    className="w-4 h-4 mt-1 shrink-0 text-light-primary dark:text-dark-primary"
                    aria-hidden="true"
                  />
                  <div className="flex flex-col">
                    <span className="font-label text-label-sm uppercase text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      {item.label}
                    </span>
                    <span className="font-body text-body-sm text-light-on-surface dark:text-dark-on-surface">
                      {item.value}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </article>
      </div>
    </section>
  );
}
