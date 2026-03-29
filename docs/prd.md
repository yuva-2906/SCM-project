# Requirements Document

## 1. Application Overview

- **Application Name:** I-Enabled Education Access Policy Configuration System
- **Description:** A web-based, AI-enabled platform that allows administrators, teachers, and students to configure, manage, and optimize education access policies. The system leverages AI-driven recommendations to improve resource accessibility for students, while providing role-based dashboards, monitoring tools, notification capabilities, and smooth UI animations throughout the experience. All administrative changes made by Admin are reflected in real time across all affected user portals.

---

## 2. Users & Use Cases

### 2.1 Target Users

- **Admin:** Manages users, roles, global policies, system settings, and oversees all institutional activity.
- **Teacher:** Defines, monitors, and adjusts access policies for their assigned student groups within an institution; collaborates with AI recommendations.
- **Student:** Accesses educational resources based on policies assigned by their teacher or institution; tracks personal learning progress.

### 2.2 Core Use Cases

- Admin creates and manages user accounts and assigns roles.
- Admin unlocks locked accounts, activates or rejects pending registrations, and manages global system settings.
- Admin updates global settings (session timeout, password rules, notification preferences, support email, lockout threshold, remember-me duration, reset link expiry); all changes take effect immediately and are reflected across all active user sessions and portals without requiring re-login.
- Admin force-resets a user password; the affected user is intercepted on next login and redirected to a Change Password screen.
- Admin deactivates or reactivates a user account; the change is reflected immediately — deactivated users are redirected to the Login Page on their next request and cannot log in until reactivated.
- Admin changes a user's role; the affected user's portal access is updated immediately on their next request, and a notification is sent to the affected user.
- Admin assigns or reassigns a student to a teacher; the change is reflected immediately in both the Teacher Portal (Student Management) and the Student Portal (active policy and resource access).
- Teacher creates and modifies access policies for educational resources within their scope.
- Teacher reviews AI recommendations and applies or dismisses them.
- Teacher monitors student resource access and reassigns policies as needed.
- AI engine analyzes usage patterns and recommends optimized policies.
- Students browse and access resources permitted under their assigned policies.
- Students track their own learning progress and access history.
- All roles receive in-app notifications when policies are created, updated, or deleted, and when Admin makes changes that affect them.
- Users select their role (Admin / Teacher / Student) on the Login page; the system collects role-specific details and stores them in the database.
- All roles can update their own profile information and change their password after login.
- All roles can view their own session activity and manually log out from all active sessions.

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
│   ├── Audit & Reports
│   └── Notifications
├── Teacher Portal
│   ├── Dashboard
│   ├── Policy Management
│   ├── AI Recommendations
│   ├── Resource Monitoring
│   ├── Student Management
│   ├── Profile & Account Settings
│   └── Notifications
└── Student Portal
    ├── Dashboard
    ├── Resource Library
    ├── Progress Tracker
    ├── Profile & Account Settings
    └── Notifications
