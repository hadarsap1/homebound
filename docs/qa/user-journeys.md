# HomeBound User Journey Maps

**Date**: 2026-02-10
**Product**: HomeBound — mobile-only PWA for couples house-hunting in Israel

---

## Journey 1: First-Time Signup to First Property

### Overview
| Attribute | Value |
|-----------|-------|
| **Priority** | Critical |
| **User Type** | New couple |
| **Frequency** | One-time |
| **Success Metric** | % reaching first saved property within 5 min |

### User Goal
> "We want to start tracking apartments we find, together, in one place."

### Preconditions
- Neither user has an account
- One user (User A) will create the family, the other (User B) will join
- Access from mobile browser (iPhone Safari or Android Chrome)

### Journey Steps

#### Step 1: Landing / Login Page
**User Action**: Opens app URL or PWA icon
**System Response**: Shows login page with "HomeBound" title and "Find your home together" tagline
**Success Criteria**:
- [ ] "Sign up" link is visible without scrolling
- [ ] Page loads in < 2 seconds
- [ ] Dark theme renders correctly on both iOS/Android

**Potential Friction**:
- User taps "Sign In" instead of noticing "Sign up" link at bottom
- Mitigation: Make "Sign up" more prominent or add a toggle

---

#### Step 2: Signup (User A)
**User Action**: Fills name, email, password, taps "Create Account"
**System Response**: Creates account, redirects to family setup
**Success Criteria**:
- [ ] Form validates inline (email format, password strength)
- [ ] Account creation < 3 seconds
- [ ] Clear next step shown (family setup)

**Potential Friction**:
- Password requirements unclear → show inline requirements
- "Display name" field — is it first name, full name, or nickname?
- No social login (Google) — may frustrate users

---

#### Step 3: Create Family (User A)
**User Action**: Chooses "Create a new family", enters family name
**System Response**: Creates family, generates 8-char invite code, shows code prominently
**Success Criteria**:
- [ ] "Create" vs "Join" choice is immediately clear
- [ ] Invite code displayed large and copyable
- [ ] Instruction: "Share this code with your partner"

**Potential Friction**:
- What to name the family? (Hint text: "e.g., The Smiths, Our Home Search")
- Invite code is shown but no share button → user must screenshot or memorize
- **Drop-off risk**: User creates family but forgets to share code

---

#### Step 4: Join Family (User B)
**User Action**: Signs up, chooses "Join existing family", enters invite code
**System Response**: Links to family, redirects to dashboard
**Success Criteria**:
- [ ] Code input is clear (8 characters, uppercase)
- [ ] Success confirmation: "You joined [Family Name]!"
- [ ] Both users now see same dashboard

**Potential Friction**:
- Code case sensitivity
- Typos in code — clear error message needed
- User B signed up before User A created family — dead end?

---

#### Step 5: Add First Property (User A)
**User Action**: Lands on dashboard → taps "Add Property" or navigates to Properties → uses paste bar or FAB
**System Response**: Opens PropertyForm bottom sheet, saves property
**Success Criteria**:
- [ ] "Add Property" CTA visible on empty dashboard
- [ ] First property saved within 2 minutes of reaching dashboard
- [ ] Property appears in list immediately (optimistic update)

**Potential Friction**:
- Empty dashboard may feel cold — add welcoming guidance
- User may not realize they can paste a link
- Address autocomplete requires typing ≥ 3 chars

---

### Error Scenarios

| Error | Trigger | User Sees | Recovery |
|-------|---------|-----------|----------|
| E1: Email exists | Signup with existing email | "Account already exists. Sign in?" | Link to login |
| E2: Invalid invite code | Wrong code on join | "Invalid code. Check with your partner." | Retry |
| E3: Network error on save | Offline when saving property | "Could not save. Check connection." | Retry button |
| E4: Google Places fail | API key issue | Address field works as plain text | Manual entry |

### Metrics to Track
- Time: landing → first property saved
- Drop-off rate at each step (signup → family → first property)
- % of couples where both partners join within 24 hours
- % using paste-link vs manual add for first property

---

## Journey 2: Property Discovery via Shared Link

### Overview
| Attribute | Value |
|-----------|-------|
| **Priority** | Critical |
| **User Type** | Active user |
| **Frequency** | 2-5 times per week |
| **Success Metric** | Time from finding listing to saving property |

