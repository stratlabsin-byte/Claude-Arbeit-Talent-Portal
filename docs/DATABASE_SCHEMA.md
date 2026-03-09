# Arbeit Talent Portal - Database Schema Documentation

## Overview

The Arbeit Talent Portal uses **MongoDB** as its primary database. This document provides a comprehensive overview of all collections, their schemas, and relationships.

## Database: `test_database`

---

## Collections

### 1. `users`

**Purpose:** Stores all system users (admins, recruiters, client users)

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `email` | String | Yes | Primary identifier, unique |
| `name` | String | Yes | User's full name |
| `role` | Enum | Yes | One of: `admin`, `recruiter`, `client_user` |
| `client_id` | String | No | Reference to clients collection (required for client_user) |
| `password_hash` | String | Yes | bcrypt hashed password |
| `phone` | String | No | Contact phone number |
| `must_change_password` | Boolean | No | If true, user must change password on next login |
| `created_at` | ISO Date | Yes | Account creation timestamp |

**Indexes:**
- `email` (unique)
- `role`
- `client_id`

---

### 2. `clients`

**Purpose:** Stores client/company information

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `client_id` | String | Yes | Primary identifier (format: `client_{uuid}`) |
| `company_name` | String | Yes | Company name |
| `contact_name` | String | Yes | Primary contact person |
| `email` | String | Yes | Primary contact email |
| `phone` | String | No | Contact phone |
| `industry` | String | No | Industry sector |
| `website` | String | No | Company website URL |
| `address` | Object | No | Company address (street, city, state, country, postal_code) |
| `logo_url` | String | No | Company logo URL |
| `status` | Enum | No | `active`, `inactive` |
| `created_at` | ISO Date | Yes | Creation timestamp |
| `created_by` | String | Yes | Email of creator |

**Indexes:**
- `client_id` (unique)
- `company_name`
- `status`

---

### 3. `jobs`

**Purpose:** Stores job requisitions/postings

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `job_id` | String | Yes | Primary identifier (format: `job_{uuid}`) |
| `client_id` | String | Yes | Reference to clients collection |
| `title` | String | Yes | Job title |
| `description` | String | Yes | Full job description |
| `location` | String | Yes | Job location |
| `employment_type` | Enum | Yes | `Full-time`, `Part-time`, `Contract`, `Internship` |
| `experience_level` | String | No | Required experience level |
| `salary_range` | Object | No | `{ min, max, currency }` |
| `required_skills` | Array[String] | No | List of required skills |
| `nice_to_have_skills` | Array[String] | No | Optional skills |
| `education_requirements` | String | No | Education requirements |
| `responsibilities` | Array[String] | No | Key responsibilities |
| `benefits` | Array[String] | No | Job benefits |
| `notice_period_days` | Number | No | Acceptable notice period |
| `status` | Enum | Yes | `Draft`, `Active`, `Closed` |
| `created_at` | ISO Date | Yes | Creation timestamp |
| `created_by` | String | Yes | Creator's email |
| `updated_at` | ISO Date | No | Last update timestamp |

**Indexes:**
- `job_id` (unique)
- `client_id`
- `status`
- `created_at`

---

### 4. `candidates`

**Purpose:** Stores candidate profiles parsed from CVs

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `candidate_id` | String | Yes | Primary identifier (format: `cand_{uuid}`) |
| `job_id` | String | Yes | Reference to jobs collection |
| `name` | String | Yes | Candidate's full name |
| `current_role` | String | No | Current job title |
| `email` | String | No | Contact email |
| `phone` | String | No | Contact phone |
| `linkedin` | String | No | LinkedIn profile URL |
| `skills` | Array[String] | No | List of skills |
| `experience` | Array[Object] | No | Work experience `[{role, company, duration, achievements}]` |
| `education` | Array[Object] | No | Education `[{degree, institution, year}]` |
| `summary` | String | No | Professional summary |
| `cv_file_url` | String | No | URL to uploaded CV file |
| `cv_text_original` | String | No | Original extracted CV text |
| `cv_text_redacted` | String | No | Redacted CV text (PII removed) |
| `ai_story` | Object | No | AI-generated narrative about candidate |
| `job_fit_score` | Number | No | AI-calculated fit score (0-100) |
| `status` | Enum | Yes | `NEW`, `PIPELINE`, `APPROVED`, `REJECTED`, `SHORTLISTED`, `SELECTED` |
| `current_company` | String | No | Current employer |
| `total_experience_years` | Number | No | Total years of experience |
| `relevant_experience_years` | Number | No | Relevant experience for this job |
| `notice_period` | String | No | Notice period (e.g., "30 days") |
| `current_ctc` | String | No | Current CTC/salary |
| `expected_ctc` | String | No | Expected CTC/salary |
| `ready_to_relocate` | Boolean | No | Willing to relocate |
| `current_location` | String | No | Current city/location |
| `created_at` | ISO Date | Yes | Creation timestamp |
| `created_by` | String | Yes | Uploader's email |

