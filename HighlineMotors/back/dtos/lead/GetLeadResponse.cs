using back.models.leads;

namespace back.dtos.lead;

public record GetLeadResponse(
    long leadId,
    long customerId,
    long salespersonId,
    DateOnly leadDate,
    LeadStatus leadStatus,
    List<string> interestedVins) // VINs from the vehicle_lead join table
{
}
