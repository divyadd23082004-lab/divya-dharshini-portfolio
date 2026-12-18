import { useMemo, useState } from 'react';
import { ArrowRight, ExternalLink, Github, X } from 'lucide-react';
import type { ProjectItem } from '../../types/portfolio';

interface ProjectsSectionProps {
  projects: ProjectItem[];
}

const FILTER_OPTIONS = [
  { id: 'all', label: 'All' },
  { id: 'ml', label: 'ML / AI' },
  { id: 'bigdata', label: 'Big Data' },
  { id: 'analytics', label: 'Analytics' },
];

export function ProjectsSection({ projects }: ProjectsSectionProps) {
  const [activeFilter, setActiveFilter] = useState('all');
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);

  const filteredProjects = useMemo(() => {
    if (activeFilter === 'all') return projects;
    return projects.filter((project) => project.category === activeFilter);
  }, [projects, activeFilter]);

  return (
    <section
      id="projects"
      className="py-xl lg:py-section border-t border-light-outline-variant dark:border-dark-outline-variant"
    >
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-md md:gap-lg mb-lg lg:mb-2xl">
        <div className="flex flex-col gap-xs lg:gap-sm">
          <span className="font-label text-label-sm lg:text-label-md uppercase text-light-primary dark:text-dark-primary">
            03 — PROJECTS
          </span>
          <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface dark:text-dark-on-surface">
            Featured Projects
          </h2>
          <div className="w-12 lg:w-16 h-0.5 bg-light-primary dark:bg-dark-primary" />
        </div>

        {/* Filter Chips */}
        <div className="flex flex-wrap items-center gap-sm" role="group" aria-label="Filter projects by category">
          {FILTER_OPTIONS.map((option) => {
            const active = activeFilter === option.id;
            return (
              <button
                key={option.id}
                type="button"
                aria-pressed={active}
                onClick={() => setActiveFilter(option.id)}
                className={
                  active
                    ? 'px-md py-xs rounded-full bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container font-label text-label-sm transition-colors duration-state-change'
                    : 'px-md py-xs rounded-full border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface-variant dark:text-dark-on-surface-variant font-label text-label-sm hover:border-electric-teal transition-colors duration-state-change'
                }
              >
                {option.label}
              </button>
            );
          })}
        </div>
      </div>

      {filteredProjects.length === 0 ? (
        <div className="rounded-xl border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container dark:bg-dark-surface-container p-lg text-center">
          <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
            No projects match this filter yet.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-md lg:gap-lg items-stretch">
          {filteredProjects.map((project) => (
            <article
              key={project.id}
              className="group rounded-xl border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container dark:bg-dark-surface-container p-md lg:p-lg flex flex-col justify-between gap-md transition-all duration-card-hover ease-card-hover hover:-translate-y-1 hover:border-electric-teal"
            >
              <div className="flex flex-col gap-md">
                {project.image_url && (
                  <div className="rounded-lg overflow-hidden border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low">
                    <img
                      src={project.image_url}
                      alt={project.title}
                      className="w-full h-44 object-cover"
                      loading="lazy"
                    />
                  </div>
                )}

                <header className="flex items-start justify-between gap-md">
                  <div className="flex flex-col gap-xs">
                    <span className="font-label text-label-sm uppercase text-light-primary dark:text-dark-primary">
                      {project.category_label}
                    </span>
                    <h3 className="font-headline text-title-md lg:text-title-lg text-light-on-surface dark:text-dark-on-surface">
                      {project.title}
                    </h3>
                  </div>

                  {project.metric_badge && (
                    <span className="px-sm lg:px-md py-xs rounded-full bg-light-tertiary-container dark:bg-dark-tertiary-container text-light-on-tertiary-container dark:text-dark-on-tertiary-container font-label text-label-sm tabular-nums shrink-0">
                      {project.metric_badge}
                    </span>
                  )}
                </header>

                {project.description ? (
                  <p className="font-body text-body-sm lg:text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty">
                    {project.description}
                  </p>
                ) : (
                  <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant italic">
                    Detailed project summary and evaluation metrics can be added via the Admin Dashboard.
                  </p>
                )}

                {project.technologies.length > 0 && (
                  <div className="flex flex-wrap gap-xs">
                    {project.technologies.map((tech) => (
                      <span
                        key={tech}
                        className="px-sm py-xs rounded-sm border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <footer className="pt-md border-t border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-between gap-md">
                <button
                  type="button"
                  onClick={() => setSelectedProject(project)}
                  className="inline-flex items-center gap-sm font-body text-label-lg text-light-primary dark:text-dark-primary hover:underline"
                >
                  <span>Inspect Project</span>
                  <ArrowRight
                    className="w-4 h-4 transition-transform duration-card-hover group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                </button>

                <div className="flex items-center gap-sm">
                  {project.github_url && (
                    <a
                      href={project.github_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`GitHub repository for ${project.title}`}
                      className="p-xs rounded-md border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-primary dark:hover:text-dark-primary hover:border-electric-teal transition-colors"
                    >
                      <Github className="w-4 h-4" aria-hidden="true" />
                    </a>
                  )}
                  {project.demo_url && (
                    <a
                      href={project.demo_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Live demo for ${project.title}`}
                      className="p-xs rounded-md border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-primary dark:hover:text-dark-primary hover:border-electric-teal transition-colors"
                    >
                      <ExternalLink className="w-4 h-4" aria-hidden="true" />
                    </a>
                  )}
                </div>
              </footer>
            </article>
          ))}
        </div>
      )}

      {/* Project Detail Modal */}
      {selectedProject && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="project-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-md bg-midnight-navy/75 backdrop-blur-sm"
          onClick={() => setSelectedProject(null)}
        >
          <div
            className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-xl border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container dark:bg-dark-surface-container p-lg flex flex-col gap-md"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-md pb-md border-b border-light-outline-variant dark:border-dark-outline-variant">
              <div className="flex flex-col gap-xs">
                <span className="font-label text-label-sm uppercase text-light-primary dark:text-dark-primary">
                  {selectedProject.category_label}
                </span>
                <h3
                  id="project-modal-title"
                  className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface"
                >
                  {selectedProject.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedProject(null)}
                aria-label="Close project details"
                className="w-9 h-9 rounded-md border border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-center text-light-on-surface dark:text-dark-on-surface hover:border-electric-teal"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            {selectedProject.image_url && (
              <div className="rounded-lg overflow-hidden border border-light-outline-variant dark:border-dark-outline-variant">
                <img
                  src={selectedProject.image_url}
                  alt={selectedProject.title}
                  className="w-full max-h-64 object-cover"
                />
              </div>
            )}

            {selectedProject.metric_badge && (
              <div>
                <span className="inline-flex px-md py-xs rounded-full bg-light-tertiary-container dark:bg-dark-tertiary-container text-light-on-tertiary-container dark:text-dark-on-tertiary-container font-label text-label-sm tabular-nums">
                  {selectedProject.metric_badge}
                </span>
              </div>
            )}

            {selectedProject.description ? (
              <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                {selectedProject.description}
              </p>
            ) : (
              <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant italic">
                Full project description and metrics have not been entered yet. Update this record in the Admin Dashboard.
              </p>
            )}

            {selectedProject.highlights.length > 0 && (
              <div className="flex flex-col gap-xs">
                <h4 className="font-label text-label-sm uppercase text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Verified Outcomes
                </h4>
                <ul className="list-disc pl-lg flex flex-col gap-xs font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {selectedProject.highlights.map((item, idx) => (
                    <li key={idx}>{item}</li>
                  ))}
                </ul>
              </div>
            )}

            {selectedProject.technologies.length > 0 && (
              <div className="flex flex-wrap gap-xs pt-xs">
                {selectedProject.technologies.map((tech) => (
                  <span
                    key={tech}
                    className="px-sm py-xs rounded-sm border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-sm text-light-on-surface dark:text-dark-on-surface"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            )}

            {(selectedProject.github_url || selectedProject.demo_url) && (
              <div className="flex flex-wrap gap-sm pt-md border-t border-light-outline-variant dark:border-dark-outline-variant">
                {selectedProject.github_url && (
                  <a
                    href={selectedProject.github_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-sm px-md py-sm rounded-md bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-body text-label-lg"
                  >
                    <Github className="w-4 h-4" aria-hidden="true" />
                    <span>View Repository</span>
                  </a>
                )}
                {selectedProject.demo_url && (
                  <a
                    href={selectedProject.demo_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-sm px-md py-sm rounded-md border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface font-body text-label-lg hover:border-electric-teal"
                  >
                    <ExternalLink className="w-4 h-4" aria-hidden="true" />
                    <span>Live Demo</span>
                  </a>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
