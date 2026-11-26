import logging
import os
import smtplib
import ssl

from email.message import EmailMessage


logger = logging.getLogger(__name__)


def send_shortlist_email(
    recipient_email: str,
    candidate_name: str,
    job_title: str
) -> None:
    """
    Send an email to a candidate when they are shortlisted.
    SMTP credentials are loaded from environment variables.
    """

    smtp_host = os.getenv("SMTP_HOST")
    smtp_port = int(os.getenv("SMTP_PORT", "587"))
    smtp_username = os.getenv("SMTP_USERNAME")
    smtp_password = os.getenv("SMTP_PASSWORD")
    sender_email = os.getenv("SMTP_FROM_EMAIL") or smtp_username

    if not all([
        smtp_host,
        smtp_username,
        smtp_password,
        sender_email,
        recipient_email
    ]):
        logger.warning(
            "Shortlist email was not sent because SMTP settings are incomplete."
        )
        return

    message = EmailMessage()

    message["Subject"] = f"Congratulations! You've been shortlisted for {job_title}"
    message["From"] = sender_email
    message["To"] = recipient_email

    message.set_content(
        f"""Hello {candidate_name},

Congratulations!

We are pleased to inform you that your application for the position of
{job_title} has been shortlisted.

Your application has progressed to the next stage of the recruitment process.

Please log in to your AI Recruitment Agent account to view your application
status and any further updates.

Best regards,
Recruitment Team
AI Recruitment Agent
"""
    )

    try:
        if smtp_port == 465:
            context = ssl.create_default_context()

            with smtplib.SMTP_SSL(
                smtp_host,
                smtp_port,
                context=context,
                timeout=20
            ) as server:
                server.login(smtp_username, smtp_password)
                server.send_message(message)

        else:
            with smtplib.SMTP(
                smtp_host,
                smtp_port,
                timeout=20
            ) as server:
                server.ehlo()
                server.starttls(context=ssl.create_default_context())
                server.ehlo()
                server.login(smtp_username, smtp_password)
                server.send_message(message)

        logger.info(
            "Shortlist email sent successfully to %s",
            recipient_email
        )

    except Exception:
        logger.exception(
            "Failed to send shortlist email to %s",
            recipient_email
        )
