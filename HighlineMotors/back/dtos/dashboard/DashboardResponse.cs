namespace back.dtos.dashboard;

// Everything the front end's "Command center" page needs in one response.
public record DashboardResponse(
    DateOnly today,
    Dictionary<string, int> vehicleCounts,   // AVAILABLE, RESERVED, SOLD, IN_SERVICE, TOTAL
    int activeLeads,                         // leads that are not CLOSED
    int newLeadsThisWeek,
    int appointmentsToday,
    int appointmentsUpcoming,                // the next 7 days, not counting today
    int salesThisMonth,
    int salesThisWeek,
    int monthlySalesTarget,                  // sum of every salesperson's sales_target
    List<DashboardSale> recentSales,
    List<DashboardLead> recentLeads,
    List<DashboardTestDrive> upcomingTestDrives);

public record DashboardSale(long saleId, DateOnly saleDate, string vin, string vehicleName, decimal dealPrice,
    long customerId, string customerName);

public record DashboardLead(long leadId, DateOnly leadDate, string leadStatus, long customerId, string customerName);

public record DashboardTestDrive(long appointmentId, DateOnly date, TimeOnly time, string? route,
    long customerId, string customerName, string salespersonName);
