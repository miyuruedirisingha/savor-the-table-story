## Project rules

- The site is one scrolling landing page (`src/routes/index.tsx`) built from section components in `src/components/savor/`; hash anchors are intentional for smooth-scroll section navigation.
- All site content (menu, gallery, reviews, contact, hours) lives in `src/data/savor.ts`; edit content there, not in components.
- Reservation/contact validation lives in `src/lib/reservation.ts` and is covered by `src/lib/reservation.test.ts`; forms are front-end demos with no backend, so confirmations must say no real booking was made.
