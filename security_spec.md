# Firebase Security Specification (Zero-Trust)

This specification defines the validation criteria, role-based controls, and security invariants for AgentOS Firestore collections.

## 1. Core Data Invariants

1. **Authentication Barrier**: No read or write access is allowed to any collection unless a user is authenticated.
2. **PII Protection**: User profile records containing emails or tokens can only be read or written by the document owner (where `userId == request.auth.uid`).
3. **Log Immutability**: Platform audit logs can be appended (`create`) by authenticated admins, but they are strictly immutable. They cannot be updated (`update` is forbidden) or deleted (`delete` is forbidden) to preserve integrity.
4. **Worker/Employee Directory**: Employees are manageable only by administrators.
5. **Slack Conversations**: Chats are locked to the specific Slack Member ID verification logs.

## 2. The "Dirty Dozen" Payloads (Verification Test Cases)

Below are the 12 malicious payloads designed to bypass identity, structure, or bounds. Our security rules are designed to block these payloads returning `PERMISSION_DENIED`:

### Collection: `users/{userId}`
1. **The Identity Thief**: Trying to create a profile for user `A` with auth token of user `B` (`data.uid != request.auth.uid`).
2. **The Schema Injector**: Appending extra properties (e.g. `role: "superuser"`) not matching the rigid keys validation.
3. **The Null Email bypass**: Sending empty email strings or missing required properties.

### Collection: `employees/{employeeId}`
4. **The Ghost Worker**: Creating an employee record without a valid, safe string ID (`id` must match safe pattern).
5. **The Rogue Status**: Submitting an invalid employee status like `status: "hyperactive"` outside of the defined `enum`.

### Collection: `tasks/{taskId}`
6. **The Shadow Priority**: Writing a task with `priority: "none"` or empty status field.
7. **The Overflow Task**: Submitting a task title that exceeds 250 characters to exhaust storage capacity.
8. **The Assignee Bypass**: Setting an unverified or illegal assignee ID.

### Collection: `logs/{logId}`
9. **The Log Eraser**: Requesting a `delete` on an active transaction or error log.
10. **The Log Manipulator**: Issuing an `update` on a warning log to hide a security breach.
11. **The Rogue Service Log**: Submitting a log for an unapproved service like `service: "UnapprovedMiningScript"`.

### Collection: `conversations/{conversationId}`
12. **The Session Hijacker**: Trying to read or modify a message thread belonging to another Slack Member ID.

## 3. Test Runner (firestore.rules.test.ts Structure)

These tests assert that:
- Any of the 12 exploit payloads result in a `PERMISSION_DENIED` rejection.
- Legitimate read/writes by verified owners or system administrators pass.
