# Wishlist Manager - Shopify App

## Project Overview

This is a **Shopify embedded app** built with the React Router template. The app is named "wishlist manager" and is designed to run as an embedded application within the Shopify Admin.

### App Identity
- **App Name**: wishlist manager
- **Client ID**: `aaf0b55c88b34597dc631dfefa489a3b`
- **Organization**: Hyuman Tech
- **API Version**: October 2025 (`2025-10`)

---

## Wishlist Feature

### Customer Metafield
- **Namespace**: `custom`
- **Key**: `wishlist`
- **Type**: `list.product_reference`
- **Storage**: Array of product GIDs (e.g., `["gid://shopify/Product/123", "gid://shopify/Product/456"]`)

### API Endpoint

**Route**: `/api/wishlist` (via App Proxy: `/apps/wishlist`)

**Method**: POST

**Request Body (form-data)**:
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `product_id` | string | Yes | Product ID (numeric or GID format) |
| `customer_id` | string | Yes | Customer ID (numeric or GID format) |
| `action` | string | No | `"add"` (default) or `"remove"` |

**Response**:
```json
{
  "success": true,
  "message": "Product added to wishlist",
  "wishlist": ["gid://shopify/Product/123", "gid://shopify/Product/456"]
}
```

**Example Liquid/JavaScript Usage**:
```javascript
// From theme JavaScript
fetch('/apps/wishlist', {
  method: 'POST',
  headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
  body: new URLSearchParams({
    product_id: '{{ product.id }}',
    customer_id: '{{ customer.id }}',
    action: 'add'
  })
})
.then(response => response.json())
.then(data => console.log(data));
```

### App Proxy Configuration
- **URL**: Points to your app's API
- **Subpath**: `wishlist`
- **Prefix**: `apps`
- **Full proxy URL**: `https://your-store.myshopify.com/apps/wishlist`

---

## Tech Stack

### Core Technologies
| Technology | Version | Purpose |
|------------|---------|---------|
| **React** | ^18.3.1 | UI framework |
| **React Router** | ^7.9.3 | Routing & server-side rendering |
| **TypeScript** | ^5.9.3 | Type safety |
| **Vite** | ^6.3.6 | Build tool & dev server |
| **Prisma** | ^6.16.3 | Database ORM |
| **SQLite** | - | Default database (can be changed) |

### Shopify Packages
| Package | Purpose |
|---------|---------|
| `@shopify/shopify-app-react-router` | Shopify app integration for React Router |
| `@shopify/app-bridge-react` | Embedded app UI bridge |
| `@shopify/shopify-app-session-storage-prisma` | Session storage with Prisma |
| `@shopify/api-codegen-preset` | GraphQL type generation |

### Node.js Requirements
```
Node.js: >=20.19 <22 || >=22.12
```

---

## Project Structure

```
wishlist-manager/
├── app/                          # Main application code
│   ├── routes/                   # React Router routes (file-based routing)
│   │   ├── _index/               # Public landing page
│   │   │   ├── route.tsx
│   │   │   └── styles.module.css
│   │   ├── auth.login/           # Login flow
│   │   │   ├── route.tsx
│   │   │   └── error.server.tsx
│   │   ├── app.tsx               # App shell with navigation (authenticated)
│   │   ├── app._index.tsx        # Main app dashboard
│   │   ├── app.additional.tsx    # Example additional page
│   │   ├── auth.$.tsx            # Auth catch-all route
│   │   ├── webhooks.app.uninstalled.tsx
│   │   └── webhooks.app.scopes_update.tsx
│   ├── db.server.ts              # Prisma client singleton
│   ├── shopify.server.ts         # Shopify app configuration
│   ├── root.tsx                  # Root layout component
│   ├── routes.ts                 # Route configuration (flatRoutes)
│   ├── entry.server.tsx          # Server entry point
│   └── globals.d.ts              # Global type declarations
├── prisma/
│   ├── schema.prisma             # Database schema
│   ├── migrations/               # Database migrations
│   └── dev.sqlite                # SQLite database file
├── extensions/                   # Shopify app extensions (empty by default)
├── public/                       # Static assets
├── shopify.app.toml              # Shopify app configuration
├── shopify.web.toml              # Web component configuration
├── vite.config.ts                # Vite configuration
├── tsconfig.json                 # TypeScript configuration
├── .graphqlrc.ts                 # GraphQL codegen configuration
└── package.json                  # Dependencies & scripts
```

---

## Key Files Reference

### `app/shopify.server.ts` - Shopify App Configuration
This is the central configuration for the Shopify app. It exports:
- `authenticate` - Authentication methods for admin, webhooks, etc.
- `login` - Login utility
- `sessionStorage` - Prisma-based session storage
- `registerWebhooks` - Webhook registration utility
- `addDocumentResponseHeaders` - Headers for embedded app

