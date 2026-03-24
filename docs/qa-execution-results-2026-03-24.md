# QA Execution Results (2026-03-24)

Scope: Evidence-based execution of critical checklist items against current workspace state.

## Environment and Build

| ID | Check | Method | Result | Evidence |
|---|---|---|---|---|
| ENV-01 | Backend starts cleanly | Run backend dev server | PASS | Server booted and served health endpoint |
| ENV-02 | Frontend production build | Run frontend build | PASS | Vite build completed successfully |
| ENV-03 | Health endpoint | HTTP GET /health | PASS | Returned status ok |

## Auth and Role Access

| ID | Check | Method | Result | Evidence |
|---|---|---|---|---|
| AUTH-01 | Register disposable admin user | API POST /api/auth/register | PASS | success true |
| AUTH-02 | Register disposable customer user | API POST /api/auth/register | PASS | success true |
| AUTH-03 | Login disposable admin | API POST /api/auth/login | PASS | success true and token returned |
| AUTH-04 | Login disposable customer | API POST /api/auth/login | PASS | success true and token returned |
| AUTH-05 | Default seeded admin login | API POST /api/auth/login | FAIL | 401 Unauthorized for admin@fixly.com / Admin@123 |

## Admin Module

| ID | Check | Method | Result | Evidence |
|---|---|---|---|---|
| ADM-01 | Stats endpoint works | API GET /api/admin/stats | PASS | Returned stats payload |
| ADM-02 | Revenue endpoint works | API GET /api/admin/revenue/monthly | PASS | Returned monthly points array |
| ADM-03 | Reviews route availability | API GET /api/admin/reviews | FAIL | 500 runtime error |
| ADM-04 | Admin messages live integration | Code inspection | FAIL | Messages page uses mock data and in-file comment says production should call API |

## Customer Module

| ID | Check | Method | Result | Evidence |
|---|---|---|---|---|
| CUS-01 | Services list for customer | API GET /api/customer/services | PASS | Returned services payload |
| CUS-02 | Bookings list for customer | API GET /api/customer/bookings | PASS | Returned bookings payload |
| CUS-03 | Contact page persistence | Code inspection | FAIL | Form submit is alert-only; no backend call |
| CUS-04 | Booking to technician messaging from MyBookings | Code inspection | FAIL | Button shows coming soon toast |
| CUS-05 | Technician contact visibility controls | Code inspection | PARTIAL | Phone/address displayed when technician data present; privacy policy behavior not enforced in this page |

## Technician Module

| ID | Check | Method | Result | Evidence |
|---|---|---|---|---|
| TECH-01 | Technician health route | API GET /api/technician/health | PASS | Returned healthy response |
| TECH-02 | Technician jobs API | API GET /api/technician/jobs/available | FAIL | 404 Not Found |
| TECH-03 | Technician dashboard route integration | Code inspection | FAIL | App routes technician role to placeholder component |

## Messaging and Realtime

| ID | Check | Method | Result | Evidence |
|---|---|---|---|---|
| MSG-01 | Shared messages route | API GET /api/messages/conversations | FAIL | 404 Not Found |
| MSG-02 | Legacy unread count route | API GET /api/chat/unread-count | FAIL | 404 Not Found from active mounted routes |
| MSG-03 | Admin message center backend wiring | Code inspection | FAIL | UI is mock/local-state driven |

## Runtime Errors Observed

| ID | Error | Location | Impact |
|---|---|---|---|
| ERR-01 | SequelizeEagerLoadingError on reviews include aliases | backend admin reviews controller path | Breaks admin reviews page/API |
| ERR-02 | SMTP connection refused on localhost:587 | welcome email send path | User registration email sending fails in local env |

## Summary

- Passed checks: 11
- Failed checks: 10
- Partial checks: 1
- Key release blockers: admin reviews 500, missing technician feature surface, missing shared messaging routes, mock-only admin messages, contact form not persisted.

Conclusion: Current build is stable enough for continued development and targeted QA, but not ready for production release in its present feature-completeness state.
