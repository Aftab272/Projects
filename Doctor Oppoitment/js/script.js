// Custom JavaScript for MediCare Doctor Appointment
import { supabase, sendAppointmentSMS } from './supabase.js'

document.addEventListener('DOMContentLoaded', function() {
    // Smooth scrolling for navigation links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                window.scrollTo({
                    top: target.offsetTop - 70,
                    behavior: 'smooth'
                });
            }
        });
    });

    // Form validation and submission for contact form
    const contactForm = document.querySelector('#contact form');
    if (contactForm) {
        contactForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const name = document.getElementById('name').value;
            const email = document.getElementById('email').value;
            const message = document.getElementById('message').value;
            
            if (name && email && message) {
                alert('Thank you for your message! We will get back to you soon.');
                contactForm.reset();
            } else {
                alert('Please fill in all required fields.');
            }
        });
    }

    // Newsletter subscription
    const newsletterButton = document.querySelector('.input-group button');
    if (newsletterButton) {
        newsletterButton.addEventListener('click', function() {
            const emailInput = this.parentElement.querySelector('input');
            if (emailInput.value && validateEmail(emailInput.value)) {
                alert('Thank you for subscribing to our newsletter!');
                emailInput.value = '';
            } else {
                alert('Please enter a valid email address.');
            }
        });
    }

    // Email validation helper
    function validateEmail(email) {
        const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return re.test(email);
    }

    // Initialize tooltips
    var tooltipTriggerList = [].slice.call(document.querySelectorAll('[data-bs-toggle="tooltip"]'));
    var tooltipList = tooltipTriggerList.map(function (tooltipTriggerEl) {
        return new bootstrap.Tooltip(tooltipTriggerEl);
    });

    // Animation on scroll
    const animateOnScroll = function() {
        const elements = document.querySelectorAll('.card, .section-title');
        
        elements.forEach(element => {
            const elementPosition = element.getBoundingClientRect().top;
            const screenPosition = window.innerHeight / 1.3;
            
            if (elementPosition < screenPosition) {
                element.classList.add('fadeInUp');
            }
        });
    };

    // Listen for scroll events
    window.addEventListener('scroll', animateOnScroll);
    
    // Trigger once on load
    animateOnScroll();
    
    // Load services from Supabase
    loadServices();
    
    // Appointment form submission with Supabase integration
    const appointmentForm = document.getElementById('appointmentForm');
    if (appointmentForm) {
        // Set min date for appointment to today
        const today = new Date().toISOString().split('T')[0];
        document.getElementById('appointmentDate').min = today;
        
        appointmentForm.addEventListener('submit', async function(e) {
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
            
            // Simple validation
            if (!formData.full_name || !formData.phone || !formData.email || 
                !formData.appointment_type || !formData.department || 
                !formData.appointment_date || !formData.appointment_time) {
                alert('Please fill in all required fields.');
                return;
            }
            
            try {
                // Show loading state
                const submitButton = appointmentForm.querySelector('button[type="submit"]');
                const originalText = submitButton.innerHTML;
                submitButton.innerHTML = '<span class="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span> Processing...';
                submitButton.disabled = true;
                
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
                                date_of_birth: formData.date_of_birth || null,
                                gender: formData.gender || null
                            }
                        ])
                        .select()
                        .single();
                    
                    if (error) throw error;
                    patient = data;
                } else if (patientError && patientError.code !== 'PGRST116') {
                    throw patientError;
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
                            symptoms: formData.symptoms || null,
                            consultation_fee: 80.00,
                            booking_fee: 10.00,
                            total_amount: 90.00,
                            status: 'confirmed'
                        }
                    ])
                    .select(`
                        *,
                        doctors(full_name, specialization),
                        patients(full_name, phone)
                    `)
                    .single();
                
                if (appointmentError) throw appointmentError;
                
                // Send SMS confirmation to patient
                const smsDetails = {
                    patientName: appointment.patients.full_name,
                    doctorName: appointment.doctors.full_name,
                    appointmentDate: appointment.appointment_date,
                    appointmentTime: appointment.appointment_time,
                    appointmentType: appointment.appointment_type
                };
                
                await sendAppointmentSMS(patient.patients.phone, smsDetails);
                
                // Show success message with appointment details
                showAppointmentConfirmation(appointment);
                appointmentForm.reset();
                
                // Reset form to today's date
                document.getElementById('appointmentDate').min = today;
                
            } catch (error) {
                console.error('Error booking appointment:', error);
                alert('Error booking appointment. Please try again.');
            } finally {
                // Reset button state
                const submitButton = appointmentForm.querySelector('button[type="submit"]');
                submitButton.innerHTML = 'Confirm Appointment';
                submitButton.disabled = false;
            }
        });
    }
});

