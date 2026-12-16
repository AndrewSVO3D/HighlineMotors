using back.dtos.deal;
using back.models.leads;

namespace back.services.deal;

public interface IDealService 
{
    Task<List<GetDealResponse>> GetAllAsync();
    Task<GetDealResponse> GetByIdAsync(long dealId);
    Task<List<GetDealResponse>> FindAsync(string? vin, long? customerId, DealStatus? status);
    Task<GetDealResponse> CloseAsync(long dealId);
    
}