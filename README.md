# Cravd

Cravd is a web app for getting lunch with friends at UC San Diego. You can see which friends are free right now, send an invite that expires if nobody answers, and pick a dining hall dish that works for both of you.

We built it in Fall 2026 for COGS 123 (Social Computing) as a working prototype. Classmates used it on their own phones during two in-class testing sessions.

- Live prototype: https://cravd-app-murex.vercel.app
- Case study: https://h7torres.github.io/cravd-portfolio/ ([source](https://github.com/h7torres/cravd-portfolio))

## The problem

Getting lunch with someone usually starts with "anyone free?" in a group chat. Sometimes nobody sees it, sometimes nobody answers, and if someone does, you still have to agree on a time, a dining hall and something you can both eat. A lot of the time it's easier to eat alone.

Cravd tries to make three things visible that a group chat doesn't show: who is around right now, whether they're down, and which food works for both of you.

## What it does

**Down to eat.** Tap "I'm free" and choose where you are (near Geisel, Price Center, and so on) and for how long. Your friends see you under Active now. The status turns itself off when the time runs out, so nobody has to remember to say they left.

**Invites.** Pick one or more friends, how many people can come, and when: right now, in 10 or 20 minutes, or later (meet times are in 15-minute steps). You can attach a dish or leave it open. If nobody answers, the invite disappears 15 minutes after the meet time. Each invite also has a visibility setting that defaults to only the people you picked.

**Replies.** Friends answer Down or Can't, or suggest a different time. When someone says yes, an alert shows up at the top of whatever screen you're on.

**Blend.** Pick a friend and Blend ranks dishes for the two of you. More on how below.

**Explore.** Browse 31 real dishes from nine UCSD dining halls, filter by category or flavor, read student reviews, and send any dish to a friend.

**Plates and meal posts.** A plan can be one shared plate or separate plates, where everyone picks their own dish and can only change their own. After eating, you post one photo of the meal together, which shows up in your friends' feeds.

**Messages.** One-on-one chats with friends. You can share a dish or an invite in a thread, and invites sent from the Invite screen also appear in the chat.

## How Blend picks a dish

Blend compares two people's favorites and flavor words (spicy, savory, sweet, cheesy and so on). Flavor words are matched against each dish's name, description and tags with a keyword list, so "birria" counts as spicy and "churro" counts as sweet.

Each dish gets a fit score for each person: 3 points if it's one of their favorites, plus 1 for every flavor word that matches. The ranking is:

1. **Fairness first.** The smaller of the two scores, so the top pick suits the person it fits least.
2. **Then total fit.** Both scores added together, with a 3-point bonus if it's a favorite for both people.
3. **Then popularity.** Student reviews count double and likes count once.

A dish only qualifies if it works for both people. It's removed if it contains either person's allergens, and breakfast items drop out after 11am unless one of you favorited them. The top six are shown, and the winner gets a one-tap invite.

Sorting by the lower score first is deliberate. Ranking by the total alone tends to pick one person's favorite that the other just tolerates.

## Built with

- React 19 and React Router 7, built with Vite
- Firebase Firestore for data, with real-time listeners so invites and replies show up without refreshing
- Plain CSS with custom properties, no UI library. Headings are Bricolage Grotesque and body text is Figtree.
- Deployed on Vercel (`vercel.json` sends every route to the single-page app)

## Project layout

```
src/
  pages/        one file per screen (Home, Explore, ItemDetail, NewInvite, Blend,
                BlendLoading, Meal, Friends, Profile, Messages, Thread, Login,
                Results, NotFound)
  components/   shared pieces: nav bar, invite cards, live alerts, avatars,
                dish picker, send-to-friend sheet, message bubbles
  context/      UserContext (who is signed in) and DataContext (Firestore listeners)
  lib/
    actions.js  every write to Firestore: invites, replies, friend requests,
                reviews, meal posts, status
    helpers.js  flavor-word matching, allergen checks, time labels
    messages.js chat threads and invite messages
    seed.js     dish data and the demo tools
  index.css     all styles
```

## Data

Firestore collections:

| Collection | What it holds |
|---|---|
| `users` | name, flavor words, favorites, allergens (and whether to share them), friends, status |
| `items` | dishes: name, dining hall, category, tags, allergens, source link |
| `invites` | who invited whom, meet time, expiry, party size, replies, dish or plates, which screen it was sent from |
| `friendRequests` | pending requests between users |
| `reviews` | meal posts and solo reviews, with photo and likes |
| `comments` | comments on reviews |
| `threads`, `messages` | one-on-one chats |
| `events` | app opens, for the results page |

All timestamps are `Date.now()` milliseconds.

## Running it locally

You need Node 20 or newer and a Firebase project with Firestore turned on.

```bash
npm install
cp .env.example .env    # then fill in the Firebase values
npm run dev
```

`.env.example` lists the six `VITE_FIREBASE_*` keys. On the team, get them from the group chat. The app opens at http://localhost:5173.

Other scripts: `npm run build`, `npm run preview`, `npm run lint`.

## Demo tools and the results page

The sign-up screen has a few buttons we used to run the class sessions. They load the dishes and sample reviewers, add friend activity, clear everyone's friends, and wipe rehearsal data before a real session. The sample reviewers are flagged `demo: true`, so they never show up as classmates or friends.

`/results` is a small dashboard for our evaluation. It counts invites sent, how many got a yes, how many ended in a meal post, median reply time, and which screen each invite started from. It can filter by start time and export a CSV. In the Week 10 session, 15 of 20 invites got a yes, but only 5 ended in a meal post, which pointed at posting as the weak spot.

## Known limitations

- **No real sign-in.** You pick or create a profile and its ID is saved in `localStorage`. That was fine for a class demo, but anyone could act as anyone. Before real students use it, this needs Firebase Authentication and Firestore rules that check `request.auth.uid` (see `MESSAGING_SETUP.md`).
- **Allergen data is our estimate.** We tagged allergens ourselves for the demo. They aren't official HDH labels and shouldn't be relied on.
- **Dish photos.** Triton Taste doesn't allow linking to its images, so dishes show an emoji until photos are added to `public/dishes/`.
- **Small test groups.** The numbers above come from one classroom session where everyone was in the same room, so replies came much faster than they would across campus.

## Credits

Dish names and dining halls come from [Triton Taste](https://tritontaste.com), an unofficial student site, used with their permission. Each dish links back to its Triton Taste page.

## Team

- **Hernany Torres**: app skeleton, the class demo flow, separate plates, Blend entry points and scoring, demo tools, the Week 10 redesign
- **Sneha Kuppili**: messaging and invite replies, the Blend loading animation, the color and type variables
- **Anushka**: profile flavor words, photo strip, favorites, Profile and Friends polish
- **Juan Vasquez**: friends management and the Explore page

## Contributing (team)

- Don't push straight to `main`.
- Make a branch for your feature: `git checkout -b feature-name`
- Open a pull request and ask a teammate to review it.
