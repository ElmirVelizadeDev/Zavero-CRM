# Zavero CRM — Database Design

## Document status and scope

This document is a **future database design based on approved architecture decisions**, not a description of the current schema. At the time of the audit, the backend contained migrations only for `users`, `password_reset_tokens`, `sessions`, cache/jobs tables, and Sanctum `personal_access_tokens`. The `companies`, membership, roles, teams, invitations, and subscription tables have not yet been implemented. This design is not a migration or a change to an existing database.

## Database principles

- **Shared database/shared application:** All companies use the same Laravel application and MySQL database. Company-owned business rows contain `company_id`.
- **Primary key:** Use `BIGINT UNSIGNED AUTO_INCREMENT` (`id`) for Laravel/MySQL. Related foreign keys must use the same size and signedness. If an identifier must be exposed to external systems, add a separate unique UUID/ULID instead of replacing the internal PK; this requirement has not been approved for the MVP.
- **Foreign key:** Use InnoDB, composite FKs where they can verify the same tenant context, and explicit `ON DELETE` behavior. Use `RESTRICT`/`NO ACTION` for primary relationships to prevent accidental deletion of tenant data and audit history; use controlled cascades only for pure join tables.
- **Tenant-scoped uniqueness:** Unique values in CRM data should use `UNIQUE(company_id, value)`. For example, the same customer email may exist in different companies. `users.email`, `plans.code`, permission keys, and invitation token hashes are unique platform-wide.
- **Indexes:** Index foreign keys. For tenant list queries, add indexes for status/date and assignee with `company_id` as the first column. Too many unnecessary indexes increase write costs; justify them with concrete queries.
- **Timestamps:** Standard tables use `created_at` and `updated_at`; audit events use append-only `created_at`. Store times in UTC and apply the company/user timezone when presenting them.
- **Status:** Manage status values as explicit application-level sets; if a database enum is used, schema changes require a deployment plan. Validate status transitions in the service layer.
- **Soft deletes:** Consider `deleted_at` for recoverable company CRM records (for example, customers/leads/deals/tasks to be added later). Retain memberships with `removed` status; roles, permissions, and teams can be deactivated. Do not soft-delete or modify audit logs. Deleting a company must not cascade-delete its data; retention/export and eventual physical deletion require a separate policy.
- **Referential integrity:** For related tenant-owned tables, use a `UNIQUE(company_id, id)` parent key and `(company_id, related_id)` foreign key. This prevents, for example, a Company A task from being linked to a Company B customer at the database level.
- **Email/slug normalization:** Store emails after trimming and lowercasing; define uniqueness unambiguously while accounting for MySQL collation behavior. A slug is unique platform-wide in the companies table, not merely within a tenant.

## Tables

Column types are proposed for MySQL 8. `BIGINT UNSIGNED` PK/FKs are compatible with Laravel `id()`/`foreignId()`. Nullable/default rules and constraints are shown below; Laravel `created_at`/`updated_at` timestamps may be nullable.

### MVP core

