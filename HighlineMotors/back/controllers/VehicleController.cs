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

    // ---------- Vehicles: reads (GET) ----------

    [HttpGet]
    public async Task<ActionResult<List<VehicleSummaryResponse>>> GetAll()
        => Ok(await _service.GetAllAsync());

    [HttpGet("{vin}")]
    public async Task<ActionResult<VehicleResponse>> GetByVin(string vin)
        => Ok(await _service.GetByVinAsync(vin));

    // ---------- Vehicles: writes (POST, PATCH) ----------

    [HttpPost]
    public async Task<ActionResult<VehicleResponse>> CreateAsync(CreateVehicleRequest request)
    {
        VehicleResponse response = await _service.CreateAsync(request);
        return CreatedAtAction(nameof(GetByVin), new { vin = response.Vin }, response);
    }

    [HttpPatch("{vin}")]
    public async Task<ActionResult<VehicleResponse>> Update(string vin, UpdateVehicleRequest request)
        => Ok(await _service.UpdateAsync(vin, request));

    // ---------- Vehicle Service History: /api/vehicles/{vin}/history ----------

    [HttpGet("{vin}/history")]
    public async Task<ActionResult<List<VehicleHistoryResponse>>> GetHistory(string vin)
        => Ok(await _service.GetHistoryAsync(vin));

    [HttpPost("{vin}/history")]
    public async Task<ActionResult<VehicleHistoryResponse>> AddHistory(string vin, AddVehicleHistoryRequest request)
    {
        VehicleHistoryResponse created = await _service.AddHistoryAsync(vin, request);
        return CreatedAtAction(nameof(GetHistory), new { vin }, created);
    }
}