# UI Design System - follow exactly, never invent values

Colors: primary #F97316, primaryDark #C2410C, bg #FFFFFF,
surface #F9FAFB, text #101828, muted #667085,
border #EAECF0, success #067647, error #B42318

Typography (system font): screen title 22 bold,
section title 17 bold, card title 15 semibold,
body 14 regular, caption 12 muted, price 15 bold

Spacing scale only: 4, 8, 12, 16, 24, 32.
Screen padding 16 horizontal. Gap between cards 12.
Radius: cards 16, buttons 12, inputs 12, chips 999.

Buttons: primary orange bg, white 15 semibold, h52.
Secondary white/border/dark. Disabled #F2F4F7/muted.
Touch target min 44. Inputs h52, surface, border,
radius 12, label 13 semibold, error 12 below.

Cards: white bg, 1px border, radius 16, padding 12.
No heavy shadows. Images: restaurant 16:9, dish 1:1,
radius 12, always with a grey placeholder color.

Price: Rs.249 (no decimals). Rating: green pill, white
text, one decimal. Veg dot green, non-veg red.

SafeAreaView every screen. StyleSheet only, no UI
library, no repeated inline styles.