```typescript
// Key exports to use in routes:
import { authenticate } from "../shopify.server";

// In loaders/actions:
const { admin } = await authenticate.admin(request);
const { shop, session, topic } = await authenticate.webhook(request);
```

### `app/db.server.ts` - Database Client
Singleton Prisma client for database operations:
```typescript
import db from "../db.server";
// Use: db.session, db.yourModel, etc.
```

### `prisma/schema.prisma` - Database Schema
Current schema includes only the Session model for Shopify session storage:
```prisma
model Session {
  id            String    @id
  shop          String
  state         String
  isOnline      Boolean   @default(false)
  scope         String?
  expires       DateTime?
  accessToken   String
  userId        BigInt?
  firstName     String?
  lastName      String?
  email         String?
  accountOwner  Boolean   @default(false)
  locale        String?
  collaborator  Boolean?  @default(false)
  emailVerified Boolean?  @default(false)
}
```

### `shopify.app.toml` - App Configuration
```toml
embedded = true                    # App runs embedded in Shopify Admin
[webhooks]
api_version = "2025-10"

[[webhooks.subscriptions]]
topics = [ "app/uninstalled" ]
uri = "/webhooks/app/uninstalled"

[[webhooks.subscriptions]]
topics = [ "app/scopes_update" ]
uri = "/webhooks/app/scopes_update"

[access_scopes]
scopes = ""                        # Add required scopes here
```

---

## Routing Conventions

This app uses **React Router file-based routing** with the `flatRoutes` convention.

### Route Naming Patterns
| Pattern | URL | Purpose |
|---------|-----|---------|
| `_index/route.tsx` | `/` | Public landing page |
| `app.tsx` | `/app` | Authenticated app shell (layout) |
| `app._index.tsx` | `/app` | App home page |
| `app.something.tsx` | `/app/something` | Nested app page |
| `auth.$.tsx` | `/auth/*` | Auth catch-all |
| `auth.login/route.tsx` | `/auth/login` | Login page |
| `webhooks.*.tsx` | `/webhooks/*` | Webhook handlers |

### Adding New Pages
1. Create a new file in `app/routes/` (e.g., `app.wishlist.tsx`)
2. Add navigation link in `app/routes/app.tsx`:
   ```tsx
   <s-app-nav>
     <s-link href="/app">Home</s-link>
     <s-link href="/app/wishlist">Wishlist</s-link>
   </s-app-nav>
   ```

---

## Authentication

### Protecting Routes
Always authenticate admin requests in loaders/actions:
```typescript
import { authenticate } from "../shopify.server";

export const loader = async ({ request }: LoaderFunctionArgs) => {
  const { admin, session } = await authenticate.admin(request);
  // admin - GraphQL client for Admin API
  // session - Current session data
  return null;
};
```

### Webhook Authentication
```typescript
export const action = async ({ request }: ActionFunctionArgs) => {
  const { shop, session, topic, payload } = await authenticate.webhook(request);
  // Handle webhook...
  return new Response();
};
```

---

## GraphQL API Usage

### Making Admin API Queries
```typescript
const { admin } = await authenticate.admin(request);

const response = await admin.graphql(`
  query {
    products(first: 10) {
      nodes {
        id
        title
      }
    }
  }
`);

const data = await response.json();
```

### Mutations with Variables
```typescript
const response = await admin.graphql(
  `#graphql
  mutation createProduct($input: ProductInput!) {
    productCreate(input: $input) {
      product {
        id
        title
      }
    }
  }`,
  {
    variables: {
      input: { title: "New Product" }
    }
  }
);
```

### GraphQL Type Generation
Run `npm run graphql-codegen` to generate types from your queries.

---

## UI Components

This app uses **Shopify Polaris Web Components** (prefixed with `s-`):

### Common Components
```tsx
<s-page heading="Page Title">
  <s-button slot="primary-action">Primary</s-button>
  
  <s-section heading="Section">
    <s-paragraph>Content here</s-paragraph>
  </s-section>
  
  <s-section slot="aside" heading="Sidebar">
    <s-unordered-list>
      <s-list-item>Item 1</s-list-item>
    </s-unordered-list>
  </s-section>
</s-page>
```

### Form Components
```tsx
<s-text-field name="email" label="Email" value={value} onChange={handler} />
<s-button type="submit">Submit</s-button>
<s-link href="/app/page">Internal Link</s-link>
<s-link href="https://external.com" target="_blank">External Link</s-link>
```

### Layout Components
```tsx
<s-stack direction="inline" gap="base">
  <s-box padding="base" borderWidth="base" borderRadius="base">
    Content
  </s-box>
</s-stack>
```

