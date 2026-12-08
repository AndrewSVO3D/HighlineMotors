using HighlineMotors;

namespace back.models.leads;

public class Deal
{
    public long DealId { get; internal set; }
    public long LeadId { get; internal set; }
    public Lead Lead { get; internal set; } = null!;
    public string Vin { get; internal set; } = null!;
    public Vehicle Vehicle { get; internal set; } = null!;
    public decimal DealPrice { get; internal set; }
    public DealStatus Status { get; set; }            // observer enum 
    public string? TradeVin { get; internal set; }
    public decimal? TradeInValue { get; internal set; }
}