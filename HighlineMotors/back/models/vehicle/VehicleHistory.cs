namespace HighlineMotors.back.vehicle;

public class VehicleHistory
{
    // ---------- Properties (key = Vin + VehicleHistoryId) ----------

    public int VehicleHistoryId { get; private set; }
    public string Vin { get; private set; }
    public int Mileage { get; private set; }
    public string ServiceMsg { get; private set; }
    public DateOnly DateEntered { get; private set; }

    // ---------- Constructor ----------

    public VehicleHistory(int vehicleHistoryId, string vin, int mileage, string serviceMsg, DateOnly dateEntered)
    {
        VehicleHistoryId = vehicleHistoryId;
        Vin = vin;
        Mileage = mileage;
        ServiceMsg = serviceMsg;
        DateEntered = dateEntered;
    }

    // ---------- Display ----------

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