using back.models.leads;

namespace back.dtos.deal;

public record GetDealResponse(
    long dealId,
    long leadId,
    string vin,
    decimal dealPrice,
    DealStatus status,
    string? tradeVin,
    decimal? tradeInValue,
    long? saleId, // null while PENDING
    DateOnly? saleDate,
    decimal? tax,
    decimal? commissionAmount)
{
}