using back.dtos.customer;
using back.services;
using Microsoft.AspNetCore.Mvc;

namespace back.Controllers;

[ApiController]
[Route("api/customers")]
public class CustomerController : ControllerBase
{
    // ---------- Dependencies ----------

    private readonly ICustomerService _customerService; // the controller only talks to the service

    public CustomerController(ICustomerService customerService)
    {
        _customerService = customerService;
    }

    // ---------- Customers: reads (GET) ----------

    [HttpGet]
    public async Task<ActionResult<List<GetCustomerResponse>>> GetAll()
        => Ok(await _customerService.GetAllAsync());

    [HttpGet("{customerId:long}")]
    public async Task<ActionResult<GetCustomerResponse>> GetById(long customerId)
        => Ok(await _customerService.GetByIdAsync(customerId));

    // ---------- Customers: writes (POST, PATCH) ----------

    [HttpPost]
    public async Task<ActionResult<GetCustomerResponse>> Create(AddCustomerRequest request)
    {
        GetCustomerResponse response = await _customerService.CreateAsync(request);
        return CreatedAtAction(nameof(GetById), new { customerId = response.customerId }, response); // 201 + link to the new customer
    }

    [HttpPatch("{customerId:long}")]
    public async Task<ActionResult<GetCustomerResponse>> Update(long customerId, UpdateCustomerRequest request)
        => Ok(await _customerService.UpdateAsync(customerId, request));
}