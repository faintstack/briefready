import { findQuote } from "./source";
import { title, type Item } from "./draft";

export function signoff(message: string, items: Item[]) {
  const scope = new Set<string>();
  const pending = new Set<string>();
  const criteria = new Set<string>();
  for (const item of items) {
    // Freelancer approval does not turn an interpretation into client agreement.
    const match =
      item.status === "confirmed" &&
      item.flag === "none" &&
      findQuote(item.replySource ?? message, item.quote);
    if (!match) pending.add(title(item.category));
    else if (item.category === "definition of done") criteria.add(match.quote);
    else scope.add(match.quote);
  }
  return { scope: [...scope], pending: [...pending], criteria: [...criteria] };
}
