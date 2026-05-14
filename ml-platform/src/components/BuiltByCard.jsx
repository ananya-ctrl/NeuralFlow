import { Mail, Instagram, Github } from 'lucide-react';

export default function BuiltByCard() {
  return (
    <div className="built-by-card p-8 md:p-10">
      <div className="flex flex-col md:flex-row gap-8 items-start">

        {/* ── Avatar column ── */}
        <div className="flex flex-col items-center gap-3 flex-shrink-0">
          <div className="built-by-avatar w-20 h-20 text-xl">
            AJ
          </div>
          <span className="built-by-role">Founder</span>
        </div>

        {/* ── Content column ── */}
        <div className="flex flex-col gap-4 flex-1 min-w-0">

          {/* Label row */}
          <div className="flex items-center gap-2">
            <span className="built-by-dot" />
            <span className="built-by-label">Built By</span>
          </div>

          {/* Name */}
          <h2 className="built-by-name text-4xl md:text-5xl m-0">
            Ananya Jain
          </h2>

          {/* Tagline */}
          <p className="built-by-tagline text-lg m-0">
            I learn the machines, so you can master them.
          </p>

          {/* Description */}
          <p className="built-by-desc text-sm m-0 max-w-xl">
            NeuralFlow was built from scratch to make machine learning feel less scary and more
            exciting — for every student, every curious mind, and every builder who ever stared at
            a dataset wondering where to begin.
          </p>

          {/* Contact pills */}
          <div className="flex flex-wrap gap-3 mt-2">
            <a href="mailto:ananyajain2103@gmail.com" className="built-by-pill">
              <Mail size={14} />
              ananyajain2103@gmail.com
            </a>

            <a
              href="https://instagram.com/btw.its.ananyaa"
              target="_blank"
              rel="noreferrer"
              className="built-by-pill"
            >
              <Instagram size={14} />
              btw.its.ananyaa
            </a>

            <a
              href="https://github.com/ananya-ctrl"
              target="_blank"
              rel="noreferrer"
              className="built-by-pill"
            >
              <Github size={14} />
              ananya-ctrl
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
