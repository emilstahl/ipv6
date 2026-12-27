# IPv6-adresse.dk

[IPv6-adresse.dk](https://ipv6-adresse.dk) — status på danske internetudbyderes IPv6-understøttelse.

## Bidrag med data

Hver udbyder er én JSON-fil i [`data/`](data/), valideret mod [`schema.json`](schema.json) i CI. Ret eller tilføj en udbyder via pull request:

```json
{
  "name": "Udbyder A/S",
  "url": "https://udbyder.dk",
  "ipv6": true,
  "partial": false,
  "assignedprefix": "/56",
  "technologies": ["fiber", "coax"],
  "comment": "Kommentar fra udbyderen",
  "sources": [{ "name": "Kilde", "url": "https://kilde.dk/artikel", "date": "2026-07-31" }]
}
```

`assignedprefix` udelades hvis ukendt. `b2b` sættes kun til `true`, hvis udbyderen udelukkende leverer til erhverv — udelades ellers. `technologies` er påkrævet og angiver de adgangsteknologier, udbyderen sælger: `fiber`, `coax`, `xdsl`, `mobile`, `fwa` eller `satellite`. `sources[].date` skal være `YYYY-MM-DD`.

Dokumentér alle oplysninger om IPv6-understøttelse i `sources`. Link helst direkte til udbyderens egen side.

## Udvikling

Webstedet er bygget med Astro og React. Brug [Bun](https://bun.sh/) til at installere afhængigheder og starte udviklingsserveren.

```sh
bun install
bun run dev
```

## Kontrol før en pull request

```sh
bun run validate:data  # Kontrollér udbydernes JSON-filer
bun run lint           # Kontrollér kode og CSS
bun run format:check   # Kontrollér formatering
bun run build          # Byg webstedet til produktion
```
