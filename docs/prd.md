# Requirements Document

## 1. Application Overview

- **Application Name:** I-Enabled Education Access Policy Configuration System
- **Description:** A web-based, AI-enabled platform that allows administrators and institutions to configure, manage, and optimize education access policies. The system leverages AI-driven recommendations to improve resource accessibility for students, while providing role-based dashboards, monitoring tools, and notification capabilities.

---

## 2. Users & Use Cases

### 2.1 Target Users

- **Admin:** Manages users, roles, global policies, and system settings.
- **Institution:** Defines, monitors, and adjusts access policies for their student population.
- **Student:** Accesses educational resources based on policies assigned by their institution.

### 2.2 Core Use Cases

- Admin creates and manages user accounts and assigns roles.
- Institution creates and modifies access policies for educational resources.
- AI engine analyzes usage patterns and recommends optimized policies.
- Students browse and access resources permitted under their assigned policies.
- All roles receive notifications when policies are created, updated, or deleted.

---

## 3. Page Structure & Core Features

### 3.1 Page Overview

```
I-Enabled Education Access Policy Configuration System
├── Authentication
│   ├── Login Page
│   ├── Sign Up Page
│   └── Forgot Password Page
├── Admin Portal
│   ├── Dashboard
│   ├── User Management
│   ├── Policy Management
│   ├── System Settings
│   └── Notifications
├── Institution Portal
│   ├── Dashboard
│   ├── Policy Management
│   ├── AI Recommendations
│   ├── Resource Monitoring
│   └── Notifications
└── Student Portal
    ├── Dashboard
    ├── Resource Library
    └── Notifications
```

---

### 3.2 Authentication

#### Login Page
- Email and password input fields with form validation.
- Role-based redirect after successful login (Admin → Admin Portal, Institution → Institution Portal, Student → Student Portal).
- Error messaging for invalid credentials or locked accounts.
- Link to Forgot Password flow.
- Link to Sign Up page.

#### Sign Up Page
- Input fields: Full Name, Email, Password, Confirm Password, Role (dropdown: Institution / Student).
- Password must meet minimum complexity requirements: at least 8 characters, one uppercase letter, one number, one special character; real-time validation feedback displayed per field.
- Confirm Password field must match Password; mismatch displays an inline error.
- On successful submission, account is created with a Pending/Inactive status and awaits Admin activation before the user can log in.
- Display confirmation message after submission: 「Registration submitted. Your account is pending approval by an administrator.」
- Link back to Login Page.
- Admin role is not available for self-registration; Admin accounts are created exclusively through the Admin Portal.

#### Forgot Password Page
- Email input to trigger a password reset link.
- Confirmation message displayed after submission.

---

### 3.3 Admin Portal

#### Dashboard
- Summary cards: total users, active policies, recent access events, system alerts.
- Line/bar charts showing usage trends over time (daily/weekly/monthly toggle).
- Recent activity log table (user, action, timestamp).

#### User Management
- Paginated table listing all users with columns: Name, Email, Role, Status, Created Date.
- Search bar and filters by role (Admin / Institution / Student) and status (Active / Inactive / Pending).
- Actions per row: View Profile, Edit Role, Activate/Deactivate, Delete.
- Create New User form: Name, Email, Role, Temporary Password.
- Bulk action: deactivate or delete selected users.
- Pending accounts (self-registered via Sign Up) are listed with status Pending; Admin can Activate or Reject them.

#### Policy Management
- Paginated table of all policies with columns: Policy Name, Assigned Institution, Status, Created Date, Last Modified.
- Search and filter by institution, status (Active / Draft / Archived).
- Create Policy form:
  - Policy Name (required)
  - Description
  - Assigned Institution (dropdown)
  - Resource Access Rules (add/remove rule rows: Resource Category, Permission Level — View / Download / Restricted)
  - Effective Date and Expiry Date
  - Status toggle (Draft / Active)
