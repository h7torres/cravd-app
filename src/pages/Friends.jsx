import "../styles/friendsExplore.css";
import { useState } from "react";
import { Link } from "react-router-dom";
import { useData } from "../context/DataContext";
import { acceptFriendRequest, cancelFriendRequest } from "../lib/actions";
import { arr, handleOf, isFree, joinNames, mutualFriends, sharedPrefs, useNow } from "../lib/helpers";
import Avatar from "../components/Avatar";
import { FollowButton, FriendButton } from "../components/RelationshipButtons";

const nameSort = (a, b) => (a.name || "").localeCompare(b.name || "");

export default function Friends() {
  const { me, users, usersById, friendRequests } = useData();
  const now = useNow();
  const [tab, setTab] = useState("friends");
  const [query, setQuery] = useState("");

  const friendIds = arr(me.friends);
  const followingIds = arr(me.following);
  const incoming = friendRequests
    .filter((r) => r.toId === me.id)
    .map((r) => ({ r, u: usersById[r.fromId] }))
    .filter(({ u }) => u);
  const outgoing = friendRequests
    .filter((r) => r.fromId === me.id)
    .map((r) => ({ r, u: usersById[r.toId] }))
    .filter(({ u }) => u);

  const friends = friendIds
    .map((id) => usersById[id])
    .filter(Boolean)
    .sort((a, b) => Number(isFree(b, now)) - Number(isFree(a, now)) || nameSort(a, b));
  const following = followingIds.map((id) => usersById[id]).filter(Boolean).sort(nameSort);
  const normalized = query.trim().toLowerCase().replace(/^@/, "");
  const findable = users
    .filter((u) => u.id !== me.id && !friendIds.includes(u.id) && !u.demo)
    .sort(nameSort);
  const searchResults = normalized
    ? users
        .filter((u) => u.id !== me.id)
        .sort(nameSort)
        .filter((u) => `${u.name || ""} ${handleOf(u)}`.toLowerCase().includes(normalized))
    : [];
  const suggested = findable
    .map((u) => ({
      u,
      mutuals: mutualFriends(me, u).map((id) => usersById[id]?.name).filter(Boolean),
      taste: sharedPrefs(me, u),
    }))
    .sort((a, b) =>
      b.mutuals.length - a.mutuals.length ||
      b.taste.length - a.taste.length ||
      nameSort(a.u, b.u)
    )
    .slice(0, 8);

  const tabs = [
    ["friends", "Friends", friends.length],
    ["following", "Following", following.length],
    ["discover", "Discover", null],
  ];

  return (
    <div className="stack">
      <h1>Friends</h1>

      {/* Pending incoming requests always surface at the top */}
      {incoming.length > 0 && (
        <section className="card stack requests-card" aria-label="Pending friend requests">
          <div className="row between">
            <strong>Friend requests</strong>
            <span className="chip chip-points">{incoming.length} new</span>
          </div>
          {incoming.map(({ r, u }) => (
            <UserRow key={r.id} user={u} now={now} sub={mutualLine(me, u, usersById)}>
              <button className="btn btn-small btn-primary" onClick={() => acceptFriendRequest(r)}>Accept</button>
              <button className="btn btn-small" onClick={() => cancelFriendRequest(r.id)}>Decline</button>
            </UserRow>
          ))}
        </section>
      )}

      {/* New underlined tabs (same style as Profile reviews) */}
      <div className="tabs" role="tablist" aria-label="People sections">
        {tabs.map(([id, label, count]) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={tab === id}
            className={tab === id ? "is-active" : ""}
            onClick={() => setTab(id)}
          >
            {label}
            {count != null && count > 0 && <span className="tab-count"> · {count}</span>}
          </button>
        ))}
      </div>

      {tab === "friends" && (
        <section className="stack" role="tabpanel">
          {friends.length === 0 ? (
            <EmptyState
              icon="👥"
              title="No friends yet"
              body="Add classmates to invite them to meals and see what they love."
              action={{ label: "Browse classmates", onClick: () => setTab("discover") }}
            />
          ) : (
            <div className="card">
              {friends.map((f) => (
                <UserRow
                  key={f.id}
                  user={f}
                  now={now}
                  sub={
                    isFree(f, now)
                      ? `Free near ${f.status.zone}`
                      : sharedPrefs(me, f).length
                      ? `You both like ${sharedPrefs(me, f).slice(0, 3).join(", ")}`
                      : `@${handleOf(f)}`
                  }
                >
                  <Link className="btn btn-small" to={`/invite/new?to=${f.id}&src=friends`}>Invite</Link>
                </UserRow>
              ))}
            </div>
          )}
        </section>
      )}

      {tab === "following" && (
        <section className="stack" role="tabpanel">
          {following.length === 0 ? (
            <EmptyState
              icon="👀"
              title="Not following anyone"
              body="Follow classmates to see their reviews, no friendship required."
              action={{ label: "Find people", onClick: () => setTab("discover") }}
            />
          ) : (
            <div className="card">
              {following.map((u) => (
                <UserRow key={u.id} user={u} now={now} sub={`@${handleOf(u)}`}>
                  {!friendIds.includes(u.id) && <FriendButton me={me} user={u} />}
                  <FollowButton me={me} user={u} />
                </UserRow>
              ))}
            </div>
          )}
        </section>
      )}

      {tab === "discover" && (
        <section className="stack" role="tabpanel">
          <div className="search-wrap">
            <span className="search-icon" aria-hidden>🔍</span>
            <input
              type="search"
              aria-label="Search classmates by name or handle"
              placeholder="Search by name or @handle"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>

          {outgoing.length > 0 && !normalized && (
            <section className="card stack">
              <strong>Requests you've sent</strong>
              {outgoing.map(({ r, u }) => (
                <UserRow key={r.id} user={u} now={now} sub="Waiting for a response">
                  <button className="btn btn-small" onClick={() => cancelFriendRequest(r.id)}>Cancel</button>
                </UserRow>
              ))}
            </section>
          )}

          {normalized ? (
            <section className="stack">
              <div className="section-head">
                <h2>Results</h2>
                <span className="muted small">{searchResults.length}</span>
              </div>
              {searchResults.length === 0 ? (
                <EmptyState icon="🤷" title="No matches" body={`No classmates found for "${query}".`} />
              ) : (
                <div className="card">
                  {searchResults.map((u) => (
                    <SuggestRow key={u.id} me={me} u={u} usersById={usersById} now={now} />
                  ))}
                </div>
              )}
            </section>
          ) : (
            <section className="stack">
              <div className="section-head">
                <h2>Suggested for you</h2>
              </div>
              {suggested.length === 0 ? (
                <EmptyState
                  icon="🎉"
                  title="No suggestions yet"
                  body="When more classmates join Cravd, we'll show you people who match your taste."
                />
              ) : (
                <div className="card">
                  {suggested.map(({ u, mutuals, taste }) => (
                    <SuggestRow key={u.id} me={me} u={u} usersById={usersById} now={now} mutuals={mutuals} taste={taste} />
                  ))}
                </div>
              )}
            </section>
          )}
        </section>
      )}
    </div>
  );
}

