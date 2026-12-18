namespace back.models.leads;

using back.models.sale;

public class CommissionObserver : IDealObserver
{
    public void DealClosed(Deal deal)
    {
        decimal commissionRate = deal.Lead.Salesperson.CommissionRate ?? 0; // commission rate from salesperson
        decimal commissionAmount = Math.Round(deal.DealPrice * commissionRate / 100, 2); // calculate the amount of commission from the deal, round to the nearst cent
        Sale sale = new Sale // create a new sale 
        {
            DealId = deal.DealId, // set the deal ID
            SalespersonId = deal.Lead.SalespersonId, // get the salesperson
            SaleDate = DateOnly.FromDateTime(DateTime.Today) // record the date the sale is happening 
        };
        deal.Sale = sale; // set the deal's sale object to this sale 
        sale.Commissions.Add(new Commission { Amount = commissionAmount, Rate = commissionRate}); // add new commission 
    }
}   