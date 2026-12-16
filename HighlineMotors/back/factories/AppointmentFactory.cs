using back.dtos.appointment;
using back.models.appointment;

namespace back.factories;

public static class AppointmentFactory
{
    public static Appointment Create(AddAppointmentRequest request) => request.Type switch
    {
        AppointmentType.TEST_DRIVE => CreateTestDrive(request), // return new test drive appointment with matching details of AddAppointmentRequest 
        AppointmentType.SERVICE    => CreateServiceAppointment(request), // return new service appointment with matching details of AddAppointmentRequest 
        _ => throw new ArgumentException($"Unknown appointment type: {request.Type}") // throw exception if we do not know the appointment type 
    };

    private static TestDriveAppointment CreateTestDrive(AddAppointmentRequest request)
    {
        if (!request.SalespersonId.HasValue) // if salesperson id is not entered, throw an exception
            throw new ArgumentException($"{nameof(request.SalespersonId)} is required for a test drive");
        
        var appointment = new TestDriveAppointment // create new test drive appointment 
        {
            SalespersonId = request.SalespersonId.Value, // get the id of the salesperson from the request
            Route = request.Route // get the route of the test drive from the request 
        };
        AppointmentDetails(appointment, request); // combine standard appointment details with the request data 
        return appointment; // return a test drive appointment 
    }

    private static ServiceAppointment CreateServiceAppointment(AddAppointmentRequest request)
    {
        if (string.IsNullOrWhiteSpace(request.Vin)) // if vin does not exist, throw an error
            throw new ArgumentException($"{nameof(request.Vin)} is required for a service appointment");
        if (string.IsNullOrWhiteSpace(request.Issue)) // if issue message is not filled out, throw an error
            throw new ArgumentException($"{nameof(request.Issue)} is required for a service appointment");

        var appointment = new ServiceAppointment // create new service appointment 
        {
            Vin = request.Vin, // get the vin from the request
            Issue = request.Issue, // get the issue from the request 
            Status = AppointmentStatus.SCHEDULED // new appointment has a scheduled status which is set here 
        };
        AppointmentDetails(appointment, request); // combine standard appointment details with the request data 
        return appointment;
    }
    private static void AppointmentDetails(Appointment appointment, AddAppointmentRequest request)
    {
        appointment.CustomerId = request.CustomerId;
        appointment.Date = request.Date;
        appointment.Time = request.Time;
        appointment.Note = request.Note;
    } // standard appointment details 
}