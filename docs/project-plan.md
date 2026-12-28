# ChocoBerry Hub website: analysis, direction and roadmap

Status: Phases 1 to 7 (the first site) are approved. The redesign that followed, Phases A to F, is now the main website: A to C are approved and at `/`, D (the ending) is built and waiting for the owner's review at `/look-test/home`, E (menu, dessert pages and cart in the new look) is built and waiting for the owner's review, and F (full testing and launch) is still to do. The site is not published. What is left is in `launch-checklist.md`. The plan below is the original one, for the first site.
Prepared 27 December 2026.

---

## 1. Reference analysis: palmo.co.in

I went through the home, Flavours and Story pages at 1440 x 900, and the home page at phone size (375 x 812).

### How the home page is built

| Order | Section | What happens |
|---|---|---|
| 1 | Loader | A palm tree fills with colour while a counter rolls to 100 |
| 2 | Hero | Huge headline, one realistic 3D coconut in the centre, short text, one button |
| 3 | Benefits | The coconut stays pinned while you scroll. It turns, cracks open, and round fact badges drift past |
| 4 | Transformation | The coconut becomes a drinks can, with a progress bar counting 000 to 100 |
| 5 | Section break | The can passes in front of giant text, then a scalloped edge rolls up into a dark section |
| 6 | Introduction | Large centred statement with one word that keeps swapping |
| 7 | Flavours | Three product cards. On hover the card changes colour and the can tilts |
| 8 | Health | Overlapping tilted photo prints |
| 9 | Reviews | Sliding quote cards |
| 10 | Call to action | Two large panels, one with a flavour switcher |
| 11 | Footer | Giant brand name with a playable fruit-slicing game |

### Measured details

- **Fonts:** Khand (condensed, heavy, about 115-135px headlines at 1440 wide, tight spacing), Inter for reading text, Patrick Hand for small handwritten notes.
- **Colours:** off-white `#F8F8F0`, dark brown `#463721`, yellow `#FFE386`, olive-brown `#684900`.
- **Technology:** Next.js, three.js (3D), GSAP with ScrollTrigger (scroll animation), Lenis (smooth scrolling).
- **Length:** about 11,800px on desktop and 9,550px on a phone.
- **Mobile:** recomposed, not shrunk. The headline is centred, facts move into one row, cards stack, and the 3D object stays.
- **Shopping:** "+" on a card opens a small pack picker, then a basket drawer with quantity controls and totals.

### Why it feels impressive

1. **One object carries the whole story.** The coconut cracks, empties and becomes the product.
2. **Scrolling drives the animation**, so the visitor feels in control.
3. **Very few elements per screen**, at very confident sizes.
4. **A small, strict palette**, with colour changes marking new chapters.
5. **Small surprises:** the changing browser tab title, the hover colours, the footer game.

### What we should do better

- **Checkout.** Palmo's own basket says it is "a concept piece" and that the shop is not real. Yours has to produce real orders.
- **Prices are hidden** until you press "+". Yours should always be visible.
- **The logo and menu button overlap headlines** while scrolling.
- **Weight.** One lighting file is about 1.5MB and one fruit image is about 790KB. Your customers will mostly be on phones, at night, on mobile data.

### What I could not check, or did not

- Phone tilt effect (needs a physical phone).
- The footer game was seen running but not played.
- Tablet size, the nutrition section of the Flavours page, and the lower part of the Story page.
- Exact animation timings. I know the easing styles used, not every duration.

---

## 2. Your materials

Five menu images were supplied. No separate logo files or product photographs yet.

### Complete menu, as printed

**Brownie Bowl** (menu 1)

| Chocolate | Regular (1 serving) | Large (2-3 servings) | Description on menu |
|---|---|---|---|
| Milk | ₹180 | ₹280 | Fudgy brownie pieces topped with smooth milk chocolate & choco chips. |
| Dark | ₹180 | ₹280 | Fudgy brownie pieces topped with rich dark chocolate & choco chips. |
| White | ₹190 | ₹290 | Fudgy brownie pieces topped with creamy white chocolate & choco chips. |
| Double | ₹220 | ₹320 | Fudgy brownie pieces topped with milk & dark chocolate & choco chips. |
| Triple | ₹230 | ₹330 | Fudgy brownie pieces with 3 layers of milk, dark & white chocolate, topped with choco chips, chocolate chunks, brownie bites, crushed nuts & more. |

