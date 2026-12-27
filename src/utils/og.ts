import { readFile } from 'node:fs/promises';
import satori from 'satori';
import sharp from 'sharp';
import { groups } from './site-name-bits';

export const size = { width: 1200, height: 630 };

type Card = { heading: string; verdict?: { word: string; color: string }; text: string; logo?: string };
type Style = Record<string, string | number>;

// Satori takes React-like objects, so no JSX is needed here.
const box = (style: Style, children?: unknown) => ({
  type: 'div',
  props: { style: { display: 'flex', ...style }, children },
});
const image = (src: string, width: number, height: number, style: Style = {}) => ({
  type: 'img',
  props: { src, width, height, style },
});
const dataUri = (type: string, data: Buffer | string) => `data:${type};base64,${Buffer.from(data).toString('base64')}`;

const font = async (weight: 500 | 700) => ({
  name: 'Inter',
  weight,
  data: await readFile(`node_modules/@fontsource/inter/files/inter-latin-${weight}-normal.woff`),
});
const fonts = Promise.all([font(500), font(700)]);
// The cards are dark, so the dark parts of the logo turn light.
const siteLogo = readFile('public/logo-enabled.svg', 'utf8').then((svg) =>
  dataUri('image/svg+xml', svg.replace(/<style>.*?<\/style>/s, '').replaceAll('#0E1D3B', '#edf2ff')),
);

async function providerLogo(file: string) {
  const png = await sharp(`assets/isp-logos/${file}`)
    .resize(104, 104, { fit: 'contain', background: '#fff' })
    .flatten({ background: '#fff' })
    .png()
    .toBuffer();
  return box({ padding: 12, background: '#fff', borderRadius: 24 }, image(dataUri('image/png', png), 104, 104));
}

const bits = () =>
  box(
    { justifyContent: 'space-between' },
    groups.map(({ bits: bytes }) =>
      box(
        { flexDirection: 'column', gap: 5 },
        bytes.map((byte) =>
          box(
            { gap: 5 },
            byte.map((bit) =>
              box({ width: 11, height: 11, borderRadius: 6, background: bit === '1' ? '#34ff91' : '#2b3d66' }),
            ),
          ),
        ),
      ),
    ),
  );

export async function renderCard({ heading, verdict, text, logo }: Card) {
  const card = box(
    {
      ...size,
      flexDirection: 'column',
      justifyContent: 'space-between',
      padding: 64,
      boxSizing: 'border-box',
      background: '#0e1d3b',
      color: '#fff',
      fontFamily: 'Inter',
      fontWeight: 500,
    },
    [
      box({ justifyContent: 'space-between', alignItems: 'center', height: 128 }, [
        image(await siteLogo, 377, 72),
        logo ? await providerLogo(logo) : box({}),
      ]),
      box({ flexDirection: 'column', gap: 20 }, [
        box({ fontSize: heading.length > 28 ? 56 : 72, fontWeight: 700, lineHeight: 1.1 }, heading),
        ...(verdict ? [box({ fontSize: 56, fontWeight: 700, color: verdict.color }, verdict.word)] : []),
        box({ fontSize: 30, lineHeight: 1.35, color: '#b9c4dc' }, text),
      ]),
      bits(),
    ],
  );
  const svg = await satori(card as Parameters<typeof satori>[0], { ...size, fonts: await fonts });
  const png = await sharp(Buffer.from(svg)).png().toBuffer();
  return new Response(new Uint8Array(png), { headers: { 'Content-Type': 'image/png' } });
}
