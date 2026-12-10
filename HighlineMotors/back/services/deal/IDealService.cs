using back.dtos.deal;

namespace back.services.deal;

public interface IDealService 
{
    Task<List<GetDealResponse>> GetAllAsync();
    Task<GetDealResponse> GetByIdAsync(long dealId);
    Task<GetDealResponse> CloseAsync(long dealId);
    
}