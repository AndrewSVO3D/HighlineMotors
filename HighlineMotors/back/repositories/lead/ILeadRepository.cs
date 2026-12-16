using back.models.leads;

namespace back.repositories.lead;

public interface ILeadRepository
{
    Task<List<Lead>> GetAllAsync();
    Task<Lead?> GetByIdAsync(long leadId);
    Task<List<Lead>> FindAsync(long? customerId, string? vin);
}