**Indexes:**
- `candidate_id` (unique)
- `job_id`
- `email`
- `status`
- `job_fit_score`

---

### 5. `interviews`

**Purpose:** Stores interview records and scheduling information

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `interview_id` | String | Yes | Primary identifier (format: `int_{uuid}`) |
| `job_id` | String | Yes | Reference to jobs collection |
| `candidate_id` | String | Yes | Reference to candidates collection |
| `client_id` | String | Yes | Reference to clients collection |
| `interview_mode` | Enum | Yes | `Video`, `Phone`, `Onsite` |
| `interview_duration` | Number | Yes | Duration in minutes |
| `scheduled_start_time` | ISO Date | No | Scheduled start time |
| `scheduled_end_time` | ISO Date | No | Scheduled end time |
| `time_zone` | String | Yes | Time zone for the interview |
| `interview_status` | Enum | Yes | See status values below |
| `meeting_link` | String | No | Video/online meeting link |
| `additional_instructions` | String | No | Special instructions |
| `invite_sent` | Boolean | No | Whether invite email was sent |
| `invite_sent_by` | String | No | Who sent the invite |
| `proposed_slots` | Array[Object] | No | Proposed time slots `[{slot_id, start, end}]` |
| `selected_slot_id` | String | No | ID of slot selected by candidate |
| `candidate_confirmation_timestamp` | ISO Date | No | When candidate confirmed |
| `no_show_flag` | Boolean | No | Candidate didn't show up |
| `no_show_count` | Number | No | Number of no-shows |
| `interview_round` | Number | No | Round number (1, 2, 3...) |
| `round_name` | String | No | Round name (e.g., "Technical Round 1") |
| `feedback` | String | No | Interviewer feedback |
| `rating` | Number | No | Rating (1-5) |
| `decision` | Enum | No | `pass`, `fail`, `hire` |
| `created_at` | ISO Date | Yes | Creation timestamp |
| `updated_at` | ISO Date | No | Last update timestamp |
| `created_by` | String | Yes | Creator's email |

**Interview Status Values:**
- `Awaiting Confirmation` - Waiting for recruiter to propose slots
- `Awaiting Candidate Confirmation` - Slots sent, waiting for candidate
- `Confirmed` - Candidate confirmed a slot
- `Scheduled` - Interview is scheduled
- `Completed` - Interview completed
- `Passed` - Candidate passed, moving to next round
- `Failed` - Candidate rejected
- `Cancelled` - Interview cancelled
- `No Show` - Candidate didn't attend
- `Hired` - Candidate selected for hiring

**Indexes:**
- `interview_id` (unique)
- `candidate_id`
- `job_id`
- `client_id`
- `interview_status`
- `scheduled_start_time`

---

### 6. `candidate_portal_users`

**Purpose:** Stores candidates who have registered for the candidate portal

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `candidate_portal_id` | String | Yes | Primary identifier (format: `cp_{uuid}`) |
| `email` | String | Yes | Login email (unique) |
| `name` | String | Yes | Full name |
| `phone` | String | No | Contact phone |
| `linkedin_url` | String | No | LinkedIn profile |
| `current_company` | String | No | Current employer |
| `experience_years` | Number | No | Years of experience |
| `password_hash` | String | Yes | bcrypt hashed password |
| `is_active` | Boolean | Yes | Account active status |
| `linked_candidate_ids` | Array[String] | No | References to candidates collection |
| `created_at` | ISO Date | Yes | Registration timestamp |

**Indexes:**
- `candidate_portal_id` (unique)
- `email` (unique)
- `is_active`

---

### 7. `pending_signups`

**Purpose:** Stores signup requests awaiting admin approval

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `signup_id` | String | Yes | Primary identifier (format: `signup_{uuid}`) |
| `email` | String | Yes | Requested email |
| `name` | String | Yes | Full name |
| `company_name` | String | No | Company name |
| `phone` | String | No | Contact phone |
| `account_type` | Enum | Yes | `recruiter`, `employer` |
| `password_hash` | String | Yes | bcrypt hashed password |
| `status` | Enum | Yes | `pending`, `approved`, `rejected` |
| `created_at` | ISO Date | Yes | Request timestamp |
| `reviewed_at` | ISO Date | No | When reviewed |
| `reviewed_by` | String | No | Admin who reviewed |

