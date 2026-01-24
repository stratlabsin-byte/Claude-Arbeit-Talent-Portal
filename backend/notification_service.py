"""
Notification Service - Email, SMS, WhatsApp via Pica API
"""
import os
import base64
import httpx
import logging
from typing import Optional, List
from datetime import datetime
from dotenv import load_dotenv
from pathlib import Path

# Load environment variables
ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

logger = logging.getLogger(__name__)

# Pica API Configuration
PICA_API_BASE = "https://api.picaos.com/v1/passthrough"

def get_pica_credentials():
    """Get Pica credentials from environment"""
    return {
        "secret_key": os.environ.get("PICA_SECRET_KEY"),
        "gmail_key": os.environ.get("PICA_GMAIL_CONNECTION_KEY"),
        "outlook_key": os.environ.get("PICA_OUTLOOK_MAIL_CONNECTION_KEY"),
        "twilio_key": os.environ.get("PICA_TWILIO_CONNECTION_KEY"),
        "twilio_account_sid": os.environ.get("TWILIO_ACCOUNT_SID"),
        "twilio_messaging_sid": os.environ.get("TWILIO_MESSAGING_SERVICE_SID")
    }

# Gmail Action ID from Pica docs
GMAIL_ACTION_ID = "conn_mod_def::F_JeJ_A_TKg::cc2kvVQQTiiIiLEDauy6zQ"
OUTLOOK_ACTION_ID = "conn_mod_def::GCwA84KBXNw::h9iYXKQMQY-nKxeNMrZwng"
TWILIO_ACTION_ID = "conn_mod_def::GC7N3zbeE28::A5b41eniS62szBc_-AiXBA"


def create_mime_message(to: str, subject: str, body: str, from_name: str = "Arbeit Talent Portal") -> str:
    """Create a MIME email message and encode it in base64url"""
    mime_message = f"""To: {to}
Subject: {subject}
Content-Type: text/html; charset=UTF-8
MIME-Version: 1.0

{body}"""
    # Base64url encode the message
    encoded = base64.urlsafe_b64encode(mime_message.encode('utf-8')).decode('utf-8')
    return encoded


async def send_email_gmail(to: str, subject: str, body: str) -> dict:
    """Send email via Gmail using Pica API"""
    creds = get_pica_credentials()
    
    if not creds["secret_key"] or not creds["gmail_key"]:
        logger.warning(f"Gmail credentials not configured. Secret: {bool(creds['secret_key'])}, Gmail: {bool(creds['gmail_key'])}")
        return {"success": False, "error": "Gmail credentials not configured"}
    
    try:
        raw = create_mime_message(to, subject, body)
        
        async with httpx.AsyncClient(timeout=30.0) as client:
            response = await client.post(
                f"{PICA_API_BASE}/users/me/messages/send",
                headers={
                    "x-pica-secret": creds["secret_key"],
                    "x-pica-connection-key": creds["gmail_key"],
                    "x-pica-action-id": GMAIL_ACTION_ID,
                    "Content-Type": "application/json"
                },
                json={"raw": raw}
            )
            
            if response.status_code in [200, 201, 202]:
                logger.info(f"Email sent successfully to {to}")
                return {"success": True, "data": response.json()}
            else:
                logger.error(f"Failed to send email: {response.status_code} - {response.text}")
                return {"success": False, "error": response.text}
                
    except Exception as e:
        logger.error(f"Error sending email: {str(e)}")
        return {"success": False, "error": str(e)}