// Function to show appointment confirmation with details
function showAppointmentConfirmation(appointment) {
    // Create a detailed confirmation message
    const confirmationMessage = `
Appointment Confirmed Successfully!
    
Patient: ${appointment.patients.full_name}
Doctor: Dr. ${appointment.doctors.full_name} (${appointment.doctors.specialization})
Date: ${appointment.appointment_date}
Time: ${appointment.appointment_time}
Type: ${appointment.appointment_type}
Status: ${appointment.status}
    
A confirmation SMS has been sent to your phone.
    
Thank you for choosing MediCare!
    `;
    
    // Show the confirmation
    alert(confirmationMessage);
    
    // Optional: Show a toast notification or update the UI
    showNotification('Appointment booked successfully!', 'success');
}

// Function to show visual notifications
function showNotification(message, type = 'info') {
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `alert alert-${type} position-fixed top-0 end-0 m-3`;
    notification.style.zIndex = '9999';
    notification.style.maxWidth = '400px';
    notification.innerHTML = `
        <div class="d-flex align-items-center">
            <i class="fas ${type === 'success' ? 'fa-check-circle' : type === 'error' ? 'fa-exclamation-circle' : 'fa-info-circle'} me-2"></i>
            <div>${message}</div>
            <button type="button" class="btn-close ms-auto" data-bs-dismiss="alert" aria-label="Close"></button>
        </div>
    `;
    
    // Add to document
    document.body.appendChild(notification);
    
    // Auto remove after 5 seconds
    setTimeout(() => {
        if (notification.parentNode) {
            notification.parentNode.removeChild(notification);
        }
    }, 5000);
}

// Function to dynamically update appointment summary
function updateAppointmentSummary() {
    // This would typically fetch data from the form and update the summary card
    console.log("Appointment summary updated");
}

// Function to load services from Supabase and render them
async function loadServices() {
    try {
        const { data: services, error } = await supabase
            .from('services')
            .select('*')
            .eq('is_active', true)
            .order('sort_order');
        
        if (error) {
            console.error('Error fetching services:', error);
            return;
        }
        
        // Render services if we have data
        if (services && services.length > 0) {
            renderServices(services);
        }
    } catch (error) {
        console.error('Error loading services:', error);
    }
}

// Function to render services dynamically
function renderServices(services) {
    const servicesContainer = document.querySelector('#services .row');
    
    if (!servicesContainer) return;
    
    // Clear existing content
    servicesContainer.innerHTML = '';
    
    // Create service cards
    services.forEach(service => {
        const serviceCard = document.createElement('div');
        serviceCard.className = 'col-md-6 col-lg-3';
        serviceCard.innerHTML = `
            <div class="card border-0 shadow-sm h-100">
                <div class="card-body text-center p-4">
                    <div class="icon-box ${service.background_class} rounded-circle p-3 d-inline-block mb-4">
                        <i class="${service.icon_class} ${service.text_class} fs-2"></i>
                    </div>
                    <h5 class="card-title">${service.title}</h5>
                    <p class="card-text text-muted">${service.description}</p>
                </div>
            </div>
        `;
        
        servicesContainer.appendChild(serviceCard);
    });
}