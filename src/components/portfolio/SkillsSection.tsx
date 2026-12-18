import { BarChart2, BrainCircuit, Code2, Database } from 'lucide-react';
import type { SkillItem } from '../../types/portfolio';

interface SkillsSectionProps {
  skills: SkillItem[];
}

function pickCategoryIcon(category: string, index: number) {
  const lower = category.toLowerCase();
  if (lower.includes('machine') || lower.includes('ai')) {
    return { Icon: BrainCircuit, colorClass: 'text-light-secondary dark:text-dark-secondary' };
  }
  if (lower.includes('big data') || lower.includes('pipeline') || lower.includes('data')) {
    return { Icon: Database, colorClass: 'text-light-primary dark:text-dark-primary' };
  }
  if (lower.includes('analytic') || lower.includes('visual') || lower.includes('tool')) {
    return { Icon: BarChart2, colorClass: 'text-light-tertiary dark:text-dark-tertiary' };
  }
  const palette = [
    'text-light-primary dark:text-dark-primary',
    'text-light-secondary dark:text-dark-secondary',
    'text-light-primary dark:text-dark-primary',
    'text-light-tertiary dark:text-dark-tertiary',
  ];
  return { Icon: Code2, colorClass: palette[index % palette.length] };
}

export function SkillsSection({ skills }: SkillsSectionProps) {
  const grouped = skills.reduce<Record<string, SkillItem[]>>((acc, skill) => {
    const key = skill.category || 'Technical Skills';
    if (!acc[key]) acc[key] = [];
    acc[key].push(skill);
    return acc;
  }, {});

  const categories = Object.entries(grouped);

  return (
    <section
      id="skills"
      className="py-xl lg:py-section border-t border-light-outline-variant dark:border-dark-outline-variant"
    >
      <div className="flex flex-col gap-xs lg:gap-sm mb-lg lg:mb-2xl">
        <span className="font-label text-label-sm lg:text-label-md uppercase text-light-primary dark:text-dark-primary">
          02 — SKILLS
        </span>
        <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface dark:text-dark-on-surface">
          Technical Skills
        </h2>
        <div className="w-12 lg:w-16 h-0.5 bg-light-primary dark:bg-dark-primary" />
      </div>

      {categories.length === 0 ? (
        <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
          Skills can be added and organized via the Admin Dashboard.
        </p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-md lg:gap-lg items-stretch">
          {categories.map(([category, items], index) => {
            const { Icon, colorClass } = pickCategoryIcon(category, index);
            return (
              <article
                key={category}
                className="rounded-xl border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container dark:bg-dark-surface-container p-md lg:p-lg flex flex-col gap-md"
              >
                <div className="flex items-center gap-sm">
                  <Icon className={`w-5 h-5 ${colorClass}`} aria-hidden="true" />
                  <h3 className="font-headline text-title-md lg:text-title-lg text-light-on-surface dark:text-dark-on-surface">
                    {category}
                  </h3>
                </div>
                <div className="flex flex-wrap gap-sm">
                  {items.map((skill) => (
                    <span
                      key={skill.id}
                      className="px-md py-xs rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low font-label text-label-sm lg:text-label-md text-light-on-surface dark:text-dark-on-surface"
                    >
                      {skill.name}
                    </span>
                  ))}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