- Edit and Delete actions per policy.
- Policy version history: list of previous versions with timestamps and changed-by info.

#### System Settings
- Manage global configuration: session timeout duration, password complexity rules, notification preferences.
- View and export system logs: filterable by date range, user, and action type.
- Data retention settings.

#### Notifications (Admin)
- In-app notification center listing all system-wide alerts.
- Filter by type: Policy Update, User Activity, System Alert.
- Mark as read / Mark all as read.

---

### 3.4 Institution Portal

#### Dashboard
- Summary cards: active policies, total enrolled students, resource access count (current period), pending AI recommendations.
- Access trend chart (per resource category, filterable by date range).
- Quick-action buttons: Create Policy, View Recommendations.

#### Policy Management (Institution)
- Paginated table of institution-owned policies with columns: Policy Name, Status, Student Count, Last Modified.
- Search and filter by status.
- Create / Edit Policy form (same structure as Admin policy form, scoped to the institution).
- Delete policy (with confirmation dialog; only Draft or Archived policies can be deleted).
- View policy details: full rule set, assigned students, effective dates.

#### AI Recommendations
- List of AI-generated policy recommendations, each card showing:
  - Recommendation title and summary
  - Affected resource categories
  - Predicted impact (e.g., estimated improvement in access efficiency)
  - Confidence score (percentage)
  - Actions: Apply Recommendation (creates a draft policy pre-filled with recommended rules), Dismiss.
- Recommendation history: previously applied or dismissed recommendations with timestamps.

#### Resource Monitoring
- Table or chart view of resource access statistics per category.
- Filters: date range, resource category, student group.
- Export data as CSV.

#### Notifications (Institution)
- In-app notification center for policy updates, AI recommendation alerts, and admin-issued notices.
- Mark as read / Mark all as read.

---

### 3.5 Student Portal

#### Dashboard
- Summary cards: accessible resource categories, recent access history count, active policy name.
- List of recently accessed resources.

#### Resource Library
- Grid or list view of educational resources the student is permitted to access under their assigned policy.
- Search bar and filters by category, type (Article / Video / Document).
- Each resource card shows: Title, Category, Type, Access Level.
- Click to view or download resource (subject to policy permission level).
- If access is restricted, display a clear message: 「Access Restricted — contact your institution for policy updates.」

#### Notifications (Student)
- In-app notification center for policy changes affecting the student.
- Mark as read.

---

## 4. Business Rules & Logic

### 4.1 Role-Based Access Control (RBAC)
- Three roles: Admin, Institution, Student.
- Admin can access all portals and manage all entities.
- Institution can only manage policies and students within their own institution scope.
- Student can only view resources permitted by their currently active assigned policy.
- A user can only hold one role at a time.
- Role assignment is performed exclusively by Admin.

### 4.2 Policy Lifecycle
- Policies follow a lifecycle: Draft → Active → Archived.
- Only Active policies govern student resource access.
- A student may only have one Active policy assigned at a time; assigning a new Active policy automatically archives the previous one.
- Policies cannot be hard-deleted if they are Active or have associated access history; they must be Archived first.
- Policy changes (create, edit, status change, delete) trigger notifications to affected Institution users and, where applicable, Students.

### 4.3 AI Recommendation Engine
- The AI engine periodically analyzes aggregated access logs and usage patterns per institution.
- Recommendations are generated at the institution level and surfaced in the Institution Portal.
- Applying a recommendation pre-fills a new Draft policy; the institution must review and activate it manually.
- Dismissed recommendations are logged but do not affect current policies.
- AI recommendations are advisory only; no policy is changed automatically without institution confirmation.

### 4.4 Authentication & Session
- All users must authenticate via email and password.
- Passwords must meet minimum complexity: at least 8 characters, one uppercase letter, one number, one special character.
- Sessions expire after the configured timeout (default: 30 minutes of inactivity).
- Failed login attempts exceeding 5 consecutive tries lock the account; Admin must manually unlock.

