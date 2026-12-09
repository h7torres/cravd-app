# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

Mobile web, phone first, deployed on Vercel (`vercel.json` rewrites every route to the SPA). It must still work on a laptop, which is also how it gets demoed.

## Users

UCSD students who eat at the campus dining halls and want company for a meal. The typical moment: a student is hungry between classes, wants to know which friends are free right now, agree on where and what to eat, and get there before the window closes.

For now the real audience is the class: Cravd is a course prototype demoed live, with classmates creating profiles during the demo. Nobody depends on it day to day.

## Product Purpose

Cravd turns "anyone want to get food?" into a plan. A student sees which friends are active, sends a quick invite with a meet time, and sees who's down before it expires. When two people can't decide, Blend picks a dish that works for both of them. Dishes are real UCSD dining-hall items that students review, so the decision rests on what is actually served on campus.

Success for this stage: a smooth live class demo in which classmates onboard, add each other, send and answer invites, and use Blend without explanation.

## Positioning

A group chat can't see who's free or what's on the menu, and a review site doesn't get anyone to lunch. Cravd joins the social plan and the food decision around real UCSD dining-hall dishes:

- **Quick invites and who's down:** invites to friends who are active now, with a meet time, urgency and expiry; replies are "down" or "can't", and recipients can suggest a different time.
- **Blend:** a fair shared pick for two people. It ranks dishes by how well they suit the less-matched person first, then total fit from favorites and flavor words, then student popularity. It never suggests either person's allergens and drops breakfast after 11am unless someone favorited it.
- **Real dining-hall dishes:** dishes and halls (64 Degrees, Canyon Vista, Sixth, Pines, OceanView, Ventanas, Foodworx, The Bistro, Seventh Market) come from Triton Taste, with student reviews, likes and photos.
- **Shared or separate plates:** a meal plan is either one shared post or each person's own dish, and each person can only change their own.

## Operating Context

- Used on a phone, on campus, often in the few minutes before a meal.
- Core flows: onboarding (name, 2+ flavor words, optional allergens, allergen sharing opt-in), Home (invites for you, your plans, waiting on replies, active now, friend activity, popular on campus, similar taste), Explore and dish detail, New Invite, Blend and its results, Meal, Friends and following, Profile, Messages (1:1 threads with friends; text, shared dishes, invite cards, counter-offers).
- Live class demos rely on demo tools on the Login screen: seed data, add friend activity, clear friends, and reset rehearsal data.

## Capabilities and Constraints

- Stack: React 19, Vite, React Router 7, Firebase Firestore, deployed on Vercel. Team workflow uses feature branches and PRs, never direct pushes to main.
- **No real authentication.** Users "log in" by choosing a saved profile ID in `localStorage`. This is not verified identity, and UI-level friend checks are not a security boundary. Firebase Auth plus Firestore rules are required before any real launch (see `MESSAGING_SETUP.md`).
- Timestamps use `Date.now()` milliseconds throughout; meet times are in 15-minute steps.
- Seeded sample users are flagged `demo: true` and never appear as classmates or friends.
- Messaging only exposes 1:1 chat between friends; the thread schema keeps `participantIds[]` for possible group chats later.
- Terminology: *invite*, *down* / *can't*, *active now*, *Blend*, *plates* (shared or separate), *flavor words* (spicy, savory, sweet, cheesy, fresh, healthy, filling, comfort, crispy, flavorful), *dining hall*.
- Undecided: whether Cravd ships to students beyond the class, and group (3+) invites or Blend.

## Brand Commitments

- Name: **Cravd**.
- Voice in the current copy is casual and student-to-student ("Hungry, {name}?", "see who's down", "Tap people to ask if they want to eat"), plain and short.
- The incumbent visual implementation (CSS tokens in `src/index.css`, fonts loaded in `index.html`) is the current look. It is recorded in code, not committed to here.

## Evidence on Hand

- Real dish names and hall assignments from Triton Taste (tritontaste.com, an unofficial student site), used with their permission; each dish links to its Triton Taste page via `sourceUrl`. Seed lives in `src/lib/seed.js`.
- Dish photos from Triton Taste cannot be hot-linked; they must be copied into `public/dishes/` and credited to Triton Taste.
- Dish descriptions, flavor tags and allergens are the team's rough estimates for the demo, not official HDH labels. Never present them as verified allergen information.
- Sample reviewers (Cris, Miguel, Ana, Jay, Sofia, Dev) are placeholders, not real students. There are no real testimonials, usage numbers or partnerships; do not invent any.

## Product Principles

1. **Get people to the table.** Every screen should shorten the path from "I'm hungry" to a confirmed plan with a friend.
2. **Fair for both.** Shared decisions serve the less-satisfied person first; nobody gets steamrolled.
3. **Real campus food, honest data.** Use actual UCSD dishes and credit sources; label estimates as estimates, especially allergens.
4. **Friends, not strangers.** Social features run between friends; sharing personal data such as allergens is opt-in.
5. **Demo-proof.** It has to work live in front of a class: fast, recoverable, and resettable.

## Accessibility & Inclusion

- Allergens are safety-relevant: Blend never suggests a dish that conflicts with either person's allergens, and any allergen display must make clear the data is an estimate.
- No product-specific accessibility standard has been set yet.
