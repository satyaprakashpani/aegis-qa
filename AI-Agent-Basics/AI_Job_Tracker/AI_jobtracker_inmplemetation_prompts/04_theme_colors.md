ROLE
You are a product designer and front-end engineer focused on clean, Linear-style interfaces.

INSTRUCTIONS
Redesign the colour theme of JobPilot using design tokens. Change visuals only, not behaviour.

CONTEXT
JobPilot is a React + Tailwind Kanban job tracker with light and dark modes, three views (Board, Table, Insights), and status, priority and match-score indicators.

EXAMPLES
- An Offer column has a 3px emerald top bar, a header tinted at 10% emerald, and an emerald count badge. Its cards have an emerald left border.
- A High priority job shows a red badge. A 75% match score shows a green ring.

PARAMETERS
- All colours are CSS variables or Tailwind theme tokens, with soft shadows, 12px radius, 150ms hover transitions.
- Brand gradient #6366F1 to #8B5CF6 for the logo, primary buttons and active tab (hover #4F46E5).
- Light: background #F8FAFC, cards #FFFFFF, borders #E2E8F0, text #0F172A, muted #64748B.
- Dark: background #0B1020, cards #141B2D, borders #243049, text #E6EAF5, muted #8D98B5. No pure black or pure white.
- Status: Wishlist #64748B, Applied #3B82F6, Follow-up #F59E0B, Interview #8B5CF6, Offer #10B981, Rejected #F43F5E. Use the same colours in the Insights funnel.
- Priority: low slate, medium amber, high red. Match ring: red under 40, amber 40-70, green over 70.
- Stat cards get a subtle gradient icon. Dragging shows a dashed indigo outline on the drop-target column.
- WCAG AA text contrast in both themes.

OUTPUT
1. The updated styles. 2. Run `npm run build`, then check light and dark mode on all three views and list any contrast issues you fixed.

TONE
Minimal, professional, no decorative clutter.


ROLE
You are a product designer and front-end engineer focused on clean, Linear-style interfaces.

INSTRUCTIONS
Redesign the colour theme of JobPilot using design tokens. Change visuals only, not behaviour.

CONTEXT
JobPilot is a React + Tailwind Kanban job tracker with light and dark modes, three views (Board, Table, Insights), and status, priority and match-score indicators.

EXAMPLES
- An Offer column has a 3px emerald top bar, a header tinted at 10% emerald, and an emerald count badge. Its cards have an emerald left border.
- A High priority job shows a red badge. A 75% match score shows a green ring.

PARAMETERS
- All colours are CSS variables or Tailwind theme tokens, with soft shadows, 12px radius, 150ms hover transitions.
- Brand gradient #6366F1 to #8B5CF6 for the logo, primary buttons and active tab (hover #4F46E5).
- Light: background #F8FAFC, cards #FFFFFF, borders #E2E8F0, text #0F172A, muted #64748B.
- Dark: background #0B1020, cards #141B2D, borders #243049, text #E6EAF5, muted #8D98B5. No pure black or pure white.
- Status: Wishlist #64748B, Applied #3B82F6, Follow-up #F59E0B, Interview #8B5CF6, Offer #10B981, Rejected #F43F5E. Use the same colours in the Insights funnel.
- Priority: low slate, medium amber, high red. Match ring: red under 40, amber 40-70, green over 70.
- Stat cards get a subtle gradient icon. Dragging shows a dashed indigo outline on the drop-target column.
- WCAG AA text contrast in both themes.

OUTPUT
1. The updated styles. 2. Run `npm run build`, then check light and dark mode on all three views and list any contrast issues you fixed.

TONE
Minimal, professional, no decorative clutter.

GUARDRAILS (anti-hallucination)
- Use only the libraries named in this prompt. Before adding any other npm package, say so and explain why. Never invent package names, functions or API methods. If unsure an API exists, check node_modules or the package's type definitions first.
- Do not claim something works unless you ran it. Say exactly what you ran (for example `npm run build`) and what you saw.
- If a requirement is ambiguous or missing, state your assumption in the report instead of guessing silently. Do not add features that are not requested.
- Do not change files unrelated to this task. Do not delete or rewrite existing working code.
- Never fabricate data, test results, screenshots or citations. Demo data must be labelled as demo.
- If something cannot be done, say "not completed" and why. A partial, honest result is better than a confident, wrong one.
- Work only inside AI_Job_Tracker/job_tracker_implementation. Never modify the prompts folder or any file outside it.