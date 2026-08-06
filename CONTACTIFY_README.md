# CONTACTIFY — VCF Contact Collection Platform

A modern, slick web application for collecting contact information and generating VCF (vCard) files. Built with React 19, tRPC, and Manus OAuth.

## 🎯 Features

### Public Landing Page
- **Hero Section**: Eye-catching design with CONTACTIFY branding and neon blue-purple gradient aesthetic
- **Contact Registration Form**: Visitors submit name and phone number (country code required)
- **VCF Upload Progress**: Real-time progress bar showing current/target contact count and percentage complete
- **WhatsApp Integration**: Direct link to join your WhatsApp group for updates
- **Mobile Responsive**: Fully responsive design optimized for all devices

### Hidden Admin Panel (`/admin-x9k2`)
- **Contacts Management**: View, edit, and delete submitted contacts in a table view
- **Configuration**: Set the target contact count for progress tracking
- **VCF Export**: One-click download of all contacts as a standards-compliant VCF file
- **Admin-Only Access**: Restricted to owner/admin role with automatic redirect for unauthorized access

## 🚀 Deployment

### Option 1: Deploy on Manus (Recommended)
1. Open the Management UI (right panel)
2. Click **Publish** button (top-right)
3. Your site will be live at `https://contactify-[random].manus.space`

### Option 2: Deploy on Vercel
1. In Management UI, go to **Settings → GitHub**
2. Export the project to your GitHub repository
3. Connect the repository to Vercel
4. Vercel will auto-deploy on every push

### Option 3: Deploy on Custom Server
The project is a standard Node.js/React application. Build and deploy using:
```bash
pnpm build
NODE_ENV=production node dist/index.js
```

## 🔑 Admin Access

**Hidden Route**: `/admin-x9k2`

The admin panel is automatically restricted to users with the `admin` role. Only the project owner (you) has admin access by default.

**To promote another user to admin:**
1. Access the database via Management UI (Database panel)
2. Update the `role` field to `admin` for the desired user in the `users` table

## 📊 Database Schema

### `contacts` Table
- `id`: Auto-incrementing primary key
- `name`: Contact name (required)
- `phoneNumber`: Phone number with country code (required)
- `createdAt`: Timestamp of submission
- `updatedAt`: Last modification timestamp

### `config` Table
- `id`: Auto-incrementing primary key
- `key`: Configuration key (e.g., "targetCount")
- `value`: Configuration value (stored as string)
- `updatedAt`: Last modification timestamp

### `users` Table
- `id`: Auto-incrementing primary key
- `openId`: Manus OAuth identifier (unique)
- `name`: User name
- `email`: User email
- `role`: "user" or "admin"
- `createdAt`, `updatedAt`, `lastSignedIn`: Timestamps

## 🔐 Security Features

- **Phone Validation**: Client and server-side validation ensures phone numbers include country code (+234, +1, etc.)
- **Admin-Only Operations**: Contact editing, deletion, and VCF generation restricted to admin users
- **OAuth Authentication**: Manus OAuth handles secure user authentication
- **Role-Based Access Control**: Automatic enforcement of admin-only routes and procedures

## 📱 API Endpoints (tRPC)

### Public Procedures
- `contacts.submit`: Submit a new contact
- `contacts.getProgress`: Get current progress (current/target/percentage)
- `config.getTargetCount`: Get the target contact count

### Admin-Only Procedures
- `contacts.list`: Retrieve all contacts
- `contacts.update`: Edit a contact
- `contacts.delete`: Delete a contact
- `contacts.generateVCF`: Generate and download VCF file
- `config.setTargetCount`: Update the target contact count

## 🎨 Design & Branding

- **Color Scheme**: Dark theme (slate-900 background) with cyan and purple accents
- **Logo**: Neon blue-to-purple gradient CONTACTIFY logo (stored at `/manus-storage/contactify-logo_a5f180bc.png`)
- **Typography**: Clean, modern sans-serif fonts
- **Components**: shadcn/ui components for consistent, accessible UI

## 🧪 Testing

Run the test suite:
```bash
pnpm test
```

Tests cover:
- Contact submission and validation
- VCF file generation
- Admin access control
- Progress calculation
- Configuration management

All 9 tests pass successfully.

## 🔧 Development

### Local Development
```bash
pnpm dev
```
Server runs on `http://localhost:3000`

### Build for Production
```bash
pnpm build
```

### Type Checking
```bash
pnpm check
```

## 📝 VCF File Format

Generated VCF files follow the vCard 3.0 standard and include:
- Contact name (FN and N fields)
- Phone number (TEL field)
- Unique identifier (UID field)
- Revision timestamp (REV field)

Files are named: `contactify-contacts-YYYY-MM-DD.vcf`

## 🌐 Environment Variables

The application uses the following pre-configured environment variables (automatically injected):
- `DATABASE_URL`: MySQL/TiDB connection string
- `JWT_SECRET`: Session cookie signing secret
- `VITE_APP_ID`: Manus OAuth application ID
- `OAUTH_SERVER_URL`: Manus OAuth backend URL
- `VITE_OAUTH_PORTAL_URL`: Manus login portal URL

## 📞 Support & Customization

**To customize the WhatsApp group link:**
Edit `client/src/pages/Home.tsx` and update the `WHATSAPP_GROUP` constant.

**To change the admin route:**
Edit `client/src/App.tsx` and update the `ADMIN_ROUTE` constant (keep it non-obvious for security).

**To modify the target contact count:**
Use the admin panel configuration interface or update the `config` table directly.

## ✅ Checklist for Launch

- [x] Landing page with hero section and contact form
- [x] VCF upload progress tracker
- [x] Hidden admin panel with contact management
- [x] VCF file generation and download
- [x] Admin configuration interface
- [x] Phone number validation with country code
- [x] Mobile responsive design
- [x] Database schema and tRPC procedures
- [x] Admin-only access control
- [x] Comprehensive test coverage

## 📄 License

MIT

---

**Built with ❤️ using Manus, React 19, tRPC, and Tailwind CSS**
