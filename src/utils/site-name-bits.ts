// 16 characters are 128 bits, exactly one IPv6 address.
export const name = 'ipv6-adresse.dk.';

export const groups = Array.from({ length: 8 }, (_, group) => {
  const bytes = [...name.slice(group * 2, group * 2 + 2)].map((char) => char.charCodeAt(0));
  return {
    hex: bytes.map((byte) => byte.toString(16).padStart(2, '0')).join(''),
    bits: bytes.map((byte) => [...byte.toString(2).padStart(8, '0')]),
  };
});
