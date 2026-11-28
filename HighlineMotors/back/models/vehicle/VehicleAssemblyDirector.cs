using HighlineMotors.VehicleEnums;

namespace HighlineMotors.back;

public class VehicleAssemblyDirector
{
    // ---------- Dependencies ----------

    private IVehicleBuilder builder;

    public VehicleAssemblyDirector(IVehicleBuilder builder)
    {
        this.builder = builder;
    }

    // ---------- Recipes ----------

    // Gas / hybrid / diesel vehicle
    public Vehicle AssembleVehicle(string vin, int modelYear, string make, string model, string trim, string paintColor,
        int mileage,
        decimal price, decimal mpg, int seats, VehicleStatus status, int cylinders, int torque, int horsepower,
        int gears, BodyType body, Drivetrain drivetrain, TransmissionType transmission, EngineLayout layout,
        FuelType fuel, RoofType roof)
    {
        builder.Reset();
        builder.BuildSpec(vin, modelYear, make, model, trim, paintColor, mileage, price, mpg, seats, status);
        builder.BuildEngine(cylinders, torque, horsepower, gears);
        builder.BuildType(body, drivetrain, transmission, layout, fuel, roof);
        return builder.GetVehicleProduct();
    }

    // Electric vehicle (no cylinders, always AUTOMATIC + ELECTRIC)
    public Vehicle AssembleElectric(string vin, int modelYear, string make, string model, string trim, string paintColor,
        int mileage,
        decimal price, decimal mpg, int seats, VehicleStatus status, int torque, int horsepower,
        int gears, BodyType body, Drivetrain drivetrain, EngineLayout layout,
        RoofType roof)
    {
        builder.Reset();
        builder.BuildSpec(vin, modelYear, make, model, trim, paintColor, mileage, price, mpg, seats, status);
        builder.BuildEngine(0, torque, horsepower, gears);
        builder.BuildType(body, drivetrain, TransmissionType.AUTOMATIC, layout, FuelType.ELECTRIC, roof);
        return builder.GetVehicleProduct();
    }
}