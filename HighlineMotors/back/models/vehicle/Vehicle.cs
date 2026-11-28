using System.ComponentModel.DataAnnotations;
using HighlineMotors.back.vehicle;
using HighlineMotors.VehicleEnums;

namespace HighlineMotors;

public class Vehicle
{
    // ---------- Identity + relationships ----------

    [Key] public string Vin { get; internal set; }
    public List<VehicleHistory> VehicleHistory { get; internal set; } = new List<VehicleHistory>();

    // ---------- Specs (set once by the Builder: internal set) ----------

    public int ModelYear { get; internal set; }
    public string Make { get; internal set; }
    public string Model { get; internal set; }
    public string Trim { get; internal set; }
    public int Cylinders { get; internal set; }
    public int Torque { get; internal set; }
    public int Horsepower { get; internal set; }
    public int Gears { get; internal set; }
    public int Seats { get; internal set; }
    public decimal Mpg { get; internal set; }
    public BodyType BodyType { get; internal set; }
    public Drivetrain Drivetrain { get; internal set; }
    public TransmissionType Transmission { get; internal set; }
    public EngineLayout EngineLayout { get; internal set; }
    public FuelType Fuel { get; internal set; }
    public RoofType RoofType { get; internal set; }

    // ---------- Changeable fields (public set, used by PATCH) ----------

    public string PaintColor { get; set; }
    public int Mileage { get; set; }
    public decimal Price { get; set; }
    public VehicleStatus VehicleStatus { get; set; }

    // ---------- Behavior ----------

    public void AddServiceHistoryRecord(string serviceMessage, DateOnly date)
    {
        if (VehicleHistory.Count > 0 && Mileage < VehicleHistory[VehicleHistory.Count - 1].Mileage)
        {
            throw new ArgumentException("Mileage cannot be lower than last history entry");
        }

        int nextId = VehicleHistory.Count + 1;
        VehicleHistory.Add(new VehicleHistory(nextId, Vin, Mileage, serviceMessage, date));
    }

    // ---------- Display ----------

    public override string ToString()
    {
        return $"""
                {Vin} | {ModelYear} {Make} {Model} {Trim} in {PaintColor}
                Status: {VehicleStatus}
                Price: {Price:C}
                Mileage: {Mileage:N0}
                Seats: {Seats}
                Engine: {Cylinders}-cyl {EngineLayout}, {Horsepower} hp, {Torque} lb-ft, {Fuel}, {Mpg} mpg
                Drivetrain: {Transmission}, {Gears} gears, {Drivetrain}
                Body: {BodyType}, {RoofType}
                """;
    }
}