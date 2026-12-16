using back.dtos.appointment;
using back.services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace back.Controllers;

[ApiController]
[Route("api/appointments")]
public class AppointmentController : ControllerBase
{
    private readonly IAppointmentService _service; // interface
    public AppointmentController(IAppointmentService service) => _service = service; // constructor passing in interface 

   // get all appointments
    [HttpGet]
    public async Task<ActionResult<List<GetAppointmentResponse>>> GetAllAppointments( // optional filters: ?customerId=12&from=2026-12-14&to=2026-12-20
        [FromQuery] long? customerId, [FromQuery] DateOnly? from, [FromQuery] DateOnly? to)
    {
        if (customerId is null && from is null && to is null)
            return Ok(await _service.GetAllAsync());
        return Ok(await _service.FindAsync(customerId, from, to)); // 200 + JSON list
    }
    
    // get a single appointment 
    [HttpGet("{appointmentId:long}")]
    public async Task<ActionResult<GetAppointmentResponse>> GetAppointment(long appointmentId)
    {
        GetAppointmentResponse? response = await _service.GetByIdAsync(appointmentId); // response will get a specific appointment ID from the request 
        return response is null ? NotFound() : Ok(response);  // return empty if not found. otherwise show object + JSON. 
    }
    // create new appointment
    [HttpPost]
    public async Task<ActionResult<GetAppointmentResponse>> CreateAppointment(AddAppointmentRequest request)  // use the AddAppointment request object to pass in
    {
        GetAppointmentResponse response = await _service.CreateAsync(request); // response will use request to create a new appointment from the request 
        return CreatedAtAction(nameof(GetAppointment), new { appointmentId = response.AppointmentId }, response); // returns a new appointment object 
    }

    // update appointment 
    [HttpPatch("{appointmentId:long}")]
    public async Task<ActionResult<GetAppointmentResponse>> UpdateAppointment(long appointmentId, UpdateAppointmentRequest request) // use appointment ID and a request object to pass in
    {
        GetAppointmentResponse? response = await _service.UpdateAsync(appointmentId, request); // resposne will use request to update an existing appointment from the request 
        return response is null ? NotFound() : Ok(response); // returns an updated appointment object 
    }
}