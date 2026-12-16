using back.data;
using back.dtos.dashboard;
using back.models.appointment;
using back.models.leads;
using Microsoft.EntityFrameworkCore;

namespace back.repositories.dashboard;

// Read-only counts and "latest N" lists. Each method is one small SQL query.
public class DashboardRepository : IDashboardRepository
{
    // ---------- Dependencies ----------

    private readonly DatabaseContext _db;

    public DashboardRepository(DatabaseContext db)
    {
        _db = db;
    }

    // ---------- Counts ----------

    public Task<int> CountActiveLeadsAsync() =>
        _db.Leads.CountAsync(l => l.LeadStatus != LeadStatus.CLOSED);

    public Task<int> CountLeadsSinceAsync(DateOnly from) =>
        _db.Leads.CountAsync(l => l.LeadDate >= from);

    public Task<int> CountAppointmentsAsync(DateOnly from, DateOnly to) =>
        _db.Appointments.CountAsync(a => a.Date >= from && a.Date <= to);

    public Task<int> CountSalesAsync(DateOnly from, DateOnly to) =>
        _db.Sales.CountAsync(s => s.SaleDate >= from && s.SaleDate <= to);

    public async Task<int> SumSalesTargetsAsync() =>
        await _db.Employees.OfType<back.models.employee.Salesperson>().SumAsync(s => s.SalesTarget ?? 0);

    // ---------- Latest lists ----------

    public Task<List<DashboardSale>> GetRecentSalesAsync(int count) =>
        _db.Sales.AsNoTracking()
            .OrderByDescending(s => s.SaleDate).ThenByDescending(s => s.SaleId)
            .Take(count)
            .Select(s => new DashboardSale(
                s.SaleId, s.SaleDate, s.Deal.Vin,
                s.Deal.Vehicle.ModelYear + " " + s.Deal.Vehicle.Make + " " + s.Deal.Vehicle.Model,
                s.Deal.DealPrice,
                s.Deal.Lead.CustomerId,
                s.Deal.Lead.Customer.FirstName + " " + s.Deal.Lead.Customer.LastName))
            .ToListAsync();

    public Task<List<DashboardLead>> GetRecentLeadsAsync(int count) =>
        _db.Leads.AsNoTracking()
            .OrderByDescending(l => l.LeadDate).ThenByDescending(l => l.LeadId)
            .Take(count)
            .Select(l => new DashboardLead(
                l.LeadId, l.LeadDate, l.LeadStatus.ToString(), l.CustomerId,
                l.Customer.FirstName + " " + l.Customer.LastName))
            .ToListAsync();

    public Task<List<DashboardTestDrive>> GetUpcomingTestDrivesAsync(DateOnly from, int count) =>
        _db.Appointments.OfType<TestDriveAppointment>().AsNoTracking()
            .Where(t => t.Date >= from)
            .OrderBy(t => t.Date).ThenBy(t => t.Time)
            .Take(count)
            .Select(t => new DashboardTestDrive(
                t.AppointmentId, t.Date, t.Time, t.Route, t.CustomerId,
                t.Customer.FirstName + " " + t.Customer.LastName,
                t.Salesperson.FirstName + " " + t.Salesperson.LastName))
            .ToListAsync();
}
