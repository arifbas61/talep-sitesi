import { sql } from "drizzle-orm";
import {
  index,
  integer,
  primaryKey,
  real,
  sqliteTable,
  text,
  uniqueIndex,
} from "drizzle-orm/sqlite-core";

const id = () => text("id").primaryKey();
const createdAt = () =>
  integer("created_at", { mode: "timestamp" })
    .notNull()
    .default(sql`(unixepoch())`);

/* ---------- Kullanıcılar ve oturumlar ---------- */

export const users = sqliteTable("users", {
  id: id(),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash"),
  name: text("name").notNull(),
  phone: text("phone"),
  role: text("role", { enum: ["user", "admin"] }).notNull().default("user"),
  // Hesap türü: talep sahibi (müşteri) veya hizmet veren firma.
  accountType: text("account_type", { enum: ["customer", "company"] }).notNull().default("customer"),
  lastLoginAt: integer("last_login_at", { mode: "timestamp" }),
  emailVerified: integer("email_verified", { mode: "boolean" }).notNull().default(false),
  kvkkAcceptedAt: integer("kvkk_accepted_at", { mode: "timestamp" }),
  marketingConsent: integer("marketing_consent", { mode: "boolean" }).notNull().default(false),
  status: text("status", { enum: ["active", "suspended", "deleted"] }).notNull().default("active"),
  createdAt: createdAt(),
});

/** Google gibi dış hesaplarla giriş: bir kullanıcıya bağlı sağlayıcı hesapları. */
export const oauthAccounts = sqliteTable(
  "oauth_accounts",
  {
    provider: text("provider").notNull(),
    providerUserId: text("provider_user_id").notNull(),
    userId: text("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
    createdAt: createdAt(),
  },
  (t) => [primaryKey({ columns: [t.provider, t.providerUserId] }), index("oauth_user_idx").on(t.userId)],
);

export const sessions = sqliteTable(
  "sessions",
  {
    id: id(),
    userId: text("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
    expiresAt: integer("expires_at", { mode: "timestamp" }).notNull(),
    ip: text("ip"),
    userAgent: text("user_agent"),
    createdAt: createdAt(),
  },
  (t) => [index("sessions_user_idx").on(t.userId)],
);

export const verificationTokens = sqliteTable("verification_tokens", {
  id: id(),
  userId: text("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  purpose: text("purpose", { enum: ["email_verify", "password_reset"] }).notNull(),
  tokenHash: text("token_hash").notNull().unique(),
  expiresAt: integer("expires_at", { mode: "timestamp" }).notNull(),
  usedAt: integer("used_at", { mode: "timestamp" }),
});

// Giriş ve şifre sıfırlama denemeleri (kaba kuvvet koruması).
export const authAttempts = sqliteTable(
  "auth_attempts",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    key: text("key").notNull(), // "login:e-posta" veya "ip:..." gibi
    createdAt: createdAt(),
  },
  (t) => [index("auth_attempts_key_idx").on(t.key, t.createdAt)],
);

/* ---------- Sektör ve hizmet ağacı ---------- */

export const sectors = sqliteTable("sectors", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
  icon: text("icon").notNull().default("•"),
  description: text("description"),
  sort: integer("sort").notNull().default(0),
  active: integer("active", { mode: "boolean" }).notNull().default(true),
});

export const services = sqliteTable(
  "services",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    sectorId: integer("sector_id").notNull().references(() => sectors.id),
    name: text("name").notNull(),
    slug: text("slug").notNull().unique(),
    description: text("description"),
    sort: integer("sort").notNull().default(0),
    active: integer("active", { mode: "boolean" }).notNull().default(true),
  },
  (t) => [index("services_sector_idx").on(t.sectorId)],
);

export const serviceFields = sqliteTable("service_fields", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  serviceId: integer("service_id").notNull().references(() => services.id, { onDelete: "cascade" }),
  label: text("label").notNull(),
  type: text("type", { enum: ["text", "textarea", "number", "select", "date", "checkbox"] }).notNull(),
  optionsJson: text("options_json"),
  required: integer("required", { mode: "boolean" }).notNull().default(false),
  sort: integer("sort").notNull().default(0),
});

/* ---------- Konum ---------- */

export const cities = sqliteTable("cities", {
  id: integer("id").primaryKey(), // plaka kodu
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
});

export const districts = sqliteTable(
  "districts",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    cityId: integer("city_id").notNull().references(() => cities.id),
    name: text("name").notNull(),
  },
  (t) => [index("districts_city_idx").on(t.cityId)],
);

/* ---------- Firmalar ---------- */

