# HomeBound Usability Test Plan

**Date**: 2026-02-10
**Product**: HomeBound — mobile-only PWA for couples house-hunting in Israel
**Deployed at**: https://hadars-projects-18fb0810.vercel.app/
**Target users**: Couples aged 25-40 actively house-hunting in Israel

---

## Test Objectives

1. Validate that new users can sign up, create a family, and add their first property within 5 minutes
2. Identify friction in the "paste link" flow (core differentiator)
3. Measure whether collaborative features (ratings comparison, task assignment) feel natural
4. Test whether the flexibility engine (custom fields, vibe tags) is discoverable
5. Verify mobile UX is native-feeling (bottom sheets, navigation, touch targets)

---

## Methodology

### Approach: Multi-option comparative testing
Following the principle "never test one design" — for key flows, present the current design plus 1-2 alternatives where possible.

### Sample Size: 10 participants
- 5 couples (10 individuals, tested in pairs where possible)
- Mix: 3 couples actively looking, 2 recently purchased (recall experience)

### Recruitment Criteria
| Criterion | Requirement |
|-----------|-------------|
| Age | 25-40 |
| Status | In a relationship, cohabitating or planning to |
| Activity | Actively house-hunting OR purchased within 12 months |
| Tech comfort | Smartphone daily user |
| Location | Israel (Hebrew + English speakers) |
| Platform | iPhone (3) + Android (2) mix |

### Session Format
- **Duration**: 45 minutes per couple
- **Setting**: Remote via Zoom (screen share on phone) or in-person with phone camera recording
- **Moderator**: 1 facilitator + 1 note-taker
- **Recording**: Screen + audio (with consent)

### Observation Method
> "Watch users and see what they're doing. If they're not doing what you expect, ask them why." — Uri Levine

Observe silently during tasks. Only intervene when user is stuck for > 60 seconds.

---

## Test Scenarios

### Scenario 1: First-Time Signup (Critical)
**Task**: "You and your partner are starting to look for apartments. You heard about this app. Sign up and set up your account together."

| Step | Observe | Success Criteria |
|------|---------|-----------------|
| Land on login page | Do they notice "Sign up" link? | Find signup within 10s |
| Fill signup form | Any confusion with fields? | Complete in < 60s |
| Create vs Join family | Do they understand the choice? | Choose correctly without help |
| Invite partner | Can they find/share invite code? | Locate code within 15s |
| Partner joins | Does code entry work smoothly? | Partner joins in < 2 min |

**Potential friction points**:
- "Create Family" vs "Join Family" — are these labels clear?
- Where to find invite code after creation
- What if partner signs up first but wants to create family?

**Metrics**: Time to complete, error count, confusion moments

---

### Scenario 2: Add Property via Link Paste (Critical)
**Task**: "You found this apartment listing on Facebook/Yad2. Add it to your app." (Provide a real Yad2 URL)

| Step | Observe | Success Criteria |
|------|---------|-----------------|
| Find paste bar | Is it visible on properties page? | Notice within 10s |
| Paste URL | Do they long-press paste or type? | Successfully paste |
| Wait for parsing | Is loading state clear? | Understand it's processing |
| Review parsed data | Do they check the filled fields? | Scan fields briefly |
| Save property | Find and tap save | Complete in < 30s after parse |

**Compare two options**:
- **A (Current)**: Paste bar at top of properties page
- **B (Alternative)**: Dedicated "Add from Link" button in FAB menu

**Potential friction**:
- Users may not see the paste bar (above the fold?)
- Paste-on-type vs explicit paste action
- What if parsing fails — do they know they can still fill manually?

**Metrics**: Time to add, success rate, parse error recovery rate

---

### Scenario 3: Add Property Manually (High)
**Task**: "You just visited an apartment at Herzl 45, Tel Aviv. Add it to the app with details."

| Step | Observe | Success Criteria |
|------|---------|-----------------|
| Find FAB button | Do they see the + button? | Tap within 10s |
| Address field | Do they use autocomplete? | Start typing, select suggestion |
| Fill details | Which fields do they fill? | Address + price minimum |
| Save | Is save button visible? | Save without scrolling issues |

**Observe especially**:
- Do they try to add a photo?
- Do they understand vibe tags?
- Do they scroll to see all fields in the bottom sheet?

---

### Scenario 4: Rate a Property (High)
**Task**: "You both visited this apartment. Each of you rate it separately, then compare."

