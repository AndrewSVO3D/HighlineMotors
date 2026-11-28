using HighlineMotors.VehicleEnums;

namespace HighlineMotors.back;

public interface IVehicleBuilder
{
    // ---------- Build steps ----------

    void BuildSpec(string vin, int modelYear, string make, string model, string trim, string paintColor, int mileage,
        decimal price, decimal mpg, int seats, VehicleStatus status);

    void BuildEngine(int cylinders, int torque, int horsepower, int gears);

    void BuildType(BodyType bodyType, Drivetrain drivetrain, TransmissionType transmission, EngineLayout layout,
        FuelType fuel, RoofType roof);

    // ---------- Product lifecycle ----------

    void Reset();

    Vehicle GetVehicleProduct();
}