**Everything else** (menus 2 to 5)

| Product line | Milk | Dark | White | Double | Triple |
|---|---|---|---|---|---|
| Brownie Waffle Cone | ₹100 | ₹100 | ₹110 | ₹130 | ₹140 |
| Brownie Waffle Bowl | ₹170 | ₹170 | ₹180 | ₹200 | ₹210 |
| Strawberry Cone | ₹100 | ₹100 | ₹100 | ₹120 | ₹130 |
| Strawberry Bowl | ₹170 | ₹170 | ₹180 | ₹190 | ₹200 |
| Strawberry in Glass | ₹170 | ₹170 (Dark Fantasy) | ₹180 (White Burst) | not listed | not listed |
| Strawberry in Plate | not listed | not listed | not listed | ₹200 | ₹220 |
| Fruit Dish Platter | ₹300 | ₹300 | ₹300 | ₹320 | ₹350 |

**Extras**

| Extra | Price | Printed on |
|---|---|---|
| Choco chips, Gems | ₹10 each | Brownie Bowl menu |
| Strawberries, choco chips | ₹10 | Strawberry cone and bowl menu |
| Strawberry Delight add-on | ₹50 | Brownie Bowl, Brownie Waffle Bowl |
| Strawberry Delight add-on | ₹10 | Brownie Waffle Cone |

Total: **8 product lines, 35 products, 40 prices.**

**Contact:** Krupa Desai 7567982057, Divyesh Thakkar 6354109267. Trident Complex, Racecourse, Vadodara. 10:00 PM to 3:00 AM. Party orders accepted.

### Contradictions to settle

1. **Instagram:** `@chocoberryhub` on three menus, `@chocoberry_hub` on the Fruit Platter menu.
2. **Strawberry Cone:** the first item is listed as "Chocolate" but labelled "Milk Chocolate" under its picture. The table above assumes Milk.
3. **White Strawberry Cone is ₹100** (confirmed correct by the owner), the same as milk and dark. On your other cones and bowls, white costs ₹10 more.
4. **Double Chocolate Brownie Waffle Bowl** says "3 layers", the same as Triple. The strawberry menu says Double means 2 chocolates.
5. **The logo is different on almost every menu:** a stacked oval, a script with pink HUB, a script with red Berry, and a dark round badge.

### Can the menu artwork be reused?

No, not for a premium site.

- Each dessert is only about 200-250 pixels wide. We need roughly 1,500.
- The pictures look computer-generated. Enlarged, the glass has unreadable lettering under the logo and the strawberries have odd grid marks.
- Customers should see what they will actually be served.

### Sampled brand colours

Chocolate about `#581800` to `#702800`, cream about `#F8F0E0`, berry red about `#E02828` / `#D80008`, pink about `#F898A8`, wafer beige about `#F8D8A8`.

### Assets needed

| Asset | Need | Notes |
|---|---|---|
| Logo, original file | Essential | SVG, AI, PDF or a large PNG. If none exists, I can redraw your chosen version cleanly |
| One real photo of each of the 8 product lines | Essential | Same angle, plain light background, close up |
| Photos of all 35 products | Ideal | The 5 chocolates in the same position, so we can switch between them |
| Photo of Krupa and Divyesh | Strongly recommended | Real faces build trust |
| The stall at night | Recommended | For the visit section |
| Close-ups of pouring, dipping, breaking | Recommended | For large background moments |

---

## 3. Design direction

### Avoiding a Palmo lookalike

Cream background plus dark brown is **exactly Palmo's palette**. If we lead with ivory and chocolate, the site will look like Palmo with strawberries. So:

- **Strawberry-milk pink and berry red lead.**
- **Chocolate** is used for the dark chapters.
- **Cream** supports, mostly for reading areas.

| Role | Starting colour |
|---|---|
| Strawberry milk (main background) | `#F9B3BF` |
| Berry red (headlines, actions) | `#CE1126` |
| Chocolate (text, dark sections) | `#4E1A06` |
| Cream (support) | `#FBF1E0` |
| Wafer (small accents) | `#F8D8A8` |

Tuned in Phase 1: the pink is slightly lighter and the berry slightly deeper than first proposed, because the original pair was too close in brightness for headlines to read well. Leaf green, and three real chocolate tones, are used in illustrations only.

