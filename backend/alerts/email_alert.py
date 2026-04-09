from fastapi_mail import FastMail, MessageSchema, ConnectionConfig
from core.config import (
    MAIL_USERNAME, MAIL_PASSWORD, MAIL_FROM,
    MAIL_PORT, MAIL_SERVER, MAIL_RECEIVER
)

conf = ConnectionConfig(
    MAIL_USERNAME=MAIL_USERNAME,
    MAIL_PASSWORD=MAIL_PASSWORD,
    MAIL_FROM=MAIL_FROM,
    MAIL_PORT=MAIL_PORT,
    MAIL_SERVER=MAIL_SERVER,
    MAIL_STARTTLS=True,
    MAIL_SSL_TLS=False,
    USE_CREDENTIALS=True
)

async def send_alert_email(subject, body):
    message = MessageSchema(
        subject=subject,
        recipients=[MAIL_RECEIVER],
        body=body,
        subtype="plain"
    )
    fm = FastMail(conf)
    await fm.send_message(message)