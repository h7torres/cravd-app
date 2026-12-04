import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useData } from "../context/DataContext";
import { useUser } from "../context/UserContext";
import { removeFriend, updateProfile } from "../lib/actions";
import { threadIdFor } from "../lib/messages";
import {
  arr,
  clockTime,
  compressImage,
  handleOf,
  isFree,
  joinNames,
  mutualFriends,
  participants,
  ALLERGENS,
  MAX_PREFS,
  PREFS,
  reviewKeywords,
  sharedPrefs as sharedPrefsOf,
  timeAgo,
  useNow,
} from "../lib/helpers";
import Avatar from "../components/Avatar";
import DishThumb from "../components/DishThumb";
import ReviewCard from "../components/ReviewCard";
import StatusPanel from "../components/StatusPanel";
import { FollowButton, FriendButton } from "../components/RelationshipButtons";

const plural = (n, word) => `${n} ${word}${n === 1 ? "" : "s"}`;

export default function Profile() {
  const { userId } = useParams();
  const { me, usersById, reviews, invites, itemsById } = useData();
  const { logout } = useUser();
  const navigate = useNavigate();
  const now = useNow();
  const [editing, setEditing] = useState(false);
  const [showAll, setShowAll] = useState(false);
  const [tab, setTab] = useState("all");

  const user = usersById[userId];
  if (!user) {
    return (
      <div className="stack">
        <h1>User not found</h1>
        <Link to="/friends">Find people</Link>
      </div>
    );
  }

  if (editing) return <EditProfile me={me} onDone={() => setEditing(false)} />;

  const isMe = user.id === me.id;
  const isFriend = arr(me.friends).includes(user.id);
  const showPrivate = isMe || isFriend;
  const showFavorites = showPrivate || user.visibility === "public";
  const free = isFree(user, now);

  const userReviews = reviews
    .filter((r) => arr(r.authorIds).includes(user.id))
    .sort((a, b) => b.createdAt - a.createdAt);
  const mutuals = isMe ? [] : mutualFriends(me, user).map((id) => usersById[id]).filter(Boolean);
  const followedBy = isMe
    ? []
    : arr(me.friends)
        .filter((fid) => arr(usersById[fid]?.following).includes(user.id))
        .map((id) => usersById[id])
        .filter(Boolean);
  const meals = invites
    .filter((inv) => (inv.status === "eating" || inv.status === "done") && participants(inv).includes(user.id))
    .sort((a, b) => (b.doneAt || b.ateAt || 0) - (a.doneAt || a.ateAt || 0));
  const together = isMe ? [] : meals.filter((inv) => participants(inv).includes(me.id));
  const favorites = arr(user.favorites).map((id) => itemsById[id]).filter(Boolean);
  const since = user.createdAt
    ? new Date(user.createdAt).toLocaleDateString([], { month: "short", year: "numeric" })
    : null;
  const sharedPrefs = isMe ? [] : sharedPrefsOf(me, user);
  const showAllergens = arr(user.allergens).length > 0 && (isMe || (isFriend && user.shareAllergens));
  const keywords = reviewKeywords(user.id, reviews, itemsById);
  const points = userReviews.filter((r) => arr(r.authorIds).length >= 2 && !r.demoActivity).length;
  const photoReviews = userReviews.filter((r) => r.photo);
  const visibleReviews = showAll ? userReviews : userReviews.slice(0, 3);
  const hasActivity = userReviews.length > 0 || meals.length > 0 || points > 0;
  const isNew = user.createdAt && now - user.createdAt < 7 * 24 * 60 * 60 * 1000;

  return (
    <div className="stack">
      {/* Hero */}
      <div className="profile-hero">
        <div className={`profile-avatar-wrap${free ? " is-free" : ""}`}>
          <Avatar user={user} size={64} now={showPrivate ? now : undefined} />
        </div>
        <div className="profile-info">
          <h1>{user.name}</h1>
          <div className="handle">
            @{handleOf(user)}
            {isNew ? " · New here 👋" : since ? ` · Joined ${since}` : ""}
          </div>
          {hasActivity && (
            <div className="profile-stats">
              <div className="stat">
                <span className="stat-num">{userReviews.length}</span>
                <span className="stat-label">Reviews</span>
              </div>
              <div className="stat">
                <span className="stat-num">{meals.length}</span>
                <span className="stat-label">Shared</span>
              </div>
              <div className="stat" title="1 point per meal you reviewed with a friend">
                <span className="stat-num">⭐ {points}</span>
                <span className="stat-label">Points</span>
              </div>
            </div>
          )}
          {user.bio && <p className="profile-bio">{user.bio}</p>}
          {arr(user.prefs).length > 0 && (
            <div className="chips hero-chips">
              {arr(user.prefs).map((p) => (
                <span key={p} className={`chip chip-pref${sharedPrefs.includes(p) ? " is-match" : ""}`}>
                  {p}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>
      {sharedPrefs.length > 0 && (
        <p className="signal">You both like {joinNames(sharedPrefs)}</p>
      )}
      {keywords.length > 0 && (
        <p className="small muted">Usually reviews: {keywords.join(", ")}</p>
      )}

      {/* Allergies */}
      {showAllergens && (
        <div className="stack">
          <div className="chips">
            {arr(user.allergens).map((a) => (
              <span key={a} className="chip chip-allergy">{a}</span>
            ))}
          </div>
          {isMe && (
            <span className="muted small">
              {user.shareAllergens ? "Visible to your friends" : "Only you can see this"}
            </span>
          )}
        </div>
      )}

      {/* Social proof */}
      {mutuals.length > 0 && (
        <div className="mutuals-row">
          <div className="mutuals-stack">
            {mutuals.slice(0, 3).map((u) => (
              <Avatar key={u.id} user={u} size={28} />
            ))}
          </div>
          <span className="mutuals-text">
            {mutuals.length === 1
              ? `${mutuals[0].name} is a mutual friend`
              : `${joinNames(mutuals.slice(0, 3).map((u) => u.name))}${mutuals.length > 3 ? ` +${mutuals.length - 3} more` : ""} are mutual friends`}
          </span>
        </div>
      )}
      {followedBy.length > 0 && (
        <p className="small muted">Followed by {joinNames(followedBy.map((u) => u.name))}</p>
      )}

      {/* Actions */}
      {!isMe && !isFriend && (
        <div className="cta-card">
          <Avatar user={user} size={40} />
          <div className="cta-copy">
            <strong>Add {user.name} to see more</strong>
            <span>
              {sharedPrefs.length > 0
                ? `You both like ${joinNames(sharedPrefs)}.`
                : "Favorites, free status, and invites open up when you're friends."}
            </span>
          </div>
          <FriendButton me={me} user={user} />
        </div>
      )}
      {!isMe && isFriend && (
        <div className="row wrap">
          <Link className="btn btn-primary" to={`/invite/new?to=${user.id}&src=profile`}>
            Invite {user.name}
          </Link>
          <Link className="btn" to={`/messages/${threadIdFor(me.id, user.id)}`}>Message</Link>
          <Link className="btn" to={`/blend/loading?with=${user.id}`}>Blend tastes</Link>
          <FollowButton me={me} user={user} />
        </div>
      )}
      {!isMe && !isFriend && (
        <div className="row">
          <FollowButton me={me} user={user} />
        </div>
      )}
      {isFriend && (
        <div className="card stack">
          {free ? (
            <span className="chip chip-free">
              Free near {user.status.zone} until {clockTime(user.status.until)}
            </span>
          ) : (
            <span className="muted small">Not marked as free right now</span>
          )}
          {together.length > 0 && <p className="small">You've eaten together {plural(together.length, "time")}.</p>}
        </div>
      )}
      {isMe && (
        <>
          <StatusPanel me={me} now={now} />
          <div className="row wrap">
            <button className="btn" onClick={() => setEditing(true)}>
              Edit profile
            </button>
            <button
              className="btn"
              onClick={() => {
                logout();
                navigate("/login");
              }}
            >
              Switch user
            </button>
          </div>
        </>
      )}

      {/* Get-started tiles — only shown when BOTH favorites and reviews are empty for you */}
      {isMe && favorites.length === 0 && userReviews.length === 0 && (
        <div className="getstarted-row">
          <Link to="/explore" className="getstarted-tile tile-fav">
            <span className="getstarted-icon" aria-hidden>⭐</span>
            <strong>Favorite a dish</strong>
            <span className="muted small">Save things you love so friends can find them.</span>
          </Link>
          <Link to="/explore" className="getstarted-tile tile-review">
            <span className="getstarted-icon" aria-hidden>✏️</span>
            <strong>Write a review</strong>
            <span className="muted small">Share what you thought. It helps everyone.</span>
          </Link>
        </div>
      )}

      {/* Favorites — hidden on your own empty profile (handled by getstarted-row above) */}
      {showFavorites && !(isMe && favorites.length === 0 && userReviews.length === 0) && (
        <section className="stack">
          <div className="section-head">
            <h2>Favorites</h2>
          </div>
          {favorites.length === 0 ? (
            isMe ? (
              <Link to="/explore" className="empty-cta">⭐ Favorite a dish to see it here</Link>
            ) : (
              <p className="muted small">No favorites yet.</p>
            )
          ) : (
            favorites.map((item) => (
              <Link key={item.id} to={`/items/${item.id}`} className="card row plan-card">
                <DishThumb item={item} size={40} />
                <span className="grow">
                  <strong>{item.name}</strong>
                  <span className="block muted small">{item.diningHall}</span>
                </span>
              </Link>
            ))
          )}
        </section>
      )}

      {/* Meals */}
      {isMe && meals.length > 0 && (
        <section className="stack">
          <h2>Meals</h2>
          <div className="card stack">
            {meals.map((inv) => {
              const others = participants(inv)
                .filter((id) => id !== me.id)
                .map((id) => usersById[id]?.name)
                .filter(Boolean);
              const item = itemsById[inv.itemId];
              return (
                <Link key={inv.id} to={`/meal/${inv.id}`} className="row plan-card">
                  <DishThumb item={item} size={32} />
                  <span className="grow small">
                    With <strong>{joinNames(others)}</strong>
                    {item ? ` · ${item.name}` : ""}
                  </span>
                  <span className="muted small">{timeAgo(inv.doneAt || inv.ateAt || inv.meetAt, now)}</span>
                </Link>
              );
            })}
          </div>
        </section>
      )}

      {/* Reviews with tabs — hidden on your own empty profile (handled by getstarted-row above) */}
      {!(isMe && favorites.length === 0 && userReviews.length === 0) && (
      <section className="stack">
        <div className="section-head">
          <h2>Reviews</h2>
        </div>
        {userReviews.length === 0 ? (
          isMe ? (
            <Link to="/explore" className="empty-cta">Write your first review</Link>
          ) : (
            <p className="empty-cta">No reviews yet{isFriend ? ` — invite ${user.name} to try something` : ""}</p>
          )
        ) : (
          <>
            <div className="tabs">
              <button className={tab === "all" ? "is-active" : ""} onClick={() => setTab("all")}>
                All · {userReviews.length}
              </button>
              {photoReviews.length > 0 && (
                <button className={tab === "photos" ? "is-active" : ""} onClick={() => setTab("photos")}>
                  Photos · {photoReviews.length}
                </button>
              )}
            </div>
            {tab === "all" ? (
              <>
                {visibleReviews.map((r) => <ReviewCard key={r.id} review={r} now={now} />)}
                {userReviews.length > 3 && (
                  <button className="btn-link" onClick={() => setShowAll((v) => !v)}>
                    {showAll ? "Show fewer" : `See all ${userReviews.length} reviews`}
                  </button>
                )}
              </>
            ) : (
              <div className="photo-grid">
                {photoReviews.map((r) => (
                  <Link key={r.id} to={`/items/${r.itemId}`}>
                    <img src={r.photo} alt={itemsById[r.itemId]?.name || "Review photo"} />
                  </Link>
                ))}
              </div>
            )}
          </>
        )}
      </section>
      )}

      {isFriend && (
        <button className="btn-link" onClick={() => removeFriend(me.id, user.id)}>
          Remove friend
        </button>
      )}
    </div>
  );
}

function EditProfile({ me, onDone }) {
  const [name, setName] = useState(me.name || "");
  const [handle, setHandle] = useState(me.handle || "");
  const [bio, setBio] = useState(me.bio || "");
  const [prefs, setPrefs] = useState(arr(me.prefs).filter((p) => PREFS.includes(p)));
  const [photoURL, setPhotoURL] = useState(me.photoURL || "");
  const [visibility, setVisibility] = useState(me.visibility || "friends");
  const [allergens, setAllergens] = useState(arr(me.allergens));
  const [shareAllergens, setShareAllergens] = useState(Boolean(me.shareAllergens));
  const [saving, setSaving] = useState(false);

  async function handlePhoto(e) {
    const file = e.target.files?.[0];
    if (file) setPhotoURL(await compressImage(file, 256, 0.8));
  }

  function togglePref(p) {
    setPrefs((prev) =>
      prev.includes(p) ? prev.filter((x) => x !== p) : prev.length < MAX_PREFS ? [...prev, p] : prev
    );
  }

  function toggleAllergen(a) {
    setAllergens((prev) => (prev.includes(a) ? prev.filter((x) => x !== a) : [...prev, a]));
  }

  async function save() {
    setSaving(true);
    await updateProfile(me.id, {
      name: name.trim() || me.name,
      handle: handle.trim().replace(/^@/, ""),
      bio: bio.trim(),
      prefs,
      photoURL,
      visibility,
      allergens,
      shareAllergens,
    });
    onDone();
  }

  return (
    <div className="stack">
      <h1>Edit profile</h1>

      <div className="edit-section">
        <h3>About you</h3>
        <div className="row">
          <Avatar user={{ ...me, photoURL }} size={64} />
          <label className="btn btn-small">
            Change photo
            <input type="file" accept="image/*" hidden onChange={handlePhoto} />
          </label>
        </div>
        <label className="stack small">
          Name
          <input value={name} onChange={(e) => setName(e.target.value)} />
        </label>
        <label className="stack small">
          Handle
          <input value={handle} placeholder="yourname" onChange={(e) => setHandle(e.target.value)} />
        </label>
        <label className="stack small">
          Bio
          <textarea value={bio} maxLength={140} onChange={(e) => setBio(e.target.value)} />
        </label>
      </div>

      <div className="edit-section">
        <h3>Food</h3>
        <div className="stack small">
          Flavors you like (pick 2 to {MAX_PREFS})
          <div className="chips">
            {PREFS.map((p) => (
              <button key={p} className={`chip ${prefs.includes(p) ? "chip-on" : ""}`} onClick={() => togglePref(p)}>
                {p}
              </button>
            ))}
          </div>
        </div>
        <div className="stack small">
          Allergies
          <div className="chips">
            {ALLERGENS.map((a) => (
              <button key={a} className={`chip ${allergens.includes(a) ? "chip-warn-on" : ""}`} onClick={() => toggleAllergen(a)}>
                {a}
              </button>
            ))}
          </div>
          <label className="check">
            <input type="checkbox" checked={shareAllergens} onChange={(e) => setShareAllergens(e.target.checked)} />
            Let my friends see my allergies
          </label>
        </div>
      </div>

      <div className="edit-section">
        <h3>Privacy</h3>
        <label className="stack small">
          Who can see my favorites
          <select value={visibility} onChange={(e) => setVisibility(e.target.value)}>
            <option value="friends">Friends only</option>
            <option value="public">Everyone</option>
          </select>
        </label>
      </div>

      <div className="edit-footer">
        <button className="btn btn-primary" disabled={saving} onClick={save}>
          {saving ? "Saving…" : "Save"}
        </button>
        <button className="btn" onClick={onDone}>
          Cancel
        </button>
      </div>
    </div>
  );
}
