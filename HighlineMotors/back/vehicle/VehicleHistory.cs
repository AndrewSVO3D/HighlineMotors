namespace HighlineMotors.back.vehicle;

public class VehicleHistory
{
    public int VehicleHistoryID { get; private set; }
    public string VIN { get; private set; }
    public int Mileage { get; private set; }
    public string ServiceMessage { get; private set; }
    public DateOnly DateEntered { get; private set; }

    public VehicleHistory(int vehicleHistoryId, string vin, int mileage, string serviceMessage, DateOnly dateEntered)
    {
        VehicleHistoryID = vehicleHistoryId;
        VIN = vin;
        Mileage = mileage;
        ServiceMessage = serviceMessage;
        DateEntered = dateEntered;
    }

    public override string ToString()
    {
        return $""""
                 VIN: {VIN}
                 Date: {DateEntered}
                 Mileage: {Mileage}
                 {ServiceMessage}
                """";
    }
}