### 4.5 Sign Up & Account Activation
- Institution and Student users may self-register via the Sign Up page.
- Self-registered accounts are created with Pending status and cannot log in until activated by an Admin.
- Admin reviews Pending accounts in User Management and may Activate or Reject them.
- Rejected accounts are removed from the system.
- Admin accounts cannot be self-registered.

### 4.6 Notifications
- Notifications are triggered by: policy creation, policy update, policy status change, policy deletion, new AI recommendation available, system alerts (Admin only).
- Notifications are delivered in-app; unread count badge displayed on the notification icon.
- Notifications are not deleted; they persist in the notification center.

---

## 5. Exceptions & Edge Cases

| Scenario | Expected Behavior |
|---|---|
| Student accesses a resource beyond their policy permissions | Display 「Access Restricted」 message; no resource content shown |
| Institution attempts to delete an Active policy | Block deletion; prompt to Archive first |
| Admin deactivates an Institution user | All policies owned by that institution remain but are flagged; students retain access until policy expires or is reassigned |
| AI recommendation engine has insufficient data | Display 「Insufficient data for recommendations — check back after more usage is recorded」 |
| User submits login with unregistered email | Display generic error: 「Invalid email or password」 (do not confirm whether email exists) |
| Session expires mid-action | Redirect to Login Page; unsaved form data is lost; display session expiry message |
| Two admins edit the same policy simultaneously | Last-write-wins; display a warning if the record was modified since the user opened the edit form |
| Student has no active policy assigned | Resource Library displays empty state: 「No resources available — no active policy assigned to your account」 |
| CSV export with no data matching filters | Export an empty CSV with headers only; display info message 「No data found for the selected filters」 |
| User attempts to sign up with an already-registered email | Display inline error: 「This email is already registered. Please log in or use a different email.」 |
| Self-registered user attempts to log in before Admin activation | Display message: 「Your account is pending approval. Please wait for administrator activation.」 |

---

## 6. Acceptance Criteria

- Users can register via the Sign Up page; newly registered accounts appear in Admin User Management with Pending status.
- Admin can activate or reject Pending accounts; only Activated accounts can successfully log in.
- Users can register, log in, and be redirected to the correct portal based on their role.
- Admin can create, edit, deactivate, and delete user accounts across all roles.
- Admin and Institution users can create, edit, activate, archive, and view version history of policies.
- Students can view and access only the resources permitted by their currently active assigned policy.
- The AI Recommendations panel displays at least one recommendation per institution once sufficient access log data exists, with confidence score and apply/dismiss actions.
- Applying an AI recommendation creates a pre-filled Draft policy visible in the Institution Policy Management page.
- Dashboard charts and summary cards reflect real data from the backend (not static mock data).
- Notifications are delivered in-app and display an unread count badge; users can mark notifications as read.
- Search and filter functions on all table views return accurate, real-time results.
- Account lockout triggers after 5 failed login attempts; locked accounts cannot log in until unlocked by Admin.
- Session timeout redirects the user to the Login Page after the configured inactivity period.
- All policy changes are recorded in the system log, accessible to Admin.
- CSV export from Resource Monitoring produces a downloadable file with correct data.
- All form validations display clear, field-level error messages.
- Sign Up form validates password complexity in real time and prevents submission if Confirm Password does not match.

---

## 7. Out of Scope (This Release)

- Email or SMS notification delivery (only in-app notifications are in scope).
- Multi-language / internationalization support.
- OAuth or third-party SSO login (e.g., Google, Microsoft).
- Mobile native application (iOS / Android).
- Payment or subscription management.
- Advanced AI model training interface or model management UI.
- Public-facing resource catalog (all access requires authentication).
- Integration with external LMS platforms (e.g., Moodle, Canvas).
- Automated policy scheduling (auto-activate/archive at a future date).