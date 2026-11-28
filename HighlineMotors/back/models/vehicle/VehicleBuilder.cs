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
        vehicle.PaintColor = paintColor;
        vehicle.Mileage = mileage;
        vehicle.VehicleStatus = status;
        vehicle.Price = price;
        vehicle.Mpg = mpg;
        vehicle.Seats = seats;
    }

    // buildEngine: all the data related to the engine
    public void BuildEngine(int cylinders, int torque, int horsepower, int gears)
    {
        vehicle.Cylinders = cylinders;
        vehicle.Torque = torque;
        vehicle.Horsepower = horsepower;
        vehicle.Gears = gears;
    }

    // buildType: enums for the vehicle
    public void BuildType(BodyType bodyType, Drivetrain drivetrain, TransmissionType transmission, EngineLayout layout,
        FuelType fuel, RoofType roof)
    {
        vehicle.BodyType = bodyType;
        vehicle.Drivetrain = drivetrain;
        vehicle.Transmission = transmission;
        vehicle.EngineLayout = layout;
        vehicle.Fuel = fuel;
        vehicle.RoofType = roof;
    }
    
    // ---------- Product lifecycle ----------

    public void Reset()
    {
       vehicle = new Vehicle(); // create a brand-new vehicle instantiation 
    }

    // GetVehicleProduct: return the vehicle object that the factory produced 
    public Vehicle GetVehicleProduct()
    {
        Vehicle createdVehicle = vehicle; // pass through the created vehicle object
        Reset(); // create a brand-new vehicle object for the next instantiation
        return createdVehicle; // return the passed vehicle 
    }
}