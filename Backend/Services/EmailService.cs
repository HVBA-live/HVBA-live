using MailKit;
using MailKit.Net.Smtp;
using MailKit.Security;
using MimeKit;

namespace HVBA.Backend.Services;

public interface IEmailService
{
    Task SendEmailAsync(string toEmail, string subject, string body, CancellationToken ct = default);
}

public class EmailService : IEmailService
{
    private readonly IConfiguration _config;
    private readonly ILogger<EmailService> _logger;

    public EmailService(IConfiguration config, ILogger<EmailService> logger)
    {
        _config = config;
        _logger = logger;
    }

    public async Task SendEmailAsync(string toEmail, string subject, string body, CancellationToken ct = default)
    {
        var smtpHost = _config["Smtp:Host"] ?? "smtp-relay.brevo.com";
        var smtpPort = int.Parse(_config["Smtp:Port"] ?? "587");
        var smtpUser = _config["Smtp:User"];
        var smtpPass = _config["Smtp:Pass"];
        var fromEmail = _config["Smtp:FromEmail"] ?? "testhvba@gmail.com";
        var fromName = _config["Smtp:FromName"] ?? "HVBA Live";

        var message = new MimeMessage();
        message.From.Add(new MailboxAddress(fromName, fromEmail));
        message.To.Add(MailboxAddress.Parse(toEmail));
        message.Subject = subject;
        message.Body = new TextPart("plain") { Text = body };

        using var smtp = new SmtpClient();
        smtp.Timeout = 15000;

        var socketOptions = smtpPort switch
        {
            465 => SecureSocketOptions.SslOnConnect,
            587 => SecureSocketOptions.StartTls,
            _ => SecureSocketOptions.StartTlsWhenAvailable
        };

        await smtp.ConnectAsync(smtpHost, smtpPort, socketOptions, ct);

        if (!string.IsNullOrWhiteSpace(smtpUser) && !string.IsNullOrWhiteSpace(smtpPass))
        {
            await smtp.AuthenticateAsync(smtpUser, smtpPass, ct);
        }

        await smtp.SendAsync(new SendRequest(message), ct);
        await smtp.DisconnectAsync(true, ct);

        _logger.LogInformation("E-mail verzonden naar {Email} via {Host}:{Port}", toEmail, smtpHost, smtpPort);
    }
}