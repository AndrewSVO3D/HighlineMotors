
namespace back.models.leads;

public interface IDealObserver
{
    void DealClosed(Deal deal);
}