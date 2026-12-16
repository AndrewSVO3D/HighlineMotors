using back.dtos.dashboard;

namespace back.services.dashboard;

public interface IDashboardService
{
    Task<DashboardResponse> GetAsync();
}