export const companies = sqliteTable("companies", {
  id: id(),
  ownerUserId: text("owner_user_id").notNull().unique().references(() => users.id),
  title: text("title").notNull(),
  slug: text("slug").notNull().unique(),
  // business: vergi levhalı firma, individual: bireysel usta (vergi levhası gerekmez)
  kind: text("kind", { enum: ["business", "individual"] }).notNull().default("business"),
  taxNo: text("tax_no").notNull(),
  taxOffice: text("tax_office").notNull(),
  logoKey: text("logo_key"),
  about: text("about"),
  phone: text("phone"),
  website: text("website"),
  cityId: integer("city_id").references(() => cities.id),
  address: text("address"),
  foundedYear: integer("founded_year"),
  // draft: profil dolduruluyor, pending: onay bekliyor
  status: text("status", { enum: ["draft", "pending", "approved", "rejected", "suspended"] }).notNull().default("pending"),
  rejectReason: text("reject_reason"),
  submittedAt: integer("submitted_at", { mode: "timestamp" }),
  reviewedAt: integer("reviewed_at", { mode: "timestamp" }),
  ratingAvg: real("rating_avg").notNull().default(0),
  ratingCount: integer("rating_count").notNull().default(0),
  createdAt: createdAt(),
});

export const companyDocuments = sqliteTable("company_documents", {
  id: id(),
  companyId: text("company_id").notNull().references(() => companies.id, { onDelete: "cascade" }),
  type: text("type", { enum: ["tax_certificate", "activity_certificate", "signature_circular", "other"] }).notNull(),
  fileKey: text("file_key").notNull(),
  status: text("status", { enum: ["pending", "approved", "rejected"] }).notNull().default("pending"),
  createdAt: createdAt(),
});

export const companyServices = sqliteTable(
  "company_services",
  {
    companyId: text("company_id").notNull().references(() => companies.id, { onDelete: "cascade" }),
    serviceId: integer("service_id").notNull().references(() => services.id),
  },
  (t) => [primaryKey({ columns: [t.companyId, t.serviceId] }), index("company_services_service_idx").on(t.serviceId)],
);

export const companyRegions = sqliteTable(
  "company_regions",
  {
    companyId: text("company_id").notNull().references(() => companies.id, { onDelete: "cascade" }),
    cityId: integer("city_id").notNull().references(() => cities.id),
  },
  (t) => [primaryKey({ columns: [t.companyId, t.cityId] }), index("company_regions_city_idx").on(t.cityId)],
);

export const companyGallery = sqliteTable("company_gallery", {
  id: id(),
  companyId: text("company_id").notNull().references(() => companies.id, { onDelete: "cascade" }),
  fileKey: text("file_key").notNull(),
  caption: text("caption"),
  sort: integer("sort").notNull().default(0),
});

/* ---------- Talepler ---------- */

export const requests = sqliteTable(
  "requests",
  {
    id: id(),
    userId: text("user_id").notNull().references(() => users.id),
    serviceId: integer("service_id").notNull().references(() => services.id),
    title: text("title").notNull(),
    description: text("description").notNull(),
    cityId: integer("city_id").notNull().references(() => cities.id),
    districtId: integer("district_id").references(() => districts.id),
    budgetMin: integer("budget_min"),
    budgetMax: integer("budget_max"),
    neededDate: text("needed_date"),
    deadlineAt: integer("deadline_at", { mode: "timestamp" }).notNull(),
    status: text("status", {
      enum: ["draft", "pending_review", "open", "accepted", "completed", "cancelled", "expired", "rejected"],
    })
      .notNull()
      .default("open"),
    answersJson: text("answers_json"),
    acceptedOfferId: text("accepted_offer_id"),
    viewCount: integer("view_count").notNull().default(0),
    offerCount: integer("offer_count").notNull().default(0),
    // 24 saatte teklif gelmeyen talep: yöneticiye haber verildiği an ve elle takibin bittiği an
    // Müşteri bir firmanın sayfasından "Teklif iste" dediyse o firma (bölgesi uymasa da talebi görür).
    preferredCompanyId: text("preferred_company_id"),
    staleNotifiedAt: integer("stale_notified_at", { mode: "timestamp" }),
    followupDoneAt: integer("followup_done_at", { mode: "timestamp" }),
    followupNote: text("followup_note"),
    createdAt: createdAt(),
  },
  (t) => [
    index("requests_service_status_idx").on(t.serviceId, t.status),
    index("requests_city_idx").on(t.cityId),
    index("requests_user_idx").on(t.userId),
  ],
);

export const requestFiles = sqliteTable("request_files", {
  id: id(),
  requestId: text("request_id").notNull().references(() => requests.id, { onDelete: "cascade" }),
  fileKey: text("file_key").notNull(),
  name: text("name").notNull(),
  size: integer("size").notNull(),
  mime: text("mime").notNull(),
});

/* ---------- Teklifler ---------- */

export const offers = sqliteTable(
  "offers",
  {
    id: id(),
    requestId: text("request_id").notNull().references(() => requests.id, { onDelete: "cascade" }),
    companyId: text("company_id").notNull().references(() => companies.id),
    price: integer("price").notNull(), // kuruş
    currency: text("currency").notNull().default("TRY"),
    vatIncluded: integer("vat_included", { mode: "boolean" }).notNull().default(true),
    deliveryDays: integer("delivery_days"),
    message: text("message").notNull(),
    fileKey: text("file_key"),
    validUntil: integer("valid_until", { mode: "timestamp" }),
    status: text("status", { enum: ["active", "withdrawn", "accepted", "rejected"] }).notNull().default("active"),
    createdAt: createdAt(),
    updatedAt: integer("updated_at", { mode: "timestamp" }),
  },
  (t) => [
    uniqueIndex("offers_request_company_uq").on(t.requestId, t.companyId),
    index("offers_company_idx").on(t.companyId),
  ],
);

