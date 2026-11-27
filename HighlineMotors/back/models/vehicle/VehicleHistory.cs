namespace HighlineMotors.back.vehicle;

public class VehicleHistory
{
    public int VehicleHistoryId { get; private set; }
    public string Vin { get; private set; }
    public int Mileage { get; private set; }
    public string ServiceMsg { get; private set; }
    public DateOnly DateEntered { get; private set; }

    public VehicleHistory(int vehicleHistoryId, string vin, int mileage, string serviceMsg, DateOnly dateEntered)
    {
        VehicleHistoryId = vehicleHistoryId;
        Vin = vin;
        Mileage = mileage;
        ServiceMsg = serviceMsg;
        DateEntered = dateEntered;
    }

    public override string ToString()
    {
        return $""""
                 VIN: {Vin}
                 Date: {DateEntered}
                 Mileage: {Mileage}
                 {ServiceMsg}
                """";
    }
}