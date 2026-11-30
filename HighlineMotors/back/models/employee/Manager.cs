namespace back.models.employee;

public class Manager : Employee
{
    public string? Department { get; internal set; }   // nullable column -> string?
}