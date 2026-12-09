namespace back.models.leads;

using back.models.sale;

public class CommissionObserver : IDealObserver
{
    public void DealClosed(Deal deal)
    {
        decimal? commissionRate = deal.Lead.Salesperson.CommissionRate ?? 0;
    }
}