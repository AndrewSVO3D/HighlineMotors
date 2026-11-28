using Microsoft.AspNetCore.Diagnostics;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace back.exceptions;

public class GlobalExceptionHandler : IExceptionHandler
{

    private readonly ILogger<GlobalExceptionHandler> _logger;
    
    public  GlobalExceptionHandler(ILogger<GlobalExceptionHandler> logger)
    {
        _logger = logger;
    }

    // ---------- Exception -> HTTP status ----------

    public async ValueTask<bool> TryHandleAsync(HttpContext context, Exception exception,
        CancellationToken cancellationToken)
    {
        var (status, title, detail) = exception switch
        {
            ArgumentException => (StatusCodes.Status400BadRequest, "Invalid request", exception.Message),
            NotFoundException => (StatusCodes.Status404NotFound, "Not found", exception.Message),
            ConflictException => (StatusCodes.Status409Conflict, "Conflict", exception.Message),
            DbUpdateException => (StatusCodes.Status409Conflict, "Data conflict",
                "The request conflicts with existing data."),
            _                 => (StatusCodes.Status500InternalServerError, "Internal server error",
                "An unexpected error occurred.")
        };
        if (status == StatusCodes.Status500InternalServerError)
            _logger.LogError(exception, "Unhandled request error");
        else if (exception is DbUpdateException)
            _logger.LogWarning(exception, "Database constraint rejected a request");

        var problem = new ProblemDetails
        {
            Status = status,
            Title = title,
            Detail = detail
        };

        context.Response.StatusCode = status;
        await context.Response.WriteAsJsonAsync(problem, cancellationToken);
        return true;  
    }
    
    
    
}