/* ---------- Mesajlar, bildirimler, değerlendirmeler ---------- */

export const messages = sqliteTable(
  "messages",
  {
    id: id(),
    requestId: text("request_id").notNull().references(() => requests.id, { onDelete: "cascade" }),
    companyId: text("company_id").notNull().references(() => companies.id),
    senderUserId: text("sender_user_id").notNull().references(() => users.id),
    body: text("body").notNull(),
    fileKey: text("file_key"),
    readAt: integer("read_at", { mode: "timestamp" }),
    createdAt: createdAt(),
  },
  (t) => [index("messages_thread_idx").on(t.requestId, t.companyId)],
);

export const notifications = sqliteTable(
  "notifications",
  {
    id: id(),
    userId: text("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
    type: text("type").notNull(),
    payloadJson: text("payload_json").notNull(),
    readAt: integer("read_at", { mode: "timestamp" }),
    createdAt: createdAt(),
  },
  (t) => [index("notifications_user_idx").on(t.userId, t.readAt)],
);

export const reviews = sqliteTable("reviews", {
  id: id(),
  requestId: text("request_id").notNull().unique().references(() => requests.id),
  companyId: text("company_id").notNull().references(() => companies.id),
  userId: text("user_id").notNull().references(() => users.id),
  rating: integer("rating").notNull(),
  comment: text("comment"),
  reply: text("reply"),
  status: text("status", { enum: ["published", "hidden"] }).notNull().default("published"),
  createdAt: createdAt(),
});

/* ---------- Moderasyon ---------- */

export const reports = sqliteTable("reports", {
  id: id(),
  reporterUserId: text("reporter_user_id").notNull().references(() => users.id),
  targetType: text("target_type", { enum: ["request", "offer", "message", "review", "company", "user"] }).notNull(),
  targetId: text("target_id").notNull(),
  reason: text("reason").notNull(),
  status: text("status", { enum: ["open", "resolved", "dismissed"] }).notNull().default("open"),
  createdAt: createdAt(),
});

export const auditLogs = sqliteTable("audit_logs", {
  id: id(),
  actorUserId: text("actor_user_id").references(() => users.id),
  action: text("action").notNull(),
  targetType: text("target_type").notNull(),
  targetId: text("target_id").notNull(),
  detailJson: text("detail_json"),
  createdAt: createdAt(),
});

/* ---------- Firma davet takibi (yönetici) ---------- */

export const outreachLeads = sqliteTable(
  "outreach_leads",
  {
    id: id(),
    name: text("name").notNull(),
    phone: text("phone"),
    serviceText: text("service_text").notNull(),
    cityText: text("city_text").notNull(),
    source: text("source"),
    status: text("status", { enum: ["new", "contacted", "replied", "registered", "declined"] }).notNull().default("new"),
    note: text("note"),
    createdAt: createdAt(),
    updatedAt: integer("updated_at", { mode: "timestamp" }).notNull().default(sql`(unixepoch())`),
  },
  (t) => [index("outreach_status_idx").on(t.status)],
);

/* ---------- Kullanıcı testi geri bildirimleri ---------- */

export const testFeedback = sqliteTable("test_feedback", {
  id: id(),
  role: text("role", { enum: ["customer", "company"] }).notNull(),
  nickname: text("nickname"),
  ease: integer("ease").notNull(),
  hardest: text("hardest"),
  unclear: text("unclear"),
  wouldUse: text("would_use", { enum: ["yes", "maybe", "no"] }).notNull(),
  wouldUseWhy: text("would_use_why"),
  trust: text("trust"),
  missing: text("missing"),
  payRange: text("pay_range"),
  nps: integer("nps").notNull(),
  device: text("device"),
  createdAt: createdAt(),
});

/* ---------- Anlık (telefon) bildirimi ---------- */

/** Bir cihazın bildirim aboneliği. Oturuma bağlı: çıkış yapılınca kendiliğinden silinir. */
export const pushSubscriptions = sqliteTable(
  "push_subscriptions",
  {
    endpoint: text("endpoint").primaryKey(),
    sessionId: text("session_id").notNull().references(() => sessions.id, { onDelete: "cascade" }),
    p256dh: text("p256dh").notNull(),
    auth: text("auth").notNull(),
    createdAt: createdAt(),
  },
  (t) => [index("push_session_idx").on(t.sessionId)],
);

/** Uygulamanın kendi ürettiği anahtarlar (ör. bildirim imzalama anahtarı). */
export const appKeys = sqliteTable("app_keys", {
  name: text("name").primaryKey(),
  value: text("value").notNull(),
});
