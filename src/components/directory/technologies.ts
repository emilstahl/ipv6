import { Cable, Check, CircleDot, CircleQuestionMark, Phone, RadioTower, Satellite, Smartphone, X } from 'lucide-react';
export const labels: Record<string, string> = {
  fiber: 'Fiber',
  coax: 'Coax',
  mobile: 'Mobil',
  xdsl: 'xDSL',
  fwa: 'Fast trådløs',
  satellite: 'Satellit',
};
export const icons = {
  fiber: Cable,
  coax: CircleDot,
  mobile: Smartphone,
  xdsl: Phone,
  fwa: RadioTower,
  satellite: Satellite,
};
// Badges are listed in this order for every provider.
export const technologyOrder = Object.keys(labels);
export const statusIcons = { ja: Check, nej: X, ukendt: CircleQuestionMark };
export function technologyStatus(name: string, item: string): keyof typeof statusIcons {
  if (name === 'YouSee') return item === 'mobile' ? 'ja' : item === 'coax' ? 'nej' : 'ukendt';
  if (item === 'fiber') return 'ja';
  if (item === 'coax' || item === 'xdsl') return 'nej';
  return 'ukendt';
}
