using back.dtos.dashboard;

namespace back.repositories.dashboard;

public interface IDashboardRepository
{
    Task<int> CountActiveLeadsAsync();
    Task<int> CountLeadsSinceAsync(DateOnly from);
    Task<int> CountAppointmentsAsync(DateOnly from, DateOnly to);
    Task<int> CountSalesAsync(DateOnly from, DateOnly to);
    Task<int> SumSalesTargetsAsync();
    Task<List<DashboardSale>> GetRecentSalesAsync(int count);
    Task<List<DashboardLead>> GetRecentLeadsAsync(int count);
    Task<List<DashboardTestDrive>> GetUpcomingTestDrivesAsync(DateOnly from, int count);
}
