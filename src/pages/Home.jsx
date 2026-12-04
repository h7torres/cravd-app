import { useState } from "react";
import { Link } from "react-router-dom";
import { useData } from "../context/DataContext";
import { sendInvite } from "../lib/actions";
import {
  arr,
  dishFor,
  downIds,
  isFree,
  isLive,
  isPlan,
  isSeparate,
  joinNames,
  participants,
  sharedPrefs,
  tasteMatches,
  useNow,
  whenLabel,
} from "../lib/helpers";
import Avatar from "../components/Avatar";
import DishThumb from "../components/DishThumb";
import InviteCard from "../components/InviteCard";
import ReviewCard from "../components/ReviewCard";
import StatusPanel from "../components/StatusPanel";

const FEED_SIZE = 6;

function greeting() {
  const h = new Date().getHours();
  return h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";
}

const SHORTCUTS = [
  { to: "/invite/new?src=invite_tab", label: "Invite", icon: "🍽️" },
  { to: "/blend/loading", label: "Blend", icon: "🍕", gold: true },
  { to: "/explore", label: "Explore", icon: "🧭" },
  { to: "/friends", label: "Friends", icon: "👋" },
];

// Home: who's active (and inviting them), your invites and plans, then what your
// friends have been liking and posting.
export default function Home() {
  const { me, usersById, itemsById, invites, reviews } = useData();
  const now = useNow();
  const [picked, setPicked] = useState([]);
  const [mode, setMode] = useState("group");
  // Where the current selection came from: ticking active friends, or "Invite all"
  const [pickSource, setPickSource] = useState("active");
  const [sending, setSending] = useState(false);
  const [sentMsg, setSentMsg] = useState("");

  const friendIds = arr(me.friends);
  const friends = friendIds.map((id) => usersById[id]).filter(Boolean);
  const activeFriends = friends.filter((f) => isFree(f, now));
  const byMeet = (a, b) => a.meetAt - b.meetAt;

  // ---- Invites & plans ----
  const eating = invites.filter((inv) => inv.status === "eating" && participants(inv).includes(me.id));
  const plans = invites.filter((inv) => isPlan(inv, now) && participants(inv).includes(me.id)).sort(byMeet);
  const incoming = invites
    .filter(
      (inv) =>
        isLive(inv, now) &&
        inv.fromId !== me.id &&
        arr(inv.toIds).includes(me.id) &&
        inv.responses?.[me.id] !== "down"
    )
    .sort(byMeet);
  const waiting = invites
    .filter((inv) => inv.fromId === me.id && isLive(inv, now) && downIds(inv).length === 0)
    .sort(byMeet);

  // ---- Feed: reviews my friends posted or liked, topped up with popular campus posts ----
  const friendTouched = (r) =>
    arr(r.authorIds).some((id) => friendIds.includes(id)) || arr(r.upvotes).some((id) => friendIds.includes(id));
  const friendFeed = reviews
    .filter((r) => itemsById[r.itemId] && friendTouched(r))
    .sort((a, b) => b.createdAt - a.createdAt)
    .slice(0, 12);
  const campusFeed =
    friendFeed.length >= FEED_SIZE
      ? []
      : reviews
          .filter((r) => itemsById[r.itemId] && !friendTouched(r))
          .sort((a, b) => arr(b.upvotes).length - arr(a.upvotes).length || b.createdAt - a.createdAt)
          .slice(0, FEED_SIZE - friendFeed.length);

  const tasteTwins = tasteMatches(me, friends).slice(0, 3);

  // ---- Inviting ----
  function togglePick(id) {
    setSentMsg("");
    if (picked.length === 0) setPickSource("active");
    setPicked((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  }

  function inviteAll() {
    setSentMsg("");
    setPickSource("invite_all");
    setPicked(friendIds.filter((id) => usersById[id]));
  }

  async function send(urgency) {
    if (picked.length === 0 || sending) return;
    setSending(true);
    const names = joinNames(picked.map((id) => usersById[id]?.name).filter(Boolean));
    try {
      if (mode === "group" || picked.length === 1) {
        await sendInvite({ fromId: me.id, toIds: picked, urgency, visibility: "friends", source: pickSource, mode: picked.length > 1 ? "group" : "single" });
        setSentMsg(picked.length === 1 ? `Invite sent to ${names}.` : `Group invite sent to ${names}.`);
      } else {
        await Promise.all(
          picked.map((id) =>
            sendInvite({ fromId: me.id, toIds: [id], urgency, visibility: "friends", source: pickSource, mode: "individual" })
          )
        );
        setSentMsg(`${picked.length} separate invites sent to ${names}.`);
      }
      setPicked([]);
    } catch (err) {
      console.error(err);
      setSentMsg("Couldn't send. Try again.");
    }
    setSending(false);
  }

  const pickedNames = picked.map((id) => usersById[id]?.name).filter(Boolean);
  const planProps = { me, usersById, itemsById, now };

  return (
    <div className="stack">
      <section className="home-hero">
        <span className="home-hero-hi">{greeting()}</span>
        <h1>Hungry, {me.name}?</h1>
        <Link to="/explore" className="home-search">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.5-3.5" />
          </svg>
          Search dishes and dining halls
        </Link>
      </section>

      <nav className="quick-tiles" aria-label="Shortcuts">
        {SHORTCUTS.map((s) => (
          <Link key={s.label} to={s.to} className="quick-tile">
            <span className={`quick-tile-icon ${s.gold ? "is-gold" : ""}`} aria-hidden="true">
              {s.icon}
            </span>
            {s.label}
          </Link>
        ))}
      </nav>

      {/* ---- Needs you first: invites to answer, then plans, then sent invites ----
           Time-sensitive, actionable items go at the top of Home, where attention is highest
           (NN/g scrolling and attention research). Each section only shows when it has something. */}
      {incoming.length > 0 && (
        <section className="stack">
          <h2>Invites for you</h2>
          {incoming.map((inv) => (
            <InviteCard key={inv.id} invite={inv} now={now} mode="incoming" />
          ))}
        </section>
      )}

      {eating.length + plans.length > 0 && (
        <section className="stack">
          <h2>Your plans</h2>
          {eating.map((inv) => (
            <PlanCard key={inv.id} invite={inv} eating {...planProps} />
          ))}
          {plans.map((inv) => (
            <PlanCard key={inv.id} invite={inv} {...planProps} />
          ))}
        </section>
      )}

      {waiting.length > 0 && (
        <section className="stack">
          <h2>Waiting on replies</h2>
          {waiting.map((inv) => (
            <InviteCard key={inv.id} invite={inv} now={now} mode="outgoing" />
          ))}
        </section>
      )}

      {/* ---- Active now ---- */}
      <section className="stack">
        <div className="row between">
          <h2 style={{ margin: 0 }}>Active now</h2>
          {friends.length > 0 && (
            <button className="btn btn-small" onClick={inviteAll}>
              Invite everyone
            </button>
          )}
        </div>

        {activeFriends.length === 0 ? (
          <p className="muted small">No friends are active right now. You can still invite everyone and see who's down.</p>
        ) : (
          <div className="active-strip" role="group" aria-label="Friends who are active now">
            {activeFriends.map((f) => {
              const isPicked = picked.includes(f.id);
              const shared = sharedPrefs(me, f);
              return (
                <button
                  key={f.id}
                  type="button"
                  className={`active-person ${isPicked ? "is-picked" : ""}`}
                  aria-pressed={isPicked}
                  title={shared.length ? `You both like ${joinNames(shared)}` : undefined}
                  onClick={() => togglePick(f.id)}
                >
                  <Avatar user={f} size={64} />
                  {isPicked && (
                    <span className="active-check" aria-hidden="true">
                      ✓
                    </span>
                  )}
                  <span className="active-name">{f.name}</span>
                  <span className="active-zone">{f.status.zone}</span>
                </button>
              );
            })}
          </div>
        )}

        {picked.length > 0 ? (
          <div className="stack send-bar">
            <span className="small">
              Ask <strong>{joinNames(pickedNames)}</strong> if they want to eat. You'll pick a dish together once
              someone says yes.
            </span>
            {picked.length > 1 && (
              <div className="chips">
                <button className={`chip ${mode === "group" ? "chip-on" : ""}`} onClick={() => setMode("group")}>
                  Group invite
                </button>
                <button className={`chip ${mode === "individual" ? "chip-on" : ""}`} onClick={() => setMode("individual")}>
                  Separate invites
                </button>
              </div>
            )}
            <div className="row wrap">
              <button className="btn btn-small btn-primary" disabled={sending} onClick={() => send("now")}>
                Right now
              </button>
              <button className="btn btn-small" disabled={sending} onClick={() => send("10")}>
                In 10 min
              </button>
              <button className="btn btn-small" disabled={sending} onClick={() => send("20")}>
                In 20 min
              </button>
              <Link className="btn btn-small" to={`/invite/new?to=${picked.join(",")}&src=${pickSource}`}>
                Later or with a dish
              </Link>
            </div>
            <button className="btn-link" onClick={() => setPicked([])}>
              Clear
            </button>
          </div>
        ) : (
          activeFriends.length > 0 && <p className="muted small">Tap people to ask if they want to eat.</p>
        )}
        {sentMsg && <p className="success">{sentMsg}</p>}

        <StatusPanel me={me} now={now} />
      </section>

      {/* ---- What friends are liking and posting ---- */}
      <section className="stack">
        <h2>From your friends</h2>
        {friendFeed.length === 0 && (
          <p className="muted small">
            When your friends like or post a meal, it shows up here so you can invite them to try it with you.
          </p>
        )}
        {friendFeed.map((r) => (
          <ReviewCard key={r.id} review={r} now={now} />
        ))}
      </section>

      {campusFeed.length > 0 && (
        <section className="stack">
          <h2>Popular on campus</h2>
          {campusFeed.map((r) => (
            <ReviewCard key={r.id} review={r} now={now} />
          ))}
        </section>
      )}

      {tasteTwins.length > 0 && (
        <section className="stack">
          <h2>Similar taste</h2>
          <div className="card">
            {tasteTwins.map(({ u, shared }) => (
              <div key={u.id} className="user-row">
                <Link to={`/profile/${u.id}`}>
                  <Avatar user={u} size={36} now={now} />
                </Link>
                <span className="grow">
                  <Link to={`/profile/${u.id}`} className="name">
                    {u.name}
                  </Link>
                  <span className="block muted small">You both like {joinNames(shared.slice(0, 3))}</span>
                </span>
                <Link className="btn btn-small" to={`/blend/loading?with=${u.id}`}>
                  Blend
                </Link>
                <Link className="btn btn-small btn-primary" to={`/invite/new?to=${u.id}&src=taste`}>
                  Ask to eat
                </Link>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

function PlanCard({ invite, eating, me, usersById, itemsById, now }) {
  const others = participants(invite)
    .filter((id) => id !== me.id)
    .map((id) => usersById[id]?.name)
    .filter(Boolean);
  const separate = isSeparate(invite);
  const myDish = separate ? itemsById[dishFor(invite, me.id)] : null;
  const item = separate ? myDish : itemsById[invite.itemId];
  const hasDown = downIds(invite).length > 0;
  const action = separate
    ? !myDish ? "Pick your dish" : eating || hasDown ? "Post together" : "Open"
    : eating || (item && hasDown) ? "Post together" : !item ? "Pick dish" : "Open";
  return (
    <Link to={`/meal/${invite.id}`} className="card row plan-card">
      <DishThumb item={item} size={44} />
      <span className="grow">
        <strong>Eating with {joinNames(others)}</strong>
        <span className="block muted small">
          {separate ? (myDish ? `You: ${myDish.name} · separate plates` : "Separate plates") : item ? item.name : "Pick a dish together"} · {eating ? "happening now" : whenLabel(invite, now)}
        </span>
      </span>
      <span className="btn btn-small btn-primary">{action}</span>
    </Link>
  );
}
