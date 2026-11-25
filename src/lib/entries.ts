export type Entry = { id: string; data: { pubDate: Date } };

const byDateDesc = (a: Entry, b: Entry) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf();

/** Newest entries in `lang`, topped up with `otherLang` ones (flagged unavailable) up to `count`. */
export function pickLatest<T extends Entry>(entries: T[], lang: string, otherLang: string, count = Infinity) {
  const inLang = (l: string) => entries.filter(e => e.id.startsWith(`${l}/`)).sort(byDateDesc);
  const native = inLang(lang).slice(0, count);
  const filler = inLang(otherLang).slice(0, Math.max(0, count - native.length));
  return [
    ...native.map(entry => ({ entry, unavailable: false, lang })),
    ...filler.map(entry => ({ entry, unavailable: true, lang: otherLang })),
  ].map(x => ({ ...x, slug: x.entry.id.split('/').slice(1).join('/').replace(/\.[^/.]+$/, '') }));
}