**Indexes:**
- `signup_id` (unique)
- `email` (unique)
- `status`

---

### 8. `password_reset_tokens`

**Purpose:** Stores password reset tokens

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `email` | String | Yes | User's email |
| `token` | String | Yes | Reset token (URL-safe) |
| `expires_at` | ISO Date | Yes | Token expiration (1 hour) |
| `used` | Boolean | Yes | Whether token was used |
| `created_at` | ISO Date | Yes | Token creation timestamp |

**Indexes:**
- `token` (unique)
- `email`
- `expires_at`

---

### 9. `notifications`

**Purpose:** Stores in-app notifications

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `notification_id` | String | Yes | Primary identifier |
| `type` | String | Yes | Notification type |
| `title` | String | Yes | Notification title |
| `message` | String | Yes | Notification message |
| `entity_type` | String | No | Related entity type |
| `entity_id` | String | No | Related entity ID |
| `recipients` | Array | No | List of recipient identifiers |
| `read` | Boolean | Yes | Read status |
| `created_at` | ISO Date | Yes | Creation timestamp |

---

### 10. `audit_logs`

**Purpose:** Stores audit trail for compliance

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `log_id` | String | Yes | Primary identifier |
| `action` | String | Yes | Action performed |
| `entity_type` | String | Yes | Type of entity affected |
| `entity_id` | String | Yes | ID of entity affected |
| `user_email` | String | Yes | Who performed action |
| `user_role` | String | Yes | Role of user |
| `changes` | Object | No | What changed |
| `ip_address` | String | No | Request IP |
| `user_agent` | String | No | Browser/client info |
| `timestamp` | ISO Date | Yes | When action occurred |

---

## Entity Relationships

```
┌─────────────┐       ┌─────────────┐       ┌─────────────┐
│   clients   │◄──────│    jobs     │◄──────│ candidates  │
│             │       │             │       │             │
│ client_id   │       │ job_id      │       │candidate_id │
│ company_name│       │ client_id   │       │ job_id      │
└─────────────┘       │ title       │       │ name        │
      ▲               └─────────────┘       │ skills      │
      │                     ▲               └─────────────┘
      │                     │                     ▲
      │               ┌─────┴─────┐               │
      │               │           │               │
┌─────┴─────┐   ┌─────────────┐   │         ┌────┴────────┐
│   users   │   │ interviews  │───┴─────────│candidate    │
│           │   │             │             │portal_users │
│ email     │   │interview_id │             │             │
│ role      │   │ job_id      │             │email        │
│ client_id │   │candidate_id │             │linked_      │
└───────────┘   │ client_id   │             │candidate_ids│
                └─────────────┘             └─────────────┘
```

---

## Common Queries

### Get all candidates for a job
```javascript
db.candidates.find({ job_id: "job_xxx" })
```

### Get all interviews for a candidate
```javascript
db.interviews.find({ candidate_id: "cand_xxx" }).sort({ interview_round: 1 })
```

### Get pending interviews for a client
```javascript
db.interviews.find({ 
  client_id: "client_xxx",
  interview_status: { $in: ["Awaiting Confirmation", "Scheduled"] }
})
```

### Get job fit scores above threshold
```javascript
db.candidates.find({ 
  job_id: "job_xxx",
  job_fit_score: { $gte: 50 }
}).sort({ job_fit_score: -1 })
```

---

## Data Retention Policy

| Collection | Retention | Notes |
|------------|-----------|-------|
| users | Indefinite | Soft delete by setting `is_active: false` |
| clients | Indefinite | Contains business relationships |
| jobs | 2 years | After `status: Closed` |
| candidates | 2 years | Per data protection requirements |
| interviews | 2 years | After completion |
| audit_logs | 5 years | Compliance requirement |
| password_reset_tokens | 24 hours | Auto-cleanup recommended |

---

## Security Considerations

1. **Passwords**: All passwords stored using bcrypt with salt
2. **PII**: Candidate CVs have redacted versions stored
3. **Tokens**: JWT tokens expire in 24 hours
4. **Reset Tokens**: Password reset tokens expire in 1 hour

---

Last Updated: March 9, 2026
