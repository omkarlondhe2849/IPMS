# Prompt: IPMS Frontend Prototype

## Your task
You are a senior product designer and React developer. Build a polished, clickable, frontend-only prototype of the **Internship and Placement Management System (IPMS)**, a B.Tech Computer Engineering final-year project. Use mock data only: no backend, no real authentication.

---

## Design system — match this exactly

The prototype must look and feel identical to an existing recruitment platform built with **React + Tailwind CSS**. Every color, font, spacing rule, and component style below is taken directly from that codebase. Do not deviate.

### Color palette

| Role | Hex |
|---|---|
| Page background | `#ebf3ff` |
| Card / panel surface | `#ffffff` |
| Primary brand / sidebar background | `#002068` |
| Primary action button | `#0037b3` |
| Button hover | `#002c84` |
| Secondary button / dark variant | `#1a3c6e` / `#003399` |
| Navbar background | `#F8F9FF` |
| Navbar bottom border | `#C4C5D5` |
| Primary heading text | `#002068` |
| Body / description text | `#6B7280` |
| Muted label text | `#64748B` / `#94A3B8` |
| Form label text | `#374151` |
| Card border | `#E7EAF0` |
| Input border | `#E5E7EB` |
| Success badge bg / text | `#DCFCE7` / `#15803D` |
| Error / danger badge bg / text | `#FEE2E2` / `#DC2626` |
| Warning bg / text | `#FFFBF0` / `#92400E` |
| Pending badge bg / text | `#FFF7ED` / `#EA580C` |
| Stat icon bg — blue tint | `#EFF6FF` |
| Stat icon bg — green tint | `#ECFDF3` |
| Stat icon bg — orange tint | `#FFF7ED` |
| Stat icon bg — purple tint | `#F5F3FF` |
| Light blue icon/tag bg | `#EEF4FF` |
| Sidebar text and icons | `#ffffff` |
| Sidebar active item | white border outline (`border border-white`), no fill change |
| Sidebar hover | `hover:bg-blue-800` |

No decorative gradients. No other colors introduced.

### Typography

- **Primary font:** `Hanken Grotesk` (import from Google Fonts, weights 300–700). Apply via `font-['Hanken_Grotesk']` or a `.font-hanken` utility class.
- **Hero / marketing headings only:** `Montserrat` (import from Google Fonts, weight 600–700).

| Element | Size | Weight | Color |
|---|---|---|---|
| Page / section heading | `text-2xl`–`text-3xl` | `font-bold` | `#002068` |
| Card heading | `text-xl` | `font-bold` | `#002068` |
| Stat card value | `text-3xl` | `font-bold` | `#002068` |
| Stat card label | `text-[11px]` uppercase tracking-wide | `font-semibold` | `#64748B` |
| Nav links | `text-[18px]` | `font-semibold` | `#052A90` |
| Body / description | `text-sm`–`text-base` | regular / `font-medium` | `#6B7280` |
| Form labels | `text-lg` | `font-semibold` | `#374151` |
| Button text | `text-sm`–`text-lg` | `font-semibold` | white or `#14318B` |
| Badge / pill text | `text-xs` | `font-semibold` | varies |

### Spacing and structure

- 8 px base grid. Use Tailwind's default spacing scale — `p-4`, `p-6`, `gap-4`, `gap-6`, `mt-6`, `mt-8`.
- **Topbar:** fixed, height `88px`, `bg-white`, `border-b border-gray-200`, `shadow-sm`, `z-50`.
- **Sidebar:** `w-64` (256 px), full viewport height, `bg-[#002068]`, fixed.
- **Main content area:** starts at `ml-64` with `pt-[88px]`, padded `p-4 md:p-6`.
- **Public navbar:** sticky, `~h-20`, `bg-[#F8F9FF]`, `border-b border-[#C4C5D5]`, `z-50`.

### Border radius

| Component | Class |
|---|---|
| Cards | `rounded-xl` (12 px) or `rounded-2xl` (16 px) |
| Stat cards | `rounded-2xl` |
| Buttons (primary/outline) | `rounded` (4 px) |
| Buttons (auth / full-width) | `rounded-lg` (8 px) |
| Badges / status pills | `rounded-full` (pill) or `rounded-lg` |
| Icon containers in stat cards | `rounded-xl` or `rounded-full` |
| Input fields | `rounded` or `rounded-lg` |
| Avatars | `rounded-[12px]` |

### Shadows

| Component | Shadow |
|---|---|
| Cards | `shadow-[0px_2px_12px_rgba(0,0,0,0.04)]` or `shadow-sm` |
| Buttons | `shadow-xl` |
| Topbar | `shadow-sm` |
| Hover on cards | `hover:shadow-md` (transition 200 ms) |

### Buttons

Three variants — use these everywhere:

