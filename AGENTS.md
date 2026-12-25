read .agents/

# Database Schema
```prisma 
generator client {
  provider = "prisma-client"
  output   = "../src/generated/prisma"
}

datasource db {
  provider = "postgresql"
}

// ══════════════════════════════════════════════════
// ENUMS
// ══════════════════════════════════════════════════

enum UserRole {
  USER
  ADMIN
}

enum SubscriptionStatus {
  PENDING_PAYMENT  // created, waiting for first payment
  ACTIVE           // paying normally
  PAST_DUE         // missed a payment, in grace period
  PAUSED           // temporarily stopped
  COMPLETED        // paid all months
  CANCELLED        // user/admin cancelled
}

enum PaymentStatus {
  PENDING          // submitted, waiting on links.et
  VERIFIED         // links.et confirmed it, paid to the right account, right amount only save verified paymentfor fail displayerrorin the ui
  FAILED
}
enum PaymentMethod {
  TELEBIRR
  CASH
}

// receipt.source has ~19 values today (telebirr-html, cbe-pdf, boa-json...)
// and links.et adds banks over time, so this is a plain string on Payment
// rather than an enum you'd have to migrate every time they add one.

enum AmountCheckResult {
  EXACT
  OVER
  UNDER
}

enum NotificationType {
  BILLING_REMINDER
  PAYMENT_DUE
  PAYMENT_VERIFIED
  PAYMENT_FAILED
  SUBSCRIPTION_STARTED
  SUBSCRIPTION_COMPLETED
  ANNOUNCEMENT
}

enum NotificationStatus {
  PENDING
  SENT
  FAILED
}

enum InstallmentStatus {
  PENDING        // month not yet paid
  PAID           // fully paid
  PARTIALLY_PAID // paid less than expected
  OVERDUE        // past grace period
}

// ══════════════════════════════════════════════════
// USER
// ══════════════════════════════════════════════════

model User {
  id            String    @id
  name          String
  email         String?
  emailVerified Boolean   @default(false)
  image         String?
  
  telegramId String? @unique
  username   String? @unique
  phone      String? @unique

  role       UserRole @default(USER)

  subscriptions  Subscription[]
  payments       Payment[]
  notifications  Notification[]
  sessions      Session[]
  accounts      Account[]

  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  @@unique([email])
  @@map("user")
}


model Session {
  id        String   @id
  expiresAt DateTime
  token     String
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
  ipAddress String?
  userAgent String?
  userId    String
  user      User     @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@unique([token])
  @@index([userId])
  @@map("session")
}

model Account {
  id                    String    @id
  accountId             String
  providerId            String
  userId                String
  user                  User      @relation(fields: [userId], references: [id], onDelete: Cascade)
  accessToken           String?
  refreshToken          String?
  idToken               String?
  accessTokenExpiresAt  DateTime?
  refreshTokenExpiresAt DateTime?
  scope                 String?
  password              String?
  createdAt             DateTime  @default(now())
  updatedAt             DateTime  @updatedAt

  @@index([userId])
  @@map("account")
}

model Verification {
  id         String   @id
  identifier String
  value      String
  expiresAt  DateTime
  createdAt  DateTime @default(now())
  updatedAt  DateTime @updatedAt

  @@index([identifier])
  @@map("verification")
}

// ══════════════════════════════════════════════════
// APARTMENT CATALOGUE
// ══════════════════════════════════════════════════

// Mini / Meta / Medium / Mega
model Apartment {
  id          String  @id @default(cuid())
  code        String  @unique  // "mini", "meta", "medium", "mega"
  name        String              // "Mini Apartment"
  sizeSqm     Int?                // 30, 60, 90, 120
  description String?
  imageUrl    String?
  sortOrder   Int     @default(0)
  isActive    Boolean @default(true)

  plans       Plan[]

  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  @@map("apartment")
}

// One purchasable option: apartment + term + price
// e.g. "Mini · 30 years · 10,000/month"
model Plan {
  id           String @id @default(cuid())
  apartmentId  String
  apartment    Apartment @relation(fields: [apartmentId], references: [id], onDelete: Cascade)

  label        String     // "Mini · 30 Years"
  termMonths   Int        // 60, 120, 180, 360
  monthlyPrice Decimal    @db.Decimal(14, 2)  // 10,000.00
  totalPrice   Decimal    @db.Decimal(14, 2)  // 3,600,000.00

  isActive     Boolean @default(true)

  subscriptions Subscription[]

  @@unique([apartmentId, termMonths])
  @@index([apartmentId, isActive])

  @@map("plan")
}

// ══════════════════════════════════════════════════
// SUBSCRIPTION
// ══════════════════════════════════════════════════

model Subscription {
  id     String @id @default(cuid())
  userId String
  user   User   @relation(fields: [userId], references: [id], onDelete: Cascade)

  planId String
  plan   Plan   @relation(fields: [planId], references: [id])

  status SubscriptionStatus @default(PENDING_PAYMENT)

  // ── Price snapshot ──
  // Copied from Plan at signup time.
  // If admin changes plan price later, existing users are NOT affected.
  monthlyPrice Decimal   @db.Decimal(14, 2)
  totalPrice   Decimal   @db.Decimal(14, 2)
  termMonths   Int

  // ── Key dates ──
  startedAt          DateTime?  // when first payment verified
  expiresAt          DateTime?  // startedAt + termMonths
  nextPaymentDueAt   DateTime?  // 1st of next month
  cancelledAt        DateTime?

  // ── Progress tracking ──
  monthsPaid      Int @default(0)
  monthsRemaining Int                // derived: termMonths - monthsPaid

  // ── Grace period ──
  gracePeriodDays Int @default(7)

  installments  Installment[]
  payments      Payment[]
  notifications Notification[]

  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  @@index([userId, status])
  @@index([status, nextPaymentDueAt])

  @@map("subscription")
}

// ══════════════════════════════════════════════════
// INSTALLMENTS (Monthly Billing Periods)
// ══════════════════════════════════════════════════

// Each subscription has N installments (one per month).
// This lets you query "who hasn't paid January 2027?"
model Installment {
  id             String @id @default(cuid())
  subscriptionId String
  subscription   Subscription @relation(fields: [subscriptionId], references: [id], onDelete: Cascade)

  installmentNumber Int   // 1, 2, 3, ... 360

  // Billing period
  periodStart DateTime     // e.g. 2027-01-01
  periodEnd   DateTime     // e.g. 2027-01-31
  dueDate     DateTime     // e.g. 2027-01-05

  amountDue   Decimal @db.Decimal(14, 2)
  amountPaid  Decimal @default(0) @db.Decimal(14, 2)

  status InstallmentStatus @default(PENDING)

  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  // One installment per subscription per month
  @@unique([subscriptionId, installmentNumber])
  @@unique([subscriptionId, periodStart])
  @@index([dueDate, status])

  @@map("installment")
}

// ══════════════════════════════════════════════════
// PAYMENTS
// ══════════════════════════════════════════════════

model Payment {
  id             String @id @default(cuid())
  userId         String
  user           User   @relation(fields: [userId], references: [id], onDelete: Cascade)

  subscriptionId String
  subscription   Subscription @relation(fields: [subscriptionId], references: [id], onDelete: Cascade)

  installmentId  String?
  installment    Installment? @relation(fields: [installmentId], references: [id])

  // ── What this payment is expected to satisfy ──
  // Copied from the installment/subscription at submission time, so a later
  // price change never affects what this specific payment was checked against.
  amount Decimal @db.Decimal(14, 2)

// The upstream URL links.et actually fetched. This is the real anti-duplication
  // key: two differently-formatted pastes of the same receipt resolve to the
  // same resolvedUrl, which receiptUrl alone would not catch.
  resolvedUrl String? @unique
  method      PaymentMethod @default(TELEBIRR)
  receiptUrl String @unique

  status        PaymentStatus @default(PENDING)
  failureReason String?       // links.et's error.message, or your own "duplicate"/"mismatch" reason

  
  // Exactly what you sent to links.et and what it returned — for audits and disputes.
  responsePayload Json?


  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  @@index([userId, status])
  @@index([subscriptionId, status])
  @@index([status, createdAt])

  @@map("payment")
}

// ══════════════════════════════════════════════════
// NOTIFICATIONS
// ══════════════════════════════════════════════════

model Notification {
  id     String @id @default(cuid())
  userId String
  user   User   @relation(fields: [userId], references: [id], onDelete: Cascade)

  subscriptionId String?
  subscription   Subscription? @relation(fields: [subscriptionId], references: [id], onDelete: SetNull)

  paymentId String?
  payment   Payment? @relation(fields: [paymentId], references: [id], onDelete: SetNull)

  type    NotificationType
  status  NotificationStatus  @default(PENDING)

  title   String
  message String

  scheduledFor  DateTime?  // for cron jobs to pick up
  sentAt        DateTime?
  readAt        DateTime?
  failedAt      DateTime?
  failureReason String?

  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  @@index([userId, status])
  @@index([status, scheduledFor])

  @@map("notification")
}

```
# Teck Stack 
```json
{
  "name": "nextjs",
  "version": "0.1.0",
  "private": true,
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "lint": "eslint",
    "postinstall": "prisma generate"
  },
  "dependencies": {
    "@base-ui/react": "^1.8.0",
    "@prisma/adapter-pg": "^7.10.0",
    "@prisma/client": "^7.10.0",
    "@tabler/icons-react": "^3.46.0",
    "@vercel/blob": "^2.9.0",
    "better-auth": "^1.6.35",
    "better-auth-telegram": "^2.0.0",
    "class-variance-authority": "^0.7.1",
    "cn": "^0.2.6",
    "dotenv": "^17.4.2",
    "embla-carousel-react": "^8.6.0",
    "grammy": "^1.46.0",
    "motion": "^13.2.0",
    "next": "16.3.5",
    "next-themes": "^0.4.6",
    "pg": "^8.23.0",
    "react": "19.2.8",
    "react-dom": "19.2.8",
    "recharts": "^3.11.1",
    "shadcn": "^4.21.0",
    "tw-animate-css": "^1.4.0",
    "zod": "^4.6.5"
  },
  "devDependencies": {
    "@tailwindcss/postcss": "^4",
    "@types/node": "^20",
    "@types/pg": "^8.23.1",
    "@types/react": "^19",
    "@types/react-dom": "^19",
    "babel-plugin-react-compiler": "1.0.0",
    "eslint": "^9",
    "eslint-config-next": "16.3.5",
    "prisma": "^7.10.0",
    "tailwindcss": "^4",
    "tsx": "^4.23.13",
    "typescript": "^5"
  }
}
```
# Styling and design 
- use those css and tailwindcss variables while creating and Styling Reactjs components and layout
```css
@import "tailwindcss";
@import "tw-animate-css";
@import "shadcn/tailwind.css";

@custom-variant dark (&:is(.dark *));

@theme inline {
  --color-background: var(--background);
  --color-foreground: var(--foreground);
  --font-sans: var(--font-sans);
  --font-mono: var(--font-geist-mono);
  --font-heading: var(--font-sans);
  --color-sidebar-ring: var(--sidebar-ring);
  --color-sidebar-border: var(--sidebar-border);
  --color-sidebar-accent-foreground: var(--sidebar-accent-foreground);
  --color-sidebar-accent: var(--sidebar-accent);
  --color-sidebar-primary-foreground: var(--sidebar-primary-foreground);
  --color-sidebar-primary: var(--sidebar-primary);
  --color-sidebar-foreground: var(--sidebar-foreground);
  --color-sidebar: var(--sidebar);
  --color-chart-5: var(--chart-5);
  --color-chart-4: var(--chart-4);
  --color-chart-3: var(--chart-3);
  --color-chart-2: var(--chart-2);
  --color-chart-1: var(--chart-1);
  --color-ring: var(--ring);
  --color-input: var(--input);
  --color-border: var(--border);
  --color-destructive: var(--destructive);
  --color-accent-foreground: var(--accent-foreground);
  --color-accent: var(--accent);
  --color-muted-foreground: var(--muted-foreground);
  --color-muted: var(--muted);
  --color-secondary-foreground: var(--secondary-foreground);
  --color-secondary: var(--secondary);
  --color-primary-foreground: var(--primary-foreground);
  --color-primary: var(--primary);
  --color-popover-foreground: var(--popover-foreground);
  --color-popover: var(--popover);
  --color-card-foreground: var(--card-foreground);
  --color-card: var(--card);
  --radius-sm: calc(var(--radius) * 0.6);
  --radius-md: calc(var(--radius) * 0.8);
  --radius-lg: var(--radius);
  --radius-xl: calc(var(--radius) * 1.4);
  --radius-2xl: calc(var(--radius) * 1.8);
  --radius-3xl: calc(var(--radius) * 2.2);
  --radius-4xl: calc(var(--radius) * 2.6);
}

:root {
  --background: oklch(1 0 0);
  --foreground: oklch(0.145 0 0);
  --card: oklch(1 0 0);
  --card-foreground: oklch(0.145 0 0);
  --popover: oklch(1 0 0);
  --popover-foreground: oklch(0.145 0 0);
  --primary: oklch(0.205 0 0);
  --primary-foreground: oklch(0.985 0 0);
  --secondary: oklch(0.97 0 0);
  --secondary-foreground: oklch(0.205 0 0);
  --muted: oklch(0.97 0 0);
  --muted-foreground: oklch(0.556 0 0);
  --accent: oklch(0.97 0 0);
  --accent-foreground: oklch(0.205 0 0);
  --destructive: oklch(0.577 0.245 27.325);
  --border: oklch(0.922 0 0);
  --input: oklch(0.922 0 0);
  --ring: oklch(0.708 0 0);
  --chart-1: oklch(0.87 0 0);
  --chart-2: oklch(0.556 0 0);
  --chart-3: oklch(0.439 0 0);
  --chart-4: oklch(0.371 0 0);
  --chart-5: oklch(0.269 0 0);
  --radius: 0.625rem;
  --sidebar: oklch(0.985 0 0);
  --sidebar-foreground: oklch(0.145 0 0);
  --sidebar-primary: oklch(0.205 0 0);
  --sidebar-primary-foreground: oklch(0.985 0 0);
  --sidebar-accent: oklch(0.97 0 0);
  --sidebar-accent-foreground: oklch(0.205 0 0);
  --sidebar-border: oklch(0.922 0 0);
  --sidebar-ring: oklch(0.708 0 0);
}

.dark {
  --background: oklch(0.145 0 0);
  --foreground: oklch(0.985 0 0);
  --card: oklch(0.205 0 0);
  --card-foreground: oklch(0.985 0 0);
  --popover: oklch(0.205 0 0);
  --popover-foreground: oklch(0.985 0 0);
  --primary: oklch(0.922 0 0);
  --primary-foreground: oklch(0.205 0 0);
  --secondary: oklch(0.269 0 0);
  --secondary-foreground: oklch(0.985 0 0);
  --muted: oklch(0.269 0 0);
  --muted-foreground: oklch(0.708 0 0);
  --accent: oklch(0.269 0 0);
  --accent-foreground: oklch(0.985 0 0);
  --destructive: oklch(0.704 0.191 22.216);
  --border: oklch(1 0 0 / 10%);
  --input: oklch(1 0 0 / 15%);
  --ring: oklch(0.556 0 0);
  --chart-1: oklch(0.87 0 0);
  --chart-2: oklch(0.556 0 0);
  --chart-3: oklch(0.439 0 0);
  --chart-4: oklch(0.371 0 0);
  --chart-5: oklch(0.269 0 0);
  --sidebar: oklch(0.205 0 0);
  --sidebar-foreground: oklch(0.985 0 0);
  --sidebar-primary: oklch(0.488 0.243 264.376);
  --sidebar-primary-foreground: oklch(0.985 0 0);
  --sidebar-accent: oklch(0.269 0 0);
  --sidebar-accent-foreground: oklch(0.985 0 0);
  --sidebar-border: oklch(1 0 0 / 10%);
  --sidebar-ring: oklch(0.556 0 0);
}

@layer base {
  * {
    @apply border-border outline-ring/50;
  }
  body {
    @apply bg-background text-foreground;
  }
  html {
    @apply font-sans;
  }
}
```
# File/Folder structure 
```txt
```
Before writing any code, read and verify the latest official documentation for the technologies being used.

