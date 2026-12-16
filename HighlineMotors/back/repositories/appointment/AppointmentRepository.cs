using back.data;
using back.models.appointment;
using Microsoft.EntityFrameworkCore;

namespace back.repositories.appointment;

public class AppointmentRepository : IAppointmentRepository
{
    // ---------- Dependencies ----------
    private readonly DatabaseContext _db;
    public AppointmentRepository(DatabaseContext db) => _db = db;

    // ---------- Reads ----------
    public Task<List<Appointment>> GetAllAsync() =>
        WithDetails().OrderBy(a => a.AppointmentId).ToListAsync();
    
    public Task<Appointment?> GetByIdForUpdateAsync(long appointmentId) =>
        _db.Appointments.FirstOrDefaultAsync(a => a.AppointmentId == appointmentId);
    
    public Task<List<Appointment>> GetAllByCustomerIdAsync(long customerId) =>
        WithDetails().Where(a => a.CustomerId == customerId)
                     .OrderBy(a => a.AppointmentId).ToListAsync();

    public Task<List<Appointment>> FindAsync(long? customerId, DateOnly? from, DateOnly? to)
    {
        IQueryable<Appointment> query = WithDetails();
        if (customerId is not null) query = query.Where(a => a.CustomerId == customerId);
        if (from is not null) query = query.Where(a => a.Date >= from);
        if (to is not null) query = query.Where(a => a.Date <= to);
        return query.OrderBy(a => a.Date).ThenBy(a => a.Time).ThenBy(a => a.AppointmentId).ToListAsync();
    }

    public Task<Appointment?> GetByIdAsync(long appointmentId) =>
        WithDetails().FirstOrDefaultAsync(a => a.AppointmentId == appointmentId);

    public Task<List<ServiceAppointment>> GetAllServiceAppointmentsAsync() =>
        _db.Appointments.OfType<ServiceAppointment>()
            .Include(s => s.Customer)
            .Include(s => s.Vehicle)
            .Include(s => s.ServiceTypes)
            .AsNoTracking()
            .OrderBy(s => s.AppointmentId)
            .ToListAsync();

    public Task<List<TestDriveAppointment>> GetAllTestDriveAppointmentsAsync() =>
        _db.Appointments.OfType<TestDriveAppointment>()
            .Include(t => t.Customer)
            .Include(t => t.Salesperson)
            .AsNoTracking()
            .OrderBy(t => t.AppointmentId)
            .ToListAsync();
    
    public Task<List<ServiceType>> GetServiceTypesAsync(List<long> ids) =>
        _db.Set<ServiceType>().Where(st => ids.Contains(st.ServiceTypeId)).ToListAsync();

    // ---------- Writes ----------
    public async Task<Appointment> AddAsync(Appointment appointment)
    {
        await _db.Appointments.AddAsync(appointment);
        await _db.SaveChangesAsync();   // appointment row, then test_drive/vehicle_service, then join rows
        return appointment;             // AppointmentId is filled in now
    }

    public Task SaveAsync() => _db.SaveChangesAsync();
    
    private IQueryable<Appointment> WithDetails() =>
        _db.Appointments
            .Include(a => a.Customer)
            .Include(a => ((ServiceAppointment)a).Vehicle)
            .Include(a => ((ServiceAppointment)a).ServiceTypes)
            .Include(a => ((TestDriveAppointment)a).Salesperson)
            .AsNoTracking();
}