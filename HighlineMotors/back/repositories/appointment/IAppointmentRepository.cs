using back.models.appointment;

namespace back.repositories.appointment;

public interface IAppointmentRepository
{
 
    Task<List<Appointment>> GetAllAsync();
    Task<Appointment?> GetByIdForUpdateAsync(long appointmentId);
    Task<List<Appointment>> GetAllByCustomerIdAsync(long customerId);
    Task<Appointment?> GetByIdAsync(long appointmentId);
    Task<List<Appointment>> FindAsync(long? customerId, DateOnly? from, DateOnly? to);
    Task<List<ServiceAppointment>> GetAllServiceAppointmentsAsync();
    Task<List<TestDriveAppointment>> GetAllTestDriveAppointmentsAsync();
    Task<List<ServiceType>> GetServiceTypesAsync(List<long> ids);
    Task<Appointment> AddAsync(Appointment appointment);
    Task SaveAsync();
}