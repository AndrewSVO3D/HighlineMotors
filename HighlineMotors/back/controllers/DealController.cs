using back.dtos.deal;
using back.models.leads;
using back.services.deal;
using Microsoft.AspNetCore.Mvc;

namespace HighlineMotors.back.controllers;

/// <summary>
/// The DealController class is dedicated to being an API controller for the Deal object. DealController inherits from ControllerBase, a given class for writing APIs.
/// any calls or traffic sent to api/deals is handled in the controller layer. in this layer a request gets matched to a defined method and does two things:
/// controller passes to the service layer and returns a response (200 OK or 404 Not Found, 500 Server Error, etc).
/// </summary>

[ApiController]
[Route("api/deals")]
public class DealController : ControllerBase
{
    private readonly IDealService _dealService;

    public DealController(IDealService dealService)
    {
        _dealService = dealService;
    }

    // GET api/deals → all deals. Optional filters: ?vin=...&customerId=12&status=PENDING
    [HttpGet]
    public async Task<ActionResult<List<GetDealResponse>>> GetAll(
        [FromQuery] string? vin, [FromQuery] long? customerId, [FromQuery] DealStatus? status)
    {
        if (vin is null && customerId is null && status is null)
            return Ok(await _dealService.GetAllAsync());
        return Ok(await _dealService.FindAsync(vin, customerId, status));
    }

    [HttpGet("{dealId:long}")]
    public async Task<ActionResult<GetDealResponse>> GetById(long dealId) =>
        Ok(await _dealService.GetByIdAsync(dealId));

    [HttpPatch("{dealId:long}/close")]
    public async Task<ActionResult<GetDealResponse>> Close(long dealId) => Ok(await _dealService.CloseAsync(dealId));
}