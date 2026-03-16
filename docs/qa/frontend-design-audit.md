# HomeBound Frontend Design Audit

**Date**: 2026-02-10
**Scope**: Full UI component library, page layouts, design system consistency
**Viewport**: Mobile-only (Pixel 7 — 412x915)

---

## Design System Summary

| Token | Value | Status |
|-------|-------|--------|
| Background | `#0F172A` (navy-950) | Consistent |
| Surface | navy-900 | Consistent |
| Primary accent | `#F59E0B` (amber-500) | Consistent |
| Success | emerald-400 | Used in dashboard |
| Error | rose-400/500 | Used in forms |
| Text primary | navy-300 | Consistent |
| Text secondary | navy-500 | Consistent |
| Border | navy-700 | Consistent |
| Font | Geist Sans (system) | Applied globally |
| Border radius | `rounded-lg` (8px) | Consistent |
| Input height | `py-3` (~44px) | Meets touch targets |

---

## Component Inventory (24 files, ~1,500 LOC)

### UI Primitives (8)
| Component | Lines | Quality | Notes |
|-----------|-------|---------|-------|
| `button.tsx` | 39 | Good | 4 variants, forwardRef, disabled state |
| `input.tsx` | 42 | Good | Label, error, forwardRef, accessible |
| `card.tsx` | ~20 | Good | Simple wrapper |
| `badge.tsx` | ~25 | Good | Status color mapping |
| `bottom-sheet.tsx` | 69 | Good | Headless UI, transitions, drag handle |
| `star-rating.tsx` | ~40 | Good | Touch-friendly, interactive + display |
| `empty-state.tsx` | ~30 | Good | Title + description + CTA |
| `loading-skeleton.tsx` | ~35 | Good | Pulse animation |

### Layout (3)
| Component | Quality | Notes |
|-----------|---------|-------|
| `bottom-tabs.tsx` | Good | 5 tabs, active state, safe-area-inset |
| `header.tsx` | OK | Simple, could be more polished |
| `auth-guard.tsx` | Good | Loading spinner, auth redirect |

### Forms (7)
| Component | Lines | Quality | Notes |
|-----------|-------|---------|-------|
| `property-form.tsx` | 254 | OK | Largest component, could be split |
| `rating-form.tsx` | ~80 | Good | Star ratings with upsert |
| `visit-checklist-form.tsx` | ~100 | Good | Dynamic checklist items |
| `task-form.tsx` | ~70 | Good | Assign to self/partner |
| `address-autocomplete.tsx` | ~60 | Good | Google Places integration |
| `dynamic-field-input.tsx` | ~50 | Good | Flexibility engine renderer |
| `custom-field-creator.tsx` | ~60 | Good | Inline field definition |

### Property (3)
| Component | Quality | Notes |
|-----------|---------|-------|
| `property-card.tsx` | Good | Status badge, price, compact |
| `rating-comparison.tsx` | Good | Side-by-side, gap highlights |
| `visit-checklist-card.tsx` | Good | Progress bar, expandable |

### Map (1)
| Component | Quality | Notes |
|-----------|---------|-------|
| `property-map.tsx` | OK | Dynamic import, status-colored markers |

---

## Findings

### Strengths

1. **Consistent dark theme** — Navy-950/900/800 hierarchy is used everywhere without breaks. Amber accent is reserved for CTAs and active states. Very cohesive.

2. **Touch target compliance** — Buttons use `py-3` (48px effective height), inputs use `py-3`, filter chips use `py-1.5` with sufficient padding. FAB is 56x56px (`h-14 w-14`). BottomTabs tap targets are adequate.

3. **Bottom sheet as primary interaction** — All create/edit flows use BottomSheet consistently. Slide-up animation is smooth. Drag handle is present. Good mobile-native feel.

4. **Component API consistency** — Button/Input use `forwardRef`, consistent prop patterns (`variant`, `fullWidth`, `label`, `error`). Clean TypeScript interfaces.

5. **Loading states** — Skeleton screens on properties list, dashboard cards. Spinner on auth guard. Loader2 animation on paste-link parsing.

6. **Empty states** — EmptyState component with CTA used on properties page. Good guidance for first-time users.

7. **Safe area handling** — `pb-[env(safe-area-inset-bottom)]` on BottomTabs. PWA-safe.

---

### Issues Found

#### P0 — High Impact

