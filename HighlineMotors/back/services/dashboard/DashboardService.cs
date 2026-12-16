using back.dtos.dashboard;
using back.repositories.dashboard;
using back.services;

namespace back.services.dashboard;

public class DashboardService : IDashboardService
{
    // ---------- Dependencies ----------

    private readonly IDashboardRepository _repository;
    private readonly IVehicleService _vehicles; // reuse the vehicle counts we already have

    public DashboardService(IDashboardRepository repository, IVehicleService vehicles)
    {
        _repository = repository;
        _vehicles = vehicles;
    }

    // ---------- Read ----------

    public async Task<DashboardResponse> GetAsync()
    {
        DateOnly today = DateOnly.FromDateTime(DateTime.Today);
        DateOnly weekStart = today.AddDays(-(((int)today.DayOfWeek + 6) % 7)); // Monday of this week
        DateOnly monthStart = new(today.Year, today.Month, 1);

        // one DbContext can only run one query at a time, so these are awaited one by one
        Dictionary<string, int> vehicleCounts = await _vehicles.CountByStatusAsync();
        int activeLeads = await _repository.CountActiveLeadsAsync();
        int newLeads = await _repository.CountLeadsSinceAsync(weekStart);
        int apptsToday = await _repository.CountAppointmentsAsync(today, today);
        int apptsUpcoming = await _repository.CountAppointmentsAsync(today.AddDays(1), today.AddDays(7));
        int salesMonth = await _repository.CountSalesAsync(monthStart, today);
        int salesWeek = await _repository.CountSalesAsync(weekStart, today);
        int target = await _repository.SumSalesTargetsAsync();
        List<DashboardSale> sales = await _repository.GetRecentSalesAsync(5);
        List<DashboardLead> leads = await _repository.GetRecentLeadsAsync(5);
        List<DashboardTestDrive> drives = await _repository.GetUpcomingTestDrivesAsync(today, 5);

        return new DashboardResponse(today, vehicleCounts, activeLeads, newLeads, apptsToday, apptsUpcoming,
            salesMonth, salesWeek, target, sales, leads, drives);
    }
}