### App Bridge Integration
```typescript
import { useAppBridge } from "@shopify/app-bridge-react";

const shopify = useAppBridge();
shopify.toast.show("Message");
shopify.intents.invoke?.("edit:shopify/Product", { value: productId });
```

---

## Database Operations

### Adding New Models
1. Update `prisma/schema.prisma`:
```prisma
model Wishlist {
  id        String   @id @default(uuid())
  shop      String
  customerId String
  productId  String
  createdAt  DateTime @default(now())
  
  @@index([shop])
  @@index([customerId])
}
```

2. Run migrations:
```bash
npx prisma migrate dev --name add_wishlist
```

3. Use in code:
```typescript
import db from "../db.server";

// Create
await db.wishlist.create({
  data: { shop, customerId, productId }
});

// Query
const wishlists = await db.wishlist.findMany({
  where: { shop, customerId }
});
```

---

## Webhooks

### Registered Webhooks (in `shopify.app.toml`)
- `app/uninstalled` → `/webhooks/app/uninstalled`
- `app/scopes_update` → `/webhooks/app/scopes_update`

### Adding New Webhooks
1. Add to `shopify.app.toml`:
```toml
[[webhooks.subscriptions]]
topics = [ "products/create" ]
uri = "/webhooks/products/create"
```

2. Create handler `app/routes/webhooks.products.create.tsx`:
```typescript
import type { ActionFunctionArgs } from "react-router";
import { authenticate } from "../shopify.server";

export const action = async ({ request }: ActionFunctionArgs) => {
  const { shop, topic, payload } = await authenticate.webhook(request);
  console.log(`Received ${topic} for ${shop}`);
  // Handle webhook payload...
  return new Response();
};
```

3. Deploy to register: `npm run deploy`

---

## Development Commands

```bash
# Start development server
npm run dev

# Build for production
npm run build

# Start production server
npm start

# Database commands
npm run prisma migrate dev     # Create migration
npm run prisma generate        # Generate client
npm run prisma studio          # Open Prisma Studio

# Shopify CLI commands
npm run shopify app deploy     # Deploy to Shopify
npm run shopify app generate   # Generate extensions
npm run config:link            # Link to app
```

---

## Access Scopes

Currently no scopes are configured. Add required scopes in `shopify.app.toml`:

```toml
[access_scopes]
scopes = "read_products,write_products,read_customers"
```

### Common Scopes for Wishlist App
- `read_products` - Read product data
- `read_customers` - Read customer data
- `write_customers` - Write customer metafields (for wishlist storage)
- `read_customer_metafields` - Read customer metafields
- `write_customer_metafields` - Write customer metafields

---

## Extensions

The `extensions/` directory is for Shopify app extensions:
- **Theme App Extensions** - Inject UI into storefront
- **Checkout UI Extensions** - Customize checkout
- **Admin UI Extensions** - Extend Shopify Admin
- **Function Extensions** - Custom business logic

Generate extensions with:
```bash
npm run generate extension
```

---

## Environment Variables

Set in `.env` or automatically by Shopify CLI:
```
SHOPIFY_API_KEY=your_api_key
SHOPIFY_API_SECRET=your_api_secret
SHOPIFY_APP_URL=https://your-app-url.com
SCOPES=read_products,write_products
```

---

## Best Practices

### Navigation in Embedded Apps
- ✅ Use `<s-link>` or React Router's `Link`
- ❌ Don't use `<a>` tags directly
- ✅ Use `redirect` from `authenticate.admin`
- ❌ Don't use `redirect` from `react-router` directly

### Data Fetching
- Use loaders for initial data
- Use `useFetcher` for mutations without navigation
- Use `useSubmit` for form submissions

### Error Handling
```typescript
import { boundary } from "@shopify/shopify-app-react-router/server";

export function ErrorBoundary() {
  return boundary.error(useRouteError());
}

export const headers: HeadersFunction = (headersArgs) => {
  return boundary.headers(headersArgs);
};
```

---

## Useful Resources

- [Shopify App React Router Docs](https://shopify.dev/docs/api/shopify-app-react-router)
- [Admin GraphQL API](https://shopify.dev/docs/api/admin-graphql)
- [App Bridge](https://shopify.dev/docs/api/app-bridge-library)
- [Polaris Web Components](https://shopify.dev/docs/api/app-home/polaris-web-components)
- [Webhooks](https://shopify.dev/docs/apps/build/webhooks)
- [App Extensions](https://shopify.dev/docs/apps/app-extensions/list)
- [React Router Docs](https://reactrouter.com/home)
- [Prisma Docs](https://www.prisma.io/docs)
