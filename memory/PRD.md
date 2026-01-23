# Arbeit Talent Portal - Product Requirements Document

## Overview
Arbeit Talent Portal is a multi-tenant web application for recruitment management. It enables recruiters to manage job requirements, upload and parse candidate CVs with AI, and facilitate client review workflows.

## Tech Stack
- **Backend**: FastAPI (Python)
- **Frontend**: React with Tailwind CSS and shadcn/ui
- **Database**: MongoDB
- **Authentication**: JWT with granular RBAC

## User Roles
1. **Admin** - Full system access, can manage all clients and users
2. **Recruiter** - Can manage jobs and candidates across clients
3. **Client User** - Can only view/manage their own client's data

## Test Credentials
- Admin: `admin@arbeit.com` / `admin123`
- Recruiter: `recruiter@arbeit.com` / `recruiter123`
- Client User: `client@acme.com` / `client123`

---

## Implemented Features

### Phase 1: Authentication ✅
- User registration and login
- JWT token-based auth
- Role-based access control

### Phase 2: Client Management ✅
- CRUD operations for clients
- User management per client
- Default role creation for new clients

### Phase 3: Job Requirements ✅
- Job CRUD with tenant isolation
- Enhanced validation:
  - Experience range (min ≤ max)
  - CTC range (min ≤ max)
  - City required for Onsite/Hybrid
  - Notice period (predefined options: 0, 7, 15, 30, 45, 60, 90 days)

### Phase 4: Candidate Management ✅
- CV upload with AI parsing
- AI story generation
- Candidate CRUD with tenant filtering
- Status workflow (NEW → PIPELINE → APPROVED/REJECTED)

### Phase 5: Client Review Workflow ✅
- Review actions (APPROVE, PIPELINE, REJECT, COMMENT)
- Review history per candidate
- PDF export of candidate stories

### Phase 6: Enterprise Governance ✅
- Client-specific roles with granular permissions
- Audit logging for all critical actions
- User-role assignments
- Access matrix viewer
- CSV export for governance reports

### Phase 7: CV Versioning ✅
- Replace CV with version history
- AI re-processing on replacement
- Version comparison
- Soft delete for versions

### Phase 8: Interview Orchestration ✅ (Completed: Jan 2026)
**Backend:**
- Interview Creation: Clients propose multiple time slots
- Slot Booking: Candidates select and confirm a slot
- Status Workflow:
  - Awaiting Candidate Confirmation
  - Confirmed
  - Scheduled (after invite sent)
  - Completed
  - No Show
  - Cancelled
- No-Show Tracking: Incremental count per candidate
- Pipeline Statistics: Dashboard widget for interview metrics
- Audit Logging: All interview actions logged

**Frontend - Calendar-Style Scheduler:** ✅
- Visual calendar for date selection
- Time slot picker (9 AM - 6 PM in 30-min intervals)
- Interview mode selector (Video/Phone/Onsite)
- Duration selector (30min to 2hr)
- Time zone support
- Meeting link and instructions fields
- Proposed slots display (max 5)
- Interactive slot booking for candidates
- Interview list with status badges
- Action dropdown for managing interviews

---

## API Endpoints Summary

### Authentication
- `POST /api/auth/register` - Register user
- `POST /api/auth/login` - Login and get JWT
- `GET /api/auth/me` - Get current user

### Clients
- `GET /api/clients` - List clients
- `POST /api/clients` - Create client
- `GET /api/clients/{id}` - Get client
- `PUT /api/clients/{id}` - Update client
- `DELETE /api/clients/{id}` - Delete client (Admin only)

### Jobs
- `GET /api/jobs` - List jobs
- `POST /api/jobs` - Create job
- `GET /api/jobs/{id}` - Get job
- `PUT /api/jobs/{id}` - Update job
- `DELETE /api/jobs/{id}` - Delete job (Admin only)

### Candidates
- `POST /api/candidates/upload` - Upload CV
- `GET /api/jobs/{id}/candidates` - List candidates for job
- `GET /api/candidates/{id}` - Get candidate
- `PUT /api/candidates/{id}` - Update candidate
- `DELETE /api/candidates/{id}` - Delete candidate (Admin only)
- `POST /api/candidates/{id}/cv` - Replace CV
- `GET /api/candidates/{id}/cv/versions` - Get CV versions

### Interviews
- `POST /api/interviews` - Create interview with proposed slots
- `GET /api/interviews` - List interviews
- `GET /api/interviews/{id}` - Get interview details
- `PUT /api/interviews/{id}` - Update interview
- `POST /api/interviews/{id}/book-slot` - Candidate books slot
- `POST /api/interviews/{id}/send-invite` - Mark invite sent
- `POST /api/interviews/{id}/mark-completed` - Mark completed
- `POST /api/interviews/{id}/mark-no-show` - Mark no-show
- `POST /api/interviews/{id}/cancel` - Cancel interview
- `GET /api/interviews/stats/pipeline` - Pipeline statistics
- `GET /api/candidates/{id}/interviews` - Candidate's interviews

### Governance
- `GET /api/governance/roles` - List client roles
- `POST /api/governance/roles` - Create role
- `PUT /api/governance/roles/{id}` - Update role
- `DELETE /api/governance/roles/{id}` - Delete role
- `POST /api/governance/user-roles` - Assign role to user
- `GET /api/governance/user-roles` - List assignments
- `GET /api/audit` - Get audit logs
- `GET /api/governance/access-matrix` - View access matrix

---

## Database Collections
- `users` - User accounts
- `clients` - Client companies
- `jobs` - Job requirements
- `candidates` - Candidate profiles
- `candidate_reviews` - Review history
- `candidate_cv_versions` - CV version history
- `client_roles` - Custom roles per client
- `user_client_roles` - User-role assignments
- `audit_logs` - Audit trail
- `interviews` - Interview scheduling

---

## Upcoming Tasks (Priority Order)

### P1 - Governance UI Completion
- [ ] Wire Governance Console to backend APIs
- [ ] Interactive role management
- [ ] User assignment interface

### P2 - Reminder Engine
- [ ] Email reminders for upcoming interviews
- [ ] WhatsApp/SMS integration (Twilio)
- [ ] Automated no-show detection

### P2 - Dashboard Enhancements
- [ ] Interview pipeline widgets on Admin/Client dashboards
- [ ] At-risk interview alerts
- [ ] Candidate no-show history view

### P3 - Backend Refactoring
- [ ] Split `server.py` into domain routers
- [ ] Separate models into dedicated files
- [ ] Add more comprehensive error handling

---

## File Structure
```
/app/
├── backend/
│   ├── server.py           # Main FastAPI application
│   ├── interview_models.py # Interview models (reference)
│   ├── requirements.txt
│   ├── uploads/            # Uploaded CVs
│   └── tests/
│       ├── test_governance_rbac.py
│       ├── test_cv_versioning.py
│       └── test_interviews.py
├── frontend/
│   ├── src/
│   │   ├── pages/
│   │   │   ├── JobForm.js      # Enhanced job form
│   │   │   ├── CandidateDetail.js # With interview section
│   │   │   └── governance/     # Governance UI shells
│   │   └── components/
│   │       └── interviews/     # Interview scheduling components
│   │           ├── InterviewScheduler.js
│   │           ├── InterviewsList.js
│   │           └── InterviewPipelineStats.js
│   └── package.json
└── memory/
    └── PRD.md              # This file
```

---

Last Updated: January 2026
