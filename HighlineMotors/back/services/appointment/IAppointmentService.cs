using back.dtos.appointment;
using back.models.appointment;

namespace back.services;   // match where IEmployeeService lives

public interface IAppointmentService
{
    // reads
    Task<List<GetAppointmentResponse>> GetAllAsync();
    Task<List<GetAppointmentResponse>> GetByTypeAsync(AppointmentType type);
    Task<List<GetAppointmentResponse>> GetAllByCustomerIdAsync(long customerId);
    Task<GetAppointmentResponse?> GetByIdAsync(long appointmentId);
    Task<List<GetAppointmentResponse>> FindAsync(long? customerId, DateOnly? from, DateOnly? to);

    // writes
    Task<GetAppointmentResponse> CreateAsync(AddAppointmentRequest request);
    Task<GetAppointmentResponse?> UpdateAsync(long appointmentId, UpdateAppointmentRequest request);
}