### User Goal
> "I found an apartment on Yad2/Facebook. I want to save it to our shared list instantly."

### Preconditions
- User is logged in, has a family
- Has a listing URL in clipboard (from Yad2, Facebook, Madlan, etc.)

### Journey Steps

#### Step 1: Find Listing on External Site
**User Action**: Browsing Facebook groups or Yad2, finds interesting listing
**System Response**: N/A (external site)

**Entry Points**:
- A. Open HomeBound → Properties → Paste bar (current main path)
- B. Use OS Share Sheet → HomeBound (PWA share target)
- C. Copy URL, open HomeBound from home screen

---

#### Step 2A: Paste Link (Primary Path)
**User Action**: Opens HomeBound, navigates to Properties, taps paste bar, pastes URL
**System Response**: Shows loading spinner, calls `/api/parse-url`, pre-fills form
**Success Criteria**:
- [ ] Paste bar is immediately visible (above fold)
- [ ] Auto-parse triggers on paste (no need to tap "Add")
- [ ] Loading state is clear (spinner + "Parsing link...")
- [ ] Pre-filled form opens in < 5 seconds

**Potential Friction**:
- Paste bar may not be noticed if user has many properties (scrolled down)
- Auto-parse on paste may feel unexpected
- Long URLs from Facebook may show as garbled text

---

#### Step 2B: Share Target (Alternative Path)
**User Action**: From external browser, taps Share → HomeBound
**System Response**: Opens `/share?url=...`, parses URL, shows form
**Success Criteria**:
- [ ] HomeBound appears in share sheet (requires PWA install)
- [ ] Share page loads with pre-filled form
- [ ] Same parsing quality as paste bar

**Potential Friction**:
- Requires PWA to be installed ("Add to Home Screen")
- Share target only works on Android reliably
- iOS Safari share sheet support is limited

---

#### Step 3: Review Parsed Data
**User Action**: Reviews address, price, rooms, sqm. Adjusts if needed.
**System Response**: Editable form with parsed values pre-filled
**Success Criteria**:
- [ ] Address is correct (or close enough to edit)
- [ ] Price shows in ILS (not USD or unformatted)
- [ ] Key fields populated: address, price, rooms
- [ ] Source URL preserved and shown

**Potential Friction**:
- Hebrew addresses may parse incorrectly
- Facebook listings have minimal structured data
- Price may come in different formats (1,200,000 vs 1.2M vs "1,200,000 shekel")
- User doesn't realize they can edit pre-filled fields

---

#### Step 4: Save Property
**User Action**: Taps "Save Property"
**System Response**: Creates property in Supabase, closes bottom sheet, shows in list
**Success Criteria**:
- [ ] Save completes in < 2 seconds
- [ ] Property appears at top of list
- [ ] Success feedback (currently: sheet closes — needs toast)
- [ ] Partner sees new property within 30 seconds (polling)

**Potential Friction**:
- No save confirmation — user unsure if it worked
- If parse failed, all fields empty — user may abandon

---

### Error Scenarios

| Error | Trigger | User Sees | Recovery |
|-------|---------|-----------|----------|
| E1: Unparseable URL | Unsupported site (e.g., private Facebook group) | "Could not parse link. You can still add manually." | Form opens with source_url only |
| E2: Duplicate property | Same URL already saved | Should warn "This property may already be saved" | Link to existing property |
| E3: Network timeout | Slow connection during parse | "Request timed out. Try again." | Retry button |

### Metrics to Track
- Parse success rate by source (Yad2 vs Facebook vs Madlan vs other)
- Fields populated per parse (address, price, rooms, sqm)
- Time from paste to save
- % of paste-adds that are edited before saving

---

## Journey 3: Property Evaluation (Visit + Rate + Compare)

### Overview
| Attribute | Value |
|-----------|-------|
| **Priority** | High |
| **User Type** | Active couple |
| **Frequency** | 1-3 times per week |
| **Success Metric** | Both users rate within 24h of visit |

### User Goal
> "We visited an apartment. We each want to rate it and see where we agree or disagree."

### Preconditions
- Property exists in the system
- Both users visited (or at least discussed) the property

### Journey Steps

#### Step 1: Navigate to Property
**User Action**: Properties tab → find property → tap to open detail
**System Response**: Property detail page with all sections

---

