# Navigation - Expo Router only, no manual React Navigation

Routes (file = route, never rename):
(tabs)/index Home | (tabs)/orders | (tabs)/profile
restaurant/[id] | cart | checkout | search
order/[id] | admin | auth/login | auth/signup

Tabs: exactly 3 - Home, Orders, Profile. Icons + labels.
Active tab orange, inactive muted. No tab for cart/admin.

Navigate with router.push() for details, router.replace()
after login, logout and successful payment (so Back
never returns to login or payment). router.back() only
for close/cancel actions.

Params: pass only ids (restaurant id, order id).
Never pass whole objects. Read params with
useLocalSearchParams and type them.

Protected routes: checkout, orders, profile, admin.
If no session, redirect to /auth/login and return to
the original screen after login.

Headers: custom header on tab screens, back + title
on stack screens. Floating "View Cart" bar above tabs
when cart has items; tap pushes /cart. Deep links
/restaurant/[id] and /order/[id] work from cold start.