### The central idea: the dip

Palmo cracks a coconut. ChocoBerry Hub **dips a strawberry**. It is your name, acted out: Choco + Berry. Scrolling lowers a strawberry into chocolate, lifts it out glossy and dripping, then builds it into one of your real desserts.

The same idea shapes the site: sections are divided by a chocolate edge that melts downward, replacing Palmo's scallops.

### Your most distinctive fact

You are open **10 PM to 3 AM**. The page should travel from bright pink to deep midnight chocolate, ending at your address with a live "open now" sign.

### Typography

- **Headlines:** Shrikhand, chosen by the owner on 27 December 2026.
- **Reading text and prices:** Anek, an Indian type family designed with a matching Gujarati version, in case you want Gujarati later. Its ₹ sign was checked on screen.
- **Script lettering:** only in your logo. Used everywhere, it is what makes many dessert sites look cheap.

### Words

Taken from your own menus, for example "Real Strawberries, Real Happiness" and "Because Every Bite is a Little Piece of Happiness". No invented claims, and no reviews section until you have real reviews.

---

## 4. Website structure

**Pages:** Home, Menu, one page for each of the 8 product lines. The cart is a drawer available everywhere.

**Navigation:** logo, Menu, Visit, cart. A full-screen menu on phones.

### Home page

1. **Loader:** short, first visit only.
2. **Hero:** strawberry above a pool of chocolate.
3. **The dip:** it goes under and comes out coated. Dark, milk and white are introduced.
4. **The layers:** strawberry slices and chocolate stack into your Strawberry in Glass, ending on its real name and price.
5. **The melt:** pink gives way to chocolate.
6. **The range:** the 8 lines on a counter you move along sideways, prices visible.
7. **Pick your chocolate:** switch between milk, dark, white, double and triple. The dessert and the price change together.
8. **Meet the makers:** Krupa and Divyesh.
9. **Visit:** address, hours, open-now sign, party orders.
10. **Footer:** giant wordmark, Instagram, phone numbers.

### Products

Your 35 products are really **8 desserts, each with up to 5 chocolates**. Showing 35 near-identical cards would be tiring. One rich page per dessert with a chocolate switcher is clearer, looks better, and needs fewer photos.

### Ordering

Customer fills the cart, then "Send order on WhatsApp" opens a chat with the items, sizes, extras and total already written. You confirm and arrange payment yourselves. It is free, needs no payment gateway, and the button will say plainly that you confirm the order in chat.

### Mobile

Designed separately. The strawberry sits higher, text is centred, the range becomes a swipe, the cart opens from the bottom, and the order button stays within thumb reach. The 3D is simplified on weaker phones and replaced by a still image if a visitor has animations turned off.

---

## 5. Technology

| Tool | Purpose |
|---|---|
| Next.js, React, TypeScript | The site itself. Fast loading, good for Google |
| Tailwind CSS | Consistent spacing, colours and sizes |
| GSAP with ScrollTrigger | Scroll-driven animation |
| Lenis | Smooth scrolling |
| three.js | The 3D opening only, loaded only where used |

**Left out on purpose:** Motion (GSAP already covers it), a database, user accounts and paid services. All menu data lives in one file, so a price change is a one-line edit.

### Main risk

A convincing 3D strawberry is the hardest part. Chocolate suits 3D well because it is smooth and glossy. Strawberry skin does not. So the hero is tested alone in Phase 2, before anything depends on it. Fallbacks: a ready-made 3D model (possibly paid, only with your approval), or real photography animated in layers.

---

## 6. Roadmap

### Phase 1: Foundations and style board
1. **What:** project setup, version history, menu data, and one page showing colours, three headline fonts, buttons, price style and the melting edge.
2. **Why:** settles the look while changes are still cheap.
3. **Files:** `CLAUDE.md`, `src/app`, `src/styles`, `src/data/menu.ts`, `src/components/ui`.
4. **Result:** a style page you open in your browser. Not the website yet.
5. **Testing:** every price checked against the menus, text contrast, phone and desktop.
6. **You approve:** colours, headline font, overall feel.

