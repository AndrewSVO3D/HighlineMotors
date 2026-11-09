using HighlineMotors.VehicleEnums;

namespace HighlineMotors;

public class Vehicle
{
    private string VIN { get; set; }
    private string modelYear { get; set; }
    private string make { get; set; }
    private string model { get; set; }
    private string trim { get; set; }
    private string paint_color { get; set; }

    private int mileage { get; set; }
    private double price { get; set; }
    private int cylinders { get; set; }
    private int gears { get; set; }
    private int seats { get; set; }
    private double mpg { get; set; }

    private BodyType bodyType { get; set; }
    private Drivetrain drivetrain { get; set; }
    private EngineLayout engineLayout { get; set; }
    private FuelType fuel { get; set; }
    private RoofType roof { get; set; }
    private VehicleStatus status { get; set; }
    
    public Vehicle()
    {}
    
}
