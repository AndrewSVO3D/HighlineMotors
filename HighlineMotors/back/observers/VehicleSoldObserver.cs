using HighlineMotors.VehicleEnums;

namespace back.models.leads;

public class VehicleSoldObserver : IDealObserver
{
    public void DealClosed(Deal deal)
    {
        deal.Vehicle.VehicleStatus = VehicleStatus.SOLD;
    }
}