Use the official documentation as your primary reference. Follow the recommended patterns, APIs, best practices, and avoid deprecated methods. Do not guess implementations.

Documentation:

- Next.js: https://nextjs.org/docs
- React: https://react.dev/learn
- Prisma ORM: https://www.prisma.io/docs
- PostgreSQL: https://www.postgresql.org/docs/
- Zod: https://zod.dev/
- Motion ("motion.div"): https://motion.dev/docs/react
- shadcn/ui (Base UI): https://ui.shadcn.com/docs
  
### Payment verification 
- https://links.et/
- https://links.et/docs
- https://links.et/verify/telebirr

Read the relevant documentation sections before implementing. Ensure all code is compatible with the current versions and the existing project structure. Prioritize type safety, security, clean architecture, performance, and maintainability.

## API UI/UX Rules

### 1. GET / READ Requests

- Loading: Use "src/components/ui/skeleton.tsx".
- Empty: Use "src/components/ui/empty.tsx" when no data is found.
- Error: Use "src/components/ui/empty.tsx" with a clear error message and Retry action.
- Success: Display the fetched data.

### 2. POST / CREATE / UPDATE / DELETE Requests

- Loading: Use "src/components/ui/spinner.tsx" during submission. Disable duplicate submissions.
- Error: Use "src/components/ui/empty.tsx" or a toast for appropriate error feedback.
- Success: Use "src/components/ui/toast.tsx" to notify users.

### 3. General Rules

- Always provide feedback for asynchronous operations.
- Use consistent, reusable UI components.
- Never expose raw API errors to users.
- Preserve form data when submissions fail.
- Follow these rules throughout the application.

## Typescript rule 

- For type definition use type definition from prisma generated types in side instead of hard coding them (there are a lot of type definition use then even for operations etc)
    - for models src/generated/prisma/models.ts this export all models from src/generated/prisma/models/*
    - For enums src/generated/prisma/enums.ts
    - also use src/generated/prisma/commonInputTypes.ts src/generated/prisma/client.ts src/generated/prisma/browser.ts