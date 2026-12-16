using HighlineMotors.VehicleEnums;

namespace HighlineMotors.back;

public class VehicleBuilder : IVehicleBuilder
{
    // ---------- State ----------

    private Vehicle vehicle = null!;

    public VehicleBuilder()
    {
      Reset();
    }
    
    // ---------- Build steps (IVehicleBuilder) ----------

    // buildSpec: all the data related to the physical car 
    public void BuildSpec(string vin, int modelYear, string make, string model, string trim, string paintColor,
        int mileage,
        decimal price, decimal mpg, int seats, VehicleStatus status)
    {
        vehicle.Vin = vin;
        vehicle.ModelYear = modelYear;
        vehicle.Make = make;
        vehicle.Model = model;
        vehicle.Trim = trim;
        vehicle.VehicleModel.ModelYear = modelYear; // same year/make/model on the shared specs row
        vehicle.VehicleModel.Make = make;
        vehicle.VehicleModel.Model = model;
        vehicle.PaintColor = paintColor;
        vehicle.Mileage = mileage;
        vehicle.VehicleStatus = status;
        vehicle.Price = price;
        vehicle.VehicleModel.Mpg = mpg;
        vehicle.VehicleModel.Seats = seats;
    }

    // buildEngine: all the data related to the engine
    public void BuildEngine(int cylinders, int torque, int horsepower, int gears)
    {
        vehicle.VehicleModel.Cylinders = cylinders;
        vehicle.Torque = torque;
        vehicle.Horsepower = horsepower;
        vehicle.VehicleModel.Gears = gears;
    }

    // buildType: enums for the vehicle
    public void BuildType(BodyType bodyType, Drivetrain drivetrain, TransmissionType transmission, EngineLayout layout,
        FuelType fuel, RoofType roof)
    {
        vehicle.VehicleModel.BodyType = bodyType;
        vehicle.VehicleModel.Drivetrain = drivetrain;
        vehicle.VehicleModel.Transmission = transmission;
        vehicle.VehicleModel.EngineLayout = layout;
        vehicle.VehicleModel.Fuel = fuel;
        vehicle.RoofType = roof; // roof type is per car, so it stays on vehicle
    }
    
    // ---------- Product lifecycle ----------

    public void Reset()
    {
       vehicle = new Vehicle { VehicleModel = new VehicleModel() }; // brand-new vehicle with an empty specs object 
    }

    // GetVehicleProduct: return the vehicle object that the factory produced 
    public Vehicle GetVehicleProduct()
    {
        Vehicle createdVehicle = vehicle; // pass through the created vehicle object
        Reset(); // create a brand-new vehicle object for the next instantiation
        return createdVehicle; // return the passed vehicle 
    }
}