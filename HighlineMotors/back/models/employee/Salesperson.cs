namespace back.models.employee;

public class Salesperson : Employee
{
    public decimal? CommissionRate { get; internal set; }   
    public int? SalesTarget { get; internal set; }         
}