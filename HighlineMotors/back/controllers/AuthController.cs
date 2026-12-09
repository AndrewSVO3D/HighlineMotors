using back.services.employee;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace back.controllers;

[ApiController]
[Route("api/auth")]
public class AuthController : ControllerBase
{
    private readonly IEmployeeService _employeeService;
    public AuthController(IEmployeeService employeeService) => _employeeService = employeeService;

    [Authorize]
    [HttpGet("me")]
    public async Task<ActionResult> Me()
    {
        string? uid = User.FindFirst("user_id")?.Value;
        if (uid == null) return Unauthorized();
        var employee = await _employeeService.GetByFirebaseUidAsync(uid);
        return employee == null ? Unauthorized() : Ok(employee);
    }

    [Authorize(Roles = "MANAGER")]
    [HttpGet("manager-only")]
    public async Task<ActionResult> ManagerOnly() => Ok("Manager action");
}