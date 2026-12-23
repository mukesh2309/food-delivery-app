# Screen states - every screen, no exceptions

Every data screen has 4 states:
1 Loading: skeleton cards, never a blank screen
2 Empty: icon, one line, one action button
3 Error: simple message + Retry button
4 Success: the real content

Lists: FlatList + keyExtractor, pull-to-refresh on
Home/Orders. Never map() a long list in ScrollView.

Forms: validate first, error under field, button
loading + disabled while submitting, KeyboardAvoidingView.
Never show raw errors or ids to the user.
