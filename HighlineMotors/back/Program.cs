using System.Text.Json.Serialization;
using back.data;
using back.dtos;
using back.exceptions;
using back.repositories;
using back.services;
using Microsoft.AspNetCore.Diagnostics.HealthChecks;
using Microsoft.EntityFrameworkCore;

namespace back;

public class Program
{
    public static void Main(string[] args)
    {
        var builder = WebApplication.CreateBuilder(args);
        // ---------- Database ----------
        string connection = Environment.GetEnvironmentVariable("HIGHLINE_DB") ?? throw new InvalidOperationException("Environment Variable not set");
        builder.Services.AddDbContext<DatabaseContext>(o =>
            o.UseNpgsql(connection).UseSnakeCaseNamingConvention());


        // ---------- Controllers + JSON ----------
        builder.Services.AddControllers().AddJsonOptions(o =>
            o.JsonSerializerOptions.Converters.Add(new JsonStringEnumConverter()));

        // ---------- Dependency injection: repositories + services ----------
        builder.Services.AddScoped<IVehicleRepository, VehicleRepository>();
        builder.Services.AddScoped<IVehicleService, VehicleService>();

        // global exceptions
        builder.Services.AddExceptionHandler<GlobalExceptionHandler>();
        builder.Services.AddProblemDetails();

       // health check
        builder.Services.AddHealthChecks().AddDbContextCheck<DatabaseContext>("database");

        // ---------- Swagger ----------
        builder.Services.AddEndpointsApiExplorer();
        builder.Services.AddSwaggerGen();

        // ---------- Request pipeline (order matters) ----------
        var app = builder.Build();
        app.UseExceptionHandler(); 
        app.UseSwagger();
        app.UseSwaggerUI();
        app.MapHealthChecks("/health", new HealthCheckOptions
        {
            ResponseWriter = async (context, report) =>
            {
                context.Response.ContentType = "application/json";
                await context.Response.WriteAsJsonAsync(new
                {
                    status = report.Status.ToString(),
                    database = report.Entries["database"].Status.ToString(),
                    checkedAt = DateTime.UtcNow
                });
            }
        });
        app.MapControllers();
        app.Run();
        
//       VehicleBuilder vehicleBuilder = new VehicleBuilder();
//       VehicleAssemblyDirector director = new VehicleAssemblyDirector(vehicleBuilder);
//       Vehicle GolfGTI = director.AssembleVehicle("3VW5T7AU5LM008021", 2020, "Volkswagen", "Golf GTI", "Autobahn",
//           "Dark Iron Blue",
//           79500, 19500.00m, 23.5m, 4, VehicleStatus.SOLD, 4, 250, 296, 6, BodyType.HATCHBACK, Drivetrain.FWD,
//           TransmissionType.MANUAL, EngineLayout.INLINE, FuelType.GAS, RoofType.SUNROOF);
//       Console.WriteLine(GolfGTI + "\n");
//       GolfGTI.AddServiceHistoryRecord("Oil change",
//           new DateOnly(DateTime.Now.Year, DateTime.Now.Month, DateTime.Now.Day));
//       foreach (VehicleHistory entry in GolfGTI.VehicleHistory)
//           Console.WriteLine(entry.ToString());
//
//       using var database = new DatabaseContext();
//       Vehicle fromDb = database.Vehicles.Include(v => v.VehicleHistory).First();
//       Console.WriteLine(fromDb + "\n");
    }
}