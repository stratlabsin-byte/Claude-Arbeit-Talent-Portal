# Arbeit Talent Portal - API Reference Documentation

## Overview

**Base URL:** `https://your-domain.com/api`

**Authentication:** Most endpoints require JWT Bearer token authentication.

```
Authorization: Bearer <access_token>
```

---

## Table of Contents

1. [Authentication](#authentication)
2. [Users](#users)
3. [Clients](#clients)
4. [Jobs](#jobs)
5. [Candidates](#candidates)
6. [Interviews](#interviews)
7. [Candidate Portal](#candidate-portal)
8. [Admin Endpoints](#admin-endpoints)

---

## Authentication

### POST /auth/login
**Description:** Authenticate user and receive JWT token

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

**Response (200):**
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR...",
  "token_type": "bearer",
  "user": {
    "email": "user@example.com",
    "name": "John Doe",
    "role": "admin",
    "client_id": null
  },
  "must_change_password": false
}
```

---

### POST /auth/signup
**Description:** Public signup (requires admin approval)

**Request Body:**
```json
{
  "email": "newuser@example.com",
  "password": "password123",
  "name": "Jane Doe",
  "company_name": "Acme Corp",
  "phone": "+1234567890",
  "account_type": "recruiter"
}
```

**Response (200):**
```json
{
  "message": "Signup request submitted successfully...",
  "status": "pending"
}
```

---

### POST /auth/forgot-password
**Description:** Request password reset email

**Request Body:**
```json
{
  "email": "user@example.com"
}
```

**Response (200):**
```json
{
  "message": "If an account exists with this email, you will receive a password reset link."
}
```

---

### POST /auth/reset-password
**Description:** Reset password using token from email

**Request Body:**
```json
{
  "token": "reset_token_from_email",
  "new_password": "newpassword123"
}
```

**Response (200):**
```json
{
  "message": "Password has been reset successfully..."
}
```

---

### GET /auth/verify-reset-token/{token}
**Description:** Verify if reset token is valid

**Response (200):**
```json
{
  "valid": true,
  "email": "user@example.com"
}
```

---

### POST /auth/change-password
**Description:** Change password for authenticated user

**Headers:** `Authorization: Bearer <token>`

**Request Body:**
```json
{
  "current_password": "oldpassword",
  "new_password": "newpassword123"
}
```

---

### GET /auth/me
**Description:** Get current authenticated user

**Headers:** `Authorization: Bearer <token>`

**Response (200):**
```json
{
  "email": "user@example.com",
  "name": "John Doe",
  "role": "admin",
  "client_id": null
}
```

---

## Clients

### GET /clients
**Description:** List all clients

**Headers:** `Authorization: Bearer <token>`

**Query Parameters:**
- `status` (optional): Filter by status (active/inactive)

**Response (200):**
```json
[
  {
    "client_id": "client_abc123",
    "company_name": "Acme Corporation",
    "contact_name": "John Smith",
    "email": "john@acme.com",
    "status": "active",
    "created_at": "2026-01-15T10:30:00Z"
  }
]
```

---

### POST /clients
**Description:** Create new client

**Headers:** `Authorization: Bearer <token>` (admin/recruiter only)

**Request Body:**
```json
{
  "company_name": "Acme Corporation",
  "contact_name": "John Smith",
  "email": "john@acme.com",
  "phone": "+1234567890",
  "industry": "Technology"
}
```

---

### GET /clients/{client_id}
**Description:** Get client details

---

### PUT /clients/{client_id}
**Description:** Update client details

---

## Jobs

### GET /jobs
**Description:** List all jobs (filtered by user's tenant)

**Headers:** `Authorization: Bearer <token>`

**Query Parameters:**
- `status` (optional): Filter by status
- `client_id` (optional): Filter by client

**Response (200):**
```json
[
  {
    "job_id": "job_xyz789",
    "title": "Senior Developer",
    "client_id": "client_abc123",
    "company_name": "Acme Corporation",
    "location": "Remote",
    "status": "Active",
    "created_at": "2026-02-01T09:00:00Z"
  }
]
```

---

### POST /jobs
**Description:** Create new job requisition

**Headers:** `Authorization: Bearer <token>`

**Request Body:**
```json
{
  "client_id": "client_abc123",
  "title": "Senior Developer",
  "description": "We are looking for...",
  "location": "New York, NY",
  "employment_type": "Full-time",
  "experience_level": "Senior (5+ years)",
  "required_skills": ["Python", "React", "AWS"],
  "salary_range": {
    "min": 120000,
    "max": 150000,
    "currency": "USD"
  }
}
```

---

### GET /jobs/{job_id}
**Description:** Get job details

---

### PUT /jobs/{job_id}
**Description:** Update job

---

### PATCH /jobs/{job_id}/close
**Description:** Close a job requisition

---

## Candidates

### GET /jobs/{job_id}/candidates
**Description:** List candidates for a job

**Headers:** `Authorization: Bearer <token>`

**Response (200):**
```json
[
  {
    "candidate_id": "cand_def456",
    "name": "Alice Johnson",
    "current_role": "Software Engineer",
    "email": "alice@email.com",
    "job_fit_score": 85,
    "status": "NEW",
    "skills": ["Python", "React"]
  }
]
```

---

### POST /candidates/upload
**Description:** Upload single CV for a job

**Headers:** `Authorization: Bearer <token>`  
**Content-Type:** `multipart/form-data`

**Form Data:**
- `file`: CV file (PDF, DOC, DOCX)
- `job_id`: Target job ID

**Response (200):**
```json
{
  "candidate_id": "cand_def456",
  "name": "Alice Johnson",
  "email": "alice@email.com",
  "skills": ["Python", "React"],
  "ai_story": {
    "narrative": "Alice is a...",
    "fit_score": 85,
    "strengths": ["Strong technical background"],
    "concerns": []
  }
}
```

---

### POST /candidates/bulk-upload
**Description:** Upload multiple CVs for a job

**Headers:** `Authorization: Bearer <token>`  
**Content-Type:** `multipart/form-data`

**Form Data:**
- `files`: Multiple CV files
- `job_id`: Target job ID

**Response (200):**
```json
{
  "total_files": 5,
  "successful": 4,
  "failed": 1,
  "candidates": [
    {
      "candidate_id": "cand_xxx",
      "name": "John Doe",
      "job_fit_score": 75
    }
  ],
  "errors": [
    {
      "filename": "invalid.pdf",
      "error": "Could not extract text"
    }
  ]
}
```

---

### GET /jobs/{job_id}/candidates/export
**Description:** Export candidates as CSV

**Headers:** `Authorization: Bearer <token>`

**Response:** CSV file download with columns:
- Name, Email, Phone, Current Company, Current Role
- Total Experience, Relevant Experience, Job Fit Score
- Notice Period, Current CTC, Expected CTC
- Ready to Relocate, Current Location, Status, Skills, LinkedIn

---

### GET /candidates/{candidate_id}
**Description:** Get candidate details

**Response (200):**
```json
{
  "candidate_id": "cand_def456",
  "job_id": "job_xyz789",
  "name": "Alice Johnson",
  "current_role": "Software Engineer",
  "email": "alice@email.com",
  "phone": "+1234567890",
  "skills": ["Python", "React", "AWS"],
  "experience": [
    {
      "role": "Senior Developer",
      "company": "Tech Corp",
      "duration": "Jan 2020 - Present",
      "achievements": ["Led team of 5"]
    }
  ],
  "education": [
    {
      "degree": "B.S. Computer Science",
      "institution": "MIT",
      "year": "2015"
    }
  ],
  "ai_story": {
    "narrative": "Alice is a seasoned...",
    "fit_score": 85,
    "strengths": ["Strong Python skills"],
    "concerns": ["Limited AWS experience"]
  },
  "current_company": "Tech Corp",
  "total_experience_years": 8.5,
  "notice_period": "30 days",
  "current_ctc": "₹25 LPA",
  "expected_ctc": "₹35 LPA",
  "ready_to_relocate": true,
  "current_location": "Bangalore, India"
}
```

---

### PUT /candidates/{candidate_id}
**Description:** Update candidate details

---

### DELETE /candidates/{candidate_id}
**Description:** Delete candidate (admin only)

---

## Interviews

### GET /interviews
**Description:** List all interviews

**Headers:** `Authorization: Bearer <token>`

**Response (200):**
```json
[
  {
    "interview_id": "int_abc123",
    "candidate_name": "Alice Johnson",
    "job_title": "Senior Developer",
    "company_name": "Acme Corp",
    "interview_status": "Scheduled",
    "scheduled_start_time": "2026-03-15T10:00:00Z",
    "interview_round": 1,
    "round_name": "Technical Round 1"
  }
]
```

---

### POST /interviews
**Description:** Create new interview

**Headers:** `Authorization: Bearer <token>`

**Request Body:**
```json
{
  "job_id": "job_xyz789",
  "candidate_id": "cand_def456",
  "interview_mode": "Video",
  "interview_duration": 60,
  "time_zone": "IST (Indian Standard Time)",
  "interview_round": 1,
  "round_name": "Technical Round 1"
}
```

---

### GET /interviews/{interview_id}
**Description:** Get interview details

---

### POST /interviews/{interview_id}/propose-slots
**Description:** Propose interview time slots

**Request Body:**
```json
{
  "slots": [
    {
      "start_time": "2026-03-15T10:00:00Z",
      "end_time": "2026-03-15T11:00:00Z"
    },
    {
      "start_time": "2026-03-16T14:00:00Z",
      "end_time": "2026-03-16T15:00:00Z"
    }
  ]
}
```

---

### POST /interviews/{interview_id}/send-invite
**Description:** Send interview invite to candidate

**Request Body:**
```json
{
  "meeting_link": "https://meet.google.com/xxx",
  "additional_instructions": "Please prepare for coding questions",
  "create_calendar_event": true
}
```

---

### POST /interviews/{interview_id}/move-to-next-round
**Description:** Pass candidate and create next round interview

**Request Body:**
```json
{
  "feedback": "Strong technical skills demonstrated",
  "rating": 4,
  "next_round_name": "HR Round"
}
```

---

### POST /interviews/{interview_id}/reject
**Description:** Reject candidate after interview

**Request Body:**
```json
{
  "feedback": "Did not meet technical requirements",
  "rating": 2
}
```

---

### POST /interviews/{interview_id}/initiate-hiring
**Description:** Start hiring process for candidate

**Request Body:**
```json
{
  "feedback": "Excellent candidate",
  "rating": 5,
  "salary_offered": "₹35 LPA",
  "joining_date": "2026-04-01",
  "offer_notes": "Sign-on bonus included"
}
```

---

## Candidate Portal

### POST /candidate-portal/register
**Description:** Register as candidate (public)

**Request Body:**
```json
{
  "email": "candidate@email.com",
  "password": "password123",
  "name": "Bob Wilson",
  "phone": "+1234567890",
  "linkedin_url": "https://linkedin.com/in/bob",
  "current_company": "Tech Corp",
  "experience_years": 5
}
```

---

### POST /candidate-portal/login
**Description:** Candidate login

**Request Body:**
```json
{
  "email": "candidate@email.com",
  "password": "password123"
}
```

---

### GET /candidate-portal/me
**Description:** Get current candidate profile

---

### GET /candidate-portal/my-interviews
**Description:** List candidate's interviews

---

### POST /candidate-portal/interviews/{interview_id}/select-slot
**Description:** Select interview time slot

**Request Body:**
```json
{
  "slot_id": "slot_abc123"
}
```

---

## Admin Endpoints

### GET /admin/pending-signups
**Description:** List pending signup requests

---

### POST /admin/pending-signups/{signup_id}/approve
**Description:** Approve signup request

---

### POST /admin/pending-signups/{signup_id}/reject
**Description:** Reject signup request

---

### GET /admin/candidate-portal-users
**Description:** List all candidate portal users

---

### PUT /admin/candidate-portal-users/{portal_id}
**Description:** Update candidate portal user

---

### POST /admin/candidate-portal-users/{portal_id}/reset-password
**Description:** Reset candidate's password

---

## Error Responses

All endpoints may return the following error responses:

### 400 Bad Request
```json
{
  "detail": "Invalid request data"
}
```

### 401 Unauthorized
```json
{
  "detail": "Not authenticated"
}
```

### 403 Forbidden
```json
{
  "detail": "Access denied"
}
```

### 404 Not Found
```json
{
  "detail": "Resource not found"
}
```

### 500 Internal Server Error
```json
{
  "detail": "Internal server error"
}
```

---

## Rate Limiting

- Standard endpoints: 100 requests/minute
- Bulk upload: 10 requests/minute
- Authentication: 10 requests/minute per IP

---

## Webhooks (Future)

Planned webhook events:
- `candidate.created`
- `candidate.status_changed`
- `interview.scheduled`
- `interview.completed`
- `job.closed`

---

Last Updated: March 9, 2026
