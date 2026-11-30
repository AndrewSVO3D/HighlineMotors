using back.dtos.employee;
using back.services.employee;
using Microsoft.AspNetCore.Mvc;

namespace back.Controllers;

[ApiController]
[Route("api/employees")]
public class EmployeeController : ControllerBase
{
    // ---------- Dependencies ----------

    private readonly IEmployeeService _employeeService;

    public EmployeeController(IEmployeeService employeeService)
    {
        _employeeService = employeeService;
    }

    // ---------- Employees: reads (GET) ----------

    [HttpGet]
    public async Task<ActionResult<List<GetEmployeeResponse>>> GetAll()
        => Ok(await _employeeService.GetAllAsync());

    [HttpGet("{employeeId:long}")]
    public async Task<ActionResult<GetEmployeeResponse>> GetById(long employeeId)
        => Ok(await _employeeService.GetByIdAsync(employeeId));

    // ---------- Employees: writes (POST, PATCH) ----------

    [HttpPost]
    public async Task<ActionResult<GetEmployeeResponse>> Create(AddEmployeeRequest request)
    {
        GetEmployeeResponse response = await _employeeService.CreateAsync(request);
        return CreatedAtAction(nameof(GetById), new { employeeId = response.EmployeeId }, response);
    }

    [HttpPatch("{employeeId:long}")]
    public async Task<ActionResult<GetEmployeeResponse>> Update(long employeeId, UpdateEmployeeRequest request)
        => Ok(await _employeeService.UpdateAsync(employeeId, request));
}