# MediConnect — Planned Backend & Database Architecture

This frontend prototype isolates all data access inside `src/services/api.ts` (`DEMO_MODE = true`) so a production **Node.js + Express.js + PostgreSQL** backend can be integrated cleanly without rebuilding UI components.

## 1. Relational Database Schema (PostgreSQL)

Every pharmacy-owned table carries a foreign key `pharmacy_id` to enforce strict tenant isolation at both query and authorization levels.

- `users`: `id`, `email` (unique), `password_hash` (Argon2/bcrypt), `name`, `role` (`customer` | `owner` | `admin`), `pharmacy_id` (nullable FK), `created_at`
- `subscription_plans`: `id` (`basic` | `premium` | `pro`), `name`, `price_monthly`, `price_annual`, `capabilities_json`, `limits_json`
- `pharmacies`: `id`, `slug` (unique), `subdomain`, `name`, `tagline`, `description`, `address`, `area`, `city`, `state`, `pin_code`, `lat`, `lng`, `phone`, `whatsapp`, `email`, `opening_hours`, `is_open_24x7`, `owner_id` (FK), `plan_id` (FK), `verification_status` (`pending` | `approved` | `rejected` | `suspended`), `rejection_reason`, `verified_at`, `created_at`, `updated_at`
- `pharmacy_licences`: `id`, `pharmacy_id` (FK), `drug_licence_number`, `licence_holder_name`, `licence_type`, `valid_until`, `document_storage_key` (private bucket)
- `pharmacists`: `id`, `pharmacy_id` (FK), `full_name`, `registration_number`, `state_council`, `qualification`, `experience_years`, `photo_storage_key`, `certificate_storage_key`
- `pharmacy_subscriptions`: `id`, `pharmacy_id` (FK), `plan_id` (FK), `billing_cycle`, `status`, `started_at`, `renews_at`
- `medicine_categories`: `id`, `name`, `slug`, `description`
- `medicines` / `inventory`: `id`, `pharmacy_id` (FK), `name`, `brand`, `generic_name`, `category_id` (FK), `strength`, `dosage_form`, `pack_size`, `description`, `price`, `stock_quantity`, `low_stock_threshold`, `stock_status`, `prescription_required`, `is_featured`, `last_updated`
- `qr_codes`: `id`, `pharmacy_id` (FK, unique), `target_url`, `scans`, `created_at`
- `staff_accounts`: `id`, `pharmacy_id` (FK), `user_id` (FK), `role`, `status`, `created_at`
- `verification_audit_logs`: `id`, `pharmacy_id` (FK), `action`, `previous_status`, `new_status`, `performed_by_user_id` (FK), `reason`, `created_at`

## 2. REST API Endpoint Mapping

### Public Central Discovery (strictly `verification_status = 'approved'`)
- `GET /api/public/pharmacies?q=&city=&pin=&lat=&lng=&open24x7=`
- `GET /api/public/medicines?q=&category=&city=&rx=&inStock=`
- `GET /api/public/tenants/:slug` (resolves storefront theme, public profile, safe pharmacist summary & catalogue; never exposes licence document keys)
- `POST /api/public/tenants/:slug/events` (`view` | `search` | `call` | `whatsapp` | `qr_scan`)
- `POST /api/public/contact`

### Auth & Onboarding
- `POST /api/auth/register-pharmacy` (multipart upload to private cloud storage + creates `pending` pharmacy)
- `POST /api/auth/login` (HttpOnly Secure SameSite cookies / short-lived JWT + refresh token)
- `POST /api/auth/logout`

### Pharmacy Owner (RBAC + Tenant Ownership Middleware: `req.user.pharmacyId === req.params.pharmacyId`)
- `GET /api/owner/pharmacies/:pharmacyId`
- `PATCH /api/owner/pharmacies/:pharmacyId/profile`
- `POST /api/owner/pharmacies/:pharmacyId/medicines`
- `PATCH /api/owner/pharmacies/:pharmacyId/medicines/:medicineId`
- `DELETE /api/owner/pharmacies/:pharmacyId/medicines/:medicineId`
- `POST /api/owner/pharmacies/:pharmacyId/medicines/bulk` (Pro plan check)
- `POST /api/owner/pharmacies/:pharmacyId/subscription`
- `POST /api/owner/pharmacies/:pharmacyId/staff` (Pro plan check)

### Admin Verification (RBAC: `req.user.role === 'admin'`)
- `GET /api/admin/pharmacies?status=&plan=&q=`
- `GET /api/admin/pharmacies/:pharmacyId/documents` (returns short-lived signed URLs from private object storage)
- `POST /api/admin/pharmacies/:pharmacyId/verify` (`approved` | `rejected` | `suspended` + mandatory `reason` for rejections; writes immutable audit log)
- `GET /api/admin/audit-logs`

## 3. Wildcard Subdomain Deployment
- Configure DNS `*.mediconnect.in` → reverse proxy (Nginx / Cloudflare / Caddy).
- Forward `Host` header to the single React SPA deployment.
- `resolveSubdomainSlug()` resolves tenant context automatically; API calls also enforce tenant isolation server-side.