#### Step 2: Create Visit Checklist (Before Visit)
**User Action**: Scrolls to "Visit Checklists" section → taps "Add Checklist"
**System Response**: Opens checklist form with date picker + default items
**Success Criteria**:
- [ ] Default checklist items are useful (water pressure, electrical, storage, etc.)
- [ ] Can add custom items easily
- [ ] Date/time is set for the visit

---

#### Step 3: Check Items During Visit
**User Action**: Opens app at the property, checks off items as they inspect
**System Response**: Items toggle checked/unchecked, progress bar updates
**Success Criteria**:
- [ ] Check/uncheck is instant (optimistic update)
- [ ] Can add notes per item
- [ ] Works offline (if no signal in apartment) — **RISK: currently no offline support**

**Potential Friction**:
- No offline mode — visiting an apartment with poor signal
- Phone in one hand, checking items — need large touch targets
- Partner may want to check items simultaneously

---

#### Step 4: Rate Property (User A)
**User Action**: Scrolls to "Ratings" section → taps "Rate"
**System Response**: Rating form: 4 categories (Overall, Location, Condition, Value) + notes
**Success Criteria**:
- [ ] Star taps are accurate (44px+ touch targets)
- [ ] Can add notes per rating
- [ ] Saves without issues

---

#### Step 5: Rate Property (User B)
**User Action**: Same flow on their own device
**System Response**: Independent rating saved

---

#### Step 6: Compare Ratings
**User Action**: Both navigate to property detail → Ratings section
**System Response**: Side-by-side comparison showing both ratings
**Success Criteria**:
- [ ] Both ratings visible simultaneously
- [ ] Gaps >= 2 stars are highlighted visually
- [ ] Average score is prominent
- [ ] Triggers conversation: "Why did you rate location a 2?"

**Potential Friction**:
- User may rate before partner — sees only their own rating (lonely)
- No notification when partner rates
- Comparison only visible on property detail — no "disagreements" summary view

---

### Error Scenarios

| Error | Trigger | User Sees | Recovery |
|-------|---------|-----------|----------|
| E1: Double-rate | User tries to rate again | Should show existing rating, allow edit | Edit mode |
| E2: Offline during checklist | No signal at apartment | **Currently fails** | Need offline queue |
| E3: Partner hasn't rated | View comparison with 1 rating | Show "Waiting for [Partner]..." | Nudge option |

### Improvement Opportunities
- Add push notification: "Sivan rated Herzl 45 — see how you compare!"
- Add "Disagreement Dashboard" to surface properties where couple disagrees most
- Add offline support for visit checklists (critical for apartment visits)

---

## Journey 4: Decision Making (Filter + Compare + Decide)

### Overview
| Attribute | Value |
|-----------|-------|
| **Priority** | High |
| **User Type** | Couple with 5+ properties |
| **Frequency** | Weekly |
| **Success Metric** | % of properties with status progression (new → visited → interested → offer) |

### User Goal
> "We've seen a bunch of apartments. Which ones should we make an offer on?"

### Journey Steps

#### Step 1: Filter Properties
**User Action**: Properties tab → tap "Interested" filter chip
**System Response**: Shows only properties marked as "Interested"

---

#### Step 2: Compare on Map
**User Action**: Map tab → see "Interested" properties geographically
**System Response**: Filtered pins on map, each with popup
**Success Criteria**:
- [ ] Filter state persists between tabs (Properties ↔ Map)
- [ ] Map markers are color-coded by status
- [ ] Popup shows key info (address, price, rating avg)

---

#### Step 3: Review Ratings Gaps
**User Action**: For each "Interested" property, check rating comparison
**System Response**: Side-by-side ratings with gap highlights

**Improvement Opportunity**:
- Currently requires visiting each property detail individually
- **Suggested**: Add a "Compare" view showing 2-3 properties side by side (price, rating, location)

---

#### Step 4: Change Status to "Offer"
**User Action**: On property detail, change status from "Interested" to "Offer Made"
**System Response**: Status updates, badge changes color

**Potential Friction**:
- Where is status change? (On property detail page, likely a dropdown)
- No confirmation dialog — accidental status change
- No timeline/history of status changes

---

#### Step 5: Create Follow-Up Task
**User Action**: Create task "Call broker for Herzl 45" assigned to partner
**System Response**: Task created, visible in partner's task list

---

### Metrics to Track
- Properties per status (funnel: new → visited → interested → offer → rejected)
- Average time between status transitions
- Properties with complete ratings from both users
- Task completion rate

