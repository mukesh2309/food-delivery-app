# Components - reuse, never rebuild the same UI twice

Build once in components/, use everywhere:
RestaurantCard, MenuItemCard, CategoryChip, SearchBar,
BillSummary, QuantityStepper, StatusBadge, EmptyState,
LoadingSkeleton, PrimaryButton, AppInput

Rules: typed props, no fetching inside cards (parent
fetches, card displays). One component per file.
Need a variant? Add a prop, never copy-paste.

QuantityStepper: minus, count, plus. At 0 show ADD
button instead. Same stepper in menu and cart.

StatusBadge: placed blue, preparing orange,
on_the_way purple, delivered green, cancelled red.

BillSummary: Item total, Delivery (or FREE green),
GST 5%, divider, To pay bold. Same in cart/checkout.
