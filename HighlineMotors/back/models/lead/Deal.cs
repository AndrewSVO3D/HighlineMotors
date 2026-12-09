using back.models.sale;
using HighlineMotors;

namespace back.models.leads;

public class Deal
{
    private readonly List<IDealObserver> _observers = new();

    public void Attach(IDealObserver observer)
    {
        _observers.Add(observer);
    }

    public void Detach(IDealObserver observer)
    {
        _observers.Remove(observer);
    }

    public void NotifyDealClosed()
    {
        foreach (var observer in _observers)
        {
            observer.DealClosed(this);
        }
    }

    public void Close()
    {
        Status = DealStatus.ACCEPTED;
        NotifyDealClosed();
    }

    public long DealId { get; internal set; }
    public long LeadId { get; internal set; }
    public Lead Lead { get; internal set; } = null!;
    public string Vin { get; internal set; } = null!;
    public Vehicle Vehicle { get; internal set; } = null!;
    public decimal DealPrice { get; internal set; }
    public DealStatus Status { get; set; } // observer enum 
    public string? TradeVin { get; internal set; }
    public decimal? TradeInValue { get; internal set; }
    public Sale? Sale { get; internal set; }           
}