---

## Journey 5: Ongoing Management (Daily Check-In)

### Overview
| Attribute | Value |
|-----------|-------|
| **Priority** | Medium |
| **User Type** | Active couple |
| **Frequency** | Daily |
| **Success Metric** | DAU/WAU ratio > 0.5 |

### User Goal
> "Quick morning check — what's new, what do I need to do today?"

### Journey Steps

#### Step 1: Open App (Dashboard)
**User Action**: Opens HomeBound
**System Response**: Dashboard with greeting, summary cards, recent properties, tasks
**Success Criteria**:
- [ ] Dashboard loads in < 2 seconds
- [ ] Key numbers visible (properties count, pending tasks)
- [ ] Any new properties from partner visible

---

#### Step 2: Check Tasks
**User Action**: Scan "My Tasks" section on dashboard OR navigate to Tasks tab
**System Response**: Shows assigned tasks with due dates
**Success Criteria**:
- [ ] Overdue tasks highlighted
- [ ] Can complete task with single tap
- [ ] Shows who assigned the task

---

#### Step 3: Review Partner's Additions
**User Action**: See new properties or ratings added by partner
**System Response**: New items visible via 30s polling
**Success Criteria**:
- [ ] New properties appear without refresh
- [ ] Can tell which properties are new since last visit

**Improvement Opportunity**:
- No "what's new" indicator — user doesn't know what changed
- **Suggested**: Add "New" badge on recently added properties
- **Suggested**: Add last-active indicator for partner ("Sivan was last active 2h ago")

---

#### Step 4: Update Property Status
**User Action**: After a visit or discussion, update a property's status
**System Response**: Status change reflected everywhere (list, map, dashboard)

---

### Metrics to Track
- Sessions per day per user
- Task completion rate
- Time spent per session
- Feature usage: which tabs visited most

---

## Journey Priority Matrix

| Journey | Priority | Test Frequency | E2E Coverage |
|---------|----------|---------------|--------------|
| 1. Signup → First Property | Critical | Every deploy | `auth.spec.ts` + manual |
| 2. Link Paste → Save | Critical | Every deploy | `share.spec.ts`, `properties.spec.ts` |
| 3. Visit + Rate + Compare | High | Weekly | `properties.spec.ts` (partial) |
| 4. Decision Making | High | Weekly | `map.spec.ts`, `properties.spec.ts` |
| 5. Daily Check-In | Medium | Monthly | `dashboard.spec.ts`, `tasks.spec.ts` |

---

## Cross-Cutting Concerns

### Hebrew / RTL Content
- Property addresses contain Hebrew characters
- Price formatting: ₪1,200,000 (ILS, right-to-left number with LTR symbol)
- Vibe tags may be Hebrew words
- **Status**: App is LTR layout. Hebrew content renders inline. No full RTL mode needed for MVP.

### Israeli Phone Formats
- Mobile: 05X-XXXXXXX (10 digits)
- Landline: 0X-XXXXXXX (9 digits)
- International: +972-X-XXXXXXX
- **Status**: URL parser handles all formats

### ILS Currency
- Displayed with ₪ symbol
- Formatted with commas: ₪1,200,000
- Some listings use "shekel" or ש"ח
- **Status**: URL parser extracts prices, displayed on property cards

### Offline Behavior
- **Current**: No offline support. App requires network.
- **Risk**: Apartment visits often have poor mobile signal
- **Recommendation**: Add offline support for visit checklists as P1 feature

---

## Top UX Improvement Opportunities

| # | Opportunity | Journey | Impact | Effort |
|---|-------------|---------|--------|--------|
| 1 | Toast notifications for save/error feedback | All | High | Low |
| 2 | "What's new" indicator for partner activity | J5 | High | Medium |
| 3 | Offline visit checklists | J3 | High | High |
| 4 | Side-by-side property comparison view | J4 | Medium | Medium |
| 5 | Push notifications for partner ratings | J3 | Medium | Medium |
| 6 | "Disagreement Dashboard" on main dashboard | J4 | Medium | Low |
| 7 | Share invite code via WhatsApp/SMS | J1 | Medium | Low |
| 8 | Status change confirmation + history | J4 | Low | Low |
| 9 | "New" badge on recently added properties | J5 | Low | Low |
| 10 | Bottom tab "Home" → "Dashboard" label | J5 | Low | Trivial |
