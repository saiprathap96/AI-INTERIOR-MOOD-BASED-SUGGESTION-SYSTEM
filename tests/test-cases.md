# AI Interior Mood Board Suggestion for Furniture Sets — Manual Test Cases

## Test Environment
- Frontend: http://localhost:5173
- Backend: http://localhost:5000
- Database: SQLite (dev.db)

---

## 1. Input Form Tests

| ID | Test Case | Input | Expected Result | Status |
|----|-----------|-------|-----------------|--------|
| TC-01 | Valid complete form | All fields filled correctly | Mood board generated, output displayed | ⬜ |
| TC-02 | Empty required fields | Submit with all fields empty | Field-specific error messages shown | ⬜ |
| TC-03 | Missing room type | Submit without selecting room type | "Please select a room type." error shown | ⬜ |
| TC-04 | Invalid budget (zero) | Budget = 0 | "A valid budget amount is required." | ⬜ |
| TC-05 | Invalid budget (text) | Budget = "abc" | Error shown, cannot submit | ⬜ |
| TC-06 | Very short context | primaryContext = "hi" | "At least 10 characters" error | ⬜ |
| TC-07 | Very long input | 800+ char requirement | Character counter shows warning | ⬜ |
| TC-08 | Non-English input (Telugu) | Requirements in Telugu | AI may respond in English, no crash | ⬜ |
| TC-09 | Vague input | "I want furniture" | AI gives generic suggestion | ⬜ |
| TC-10 | Extremely high budget | Budget = 9,999,999 | AI suggests luxury options | ⬜ |
| TC-11 | Minimum budget (₹1,000) | Budget = 1000 | AI suggests budget-constrained options | ⬜ |
| TC-12 | Template preset - Budget Living Room | Click "Budget Living Room Set" | Form auto-fills with template data | ⬜ |
| TC-13 | Template preset - Luxury Bedroom | Click "Luxury Bedroom Set" | Form auto-fills with luxury template | ⬜ |
| TC-14 | Clear form button | Fill form, click "Clear Form" | All fields reset, errors cleared | ⬜ |

---

## 2. AI Output Tests

| ID | Test Case | Expected Result | Status |
|----|-----------|-----------------|--------|
| TC-15 | Output displays correctly | 8 sections visible in formatted output | ⬜ |
| TC-16 | Copy button | Output text copied to clipboard | ⬜ |
| TC-17 | Download TXT | .txt file downloaded with formatted content | ⬜ |
| TC-18 | Download PDF | .pdf file downloaded with logo and content | ⬜ |
| TC-19 | Share button | Share dialog or text copied | ⬜ |
| TC-20 | Regenerate button | New generation created, output updated | ⬜ |
| TC-21 | AI unavailable (no API key) | Mock response shown without crash | ⬜ |
| TC-22 | Meta badges visible | Room type, colour, budget, time shown | ⬜ |

---

## 3. Feedback & Rating Tests

| ID | Test Case | Expected Result | Status |
|----|-----------|-----------------|--------|
| TC-23 | Thumbs up click | Button highlights green | ⬜ |
| TC-24 | Thumbs down click | Button highlights red | ⬜ |
| TC-25 | Star rating (1-5) | Stars fill correctly, label shows | ⬜ |
| TC-26 | Submit without rating | Error toast shown | ⬜ |
| TC-27 | Submit with rating + comment | Success toast, "Thank you" screen | ⬜ |
| TC-28 | Comment character limit | Max 500 chars enforced | ⬜ |

---

## 4. History Page Tests

| ID | Test Case | Expected Result | Status |
|----|-----------|-----------------|--------|
| TC-29 | History loads on page visit | All past generations listed | ⬜ |
| TC-30 | Newest first order | Most recent generation at top | ⬜ |
| TC-31 | Search by room type | Filters list correctly | ⬜ |
| TC-32 | Search by colour | Matching cards shown | ⬜ |
| TC-33 | Open individual generation | Modal opens with full output | ⬜ |
| TC-34 | Copy from history | Copies AI response to clipboard | ⬜ |
| TC-35 | Regenerate from history | New generation created from same inputs | ⬜ |
| TC-36 | Empty history state | "No generations yet" shown | ⬜ |
| TC-37 | Refresh history | Refreshes list from backend | ⬜ |

---

## 5. Admin Dashboard Tests

| ID | Test Case | Expected Result | Status |
|----|-----------|-----------------|--------|
| TC-38 | Dashboard loads | KPI cards visible | ⬜ |
| TC-39 | Total generations count | Correct number shown | ⬜ |
| TC-40 | Average rating displayed | Rating out of 5 shown | ⬜ |
| TC-41 | Daily generations chart | Line chart renders | ⬜ |
| TC-42 | Quality trend chart | Gold line chart renders | ⬜ |
| TC-43 | Top room types bar chart | Top 5 room types shown | ⬜ |
| TC-44 | Top colour preferences | Top 5 colours shown | ⬜ |
| TC-45 | Budget range chart | 5 budget categories shown | ⬜ |
| TC-46 | Best rated outputs | Top 3 with gold medals | ⬜ |
| TC-47 | Low rated outputs | Bottom 3 with warning | ⬜ |
| TC-48 | Refresh analytics | Data reloads correctly | ⬜ |
| TC-49 | Empty analytics state | Graceful empty state shown | ⬜ |

---

## 6. Responsive Design Tests

| ID | Screen Size | Test | Expected Result | Status |
|----|-------------|------|-----------------|--------|
| TC-50 | Desktop (1280px) | Full layout | Sidebar + main content side by side | ⬜ |
| TC-51 | Tablet (768px) | Layout adjustment | Sidebar collapses, hamburger appears | ⬜ |
| TC-52 | Mobile (375px) | Full form usable | All inputs accessible, buttons ≥44px | ⬜ |
| TC-53 | Mobile | Mood board output | Output readable, actions stacked | ⬜ |
| TC-54 | Mobile | History cards | Cards stack vertically | ⬜ |
| TC-55 | Mobile | Admin dashboard | Charts scroll horizontally if needed | ⬜ |

---

## 7. Edge Case & Error Tests

| ID | Test Case | Expected Result | Status |
|----|-----------|-----------------|--------|
| TC-56 | Backend offline | Error toast shown, no crash | ⬜ |
| TC-57 | Very fast consecutive submits | Loading state prevents double submit | ⬜ |
| TC-58 | XSS in input | Input sanitized, no script execution | ⬜ |
| TC-59 | Duplicate feedback | New feedback row created each time | ⬜ |
| TC-60 | Very high response time | Correct ms/s displayed | ⬜ |

---

## Test Instructions

### Running Backend API Tests
```bash
cd backend
npm install
npx prisma migrate dev --name init
npm test
```

### Running Frontend Manually
```bash
cd frontend
npm install
npm run dev
# Open http://localhost:5173
```

### Running Backend Manually
```bash
cd backend
npm install
npx prisma migrate dev --name init
node prisma/seed.js
npm run dev
# API at http://localhost:5000
```

---

*Last Updated: 2026-06-05 | Sri Venkata Sai Furniture Works*
