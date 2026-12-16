using back.dtos.appointment;
using back.factories;
using back.models.appointment;
using back.repositories.appointment;

namespace back.services;

public class AppointmentService : IAppointmentService
{
    // ---------- Dependencies ----------
    private readonly IAppointmentRepository _repo;
    public AppointmentService(IAppointmentRepository repo) => _repo = repo;

    // ---------- Reads ----------
    public async Task<List<GetAppointmentResponse>> GetAllAsync() =>
        (await _repo.GetAllAsync()).Select(ToResponse).ToList();

    public async Task<List<GetAppointmentResponse>> GetByTypeAsync(AppointmentType type) => type switch
    {
        AppointmentType.SERVICE    => (await _repo.GetAllServiceAppointmentsAsync()).Select(ToResponse).ToList(),
        AppointmentType.TEST_DRIVE => (await _repo.GetAllTestDriveAppointmentsAsync()).Select(ToResponse).ToList(),
        _ => throw new ArgumentException($"Unknown appointment type: {type}")
    };

    public async Task<List<GetAppointmentResponse>> GetAllByCustomerIdAsync(long customerId) =>
        (await _repo.GetAllByCustomerIdAsync(customerId)).Select(ToResponse).ToList();

    public async Task<List<GetAppointmentResponse>> FindAsync(long? customerId, DateOnly? from, DateOnly? to) =>
        (await _repo.FindAsync(customerId, from, to)).Select(ToResponse).ToList();

    public async Task<GetAppointmentResponse?> GetByIdAsync(long appointmentId)
    {
        Appointment? appointment = await _repo.GetByIdAsync(appointmentId);
        return appointment is null ? null : ToResponse(appointment);
    }

    // ---------- Writes ----------
    public async Task<GetAppointmentResponse> CreateAsync(AddAppointmentRequest request)
    {
        Appointment appointment = AppointmentFactory.Create(request);   // Simple Factory picks the type

        if (appointment is ServiceAppointment service && request.ServiceTypeIds is { Count: > 0 })
        {
            List<long> ids = request.ServiceTypeIds.Distinct().ToList();
            List<ServiceType> types = await _repo.GetServiceTypesAsync(ids);
            if (types.Count != ids.Count)
                throw new ArgumentException("One or more service type ids don't exist");
            service.ServiceTypes = types;
        }

        await _repo.AddAsync(appointment);
        return ToResponse(appointment);
    }

    public async Task<GetAppointmentResponse?> UpdateAsync(long appointmentId, UpdateAppointmentRequest request)
    {
        Appointment? appointment = await _repo.GetByIdForUpdateAsync(appointmentId);
        if (appointment is null) return null;

        // shared fields: only change what was sent
        if (request.Date is not null) appointment.Date = request.Date.Value;
        if (request.Time is not null) appointment.Time = request.Time.Value;
        if (request.Note is not null) appointment.Note = request.Note;

        // type-specific fields: reject ones that don't belong to this type
        switch (appointment)
        {
            case TestDriveAppointment testDrive:
                if (request.Issue is not null || request.Status is not null)
                    throw new ArgumentException("Issue and Status only apply to service appointments");
                if (request.Route is not null) testDrive.Route = request.Route;
                break;

            case ServiceAppointment service:
                if (request.Route is not null)
                    throw new ArgumentException("Route only applies to test drives");
                if (request.Issue is not null) service.Issue = request.Issue;
                if (request.Status is not null) service.Status = request.Status.Value;
                break;
        }

        await _repo.SaveAsync();
        return await GetByIdAsync(appointmentId);   // re-read so navs/service types are filled
    }

    // Map C# object to Postgres table 
    private static GetAppointmentResponse ToResponse(Appointment a)
    {
        var testDrive = a as TestDriveAppointment;
        var service   = a as ServiceAppointment;

        return new GetAppointmentResponse(
            AppointmentId:  a.AppointmentId,
            AppointmentType:           testDrive is not null ? AppointmentType.TEST_DRIVE : AppointmentType.SERVICE,
            CustomerId:     a.CustomerId,
            Date:           a.Date,
            Time:           a.Time,
            Note:           a.Note,
            SalespersonId:  testDrive?.SalespersonId,
            Route:          testDrive?.Route,
            Vin:            service?.Vin,
            Issue:          service?.Issue,
            ServiceTypeIds: service?.ServiceTypes.Select(t => t.ServiceTypeId).ToList(),
            Status:         service?.Status);
    }
}