using back.dtos;
using back.services;
using Microsoft.AspNetCore.Mvc;

namespace back.Controllers;

[ApiController]
[Route("api/vehicles")]
public class VehiclesController : ControllerBase
{
    private readonly IVehicleService _service;

    public VehiclesController(IVehicleService service)
    {
        _service = service;
    }

    [HttpGet]
    public async Task<ActionResult<List<VehicleSummaryResponse>>> GetAll()
        => Ok(await _service.GetAllAsync());

    [HttpGet("{vin}")]
    public async Task<ActionResult<VehicleResponse>> GetByVin(string vin)
        => Ok(await _service.GetByVinAsync(vin));
}