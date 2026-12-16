using System.ComponentModel.DataAnnotations;
using HighlineMotors.back.vehicle;
using HighlineMotors.VehicleEnums;

namespace HighlineMotors;

public class Vehicle
{
    // ---------- Identity + relationships ----------

    [Key] public string Vin { get; internal set; }  = null!;
    public List<VehicleHistory> VehicleHistory { get; internal set; } = new List<VehicleHistory>();
    
    public int ModelYear { get; internal set; } 
    public string Make { get; internal set; } = null!;
    public string Model { get; internal set; } = null!;
    public string Trim { get; internal set; } = null!;
    public int Torque { get; internal set; }
    public int Horsepower { get; internal set; }
    public RoofType RoofType { get; internal set; }

    // ---------- Model specs (stored in vehicle_model, shared by year + make + model) ----------

    public VehicleModel VehicleModel { get; internal set; } = null!;

    // read-only shortcuts so callers can still write vehicle.Seats (get-only, so EF doesn't map them)
    public int Cylinders => VehicleModel.Cylinders;
    public int Gears => VehicleModel.Gears;
    public int Seats => VehicleModel.Seats;
    public decimal Mpg => VehicleModel.Mpg;
    public BodyType BodyType => VehicleModel.BodyType;
    public Drivetrain Drivetrain => VehicleModel.Drivetrain;
    public TransmissionType Transmission => VehicleModel.Transmission;
    public EngineLayout EngineLayout => VehicleModel.EngineLayout;
    public FuelType Fuel => VehicleModel.Fuel;

    // ---------- Changeable fields (public set, used by PATCH) ----------

    public string PaintColor { get; set; } = null!;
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