```

---

### 3.2 Authentication

#### Login Page
- **Role Selector Dropdown** (required, displayed prominently before other fields): options are Admin, Teacher, Student.
- Based on the selected role, additional context fields are revealed and submitted alongside credentials:
  - **Admin:** Email, Password.
  - **Teacher:** Email, Password, Institution Name (text input, auto-suggested from institution names already present on registered teacher profiles in the database).
  - **Student:** Email, Password, Student ID (text input).
- All role-specific fields and credentials are validated client-side before submission and stored/verified against the backend database on submission.
- Role-based redirect after successful login: Admin → Admin Portal, Teacher → Teacher Portal, Student → Student Portal.
- Error messaging for invalid credentials, mismatched role selection, or locked accounts.
- **Remember Me** checkbox: when checked, the session persists for the configured duration (default: 7 days) on the same device (stored via a secure, HttpOnly cookie); when unchecked, the session expires on browser close or after the configured inactivity timeout.
- **Last Login Info Banner:** after successful login, display a dismissible banner showing the timestamp and device/browser of the previous successful login session, so users can detect unauthorized access.
- **Account Locked Notice:** when an account is locked due to excessive failed attempts, display: 「Your account has been locked due to multiple failed login attempts. Please contact your administrator to unlock your account.」 with a mailto link pre-filled to the system support email (configurable in System Settings).
- Link to Forgot Password flow.
- Link to Sign Up page.
- **Animations:**
  - Smooth fade-in of the login card on page load.
  - Slide-down reveal animation when additional role-specific fields appear after role selection.
  - Button loading spinner with subtle pulse animation on form submission.
  - Shake animation on the form card when login fails.
  - Fade-in of the Last Login Info Banner after successful authentication.

#### Sign Up Page
- **Role Selector Dropdown** (required): Institution/Teacher or Student. Admin role is not available for self-registration.
- Common fields: Full Name, Email, Password, Confirm Password.
- Role-specific fields revealed after role selection:
  - **Teacher:** Institution Name (free-text input; the value is stored on the teacher's profile and used as a reference string — Admin does not manage a separate institution entity), Department, Employee ID, Contact Phone Number (optional, stored for profile).
  - **Student:** Institution Name, Student ID, Grade/Year Level, Date of Birth (optional, stored for profile).
- All role-specific details are stored in the database linked to the user account.
- Password must meet minimum complexity: at least 8 characters, one uppercase letter, one number, one special character; real-time per-field validation feedback.
- Confirm Password must match Password; mismatch displays an inline error.
- **Terms & Conditions Checkbox:** user must check agreement to Terms of Use before submitting; submission is blocked if unchecked, with an inline prompt.
- On successful submission, account is created with Pending status and awaits Admin activation.
- Confirmation message after submission: 「Registration submitted. Your account is pending approval by an administrator.」
- Link back to Login Page.
- **Animations:**
  - Slide-down reveal of role-specific fields when role is selected.
  - Real-time validation indicators (green checkmark / red cross) animate in per field.
  - Success state: card transitions to a confirmation message with a fade-and-scale animation.

#### Forgot Password Page
- Email input to trigger a password reset link.
- **Role Selector Dropdown** (required): user must select their role before submitting, so the system can scope the lookup correctly and prevent cross-role email enumeration.
- Confirmation message displayed after submission regardless of whether the email exists: 「If this email is registered under the selected role, a reset link has been sent.」
- The reset link is valid for the configured duration (default: 60 minutes); after expiry, the user must request a new one.
- On clicking the reset link, the user is taken to a **Reset Password Page** with fields: New Password, Confirm New Password, with the same complexity rules as Sign Up.
- After successful password reset, the user is redirected to the Login Page with a success toast: 「Password reset successfully. Please log in with your new password.」
- Fade-in animation on page load.

---

### 3.3 Admin Portal

#### Dashboard
- Summary cards: total users (by role breakdown), active policies, recent access events, pending approvals, system alerts.
- Animated counter effect on summary card numbers on page load.
- Line/bar charts showing usage trends over time (daily/weekly/monthly toggle) with animated chart rendering.
- Recent activity log table (user, role, action, timestamp).
- Quick-action buttons: Create User, Create Policy, View Alerts.
- **Locked Accounts Widget:** a dedicated card showing the count of currently locked user accounts with a direct link to the filtered User Management view.
- **Pending Approvals Widget:** count of self-registered accounts awaiting activation with a direct link to the Pending filter in User Management.
- **Animations:** Card entrance stagger animation on load; chart bars/lines animate in on render; tab switch transitions.

#### User Management
- Paginated table listing all users with columns: Name, Email, Role, Institution/Student ID, Status, Created Date, Last Login.
- Search bar and filters by role (Admin / Teacher / Student) and status (Active / Inactive / Pending / Locked).
- Actions per row: View Profile (shows all stored role-specific details and last login info), Edit Role, Activate/Deactivate, **Unlock Account**, Delete.
- **Unlock Account** action is shown only for users with Locked status; clicking it resets the failed-attempt counter and sets the account back to Active.
- Create New User form: Name, Email, Role (dropdown), role-specific fields (same as Sign Up), Temporary Password.
  - When creating an Admin user, the form requires: Full Name, Email, Temporary Password only (no institution or student fields).
  - When creating a Teacher user, the Institution Name field is a free-text input (no institution entity is created; the value is stored as a string on the teacher profile).
  - Newly created users by Admin are set to Active status immediately (no pending approval required).
- **Edit User:** Admin can edit any user's profile fields (Full Name, Email, role-specific fields such as Department, Grade/Year Level, Contact Phone Number). Changes are saved to the database and reflected immediately in the affected user's Profile & Account Settings view; a notification is sent to the affected user informing them that their profile has been updated by an administrator.
- **Role Change:** Admin can change a user's assigned role via the Edit Role action. On save, the affected user's portal access is updated on their next request; a notification is delivered to the affected user: 「Your account role has been updated to [New Role] by an administrator.」
- **Activate/Deactivate:** status change takes effect immediately; a deactivated user's active sessions are invalidated and they are redirected to the Login Page on their next request. A notification is sent to the affected user when their account is reactivated.
- Bulk action: deactivate, unlock, or delete selected users.
- Pending accounts listed with status Pending; Admin can Activate or Reject them.
- Rejected accounts are removed from the system.
- **Force Password Reset:** Admin can flag any user account to require a password change on next login; the user is redirected to a Change Password screen immediately after authentication. A notification is sent to the affected user: 「An administrator has required you to reset your password on next login.」
- **Impersonation / View-As (Admin only):** Admin can open a read-only preview of any user's portal view to assist with troubleshooting, without being able to perform write actions on behalf of that user. A persistent banner is shown during preview: 「You are viewing as [User Name] — read-only mode.」
- **Animations:** Row highlight animation on status change; modal slide-in for Create/Edit forms; fade-out on row deletion.

#### Policy Management
- Paginated table of all policies with columns: Policy Name, Assigned Teacher/Institution, Status, Created Date, Last Modified.
- Search and filter by institution, status (Active / Draft / Archived).
- Create Policy form:
  - Policy Name (required)
  - Description
  - Assigned Teacher (dropdown, scoped to registered teachers)
  - Resource Access Rules (add/remove rule rows: Resource Category, Permission Level — View / Download / Restricted)
  - Effective Date and Expiry Date
  - Status toggle (Draft / Active)
- Edit and Delete actions per policy.
- Policy version history: list of previous versions with timestamps and changed-by info.
- **Animations:** Accordion expand/collapse for policy details; rule rows animate in/out when added or removed.

#### System Settings
- Manage global configuration: session timeout duration, password complexity rules, notification preferences, support email address (used in locked-account notices).
- **Failed Login Attempt Threshold:** configurable number of consecutive failed attempts before account lockout (default: 5).
- **Remember Me Session Duration:** configurable duration in days for persistent sessions (default: 7 days).
- **Password Reset Link Expiry:** configurable duration in minutes (default: 60 minutes).
- All System Settings changes take effect immediately across the platform without requiring users to re-login; active sessions respect the updated configuration on their next applicable action (e.g., updated inactivity timeout applies from the moment the setting is saved).
- A notification is broadcast to all active users when critical settings are changed (session timeout, password complexity rules, lockout threshold): 「System security settings have been updated by an administrator. Please review your session and security preferences.」
- View and export system logs: filterable by date range, user, role, and action type.
- Data retention settings.

#### Audit & Reports
- Comprehensive audit log of all system actions (user management, policy changes, login events, account lockouts, unlocks, force-reset flags, impersonation sessions, system settings changes) with filters by date range, role, and action type.
- Export audit log as CSV.
- Summary report cards: logins per role over selected period, policy changes count, resource access count, lockout events count.
- **Animations:** Animated chart rendering on report load.

#### Notifications (Admin)
- In-app notification center listing all system-wide alerts.
- Filter by type: Policy Update, User Activity, System Alert, Pending Approval, Account Locked, Role Change, Profile Update.
- Mark as read / Mark all as read.
- Unread count badge on notification icon with animated pulse when new notifications arrive.

---

### 3.4 Teacher Portal

#### Dashboard
- Summary cards: active policies, total assigned students, resource access count (current period), pending AI recommendations.
- Animated counter effect on summary card numbers on page load.
- Access trend chart (per resource category, filterable by date range) with animated rendering.
- Quick-action buttons: Create Policy, View Recommendations, Manage Students.
- Upcoming policy expiry alerts listed on dashboard.
- **Real-Time Admin Change Banner:** if Admin has made a change affecting the teacher (role change, profile update, force-reset flag, student reassignment) since the teacher's last login, a dismissible banner is shown at the top of the dashboard summarising the change.
- **Animations:** Card stagger entrance; chart animate-in on render.

#### Policy Management (Teacher)
- Paginated table of teacher-owned policies with columns: Policy Name, Status, Student Count, Last Modified.
- Search and filter by status.
- Create / Edit Policy form (same structure as Admin policy form, scoped to the teacher's institution and assigned students).
- Delete policy (with confirmation dialog; only Draft or Archived policies can be deleted).
- View policy details: full rule set, assigned students, effective dates.
- Policy version history per policy.
- **Animations:** Modal slide-in for Create/Edit; row highlight on status change.

#### AI Recommendations
- List of AI-generated policy recommendations, each card showing:
  - Recommendation title and summary
  - Affected resource categories
  - Predicted impact (estimated improvement in access efficiency)
  - Confidence score (percentage)
  - Actions: Apply Recommendation (creates a Draft policy pre-filled with recommended rules), Dismiss.
- Recommendation history: previously applied or dismissed recommendations with timestamps.
- **Animations:** Cards animate in with stagger on load; confidence score bar animates to value on render.

#### Resource Monitoring
- Table or chart view of resource access statistics per category for the teacher's assigned students.
- Filters: date range, resource category, student group.
- Export data as CSV.
- **Animations:** Chart animate-in on filter apply.

#### Student Management
- List of students assigned to the teacher, with columns: Name, Student ID, Grade/Year Level, Assigned Policy, Status.
- Search and filter by status or assigned policy.
- View individual student profile (shows all stored role-specific details and access history summary).
- Assign or reassign a policy to a student.
- If Admin reassigns a student away from this teacher, the student is removed from this list in real time and a notification is sent to the teacher: 「Student [Name] has been reassigned to another teacher by an administrator.」
- **Animations:** Row slide-in on list load; modal fade-in for student profile view.

#### Profile & Account Settings (Teacher)
- View and edit own profile fields: Full Name, Department, Contact Phone Number.
- Institution Name is read-only (changes require Admin action).
- If Admin has updated the teacher's profile fields, the updated values are reflected here immediately; a notification informs the teacher of the change.
- Change Password: Current Password, New Password, Confirm New Password fields with the same complexity rules; success toast on completion.
- **Active Sessions Panel:** list of currently active sessions for the teacher's account showing device/browser and login timestamp; button to revoke any individual session or revoke all other sessions.
- **Animations:** Form field focus animations; success toast slide-in.

#### Notifications (Teacher)
- In-app notification center for policy updates, AI recommendation alerts, student activity alerts, admin-issued notices, role changes, profile updates by Admin, student reassignment notices, and system settings change alerts.
- Mark as read / Mark all as read.
- Unread count badge with animated pulse on new notifications.

---

### 3.5 Student Portal

#### Dashboard
- Summary cards: accessible resource categories, recent access history count, active policy name, learning streak (days accessed consecutively).
- List of recently accessed resources.
- Motivational progress banner showing percentage of available resources accessed.
- **Real-Time Admin Change Banner:** if Admin has made a change affecting the student (role change, profile update, force-reset flag, policy reassignment) since the student's last login, a dismissible banner is shown at the top of the dashboard summarising the change.
- **Animations:** Counter animation on summary cards; progress bar animates to current value on load; banner fade-in.

#### Resource Library
- Grid or list view (toggle) of educational resources the student is permitted to access under their assigned policy.
- Search bar and filters by category, type (Article / Video / Document).
- Each resource card shows: Title, Category, Type, Access Level.
- Click to view or download resource (subject to policy permission level).
- If access is restricted, display: 「Access Restricted — contact your institution for policy updates.」
- **Bookmark / Save for Later:** students can bookmark any accessible resource; bookmarked resources appear in a dedicated Bookmarks section within the Resource Library for quick re-access.
- **Animations:** Grid cards animate in with stagger on load; hover lift effect on resource cards; smooth view/list toggle transition.

#### Progress Tracker
- Visual display of resources accessed vs. total available under the current policy, shown as a progress bar and breakdown by category.
- Access history log: resource name, category, date/time accessed.
- **Learning Streak Detail:** expanded view of the student's consecutive-day access streak with a calendar heatmap showing active days.
- **Animations:** Progress bars animate to current values on load; history rows fade in; heatmap cells animate in on load.

#### Profile & Account Settings (Student)
- View and edit own profile fields: Full Name, Grade/Year Level, Date of Birth.
- Student ID and Institution Name are read-only.
- If Admin has updated the student's profile fields, the updated values are reflected here immediately; a notification informs the student of the change.
- Change Password: Current Password, New Password, Confirm New Password fields with the same complexity rules; success toast on completion.
- **Active Sessions Panel:** list of currently active sessions for the student's account showing device/browser and login timestamp; button to revoke any individual session or revoke all other sessions.
- **Animations:** Form field focus animations; success toast slide-in.

#### Notifications (Student)
- In-app notification center for policy changes affecting the student, role changes, profile updates by Admin, and system settings change alerts.
- Mark as read.
- Unread count badge with animated pulse on new notifications.

---

## 4. Business Rules & Logic

### 4.1 Role-Based Access Control (RBAC)
- Three roles: Admin, Teacher, Student.
- Admin can access all portals and manage all entities.
- Teacher can only manage policies and students within their own institution and assigned student scope.
- Student can only view resources permitted by their currently active assigned policy.
- A user can only hold one role at a time.
- Role assignment and changes are performed exclusively by Admin.
- Role selection on the Login page must match the role stored in the database; a mismatch displays: 「Role selection does not match your registered account type.」
- When Admin changes a user's role, the change is persisted immediately; the affected user's portal access updates on their next request and they receive a notification.

### 4.2 Role-Specific Data Storage
- On registration and login, role-specific details (Institution Name, Department, Employee ID, Contact Phone Number for Teachers; Student ID, Grade/Year Level, Date of Birth for Students) are captured and persisted in the database linked to the user record.
- Institution Name is stored as a free-text string on each Teacher or Student profile. Admin does not create or manage a separate institution entity; there is no institution management page or institution CRUD functionality.
- Admin can view and edit all stored role-specific details from the User Management profile view; edits are reflected immediately in the affected user's portal.
- Teacher can view role-specific details of their assigned students from the Student Management page.

### 4.3 Portal Interconnection & Real-Time Propagation of Admin Changes
- All portals share a unified backend database and authentication system.
- A policy created or modified by a Teacher is immediately visible to the Admin in Policy Management.
- A policy activated by a Teacher is immediately reflected in the assigned Student's Resource Library.
- User status changes made by Admin (activate, deactivate, lock, unlock) take effect immediately across all portals; a deactivated or locked user is redirected to the Login Page on their next request.
- **Admin profile edits** to any user's fields are reflected immediately in that user's Profile & Account Settings view; the affected user receives an in-app notification.
- **Admin role changes** take effect on the affected user's next request; the affected user receives an in-app notification.
- **Admin System Settings changes** (session timeout, password rules, lockout threshold, remember-me duration, reset link expiry) take effect immediately platform-wide; a broadcast notification is sent to all active users for critical security setting changes.
- **Admin Force Password Reset** flag is set immediately; the affected user is intercepted on their next login and receives an in-app notification.
- **Admin student reassignment** (assigning a student to a different teacher) is reflected immediately in both the previous teacher's and new teacher's Student Management lists, and in the student's active policy and resource access; all affected parties receive notifications.
- Notifications triggered by any role's action are delivered in real time to all affected roles' notification centers.
- AI recommendations generated from aggregated access data (from Student Portal activity) are surfaced in the Teacher Portal and are also visible to Admin.
- Session revocation from Profile & Account Settings takes effect immediately; the revoked session is redirected to the Login Page on the next request.

### 4.4 Policy Lifecycle
- Policies follow a lifecycle: Draft → Active → Archived.
- Only Active policies govern student resource access.
- A student may only have one Active policy assigned at a time; assigning a new Active policy automatically archives the previous one.
- Policies cannot be hard-deleted if they are Active or have associated access history; they must be Archived first.
- Policy changes (create, edit, status change, delete) trigger notifications to affected Teacher users and, where applicable, Students.

### 4.5 AI Recommendation Engine
- The AI engine periodically analyzes aggregated access logs and usage patterns per institution/teacher scope.
- Recommendations are generated at the teacher level and surfaced in the Teacher Portal; Admin can also view them.
- Applying a recommendation pre-fills a new Draft policy; the teacher must review and activate it manually.
- Dismissed recommendations are logged but do not affect current policies.
- AI recommendations are advisory only; no policy is changed automatically without teacher confirmation.

### 4.6 Authentication & Session
- All users must authenticate via email and password, with role selection on the Login page.
- Passwords must meet minimum complexity: at least 8 characters, one uppercase letter, one number, one special character.
- Sessions expire after the configured inactivity timeout (default: 30 minutes) unless Remember Me is selected, in which case the session persists for the configured duration (default: 7 days).
- Failed login attempts exceeding the configured threshold (default: 5 consecutive tries) lock the account; Admin must manually unlock via User Management.
- On successful login, the system records the login timestamp, device/browser info, and IP address for the Last Login Info Banner and Active Sessions Panel.
- When a Force Password Reset flag is set by Admin, the user is intercepted immediately after authentication and redirected to a Change Password screen before accessing their portal; the flag is cleared upon successful password change.
- If Admin deactivates an account while the user has an active session, the session is invalidated immediately and the user is redirected to the Login Page on their next request.

### 4.7 Sign Up & Account Activation
- Teacher and Student users may self-register via the Sign Up page.
- Self-registered accounts are created with Pending status and cannot log in until activated by an Admin.
- Admin reviews Pending accounts in User Management and may Activate or Reject them.
- Rejected accounts are removed from the system.
- Admin accounts cannot be self-registered; they are created directly by an existing Admin via User Management.
- Accounts created directly by Admin are set to Active status immediately.

### 4.8 Password Reset
- The Forgot Password flow requires the user to select their role before submitting their email, scoping the lookup to that role.
- The system always returns the same confirmation message regardless of whether the email is found, to prevent email enumeration.
- Reset links expire after the configured duration (default: 60 minutes); expired links display an error prompting the user to request a new one.
- After a successful password reset, all existing sessions for that account are invalidated and the user must log in again.

### 4.9 Bookmarks
- Students can bookmark any resource they have access to under their current active policy.
- Bookmarks are stored per student in the database.
- If a bookmarked resource becomes restricted due to a policy change, it remains in the Bookmarks list but is displayed with an 「Access Restricted」 indicator; the student cannot open it until access is restored.

### 4.10 Notifications
- Notifications are triggered by: policy creation, policy update, policy status change, policy deletion, new AI recommendation available, student assignment change, system alerts (Admin only), pending account approval (Admin only), account lockout (Admin only), account unlock (affected user), role change (affected user), profile update by Admin (affected user), Force Password Reset flag set (affected user), student reassignment (affected teacher and student), critical system settings change (all active users).
- Notifications are delivered in-app; unread count badge displayed on the notification icon.
- Notifications persist in the notification center and are not deleted.

### 4.11 Institution Name Handling
- Institution Name is not a managed entity in this system. Admin cannot create, edit, or delete institutions as standalone records.
- Institution Name exists solely as a free-text string stored on Teacher and Student user profiles.
- On the Login page, the Institution Name field for Teachers auto-suggests values based on Institution Name strings already present on registered teacher profiles in the database; this is a convenience feature and does not imply a managed institution list.
- If Admin edits a Teacher's Institution Name field in User Management, only that teacher's profile is updated; other teachers or students with the same institution name string are not affected.

### 4.12 Animations
- All page transitions use a consistent fade or slide animation.
- All data tables and card grids use stagger entrance animations on initial load.
- All modals and drawers use slide-in/fade-in animations on open and slide-out/fade-out on close.
- All charts animate their data rendering on load and on filter change.
- All counter/numeric summary cards animate from zero to the current value on load.
- Button interactions include hover scale and click ripple effects.
- Form validation feedback (inline errors, success indicators) animate in smoothly.
- Animation durations are kept between 200ms and 500ms to maintain responsiveness.

---

## 5. Exceptions & Edge Cases

| Scenario | Expected Behavior |
|---|---|
| User selects a role on Login that does not match their registered role | Display error: 「Role selection does not match your registered account type.」; do not authenticate |
| Student accesses a resource beyond their policy permissions | Display 「Access Restricted」 message; no resource content shown |
| Teacher attempts to delete an Active policy | Block deletion; prompt to Archive first |
| Admin deactivates a Teacher user | All policies owned by that teacher remain but are flagged; students retain access until policy expires or is reassigned; Admin is notified to reassign affected students; the deactivated teacher's active sessions are invalidated immediately |
| AI recommendation engine has insufficient data | Display 「Insufficient data for recommendations — check back after more usage is recorded」 |
| User submits login with unregistered email | Display generic error: 「Invalid email or password」 (do not confirm whether email exists) |
| Session expires mid-action | Redirect to Login Page; unsaved form data is lost; display session expiry message |
| Two users edit the same policy simultaneously | Last-write-wins; display a warning if the record was modified since the user opened the edit form |
| Student has no active policy assigned | Resource Library displays empty state: 「No resources available — no active policy assigned to your account」 |
| CSV export with no data matching filters | Export an empty CSV with headers only; display info message 「No data found for the selected filters」 |
| User attempts to sign up with an already-registered email | Display inline error: 「This email is already registered. Please log in or use a different email.」 |
| Self-registered user attempts to log in before Admin activation | Display message: 「Your account is pending approval. Please wait for administrator activation.」 |
| Role-specific fields missing on Sign Up submission | Display inline field-level errors; prevent form submission |
| Teacher assigned to a student is deactivated | Student's active policy remains; Admin is notified to reassign the student to another teacher |
| User clicks an expired password reset link | Display error: 「This reset link has expired. Please request a new password reset.」 with a link back to Forgot Password |
| Admin attempts to unlock an account that is not locked | Unlock action is not shown; status reflects current Active or Inactive state |
| Student bookmarks a resource that later becomes restricted | Bookmark is retained; resource card in Bookmarks shows 「Access Restricted」 indicator; student cannot open it |
| Force Password Reset user closes the Change Password screen without completing | Session is terminated; user is redirected to Login Page and must authenticate again before being prompted to change password |
| Admin uses View-As impersonation and attempts a write action | All write-action buttons are disabled in read-only preview mode; a tooltip states 「Not available in view-as mode」 |
| Remember Me session is active but the account is deactivated by Admin | On the next request, the persistent session is invalidated immediately and the user is redirected to Login Page with a deactivation notice |
| Admin changes a user's role while that user is logged in | The role change takes effect on the user's next request; the user is redirected to the correct portal for their new role and receives a notification |
| Admin edits a user's profile fields while that user is viewing their Profile & Account Settings | The updated values are reflected immediately; the user sees a notification that their profile was updated by an administrator |
| Admin updates System Settings (e.g., session timeout) while users are active | The new setting applies immediately; active sessions respect the updated timeout from the moment the setting is saved |
| Admin reassigns a student to a different teacher while both the old teacher and student are logged in | The student is removed from the old teacher's Student Management list in real time; the student's active policy and resource access update immediately; both the old teacher, new teacher, and student receive notifications |
| Admin attempts to create an institution as a standalone entity | No such functionality exists; Institution Name is a free-text field on user profiles only |

---

## 6. Acceptance Criteria

- Login page displays a Role Selector dropdown; selecting a role reveals the correct role-specific input fields.
- Institution Name on the Login page for Teachers auto-suggests values derived from existing teacher profile records; no standalone institution entity is created or managed.
- Role-specific details entered at login and sign-up are stored in the database and retrievable from the user profile.
- A login attempt where the selected role does not match the user's registered role is rejected with an appropriate error message.
- Users can register via the Sign Up page with role-specific details; newly registered accounts appear in Admin User Management with Pending status.
- Admin can activate or reject Pending accounts; only Activated accounts can successfully log in.
- Users can log in and are redirected to the correct portal based on their registered role.
- Remember Me checkbox persists the session for the configured duration; unchecked sessions expire on browser close or inactivity timeout.
- Last Login Info Banner is displayed after successful login showing the previous session's timestamp and device/browser.
- Account lockout triggers after the configured number of failed login attempts; locked accounts cannot log in until unlocked by Admin.
- Admin can unlock locked accounts from User Management; the Locked Accounts Widget on the Admin Dashboard reflects the current count.
- Forgot Password page requires role selection before submission; the system returns the same confirmation message regardless of email existence.
- Password reset links expire after the configured duration; expired links display an appropriate error.
- After a successful password reset, all existing sessions for that account are invalidated.
- Admin can set a Force Password Reset flag on any user; the flagged user is redirected to a Change Password screen immediately after their next login; the affected user receives an in-app notification when the flag is set.
- Admin can create, edit, deactivate, unlock, and delete user accounts across all roles and view all role-specific stored details including last login info.
- Admin can edit any user's profile fields; changes are reflected immediately in the affected user's Profile & Account Settings view and the affected user receives an in-app notification.
- Admin can change a user's role; the change takes effect on the user's next request, the user is redirected to the correct portal for their new role, and the user receives an in-app notification.
- Admin can deactivate a user account; the deactivated user's active sessions are invalidated immediately and they are redirected to the Login Page on their next request.
- Admin can use View-As impersonation to preview any user's portal in read-only mode; a persistent banner is shown and write actions are disabled.
- Admin cannot create, edit, or delete institution entities; Institution Name exists only as a free-text string on user profiles.
- Admin and Teacher users can create, edit, activate, archive, and view version history of policies.
- A policy activated by a Teacher is immediately reflected in the assigned students' Resource Library without requiring a page reload.
- Students can view and access only the resources permitted by their currently active assigned policy.
- Students can bookmark accessible resources; bookmarks persist across sessions and display an access-restricted indicator if the resource becomes inaccessible.
- The AI Recommendations panel in the Teacher Portal displays at least one recommendation once sufficient access log data exists, with confidence score and apply/dismiss actions.
- Applying an AI recommendation creates a pre-filled Draft policy visible in the Teacher Policy Management page.
- Dashboard charts and summary cards reflect real data from the backend.
- Notifications are delivered in-app and display an unread count badge; users can mark notifications as read; account lockout, unlock, role change, profile update by Admin, Force Password Reset, and student reassignment events generate notifications to the affected parties.
- Admin System Settings changes (session timeout, password rules, lockout threshold) take effect immediately platform-wide; a broadcast notification is sent to all active users for critical security setting changes.
- Admin student reassignment is reflected immediately in both the old and new teacher's Student Management lists and in the student's resource access; all affected parties receive notifications.
- Search and filter functions on all table views return accurate, real-time results.
- Session timeout redirects the user to the Login Page after the configured inactivity period.
- All policy changes, user management actions, system settings changes, lockout, unlock, force-reset, and impersonation events are recorded in the system log, accessible to Admin via Audit & Reports.
- CSV export from Resource Monitoring and Audit & Reports produces a downloadable file with correct data.
- All form validations display clear, field-level error messages.
- Sign Up form validates password complexity in real time and prevents submission if Confirm Password does not match or Terms & Conditions checkbox is unchecked.
- Teachers and Students can update their editable profile fields and change their password from Profile & Account Settings.
- Active Sessions Panel lists all current sessions; revoking a session invalidates it immediately.
- Student Progress Tracker displays the learning streak calendar heatmap with accurate active-day data.
- All specified animations are present: page load entrance animations, chart animate-in, counter animations, modal transitions, form feedback animations, and button interaction effects.
- Animation durations do not exceed 500ms and do not block user interaction.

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
- Institution as a standalone managed entity (institution creation, editing, or deletion by Admin is not supported; Institution Name is a free-text string on user profiles only).
- Two-factor authentication (2FA) or multi-factor authentication (MFA).