import { createClient } from '@supabase/supabase-js'

// Replace these with your actual Supabase project URL and anon key
// You'll get these values from your Supabase project dashboard
const supabaseUrl = process.env.VITE_SUPABASE_URL || 'YOUR_SUPABASE_PROJECT_URL'
const supabaseAnonKey = process.env.VITE_SUPABASE_ANON_KEY || 'YOUR_SUPABASE_ANON_KEY'

// Create and export the Supabase client
export const supabase = createClient(supabaseUrl, supabaseAnonKey)

// Function to get the current user
export async function getCurrentUser() {
  const { data: { user } } = await supabase.auth.getUser()
  return user
}

// Function to sign up a new user
export async function signUp(email, password) {
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
  })
  return { data, error }
}

// Function to sign in a user
export async function signIn(email, password) {
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  })
  return { data, error }
}

// Function to sign out
export async function signOut() {
  const { error } = await supabase.auth.signOut()
  return error
}

// Function to get all doctors
export async function getDoctors() {
  const { data, error } = await supabase
    .from('doctors')
    .select('*')
    .order('full_name')
  
  return { data, error }
}

// Function to get all departments
export async function getDepartments() {
  const { data, error } = await supabase
    .from('departments')
    .select('*')
    .order('name')
  
  return { data, error }
}

// Function to get all services
export async function getServices() {
  const { data, error } = await supabase
    .from('services')
    .select('*')
    .eq('is_active', true)
    .order('sort_order')
  
  return { data, error }
}

// Function to book an appointment
export async function bookAppointment(appointmentData) {
  const { data, error } = await supabase
    .from('appointments')
    .insert([appointmentData])
    .select()
    .single()
  
  return { data, error }
}

// Function to get patient appointments
export async function getPatientAppointments(patientId) {
  const { data, error } = await supabase
    .from('appointments')
    .select(`
      *,
      doctors(full_name, specialization),
      patients(full_name)
    `)
    .eq('patient_id', patientId)
    .order('appointment_date', { ascending: false })
  
  return { data, error }
}

// Function to send SMS confirmation via Supabase Edge Function
export async function sendAppointmentSMS(patientPhone, appointmentDetails) {
  try {
    // In a development environment, we'll simulate the SMS sending
    if (process.env.NODE_ENV === 'development' || supabaseUrl === 'YOUR_SUPABASE_PROJECT_URL') {
      console.log('SMS Simulation:', {
        to: patientPhone,
        patientName: appointmentDetails.patientName,
        doctorName: appointmentDetails.doctorName,
        appointmentDate: appointmentDetails.appointmentDate,
        appointmentTime: appointmentDetails.appointmentTime,
        appointmentType: appointmentDetails.appointmentType
      });
      
      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      return { success: true, message: 'SMS would be sent in production environment' };
    }
    
    // Call the Supabase Edge Function in production
    const response = await fetch(`${supabaseUrl}/functions/v1/send-appointment-sms`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${supabaseAnonKey}`
      },
      body: JSON.stringify({
        to: patientPhone,
        patientName: appointmentDetails.patientName,
        doctorName: appointmentDetails.doctorName,
        appointmentDate: appointmentDetails.appointmentDate,
        appointmentTime: appointmentDetails.appointmentTime,
        appointmentType: appointmentDetails.appointmentType
      })
    });

    const result = await response.json();
    
    if (!response.ok) {
      throw new Error(result.error || 'Failed to send SMS');
    }
    
    return { success: true, message: 'SMS sent successfully', data: result };
  } catch (error) {
    console.error('Error sending SMS:', error);
    return { success: false, message: error.message };
  }
}