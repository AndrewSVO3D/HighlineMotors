using back.dtos.deal;
using back.models.leads;
using back.services.deal;
using Microsoft.AspNetCore.Mvc;

namespace HighlineMotors.back.controllers;

[ApiController]
[Route("api/deals")]
public class DealController : ControllerBase
{
    private readonly IDealService _dealService;

    public DealController(IDealService dealService)
    {
        _dealService = dealService;
    }

    [HttpGet]
    public async Task<ActionResult<List<GetDealResponse>>> GetAll() => Ok(await _dealService.GetAllAsync());

    [HttpGet("{dealId:long}")]
    public async Task<ActionResult<GetDealResponse>> GetById(long dealId) =>
        Ok(await _dealService.GetByIdAsync(dealId));

    [HttpPatch("{dealId:long}/close")]
    public async Task<ActionResult<GetDealResponse>> Close(long dealId) => Ok(await _dealService.CloseAsync(dealId));
}