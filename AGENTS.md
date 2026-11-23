## Project rules

- The site is one scrolling landing page (`src/routes/index.tsx`) built from section components in `src/components/savor/`; hash anchors are intentional for smooth-scroll section navigation.
- All site content (menu, gallery, reviews, contact, hours) lives in `src/data/savor.ts`; edit content there, not in components.
- Reservation/contact validation lives in `src/lib/reservation.ts`; reservations are submitted through `src/server/reservations.ts` and stored by the server-side reservation adapter.
