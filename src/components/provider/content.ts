import type { Provider } from '../directory/providers';
import { labels, sortTechnologies, supportOn, type Support } from '../directory/technologies';

const list = new Intl.ListFormat('da', { type: 'conjunction' });
// "Fiber" reads as "fiber" mid-sentence, while "xDSL" keeps its casing.
const inSentence = (item: string) => (item === 'xdsl' ? 'xDSL' : (labels[item] ?? item).toLowerCase());

export function technologiesWith(provider: Provider, support: Support) {
  return sortTechnologies(provider.technologies).filter((item) => supportOn(provider, item) === support);
}

function answer(provider: Provider) {
  const { name } = provider;
  if (!provider.ipv6) {
    const sentence = `${name} tilbyder ikke IPv6 til nogen kunder på nuværende tidspunkt.`;
    return { word: 'Nej', sentence, short: '', extra: '' };
  }
  if (!provider.partial) {
    const customers = provider.b2b ? 'erhvervskunder' : 'kunder';
    const sentence = `Alle ${customers} hos ${name} har mulighed for at få IPv6.`;
    const only = provider.technologies?.length === 1 ? provider.technologies[0] : undefined;
    return { word: 'Ja', sentence, short: only ? `, på ${inSentence(only)}` : '', extra: '' };
  }
  const yes = technologiesWith(provider, 'ja').map(inSentence);
  const no = technologiesWith(provider, 'nej').map(inSentence);
  const unknown = technologiesWith(provider, 'ukendt').map(inSentence);
  if (provider.remark || !yes.length) {
    const remark = provider.remark?.toLowerCase();
    const sentence = remark ? `IPv6 hos ${name} er begrænset: ${remark}.` : `Nogle kunder hos ${name} kan få IPv6.`;
    return { word: 'Delvist', sentence, short: remark ? `: ${remark}` : '', extra: '' };
  }
  const except = no.length ? `, men ikke på ${list.format(no)}` : '';
  return {
    word: 'Delvist',
    sentence: `${name} har IPv6 på ${list.format(yes)}${except}.`,
    short: `: ${[`${list.format(yes)} ja`, ...(no.length ? [`${list.format(no)} nej`] : [])].join(', ')}`,
    extra: unknown.length ? ` For ${list.format(unknown)} er det ukendt.` : '',
  };
}

export const lastReported = (provider: Provider) =>
  provider.sources
    ?.map((source) => source.date)
    .filter((date) => date !== undefined)
    .sort()
    .at(-1);
export const ageOf = (date?: string) => (date ? new Date().getFullYear() - Number(date.slice(0, 4)) : 0);

export function pageText(provider: Provider, date: string) {
  const { word, sentence, short, extra } = answer(provider);
  const prefix = provider.assignedprefix ? 'præfiks, ' : '';
  const contents = !provider.ipv6
    ? 'Se kilder og udbydere, der har IPv6.'
    : provider.partial
      ? `Se ${prefix}kilder og andre udbydere med IPv6.`
      : `Se ${prefix}kilder, og test din egen forbindelse.`;
  return {
    heading: `Har ${provider.name} IPv6?`,
    answer: `${word}. ${sentence}${extra}`,
    title: `Har ${provider.name} IPv6? ${word}${short}`,
    description: `${sentence} ${contents} Senest oplyst ${date}.`,
  };
}

// Consumers are not offered business-only providers as alternatives.
export function alternatives(provider: Provider, all: Provider[]) {
  const supported = technologiesWith(provider, 'ja');
  const technologies = supported.length ? supported : sortTechnologies(provider.technologies);
  const matches = all.filter(
    (other) =>
      other !== provider &&
      other.ipv6 &&
      !other.partial &&
      (provider.b2b || !other.b2b) &&
      other.technologies?.some((item) => technologies.includes(item)),
  );
  const names = technologies.map(inSentence);
  const joined = new Intl.ListFormat('da', { type: 'disjunction' }).format(names);
  const lead = provider.ipv6 && !provider.partial ? 'Andre udbydere' : 'Udbydere';
  return { heading: `${lead} med fuld IPv6 på ${joined}`, providers: matches.slice(0, 5) };
}
