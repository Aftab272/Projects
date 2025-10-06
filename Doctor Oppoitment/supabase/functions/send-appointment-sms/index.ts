// Supabase Edge Function for sending appointment SMS notifications
export default async function sendAppointmentSMS(req) {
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

    // In a real implementation, you would integrate with Twilio here
    // For now, we'll just log the message that would be sent
    console.log(`SMS to ${to}: ${message}`);

    // Return success response
    return new Response(
      JSON.stringify({ 
        success: true, 
        message: "SMS sent successfully (simulated)",
        simulated: true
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
}