namespace back.dtos.sale;

public record GetSaleResponse(
    long saleId,
    long dealId,
    long salespersonId,
    DateOnly? saleDate,
    string vin,
    decimal? tax
    )
{
}