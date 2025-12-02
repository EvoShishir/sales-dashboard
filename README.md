# Sales Dashboard

A comprehensive sales analytics dashboard built with Next.js, TypeScript, and Tailwind CSS. This dashboard provides real-time insights into sales data with interactive charts, advanced filtering, and pagination.

## Features

- **Authentication System**: Secure login page with tokenType input
- **Session Management**: Automatic token storage and refresh with logout functionality
- **Real-time Sales Analytics**: View total revenue, transaction count, and average sale price
- **Time-Series Chart**: Interactive line chart showing sales trends over time
- **Advanced Filtering**:
  - Date range picker for custom time periods
  - Minimum price filter
  - Customer email search
  - Phone number search
- **Sales Table**: Detailed transaction list with 50 items per page
- **Sorting**: Sort by date or price in ascending/descending order
- **Pagination**: Navigate through sales data using before/after tokens
- **Responsive Design**: Works seamlessly on desktop, tablet, and mobile devices

## Tech Stack

- **Framework**: Next.js 16 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **UI Components**: shadcn/ui
- **Data Fetching**: TanStack Query (React Query)
- **Charts**: Recharts
- **Date Handling**: date-fns
- **Icons**: lucide-react
- **Package Manager**: pnpm

## Getting Started

### Prerequisites

- Node.js 18+ installed
- pnpm installed (`npm install -g pnpm`)

### Installation

1. Clone the repository or navigate to the project directory:

```bash
cd sales-dashboard
```

2. Install dependencies:

```bash
pnpm install
```

3. Run the development server:

```bash
pnpm dev
```

4. Open [http://localhost:3000](http://localhost:3000) in your browser

5. You'll be redirected to the login page. Enter your tokenType (e.g., `frontEndTest`) and click Login

## Project Structure

```
sales-dashboard/
├── app/
│   ├── login/
│   │   └── page.tsx        # Login page
│   ├── layout.tsx          # Root layout with providers
│   └── page.tsx            # Main dashboard page
├── components/
│   ├── ui/                 # shadcn/ui components
│   ├── auth-provider.tsx   # Authentication context
│   ├── providers.tsx       # React Query & Auth providers
│   ├── date-range-picker.tsx
│   ├── sales-filters.tsx   # Filter controls
│   ├── sales-chart.tsx     # Time-series chart
│   └── sales-table.tsx     # Sales transaction table
├── lib/
│   ├── hooks/
│   │   └── useSales.ts     # React Query hook
│   ├── types.ts            # TypeScript interfaces
│   ├── auth.ts             # Authentication service
│   ├── api.ts              # API client
│   └── utils.ts            # Utility functions
└── public/                 # Static assets
```

## API Integration

The dashboard connects to the AutoBizz API:

- **Base URL**: `https://autobizz-425913.uc.r.appspot.com`
- **Authentication**: Token-based (X-AUTOBIZZ-TOKEN header)
- **Endpoints**:
  - `/getAuthorize` - Get authentication token
  - `/sales` - Fetch sales data with filters

### Authentication

The dashboard uses a secure token-based authentication system:

**Login Flow:**
1. Visit the app at [http://localhost:3000](http://localhost:3000)
2. You'll be automatically redirected to `/login` if not authenticated
3. Enter your `tokenType` (e.g., `frontEndTest`) in the login form
4. Click "Login" to authenticate
5. The app fetches a token from `/getAuthorize` endpoint with your tokenType
6. Upon successful authentication, you're redirected to the dashboard

**Token Management:**
- Tokens are stored in localStorage with expiry time
- Tokens are automatically validated on page load
- Expired tokens are cleared automatically
- Click "Logout" button in the dashboard to end your session

**Protected Routes:**
- The dashboard (`/`) is protected and requires authentication
- Unauthenticated users are redirected to `/login`
- Authenticated users trying to access `/login` are redirected to dashboard

## Usage Guide

### Logging In

1. Open the application in your browser
2. You'll see a login page with a "Token Type" input field
3. Enter your token type (default: `frontEndTest`)
4. Click the "Login" button
5. Upon successful authentication, you'll be redirected to the dashboard

**Note**: The token is valid for 2 hours. After expiration, you'll need to log in again.

### Logging Out

Click the "Logout" button in the top-right corner of the dashboard to end your session and return to the login page.

### Filtering Sales Data

1. **Date Range**: Click the date range picker to select start and end dates
2. **Minimum Price**: Enter a minimum price to filter expensive transactions
3. **Email**: Search for transactions by customer email
4. **Phone**: Search for transactions by phone number

All filters work together and reset pagination automatically.

### Sorting

Click the sort icons next to "Date" or "Price" column headers to toggle between:
- Ascending order (oldest/lowest first)
- Descending order (newest/highest first)

### Pagination

- Use "Previous" button to load earlier transactions
- Use "Next" button to load later transactions
- Pagination resets when filters or sorting changes

## Available Scripts

```bash
pnpm dev          # Start development server
pnpm build        # Build for production
pnpm start        # Start production server
pnpm lint         # Run ESLint
```

## Features in Detail

### Dashboard Stats Cards
- **Total Revenue**: Sum of all sales in the current view
- **Total Transactions**: Count of sales records
- **Average Sale**: Mean transaction value

### Time-Series Chart
- Interactive line chart with tooltips
- Formatted dates on x-axis
- Currency formatting on y-axis
- Responsive design adapts to screen size

### Sales Table
- Shows 50 transactions per page
- Displays date, price, email, and phone number
- Click column headers to sort
- Navigate with Previous/Next buttons

## Customization

### Updating API Endpoint

Edit `/lib/auth.ts` and `/lib/api.ts` to change the API base URL:

```typescript
const API_BASE_URL = 'your-api-url';
```

### Changing Theme

The project uses Tailwind CSS and shadcn/ui. Customize the theme in:
- `/app/globals.css` - CSS variables
- `/components.json` - shadcn configuration

### Modifying Filters

Add or remove filters in:
- `/components/sales-filters.tsx` - UI components
- `/app/page.tsx` - State management
- `/lib/types.ts` - TypeScript interfaces

## Deployment

### Vercel (Recommended)

1. Push your code to GitHub
2. Import the project in Vercel
3. Deploy with one click

### Other Platforms

Build the project:

```bash
pnpm build
```

Then deploy the `.next` folder to your hosting provider.

## License

This project is created for demonstration purposes.