async def send_email_outlook(to: str, subject: str, body: str) -> dict:
    """Send email via Outlook using Pica API"""
    creds = get_pica_credentials()
    
    if not creds["secret_key"] or not creds["outlook_key"]:
        logger.warning("Outlook credentials not configured")
        return {"success": False, "error": "Outlook credentials not configured"}
    
    try:
        async with httpx.AsyncClient(timeout=30.0) as client:
            response = await client.post(
                f"{PICA_API_BASE}/me/sendMail",
                headers={
                    "x-pica-secret": creds["secret_key"],
                    "x-pica-connection-key": creds["outlook_key"],
                    "x-pica-action-id": OUTLOOK_ACTION_ID,
                    "Content-Type": "application/json"
                },
                json={
                    "message": {
                        "subject": subject,
                        "body": {
                            "contentType": "HTML",
                            "content": body
                        },
                        "toRecipients": [
                            {"emailAddress": {"address": to}}
                        ]
                    }
                }
            )
            
            if response.status_code in [200, 201, 202]:
                logger.info(f"Outlook email sent successfully to {to}")
                return {"success": True}
            else:
                logger.error(f"Failed to send Outlook email: {response.status_code} - {response.text}")
                return {"success": False, "error": response.text}
                
    except Exception as e:
        logger.error(f"Error sending Outlook email: {str(e)}")
        return {"success": False, "error": str(e)}


async def send_sms_twilio(to: str, message: str) -> dict:
    """Send SMS via Twilio using Pica API"""
    creds = get_pica_credentials()
    
    if not creds["secret_key"] or not creds["twilio_key"] or not creds["twilio_account_sid"]:
        logger.warning("Twilio credentials not configured")
        return {"success": False, "error": "Twilio credentials not configured"}
    
    try:
        async with httpx.AsyncClient(timeout=30.0) as client:
            response = await client.post(
                f"{PICA_API_BASE}/Accounts/{creds['twilio_account_sid']}/Messages.json",
                headers={
                    "x-pica-secret": creds["secret_key"],
                    "x-pica-connection-key": creds["twilio_key"],
                    "x-pica-action-id": TWILIO_ACTION_ID,
                    "Content-Type": "application/x-www-form-urlencoded",
                    "Accept": "application/json"
                },
                data={
                    "To": to,
                    "MessagingServiceSid": creds["twilio_messaging_sid"],
                    "Body": message
                }
            )
            
            if response.status_code in [200, 201, 202]:
                logger.info(f"SMS sent successfully to {to}")
                return {"success": True, "data": response.json()}
            else:
                logger.error(f"Failed to send SMS: {response.status_code} - {response.text}")
                return {"success": False, "error": response.text}
                
    except Exception as e:
        logger.error(f"Error sending SMS: {str(e)}")
        return {"success": False, "error": str(e)}


async def send_email(to: str, subject: str, body: str) -> dict:
    """Send email using available provider (Gmail first, then Outlook)"""
    creds = get_pica_credentials()
    
    if creds["gmail_key"]:
        return await send_email_gmail(to, subject, body)
    elif creds["outlook_key"]:
        return await send_email_outlook(to, subject, body)
    else:
        logger.warning("No email provider configured")
        return {"success": False, "error": "No email provider configured"}


# ============ EMAIL TEMPLATES ============

