import Link from "next/link";
import { isExternalHref, sanitizeHref } from "@/lib/insights/sanitize";
import type { AuthorProfile } from "@/lib/insights/types";

type AuthorProfileCardProps = {
  author: AuthorProfile;
};

export function AuthorProfileCard({ author }: AuthorProfileCardProps) {
  const safeAuthorUrl = sanitizeHref(author.url);
  const initials = author.name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");

  return (
    <section
      id="author"
      aria-label="About the author"
      className="mt-14 border-t border-paper-line pt-10"
    >
      <p className="font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-mute">
        Author
      </p>

      <div className="mt-4 flex flex-col gap-5 sm:flex-row sm:items-start">
        {author.avatar ? (
          // eslint-disable-next-line @next/next/no-img-element -- author avatar
          <img
            src={author.avatar}
            alt={author.name}
            width={56}
            height={56}
            className="h-14 w-14 shrink-0 rounded-full border border-paper-line object-cover"
          />
        ) : (
          <div
            aria-hidden="true"
            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-ink-900 font-mono text-[13px] font-medium tracking-[0.06em] text-ashvi-white"
          >
            {initials}
          </div>
        )}

        <div className="min-w-0">
          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <h2 className="font-serif text-[1.25rem] font-medium tracking-[-0.015em] text-ink-900">
              {author.name}
            </h2>
            <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-signal">
              {author.role}
            </span>
          </div>
          <p className="mt-2 max-w-[40rem] text-[15px] leading-[1.68] text-ink/75">
            {author.bio}
          </p>
          {safeAuthorUrl ? (
            <div className="mt-3">
              {isExternalHref(safeAuthorUrl) ? (
                <a
                  href={safeAuthorUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[13.5px] font-medium text-signal underline decoration-signal/35 underline-offset-4 hover:text-ink-900"
                >
                  Author profile ↗
                </a>
              ) : (
                <Link
                  href={safeAuthorUrl}
                  className="text-[13.5px] font-medium text-signal underline decoration-signal/35 underline-offset-4 hover:text-ink-900"
                >
                  Learn more about {author.name} →
                </Link>
              )}
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}
