import { useEffect } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import { useUser } from "../context/UserContext";

const SLICE_COUNT = 8;
const SLICE_DELAY_MS = 250;
const SLICE_DURATION_MS = 250;
const HOLD_MS = 400;
const REDUCED_MOTION_MS = 1000;
const TOTAL_MS = (SLICE_COUNT - 1) * SLICE_DELAY_MS + SLICE_DURATION_MS + HOLD_MS;

export default function BlendLoading() {
  const navigate = useNavigate();
  const { search } = useLocation();
  const { currentUserId } = useUser();

  useEffect(() => {
    if (!currentUserId) return;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const timer = window.setTimeout(() => {
      navigate({ pathname: "/blend", search }, { replace: true });
    }, reducedMotion ? REDUCED_MOTION_MS : TOTAL_MS);
    return () => window.clearTimeout(timer);
  }, [currentUserId, navigate, search]);

  if (!currentUserId) return <Navigate to="/login" replace />;

  return (
    <div
      role="status"
      className="blend-loading"
      style={{
        minHeight: "calc(100dvh - 210px)",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 24,
        padding: 24,
        background: "var(--bg, #FFF6E9)",
        color: "var(--ink)",
        textAlign: "center",
      }}
    >
      <style>{`
        @keyframes cravd-blend-slice-in {
          from { opacity: 0; transform: scale(0.8); }
          to { opacity: 1; transform: scale(1); }
        }
        .blend-loading .blend-pizza-slice {
          opacity: 0;
          transform-box: fill-box;
          transform-origin: center;
          animation-name: cravd-blend-slice-in;
          animation-timing-function: cubic-bezier(0.2, 0.8, 0.3, 1.15);
          animation-fill-mode: both;
        }
        @media (prefers-reduced-motion: reduce) {
          .blend-loading .blend-pizza-slice {
            animation: none;
            opacity: 1;
            transform: none;
          }
        }
      `}</style>
      <svg
        viewBox="0 0 200 200"
        style={{ width: "50%", maxWidth: 216, height: "auto", display: "block" }}
        aria-hidden="true"
      >
        <circle cx="100" cy="100" r="91" fill="none" stroke="#b5a78e" strokeWidth="2" opacity="0.3" />
        {Array.from({ length: SLICE_COUNT }, (_, i) => (
          <g key={i} transform={`rotate(${i * (360 / SLICE_COUNT)} 100 100)`}>
            <g
              className="blend-pizza-slice"
              style={{ animationDelay: `${i * SLICE_DELAY_MS}ms`, animationDuration: `${SLICE_DURATION_MS}ms` }}
            >
              <path d="M100 100 L100 9 A91 91 0 0 1 164.3467 35.6533 Z" fill="#E0A04A" stroke="var(--bg, #FFF6E9)" strokeWidth="1.5" strokeLinejoin="round" />
              <path d="M101 97 L101 21 A79 79 0 0 1 155.1543 44.8457 Z" fill="#F6C453" stroke="#D9482B" strokeWidth="2" strokeLinejoin="round" />
              <circle cx="116" cy="37" r="6" fill="#C0392B" />
              <circle cx="134" cy="49" r="5" fill="#C0392B" />
              <circle cx="113" cy="66" r="4.5" fill="#C0392B" />
            </g>
          </g>
        ))}
      </svg>
      <h1 style={{ margin: 0, fontSize: 26, fontWeight: 700 }}>
        Blending your tastes!
      </h1>
    </div>
  );
}
