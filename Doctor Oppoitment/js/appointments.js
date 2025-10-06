// Appointments page JavaScript for MediCare
import { supabase } from './supabase.js'

document.addEventListener('DOMContentLoaded', function() {
    // Load appointments when page loads
    loadAppointments();
    
    // Refresh button event
    document.getElementById('refreshAppointments').addEventListener('click', loadAppointments);
    
    // Search functionality
    document.getElementById('searchAppointments').addEventListener('input', filterAppointments);
    
    // Filter by status
    document.getElementById('filterStatus').addEventListener('change', filterAppointments);
});

// Function to load appointments from Supabase
async function loadAppointments() {
    try {
        // Show loading state
        document.getElementById('loadingAppointments').classList.remove('d-none');
        document.getElementById('emptyAppointments').classList.add('d-none');
        document.getElementById('appointmentsList').innerHTML = '';
        
        // In a real implementation, you would get the current patient ID
        // For demo purposes, we'll simulate with a fixed ID
        const patientId = 1; // This would come from authentication in a real app
        
        // Fetch appointments from Supabase
        const { data: appointments, error } = await supabase
            .from('appointments')
            .select(`
                *,
                doctors(full_name, specialization),
                patients(full_name)
            `)
            .eq('patient_id', patientId)
            .order('appointment_date', { ascending: false });
        
        if (error) throw error;
        
        // Hide loading state
        document.getElementById('loadingAppointments').classList.add('d-none');
        
        // Display appointments or empty state
        if (appointments && appointments.length > 0) {
            renderAppointments(appointments);
        } else {
            document.getElementById('emptyAppointments').classList.remove('d-none');
        }
        
    } catch (error) {
        console.error('Error loading appointments:', error);
        document.getElementById('loadingAppointments').classList.add('d-none');
        showNotification('Error loading appointments. Please try again.', 'error');
    }
}

// Function to render appointments
function renderAppointments(appointments) {
    const appointmentsList = document.getElementById('appointmentsList');
    
    // Clear existing content
    appointmentsList.innerHTML = '';
    
    // Create appointment cards
    appointments.forEach(appointment => {
        const appointmentCard = document.createElement('div');
        appointmentCard.className = 'card border-0 shadow-sm mb-3';
        appointmentCard.innerHTML = `
            <div class="card-body">
                <div class="d-flex justify-content-between align-items-start">
                    <div>
                        <h5 class="card-title mb-1">Dr. ${appointment.doctors.full_name}</h5>
                        <p class="text-muted mb-2">${appointment.doctors.specialization}</p>
                        <div class="d-flex flex-wrap gap-3 mb-2">
                            <div>
                                <small class="text-muted">Date</small>
                                <div class="fw-bold">${formatDate(appointment.appointment_date)}</div>
                            </div>
                            <div>
                                <small class="text-muted">Time</small>
                                <div class="fw-bold">${appointment.appointment_time}</div>
                            </div>
                            <div>
                                <small class="text-muted">Type</small>
                                <div class="fw-bold">${appointment.appointment_type}</div>
                            </div>
                        </div>
                    </div>
                    <span class="badge bg-${getStatusColor(appointment.status)}">${appointment.status}</span>
                </div>
                <div class="d-flex gap-2 mt-3">
                    <button class="btn btn-sm btn-outline-primary" onclick="viewAppointment(${appointment.id})">
                        <i class="fas fa-eye me-1"></i> View Details
                    </button>
                    ${appointment.status === 'confirmed' ? `
                    <button class="btn btn-sm btn-outline-danger" onclick="cancelAppointment(${appointment.id})">
                        <i class="fas fa-times me-1"></i> Cancel
                    </button>
                    ` : ''}
                </div>
            </div>
        `;
        
        appointmentsList.appendChild(appointmentCard);
    });
}

// Function to format date
function formatDate(dateString) {
    const options = { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' };
    return new Date(dateString).toLocaleDateString('en-US', options);
}

// Function to get status color
function getStatusColor(status) {
    switch(status) {
        case 'confirmed': return 'success';
        case 'pending': return 'warning';
        case 'completed': return 'info';
        case 'cancelled': return 'secondary';
        default: return 'secondary';
    }
}

// Function to filter appointments
function filterAppointments() {
    const searchTerm = document.getElementById('searchAppointments').value.toLowerCase();
    const statusFilter = document.getElementById('filterStatus').value;
    
    // In a real implementation, you would filter the displayed appointments
    // For now, we'll just reload with filters
    console.log('Filtering appointments:', { searchTerm, statusFilter });
}

// Function to view appointment details
function viewAppointment(appointmentId) {
    // In a real implementation, you would show a modal with appointment details
    alert(`Viewing details for appointment #${appointmentId}`);
}

// Function to cancel appointment
function cancelAppointment(appointmentId) {
    if (confirm('Are you sure you want to cancel this appointment?')) {
        // In a real implementation, you would update the appointment status in Supabase
        alert(`Appointment #${appointmentId} has been cancelled.`);
        loadAppointments(); // Refresh the list
    }
}

// Function to show notifications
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