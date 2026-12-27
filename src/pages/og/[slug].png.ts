import type { APIRoute } from 'astro';
import { renderCard } from '../../utils/og';
import { providers, type Provider } from '../../utils/providers';
import { logoFileFor } from '../../utils/logos';
import { pageText } from '../../utils/provider-content';

const colors: Record<string, string> = { Ja: '#34ff91', Delvist: '#ffce75', Nej: '#ff829f' };
const fullCount = providers.filter((provider) => provider.ipv6 && !provider.partial).length;

export function getStaticPaths() {
  return [
    { params: { slug: 'forside' } },
    { params: { slug: 'bidragydere' } },
    ...providers.map((provider) => ({ params: { slug: provider.slug }, props: { provider } })),
  ];
}

export const GET: APIRoute = ({ params, props }) => {
  const { provider } = props as { provider?: Provider };
  if (params.slug === 'bidragydere') {
    return renderCard({ heading: 'Bidragydere', text: 'Menneskene bag det åbne projekt om IPv6 i Danmark.' });
  }
  if (!provider) {
    return renderCard({
      heading: 'Hvem har IPv6?',
      text: `${fullCount} af ${providers.length} danske internetudbydere har fuld IPv6. Se listen, og test din egen forbindelse.`,
    });
  }
  // The answer starts with "Ja.", "Nej." or "Delvist.", which the card shows on its own line.
  const [word = '', ...rest] = pageText(provider, '').answer.split('. ');
  return renderCard({
    heading: `Har ${provider.name} IPv6?`,
    verdict: { word, color: colors[word] ?? '#fff' },
    text: rest.join('. '),
    logo: provider.url ? logoFileFor(provider.url) : undefined,
  });
};