def get_new_job_email_template(job: dict, client: dict, submitted_by: str) -> tuple:
    """Generate email subject and body for new job notification"""
    subject = f"🆕 New Job Requirement: {job['title']} - {client.get('company_name', 'Unknown Client')}"
    
    body = f"""
    <!DOCTYPE html>
    <html>
    <head>
        <style>
            body {{ font-family: Arial, sans-serif; line-height: 1.6; color: #333; }}
            .container {{ max-width: 600px; margin: 0 auto; padding: 20px; }}
            .header {{ background: linear-gradient(135deg, #1e3a8a 0%, #3b82f6 100%); color: white; padding: 20px; border-radius: 8px 8px 0 0; }}
            .content {{ background: #f8fafc; padding: 20px; border: 1px solid #e2e8f0; }}
            .job-details {{ background: white; padding: 15px; border-radius: 8px; margin: 15px 0; }}
            .label {{ font-weight: bold; color: #64748b; font-size: 12px; text-transform: uppercase; }}
            .value {{ color: #1e293b; margin-bottom: 10px; }}
            .cta-button {{ background: #3b82f6; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block; margin-top: 15px; }}
            .footer {{ text-align: center; padding: 15px; color: #64748b; font-size: 12px; }}
        </style>
    </head>
    <body>
        <div class="container">
            <div class="header">
                <h1 style="margin: 0;">New Job Requirement</h1>
                <p style="margin: 5px 0 0 0; opacity: 0.9;">Action Required</p>
            </div>
            <div class="content">
                <p>A new job requirement has been submitted and requires your attention.</p>
                
                <div class="job-details">
                    <div class="label">Client</div>
                    <div class="value">{client.get('company_name', 'Unknown')}</div>
                    
                    <div class="label">Position</div>
                    <div class="value">{job['title']}</div>
                    
                    <div class="label">Location</div>
                    <div class="value">{job.get('location', 'Not specified')}</div>
                    
                    <div class="label">Work Model</div>
                    <div class="value">{job.get('work_model', 'Not specified')}</div>
                    
                    <div class="label">Experience Required</div>
                    <div class="value">{job.get('experience_range', {}).get('min_years', 0)} - {job.get('experience_range', {}).get('max_years', 0)} years</div>
                    
                    <div class="label">Employment Type</div>
                    <div class="value">{job.get('employment_type', 'Full-time')}</div>
                    
                    <div class="label">Required Skills</div>
                    <div class="value">{', '.join(job.get('required_skills', [])) or 'Not specified'}</div>
                    
                    <div class="label">Submitted By</div>
                    <div class="value">{submitted_by}</div>
                    
                    <div class="label">Submitted At</div>
                    <div class="value">{datetime.now().strftime('%B %d, %Y at %I:%M %p')}</div>
                </div>
                
                <p><strong>Next Steps:</strong></p>
                <ul>
                    <li>Review the job requirements</li>
                    <li>Start sourcing candidates</li>
                    <li>Upload qualified CVs for client review</li>
                </ul>
            </div>
            <div class="footer">
                <p>Arbeit Talent Portal - Recruitment Management System</p>
            </div>
        </div>
    </body>
    </html>
    """
    
    return subject, body


def get_candidate_status_change_email_template(
    candidate: dict, 
    job: dict, 
    client: dict, 
    new_status: str,
    changed_by: str
) -> tuple:
    """Generate email for candidate status change notification"""
    status_colors = {
        "SHORTLISTED": "#22c55e",
        "APPROVED": "#22c55e", 
        "NOT_SHORTLISTED": "#ef4444",
        "REJECTED": "#ef4444",
        "MAYBE": "#f59e0b",
        "PIPELINE": "#3b82f6"
    }
    
    status_color = status_colors.get(new_status.upper(), "#64748b")
    
    subject = f"📋 Candidate Status Update: {candidate.get('name', 'Unknown')} - {new_status}"
    
    body = f"""
    <!DOCTYPE html>
    <html>
    <head>
        <style>
            body {{ font-family: Arial, sans-serif; line-height: 1.6; color: #333; }}
            .container {{ max-width: 600px; margin: 0 auto; padding: 20px; }}
            .header {{ background: linear-gradient(135deg, #1e3a8a 0%, #3b82f6 100%); color: white; padding: 20px; border-radius: 8px 8px 0 0; }}
            .content {{ background: #f8fafc; padding: 20px; border: 1px solid #e2e8f0; }}
            .status-badge {{ background: {status_color}; color: white; padding: 8px 16px; border-radius: 20px; display: inline-block; font-weight: bold; }}
            .details {{ background: white; padding: 15px; border-radius: 8px; margin: 15px 0; }}
            .label {{ font-weight: bold; color: #64748b; font-size: 12px; text-transform: uppercase; }}
            .value {{ color: #1e293b; margin-bottom: 10px; }}
            .footer {{ text-align: center; padding: 15px; color: #64748b; font-size: 12px; }}
        </style>
    </head>
    <body>
        <div class="container">
            <div class="header">
                <h1 style="margin: 0;">Candidate Status Updated</h1>
            </div>
            <div class="content">
                <p>A candidate's status has been updated by {changed_by}.</p>
                
                <div style="text-align: center; margin: 20px 0;">
                    <span class="status-badge">{new_status}</span>
                </div>
                
                <div class="details">
                    <div class="label">Candidate</div>
                    <div class="value">{candidate.get('name', 'Unknown')}</div>
                    
                    <div class="label">Position</div>
                    <div class="value">{job.get('title', 'Unknown')}</div>
                    
                    <div class="label">Client</div>
                    <div class="value">{client.get('company_name', 'Unknown')}</div>
                    
                    <div class="label">Updated By</div>
                    <div class="value">{changed_by}</div>
                    
                    <div class="label">Updated At</div>
                    <div class="value">{datetime.now().strftime('%B %d, %Y at %I:%M %p')}</div>
                </div>
            </div>
            <div class="footer">
                <p>Arbeit Talent Portal - Recruitment Management System</p>
            </div>
        </div>
    </body>
    </html>
    """
    
    return subject, body


