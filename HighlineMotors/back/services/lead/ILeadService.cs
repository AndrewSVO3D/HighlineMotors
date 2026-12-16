using back.dtos.lead;

namespace back.services.lead;

public interface ILeadService
{
    Task<List<GetLeadResponse>> GetAllAsync();
    Task<GetLeadResponse> GetByIdAsync(long leadId);
    Task<List<GetLeadResponse>> FindAsync(long? customerId, string? vin);
}
