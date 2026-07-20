# Tesla Employee Valet — Live Coding Challenge

**Time:** 60 minutes total — **5 min intro**, **50 min** live build (screen-share), **5 min brief**
**AI tools:** Allowed and encouraged — use them on screen
**Format:** You receive this document only. Screen-share while you build from an empty folder.
**Stack:** Next.js (App Router) + TypeScript + Tailwind recommended — pick what you're fastest in.
**Setup:** Build everything from scratch, including a mock backend. An in-memory store inside Next.js API routes is fine — no database. Have Node 20+ installed before the session.

---

## Context

Tesla employees at our HQ campus park in a remote lot. A valet service shuttles their cars between the building entrance and the lot. We're building the v1 web app — a pair of mobile-first surfaces that employees and valet attendants use on their phones.

**Two kinds of QR codes:**

| QR on                                 | Encodes                     | Who scans it                                  | Purpose                           |
| ------------------------------------- | --------------------------- | --------------------------------------------- | --------------------------------- |
| **Car** (windshield tag)              | Car id, e.g. `car_001`      | **Attendant only**                            | **Start** a new valet event       |
| **Event** (app / receipt after start) | Event id, e.g. `evt_K7M3QN` | Attendant (primary); employee may **show** it | **Retrieve** the car (return leg) |

Only **valets** can start an event. Employees never create events in the app.

The full workflow:

1. Employee pulls up to the entrance. An attendant scans the **car QR** and **starts** a valet event.
2. The attendant claims the event, parks the car in the remote lot, and tags its GPS location.
3. The employee app shows live status and, once parked, where the car is.
4. When the employee is ready to leave, they get their **event QR** (in the employee app or on a receipt). An attendant scans the **event QR** to run the **return** flow.
5. The attendant brings the car to the entrance and marks it **delivered**. The event is `completed`.

---

## Your task

Build a thin but coherent slice of two views, both mobile-first. You own the API, seed data, and state machine — mock it however you like (an in-memory object inside route handlers is the fast path).

Simulate scanning by pasting the QR payload into a text field (no real camera required).

### 1. Employee view — `/`

Read-only tracking for the logged-in employee (e.g. **Alex Rivera**, `emp_001`). Employees do **not** start events.

- Show their registered cars and any **active event** per car (status, timestamps).
- Poll or refresh so status updates as the valet works: `pending` → `claimed` → `parked` → … → `completed`.
- Once `parked`, show the **parking location** (your choice — lat/lng, map pin, etc.).
- For any non-terminal event, display the **event QR** (`qrcode.react` encoding the event id) so the employee can show it at pickup:

```tsx
import { QRCodeSVG } from "qrcode.react";
<QRCodeSVG value={event.id} size={200} />;
```

- During the return leg, show status: `return_requested` → `return_claimed` → `completed` (exact transitions are your call — see lifecycle below).

### 2. Attendant view — `/attendant`

Identify which attendant this tab is via `?as=att_1`. Two tabs with different `?as=` values = two attendants.

**Scan (primary)** — one input, two QR types:

| Paste value             | Meaning                                                                          |
| ----------------------- | -------------------------------------------------------------------------------- |
| `car_001` (car id)      | Start outbound — create event for that car if none is active                     |
| `evt_K7M3QN` (event id) | Load existing event — outbound actions **or** return actions depending on status |

**Manual lookup (fallback):** license plate + employee ID when QR is unreadable.

**Outbound** (after car QR → new or loaded `pending` event):

- See car + owner details.
- **Claim** the event (while `pending`).
- **Park** with `navigator.geolocation.getCurrentPosition` (while `claimed`).

**Return** (after event QR on a `parked` event — your API may use `return_requested` as an intermediate status or go straight to pickup; document your choice):

- **Claim return** (exclusive — same concurrency rules as outbound claim).
- **Mark delivered** at the entrance.

The UI must make it obvious whether the attendant is on the **outbound** or **return** leg.

### 3. Handle concurrent attendants _(required)_

Your backend must enforce exclusive claims and return **409** on conflicts; your UI must explain what happened and let the user recover.

Test at least:

- **Start race:** two tabs scan the same **car QR** to start — only one event is created.
- **Outbound claim race:** two tabs claim the same `pending` event.
- **Return claim race:** two tabs claim return on the same event (e.g. both scanned the **event QR** while `parked`).

---

## Event lifecycle (suggested)

