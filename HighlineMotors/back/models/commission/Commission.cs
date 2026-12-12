namespace back.models.leads;

public class Commission
{
    public long CommissionId { get; internal set; }
    public long SaleId { get; internal set; }
    public decimal? Amount { get; internal set; }
    public decimal? Rate { get; internal set; }
    public DateOnly? DatePaid { get; internal set; }   
}