using back.dtos.dashboard;
using back.services.dashboard;
using Microsoft.AspNetCore.Mvc;

namespace back.Controllers;

/// <summary>
/// API controller for the dashboard. GET api/dashboard → 200 + counts (vehicles, leads,
/// appointments, sales) and short "latest" lists for the front end's Command center page.
/// </summary>

[ApiController]
[Route("api/dashboard")]
public class DashboardController : ControllerBase
{
    // ---------- Dependencies ----------

    private readonly IDashboardService _dashboardService;

    public DashboardController(IDashboardService dashboardService)
    {
        _dashboardService = dashboardService;
    }

    // ---------- Read (GET) ----------

    [HttpGet]
    public async Task<ActionResult<DashboardResponse>> Get()
        => Ok(await _dashboardService.GetAsync());
}
