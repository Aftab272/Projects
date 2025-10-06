# SMS Notifications Setup for Doctor Appointment System

This document provides instructions for setting up SMS notifications for appointment confirmations using Supabase Edge Functions and Twilio.

## 📋 Prerequisites

1. Twilio account with SMS capabilities
2. Supabase project with Edge Functions enabled
3. Twilio Account SID and Auth Token
4. Twilio phone number

## 🛠️ Setup Instructions

### 1. Create Twilio Account

1. Sign up at [Twilio](https://www.twilio.com/)
2. Get your Account SID and Auth Token from the Twilio Console
3. Purchase a Twilio phone number for sending SMS

### 2. Set Up Supabase Edge Functions

1. Install Supabase CLI:
   ```bash
   npm install -g supabase
   ```

2. Initialize Supabase functions in your project:
   ```bash
   supabase init
   ```

3. Create a new function for sending SMS:
   ```bash
   supabase functions new send-appointment-sms
   ```

### 3. Create the SMS Function

Create a file at `supabase/functions/send-appointment-sms/index.ts`:

```typescript
// Import necessary modules
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import twilio from "https://esm.sh/twilio@4.14.1";

// Get environment variables
const accountSid = Deno.env.get("TWILIO_ACCOUNT_SID");
const authToken = Deno.env.get("TWILIO_AUTH_TOKEN");
const twilioPhoneNumber = Deno.env.get("TWILIO_PHONE_NUMBER");

// Initialize Twilio client
const client = twilio(accountSid, authToken);

// Serve the function
serve(async (req) => {
  try {
    // Parse the request body
    const { to, patientName, doctorName, appointmentDate, appointmentTime, appointmentType } = await req.json();

    // Validate required fields
    if (!to || !patientName || !doctorName || !appointmentDate || !appointmentTime || !appointmentType) {
      return new Response(
        JSON.stringify({ error: "Missing required fields" }),
        { headers: { "Content-Type": "application/json" }, status: 400 }
      );
    }

    // Format the date for better readability
    const formattedDate = new Date(appointmentDate).toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });

    // Create the SMS message
    const message = `Hello ${patientName},

Your appointment with Dr. ${doctorName} has been confirmed.

Appointment Details:
- Type: ${appointmentType}
- Date: ${formattedDate}
- Time: ${appointmentTime}

Please arrive 15 minutes early.

Thank you for choosing MediCare!
`;

    // Send the SMS using Twilio
    const result = await client.messages.create({
      body: message,
      from: twilioPhoneNumber,
      to: to
    });

    // Return success response
    return new Response(
      JSON.stringify({ 
        success: true, 
        message: "SMS sent successfully",
        sid: result.sid 
      }),
      { headers: { "Content-Type": "application/json" }, status: 200 }
    );

  } catch (error) {
    console.error("Error sending SMS:", error);
    
    return new Response(
      JSON.stringify({ 
        success: false, 
        error: error.message 
      }),
      { headers: { "Content-Type": "application/json" }, status: 500 }
    );
  }
});
```

### 4. Set Environment Variables

Set the required environment variables in your Supabase project:

```bash
supabase secrets set TWILIO_ACCOUNT_SID=your_account_sid
supabase secrets set TWILIO_AUTH_TOKEN=your_auth_token
supabase secrets set TWILIO_PHONE_NUMBER=your_twilio_phone_number
```

### 5. Deploy the Function

Deploy the function to Supabase:

```bash
supabase functions deploy send-appointment-sms
```

### 6. Update Frontend to Use the Function

Update the `sendAppointmentSMS` function in `js/supabase.js`:

```javascript
// Function to send SMS confirmation via Supabase Edge Function
export async function sendAppointmentSMS(patientPhone, appointmentDetails) {
  try {
    // Call the Supabase Edge Function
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
```

## 🔧 Testing

To test the SMS functionality:

1. Book an appointment through your frontend
2. Check that the SMS is sent to the patient's phone number
3. Verify the SMS content includes all appointment details

## 🛡️ Security Considerations

1. Never expose Twilio credentials in client-side code
2. Always use environment variables for sensitive data
3. Validate phone numbers before sending SMS
4. Implement rate limiting to prevent abuse
5. Use Supabase Row Level Security to protect patient data

## 📞 Support

For any issues or questions about setting up SMS notifications, please contact:

**M Aftab Akram**
- Email: ranaaftabakram982@gmail.com
- Phone: +923087917014

---

© 2023 MediCare. All rights reserved.