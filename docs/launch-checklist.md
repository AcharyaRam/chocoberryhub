# Launch checklist

Nothing here has been done yet. Publishing is a separate decision for the owner.

## From the owner

| Needed | Why | Must have before launch? |
|---|---|---|
| Web address (domain) | The site needs a home. Buying one costs money, so it is yours to do | Yes |
| Hosting account | The computer that serves the site. Vercel's free plan is for personal, non-commercial use, so a business needs a paid plan or another host | Yes |
| One real test order from a phone | Proves Krupa's WhatsApp receives it | Yes |
| A look at the site on a real Android phone and a real iPhone | Tested in Edge (which works as Chrome does) and Firefox on a computer, and on simulated phones. Safari only runs on Apple devices, so it has never been tried | Yes |
| Check the 7 dessert descriptions | We wrote them from the menu pictures | Yes |
| FSSAI number | 14 digits, from the certificate. It appears in the footer | Strongly advised |
| Eggless or not, and allergens | Customers will ask. The site says nothing until you confirm | Strongly advised |
| Nights you close | The open sign assumes you open every night | Yes |
| Logo file, if you have one | The logo on the site is approved. It was traced from a printed menu, so the original file would only make it a touch sharper | No |
| Photos of the desserts, in each chocolate | The home page, menu, dessert pages and cart use placeholders cut from the menus; the Strawberry Cone and the glass in the opening are computer-made. The same test stops the launch | Yes |
| Say whether Gems come on the Double and Triple brownie desserts | The menus picture them but never mention them, so those choices show another chocolate's picture for now | Yes |

## On launch day

1. Put the address in `src/data/site.ts`. This one line lets Google in and corrects the sharing links and site map.
2. Put the FSSAI number in `src/data/stall.ts`.
3. Once the photographs are in, take the ten link pictures again: `node tools/studio/share.mjs` with the site running.
4. Run `npm test`, `npm run lint`, `npm run typecheck` and `npm run build`.
5. Publish, only after the owner says yes.
6. Open the live site on a real phone: opening, menu, cart, WhatsApp, map, phone calls.
7. Share a dessert link in WhatsApp and check its picture appears.
8. Test the home and menu pages at https://search.google.com/test/rich-results
9. Add the site to Google Search Console, and the address to the stall's Google Business Profile and Instagram. These need the owner's accounts.

## Known limits

- The site takes no payments, keeps no orders, and cannot tell whether a customer pressed send.
- On a simulated slow 4G phone the opening can be read after about 2 seconds, and the strawberry comes alive after about 5.5. Until then its photograph stands in the same place. On a very slow connection (under 0.7 Mbps), with data saver on, or with 2 GB of memory or less, visitors get pictures instead of 3D.
- iPhones and Firefox do not report a slow connection, so they always get the 3D.
- There is no visitor counting. Adding it needs an account and a decision about privacy.
