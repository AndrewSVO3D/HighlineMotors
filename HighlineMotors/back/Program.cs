using System.Text.Json.Serialization;
using back.data;
using back.dtos;
using back.exceptions;
using back.repositories;
using back.repositories.customer;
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
        builder.Services.AddScoped<ICustomerRepository, CustomerRepository>();
        builder.Services.AddScoped<ICustomerService, CustomerService>();

        // global exceptions
        builder.Services.AddExceptionHandler<GlobalExceptionHandler>();
        builder.Services.AddProblemDetails();

       // health check
        builder.Services.AddHealthChecks().AddDbContextCheck<DatabaseContext>("database");

        // ---------- Swagger ----------
        builder.Services.AddEndpointsApiExplorer();
        builder.Services.AddSwaggerGen();

        // ---------- Request pipeline ----------
        var app = builder.Build();
        app.UseExceptionHandler(); 
        app.UseSwagger();
        app.UseSwaggerUI();
        app.MapGet("/", () => Results.Redirect("/swagger")).ExcludeFromDescription();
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
    }
}