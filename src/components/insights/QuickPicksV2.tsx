import type { EvidenceStandard } from "@/lib/insights/evidence";
import type {
  InsightReference,
  PickV2Item,
  ProductV2,
} from "@/lib/insights/types";

type QuickPicksV2Props = {
  picks: PickV2Item[];
  products: ProductV2[];
  references: Record<string, InsightReference>;
  evidenceStandard?: EvidenceStandard;
  /** Retained for component API compatibility; Quick Picks displays the simplified two-column layout. */
  quietEvidence?: boolean;
};

/** Maps canonical product IDs to their rendered heading anchors inside `#products`. */
const PRODUCT_SECTION_ANCHORS: Record<string, string> = {
  dots: "#dots-from-openai",
  duet: "#claude-duet-from-anthropic",
  gemini: "#gemini-agent-from-google",
  muse: "#muse-from-meta",
  grok: "#grok-bot-from-xai",
  instinct: "#instinct-a-start-up",
};

/** Concise availability restrictions shown alongside relevant product recommendations. */
const PRODUCT_AVAILABILITY_NOTES: Record<string, string> = {
  gemini: "US, Canada, Australia & South Korea only — not India yet",
  grok: "country coverage not confirmed",
  instinct: "invite-only; no WhatsApp in India",
};

function capitalize(s: string): string {
  return s ? s.charAt(0).toUpperCase() + s.slice(1) : s;
}

function renderRecommendations(
  pick: PickV2Item,
  products: ProductV2[],
) {
  const byId = new Map(products.map((p) => [p.id, p.name]));
  const notes: string[] = [];

  const links = pick.try_first.map((id, idx) => {
    const productName = byId.get(id) ?? capitalize(id);
    const href = PRODUCT_SECTION_ANCHORS[id] ?? "#compare";
    const avail = PRODUCT_AVAILABILITY_NOTES[id];
    if (avail) {
      const prefix = pick.try_first.length > 1 ? `${productName}: ` : "";
      notes.push(`${prefix}${avail}`);
    }

    return (
      <span key={`${id}-${idx}`} className="inline">
        {idx > 0 ? (
          <span aria-hidden="true" className="mx-1.5 font-sans text-[13px] font-normal text-mute">
            or
          </span>
        ) : null}
        <a
          href={href}
          className="underline decoration-signal/35 underline-offset-4 transition-colors hover:text-ink-900 hover:decoration-ink-900"
        >
          {productName}
        </a>
      </span>
    );
  });

  // Preserve the practical approval reminder on the booking/shopping row
  const hasBookingCaveat =
    /booking|shopping/i.test(pick.job) && pick.try_first.includes("grok");

  return (
    <div>
      <div className="font-serif text-[1.08rem] font-medium leading-[1.35] text-signal">
        {links}
        {hasBookingCaveat ? (
          <span className="font-sans text-[13px] font-normal text-ink/78">
            , with approvals on
          </span>
        ) : null}
      </div>
      {notes.length > 0 ? (
        <p className="mt-1 text-[12.5px] leading-[1.45] text-mute">
          {notes.join(" · ")}
        </p>
      ) : null}
    </div>
  );
}

/**
 * K4 — Simplified two-column Quick Picks ("If you want help with…" and "Try first").
 * Links each recommended agent directly to its `#products` section and retains
 * concise country/invite availability restrictions alongside relevant picks.
 * Underlying research data remains intact in `comparison.json` without cluttering
 * the quick-pick view.
 */
export function QuickPicksV2({ picks, products }: QuickPicksV2Props) {
  if (!picks.length) return null;

  return (
    <div className="my-7">
      {/* Mobile cards (< 768px) */}
      <div className="grid gap-3 md:hidden">
        {picks.map((pick, idx) => (
          <div
            key={idx}
            className="rounded-xl border border-paper-line bg-ashvi-white px-4 py-4"
          >
            <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-mute">
              If you want help with…
            </p>
            <p className="mt-1 text-[15px] font-medium leading-[1.42] text-ink-900">
              {pick.job}
            </p>
            <div className="mt-3 border-t border-paper-line/80 pt-2.5">
              <p className="mb-1 font-mono text-[10px] uppercase tracking-[0.14em] text-mute">
                Try first
              </p>
              {renderRecommendations(pick, products)}
            </div>
          </div>
        ))}
      </div>

      {/* Tablet & Desktop two-column table (≥ 768px) */}
      <div className="hidden overflow-hidden rounded-xl border border-paper-line bg-ashvi-white md:block">
        <table className="w-full border-collapse text-left text-[14.5px] leading-[1.55]">
          <thead>
            <tr className="border-b border-paper-line bg-paper">
              <th
                scope="col"
                className="w-[54%] px-5 py-3 font-mono text-[10.5px] font-medium uppercase tracking-[0.14em] text-mute"
              >
                If you want help with…
              </th>
              <th
                scope="col"
                className="w-[46%] px-5 py-3 font-mono text-[10.5px] font-medium uppercase tracking-[0.14em] text-mute"
              >
                Try first
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-paper-line">
            {picks.map((pick, idx) => (
              <tr key={idx} className="align-top transition-colors hover:bg-paper/50">
                <th
                  scope="row"
                  className="px-5 py-3.5 font-medium text-ink-900"
                >
                  {pick.job}
                </th>
                <td className="px-5 py-3.5">
                  {renderRecommendations(pick, products)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