| Table | Purpose and columns | PK, FK, unique constraints, and indexes | Status and deletion |
|---|---|---|---|
| `users` | Global user account. `id`; `name VARCHAR(120)`; `email VARCHAR(255)`; `email_verified_at TIMESTAMP NULL`; `password VARCHAR(255)`; `remember_token VARCHAR(100) NULL`; `status VARCHAR(20) DEFAULT 'active'`; timestamps. | PK `id`; `UNIQUE(email)` (normalized value); `INDEX(status)`. In the current model, `name`, `email`, and `password` are fillable; password and remember token are hidden. | `active`, `disabled`; use status rather than soft deletion to disable an account. Account deletion is subject to the audit-retention decision. |
| `companies` | Tenant. `id`; `name VARCHAR(160)`; `slug VARCHAR(120)`; `status VARCHAR(20) DEFAULT 'active'`; `timezone VARCHAR(64) DEFAULT 'UTC'`; timestamps; `deleted_at TIMESTAMP NULL`. | PK `id`; `UNIQUE(slug)`; `INDEX(status, created_at)`. Tenant-owned tables' `company_id` FKs reference this PK; other composite FKs are between tenant tables. | `active`, `suspended`, `closed`; use soft deletion only after the retention and deactivation policy is approved. The slug may remain reserved after soft deletion. |
| `company_memberships` | A user's separate membership in a company. `id`; `company_id`; `user_id`; `role_id`; `status VARCHAR(20) DEFAULT 'active'`; `joined_at TIMESTAMP NULL`; timestamps. | PK `id`; FKs `company_id → companies.id`, `user_id → users.id`; composite FK for the tenant role `(company_id, role_id) → roles(company_id, id)`; `UNIQUE(company_id, user_id)`; `UNIQUE(company_id, id)`; `INDEX(user_id, status)`, `INDEX(company_id, status)`, `INDEX(company_id, role_id, status)`. | `invited`, `active`, `suspended`, `removed`. `suspended` and `removed` affect only that company's membership. Retain the row to preserve history. |
| `platform_admins` | Platform-level administrator boundary; not a company role. `user_id`; `status VARCHAR(20) DEFAULT 'active'`; `granted_by_user_id BIGINT UNSIGNED NULL`; `created_at`; `revoked_at TIMESTAMP NULL`. | PK and FK `user_id → users.id`; `granted_by_user_id → users.id`; `INDEX(status)`. One row per user; retain it on revocation and reactivate it if access is granted again. Grant/revoke history remains in `activity_logs`. | `active`, `revoked` (`suspended` if needed). Platform permissions do not depend on company membership. Whether there are distinct platform-admin levels is a separate decision. |
| `roles` | Each company has its own roles. `id`; `company_id`; `name VARCHAR(100)`; `slug VARCHAR(100)`; `is_system_default BOOLEAN DEFAULT false`; `is_active BOOLEAN DEFAULT true`; timestamps. | PK `id`; FK `company_id → companies.id`; `UNIQUE(company_id, slug)`; `UNIQUE(company_id, id)` for composite tenant FKs; `INDEX(company_id, is_active)`. | Set `is_active=false` instead of deleting; an FK should prevent deleting a role used by a membership or invitation. |
| `permissions` | Shared, platform-wide permission catalog. `id`; `key VARCHAR(160)`; `description VARCHAR(255) NULL`; `group_name VARCHAR(80) NULL`; timestamps. | PK `id`; `UNIQUE(key)`; `INDEX(group_name)`. Permission keys are stable machine-readable names, for example `customers.view`. | No status is required; check role associations before removing an unused permission from code. |
| `role_permissions` | Relationship between a company role and a shared permission. `company_id`; `role_id`; `permission_id`; `created_at`. | Composite PK `(company_id, role_id, permission_id)`; composite FK `(company_id, role_id) → roles(company_id, id)`; FK `permission_id → permissions.id`; `INDEX(permission_id)`. | No soft delete; revoke a permission by deleting the join row. Record changes in a separate activity log. |
| `teams` | A company-owned team. `id`; `company_id`; `name VARCHAR(120)`; `slug VARCHAR(120)`; `is_active BOOLEAN DEFAULT true`; timestamps. | PK `id`; FK `company_id → companies.id`; `UNIQUE(company_id, slug)`; `UNIQUE(company_id, id)`; `INDEX(company_id, is_active)`. | An inactive team does not accept memberships; retain historical associations. |
| `team_members` | Many-to-many relationship between a team and a company membership. `company_id`; `team_id`; `membership_id`; `created_at`. | Composite PK `(company_id, team_id, membership_id)`; composite FKs `(company_id, team_id) → teams(company_id, id)` and `(company_id, membership_id) → company_memberships(company_id, id)`. | A membership may belong to multiple teams. A membership may join only a team with the same `company_id`. Retain the membership; remove the pivot row to leave a team. |
| `company_invitations` | Company invitation sent by email. `id`; `company_id`; `email VARCHAR(255)`; `role_id`; `invited_by_membership_id`; `token_hash CHAR(64)`; `expires_at TIMESTAMP`; `status VARCHAR(20) DEFAULT 'pending'`; `accepted_by_user_id BIGINT UNSIGNED NULL`; `accepted_at TIMESTAMP NULL`; `revoked_by_membership_id BIGINT UNSIGNED NULL`; `revoked_at TIMESTAMP NULL`; timestamps. | PK `id`; company FK; composite FK `(company_id, role_id) → roles(company_id,id)`; composite FKs `(company_id, invited_by_membership_id)` and `revoked_by` to memberships; accepted-user FK `users.id`; `UNIQUE(token_hash)`; `UNIQUE(company_id, pending_email)` using a generated nullable column to prevent duplicate pending invitations for the same email (the column is `NULL` for non-pending statuses); `INDEX(company_id, status, expires_at)`, `INDEX(company_id, email)`. | `pending`, `accepted`, `revoked`, `expired`. Store the 7-day lifetime in `expires_at`; recheck status and expiry at acceptance. Reject an invitation after its expiry timestamp even if a scheduled job has not yet updated its status. |
| `activity_logs` | Append-only log of company-scoped and platform-level security/business events. `id`; `company_id BIGINT UNSIGNED NULL`; `actor_user_id BIGINT UNSIGNED NULL`; `actor_membership_id BIGINT UNSIGNED NULL`; `action VARCHAR(120)`; `subject_type VARCHAR(160) NULL`; `subject_id BIGINT UNSIGNED NULL`; `metadata JSON NULL`; `ip_address VARCHAR(45) NULL`; `created_at TIMESTAMP`. | PK `id`; company FK to `companies.id` (`NULL` means a platform event); actor-user FK `users.id ON DELETE SET NULL`; composite actor-membership FK `(company_id, actor_membership_id) → company_memberships(company_id,id)` (`NULL` for a platform event); `INDEX(company_id, created_at)`, `INDEX(actor_user_id, created_at)`, `INDEX(subject_type, subject_id)`, `INDEX(action, created_at)`. | `company_id NULL` represents a platform event; a populated value represents a company event. No updates/deletes. Because `subject_type/id` is polymorphic, the subject FK is not enforced by the database; verify tenant consistency in the application when creating the log. |

