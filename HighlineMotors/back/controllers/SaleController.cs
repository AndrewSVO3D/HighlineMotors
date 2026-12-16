using back.dtos.sale;
using back.services.sale;
using Microsoft.AspNetCore.Mvc;

namespace HighlineMotors.back.controllers;

/// <summary>
/// The SalesController class is dedicated to being an API controller for the Sale object. SaleController inherits from ControllerBase, a given class for writing APIs.
/// any calls or traffic sent to api/sales is handled in the controller layer. in this layer a request gets matched to a defined method and does two things:
/// controller passes to the service layer and returns a response (200 OK or 404 Not Found, 500 Server Error, etc).
/// </summary>

[ApiController]
[Route("api/sales")]
public class SaleController : ControllerBase
{
    private readonly ISaleService _saleService;

    public SaleController(ISaleService saleService)
    {
        _saleService = saleService;
    }

    // GET api/sales → all sales. Optional filters: ?vin=...&customerId=12&from=2026-12-01&to=2026-12-31
    [HttpGet]
    public async Task<ActionResult<List<GetSaleResponse>>> GetAll(
        [FromQuery] string? vin, [FromQuery] long? customerId, [FromQuery] DateOnly? from, [FromQuery] DateOnly? to)
    {
        if (vin is null && customerId is null && from is null && to is null)
            return Ok(await _saleService.GetAllAsync());
        return Ok(await _saleService.FindAsync(vin, customerId, from, to));
    }

    [HttpGet("{saleId:long}")]
    public async Task<ActionResult<GetSaleResponse>> GetById(long saleId) =>
        Ok(await _saleService.GetByIdAsync(saleId));
}