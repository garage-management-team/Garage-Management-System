package com.gms.customer_backend.auth.service;

import jakarta.mail.internet.MimeMessage;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;

import org.thymeleaf.TemplateEngine;
import org.thymeleaf.context.Context;

@Service
public class EmailService {

    private final JavaMailSender mailSender;

    private final TemplateEngine templateEngine;

    @Value("${app.mail.from}")
    private String fromEmail;

    @Value("${app.frontend-url}")
    private String frontendUrl;

    public EmailService(
            JavaMailSender mailSender,
            TemplateEngine templateEngine
    ) {
        this.mailSender = mailSender;
        this.templateEngine = templateEngine;
    }

    /**
     * Sends a password reset email using an HTML template.
     */
    public void sendPasswordResetEmail(
            String customerEmail,
            String customerName,
            String rawToken
    ) {

        try {

            // Generate password reset URL
            String resetUrl = frontendUrl
                    + "/reset-password?token="
                    + rawToken;

            // Prepare Thymeleaf template variables
            Context context = new Context();

            context.setVariable("customerName", customerName);
            context.setVariable("resetUrl", resetUrl);

            // Process HTML email template
            String htmlContent = templateEngine.process(
                    "password-reset-email",
                    context
            );

            // Create email message
            MimeMessage mimeMessage = mailSender.createMimeMessage();

            MimeMessageHelper helper = new MimeMessageHelper(
                    mimeMessage,
                    true,
                    "UTF-8"
            );

            // Configure email details
            helper.setFrom(fromEmail);
            helper.setTo(customerEmail);

            helper.setSubject(
                    "AutoCare - Password Reset Request"
            );

            // true means HTML email
            helper.setText(htmlContent, true);

            // Send email
            mailSender.send(mimeMessage);

        } catch (Exception exception) {

            throw new RuntimeException(
                    "Failed to send password reset email",
                    exception
            );

        }
    }
}