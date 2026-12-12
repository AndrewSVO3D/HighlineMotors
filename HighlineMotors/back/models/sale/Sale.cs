using System.ComponentModel.DataAnnotations;
using back.models.leads;

namespace back.models.sale;

public class Sale
{
    [Key] public long SaleId { get; internal set; }
    public long DealId { get; internal set; }
    public long SalespersonId { get; internal set; }
    public DateOnly SaleDate { get; internal set; }
    public decimal? Tax { get; internal set; }
    public List<Commission> Commissions { get; internal set; } = new();
    public Deal Deal { get; internal set; } = null!;
}