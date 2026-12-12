namespace back.models.leads;

public class LeadClosedObserver : IDealObserver
{
    public void DealClosed(Deal deal)
    {
        deal.Lead.LeadStatus = LeadStatus.CLOSED;
    }
}