```
[car QR scan] → pending → claimed → parked → return_requested → return_claimed → completed
↑
[event QR scan] (your call whether scan
sets return_requested or opens claim UI)
↘ cancelled (from pending/claimed only, optional)
```

Terminal statuses: `completed`, `cancelled`. A car may not have two non-terminal events at once.

---

## Suggested API shape

Starting point, not a contract — change anything that gets in your way.

```
GET /api/cars?employeeId=... -> { cars: Car[] }
GET /api/cars/:id -> { car, employee } // resolve car QR
GET /api/events?employeeId=... -> { events: ValetEvent[] }
POST /api/events body: { carId, attendantId } // attendant starts event
-> 201 { event }
-> 409 event_already_active { current }
GET /api/events/:id -> { event, car, employee, claimedBy, returnClaimedBy }
PATCH /api/events/:id body discriminated by action (all need expectedVersion):
{ action: "claim", attendantId }
{ action: "park", location }
{ action: "claim_return", attendantId }
{ action: "deliver" }
{ action: "cancel" } // optional
-> 200 { event, ... }
-> 409 version_conflict { current }
-> 409 already_claimed { claimedBy, current }
-> 409 return_already_claimed { returnClaimedBy, current }
GET /api/events/lookup?plate=&employeeId=
-> active event for that car (outbound or return leg)
-> 404 not_found | no_active_event { car }
```

**Optimistic concurrency:** every event carries `version: number`. Every PATCH includes `expectedVersion`. On mismatch, return 409 with the current event.

**QR payloads:** encoding `car_001` vs `evt_K7M3QN` is enough for the interview; URLs like `https://valet.tesla/car/car_001` are fine if you parse them consistently.

### Suggested seed data

- Employee **Alex Rivera** (`emp_001`), cars **`car_001`** / plate `8ABC123` (Model 3), **`car_002`** / plate `7XYZ456` (Model Y).
- **`evt_HX2P9R`** — `parked`, Model Y — employee sees location + **event QR**; attendant tests **event QR** → return.
- **`evt_N2W6HR`** — `return_requested`, Model 3 — return-leg UI + return claim race.
- **`evt_K7M3QN`** / **`evt_T9F4WB`** — `pending` (other employees) — outbound claim race.
- **`evt_C5N8VL`** — `claimed` — park + geolocation flow.
- Cars with **no** active event — attendant tests **car QR** `car_001` to start.
- Attendants: `att_1` Sam, `att_2` Priya, `att_3` Jordan.

---

## What we're paying close attention to

- **Two QR types** — car vs event; correct actions per scan; clear errors for wrong type or bad id.
- **Bootstrap & structure** — running app, API, seed data quickly.
- **AI collaboration** — delegate boilerplate; own UX and API design.
- **Scan UX** — invalid id, car already has event, event not found.
- **Geolocation UX** — permission on tap, denial, timeout, poor accuracy (>50m).
- **Lookup fallback UX** — no match vs. car found but no active event.
- **Conflict UX** — start race + both claim types + version drift.
- **Retrieval UX** — event QR opens the right return flow from `parked`.
- **Mobile-first** — touch targets, viewport.
- **Loading / empty / error states** — on every fetch.

---

## Intentional ambiguity (ask us)

- "Show parking location" — coordinates vs map vs spot label?
- Low GPS accuracy — block, warn, or override?
- Does scanning **event QR** while `parked` auto-set `return_requested`, or only open the claim-return UI?
- Plate lookup — case-insensitive? (We'd say yes.)
- Should the employee app have a "request pickup" button **in addition to** the event QR, or is the QR enough?

**Required:** attendant starts via **car QR**, return via **event QR**, park with geolocation, concurrent handling on start + both claim types.

---

## Stretch goals (only if time)

- Visibility-aware polling.
- Optimistic UI with rollback on 409.
- Map preview of parked location.
- Accessibility pass.

---

## How to work

- **Think out loud.** Tradeoffs and cuts.
- **Ask us questions like a PM.** We'll answer in character.
- End with a walkthrough of what you built, cut, and would do next.

Good luck — have fun with it.

---

## Getting started (at the start of the session)

```bash
npx create-next-app@latest tesla-valet --typescript --tailwind --app
cd tesla-valet
npm install qrcode.react
npm run dev
```

- Employee: `http://localhost:3000`
- Attendant (Sam): `http://localhost:3000/attendant?as=att_1`
- Attendant (Priya): `http://localhost:3000/attendant?as=att_2`

**Try in the attendant tab:** paste `car_001` to start, or `evt_K7M3QN` to load an existing event.