| # | Issue | Location | Impact |
|---|-------|----------|--------|
| 1 | **Auth pages don't use `<Input>` component** | `login/page.tsx:55-62`, `signup/page.tsx` | Inline `<input>` elements duplicate styling. If design tokens change, auth pages won't update. Also means label/error behavior differs from app pages. |
| 2 | **Login button doesn't use `<Button>` component** | `login/page.tsx:81-87` | Inline button with duplicated amber styling. Inconsistent hover/disabled behavior. |
| 3 | **Search input on properties is raw `<input>`** | `properties/page.tsx:151-157` | Doesn't use `<Input>` component. Different styling approach (pl-9 for icon). |
| 4 | **Paste link bar input is raw `<input>`** | `properties/page.tsx:109-125` | Transparent background, no border — intentional within the card, but no focus ring. |

#### P1 — Medium Impact

| # | Issue | Location | Impact |
|---|-------|----------|--------|
| 5 | **Filter chips are not a reusable component** | `properties/page.tsx:162-174`, `map/page.tsx`, `tasks/page.tsx` | Same filter chip pattern repeated 3 times with slight variations. Should be extracted. |
| 6 | **No Textarea component** | Missing | Forms that need multi-line (notes, descriptions) use raw `<textarea>`. |
| 7 | **No Select/Dropdown component** | Missing | Status changes, field type selection use raw `<select>` or custom implementations. |
| 8 | **No Toast/Notification component** | Missing | Success/error feedback after mutations (save property, sign out) has no toast. User only sees sheet close. |
| 9 | **Bottom tabs hit area is small** | `bottom-tabs.tsx:28` | `px-3 py-2` = ~36px tall tap target. Below 44px recommendation. Icon (20px) + text (12px) + gaps = borderline. |

#### P2 — Low Impact

| # | Issue | Location | Impact |
|---|-------|----------|--------|
| 10 | **No micro-animations on card interactions** | `property-card.tsx` | Cards have no press/tap feedback animation. `active:scale-95` is only on FAB. |
| 11 | **Color contrast: navy-500 on navy-950** | Multiple pages | Secondary text (`text-navy-500`) may not meet WCAG AA 4.5:1 against dark background. Borderline. |
| 12 | **Header is minimal** | `header.tsx` | Just app title. No avatar, no breadcrumb. Feels sparse. |
| 13 | **No error boundary UI** | Missing | If a page component crashes, there's no graceful error UI. |

---

### Missing Components (Recommended Additions)

| Component | Priority | Reason |
|-----------|----------|--------|
| `textarea.tsx` | P1 | Notes fields, descriptions |
| `select.tsx` | P1 | Status dropdown, field type picker |
| `toast.tsx` | P1 | Mutation feedback (save, delete, error) |
| `filter-chips.tsx` | P2 | DRY up 3 duplicate implementations |
| `checkbox.tsx` | P2 | Task completion, checklist items |
| `modal.tsx` | P2 | Confirmation dialogs (delete property, sign out) |
| `avatar.tsx` | P2 | Header, settings, rating comparison |

---

### Typography Audit

| Element | Current | Recommendation |
|---------|---------|----------------|
| Page title (H1) | `text-xl font-bold` | Consistent across pages |
| Section heading (H2) | `text-lg font-semibold` | Consistent |
| Body text | `text-sm` (14px) | Good for mobile |
| Labels | `text-sm font-medium` | Consistent |
| Captions | `text-xs` (12px) | Used for filter chips, badges |
| Hero text (login) | `text-3xl font-bold` | App name only — good |

Typography is clean and consistent. Geist Sans renders well on mobile.

---

### Spacing Audit

| Pattern | Value | Consistency |
|---------|-------|-------------|
| Page padding | `p-4` (16px) from layout | Consistent |
| Section gaps | `space-y-6` on dashboard, `space-y-4` on properties | Slight variation — OK |
| Card padding | `p-4` | Consistent |
| Input margin-top | `mt-1` after label | Consistent |
| Bottom tabs clearance | `pb-20` on layout | Sufficient |

Spacing is well-structured. No major issues.

---

## Summary Scorecard

| Dimension | Score | Notes |
|-----------|-------|-------|
| Color consistency | 9/10 | Cohesive dark theme, well-applied accents |
| Typography | 8/10 | Clean hierarchy, Geist Sans works well |
| Component reuse | 6/10 | Auth pages bypass components, filter chips duplicated |
| Touch targets | 7/10 | Most meet 44px, bottom tabs borderline |
| Loading states | 8/10 | Skeletons + spinners present |
| Error handling | 5/10 | Form errors shown, but no toast and no error boundary |
| Accessibility | 6/10 | Labels present, but contrast concerns and missing focus styles |
| Animation/Polish | 6/10 | Bottom sheet transitions good, but cards lack tap feedback |
| **Overall** | **7/10** | Solid foundation. Fix component reuse and add toast/feedback. |
