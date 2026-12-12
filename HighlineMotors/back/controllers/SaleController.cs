using back.dtos.sale;
using back.services.sale;
using Microsoft.AspNetCore.Mvc;

namespace HighlineMotors.back.controllers;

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