| Step | Observe | Success Criteria |
|------|---------|-----------------|
| Navigate to property | Find property in list | Tap within 10s |
| Find rating section | Scroll to ratings area | Find within 15s |
| Fill star ratings | Tap stars for 4 categories | Complete all 4 |
| View comparison | See partner's ratings side-by-side | Understand the comparison |
| Notice disagreements | Do highlighted gaps catch attention? | Notice color differences |

**Key question**: Is the rating comparison view intuitive without explanation?

---

### Scenario 5: Visit Checklist (Medium)
**Task**: "You're visiting this apartment tomorrow. Create a checklist of things to check."

| Step | Observe | Success Criteria |
|------|---------|-----------------|
| Find checklist section | On property detail page | Find within 15s |
| Create new checklist | Tap add/create | Opens form |
| Add items | Add 3+ checklist items | Complete in < 60s |
| Check off items | Simulate "during visit" | Toggle works intuitively |

**Friction risk**: Are default checklist items helpful or confusing?

---

### Scenario 6: Manage Tasks (Medium)
**Task**: "Ask your partner to call the landlord about this apartment. Create a task for them."

| Step | Observe | Success Criteria |
|------|---------|-----------------|
| Navigate to Tasks | Use bottom tab | Tap within 5s |
| Add new task | Find + button | Tap within 10s |
| Fill task details | Title + assign to partner | Complete in < 30s |
| View task list | See the created task | Appears immediately |

**Observe**: Do they understand "Mine" vs "All" filters?

---

### Scenario 7: Map View (Medium)
**Task**: "Show me all your properties on a map. Filter to see only the ones you're interested in."

| Step | Observe | Success Criteria |
|------|---------|-----------------|
| Navigate to Map | Use bottom tab | Tap within 5s |
| See property pins | Do pins load? | Visible within 3s |
| Tap a pin | Read popup info | Popup appears |
| Use filter chips | Filter by "Interested" | Correct filtering |
| Navigate to property | From map to detail | Find tap action |

---

### Scenario 8: Settings & Custom Fields (Low)
**Task**: "Add a custom field called 'Renovation needed' (yes/no) to track on every property."

| Step | Observe | Success Criteria |
|------|---------|-----------------|
| Navigate to Settings | Use bottom tab | Tap within 5s |
| Find Custom Fields | Scroll to section | Find within 15s |
| Add new field | Tap add button | Opens form |
| Define field | Name + type (boolean) | Complete in < 30s |
| Verify on property | Go to a property, see new field | Field appears |

**Key question**: Is this feature discoverable without being told about it?

---

## Micro-Level Tests

> "We changed seven characters and made Airbnb millions of dollars." — Judd Antin

Test these specific micro-interactions:

| Element | Test | Why |
|---------|------|-----|
| "Save Property" button label | Does "Save Property" feel final? Try "Add to List" | Button wording affects conversion |
| Empty state CTA | "Add Property" vs "Add Your First Home" | Emotional vs functional |
| Paste bar placeholder text | Current: "Paste a listing link (Yad2, Facebook...)" | Is it clear enough? |
| Filter chip "Offer" | Does "Offer" mean "made an offer"? | Hebrew users may interpret differently |
| Star rating labels | Overall/Location/Condition/Value — are these right? | May need "Noise level" or "Neighbors" |
| Bottom tab "Home" label | "Home" vs "Dashboard" — confusing for a home-buying app? | "Home" is ambiguous |

---

## Pre-Test Setup

1. Create 2 test accounts (couple A: hadar@test.com, sivan@test.com)
2. Pre-populate with 5 properties in various statuses
3. Pre-populate with 3 tasks (1 assigned to each, 1 completed)
4. Ensure Google Places API key is active for the test
5. Test on iPhone Safari (PWA) and Android Chrome (PWA)
6. Prepare 2 real Yad2 URLs and 1 Facebook marketplace URL for paste test

## Post-Test Questions

1. "What was the easiest part of using the app?"
2. "What was the most confusing moment?"
3. "Would you use this instead of a shared Google Sheet? Why/why not?"
4. "What's missing that you'd need for your actual house search?"
5. "Rate the overall experience 1-10."

## Deliverables

- Session recordings (with consent)
- Heatmap of friction moments per scenario
- NPS-style satisfaction score
- Top 5 issues ranked by frequency x severity
- Recommendations for next sprint

---

## Team Involvement

> "We had PMs, engineers, designers, and the user researcher all in one Slack thread live." — Noah Weiss

- Share Zoom link with the full team
- Create a shared Slack channel #homebound-usability
- Team members post observations in real-time during sessions
- Run debrief session within 24 hours of last test
