# Supabase Backend Setup for Doctor Appointment System

This document provides instructions for setting up the Supabase backend for your doctor appointment booking system.

## 📋 Prerequisites

1. Create a free account at [Supabase](https://supabase.com/)
2. Create a new project in your Supabase dashboard
3. Note your Project URL and API Key (anon and service_role)

## 🗄️ Database Schema

### 1. Departments Table
```sql
CREATE TABLE departments (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  description TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);
```

### 2. Doctors Table
```sql
CREATE TABLE doctors (
  id SERIAL PRIMARY KEY,
  full_name VARCHAR(100) NOT NULL,
  email VARCHAR(100) UNIQUE,
  phone VARCHAR(20),
  department_id INTEGER REFERENCES departments(id),
  specialization VARCHAR(100),
  experience_years INTEGER,
  bio TEXT,
  image_url TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);
```

### 3. Patients Table
```sql
CREATE TABLE patients (
  id SERIAL PRIMARY KEY,
  full_name VARCHAR(100) NOT NULL,
  email VARCHAR(100) UNIQUE,
  phone VARCHAR(20),
  date_of_birth DATE,
  gender VARCHAR(20),
  address TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);
```

### 4. Appointments Table
```sql
CREATE TABLE appointments (
  id SERIAL PRIMARY KEY,
  patient_id INTEGER REFERENCES patients(id),
  doctor_id INTEGER REFERENCES doctors(id),
  appointment_date DATE NOT NULL,
  appointment_time TIME NOT NULL,
  appointment_type VARCHAR(50),
  symptoms TEXT,
  status VARCHAR(20) DEFAULT 'pending', -- pending, confirmed, cancelled, completed
  consultation_fee DECIMAL(10, 2),
  booking_fee DECIMAL(10, 2),
  total_amount DECIMAL(10, 2),
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
```

### 5. Services Table
```sql
CREATE TABLE services (
  id SERIAL PRIMARY KEY,
  title VARCHAR(100) NOT NULL,
  description TEXT,
  icon_class VARCHAR(50),
  background_class VARCHAR(50),
  text_class VARCHAR(50),
  is_active BOOLEAN DEFAULT true,
  sort_order INTEGER,
  created_at TIMESTAMP DEFAULT NOW()
);
```

## 🔐 Authentication Setup

Enable Email/Password authentication in your Supabase project:
1. Go to Authentication > Settings
2. Enable "Email Confirmations" if desired
3. Configure sign-up and sign-in settings

## 🌐 Frontend Integration

### 1. Install Supabase Client
```bash
npm install @supabase/supabase-js
```

### 2. Create Supabase Client Configuration
Create a new file `js/supabase.js`:

```javascript
import { createClient } from '@supabase/supabase-js'

// Replace with your Supabase project URL and anon key
const supabaseUrl = 'YOUR_SUPABASE_URL'
const supabaseAnonKey = 'YOUR_SUPABASE_ANON_KEY'

export const supabase = createClient(supabaseUrl, supabaseAnonKey)
```

### 3. Update Appointment Form Integration
Modify `js/script.js` to integrate with Supabase:

```javascript
// Add this to the top of your script.js file
import { supabase } from './supabase.js'

// Update the appointment form submission
document.getElementById('appointmentForm').addEventListener('submit', async function(e) {
    e.preventDefault();
    
    // Get form data
    const formData = {
        full_name: document.getElementById('fullName').value,
        phone: document.getElementById('phone').value,
        email: document.getElementById('email').value,
        date_of_birth: document.getElementById('dateOfBirth').value,
        gender: document.getElementById('gender').value,
        appointment_type: document.getElementById('appointmentType').value,
        department: document.getElementById('department').value,
        doctor: document.getElementById('doctor').value,
        appointment_date: document.getElementById('appointmentDate').value,
        appointment_time: document.getElementById('appointmentTime').value,
        symptoms: document.getElementById('symptoms').value
    };
    
    try {
        // First, check if patient exists or create new patient
        let { data: patient, error: patientError } = await supabase
            .from('patients')
            .select('*')
            .eq('email', formData.email)
            .single();
        
        if (!patient && !patientError) {
            // Create new patient
            const { data, error } = await supabase
                .from('patients')
                .insert([
                    {
                        full_name: formData.full_name,
                        phone: formData.phone,
                        email: formData.email,
                        date_of_birth: formData.date_of_birth,
                        gender: formData.gender
                    }
                ])
                .select()
                .single();
            
            if (error) throw error;
            patient = data;
        }
        
        // Get doctor ID (you'll need to map this based on your selection)
        const doctorMapping = {
            'dr-johnson': 1, // Assuming Dr. Sarah Johnson has ID 1
            'dr-chen': 2,    // Assuming Dr. Michael Chen has ID 2
            'dr-wilson': 3,  // Assuming Dr. Emily Wilson has ID 3
            'dr-rodriguez': 4 // Assuming Dr. James Rodriguez has ID 4
        };
        
        const doctorId = doctorMapping[formData.doctor] || 1;
        
        // Create appointment
        const { data: appointment, error: appointmentError } = await supabase
            .from('appointments')
            .insert([
                {
                    patient_id: patient.id,
                    doctor_id: doctorId,
                    appointment_date: formData.appointment_date,
                    appointment_time: formData.appointment_time,
                    appointment_type: formData.appointment_type,
                    symptoms: formData.symptoms,
                    consultation_fee: 80.00,
                    booking_fee: 10.00,
                    total_amount: 90.00
                }
            ])
            .select()
            .single();
        
        if (appointmentError) throw appointmentError;
        
        // Show success message
        alert('Appointment booked successfully! We will send you a confirmation shortly.');
        document.getElementById('appointmentForm').reset();
        
    } catch (error) {
        console.error('Error booking appointment:', error);
        alert('Error booking appointment. Please try again.');
    }
});
```

## 📊 Sample Data Insertion

### Insert Departments
```sql
INSERT INTO departments (name, description) VALUES
('Cardiology', 'Heart and cardiovascular system specialists'),
('Neurology', 'Brain and nervous system specialists'),
('Dermatology', 'Skin and hair specialists'),
('Pediatrics', 'Child health specialists');
```

### Insert Doctors
```sql
INSERT INTO doctors (full_name, email, phone, department_id, specialization, experience_years, bio, image_url) VALUES
('Dr. Sarah Johnson', 'sarah.johnson@example.com', '+1234567890', 1, 'Cardiologist', 10, 'Experienced cardiologist with expertise in heart diseases.', '/images/Dr. Sarah Johnson.jpeg'),
('Dr. Michael Chen', 'michael.chen@example.com', '+1234567891', 2, 'Neurologist', 8, 'Specialist in brain and nervous system disorders.', '/images/Dr. Michael Chen.jpeg'),
('Dr. Emily Wilson', 'emily.wilson@example.com', '+1234567892', 3, 'Dermatologist', 7, 'Expert in skin conditions and cosmetic dermatology.', '/images/Dr. Emily Wilson.jpeg'),
('Dr. James Rodriguez', 'james.rodriguez@example.com', '+1234567893', 4, 'Pediatrician', 12, 'Dedicated to children health and development.', '/images/Dr. James Rodriguez.jpeg');
```

### Insert Services
```sql
INSERT INTO services (title, description, icon_class, background_class, text_class, sort_order) VALUES
('Expert Doctors', 'Qualified and experienced doctors in various specialties', 'fas fa-user-md', 'bg-primary bg-opacity-10', 'text-primary', 1),
('Easy Booking', 'Simple and fast appointment booking process', 'fas fa-calendar-check', 'bg-success bg-opacity-10', 'text-success', 2),
('Online Consultation', 'Consult with doctors from the comfort of your home', 'fas fa-video', 'bg-info bg-opacity-10', 'text-info', 3),
('Emergency Care', '24/7 emergency medical services', 'fas fa-ambulance', 'bg-accent bg-opacity-10', 'text-accent', 4);
```

## 🔧 Environment Variables

Create a `.env` file in your project root:
```
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

## 🚀 Deployment

1. Update your `vercel.json` to include environment variables:
```json
{
  "version": 2,
  "builds": [
    {
      "src": "*.html",
      "use": "@vercel/static"
    }
  ],
  "routes": [
    {
      "src": "/",
      "dest": "/index.html"
    },
    {
      "src": "/appointment",
      "dest": "/appointment.html"
    },
    {
      "src": "/appointments",
      "dest": "/appointments.html"
    }
  ],
  "env": {
    "VITE_SUPABASE_URL": "@supabase_url",
    "VITE_SUPABASE_ANON_KEY": "@supabase_anon_key"
  }
}
```

2. Set environment variables in Vercel dashboard:
   - Go to your project settings in Vercel
   - Navigate to Environment Variables
   - Add your Supabase URL and Anon Key

## 🛡️ Security Considerations

1. Set up Row Level Security (RLS) for your tables:
```sql
-- Enable RLS for appointments table
ALTER TABLE appointments ENABLE ROW LEVEL SECURITY;

-- Create policies
CREATE POLICY "Patients can view their own appointments" 
ON appointments FOR SELECT 
USING (auth.uid() = patient_id);

CREATE POLICY "Patients can insert their own appointments" 
ON appointments FOR INSERT 
WITH CHECK (true);

CREATE POLICY "Doctors can view their appointments" 
ON appointments FOR SELECT 
USING (auth.uid() = doctor_id);
```

2. Set up proper authentication flows in your frontend

## 📞 Support

For any issues or questions about setting up your Supabase backend, please contact:

**M Aftab Akram**
- Email: ranaaftabakram982@gmail.com
- Phone: +923087917014

---

© 2023 MediCare. All rights reserved.