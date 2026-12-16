using back.dtos.customer;
using back.services;
using Microsoft.AspNetCore.Mvc;

namespace back.Controllers;

/// <summary>
/// The CustomerController class is dedicated to being an API controller for the Customer object. CustomerController inherits from ControllerBase, a given class for writing APIs.
/// any calls or traffic sent to api/customers is handled in the controller layer. in this layer a request gets matched to a defined method and does two things:
/// controller passes to the service layer and returns a response (200 OK or 404 Not Found, 500 Server Error, etc).
/// 
/// </summary>

[ApiController]
[Route("api/customers")]
public class CustomerController : ControllerBase
{
    // ---------- Dependencies ----------

    private readonly ICustomerService _customerService;  // reading the methods from the customerService interface 

    public CustomerController(ICustomerService customerService) // passing in the customerService so it can be used by each endpoint 
    {
        _customerService = customerService;
    }

    // ---------- Customers: reads (GET) ----------

    // GET api/customers → all customers. GET api/customers?search=smith&limit=50 → matches only.
    // GET api/customers?ids=1,2,3 → just those customers.
    [HttpGet]
    public async Task<ActionResult<List<GetCustomerResponse>>> GetAll( // get all customers  
        [FromQuery] string? search, [FromQuery] string? ids, [FromQuery] int? limit)
    {
        if (search is null && ids is null && limit is null)
            return Ok(await _customerService.GetAllAsync());

        List<long>? idList = ids?.Split(',', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries)
            .Select(long.Parse).ToList();
        return Ok(await _customerService.SearchAsync(search, idList, limit ?? 50));
    }

    [HttpGet("{customerId:long}")]
    public async Task<ActionResult<GetCustomerResponse>> GetById(long customerId) // get by customerId  
        => Ok(await _customerService.GetByIdAsync(customerId));

    // ---------- Customers: writes (POST, PATCH) ----------

    [HttpPost]
    public async Task<ActionResult<GetCustomerResponse>> Create(AddCustomerRequest request) // pass in a request for the service layer for a new customer object 
    {
        GetCustomerResponse response = await _customerService.CreateAsync(request); // request to make the new customer object 
        return CreatedAtAction(nameof(GetById), new { customerId = response.customerId }, response);  // return by the  customerID, the newly created customer object with all data. 
    }

    [HttpPatch("{customerId:long}")]
    public async Task<ActionResult<GetCustomerResponse>> Update(long customerId, UpdateCustomerRequest request) // GetCustomerResponse DTO (data transfer object) for selected customer object data fields. the customerID and a new update request is necessary. 
        => Ok(await _customerService.UpdateAsync(customerId, request)); // returns the update with customer ID and its request 
}