`company_invitations.pending_email` is a separate nullable generated column: it returns the normalized `email` when `status='pending'`, and `NULL` for other statuses. In MySQL 8, `UNIQUE(company_id, pending_email)` prevents concurrent active invitations for the same email in one company and frees the slot for accepted/revoked/expired invitations. The expiry timestamp must still be checked to reject expired invitations; a periodic expiry job should also update the status.

### Platform plans and company subscription

| Table | Purpose and columns | PK, FK, unique constraints, and indexes | Status and deletion |
|---|---|---|---|
| `plans` | Shared platform plan catalog. `id`; `code VARCHAR(30)`; `name VARCHAR(80)`; `description VARCHAR(255) NULL`; `max_users INT UNSIGNED NULL`; `max_teams INT UNSIGNED NULL`; `max_customers INT UNSIGNED NULL`; `max_storage_bytes BIGINT UNSIGNED NULL`; `features JSON`; `is_active BOOLEAN DEFAULT true`; `sort_order SMALLINT UNSIGNED DEFAULT 0`; timestamps. | PK `id`; `UNIQUE(code)`; `INDEX(is_active, sort_order)`. Whether a `NULL` limit means unlimited is a product decision; this proposal treats it as unlimited. | Codes: `free`, `basic`, `pro`, `enterprise`. Deactivate a plan instead of deleting it; subscriptions reference plans. Pricing/currency and billing interval are deferred until a provider decision. |
| `subscriptions` | The company's current subscription state in the MVP (one row per company). `id`; `company_id`; `plan_id`; `status VARCHAR(20)`; `trial_ends_at TIMESTAMP NULL`; `current_period_starts_at TIMESTAMP NULL`; `current_period_ends_at TIMESTAMP NULL`; `cancel_at_period_end BOOLEAN DEFAULT false`; `canceled_at TIMESTAMP NULL`; timestamps. | PK `id`; FKs `company_id → companies.id`, `plan_id → plans.id`; `UNIQUE(company_id)`; `INDEX(plan_id, status)`, `INDEX(status, current_period_ends_at)`. | `trialing`, `active`, `past_due`, `canceled`, `expired`. The MVP does not store provider integration or billing history; record plan/status changes in the activity log. If subscription history is required, add a version/history model based on a separate decision. |

