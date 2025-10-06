# MediCare - Doctor Appointment System

A beautiful, responsive doctor appointment booking website built with HTML, CSS, JavaScript, and Bootstrap.

## Features

- 🏥 Modern, responsive design that works on all devices
- 👨‍⚕️ Doctor profiles with specialties and ratings
- 📅 Easy appointment booking system
- 💻 Online consultation options
- 📱 Mobile-friendly interface
- 🎨 Beautiful UI with smooth animations
- 🔧 Fully functional contact forms
- 🌐 Supabase backend integration for data persistence
- 📞 SMS notifications for appointment confirmations
- 📋 Appointment history and management

## Pages Included

1. **Home Page** (`index.html`) - Main landing page with services, doctors, testimonials
2. **Appointment Page** (`appointment.html`) - Detailed appointment booking form
3. **Appointments Page** (`appointments.html`) - View and manage booked appointments

## Technologies Used

- HTML5
- CSS3
- JavaScript (ES6 Modules)
- Bootstrap 5
- Font Awesome Icons
- Supabase (Backend as a Service)
- Twilio (SMS Notifications)

## Setup Instructions

1. Clone or download this repository
2. Open `index.html` in your browser to view the website
3. Navigate between pages using the menu

## Supabase Backend Setup

This project now includes a Supabase backend for data persistence. To set it up:

1. Create a free account at [Supabase](https://supabase.com/)
2. Create a new project in your Supabase dashboard
3. Note your Project URL and API Key (anon and service_role)
4. Update the `js/supabase.js` file with your Supabase credentials
5. Create the database tables using the SQL commands in `SUPABASE_BACKEND.md`
6. Insert sample data as described in the documentation

## SMS Notifications Setup

The system includes SMS notifications for appointment confirmations:

1. Create a Twilio account at [twilio.com](https://www.twilio.com/)
2. Get your Account SID and Auth Token
3. Purchase a Twilio phone number
4. Set up Supabase Edge Functions (see `SMS_NOTIFICATIONS.md` for detailed instructions)
5. Deploy the SMS function to Supabase
6. Configure environment variables in your Supabase project

## Installation

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build
```

## Deployment to Vercel

### Method 1: Deploy from Vercel Dashboard

1. Go to [vercel.com](https://vercel.com)
2. Sign up or log in to your account
3. Click "New Project"
4. Import this repository or upload the files
5. Vercel will automatically detect the framework
6. Add your Supabase environment variables in the project settings
6. Click "Deploy" and your site will be live within minutes!

### Method 2: Deploy using Vercel CLI

1. Install Vercel CLI globally:
   ```
   npm install -g vercel
   ```

2. Navigate to the project directory:
   ```
   cd "Doctor Appointment"
   ```

3. Deploy the project:
   ```
   vercel --prod
   ```

4. Follow the prompts to configure your deployment
5. Add your Supabase environment variables when prompted

## Customization

To customize the website:

1. Modify content in HTML files
2. Update styles in `css/style.css`
3. Add functionality in `js/script.js`
4. Replace placeholder images in the `images` folder
5. Configure Supabase integration in `js/supabase.js`

## Folder Structure

```
Doctor Appointment/
├── index.html          # Home page
├── appointment.html    # Appointment booking page
├── appointments.html   # Appointment history page
├── css/
│   └── style.css       # Custom styles
├── js/
│   ├── script.js       # Custom JavaScript
│   ├── supabase.js     # Supabase client configuration
│   └── appointments.js # Appointments page functionality
├── images/
│   └── (image files)
├── supabase/
│   └── functions/
│       └── send-appointment-sms/
│           └── index.ts # SMS notification function
├── package.json        # Project dependencies
├── SUPABASE_BACKEND.md # Supabase backend documentation
├── SMS_NOTIFICATIONS.md # SMS setup documentation
├── vercel.json         # Vercel deployment configuration
└── README.md           # This file
```

## Support

For any issues or questions, please contact:

**M Aftab Akram**
- Email: ranaaftabakram982@gmail.com
- Phone: +923087917014

---

© 2023 MediCare. All rights reserved.