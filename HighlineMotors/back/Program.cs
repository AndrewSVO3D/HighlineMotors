using back.data;
using HighlineMotors;
using HighlineMotors.back;
using HighlineMotors.back.vehicle;
using HighlineMotors.VehicleEnums;
using Microsoft.EntityFrameworkCore;

namespace back;

public class Program
{
    public static void Main()
    {
//       VehicleBuilder builder = new VehicleBuilder();
//       VehicleAssemblyDirector director = new VehicleAssemblyDirector(builder);
//       Vehicle GolfGTI = director.AssembleVehicle("3VW5T7AU5LM008021", 2020, "Volkswagen", "Golf GTI", "Autobahn",
//           "Dark Iron Blue",
//           79500, 19500.00m, 23.5m, 4, VehicleStatus.SOLD, 4, 250, 296, 6, BodyType.HATCHBACK, Drivetrain.FWD,
//           TransmissionType.MANUAL, EngineLayout.INLINE, FuelType.GAS, RoofType.SUNROOF);

//       Console.WriteLine(GolfGTI + "\n");

//       GolfGTI.AddServiceHistoryRecord("Oil change",
//           new DateOnly(DateTime.Now.Year, DateTime.Now.Month, DateTime.Now.Day));

//       foreach (VehicleHistory entry in GolfGTI.VehicleHistory)
//       {
//           Console.WriteLine(entry.ToString());
//}

        using var database = new DatabaseContext();
        Vehicle fromDb = database.Vehicles
            .Include(v => v.VehicleHistory)
            .First();
        Console.WriteLine(fromDb);
    }
}