### Existing baseline tables, separate from the tenant design

At the time of the audit, migrations existed for `password_reset_tokens` and `sessions` alongside `users`; Laravel cache (`cache`, `cache_locks`) and queue (`jobs`, `job_batches`, `failed_jobs`) tables; and Sanctum `personal_access_tokens`. A bearer token is not required for the first-party SPA. The existence of the Sanctum migration does not mean the company tenant model is implemented.

## Initial membership and role provisioning

When a company is created, create its `Admin`, `Manager`, and `Employee` roles for that `company_id` within a transaction. These are not global `roles` rows; each company gets its own rows (`is_system_default=true`, stable `slug`). Provide the global `permissions` catalog through an idempotent, versioned seeder/release step. Copy the approved default permission mapping into `role_permissions` when creating each company. A company Admin can customize permissions; removing or stripping admin permissions from the last active Admin must be blocked. Each membership has one primary `role_id`; the MVP has no direct user permission overrides.

When an invitation is sent, an existing user may receive a pre-created membership with `invited` status; if the user does not exist, store only the invitation. In either case, acceptance creates/activates an `active` membership transactionally and idempotently. Revalidate at acceptance that the proposed role belongs to that company and is active.

## Secure invitation-token storage

Generate a cryptographically random, high-entropy token; send the plaintext token only in the email link and store only its SHA-256 hash in the database. At acceptance, hash the submitted token and compare it using a constant-time comparison. The token is single-use and valid for 7 days; it cannot be reused after revocation or acceptance. Normalize email addresses. Do not log tokens in URLs/queries or expose them in invitation API responses. Reject acceptance after `expires_at` even if the database `pending` status has not yet been updated.

## ERD

This ERD is the future model, not a description of current migrations. `BIGINT` is shorthand for `BIGINT UNSIGNED`. Composite FKs are specified in the table sections.

