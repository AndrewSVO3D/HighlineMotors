using System.Security.Claims;
using System.Text.Json.Serialization;
using back.data;
using back.dtos;
using back.exceptions;
using back.repositories;
using back.repositories.appointment;
using back.repositories.customer;
using back.repositories.dashboard;
using back.repositories.deal;
using back.repositories.employee;
using back.repositories.lead;
using back.repositories.sale;
using back.services;
using back.services.dashboard;
using back.services.deal;
using back.services.employee;
using back.services.lead;
using back.services.sale;
using Microsoft.AspNetCore.Diagnostics.HealthChecks;
using Microsoft.EntityFrameworkCore;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.IdentityModel.Tokens;

namespace back;

public class Program
{
    public static void Main(string[] args)
    {
        var builder = WebApplication.CreateBuilder(args);
        // ---------- Database ----------
        string connection = Environment.GetEnvironmentVariable("HIGHLINE_DB") ??
                            throw new InvalidOperationException("Environment Variable not set");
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
        
        builder.Services.AddScoped<IEmployeeRepository, EmployeeRepository>();
        builder.Services.AddScoped<IEmployeeService, EmployeeService>();
        
        builder.Services.AddScoped<IDealRepository, DealRepository>();
        builder.Services.AddScoped<IDealService, DealService>();
        
        builder.Services.AddScoped<ISaleRepository, SaleRepository>();
        builder.Services.AddScoped<ISaleService, SaleService>();

        builder.Services.AddScoped<IAppointmentRepository, AppointmentRepository>();
        builder.Services.AddScoped<IAppointmentService, AppointmentService>();

        builder.Services.AddScoped<ILeadRepository, LeadRepository>();
        builder.Services.AddScoped<ILeadService, LeadService>();

        builder.Services.AddScoped<IDashboardRepository, DashboardRepository>();
        builder.Services.AddScoped<IDashboardService, DashboardService>();

        // ---------- Firebase authentication ----------
        builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme).AddJwtBearer(options =>
            {
                options.Authority = "https://securetoken.google.com/highlinemotors";
                options.TokenValidationParameters = new TokenValidationParameters
                {
                    ValidateIssuer = true,
                    ValidIssuer = "https://securetoken.google.com/highlinemotors",
                    ValidateAudience = true,
                    ValidAudience = "highlinemotors",
                    ValidateLifetime = true
                };
                options.Events = new JwtBearerEvents
                {
                    OnTokenValidated = async context =>
                    {
                        string? uid = context.Principal?.FindFirst("user_id")?.Value;
                        if (uid == null) return;

                        var employees = context.HttpContext.RequestServices
                            .GetRequiredService<IEmployeeService>();
                        var employee = await employees.GetByFirebaseUidAsync(uid);
                        if (employee == null) return; // logged in, but no role

                        var identity = (ClaimsIdentity)context.Principal!.Identity!;
                        identity.AddClaim(new Claim(ClaimTypes.Role, employee.Role.ToString()));
                    }
                };
            }
        );
        builder.Services.AddAuthorization();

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
        app.UseAuthentication();
        app.UseAuthorization();
        app.MapControllers();
        app.Run();
    }
}