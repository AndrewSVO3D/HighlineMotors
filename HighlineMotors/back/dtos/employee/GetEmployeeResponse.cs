using back.models.employee;

namespace back.dtos.employee;

public record GetEmployeeResponse(
    long EmployeeId,
    string FirstName,
    string LastName,
    string Email,
    List<string> PhoneNumbers,
    EmployeeRole Role,
    string? Department,      
    decimal? CommissionRate, 
    int? SalesTarget);       