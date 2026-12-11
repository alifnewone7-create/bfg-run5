# BFG (Binary Fund Global) — Frontend Runtime PRD

## Original problem statement
Clone https://github.com/alifnewone7-create/bf-runn.git into /app and run the FRONTEND ONLY.
Backend runs on the user's own VPS at https://api.binaryfundglobal.com. The user deploys
backend changes themselves — the local backend must never be started here.
User language: Bengali/Banglish (respond in Banglish/Bengali).

## Architecture
- Frontend: React (CRA + craco), Tailwind, phosphor-icons, socket.io-client — supervisor `frontend` on :3000
- API base: `REACT_APP_API_BASE=https://api.binaryfundglobal.com` (frontend/.env)
- Backend (repo copy, edited here, deployed by user to VPS): FastAPI + PostgreSQL (SQLAlchemy async)

## User personas
- Trader: buys a funded challenge, trades binaries on demo/basic/standard/premium accounts, tracks challenge rules
- Admin: existing admin portal (untouched)

## Implemented (June 2026)
- Repo cloned into /app, frontend deps installed, running; API pointed to VPS (`/api/health` OK)
- Shared `TerminalShell` chrome used by Challenges, My Challenges and Profile pages
- Desktop rail: Trade, My Chal, Challenges, Profile, Help, Settings + Logout
- Shared `MobileNav` bottom bar (Chart, My Chal, Profile, Challenges, Logout)
- Challenges page: home-page `lux-card` gradient styling; mobile "Details" toggle
- Premium account badge colour changed to lavender #B266FF everywhere
- Per-account trade isolation via `?account=` (backend files edited: routes/trade_routes.py, ws_routes.py — user deploys)
- Page `/my-challenges`: Running / Complete / Failed tabs, per-challenge live balance, Profit Target /
  Maximum Loss / Daily Profit / Daily Loss meters, days remaining. Backed by `GET /api/challenges/mine`.
- **[Aug 25 2026] /my-challenges UI redesign** — fixed overlap bug (challenge title vs status pill colliding).
  New ChallengeBlock: full-width header with plan icon + truncating title (min-w-0 + truncate) on the left and
  a shrink-0 status pill anchored top-right; plan-accent top line on desktop cards; more visible progress bars
  (h-2 track + glow on fill) plus a time-remaining progress bar. Verified overlap-free on desktop 1920 AND
  mobile 390 (testing_agent iteration_4.json — frontend 100%).

## Backlog
- P0: user deploys the edited backend files to the VPS and verifies per-account trades + /api/challenges/mine
- P1: challenge pass/fail automation (mark Challenge.status when target hit / limit breached)
- P1: real Deposit flow (currently a "coming soon" toast) — Binance Pay top-up
- P1: Payout certificate — shareable card when a challenge is completed
- P2: trade History screen for the removed mobile History slot; timezone-aware "today" window

## Notes for next agent
- **[Aug 27 2026] Per-account trade routes**: `/demo-trade`, `/basic-trade`, `/standard-trade`, `/premium-trade`
  (lib/accountRoutes.js: ACCOUNT_ROUTE / ROUTE_ACCOUNT / tradePath / activeTradePath). Same DemoTrade terminal
  renders at all 4. URL drives the account — DemoTrade reconcile effect (keyed on pathname) switches the server
  active account to match the URL if unlocked, else redirects to /demo-trade. AccountSwitcher `onSwitched`
  navigates to the new account's URL. Login/Register/Google/Dashboard/Profile CTAs and nav "Trade"/"Chart" all
  route to the ACTIVE account's path (persisted in localStorage `bfg_active_account`). Verified e2e.
- **[Aug 27 2026] Standard account colour = mint #69F0AE** (MyChallenges, TerminalShell badge, AccountSwitcher,
  DemoTrade) — distinct from demo(amber)/basic(sky)/premium(lavender).
- **[Aug 27 2026] MyChallenges**: cards on ALL breakpoints (mobile too); tabs less-rounded + non-sticky on mobile;
  Running-tab status pill hidden on mobile (shown on Complete/Failed and all desktop).
- Screenshot tool forces desktop width (1920). Use testing_agent for mobile (390px) verification.
- Trader test login: alifdesktop@gmail.com / 12345678 (see /app/memory/test_credentials.md).
- Do not start the local backend; it lives on the user's VPS.

## 2026-12 Chart pan hard-lock fix
- Replaced lightweight-charts built-in drag/wheel/kinetic scrolling with own pan engine in TradeChart.jsx (mouse drag, touch drag + fling, wheel zoom/pan). Pan limit applied before every move → no overshoot/snap glitch at the left limit; oldest edge also locked once history ends.
- Frontend uses REACT_APP_API_BASE=https://api.binaryfundglobal.com (VPS). Local backend stopped.

## 2026-12 Mobile drawing: drag-to-place
- DrawingLayer: on touch, a plain tap never adds/moves a point of a started shape; points are placed by dragging. One-point tools placed at finger lift. Existing drawings ignore <6px finger drift.
- Pan clamp: newest-edge lock wins over oldest-edge lock when both conflict.
- Clock box background removed (desktop chart-clock).
- Mobile drawing: one finger only (2nd finger cancels draw/move gesture, drawing reverts). Touch preview follows only after >6px drag; pointercancel discards gesture; one-point lines follow finger.

## 2026-12 Trades panel (Quotex-style rows)
- New TradeRow.jsx: collapsible row (pair, timer, direction, amount, Result incl. stake) + details (sparkline, ID, pair+payout%, open/close price, open/close time, duration).
- RESULT (P/L) card on chart now shows stake+profit (1.80 $ on $1 @80%), 0.00 $ on loss.
- Backend (user deploys to VPS): payout_pct added to backend/routes/trade_routes.py order_to_dict and backend/routes/ws_routes.py closed_dict.

## 2026-12 Mobile chart perf
- Removed 250ms TradeChart re-render (badge countdown now written in RAF), stable getData for Indicator/Drawing layers, will-change on badges, desktop TradesPanel mounted only on lg, mobile TradesPanel ticks only when open.
