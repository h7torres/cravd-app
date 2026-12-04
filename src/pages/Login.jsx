import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useUser } from "../context/UserContext";
import { useData } from "../context/DataContext";
import { createProfile } from "../lib/actions";
import { clearAllFriends, clearFriendActivity, clearRehearsalData, seedDemoData, seedFriendActivity } from "../lib/seed";
import { ALLERGENS, handleOf, itemKeywords, MAX_PREFS, PREFS } from "../lib/helpers";
import Avatar from "../components/Avatar";

// Onboarding for the class prototype: name + food profile, no sign-in.
export default function Login() {
  const { users, items, ready } = useData();
  const { login } = useUser();
  const navigate = useNavigate();

  const [mode, setMode] = useState("create");
  const [name, setName] = useState("");
  const [prefs, setPrefs] = useState([]);
  const [allergens, setAllergens] = useState([]);
  const [shareAllergens, setShareAllergens] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [seedMsg, setSeedMsg] = useState("");
  const [confirmClear, setConfirmClear] = useState(false);
  const [confirmFriends, setConfirmFriends] = useState(false);

  // Sample reviewers from the seed data aren't classmates, so they're hidden here
  const classmates = users
    .filter((u) => !u.demo)
    .sort((a, b) => (a.name || "").localeCompare(b.name || ""));
  // A couple of real dishes for each flavor word, so people know what it means here
  const examplesFor = (word) =>
    items
      .filter((i) => itemKeywords(i).has(word))
      .slice(0, 2)
      .map((i) => i.name);

  const sameName = classmates.find(
    (u) => (u.name || "").trim().toLowerCase() === name.trim().toLowerCase()
  );

  function toggle(setList, value, max = Infinity) {
    setList((list) =>
      list.includes(value) ? list.filter((x) => x !== value) : list.length < max ? [...list, value] : list
    );
  }

  function enter(user) {
    login(user.id);
    navigate("/");
  }

  async function create() {
    setError("");
    if (!name.trim()) return setError("Add your name so your classmates know it's you.");
    if (prefs.length < 2) return setError("Pick at least 2 flavors you like.");
    setBusy(true);
    try {
      const id = await createProfile({
        name,
        prefs,
        allergens,
        shareAllergens,
        // Nobody starts with friends: people add each other on the Friends page
        classmateIds: [],
      });
      login(id);
      navigate("/");
    } catch (err) {
      console.error(err);
      setError("Couldn't create your profile. Try again.");
      setBusy(false);
    }
  }

  async function addActivity() {
    setSeedMsg("Adding friend activity…");
    try {
      const { classmates: count, posts } = await seedFriendActivity();
      setSeedMsg(`Done: ${count} classmates liked sample posts, and ${posts} placeholder posts were added.`);
    } catch (err) {
      console.error(err);
      setSeedMsg(err.message || "Couldn't add friend activity.");
    }
  }

  async function removeActivity() {
    setSeedMsg("Removing friend activity…");
    try {
      const removed = await clearFriendActivity();
      setSeedMsg(`Removed ${removed} placeholder posts and reset the sample likes.`);
    } catch (err) {
      console.error(err);
      setSeedMsg("Couldn't remove friend activity.");
    }
  }

  async function clearRehearsal() {
    setConfirmClear(false);
    setSeedMsg("Clearing rehearsal data…");
    try {
      const c = await clearRehearsalData();
      try {
        localStorage.removeItem("cravdResultsSince");
      } catch {
        // ignore storage errors
      }
      setSeedMsg(
        `Cleared ${c.invites} invites, ${c.reviews} posts, ${c.comments} comments and ${c.messages} messages. Accounts, dishes and sample posts were kept.`
      );
    } catch (err) {
      console.error(err);
      setSeedMsg("Couldn't clear rehearsal data. Check the console.");
    }
  }

  async function clearFriends() {
    setConfirmFriends(false);
    setSeedMsg("Clearing friends lists…");
    try {
      const n = await clearAllFriends();
      setSeedMsg(`Cleared the friends list for ${n} accounts. Everyone starts with no friends.`);
    } catch (err) {
      console.error(err);
      setSeedMsg("Couldn't clear friends. Check the console.");
    }
  }

  async function seed() {
    setSeedMsg("Adding…");
    try {
      await seedDemoData();
      setSeedMsg("Sample dishes and reviews added.");
    } catch (err) {
      console.error(err);
      setSeedMsg("Seeding failed. Check the console.");
    }
  }

  return (
    <div className="app-shell">
      <main className="page stack">
        <div className="hero login-hero">
          <span className="login-hero-plate" aria-hidden="true">
            🍽️
          </span>
          <span className="wordmark" role="heading" aria-level={1}>
            cravd<span>.</span>
          </span>
          <p className="login-hero-tag">Lunch is better with a friend.</p>
          <p className="login-hero-sub">Find who's free, pick a dish, eat together.</p>
        </div>

        <div className="tabs">
          <button className={`chip ${mode === "create" ? "chip-on" : ""}`} onClick={() => setMode("create")}>
            I'm new
          </button>
          <button className={`chip ${mode === "existing" ? "chip-on" : ""}`} onClick={() => setMode("existing")}>
            I already have a profile
          </button>
        </div>

        {mode === "create" && (
          <div className="stack">
            <section className="stack">
              <h2>What's your name?</h2>
              <input
                placeholder="First name"
                value={name}
                maxLength={40}
                onChange={(e) => setName(e.target.value)}
              />
              {sameName && (
                <p className="small">
                  There's already a {sameName.name} on Cravd.{" "}
                  <button className="btn-link" onClick={() => enter(sameName)}>
                    That's me
                  </button>
                </p>
              )}
            </section>

            <section className="stack">
              <h2>What kind of food do you like?</h2>
              <p className="muted small">
                Pick 2 to {MAX_PREFS}. These come from what's actually on the UCSD dining menus. They're just a lead: your
                classmates will see them, and we'll use them to match tastes.
              </p>
              <div className="chips">
                {PREFS.map((p) => (
                  <button
                    key={p}
                    className={`chip ${prefs.includes(p) ? "chip-on" : ""}`}
                    disabled={!prefs.includes(p) && prefs.length >= MAX_PREFS}
                    onClick={() => toggle(setPrefs, p, MAX_PREFS)}
                  >
                    {p}
                  </button>
                ))}
              </div>
              {prefs.length > 0 && (
                <div className="stack flavor-examples">
                  {prefs.map((p) => {
                    const ex = examplesFor(p);
                    return (
                      <p key={p} className="small">
                        <strong>{p}</strong>
                        <span className="muted">{ex.length ? ` · like ${ex.join(", ")}` : ""}</span>
                      </p>
                    );
                  })}
                </div>
              )}
            </section>

            <section className="stack">
              <h2>Any allergies?</h2>
              <p className="muted small">Optional. We'll warn you about dishes that contain these and leave them out of suggestions.</p>
              <div className="chips">
                {ALLERGENS.map((a) => (
                  <button key={a} className={`chip ${allergens.includes(a) ? "chip-warn-on" : ""}`} onClick={() => toggle(setAllergens, a)}>
                    {a}
                  </button>
                ))}
              </div>
              {allergens.length > 0 && (
                <label className="check small">
                  <input type="checkbox" checked={shareAllergens} onChange={(e) => setShareAllergens(e.target.checked)} />
                  Let my friends see these (otherwise only you see them)
                </label>
              )}
            </section>

            {error && <p className="error">{error}</p>}
            <button className="btn btn-primary btn-block" disabled={busy || !ready} onClick={create}>
              {busy ? "Creating…" : "Create my food profile"}
            </button>
            <p className="muted small" style={{ textAlign: "center" }}>
              Next, add your classmates on the Friends page.
            </p>
          </div>
        )}

        {mode === "existing" && (
          <div className="stack">
            {!ready && <p className="muted">Loading…</p>}
            {ready && classmates.length === 0 && <p className="muted">No profiles yet. Tap "I'm new" to make the first one.</p>}
            {classmates.map((u) => (
              <button key={u.id} className="pick" onClick={() => enter(u)}>
                <Avatar user={u} size={36} />
                <span className="grow">
                  <span className="block">{u.name}</span>
                  <span className="block muted small">@{handleOf(u)}</span>
                </span>
              </button>
            ))}
          </div>
        )}

        <details className="card small">
          <summary className="muted">Set up demo data</summary>
          <div className="stack" style={{ paddingTop: 10 }}>
            <p className="muted small">
              Adds sample dishes and reviews from sample accounts so Explore isn't empty. Doesn't touch anyone's friends.
              Safe to run more than once.
            </p>
            <div>
              <button className="btn btn-small" onClick={seed}>
                Add sample dishes and reviews
              </button>
            </div>
            <p className="muted small">
              Once classmates have joined: each classmate likes a couple of sample posts that fit their taste, and pairs
              of classmates get a placeholder post labeled "Demo post", so everyone's friend feed has something in it.
            </p>
            <div className="row wrap">
              <button className="btn btn-small" onClick={addActivity}>
                Add friend activity
              </button>
              <button className="btn btn-small" onClick={removeActivity}>
                Remove friend activity
              </button>
            </div>
            <p className="muted small">
              Before a new demo: clear everything from the last run (invites, plans, posts, comments, messages). Everyone's
              account, food profile and favorites stay, so classmates just log back in.
            </p>
            <div className="row wrap">
              {confirmClear ? (
                <>
                  <button className="btn btn-small btn-primary" onClick={clearRehearsal}>
                    Yes, clear it
                  </button>
                  <button className="btn btn-small" onClick={() => setConfirmClear(false)}>
                    Cancel
                  </button>
                </>
              ) : (
                <button className="btn btn-small" onClick={() => setConfirmClear(true)}>
                  Clear rehearsal data
                </button>
              )}
            </div>
            <p className="muted small">
              Empty everyone's friends list (and pending requests) so people add each other during the demo.
            </p>
            <div className="row wrap">
              {confirmFriends ? (
                <>
                  <button className="btn btn-small btn-primary" onClick={clearFriends}>
                    Yes, clear all friends
                  </button>
                  <button className="btn btn-small" onClick={() => setConfirmFriends(false)}>
                    Cancel
                  </button>
                </>
              ) : (
                <button className="btn btn-small" onClick={() => setConfirmFriends(true)}>
                  Clear everyone's friends
                </button>
              )}
            </div>
            {seedMsg && <p className="small">{seedMsg}</p>}
            <div>
              <Link className="btn btn-small" to="/results">
                View demo results
              </Link>
            </div>
          </div>
        </details>
      </main>
    </div>
  );
}
