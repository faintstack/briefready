import { unresolved, type Point } from "./brief";
import type { Item } from "./draft";
import { findQuote } from "./source";

export type Relation = "new" | "changed" | "conflicting" | "unchanged";
type Comparison = {
  target: number | null;
  relation: Relation;
  contradicts: boolean;
};
export type Proposal = {
  kind: Exclude<Relation, "unchanged">;
  target: number | null;
  point: Point;
};
export type Review = {
  proposals: Proposal[];
  unanswered: string[];
  unavailable: boolean;
  issue?: string;
};

export function compare(
  items: Item[],
  checked: Point[],
  links: Comparison[],
): Proposal[] {
  const proposals: Proposal[] = [];
  checked.forEach((point, i) => {
    const { target, relation, contradicts } = links[i];
    const missing = items.findIndex(
      (p) =>
        p.category === point.category &&
        (p.status === "missing" || p.status === "not checked"),
    );
    // A new requirement can share a category with an existing deliverable.
    const index =
      relation !== "new" &&
      target !== null &&
      items[target]?.category === point.category
        ? target
        : missing;
    const old = items[index];
    if (
      old &&
      old.status !== "missing" &&
      old.status !== "not checked" &&
      relation === "unchanged" &&
      point.quote &&
      !contradicts
    )
      return;
    const kind =
      contradicts || relation === "conflicting"
        ? "conflicting"
        : !old || old.status === "missing" || old.status === "not checked"
          ? "new"
          : "changed";
    proposals.push({
      kind,
      target: old ? index : null,
      point: {
        ...point,
        status: kind === "conflicting" ? "unclear" : point.status,
        blocker: old ? old.blocker : point.blocker,
      },
    });
  });
  return proposals;
}
export function unanswered(items: Item[], proposals: Proposal[]) {
  return [
    ...new Set(
      items
        .filter(
          (p, i) =>
            unresolved(p) &&
            !proposals.some(
              (change) =>
                change.target === i &&
                change.kind !== "conflicting" &&
                change.point.status === "confirmed",
            ),
        )
        .map((p) => p.category),
    ),
  ];
}
export function applyReply(items: Item[], reply: string, selected: Proposal[]) {
  const next = items.slice();
  for (const { point, target } of selected) {
    if (point.flag !== "none" || !findQuote(reply, point.quote)) continue;
    const item = { ...point, replySource: reply };
    if (target === null) {
      next.push(item);
      continue;
    }
    const old = items[target];
    if (old?.category !== point.category) continue;
    // Several selected additions may fill one empty checklist category.
    if (
      next[target] !== old &&
      (old.status === "missing" || old.status === "not checked")
    )
      next.push(item);
    else next[target] = item;
  }
  return next;
}
