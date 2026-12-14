import React, { useEffect, useRef } from 'react';
import { initProjCanvas } from '../utils/threeScenes';

export default function ProjectsSection({ introDone, projects }) {
  const secRef = useRef(null);
  const canvasRef = useRef(null);

  useEffect(() => {
    if (!introDone || !secRef.current) return undefined;
    let cleanupThree = () => {};
    let loaded = false;

    const obs = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && !loaded) {
          loaded = true;
          cleanupThree = initProjCanvas(canvasRef.current, secRef.current);
          obs.disconnect();
        }
      },
      { root: null, rootMargin: '300px 0px', threshold: 0 }
    );
    obs.observe(secRef.current);

    return () => {
      obs.disconnect();
      cleanupThree();
    };
  }, [introDone]);

  return (
    <section id="projects" ref={secRef}>
      <canvas id="proj-canvas" ref={canvasRef} />
      <div className="proj-inner">
        <div className="sec-tag rev">What I&apos;ve Built</div>
        <h2 className="sec-title rev">
          Featured <span className="dim">Projects.</span>
        </h2>
        <div className="proj-grid">
          {projects.map((project) => {
            const cardContent = (
              <>
                {project.live && (
                  <div className="live-badge">
                    <span className="live-dot" />
                    LIVE
                  </div>
                )}
                <div className="proj-num">{project.num}</div>
                <div className="proj-title">{project.title}</div>
                <p className="proj-desc">{project.description}</p>
                <div className="proj-footer">
                  <div className="proj-tags">
                    {project.tags.map((tag) => (
                      <span className="proj-tag" key={tag}>
                        {tag}
                      </span>
                    ))}
                  </div>
                  <div className="proj-arrow">↗</div>
                </div>
              </>
            );

            if (project.url) {
              return (
                <a
                  key={project.num}
                  href={project.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="proj-c rev"
                  style={project.delay ? { transitionDelay: project.delay } : undefined}
                >
                  {cardContent}
                </a>
              );
            }

            return (
              <div
                key={project.num}
                className="proj-c rev"
                style={project.delay ? { transitionDelay: project.delay } : undefined}
              >
                {cardContent}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