```
Primary:  bg-[#1a3c6e] text-white hover:bg-[#15305a] px-5 py-2.5 rounded text-lg font-medium shadow-xl transition-colors duration-200 cursor-pointer inline-flex items-center gap-2 font-['Hanken_Grotesk']

Outline:  border-2 border-[#1a3c6e] text-[#1a3c6e] bg-white hover:bg-[#1a3c6e] hover:text-white  (same padding and radius as Primary)

Auth (full-width):  w-full h-10 bg-[#0037b3] hover:bg-[#002c84] text-white rounded-lg text-sm font-semibold transition-colors duration-200 cursor-pointer
```

The auth button shows an inline spinner (`border-2 border-white border-t-transparent rounded-full animate-spin w-4 h-4`) when loading.

### Status badges

```jsx
// Active / Verified / Approved
<span className="bg-[#DCFCE7] text-[#15803D] rounded-lg px-2.5 py-1 text-xs font-semibold inline-flex items-center justify-center gap-1">
  ● Active
</span>

// Inactive / Rejected
<span className="bg-[#FEE2E2] text-[#DC2626] rounded-lg px-2.5 py-1 text-xs font-semibold ...">
  ✕ Inactive
</span>

// Pending / Under Review
<span className="bg-[#FFF7ED] text-[#EA580C] rounded-lg px-2.5 py-1 text-xs font-semibold ...">
  ◷ Pending
</span>
```

Always include a text label alongside the dot/icon. Never use color alone to convey status.

### Stat cards

```
bg-white rounded-2xl border border-[#E7EAF0] p-4 or p-5
Icon: in a rounded-xl or rounded-full container with one of the tint backgrounds (blue/green/orange/purple) listed above
Value: text-3xl font-bold text-[#002068]
Label: text-[11px] font-semibold tracking-wide uppercase text-[#64748B]
Trend pill: rounded-full px-2 py-0.5 text-xs font-semibold
  — positive: bg-[#ECFDF3] text-[#16A34A] border border-[#BBF7D0]
  — negative: bg-[#FEE2E2] text-[#DC2626] border border-[#FECACA]
```

### Global CSS (index.css)

```css
body {
  background-color: #ebf3ff;
  margin: 0;
  padding: 0;
  font-family: 'Hanken Grotesk', sans-serif;
}

.font-hanken { font-family: 'Hanken Grotesk', sans-serif; }
.scrollbar-hide::-webkit-scrollbar { display: none; }
.scrollbar-hide { -ms-overflow-style: none; scrollbar-width: none; }

@keyframes slideIn {
  from { transform: translateX(100px); opacity: 0; }
  to   { transform: translateX(0);     opacity: 1; }
}
.alert-animation { animation: slideIn 0.3s ease-out forwards; }
```

---

## What to build — IPMS (Internship and Placement Management System)

### The idea

Colleges manage placements through spreadsheets, emails and notice boards. IPMS centralises everything in one web app with four portals: **Student, Recruiter, TPO (Training and Placement Officer), and Administrator**.

The core story the prototype must demonstrate end-to-end:
1. A student registers and uploads a profile.
2. The TPO verifies the profile.
3. A recruiter posts an internship or placement opening.
4. The TPO approves the opening.
5. The student sees an eligibility checklist and applies.
6. The recruiter shortlists and schedules interviews.
7. An offer is made; the student accepts it.

---

## Screens

### Public
1. **Landing + Sign In** — institute branding hero, four-step placement journey, one sign-in form (email + password). A clearly labelled **"Demo: open as →"** role switcher with four buttons: Student, Recruiter, TPO, Admin.
2. **Student Registration** — name, institute email (validate `@college.edu` domain), PRN, password with live strength rules, consent checkbox.
3. **Verify Email, Forgot Password, Reset Password** — matching style.

### Student portal
1. **Dashboard** — profile completion banner, applications by status (chips), next interview countdown, openings closing within 7 days.
2. **Profile & Resume** — personal details, academic records (semester-wise CGPA), skills, PDF upload (max 2 MB), resume version history, verification status banner.
3. **Opportunities** — search bar, filters (Internship / Placement, company, branch eligibility), eligibility badge (Eligible / Not Eligible) on every card.
4. **Opportunity Detail** — full JD, package, deadline countdown, eligibility checklist per rule (each rule shown with ✓ pass or ✗ fail + reason), Apply button disabled if any rule fails.
5. **Apply Confirmation** — resume selector, summary, Confirm button.
6. **My Applications** — table with status timeline column; Withdraw button on Applied/Shortlisted rows with confirmation dialog.
7. **Interviews** — upcoming and past rounds, venue or meet link, notes.
8. **Offers** — package, joining date, respond-by date, Accept / Decline with confirmation.
9. **Notifications** — paginated list with mark-as-read.

### Recruiter portal
1. **Dashboard** — active openings, total applicants, pending interviews.
2. **Company Profile** — company details with approval status badge.
3. **Post Opening** — three-step form (Role & Details → Eligibility Criteria → Review), Save Draft, Submit for Approval.
4. **Applicants** — filterable table, profile side panel, resume preview link, single and bulk Shortlist / Reject.
5. **Interviews** — schedule rounds per applicant, clash warning if times overlap, record result.
6. **Offers** — record package and respond-by date per selected candidate.

