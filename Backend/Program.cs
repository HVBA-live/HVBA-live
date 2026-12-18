using HVBA.Backend.Services;
using HVBA.Backend.Data;
using HVBA.Backend.Hubs;
using HVBA.Backend.Controllers;
//using HVBA.Backend.Auth; later weer aanzetten
//using Microsoft.AspNetCore.Authentication.JwtBearer; later weer aanzetten
//using Microsoft.IdentityModel.Tokens; later weer aanzetten

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddMemoryCache();
builder.Services.AddSingleton<IPolicePasswordSettingsStore, FilePolicePasswordSettingsStore>();
builder.Services.AddSingleton<IOneTimePasswordStore, OneTimePasswordStore>();
builder.Services.AddHttpClient<KeycloakPasswordResetService>();
builder.Services.AddHostedService(sp => sp.GetRequiredService<KeycloakPasswordResetService>());

builder.Services.AddSingleton<CaseDataStore>();
builder.Services.AddSingleton<CourtDataStore>();

builder.Services.AddScoped<IJuridictionsService, JuridictionsService>();
/*builder.Services.AddHttpClient<IJuridictionsService, JuridictionsService>(client =>
{
    client.BaseAddress = new Uri("https://dossier.just.fgov.be/");
    client.DefaultRequestHeaders.TryAddWithoutValidation(
        "User-Agent",
        "Mozilla/5.0 (HVBA-Live; schoolproject AP Hogeschool voor Hof van Beroep Antwerpen)");
    client.DefaultRequestHeaders.TryAddWithoutValidation(
        "X-Requested-With",
        "XMLHttpRequest");
    client.DefaultRequestHeaders.TryAddWithoutValidation(
        "Referer",
        "https://dossier.just.fgov.be/cgi-dossier/dossier.pl?lg=nl");
});*/

builder.Services.AddHostedService<JusticeImportService>();

builder.Services.AddScoped<CsvImportService>();
builder.Services.AddScoped<IEmailService, EmailService>();

var allowedOrigins = new[]
{
    "http://localhost:5173",
    "http://localhost:5174",
    "https://hvba-live.programmeren-ap.be"
};

builder.Services.AddCors(options =>
{
    options.AddPolicy("Frontend", policy =>
        policy.WithOrigins(allowedOrigins)
              .AllowAnyHeader()
              .AllowAnyMethod()
              .AllowCredentials());
});

builder.Services.AddSignalR();

builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

var app = builder.Build();

if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseHttpsRedirection();

app.UseCors("Frontend");

//app.UseAuthentication();
app.UseAuthorization();

app.MapControllers();

app.MapHub<CasesHub>("/hubs/cases");

app.Run();