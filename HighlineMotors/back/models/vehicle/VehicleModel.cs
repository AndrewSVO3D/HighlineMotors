using HighlineMotors.VehicleEnums;

namespace HighlineMotors;

/// <summary>
/// Specs shared by every car of the same year + make + model (table vehicle_model).
/// Many vehicles point at one VehicleModel row, so the specs are stored once (3NF).
/// </summary>
public class VehicleModel
{
    // ---------- Key (model_year + make + model) ----------

    public int ModelYear { get; internal set; }
    public string Make { get; internal set; } = null!;
    public string Model { get; internal set; } = null!;

    // ---------- Specs ----------

    public BodyType BodyType { get; internal set; }
    public int Seats { get; internal set; }
    public int Cylinders { get; internal set; }
    public int Gears { get; internal set; }
    public TransmissionType Transmission { get; internal set; }
    public Drivetrain Drivetrain { get; internal set; }
    public EngineLayout EngineLayout { get; internal set; }
    public FuelType Fuel { get; internal set; }
    public decimal Mpg { get; internal set; }
}
