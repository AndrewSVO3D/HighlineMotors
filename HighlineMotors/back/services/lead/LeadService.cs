using back.dtos.lead;
using back.exceptions;
using back.models.leads;
using back.repositories.lead;

namespace back.services.lead;

public class LeadService : ILeadService
{
    // ---------- Dependencies ----------

    private readonly ILeadRepository _repository;

    public LeadService(ILeadRepository repository)
    {
        _repository = repository;
    }

    // ---------- Leads: reads ----------

    public async Task<List<GetLeadResponse>> GetAllAsync()
    {
        List<Lead> leads = await _repository.GetAllAsync();
        return leads.Select(ToResponse).ToList();
    }

    public async Task<List<GetLeadResponse>> FindAsync(long? customerId, string? vin)
    {
        List<Lead> leads = await _repository.FindAsync(customerId, vin);
        return leads.Select(ToResponse).ToList();
    }

    public async Task<GetLeadResponse> GetByIdAsync(long leadId)
    {
        Lead lead = await _repository.GetByIdAsync(leadId)
                    ?? throw new NotFoundException($"Lead {leadId} not found.");
        return ToResponse(lead);
    }

    // ---------- Mapper: model -> DTO ----------

    private static GetLeadResponse ToResponse(Lead lead) => new(
        lead.LeadId,
        lead.CustomerId,
        lead.SalespersonId,
        lead.LeadDate,
        lead.LeadStatus,
        lead.CustomerInterest.Select(v => v.Vin).ToList());
}