def get_interview_booked_email_template(
    interview: dict,
    candidate: dict,
    job: dict,
    client: dict,
    slot_time: str
) -> tuple:
    """Generate email for interview booking confirmation"""
    subject = f"📅 Interview Confirmed: {candidate.get('name', 'Unknown')} - {job.get('title', 'Position')}"
    
    body = f"""
    <!DOCTYPE html>
    <html>
    <head>
        <style>
            body {{ font-family: Arial, sans-serif; line-height: 1.6; color: #333; }}
            .container {{ max-width: 600px; margin: 0 auto; padding: 20px; }}
            .header {{ background: linear-gradient(135deg, #059669 0%, #10b981 100%); color: white; padding: 20px; border-radius: 8px 8px 0 0; }}
            .content {{ background: #f8fafc; padding: 20px; border: 1px solid #e2e8f0; }}
            .interview-card {{ background: white; padding: 20px; border-radius: 8px; margin: 15px 0; border-left: 4px solid #10b981; }}
            .label {{ font-weight: bold; color: #64748b; font-size: 12px; text-transform: uppercase; }}
            .value {{ color: #1e293b; margin-bottom: 10px; }}
            .time-highlight {{ background: #ecfdf5; padding: 15px; border-radius: 8px; text-align: center; margin: 15px 0; }}
            .footer {{ text-align: center; padding: 15px; color: #64748b; font-size: 12px; }}
        </style>
    </head>
    <body>
        <div class="container">
            <div class="header">
                <h1 style="margin: 0;">✅ Interview Confirmed</h1>
            </div>
            <div class="content">
                <p>Great news! A candidate has confirmed their interview slot.</p>
                
                <div class="time-highlight">
                    <div style="font-size: 24px; font-weight: bold; color: #059669;">{slot_time}</div>
                    <div style="color: #64748b;">Interview Scheduled</div>
                </div>
                
                <div class="interview-card">
                    <div class="label">Candidate</div>
                    <div class="value">{candidate.get('name', 'Unknown')}</div>
                    
                    <div class="label">Position</div>
                    <div class="value">{job.get('title', 'Unknown')}</div>
                    
                    <div class="label">Client</div>
                    <div class="value">{client.get('company_name', 'Unknown')}</div>
                    
                    <div class="label">Interview Mode</div>
                    <div class="value">{interview.get('interview_mode', 'Video')}</div>
                    
                    <div class="label">Duration</div>
                    <div class="value">{interview.get('interview_duration', 60)} minutes</div>
                </div>
                
                <p><strong>Next Steps:</strong></p>
                <ul>
                    <li>Send calendar invite to all parties</li>
                    <li>Share meeting link with candidate</li>
                    <li>Prepare interview materials</li>
                </ul>
            </div>
            <div class="footer">
                <p>Arbeit Talent Portal - Recruitment Management System</p>
            </div>
        </div>
    </body>
    </html>
    """
    
    return subject, body
