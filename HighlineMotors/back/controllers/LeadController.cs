using back.dtos.lead;
using back.services.lead;
using Microsoft.AspNetCore.Mvc;

namespace back.Controllers;

/// <summary>
/// API controller for leads (read only). GET api/leads → 200 + every lead,
/// GET api/leads/{leadId} → 200 + one lead, or 404 if it doesn't exist.
/// Filters: GET api/leads?customerId=12 or GET api/leads?vin=... → only matching leads.
/// The front end uses this to show which customers are interested in which vehicles.
/// </summary>

[ApiController]
[Route("api/leads")]
public class LeadController : ControllerBase
{
    // ---------- Dependencies ----------

    private readonly ILeadService _leadService;

    public LeadController(ILeadService leadService)
    {
        _leadService = leadService;
    }

    // ---------- Leads: reads (GET) ----------

    // GET api/leads → all leads. Optional filters: ?customerId=12 or ?vin=...
    [HttpGet]
    public async Task<ActionResult<List<GetLeadResponse>>> GetAll([FromQuery] long? customerId, [FromQuery] string? vin)
    {
        if (customerId is null && vin is null)
            return Ok(await _leadService.GetAllAsync());
        return Ok(await _leadService.FindAsync(customerId, vin));
    }

    [HttpGet("{leadId:long}")]
    public async Task<ActionResult<GetLeadResponse>> GetById(long leadId)
        => Ok(await _leadService.GetByIdAsync(leadId));
}