```mermaid
erDiagram
    USERS {
        BIGINT id PK
        VARCHAR name
        VARCHAR email UK
        VARCHAR status
        TIMESTAMP email_verified_at
    }
    COMPANIES {
        BIGINT id PK
        VARCHAR name
        VARCHAR slug UK
        VARCHAR status
        VARCHAR timezone
        TIMESTAMP deleted_at
    }
    COMPANY_MEMBERSHIPS {
        BIGINT id PK
        BIGINT company_id FK
        BIGINT user_id FK
        BIGINT role_id FK
        VARCHAR status
        TIMESTAMP joined_at
    }
    PLATFORM_ADMINS {
        BIGINT user_id PK, FK
        BIGINT granted_by_user_id FK
        VARCHAR status
        TIMESTAMP revoked_at
    }
    ROLES {
        BIGINT id PK
        BIGINT company_id FK
        VARCHAR name
        VARCHAR slug
        BOOLEAN is_system_default
        BOOLEAN is_active
    }
    PERMISSIONS {
        BIGINT id PK
        VARCHAR key UK
        VARCHAR description
        VARCHAR group_name
    }
    ROLE_PERMISSIONS {
        BIGINT company_id PK, FK
        BIGINT role_id PK, FK
        BIGINT permission_id PK, FK
    }
    TEAMS {
        BIGINT id PK
        BIGINT company_id FK
        VARCHAR name
        VARCHAR slug
        BOOLEAN is_active
    }
    TEAM_MEMBERS {
        BIGINT company_id PK, FK
        BIGINT team_id PK, FK
        BIGINT membership_id PK, FK
    }
    COMPANY_INVITATIONS {
        BIGINT id PK
        BIGINT company_id FK
        VARCHAR email
        BIGINT role_id FK
        BIGINT invited_by_membership_id FK
        CHAR token_hash UK
        TIMESTAMP expires_at
        VARCHAR status
        BIGINT accepted_by_user_id FK
    }
    PLANS {
        BIGINT id PK
        VARCHAR code UK
        VARCHAR name
        INT max_users
        INT max_teams
        INT max_customers
        JSON features
        BOOLEAN is_active
    }
    SUBSCRIPTIONS {
        BIGINT id PK
        BIGINT company_id FK, UK
        BIGINT plan_id FK
        VARCHAR status
        TIMESTAMP current_period_ends_at
    }
    ACTIVITY_LOGS {
        BIGINT id PK
        BIGINT company_id FK
        BIGINT actor_user_id FK
        BIGINT actor_membership_id FK
        VARCHAR action
        VARCHAR subject_type
        BIGINT subject_id
        JSON metadata
        TIMESTAMP created_at
    }

    USERS ||--o{ COMPANY_MEMBERSHIPS : has
    COMPANIES ||--o{ COMPANY_MEMBERSHIPS : includes
    COMPANIES ||--o{ ROLES : owns
    ROLES ||--o{ COMPANY_MEMBERSHIPS : assigned_as
    USERS ||--o| PLATFORM_ADMINS : may_be
    USERS ||--o{ PLATFORM_ADMINS : grants
    ROLES ||--o{ ROLE_PERMISSIONS : receives
    PERMISSIONS ||--o{ ROLE_PERMISSIONS : grants
    COMPANIES ||--o{ TEAMS : owns
    TEAMS ||--o{ TEAM_MEMBERS : includes
    COMPANY_MEMBERSHIPS ||--o{ TEAM_MEMBERS : joins
    COMPANIES ||--o{ COMPANY_INVITATIONS : issues
    ROLES ||--o{ COMPANY_INVITATIONS : proposes
    COMPANY_MEMBERSHIPS ||--o{ COMPANY_INVITATIONS : invites
    USERS o|--o{ COMPANY_INVITATIONS : accepts
    COMPANIES ||--o| SUBSCRIPTIONS : has_current
    PLANS ||--o{ SUBSCRIPTIONS : selected_by
    COMPANIES o|--o{ ACTIVITY_LOGS : scopes
    USERS o|--o{ ACTIVITY_LOGS : acts
    COMPANY_MEMBERSHIPS o|--o{ ACTIVITY_LOGS : acts_within
```

## MVP tables and later phases

- **Tenant/auth MVP core:** `users` (existing), `companies`, `company_memberships`, `platform_admins`, `roles`, `permissions`, `role_permissions`, and `company_invitations`. Add `teams`/`team_members` in the MVP if Employees/Teams management is in scope; otherwise defer them until that module begins.
- **Plans/billing MVP:** `plans` and `subscriptions` are needed only if plan entitlements are checked during onboarding; real payment-provider integration is outside this design.
- **Audit:** Creating `activity_logs` in the initial phase is recommended for platform-admin actions and role/invitation/membership changes.
- **Later CRM phases:** `customers`, `leads`, `deals`, `tasks`, `activities`, notifications, file attachments, and report snapshots. Retain `company_id` and tenant-aware FK/index rules in every tenant-owned table.
- `password_reset_tokens`, `sessions`, cache/jobs, and `personal_access_tokens` are existing Laravel/Sanctum infrastructure tables; they do not replace the company model.

## Open questions

1. Should `users.email` remain globally unique? This design assumes yes; email verification and the invitation flow for existing accounts must be confirmed.
2. Do platform admins need multiple privilege levels? This proposal defines an active/revoked boundary in `platform_admins` but does not invent a platform permission catalog.
3. Free-plan limits and package pricing/currency have not been defined.
4. Subscription history, invoices, and payment events should be designed separately once a provider is selected.
5. Retention periods for company soft deletion, export, and permanent deletion require legal/product decisions.
