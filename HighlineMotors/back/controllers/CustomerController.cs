using System.ComponentModel.DataAnnotations;
using back.dtos.customer;
using back.models.customer;
using back.services;
using Microsoft.AspNetCore.Mvc;
namespace back.Controllers;

[ApiController]
[Route("api/customers")]
public class CustomerController : ControllerBase
{
    private readonly ICustomerService _customerService;

    public CustomerController(ICustomerService customerService)
    {
        _customerService = customerService;
    }

    [HttpGet]
    public async Task<ActionResult<List<GetCustomerResponse>>> GetAll()
        => Ok(await _customerService.GetAllAsync());

    [HttpGet("{customerId:long}")]
    public async Task<ActionResult<GetCustomerResponse>> GetById(long customerId)
        => Ok(await _customerService.GetByIdAsync(customerId));
}
