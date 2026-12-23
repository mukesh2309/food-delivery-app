# UI Design System - modern elevated + animated UI

Colors: primary #F97316, primaryLight #FB923C, primaryDark #C2410C,
canvas #F8FAFC, card #FFFFFF, surface #F1F5F9, text #0F172A,
muted #64748B, border #E2E8F0, success #067647, error #B42318

Gradients (expo-linear-gradient):
- Brand gradient: ['#FF8A00', '#F97316', '#EA580C']
- Image bottom scrim: ['transparent', 'rgba(15, 23, 42, 0.78)']

Typography (system font): screen title 24 bold,
section title 18 bold, card title 16 bold,
body 14 regular, caption 12 muted, price 16 bold

Spacing scale: 4, 8, 12, 16, 20, 24, 32.
Screen padding 16 horizontal. Gap between cards 14.
Radius: cards 20, buttons 14, inputs 14, chips 999.

Cards & Surfaces: #FFFFFF on #F8FAFC canvas using soft
elevation shadows instead of heavy boxy 1px borders.
Buttons: primary gradient bg with soft orange shadow, white 15 bold, h52.
Inputs: h52, #FFFFFF with soft shadow and #F97316 focus ring.
Animations (react-native-reanimated): spring press scale on cards/buttons,
staggered FadeInDown list entrances, pulsing shimmer skeletons,
and pulsing active status indicators.

Price: Rs.249 (no decimals). Rating: green pill, white text, one decimal.
Veg dot green, non-veg red. SafeAreaView every screen.
