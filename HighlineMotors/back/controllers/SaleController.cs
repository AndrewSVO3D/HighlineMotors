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

    [HttpGet]
    public async Task<ActionResult<List<GetSaleResponse>>> GetAll() =>
        Ok(await _saleService.GetAllAsync());

    [HttpGet("{saleId:long}")]
    public async Task<ActionResult<GetSaleResponse>> GetById(long saleId) =>
        Ok(await _saleService.GetByIdAsync(saleId));
}