### TPO portal
1. **Dashboard** — pending action counts (verifications, approvals, offers).
2. **Student Verification Queue** — table of pending profiles; detail modal with Verify / Reject (rejection requires a typed reason).
3. **Company & Recruiter Approvals** — approve or reject company accounts.
4. **Opening Approvals** — preview full JD, approve or reject with comments.
5. **Placement Drives** — list, create drive, link multiple openings to a drive.
6. **Applications & Offers Overview** — all companies, all statuses, filterable.
7. **Reports** — filters by academic year, branch, company; bar/pie charts; matching data table; CSV export button.

### Administrator portal
1. **Users** — search, add TPO or admin, change role, deactivate with confirmation.
2. **Settings** — manage branches, academic years, placement policies.
3. **Audit Logs** — read-only, filterable by user and action type.

---

## Status and eligibility rules

**Eligibility checks (per opening):**
- Minimum CGPA ≥ threshold
- Active backlogs ≤ maximum allowed
- Branch must be in allowed-branches list
- Graduation year must match

**Application status flow:**
```
Applied → Shortlisted → Interview Scheduled → Selected → Offered → Offer Accepted
                                                                 ↘ Offer Declined
Applied/Shortlisted → Withdrawn  (student action)
Applied/Shortlisted/Interview Scheduled → Rejected  (recruiter action)
```

- One application per student per opening.
- Opening visible to students only after TPO approval.
- Actions in one role must immediately update what other roles see (shared in-memory state).

---

## Mock data (use invented names only)

**12 students** across COMP, IT and ENTC:

| Name | Branch | CGPA | Backlogs | Status |
|---|---|---|---|---|
| Aarav Kulkarni | COMP | 8.7 | 0 | Verified |
| Priya Deshmukh | COMP | 9.1 | 0 | Verified |
| Rohan Pawar | IT | 7.4 | 1 | Verified |
| Sneha Joshi | IT | 6.8 | 2 | Verified |
| Karan Mehta | ENTC | 8.2 | 0 | Pending |
| Aishwarya Nair | COMP | 9.4 | 0 | Verified |
| Tushar Shinde | IT | 7.0 | 0 | Verified |
| Meera Pillai | ENTC | 8.9 | 0 | Verified |
| Dev Rathore | COMP | 6.5 | 3 | Rejected |
| Pooja Kamble | IT | 8.1 | 0 | Pending |
| Nikhil Thakur | ENTC | 7.7 | 1 | Verified |
| Sakshi More | COMP | 9.0 | 0 | Verified |

**4 companies:**

| Company | Type | Status |
|---|---|---|
| Infosys Technologies | Placement | Approved |
| TechCraft Solutions | Internship | Approved |
| Cognizant | Placement | Approved |
| DataBridge Analytics | Internship | Pending Approval |

**8 openings** (spread across Applied, Shortlisted, Interview Scheduled, Offered, Approved, Draft states).

**Applications in every status stage**, a few scheduled interviews and pending offers.

---

## Technical requirements

- **React** (functional components, hooks).
- **Tailwind CSS** — only the colors, fonts, radii, and shadows specified above.
- **React Router v6** for client-side routing.
- All state held in a single in-memory context (no localStorage, no backend).
- A **"Reset demo data"** button accessible from every portal's sidebar footer.
- Every list screen has three states: loading skeleton, empty state with an illustration/icon, and error state.
- Every destructive action (Reject, Withdraw, Deactivate) uses a confirmation dialog before executing.
- Toast notifications for every success/failure action; use the `alert-animation` class defined above and include an Undo button where safe.
- All form fields accept real input; forms validate on submit and show inline errors next to the field.

## Accessibility

- WCAG 2.2 AA contrast for all text/background pairs.
- All interactive elements have visible focus rings.
- Form inputs have associated `<label>` elements.
- Status badges always include a text label.
- Dialogs trap focus and return focus to the trigger on close.
- Toast messages are announced via `role="status"` or `aria-live="polite"`.
- Errors are described in words next to the field, not just a red border.
- Keyboard-navigable: Tab, Enter, Escape, Arrow keys where appropriate.
- Respect `prefers-reduced-motion`: wrap transitions in a media query or Tailwind's `motion-safe:` prefix.

## Responsive layout

- Below 768 px: sidebar collapses to a hamburger menu button; cards stack to single column; table rows reflow as cards.

## Build order

Build in this order and do not leave dead (no-op) buttons:
1. Shared layout shell, design tokens, mock data store, role switcher.
2. **Student portal** — all screens listed above.
3. **TPO portal** — all screens.
4. **Recruiter portal** — all screens.
5. **Administrator portal** — all screens.

If the full build cannot fit in one reply, complete one portal at a time and list what remains at the end of each reply.