### Phase 2: Hero test
1. **What:** the 3D strawberry and the dip, on its own.
2. **Why:** it is the biggest risk and the biggest wow moment.
3. **Files:** `src/components/three`.
4. **Result:** scroll to dip the strawberry, on desktop and phone.
5. **Testing:** side by side with Palmo's coconut for realism, smoothness, and a check on your own phone.
6. **You approve:** the quality, or a switch to a fallback.
7. **Outcome:** approved. The strawberry is now the opening of the home page, so the separate test page is gone. Not yet tried on a real phone.

### Phase 3: Home page, first half
1. **What:** loader, navigation, hero, dip, layers, melt.
2. **Why:** this is the first impression.
3. **Files:** `src/components/home`, `src/components/layout`.
4. **Result:** the complete opening sequence.
5. **Testing:** screenshots at four screen sizes, scrolling both directions, animations-off mode.
6. **You approve:** pacing and wording.
7. **Result so far:** built, at the site's front page. The loader's chocolate drains into the pool, the strawberry dips, the pool becomes a Strawberry in Glass filled layer by layer, prices appear, and chocolate runs down into the closing line. Checked at seven screen sizes, scrolling both ways, by keyboard, with animations off, with 3D unavailable and on a simulated slow phone. Not yet tried on a real phone.
8. **Left for later on purpose:** cart button (Phase 6), visit link (Phase 4), menu names as links (Phase 5), the official logo (waiting for the file).

### Phase 4: Home page, second half
1. **What:** range, chocolate switcher, makers, visit, footer.
2. **Why:** turns interest into appetite and trust.
3. **Files:** `src/components/home`, `public/images`.
4. **Result:** a complete home page.
5. **Testing:** as Phase 3, plus the open-now sign before and after midnight.
6. **Owner's answers, 27 December 2026:** drawings for now, real photos later; Instagram is @chocoberry_hub; Trident Complex, Racecourse, open 10 PM to 3 AM every day; show both names and both numbers.
7. **Left for later on purpose:** dessert pages and menu names as links (Phase 5), cart and WhatsApp ordering (Phase 6), the official logo (waiting for the file).
6. **You approve:** the full home page. **Needs:** photos and logo.

### Phase 5: Menu and dessert pages
1. **What:** filterable menu, 8 dessert pages, sizes and extras.
2. **Why:** customers need to find and compare quickly.
3. **Files:** `src/app/(site)/menu`, `src/components/menu`, `src/components/product`.
4. **Result:** all 35 products browsable.
5. **Testing:** all 40 prices and every extra checked on screen.
   **Owner's answers, 27 December 2026:** the White Strawberry Cone is ₹100 as printed; Double is always milk and dark; extras only where printed; say nothing about egg or veg for now.
   **Written by us, for the owner to check:** the one-line descriptions of every dessert except the Brownie Bowl, whose descriptions are printed.
6. **You approve:** accuracy and presentation.

### Phase 6: Cart and WhatsApp ordering
1. **What:** cart drawer, quantities, totals, WhatsApp message, party enquiry.
2. **Why:** this is what makes the site earn.
3. **Files:** `src/components/cart`, `src/lib`.
4. **Result:** a real order message ready to send.
5. **Testing:** totals with sizes and extras, empty cart, refresh, a test message to you.
6. **You approve:** the message wording and which number receives it.
   **Owner's answers, 27 December 2026:** orders go to Krupa, 75679 82057; pickup only.
   **Assumed, not objected to:** party enquiries also go to Krupa; orders can be sent while closed, with a note that the reply comes after 10 PM; the message asks for a name and an optional note.
   **Still to do by the owner:** send one real test order from a phone. The site was only tested as far as WhatsApp's own page, and nothing was sent.

### Phase 7: Polish and launch preparation
1. **What:** speed, accessibility, Google listing details, sharing preview, final corrections.
2. **Why:** the last details are what make it feel premium.
3. **Files:** across the project.
4. **Result:** ready to publish.
5. **Testing:** full pass on phone, tablet, laptop and desktop, on a slow connection.
6. **You approve:** the finished site. Publishing is a separate decision.

---

## 7. Questions for the owner

| Question | Needed by |
|---|---|
| Which logo is the official one, and do you have the original file? | Whenever ready |
| Real photos of the 8 desserts, to replace the drawings | Whenever ready |
| Are there nights you close, such as festivals? The open-now sign assumes none. | Before launch |
| Are the desserts eggless / pure veg? Any allergens to state besides nuts? The site is silent until answered. | Before launch |
| Do you have an FSSAI number to display, and a domain name? | Before launch |
