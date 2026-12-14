# SkillSwap — Peer Skill Exchange

A responsive, browser-based demo marketplace where students can teach skills, book sessions, and exchange credits.

## Run the project

1. Extract the `SkillSwap` folder from the ZIP.
2. Open the folder.
3. Double-click `index.html` to launch it in Chrome, Safari, or Edge.
4. Use the member switcher in the top-right to test the app as different demo members.

No installation, account, server, or internet connection is required. The interface uses local system fonts and saves demo changes in your browser's local storage. Use the reset icon in the top bar to restore the original sample data.

## Included features

- Overview dashboard with credit balance, active sessions, mentoring count, learning hours, and upcoming bookings.
- Marketplace search, category/level filters, and sorting by credit cost or rating.
- Session booking with available time-slot selection and checks for own offers, insufficient credits, already-booked slots, overlapping sessions, and the three-active-booking limit.
- Wallet ledger for booking deductions, cancellation refunds, and mentor earnings.
- My Sessions filters, cancellation, and one-time ratings for completed sessions.
- Mentor Desk to publish skill offers with a future time slot and manage incoming bookings.
- Responsive mobile layout, confirmation prompts, success/error messages, and empty states.
- Browser persistence so demo data remains after refresh.

## Demo rules

- Every sample member starts with 10 credits.
- Booking deducts the offer's credit cost immediately.
- A cancellation at least 5 hours before the session returns all credits; a later cancellation returns 50%, rounded down.
- Mentors earn the session credits when they mark a booked session complete, and only after its start time.
- A learner may have up to 3 active bookings at a time.
- A completed session can be rated once by its learner.

## Quick test path

1. Start as Aarav and book a session offered by Priya or Rahul. Check the wallet: a 3-credit booking should reduce 10 to 7 and create a ledger row.
2. Switch to Priya and open Mentor Desk to see the incoming booking.
3. Try to book your own offer; the app should prevent it.
4. Try a booking that costs more than the current balance; it should be blocked.
5. Publish a new offer with a future time slot and verify it appears in Marketplace.
6. Refresh the page and confirm the offer, wallet, and bookings remain.
7. Use the reset icon to restore the original demo.

This is a front-end demonstration. Data is stored in the current browser only; it is not a production multi-user service with a server or database.