function SuggestRow({ me, u, usersById, now, mutuals, taste }) {
  const m = mutuals || mutualFriends(me, u).map((id) => usersById[id]?.name).filter(Boolean);
  const t = taste || sharedPrefs(me, u);
  const sub = [
    m.length ? `Friends with ${joinNames(m)}` : "",
    t.length ? `Both like ${t.slice(0, 2).join(" & ")}` : "",
  ].filter(Boolean).join(" · ") || `@${handleOf(u)}`;
  return (
    <UserRow user={u} now={now} sub={sub}>
      <FriendButton me={me} user={u} />
      <FollowButton me={me} user={u} />
    </UserRow>
  );
}

function EmptyState({ icon, title, body, action }) {
  return (
    <div className="empty-state">
      <div className="empty-state-icon" aria-hidden>{icon}</div>
      <strong>{title}</strong>
      <p className="muted small">{body}</p>
      {action && (
        <button className="btn btn-primary btn-small" onClick={action.onClick}>
          {action.label}
        </button>
      )}
    </div>
  );
}

function mutualLine(me, user, usersById) {
  const names = mutualFriends(me, user).map((id) => usersById[id]?.name).filter(Boolean);
  return names.length ? `Friends with ${joinNames(names)}` : `@${handleOf(user)}`;
}

function UserRow({ user, now, sub, children }) {
  return (
    <div className="user-row">
      <Link to={`/profile/${user.id}`} aria-label={`View ${user.name}'s profile`}>
        <Avatar user={user} size={40} now={now} />
      </Link>
      <div className="grow">
        <Link to={`/profile/${user.id}`} className="name">{user.name}</Link>
        {sub && <div className="muted small">{sub}</div>}
      </div>
      <div className="row relationship-actions">{children}</div>
    </div>
  );
}
