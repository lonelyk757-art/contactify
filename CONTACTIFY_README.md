# CONTACTIFY — VCF Contact Collection Platform

A modern, slick web application for collecting contact information and generating VCF (vCard) files. Built with React 19, tRPC, Express, and Supabase.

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
- **Admin-Only Access**: Protected by the hidden workspace password configured through `ADMIN_PASSWORD` (default: `25809631`)

## 🚀 Deployment

### Option 1: Deploy on Manus (Recommended)
1. Open the Management UI (right panel)
2. Click **Publish** button (top-right)
3. Your site will be live at `https://contactify-[random].manus.space`

### Option 2: Deploy on Vercel
1. Push the repository to GitHub and import `lonelyk757-art/contactify` in Vercel.
2. Set the Vercel project **Build Command** to `pnpm build`; the repository build automatically regenerates both serverless handlers.
3. In **Vercel → Project Settings → Environment Variables**, add the production values below. Obtain the Supabase URL and service-role key from **Supabase → Project Settings → API**. Never commit these values to GitHub.

```text
SUPABASE_URL=https://qqldhuodxvaimgocoycw.supabase.co
SUPABASE_SERVICE_ROLE_KEY=<your-contact-gain-service-role-key>
ADMIN_PASSWORD=25809631
```

4. Redeploy after saving the variables. Vercel will auto-deploy on every subsequent push.

### Option 3: Deploy on Custom Server
The project is a standard Node.js/React application. Build and deploy using:
```bash
pnpm build
NODE_ENV=production node dist/index.js
```

## 🔑 Admin Access

**Hidden Route**: `/admin-x9k2`

The admin panel is protected by the password configured in `ADMIN_PASSWORD`; the production deployment should set it explicitly to the chosen owner password. The current configured password is `25809631`. The page intentionally has no public navigation link and is available only at the secret route above.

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

The current Supabase-only runtime uses the `contacts` and `config` tables for the application data path. The legacy `users` table is not required for password-based admin access.

## 🔐 Security Features

- **Phone Validation**: Client and server-side validation ensures phone numbers include country code (+234, +1, etc.)
- **Admin-Only Operations**: Contact editing, deletion, and VCF generation require the admin cookie issued after password login
- **Supabase Backend**: Contact and target-count data are read and written through the Supabase client
- **Hidden Route**: The admin workspace is not linked from the public navigation and is served at `/admin-x9k2`

## 📱 API Endpoints (tRPC)

### Public Procedures
- `auth.login`: Validate the admin password and issue the admin cookie
- `auth.me`: Read the current password-session state
- `contacts.create`: Submit a new contact
- `config.get`: Read the current target and contact count

### Admin Procedures
- `contacts.list`: Retrieve all contacts
- `contacts.update`: Edit a contact
- `contacts.delete`: Delete a contact
- `vcf.generate`: Generate and download the VCF file
- `config.setTarget`: Update the target contact count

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

For a Vercel production deployment, configure these project environment variables in Vercel Project Settings rather than committing them:
- `SUPABASE_URL`: Contact gain project URL, `https://qqldhuodxvaimgocoycw.supabase.co`
- `SUPABASE_SERVICE_ROLE_KEY`: Contact gain server-side service-role key from Project Settings → API; keep this private
- `ADMIN_PASSWORD`: Password for `/admin-x9k2`; set this to `25809631` for the current deployment

The server also accepts `SUPABASE_ANON_KEY` or `VITE_SUPABASE_ANON_KEY` as a fallback, but the production server should use the service-role key when the Supabase policies require server-side writes. Do not use `DATABASE_URL` or commit any `.env` file for this Supabase-only deployment.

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

**Built by LONELY using React 19, tRPC, Supabase, and Tailwind CSS**
