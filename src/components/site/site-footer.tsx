import Link from "next/link";

import { footerColumns } from "./site-data";
import { SuperplaneMark } from "./superplane-mark";

export function SiteFooter() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="mt-6 border-t border-[var(--border)] pt-10 pb-6 lg:pt-14 lg:pb-10">
      <div className="grid gap-10 xl:grid-cols-12 xl:gap-12">
        <div className="min-w-0 xl:col-span-4">
          <div className="flex items-center gap-3 text-[var(--cloud)]">
            <SuperplaneMark />
            <span className="text-[1.65rem] font-semibold tracking-[-0.05em] text-[var(--cloud)]">
              superplane
            </span>
          </div>
          <p className="eyebrow mt-5">Community</p>
          <p className="mt-3 max-w-md text-base leading-7 text-[var(--muted)]">
            Learn AI-first platform engineering with hands-on workflows,
            templates, and real-world DevOps automation.
          </p>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <a
              href="https://superplane.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="btn-primary h-11 px-5 text-sm"
            >
              Run Superplane
            </a>
            <a
              href="https://docs.superplane.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="btn-secondary h-11 px-5 text-sm"
            >
              View Docs
            </a>
          </div>
        </div>

        <nav
          aria-label="Footer"
          className="grid min-w-0 gap-8 sm:grid-cols-2 lg:grid-cols-4 xl:col-span-8"
        >
          {footerColumns.map((column) => (
            <div key={column.title}>
              <h3 className="font-mono text-sm font-medium uppercase tracking-[0.04em] text-[var(--cloud)]">
                {column.title}
              </h3>
              <ul className="mt-4 space-y-3">
                {column.links.map((link) => (
                  <li key={link.label}>
                    {link.href.startsWith("http") ? (
                      <a
                        href={link.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-sm leading-6 text-[var(--muted)] transition hover:text-[var(--cloud)] hover:underline hover:underline-offset-4"
                      >
                        {link.label}
                      </a>
                    ) : (
                      <Link
                        href={link.href}
                        className="text-sm leading-6 text-[var(--muted)] transition hover:text-[var(--cloud)] hover:underline hover:underline-offset-4"
                      >
                        {link.label}
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
      </div>

      <div className="mt-10 flex flex-col gap-4 border-t border-[var(--border)] pt-6 text-xs leading-6 text-[var(--muted)] lg:flex-row lg:items-start lg:justify-between">
        <div>
          <p>
            © {currentYear} Superplane Community. Built for learning
            AI-first platform engineering.
          </p>
          <p className="mt-2">
            Superplane Community is for educational purposes and workflow
            experimentation.
          </p>
        </div>

        <p className="max-w-lg text-left lg:text-right">
          Learn how engineers and agents run operations together using
          Superplane.
        </p>
      </div>
    </footer>
  );
}
