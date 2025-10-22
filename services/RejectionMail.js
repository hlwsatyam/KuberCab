const { EmailConfig } = require("../helper/emailConfig");
const EmailNotification = require("../models/setting/emailNotification");
const sendEmail = require("./forgetpassmail");
const path=require('path')









const RejectionMail = async (application) => {
  console.log(application)
  console.log("application")
  try {
    const allNotification = await EmailNotification.findOne().lean();

    const recipients = [];

    if (allNotification?.newApplicationRejection && application?.email) {
      recipients.push(application.email);
    }
 console.log(application)
  console.log("applicatioddn")
    if (recipients.length === 0) {
      console.log("No recipients configured for rejection emails");
      return;
    }
 console.log(application)
  console.log("application")
    const mailOptions = {
      from: `${EmailConfig.mailFromName} <${EmailConfig.mailFromAddress}>`,
      to: recipients,
      subject: "Zeelab - Application Status Update",
      html: `
            <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f4f4f4; padding: 20px;">
              <div style="max-width: 600px; margin: auto; background-color: white; border-radius: 8px; box-shadow: 0 4px 12px rgba(0,0,0,0.1); overflow: hidden;">
                <div style="background-color: #e74c3c; padding: 20px; color: white; text-align: center;">
                  <h2 style="margin: 0;">Application Status Update</h2>
                  <p style="margin: 0; font-size: 14px;">Thank you for your interest in Zeelab</p>
                </div>
                <div style="padding: 30px;">
                  <h3 style="color: #333;">Dear ${application?.name || "Applicant"},</h3>
                  <p style="color: #555;">We appreciate the time and effort you took to apply for the position at Zeelab.</p>
                  
                  <p style="color: #555;">After careful consideration, we regret to inform you that your application has not been successful at this time.</p>
                  
                  <p style="color: #555;">This decision was not made lightly, and we recognize the value of your skills and experience. We encourage you to apply for future positions that may be a better fit for your qualifications.</p>
                  
                  <p style="color: #555;">Thank you again for your interest in joining our team.</p>
                  
                  <p style="color: #e74c3c; font-weight: 500;">Best regards,</p>
                  <p style="color: #333;"><strong>– Zeelab Team</strong></p>
                </div>
                <div style="background-color: #f1f1f1; text-align: center; padding: 15px; font-size: 12px; color: #888;">
                  © ${new Date().getFullYear()} Zeelab Pharmacy. All rights reserved.
                </div>
              </div>
            </div>
          `,
    };

    await sendEmail(mailOptions);
  } catch (error) {
    console.error("Error sending rejection email:", error);
    throw error; // Consider throwing the error so the calling function knows it failed
  }
};





const sendLeaveActionMail = async (application) => {
  try {
    const allNotification = await EmailNotification.findOne().lean();
    const recipients = [];

    if (allNotification?.leaveStatus && application?.email) {
      recipients.push(application.email);
    }

    if (recipients.length === 0) {
      console.log('No recipients configured for leave status emails');
      return;
    }

    const subject =
      application.status === 'approved'
        ? 'Leave Request Approved'
        : 'Leave Request Rejected';

    const decisionMessage =
      application.status === 'approved'
        ? `<p style="color: #2ecc71;">We are pleased to inform you that your leave request has been approved by ${application.approver}.</p>`
        : `<p style="color: #e74c3c;">We regret to inform you that your leave request has been rejected by ${application.approver}.</p>
           <p style="color: #555;"><strong>Reason:</strong> ${application.rejectionReason || 'Not specified'}</p>`;

    const mailOptions = {
      from: `${EmailConfig.mailFromName} <${EmailConfig.mailFromAddress}>`,
      to: recipients,
      subject: `Zeelab - ${subject}`,
      html: `
        <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f4f4f4; padding: 20px;">
          <div style="max-width: 600px; margin: auto; background-color: white; border-radius: 8px; box-shadow: 0 4px 12px rgba(0,0,0,0.1); overflow: hidden;">
            
            <div style="background-color: ${application.status === 'approved' ? '#2ecc71' : '#e74c3c'}; padding: 20px; color: white; text-align: center;">
              <h2 style="margin: 0;">Leave Request ${application.status === 'approved' ? 'Approved' : 'Rejected'}</h2>
              <p style="margin: 0; font-size: 14px;">Zeelab Employee Portal</p>
            </div>
            
            <div style="padding: 30px;">
              <h3 style="color: #333;">Dear ${application?.name || 'Employee'},</h3>
              ${decisionMessage}
              
              <p style="color: #555;">You can check the details of your leave requests anytime in your <a href="https://zeelabgpt.com/attendance/daily" style="color: #3498db;">Employee Portal</a>.</p>
              
              <p style="color: #333; font-weight: 500;">Best regards,</p>
              <p style="color: #333;"><strong>Zeelab HR Team</strong></p>
            </div>
            
            <div style="background-color: #f1f1f1; text-align: center; padding: 15px; font-size: 12px; color: #888;">
              © ${new Date().getFullYear()} Zeelab Pharmacy. All rights reserved.
            </div>
          </div>
        </div>
      `,
    };

    await sendEmail(mailOptions);
  } catch (error) {
    console.error('Error sending leave action email:', error);
  }
};


const onboardingMail = async (application) => {
  try {
    const allNotification = await EmailNotification.findOne().lean();

    const recipients = [];

    if (allNotification?.onboardingNotify && application?.email) {
      recipients.push(application.email);
    }

    if (recipients.length === 0) {
      console.log("No recipients configured for onboarding emails");
      return;
    }

    // Generate a unique tracking link (replace with your actual tracking URL generation logic)
    const trackingLink = `https://zeelabgpt.com/career/application?id=${application?._id}`;

    const mailOptions = {
      from: `${EmailConfig.mailFromName} <${EmailConfig.mailFromAddress}>`,
      to: recipients,
      subject: "Welcome to Zeelab Pharmacy - Onboarding Process Started!",
      html: `
            <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f4f4f4; padding: 20px;">
              <div style="max-width: 600px; margin: auto; background-color: white; border-radius: 8px; box-shadow: 0 4px 12px rgba(0,0,0,0.1); overflow: hidden;">
                <div style="background-color: #2ecc71; padding: 20px; color: white; text-align: center;">
                  <h2 style="margin: 0;">Congratulations on Your Selection!</h2>
                  <p style="margin: 0; font-size: 14px;">Welcome to the Zeelab Pharmacy Family</p>
                </div>
                <div style="padding: 30px;">
                  <h3 style="color: #333;">Dear ${application?.name || "Team Member"},</h3>
                  <p style="color: #555;">We are thrilled to inform you that your onboarding process with Zeelab Pharmacy has officially begun!</p>
                  
                  <div style="background-color: #f8f9fa; border-left: 4px solid #2ecc71; padding: 15px; margin: 20px 0;">
                    <h4 style="margin-top: 0; color: #2c3e50;">Next Steps:</h4>
                    <ol style="color: #555; padding-left: 20px;">
                      <li style="margin-bottom: 8px;"><strong>Document Upload:</strong> Please upload Salary Slips & Current compony offer letter if available.</li>
                      <li style="margin-bottom: 8px;"><strong>Complete Your Details:</strong> Fill in your personal and professional information</li>
                      <li style="margin-bottom: 8px;"><strong>Track Your Progress:</strong> Use your personal tracking link below</li>
                    </ol>
                  </div>
                  
                  <p style="color: #555;">Your personal onboarding tracking link: <a href="${trackingLink}" style="color: #2ecc71; text-decoration: none; font-weight: 500;">${trackingLink}</a></p>
                  
                  <div style="text-align: center; margin: 25px 0;">
                    <a href="${trackingLink}" style="background-color: #2ecc71; color: white; padding: 12px 25px; text-decoration: none; border-radius: 4px; font-weight: 500; display: inline-block;">Start Onboarding Process</a>
                  </div>
                  
                  <p style="color: #555;">Our HR team will be in touch shortly to guide you through the process. If you have any questions, please don't hesitate to contact us at careers@zeelab.co.in.</p>
                  
                  <p style="color: #2ecc71; font-weight: 500;">Welcome aboard!</p>
                  <p style="color: #333;"><strong>– Team Zeelab Pharmacy </strong></p>
                </div>
                <div style="background-color: #f1f1f1; text-align: center; padding: 15px; font-size: 12px; color: #888;">
                  © ${new Date().getFullYear()} Zeelab Pharmacy. All rights reserved.
                </div>
              </div>
            </div>
          `,
          
        



attachments: [
  
  // {
  //   filename: "Nomini.pdf",
  //   path: path.resolve(__dirname, "../public/letter/Nom.pdf"),
  // },
  // {
  //   filename: "Joining Form.pdf",
  //   path: path.resolve(__dirname, "../public/letter/Joining.pdf"),
  // },
],



        
        
        };

    await sendEmail(mailOptions);
  } catch (error) {
    console.error("Error sending onboarding email:", error);
    throw error;
  }
};

 
 

async function sendConfirmationEmail(user, tempPassword) {
  try {
    const allNotification = await EmailNotification.findOne().lean();
    const recipients = [];

    if (allNotification?.joiningConfirmMail && user?.email) {
      recipients.push(user.email);
    }

    if (recipients.length === 0) {
      console.log("No recipients configured for onboarding emails");
      return;
    }

    // Generate a password reset link (implement your actual reset link generation)
    const resetLink = `https://zeelabgpt.com/forget-pass`;

    const mailOptions = {
      from: `${EmailConfig.mailFromName} <${EmailConfig.mailFromAddress}>`,
      to: user.email,
      subject: "Welcome to Zeelab Pharmacy - Your Account is Ready!",
      html: `
        <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f4f4f4; padding: 20px;">
          <div style="max-width: 600px; margin: auto; background-color: white; border-radius: 8px; box-shadow: 0 4px 12px rgba(0,0,0,0.1); overflow: hidden;">
            <div style="background-color: #3498db; padding: 20px; color: white; text-align: center;">
              <h2 style="margin: 0;">Welcome to Zeelab Pharmacy!</h2>
              <p style="margin: 0; font-size: 14px;">Your account has been successfully created</p>
            </div>
            <div style="padding: 30px;">
              <h3 style="color: #333;">Dear ${user.firstName || 'Team Member'},</h3>
              <p style="color: #555;">We're excited to have you join the Zeelab Pharmacy family. Below are your account details:</p>
              
              <div style="background-color: #f8f9fa; border-left: 4px solid #3498db; padding: 15px; margin: 20px 0;">
                <h4 style="margin-top: 0; color: #2c3e50;">Your Login Credentials:</h4>
                <ul style="color: #555; padding-left: 20px; margin-bottom: 0;">
                  <li style="margin-bottom: 8px;"><strong>Email:</strong> ${user.email}</li>
                  <li style="margin-bottom: 8px;"><strong>Temporary Password:</strong> ${tempPassword}</li>
                </ul>
              </div>
              
              <p style="color: #555; font-weight: 500;">For security reasons, please change your password immediately after first login.</p>
              
              <div style="text-align: center; margin: 25px 0;">
                <a href="${resetLink}" style="background-color: #3498db; color: white; padding: 12px 25px; text-decoration: none; border-radius: 4px; font-weight: 500; display: inline-block;">Set Your Password</a>
              </div>
              
              <p style="color: #555;">If you didn't request this account or need any assistance, please contact our HR team immediately at <a href="mailto:careers@zeelab.co.in" style="color: #3498db;">careers@zeelab.co.in</a>.</p>
              
              <p style="color: #3498db; font-weight: 500;">We look forward to working with you!</p>
              <p style="color: #333;"><strong>– Team Zeelab Pharmacy </strong></p>
            </div>
            <div style="background-color: #f1f1f1; text-align: center; padding: 15px; font-size: 12px; color: #888;">
              <p style="margin: 0;">For security reasons, never share your password with anyone.</p>
              <p style="margin: 5px 0 0;">© ${new Date().getFullYear()} Zeelab Pharmacy. All rights reserved.</p>
            </div>
          </div>
        </div>
      `,
    };

    await sendEmail(mailOptions);
    console.log("Confirmation email sent to", user.email);
  } catch (error) {
    console.error("Failed to send confirmation email:", error);
    throw error;
  }
}
async function ActiveInactiveEmail(user) {
  try {
    const allNotification = await EmailNotification.findOne().lean();
    const recipients = [];

    if (allNotification?.activeInactiveEmployeeMail && user?.email) {
      recipients.push(user.email);
    }

    if (recipients.length === 0) {
      console.log("No recipients configured for status change emails");
      return;
    }

    const status = user.isActive ? "activated" : "deactivated";
    const actionDate = new Date().toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });

    const mailOptions = {
      from: `${EmailConfig.mailFromName} <${EmailConfig.mailFromAddress}>`,
      to: user.email,
      subject: `Your Zeelab Pharmacy 1os Account Has Been ${status.toUpperCase()}`,
      html: `
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset="UTF-8">
            <title>Account Status Update</title>
            <style>
                body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; margin: 0; padding: 0; background-color: #f5f7fa; }
                .container { max-width: 600px; margin: 20px auto; background: white; border-radius: 8px; overflow: hidden; box-shadow: 0 4px 20px rgba(0,0,0,0.08); }
                .header { background: linear-gradient(135deg, #2c3e50, #3498db); padding: 30px; text-align: center; color: white; }
                .header img { height: 50px; margin-bottom: 15px; }
                .content { padding: 30px; color: #555; line-height: 1.6; }
                .status-box { background: ${user.isActive ? '#e8f5e9' : '#ffebee'}; border-left: 4px solid ${user.isActive ? '#4caf50' : '#f44336'}; padding: 15px; margin: 20px 0; }
                .details { background: #f8f9fa; border-radius: 6px; padding: 15px; margin: 20px 0; }
                .footer { background: #2c3e50; color: white; text-align: center; padding: 15px; font-size: 12px; }
                .button { display: inline-block; padding: 12px 25px; background: #3498db; color: white; text-decoration: none; border-radius: 4px; font-weight: 500; margin: 15px 0; }
                .highlight { color: #2c3e50; font-weight: 600; }
            </style>
        </head>
        <body>
            <div class="container">
                <div class="header">
                    <img src="https://zeelabpharmacy.com/img/logo.png" alt="Zeelab Pharmacy Logo">
                    <h2>Account ${user.isActive ? 'Activated' : 'Deactivated'}</h2>
                </div>
                
                <div class="content">
                    <p>Dear <span class="highlight">${user.firstName} ${user.lastName}</span>,</p>
                    
                    <p>We would like to inform you that your account with Zeelab Pharmacy has been <strong>${status}</strong> effective from <span class="highlight">${actionDate}</span>.</p>
                    
                    <div class="status-box">
                        <h3 style="margin-top: 0; color: ${user.isActive ? '#4caf50' : '#f44336'};">Account Status: ${user.isActive ? 'ACTIVE' : 'INACTIVE'}</h3>
                        ${user.isActive ? 
                          '<p>You can now access all authorized systems and applications.</p>' : 
                          '<p>You will no longer have access to company systems. Please contact HR if this is unexpected.</p>'}
                    </div>
                    
 <div class="details">
    <h4 style="margin-top: 0;">Your Account Details:</h4>
    <p><strong>Full Name:</strong> ${user.firstName} ${user.lastName}</p>
    <p><strong>Email:</strong> ${user.email}</p>
    ${user.isActive ? `<p><strong>Pass:</strong> zee@12345</p>` : ""}
    ${user.isActive ? `<p>If showing invalid credential, <br/> just forget your password: <a href="https://zeelabgpt.com/forget-pass">Click here</a></p>` : ""}
    <p><strong>Contact Number:</strong> ${user.contactNumber}</p>
    <p><strong>Status Changed On:</strong> ${actionDate}</p>
  </div>
                    
                    ${user.isActive ? `
                    <p>To access your account, please use the credentials previously provided to you.</p>
                    <a href="https://zeelabgpt.com/login" class="button">Login to Portal</a>
                    ` : ''}
                    
                    <p>If you believe this status change was made in error or have any questions, please contact our HR department immediately:</p>
                    <p><strong>HR Contact:</strong> careers@zeelab.co.in | +919896062723</p>
                    
                    <p>Thank you for being part of the Zeelab Pharmacy family.</p>
                    
                    <p>Best regards,<br>
                    <strong>The Zeelab Pharmacy Team</strong></p>
                </div>
                
                <div class="footer">
                    <p>© ${new Date().getFullYear()} Zeelab Pharmacy. All rights reserved.</p>
                    <p>This is an automated notification - please do not reply to this email.</p>
                </div>
            </div>
        </body>
        </html>
      `,
    };

    await sendEmail(mailOptions);
    console.log("Status change email sent to", user.email);
  } catch (error) {
    console.error("Failed to send status change email:", error);
    throw error;
  }
}
 





 
const sendManagerConfirmationEmail = async (request, manager, recipients) => {
  try {
    const urgencyConfig = {
      high: { days: 2, color: '#e74c3c', priority: 'High Priority' },
      medium: { days: 5, color: '#f39c12', priority: 'Medium Priority' },
      low: { days: 7, color: '#27ae60', priority: 'Low Priority' }
    };

    const config = urgencyConfig[request.urgency] || urgencyConfig.medium;
    const createdAt = moment(request.createdAt).tz('Asia/Kolkata');
    const currentDate = moment().tz('Asia/Kolkata');
    const daysPassed = currentDate.diff(createdAt, 'days');

    const mailOptions = {
      from: `${EmailConfig.mailFromName} <${EmailConfig.mailFromAddress}>`,
      to: manager.email,
      subject: `✅ Reminder Sent - Manpower Request for ${request.position} | Zeelab Pharmacy`,
      html: `
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset="UTF-8">
            <title>Reminder Confirmation - Zeelab Pharmacy</title>
            <style>
                body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; margin: 0; padding: 0; background-color: #f5f7fa; }
                .container { max-width: 650px; margin: 20px auto; background: white; border-radius: 10px; overflow: hidden; box-shadow: 0 6px 25px rgba(0,0,0,0.1); }
                .header { background: linear-gradient(135deg, #2c3e50, #3498db); padding: 30px; text-align: center; color: white; }
                .confirmation-badge { background: #27ae60; color: white; padding: 10px 25px; border-radius: 20px; font-size: 16px; font-weight: 600; display: inline-block; margin: 10px 0; }
                .content { padding: 30px; color: #555; line-height: 1.7; }
                .request-details { background: #f8f9fa; border-radius: 8px; padding: 20px; margin: 20px 0; border-left: 4px solid #3498db; }
                .detail-row { display: flex; margin-bottom: 10px; padding-bottom: 10px; border-bottom: 1px solid #eee; }
                .detail-label { flex: 1; font-weight: 600; color: #2c3e50; }
                .detail-value { flex: 2; color: #555; }
                .recipients-box { background: #e8f4fd; border-radius: 6px; padding: 15px; margin: 15px 0; }
                .footer { background: #2c3e50; color: white; text-align: center; padding: 15px; font-size: 12px; }
                .highlight { color: #2c3e50; font-weight: 700; }
            </style>
        </head>
        <body>
            <div class="container">
                <div class="header">
                    <h2>Zeelab Pharmacy</h2>
                    <h3>Reminder Confirmation</h3>
                    <div class="confirmation-badge">✅ Reminder Sent Successfully</div>
                </div>
                
                <div class="content">
                    <p>Dear <span class="highlight">${manager.firstName} ${manager.lastName}</span>,</p>
                    
                    <p>This is to inform you that we have successfully sent reminder notifications for your pending manpower request. The relevant stakeholders have been notified to take appropriate action.</p>
                    
                    <div class="request-details">
                        <h4 style="margin-top: 0; color: #2c3e50;">📋 Your Request Details</h4>
                        
                        <div class="detail-row">
                            <div class="detail-label">Request ID:</div>
                            <div class="detail-value">#${request._id.toString().slice(-8).toUpperCase()}</div>
                        </div>
                        
                        <div class="detail-row">
                            <div class="detail-label">Position:</div>
                            <div class="detail-value">${request.position}</div>
                        </div>
                        
                        <div class="detail-row">
                            <div class="detail-label">Department:</div>
                            <div class="detail-value">${request.department}</div>
                        </div>
                        
                        <div class="detail-row">
                            <div class="detail-label">Current Status:</div>
                            <div class="detail-value">${request.status.toUpperCase()}</div>
                        </div>
                        
                        <div class="detail-row">
                            <div class="detail-label">Urgency Level:</div>
                            <div class="detail-value" style="color: ${config.color}; font-weight: 600;">${request.urgency.toUpperCase()}</div>
                        </div>
                        
                        <div class="detail-row">
                            <div class="detail-label">Days Pending:</div>
                            <div class="detail-value">${daysPassed} days</div>
                        </div>
                    </div>

                    <div class="recipients-box">
                        <h4 style="margin-top: 0; color: #2c3e50;">👥 Reminder Sent To</h4>
                        <p><strong>Relevant Managers/HR:</strong> ${recipients.join(', ')}</p>
                        <p><strong>Reminder Count:</strong> This is reminder #${request.rememberCount + 1}</p>
                        <p><strong>Reminder Time:</strong> ${currentDate.format('DD MMMM YYYY, hh:mm A')} IST</p>
                    </div>

                    <p>You will be notified once there is an update on your request. The concerned team is working to process your manpower requirement.</p>

                    <p>If you have any additional information or updates regarding this request, please contact HR department:</p>
                    <p>
                        <strong>📧 careers@zeelab.co.in</strong><br>
                        <strong>📞 +91 9896062723</strong>
                    </p>

                    <p>Thank you for your patience and cooperation.</p>
                    
                    <p>Best regards,<br>
                    <strong>Zeelab Pharmacy - HR Automation System</strong></p>
                </div>
                
                <div class="footer">
                    <p>© ${currentDate.format('YYYY')} Zeelab Pharmacy. All rights reserved.</p>
                    <p>Building Tomorrow's Healthcare Today</p>
                </div>
            </div>
        </body>
        </html>
      `,
    };

    await sendEmail(mailOptions);
    console.log(`Confirmation email sent to manager ${manager.email} for request ${request._id}`);
    
  } catch (error) {
    console.error("Failed to send manager confirmation email:", error);
    throw error;
  }
};

// Original reminder email function (same as before)
const sendManpowerRequestReminder = async (request, recipients) => {
  try {
    const urgencyConfig = {
      high: { days: 2, color: '#e74c3c', priority: 'High Priority' },
      medium: { days: 5, color: '#f39c12', priority: 'Medium Priority' },
      low: { days: 7, color: '#27ae60', priority: 'Low Priority' }
    };

    const config = urgencyConfig[request.urgency] || urgencyConfig.medium;
    const createdAt = moment(request.createdAt).tz('Asia/Kolkata');
    const currentDate = moment().tz('Asia/Kolkata');
    const daysPassed = currentDate.diff(createdAt, 'days');
    
    const mailOptions = {
      from: `Zeelab Pharmacy HR <${process.env.EMAIL_USER}>`,
      to: recipients.join(','),
      subject: `🔔 REMINDER: Pending Manpower Request - ${request.position} | ${config.priority} | Zeelab Pharmacy`,
      






 html: `
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset="UTF-8">
            <title>Manpower Request Reminder - Zeelab Pharmacy</title>
            <style>
                body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; margin: 0; padding: 0; background-color: #f5f7fa; }
                .container { max-width: 650px; margin: 20px auto; background: white; border-radius: 10px; overflow: hidden; box-shadow: 0 6px 25px rgba(0,0,0,0.1); }
                .header { background: linear-gradient(135deg, #2c3e50, #3498db); padding: 35px; text-align: center; color: white; }
                .urgency-badge { background: ${config.color}; color: white; padding: 8px 20px; border-radius: 20px; font-size: 14px; font-weight: 600; display: inline-block; margin: 10px 0; }
                .content { padding: 35px; color: #555; line-height: 1.7; }
                .request-details { background: #f8f9fa; border-radius: 8px; padding: 25px; margin: 25px 0; border-left: 4px solid ${config.color}; }
                .detail-row { display: flex; margin-bottom: 12px; padding-bottom: 12px; border-bottom: 1px solid #eee; }
                .detail-label { flex: 1; font-weight: 600; color: #2c3e50; }
                .detail-value { flex: 2; color: #555; }
                .action-required { background: #fff3cd; border: 1px solid #ffeaa7; border-radius: 6px; padding: 20px; margin: 25px 0; }
                .footer { background: #2c3e50; color: white; text-align: center; padding: 20px; font-size: 12px; }
                .button { display: inline-block; padding: 14px 30px; background: #3498db; color: white; text-decoration: none; border-radius: 5px; font-weight: 600; margin: 20px 0; }
                .timeline { background: #e8f4fd; border-radius: 6px; padding: 20px; margin: 20px 0; }
                .highlight { color: #2c3e50; font-weight: 700; }
                .status-pending { color: #e67e22; }
                .status-approved { color: #27ae60; }
            </style>
        </head>
        <body>
            <div class="container">
                <div class="header">
                    <h2>Zeelab Pharmacy</h2>
                    <h1>Manpower Request Reminder</h1>
                    <div class="urgency-badge">${config.priority}</div>
                </div>
                
                <div class="content">
                    <p>Dear Sir,</p>
                    
                    <p>This is an automated reminder regarding a pending manpower request that requires your attention. The request has been in the system for <span class="highlight">${daysPassed} days</span> and is currently awaiting final action.</p>
                    
                    <div class="request-details">
                        <h3 style="margin-top: 0; color: #2c3e50;">📋 Request Details</h3>
                        
                        <div class="detail-row">
                            <div class="detail-label">Request ID:</div>
                            <div class="detail-value">#${request._id.toString().slice(-8).toUpperCase()}</div>
                        </div>
                        
                        <div class="detail-row">
                            <div class="detail-label">Position:</div>
                            <div class="detail-value">${request.position}</div>
                        </div>
                        
                        <div class="detail-row">
                            <div class="detail-label">Department:</div>
                            <div class="detail-value">${request.department}</div>
                        </div>
                        
                        <div class="detail-row">
                            <div class="detail-label">Store/Location:</div>
                            <div class="detail-value">${request.store}</div>
                        </div>
                        
                        <div class="detail-row">
                            <div class="detail-label">Current Status:</div>
                            <div class="detail-value status-${request.status}">${request.status.toUpperCase()}</div>
                        </div>
                        
                        <div class="detail-row">
                            <div class="detail-label">Urgency Level:</div>
                            <div class="detail-value" style="color: ${config.color}; font-weight: 600;">${request.urgency.toUpperCase()} (${config.days} day threshold)</div>
                        </div>
                        
                        <div class="detail-row">
                            <div class="detail-label">Created Date:</div>
                            <div class="detail-value">${createdAt.format('DD MMMM YYYY, hh:mm A')} IST</div>
                        </div>
                        
                        <div class="detail-row">
                            <div class="detail-label">Reminder Count:</div>
                            <div class="detail-value">This is reminder #${request.rememberCount + 1}</div>
                        </div>
                    </div>

                    <div class="action-required">
                        <h3 style="color: #e67e22; margin-top: 0;">🚨 Action Required</h3>
                        <p>Please review this request and take appropriate action to ensure timely fulfillment of the manpower requirement.</p>
                    </div>

                    <div class="timeline">
                        <h4 style="margin-top: 0; color: #2c3e50;">⏰ Timeline Overview</h4>
                        <p><strong>Days Since Request:</strong> ${daysPassed} days</p>
                        <p><strong>Urgency Threshold:</strong> ${config.days} days</p>
                        <p><strong>Current Date:</strong> ${currentDate.format('DD MMMM YYYY, hh:mm A')} IST</p>
                    </div>

                    <div style="text-align: center;">
                        <a href="https://zeelabgpt.com" class="button">
                            📊 Review Request in Portal
                        </a>
                    </div>

                    <p>For any queries, please contact HR Department:</p>
                    <p>
                        <strong>📧 careers@zeelab.co.in</strong><br>
                        <strong>📞 +91 9896062723</strong>
                    </p>

                    <p><em>This is an automated reminder. Please do not reply to this email.</em></p>
                    
                    <p>Best regards,<br>
                    <strong>Zeelab Pharmacy - HR Automation System</strong></p>
                </div>
                
                <div class="footer">
                    <p>© ${currentDate.format('YYYY')} Zeelab Pharmacy. All rights reserved.</p>
                    <p>Building Tomorrow's Healthcare Today</p>
                </div>
            </div>
        </body>
        </html>
      `,









    };

    await sendEmail(mailOptions);
    console.log(`Manpower request reminder sent for request ${request._id} to ${recipients.length} recipients`);
    
  } catch (error) {
    console.error("Failed to send manpower request reminder email:", error);
    throw error;
  }
};

 









async function OwnSeparationMailEmail(user, separation, head) {
  try {
    const allNotification = await EmailNotification.findOne().lean();
    const recipients = [];

    // Add employee email if notification is enabled
    if (allNotification?.OwnSeparationInitiatedMail && user?.email) {
      recipients.push(user.email);
    }

    // Add head email if notification is enabled
    if (allNotification?.OwnSeparationInformHead && head?.email) {
      recipients.push(head.email);
    }

    if (recipients.length === 0) {
      console.log("No recipients configured for separation emails");
      return;
    }

    const mailOptions = {
      from: `${EmailConfig.mailFromName} <${EmailConfig.mailFromAddress}>`,
      to: recipients.join(','),
      subject: "Separation Process Initiated - Zeelab Pharmacy",
      html: `
        <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f4f4f4; padding: 20px;">
          <div style="max-width: 600px; margin: auto; background-color: white; border-radius: 8px; box-shadow: 0 4px 12px rgba(0,0,0,0.1); overflow: hidden;">
            <!-- Header -->
            <div style="background-color: #e74c3c; padding: 20px; color: white; text-align: center;">
              <h2 style="margin: 0;">Separation Process Initiated</h2>
              <p style="margin: 0; font-size: 14px;">Zeelab Pharmacy</p>
            </div>
            
            <div style="padding: 30px;">
              <h3 style="color: #333;">Dear ${user?.firstName || 'Team Member'},</h3>
              
              <p style="color: #555;">This is to inform you that the separation process has been initiated for <strong>${user?.firstName} ${user?.lastName}</strong> with the following details:</p>
              
              <!-- Separation Details Box -->
              <div style="background-color: #f9f2f2; border-left: 4px solid #e74c3c; padding: 15px; margin: 20px 0;">
                <h4 style="margin-top: 0; color: #c0392b;">Separation Details:</h4>
                <ul style="color: #555; padding-left: 20px; margin-bottom: 0;">
                  <li style="margin-bottom: 8px;"><strong>Employee:</strong> ${user?.firstName} ${user?.lastName}</li>
                  <li style="margin-bottom: 8px;"><strong>Type:</strong> ${separation?.separationType || 'Not specified'}</li>
                  <li style="margin-bottom: 8px;"><strong>Reason:</strong> ${separation?.reason || 'Not specified'}</li>
                  <li style="margin-bottom: 8px;"><strong>Notice Period:</strong> ${separation?.noticePeriod || '0'} days</li>
                  <li style="margin-bottom: 8px;"><strong>Expected Separation Date:</strong> ${separation?.expectedSeparationDate ? new Date(separation.expectedSeparationDate).toLocaleDateString() : 'Not specified'}</li>
                </ul>
              </div>
              
              <!-- Common Next Steps -->
              <h4 style="color: #c0392b; margin-top: 20px;">Next Steps:</h4>
              <ol style="color: #555; padding-left: 20px;">
                <li style="margin-bottom: 8px;">Complete all pending tasks and handovers</li>
                <li style="margin-bottom: 8px;">Return company assets (laptop, ID card, etc.)</li>
                <li style="margin-bottom: 8px;">Clear any pending dues or formalities</li>
                <li style="margin-bottom: 8px;">Participate in exit formalities (if applicable)</li>
              </ol>
              
              <!-- Contact Information -->
              <div style="margin-top: 30px; background-color: #f9f9f9; padding: 15px; border-radius: 4px;">
                <p style="color: #555; margin: 0; text-align: center;">
                  For any questions regarding this separation process, please contact HR at 
                  <a href="mailto:careers@zeelab.co.in" style="color: #e74c3c; font-weight: 500;">careers@zeelab.co.in</a>
                </p>
              </div>
              
              <p style="color: #e74c3c; font-weight: 500; text-align: center; margin-top: 20px;">
                We appreciate the contributions made during the tenure with Zeelab Pharmacy.
              </p>
              
              <p style="color: #333; text-align: center;"><strong>– Zeelab Pharmacy HR Team</strong></p>
            </div>
            
            <!-- Email Footer -->
            <div style="background-color: #f1f1f1; text-align: center; padding: 15px; font-size: 12px; color: #888;">
              <p style="margin: 0;">This is an automated notification. Please do not reply to this email.</p>
              <p style="margin: 5px 0 0;">© ${new Date().getFullYear()} Zeelab Pharmacy. All rights reserved.</p>
            </div>
          </div>
        </div>
      `,
    };

    await sendEmail(mailOptions);
    console.log("Separation notification email sent to:", recipients.join(', '));
  } catch (error) {
    console.error("Failed to send separation email:", error);
    throw error;
  }
}

async function CVTransftermail(application, recipient, assignType) {
  try {
    const allNotification = await EmailNotification.findOne().lean();
    const recipients = [];

    // Add recipient email if notification is enabled
    if (allNotification?.assignToManagerOrHrNotify && recipient?.email) {
      recipients.push(recipient.email);
    }

    if (recipients.length === 0) {
      console.log("No recipients configured for CV transfer notification");
      return;
    }

    // Determine transfer details based on assignType
    const transferDetails = {
      action: assignType === 'hr' ? 'HR Assignment' : 'Manager Review Assignment',
      assignedTo: `${recipient?.firstName} ${recipient?.lastName}`,
      assignedBy: `${application?.createdBy?.firstName} ${application?.createdBy?.lastName}`,
      applicationId: application._id,
      candidateName: application.name || 'Unknown Candidate',
      position: application.position || 'Unknown Position'
    };

    const mailOptions = {
      from: `${EmailConfig.mailFromName} <${EmailConfig.mailFromAddress}>`,
      to: recipients.join(','),
      subject: `CV Assignment Notification - Zeelab Pharmacy`,
      html: `
        <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f4f4f4; padding: 20px;">
          <div style="max-width: 600px; margin: auto; background-color: white; border-radius: 8px; box-shadow: 0 4px 12px rgba(0,0,0,0.1); overflow: hidden;">
            <!-- Header with Zeelab branding -->
            <div style="background-color: #2c3e50; padding: 20px; color: white; text-align: center;">
              <h2 style="margin: 0; font-weight: 600;">CV Assignment Notification</h2>
              <p style="margin: 0; font-size: 14px;">Zeelab Pharmacy Recruitment</p>
            </div>
            
            <div style="padding: 30px;">
              <h3 style="color: #2c3e50; margin-top: 0;">Dear ${recipient.firstName},</h3>
              
              <p style="color: #555; line-height: 1.6;">
                This is to inform you that a candidate's CV has been ${assignType === 'hr' ? 'assigned to you as HR' : 'assigned to you for review'}.
              </p>
              
              <!-- Assignment Details Box -->
              <div style="background-color: #f8f9fa; border: 1px solid #e0e0e0; border-radius: 5px; padding: 15px; margin: 20px 0;">
                <h4 style="margin-top: 0; color: #2c3e50; border-bottom: 1px solid #eee; padding-bottom: 8px;">Assignment Details</h4>
                <table style="width: 100%; color: #555;">
                  <tr>
                    <td style="width: 40%; padding: 5px 0; font-weight: 500;">Action:</td>
                    <td style="padding: 5px 0;">${transferDetails.action}</td>
                  </tr>
                  <tr>
                    <td style="padding: 5px 0; font-weight: 500;">Assigned To:</td>
                    <td style="padding: 5px 0;">${transferDetails.assignedTo}</td>
                  </tr>
                  <tr>
                    <td style="padding: 5px 0; font-weight: 500;">Assigned By:</td>
                    <td style="padding: 5px 0;">${transferDetails.assignedBy}</td>
                  </tr>
                  <tr>
                    <td style="padding: 5px 0; font-weight: 500;">Candidate Name:</td>
                    <td style="padding: 5px 0;">${transferDetails.candidateName}</td>
                  </tr>
                  <tr>
                    <td style="padding: 5px 0; font-weight: 500;">Position:</td>
                    <td style="padding: 5px 0;">${transferDetails.position}</td>
                  </tr>
                  <tr>
                    <td style="padding: 5px 0; font-weight: 500;">Application ID:</td>
                    <td style="padding: 5px 0;">${transferDetails.applicationId}</td>
                  </tr>
                  <tr>
                    <td style="padding: 5px 0; font-weight: 500;">Date:</td>
                    <td style="padding: 5px 0;">${new Date().toLocaleDateString()}</td>
                  </tr>
                </table>
              </div>
              
              <!-- Action Required -->
              <div style="background-color: #e8f4fd; border-left: 4px solid #3498db; padding: 15px; margin: 20px 0;">
                <h4 style="margin-top: 0; color: #2c3e50;">Action Required</h4>
                <p style="color: #555; margin-bottom: 0;">
                  ${assignType === 'hr' 
                    ? 'Please review the candidate profile and proceed with the HR screening process.' 
                    : 'Please review the candidate profile and provide your evaluation.'}
                </p>
              </div>
              
              <!-- Button to access application -->
              <div style="text-align: center; margin: 25px 0;">
                <a href="https://zeelabgpt.com/recruitment/application/review?id=${application._id}" 
                   style="display: inline-block; background-color: #3498db; color: white; padding: 12px 25px; text-decoration: none; border-radius: 4px; font-weight: 500;">
                  View Application
                </a>
              </div>
              
              <!-- Contact Information -->
              <div style="margin-top: 30px; padding-top: 15px; border-top: 1px solid #eee;">
                <p style="color: #777; font-size: 14px; text-align: center;">
                  For any questions regarding this assignment, please contact the recruitment team at 
                  <a href="mailto:recruitment@zeelabpharmacy.com" style="color: #3498db; font-weight: 500;">recruitment@zeelabpharmacy.com</a>
                </p>
              </div>
              
              <p style="color: #2c3e50; font-weight: 500; text-align: center; margin-top: 20px;">
                Thank you for your contribution to our recruitment process.
              </p>
              
              <p style="color: #333; text-align: center;"><strong>– Zeelab Pharmacy Recruitment Team</strong></p>
            </div>
            
            <!-- Email Footer -->
            <div style="background-color: #2c3e50; text-align: center; padding: 15px; font-size: 12px; color: #ecf0f1;">
              <p style="margin: 0;">This is an automated notification. Please do not reply to this email.</p>
              <p style="margin: 5px 0 0;">© ${new Date().getFullYear()} Zeelab Pharmacy. All rights reserved.</p>
            </div>
          </div>
        </div>
      `,
    };

    await sendEmail(mailOptions);
    console.log("CV transfer notification email sent to:", recipients.join(', '));
  } catch (error) {
    console.error("Failed to send CV transfer email:", error);
    throw error;
  }
}


 











async function leaveNotificationFromEmp(application, recipient, userInfo) {
  try {
    const allNotification = await EmailNotification.findOne().lean();
    const recipients = [];

    // Add recipient email if notification is enabled
    if (allNotification?.newLeaveRequest && recipient?.email) {
      recipients.push(recipient.email);
    }

    if (recipients.length === 0) {
      console.log("No recipients configured for leave request notification");
      return;
    }

    // Leave details
    const leaveDetails = {
      assignedTo: `${recipient?.firstName} ${recipient?.lastName}`,
      requestedBy: `${userInfo?.firstName} ${userInfo?.lastName}`,
   
      leaveType: application.leaveType || 'Unknown Type',
      date: application.date || 'Unknown Date',
      remarks: application.remarks || 'No remarks provided'
    };

    const mailOptions = {
      from: `${EmailConfig.mailFromName} <${EmailConfig.mailFromAddress}>`,
      to: recipients.join(','),
      subject: `Leave Request Notification - Zeelab Pharmacy`,
      html: `
        <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f4f4f4; padding: 20px;">
          <div style="max-width: 600px; margin: auto; background-color: white; border-radius: 8px; box-shadow: 0 4px 12px rgba(0,0,0,0.1); overflow: hidden;">
            
            <!-- Header -->
            <div style="background-color: #2c3e50; padding: 20px; color: white; text-align: center;">
              <h2 style="margin: 0; font-weight: 600;">Leave Request Notification</h2>
              <p style="margin: 0; font-size: 14px;">Zeelab Pharmacy</p>
            </div>
            
            <div style="padding: 30px;">
              <h3 style="color: #2c3e50; margin-top: 0;">Dear ${recipient.firstName},</h3>
              
              <p style="color: #555; line-height: 1.6;">
                A new leave request has been submitted and requires your review.
              </p>
              
              <!-- Leave Details -->
              <div style="background-color: #f8f9fa; border: 1px solid #e0e0e0; border-radius: 5px; padding: 15px; margin: 20px 0;">
                <h4 style="margin-top: 0; color: #2c3e50; border-bottom: 1px solid #eee; padding-bottom: 8px;">Leave Details</h4>
                <table style="width: 100%; color: #555;">
                  <tr>
                    <td style="width: 40%; padding: 5px 0; font-weight: 500;">Requested By:</td>
                    <td style="padding: 5px 0;">${leaveDetails.requestedBy}</td>
                  </tr>
                  <tr>
                    <td style="padding: 5px 0; font-weight: 500;">Leave Type:</td>
                    <td style="padding: 5px 0;">${leaveDetails.leaveType}</td>
                  </tr>
                  <tr>
                    <td style="padding: 5px 0; font-weight: 500;">Date:</td>
                    <td style="padding: 5px 0;">${new Date(leaveDetails.date).toLocaleDateString()}</td>
                  </tr>
                  <tr>
                    <td style="padding: 5px 0; font-weight: 500;">Remarks:</td>
                    <td style="padding: 5px 0;">${leaveDetails.remarks}</td>
                  </tr>
                  
                </table>
              </div>
              
              <!-- Action Required -->
              <div style="background-color: #e8f4fd; border-left: 4px solid #3498db; padding: 15px; margin: 20px 0;">
                <h4 style="margin-top: 0; color: #2c3e50;">Action Required</h4>
                <p style="color: #555; margin-bottom: 0;">
                  Please review this leave request and take appropriate action.
                </p>
              </div>
              
              <!-- Button -->
              <div style="text-align: center; margin: 25px 0;">
                <a href="https://zeelabgpt.com/attendance/myteams" 
                   style="display: inline-block; background-color: #3498db; color: white; padding: 12px 25px; text-decoration: none; border-radius: 4px; font-weight: 500;">
                  Review Leave Request
                </a>
              </div>
              
              <!-- Contact -->
              <div style="margin-top: 30px; padding-top: 15px; border-top: 1px solid #eee;">
                <p style="color: #777; font-size: 14px; text-align: center;">
                  For any questions, please contact HR at 
                  <a href="mailto:hr@zeelabpharmacy.com" style="color: #3498db; font-weight: 500;">hr@zeelabpharmacy.com</a>
                </p>
              </div>
              
              <p style="color: #2c3e50; font-weight: 500; text-align: center; margin-top: 20px;">
                Thank you for your attention.
              </p>
              
              <p style="color: #333; text-align: center;"><strong>– Zeelab Pharmacy HR Team</strong></p>
            </div>
            
            <!-- Footer -->
            <div style="background-color: #2c3e50; text-align: center; padding: 15px; font-size: 12px; color: #ecf0f1;">
              <p style="margin: 0;">This is an automated notification. Please do not reply.</p>
              <p style="margin: 5px 0 0;">© ${new Date().getFullYear()} Zeelab Pharmacy. All rights reserved.</p>
            </div>
          </div>
        </div>
      `,
    }; 

    await sendEmail(mailOptions);
    console.log("Leave request notification email sent to:", recipients.join(', '));
  } catch (error) {
    console.error("Failed to send leave request email:", error);
    throw error;
  }
}









async function RegulizationNotificationFromEmp(application, recipient, userInfo) {
  try {
    const allNotification = await EmailNotification.findOne().lean();
    const recipients = [];

    // Add recipient email if notification is enabled
    if (allNotification?.newRegulizationRequest && recipient?.email) {
      recipients.push(recipient.email);
    }

    if (recipients.length === 0) {
      console.log("No recipients configured for Regulization request notification");
      return;
    }

    // Leave details
    const leaveDetails = {
      assignedTo: `${recipient?.firstName} ${recipient?.lastName}`,
      requestedBy: `${userInfo?.firstName} ${userInfo?.lastName}`,
    
      date: application.date || 'Unknown Date',
      remarks: application.remarks || 'No remarks provided'
    };

    const mailOptions = {
      from: `${EmailConfig.mailFromName} <${EmailConfig.mailFromAddress}>`,
      to: recipients.join(','),
      subject: `Regulization Request Notification - Zeelab Pharmacy`,
      html: `
        <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f4f4f4; padding: 20px;">
          <div style="max-width: 600px; margin: auto; background-color: white; border-radius: 8px; box-shadow: 0 4px 12px rgba(0,0,0,0.1); overflow: hidden;">
            
            <!-- Header -->
            <div style="background-color: #2c3e50; padding: 20px; color: white; text-align: center;">
              <h2 style="margin: 0; font-weight: 600;">Regulization Request Notification</h2>
              <p style="margin: 0; font-size: 14px;">Zeelab Pharmacy</p>
            </div>
            
            <div style="padding: 30px;">
              <h3 style="color: #2c3e50; margin-top: 0;">Dear ${recipient.firstName},</h3>
              
              <p style="color: #555; line-height: 1.6;">
                A new Regulization request has been submitted and requires your review.
              </p>
              
              <!-- Leave Details -->
              <div style="background-color: #f8f9fa; border: 1px solid #e0e0e0; border-radius: 5px; padding: 15px; margin: 20px 0;">
                <h4 style="margin-top: 0; color: #2c3e50; border-bottom: 1px solid #eee; padding-bottom: 8px;">Leave Details</h4>
                <table style="width: 100%; color: #555;">
                  <tr>
                    <td style="width: 40%; padding: 5px 0; font-weight: 500;">Requested By:</td>
                    <td style="padding: 5px 0;">${leaveDetails.requestedBy}</td>
                  </tr>
                 
                  <tr>
                    <td style="padding: 5px 0; font-weight: 500;">Date:</td>
                    <td style="padding: 5px 0;">${new Date(leaveDetails.date).toLocaleDateString()}</td>
                  </tr>
                  <tr>
                    <td style="padding: 5px 0; font-weight: 500;">Remarks:</td>
                    <td style="padding: 5px 0;">${leaveDetails.remarks}</td>
                  </tr>
                  
                </table>
              </div>
              
              <!-- Action Required -->
              <div style="background-color: #e8f4fd; border-left: 4px solid #3498db; padding: 15px; margin: 20px 0;">
                <h4 style="margin-top: 0; color: #2c3e50;">Action Required</h4>
                <p style="color: #555; margin-bottom: 0;">
                  Please review this leave request and take appropriate action.
                </p>
              </div>
              
              <!-- Button -->
              <div style="text-align: center; margin: 25px 0;">
                <a href="https://zeelabgpt.com/attendance/myteams" 
                   style="display: inline-block; background-color: #3498db; color: white; padding: 12px 25px; text-decoration: none; border-radius: 4px; font-weight: 500;">
                  Review Leave Request
                </a>
              </div>
              
              <!-- Contact -->
              <div style="margin-top: 30px; padding-top: 15px; border-top: 1px solid #eee;">
                <p style="color: #777; font-size: 14px; text-align: center;">
                  For any questions, please contact HR at 
                  <a href="mailto:hr@zeelabpharmacy.com" style="color: #3498db; font-weight: 500;">hr@zeelabpharmacy.com</a>
                </p>
              </div>
              
              <p style="color: #2c3e50; font-weight: 500; text-align: center; margin-top: 20px;">
                Thank you for your attention.
              </p>
              
              <p style="color: #333; text-align: center;"><strong>– Zeelab Pharmacy HR Team</strong></p>
            </div>
            
            <!-- Footer -->
            <div style="background-color: #2c3e50; text-align: center; padding: 15px; font-size: 12px; color: #ecf0f1;">
              <p style="margin: 0;">This is an automated notification. Please do not reply.</p>
              <p style="margin: 5px 0 0;">© ${new Date().getFullYear()} Zeelab Pharmacy. All rights reserved.</p>
            </div>
          </div>
        </div>
      `,
    }; 

    await sendEmail(mailOptions);
    console.log("Regulization request notification email sent to:", recipients.join(', '));
  } catch (error) {
    console.error("Failed to send Regulization request email:", error);
    throw error;
  }
}








 
async function mailFromInterviwerToHRaboutFeedback(application, recipient, userInfo) {
  try {
    const allNotification = await EmailNotification.findOne().lean();
    const recipients = [];

    // Add recipient email if notification is enabled
    if (allNotification?.mailFromInterviwerToHRaboutFeedback && recipient?.email) {
      recipients.push(recipient.email);
    }

    if (recipients.length === 0) {
      console.log("No recipients configured for interview feedback notification");
      return;
    }

    // Interview feedback details
    const feedbackDetails = {
      interviewerName: `${userInfo?.firstName} ${userInfo?.lastName}`,
      hrName: `${recipient?.firstName} ${recipient?.lastName}`,
      outcome: application.outcome || 'Pending',
      comments: application.comments || 'No comments provided',
      date: new Date(application.date).toLocaleDateString() || new Date().toLocaleDateString()
    };

    const mailOptions = {
      from: `${EmailConfig.mailFromName} <${EmailConfig.mailFromAddress}>`,
      to: recipients.join(','),
      subject: `Interview Feedback Received - Zeelab Pharmacy`,
      html: `
        <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f4f4f4; padding: 20px;">
          <div style="max-width: 600px; margin: auto; background-color: white; border-radius: 8px; box-shadow: 0 4px 12px rgba(0,0,0,0.1); overflow: hidden;">
            
            <!-- Header -->
            <div style="background-color: #2c3e50; padding: 20px; color: white; text-align: center;">
              <h2 style="margin: 0; font-weight: 600;">Interview Feedback Notification</h2>
              <p style="margin: 0; font-size: 14px;">Zeelab Pharmacy</p>
            </div>
            
            <div style="padding: 30px;">
              <h3 style="color: #2c3e50; margin-top: 0;">Dear ${recipient.firstName},</h3>
              
              <p style="color: #555; line-height: 1.6;">
                An interviewer has submitted feedback for a candidate interview.
              </p>
              
              <!-- Feedback Details -->
              <div style="background-color: #f8f9fa; border: 1px solid #e0e0e0; border-radius: 5px; padding: 15px; margin: 20px 0;">
                <h4 style="margin-top: 0; color: #2c3e50; border-bottom: 1px solid #eee; padding-bottom: 8px;">Interview Feedback Details</h4>
                <table style="width: 100%; color: #555;">
                  <tr>
                    <td style="width: 40%; padding: 5px 0; font-weight: 500;">Interviewer:</td>
                    <td style="padding: 5px 0;">${feedbackDetails.interviewerName}</td>
                  </tr>
                  <tr>
                    <td style="padding: 5px 0; font-weight: 500;">Outcome:</td>
                    <td style="padding: 5px 0;">
                      <span style="padding: 4px 8px; border-radius: 3px; font-weight: 500; 
                        background-color: ${feedbackDetails.outcome === 'selected' ? '#d4edda' : 
                                        feedbackDetails.outcome === 'rejected' ? '#f8d7da' : 
                                        feedbackDetails.outcome === 'hold' ? '#fff3cd' : '#e2e3e5'}; 
                        color: ${feedbackDetails.outcome === 'selected' ? '#155724' : 
                               feedbackDetails.outcome === 'rejected' ? '#721c24' : 
                               feedbackDetails.outcome === 'hold' ? '#856404' : '#383d41'};">
                        ${feedbackDetails.outcome.toUpperCase()}
                      </span>
                    </td>
                  </tr>
                  <tr>
                    <td style="padding: 5px 0; font-weight: 500;">Date:</td>
                    <td style="padding: 5px 0;">${feedbackDetails.date}</td>
                  </tr>
                  <tr>
                    <td style="padding: 5px 0; font-weight: 500; vertical-align: top;">Comments:</td>
                    <td style="padding: 5px 0;">${feedbackDetails.comments}</td>
                  </tr>
                </table>
              </div>
              
              <!-- Action Required -->
              <div style="background-color: #e8f4fd; border-left: 4px solid #3498db; padding: 15px; margin: 20px 0;">
                <h4 style="margin-top: 0; color: #2c3e50;">Review Required</h4>
                <p style="color: #555; margin-bottom: 0;">
                  Please review this interview feedback and proceed with the next steps in the recruitment process.
                </p>
              </div>
              
              <!-- Button -->
              <div style="text-align: center; margin: 25px 0;">
                <a href="https://zeelabgpt.com/recruitment/application?id=${application._id}" 
                   style="display: inline-block; background-color: #3498db; color: white; padding: 12px 25px; text-decoration: none; border-radius: 4px; font-weight: 500;">
                  Review Application
                </a>
              </div>
              
              <!-- Contact -->
              <div style="margin-top: 30px; padding-top: 15px; border-top: 1px solid #eee;">
                <p style="color: #777; font-size: 14px; text-align: center;">
                  For any questions, please contact the recruitment team at 
                  <a href="mailto:hr@zeelabpharmacy.com" style="color: #3498db; font-weight: 500;">hr@zeelabpharmacy.com</a>
                </p>
              </div>
              
              <p style="color: #2c3e50; font-weight: 500; text-align: center; margin-top: 20px;">
                Thank you for your attention.
              </p>
              
              <p style="color: #333; text-align: center;"><strong>– Zeelab Pharmacy HR Team</strong></p>
            </div>
            
            <!-- Footer -->
            <div style="background-color: #2c3e50; text-align: center; padding: 15px; font-size: 12px; color: #ecf0f1;">
              <p style="margin: 0;">This is an automated notification. Please do not reply.</p>
              <p style="margin: 5px 0 0;">© ${new Date().getFullYear()} Zeelab Pharmacy. All rights reserved.</p>
            </div>
          </div>
        </div>
      `,
    }; 

    await sendEmail(mailOptions);
    console.log("Interview feedback notification email sent to:", recipients.join(', '));
  } catch (error) {
    console.error("Failed to send interview feedback email:", error);
    throw error;
  }
}


















async function getFeedbackMailFromReviwer(creator, manager, application) {
  try {
    const allNotification = await EmailNotification.findOne().lean();
    const recipients = [];

    // Add creator's email if notification is enabled
    if (allNotification?.getFeedbackMailFromReviwer && creator?.email) {
      recipients.push(creator.email);
    }

    if (recipients.length === 0) {
      console.log("No recipients configured for feedback notification");
      return;
    }

    const mailOptions = {
      from: `${EmailConfig.mailFromName} <${EmailConfig.mailFromAddress}>`,
      to: recipients.join(','),
      subject: `Feedback Received on Candidate Review - Zeelab Pharmacy`,
      html: `
        <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f4f4f4; padding: 20px;">
          <div style="max-width: 600px; margin: auto; background-color: white; border-radius: 8px; box-shadow: 0 4px 12px rgba(0,0,0,0.1); overflow: hidden;">
            <!-- Header with Zeelab branding -->
            <div style="background-color: #2c3e50; padding: 20px; color: white; text-align: center;">
              <h2 style="margin: 0; font-weight: 600;">Feedback Received</h2>
              <p style="margin: 0; font-size: 14px;">Zeelab Pharmacy Recruitment</p>
            </div>
            
            <div style="padding: 30px;">
              <h3 style="color: #2c3e50; margin-top: 0;">Dear ${creator.firstName},</h3>
              
              <p style="color: #555; line-height: 1.6;">
                This is to inform you that ${manager.firstName} has provided feedback on the candidate you assigned for review.
              </p>
              
              <!-- Feedback Details Box -->
              <div style="background-color: #f8f9fa; border: 1px solid #e0e0e0; border-radius: 5px; padding: 15px; margin: 20px 0;">
                <h4 style="margin-top: 0; color: #2c3e50; border-bottom: 1px solid #eee; padding-bottom: 8px;">Feedback Details</h4>
                <table style="width: 100%; color: #555;">
                  <tr>
                    <td style="width: 40%; padding: 5px 0; font-weight: 500;">Reviewed By:</td>
                    <td style="padding: 5px 0;">${manager.firstName} ${manager.lastName || ''}</td>
                  </tr>
                  <tr>
                    <td style="padding: 5px 0; font-weight: 500;">Status:</td>
                    <td style="padding: 5px 0; text-transform: capitalize;">${application?.managerReview?.status.replace('_', ' ')}</td>
                  </tr>
                  <tr>
                    <td style="padding: 5px 0; font-weight: 500;">Feedback Date:</td>
                    <td style="padding: 5px 0;">${new Date(application.managerReview.feedbackAt).toLocaleString()}</td>
                  </tr>
                  <tr>
                    <td style="padding: 5px 0; font-weight: 500;">Candidate Name:</td>
                    <td style="padding: 5px 0;">${application?.name}</td>
                  </tr>
                  <tr>
                    <td style="padding: 5px 0; font-weight: 500;">Position:</td>
                    <td style="padding: 5px 0;">${application?.position}</td>
                  </tr>
                  <tr>
                    <td style="padding: 5px 0; font-weight: 500;">Application ID:</td>
                    <td style="padding: 5px 0;">${application?._id}</td>
                  </tr>
                  ${application.managerReview?.note ? `
                  <tr>
                    <td style="padding: 5px 0; font-weight: 500; vertical-align: top;">Notes:</td>
                    <td style="padding: 5px 0;">${application?.managerReview?.note}</td>
                  </tr>
                  ` : ''}
                </table>
              </div>
              
              <!-- Action Required -->
              <div style="background-color: #e8f4fd; border-left: 4px solid #3498db; padding: 15px; margin: 20px 0;">
                <h4 style="margin-top: 0; color: #2c3e50;">Next Steps</h4>
                <p style="color: #555; margin-bottom: 0;">
                  Please review the feedback provided and take appropriate action for the candidate's next steps in the recruitment process.
                </p>
              </div>
              
              <!-- Button to access application -->
              <div style="text-align: center; margin: 25px 0;">
                <a href="https://zeelabgpt.com/recruitment/application?id=${application._id}" 
                   style="display: inline-block; background-color: #3498db; color: white; padding: 12px 25px; text-decoration: none; border-radius: 4px; font-weight: 500;">
                  View Application Details
                </a>
              </div>
              
              <!-- Contact Information -->
              <div style="margin-top: 30px; padding-top: 15px; border-top: 1px solid #eee;">
                <p style="color: #777; font-size: 14px; text-align: center;">
                  For any questions regarding this feedback, please contact the recruitment team at 
                  <a href="mailto:recruitment@zeelabpharmacy.com" style="color: #3498db; font-weight: 500;">recruitment@zeelabpharmacy.com</a>
                </p>
              </div>
              
              <p style="color: #2c3e50; font-weight: 500; text-align: center; margin-top: 20px;">
                Thank you for your contribution to our recruitment process.
              </p>
              
              <p style="color: #333; text-align: center;"><strong>– Zeelab Pharmacy Recruitment Team</strong></p>
            </div>
            
            <!-- Email Footer -->
            <div style="background-color: #2c3e50; text-align: center; padding: 15px; font-size: 12px; color: #ecf0f1;">
              <p style="margin: 0;">This is an automated notification. Please do not reply to this email.</p>
              <p style="margin: 5px 0 0;">© ${new Date().getFullYear()} Zeelab Pharmacy. All rights reserved.</p>
            </div>
          </div>
        </div>
      `,
    };

    await sendEmail(mailOptions);
    console.log("Feedback notification email sent to:", recipients.join(', '));
  } catch (error) {
    console.error("Failed to send feedback email:", error);
    throw error;
  }
}
async function getDocumentUploadDoneMailFromCandidateToHR(creator, application) {
  try {
    const allNotification = await EmailNotification.findOne().lean();
    const recipients = [];

    // Add creator's email if notification is enabled
    if (allNotification?.documentUploadNotificationfromCandidate && creator?.email) {
      recipients.push(creator.email);
    }

    if (recipients.length === 0) {
      console.log("No recipients configured for document upload notification");
      return;
    }

    const mailOptions = {
      from: `${EmailConfig.mailFromName} <${EmailConfig.mailFromAddress}>`,
      to: recipients.join(','),
      subject: `Documents Uploaded for Onboarding - ${application.name} - Zeelab Pharmacy`,
      html: `
        <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f4f4f4; padding: 20px;">
          <div style="max-width: 600px; margin: auto; background-color: white; border-radius: 8px; box-shadow: 0 4px 12px rgba(0,0,0,0.1); overflow: hidden;">
            <!-- Header with Zeelab branding -->
            <div style="background-color: #2c3e50; padding: 20px; color: white; text-align: center;">
              <h2 style="margin: 0; font-weight: 600;">Documents Uploaded</h2>
              <p style="margin: 0; font-size: 14px;">Zeelab Pharmacy Recruitment</p>
            </div>
            
            <div style="padding: 30px;">
              <h3 style="color: #2c3e50; margin-top: 0;">Dear ${creator?.firstName},</h3>
              
              <p style="color: #555; line-height: 1.6;">
                This is to inform you that ${application?.name} has uploaded all required documents for the onboarding process.
              </p>
              
              <!-- Application Details Box -->
              <div style="background-color: #f8f9fa; border: 1px solid #e0e0e0; border-radius: 5px; padding: 15px; margin: 20px 0;">
                <h4 style="margin-top: 0; color: #2c3e50; border-bottom: 1px solid #eee; padding-bottom: 8px;">Application Details</h4>
                <table style="width: 100%; color: #555;">
                  <tr>
                    <td style="width: 40%; padding: 5px 0; font-weight: 500;">Candidate Name:</td>
                    <td style="padding: 5px 0;">${application?.name}</td>
                  </tr>
                  <tr>
                    <td style="padding: 5px 0; font-weight: 500;">Position:</td>
                    <td style="padding: 5px 0;">${application?.position}</td>
                  </tr>
                  <tr>
                    <td style="padding: 5px 0; font-weight: 500;">Application ID:</td>
                    <td style="padding: 5px 0;">${application?._id}</td>
                  </tr>
                  <tr>
                    <td style="padding: 5px 0; font-weight: 500;">Upload Date:</td>
                    <td style="padding: 5px 0;">${new Date().toLocaleString()}</td>
                  </tr>
                </table>
              </div>
              
              <!-- Action Required -->
              <div style="background-color: #e8f4fd; border-left: 4px solid #3498db; padding: 15px; margin: 20px 0;">
                <h4 style="margin-top: 0; color: #2c3e50;">Next Steps</h4>
                <p style="color: #555; margin-bottom: 0;">
                  Please review the uploaded documents and proceed with the next steps of the onboarding process.
                </p>
              </div>
              
              <!-- Button to access application -->
              <div style="text-align: center; margin: 25px 0;">
                <a href="https://zeelabgpt.com/recruitment/startonboarding?id=${application._id}" 
                   style="display: inline-block; background-color: #3498db; color: white; padding: 12px 25px; text-decoration: none; border-radius: 4px; font-weight: 500;">
                  Review Documents
                </a>
              </div>
              
              <!-- Contact Information -->
              <div style="margin-top: 30px; padding-top: 15px; border-top: 1px solid #eee;">
                <p style="color: #777; font-size: 14px; text-align: center;">
                  For any questions regarding this onboarding, please contact the HR team at 
                  <a href="mailto:careers@zeelab.co.in" style="color: #3498db; font-weight: 500;">careers@zeelab.co.in</a>
                </p>
              </div>
              
              <p style="color: #2c3e50; font-weight: 500; text-align: center; margin-top: 20px;">
                Thank you for using our recruitment system.
              </p>
              
              <p style="color: #333; text-align: center;"><strong>– Zeelab Pharmacy HR Team</strong></p>
            </div>
            
            <!-- Email Footer -->
            <div style="background-color: #2c3e50; text-align: center; padding: 15px; font-size: 12px; color: #ecf0f1;">
              <p style="margin: 0;">This is an automated notification. Please do not reply to this email.</p>
              <p style="margin: 5px 0 0;">© ${new Date().getFullYear()} Zeelab Pharmacy. All rights reserved.</p>
            </div>
          </div>
        </div>
      `,
    };

    await sendEmail(mailOptions);
    console.log("Document upload notification email sent to:", recipients.join(', '));
  } catch (error) {
    console.error("Failed to send document upload email:", error);
    throw error;
  }
}
async function getFeedbackMailFromManagerForManpower(creator, manager, application) {
  try {
    const allNotification = await EmailNotification.findOne().lean();
    const recipients = [];

    // Add creator's email if notification is enabled
    if (allNotification?.getFeedbackMailFromManagerForManpower && creator?.email) {
      recipients.push(creator.email);
    }

    if (recipients.length === 0) {
      console.log("No recipients configured for feedback notification");
      return;
    }

    const mailOptions = {
      from: `${EmailConfig.mailFromName} <${EmailConfig.mailFromAddress}>`,
      to: recipients.join(','),
      subject: `Feedback Received on Candidate Review - Zeelab Pharmacy`,
      html: `
        <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f4f4f4; padding: 20px;">
          <div style="max-width: 600px; margin: auto; background-color: white; border-radius: 8px; box-shadow: 0 4px 12px rgba(0,0,0,0.1); overflow: hidden;">
            <!-- Header with Zeelab branding -->
            <div style="background-color: #2c3e50; padding: 20px; color: white; text-align: center;">
              <h2 style="margin: 0; font-weight: 600;">Feedback Received</h2>
              <p style="margin: 0; font-size: 14px;">Zeelab Pharmacy Recruitment</p>
            </div>
            
            <div style="padding: 30px;">
              <h3 style="color: #2c3e50; margin-top: 0;">Dear ${creator.firstName},</h3>
              
              <p style="color: #555; line-height: 1.6;">
                This is to inform you that ${manager.firstName} has provided feedback on the candidate you assigned for review.
              </p>
              
              <!-- Feedback Details Box -->
              <div style="background-color: #f8f9fa; border: 1px solid #e0e0e0; border-radius: 5px; padding: 15px; margin: 20px 0;">
                <h4 style="margin-top: 0; color: #2c3e50; border-bottom: 1px solid #eee; padding-bottom: 8px;">Feedback Details</h4>
                <table style="width: 100%; color: #555;">
                  <tr>
                    <td style="width: 40%; padding: 5px 0; font-weight: 500;">Reviewed By:</td>
                    <td style="padding: 5px 0;">${manager.firstName} ${manager.lastName || ''}</td>
                  </tr>
                  <tr>
                    <td style="padding: 5px 0; font-weight: 500;">Status:</td>
                    <td style="padding: 5px 0; text-transform: capitalize;">${application?.managerReview?.status.replace('_', ' ')}</td>
                  </tr>
                  <tr>
                    <td style="padding: 5px 0; font-weight: 500;">Feedback Date:</td>
                    <td style="padding: 5px 0;">${new Date(application.managerReview.feedbackAt).toLocaleString()}</td>
                  </tr>
                  <tr>
                    <td style="padding: 5px 0; font-weight: 500;">Candidate Name:</td>
                    <td style="padding: 5px 0;">${application?.name}</td>
                  </tr>
                  <tr>
                    <td style="padding: 5px 0; font-weight: 500;">Position:</td>
                    <td style="padding: 5px 0;">${application?.position}</td>
                  </tr>
                  <tr>
                    <td style="padding: 5px 0; font-weight: 500;">Application ID:</td>
                    <td style="padding: 5px 0;">${application?._id}</td>
                  </tr>
                  ${application.managerReview?.note ? `
                  <tr>
                    <td style="padding: 5px 0; font-weight: 500; vertical-align: top;">Notes:</td>
                    <td style="padding: 5px 0;">${application?.managerReview?.note}</td>
                  </tr>
                  ` : ''}
                </table>
              </div>
              
              <!-- Action Required -->
              <div style="background-color: #e8f4fd; border-left: 4px solid #3498db; padding: 15px; margin: 20px 0;">
                <h4 style="margin-top: 0; color: #2c3e50;">Next Steps</h4>
                <p style="color: #555; margin-bottom: 0;">
                  Please review the feedback provided and take appropriate action for the candidate's next steps in the recruitment process.
                </p>
              </div>
              
              <!-- Button to access application -->
              <div style="text-align: center; margin: 25px 0;">
                <a href="https://zeelabgpt.com/recruitment/application?id=${application._id}" 
                   style="display: inline-block; background-color: #3498db; color: white; padding: 12px 25px; text-decoration: none; border-radius: 4px; font-weight: 500;">
                  View Application Details
                </a>
              </div>
              
              <!-- Contact Information -->
              <div style="margin-top: 30px; padding-top: 15px; border-top: 1px solid #eee;">
                <p style="color: #777; font-size: 14px; text-align: center;">
                  For any questions regarding this feedback, please contact the recruitment team at 
                  <a href="mailto:recruitment@zeelabpharmacy.com" style="color: #3498db; font-weight: 500;">recruitment@zeelabpharmacy.com</a>
                </p>
              </div>
              
              <p style="color: #2c3e50; font-weight: 500; text-align: center; margin-top: 20px;">
                Thank you for your contribution to our recruitment process.
              </p>
              
              <p style="color: #333; text-align: center;"><strong>– Zeelab Pharmacy Recruitment Team</strong></p>
            </div>
            
            <!-- Email Footer -->
            <div style="background-color: #2c3e50; text-align: center; padding: 15px; font-size: 12px; color: #ecf0f1;">
              <p style="margin: 0;">This is an automated notification. Please do not reply to this email.</p>
              <p style="margin: 5px 0 0;">© ${new Date().getFullYear()} Zeelab Pharmacy. All rights reserved.</p>
            </div>
          </div>
        </div>
      `,
    };

    await sendEmail(mailOptions);
    console.log("Feedback notification email sent to:", recipients.join(', '));
  } catch (error) {
    console.error("Failed to send feedback email:", error);
    throw error;
  }
}







// Email notification for status updates
async function getStatusUpdateEmail(recipient, actor, request) {
  try {
    const allNotification = await EmailNotification.findOne().lean();
    if (!allNotification?.getFeedbackMailFromManagerForManpower) return;

    const statusMap = {
      approved: "approved",
      rejected: "rejected",
      fulfilled: "fulfilled",
      pending: "set back to pending"
    };

    const mailOptions = {
      from: `${EmailConfig.mailFromName} <${EmailConfig.mailFromAddress}>`,
      to: recipient.email,
      subject: `Your Manpower Request Has Been ${statusMap[request.status]} - Zeelab`,
      html: `
        <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f4f4f4; padding: 20px;">
          <div style="max-width: 600px; margin: auto; background-color: white; border-radius: 8px; box-shadow: 0 4px 12px rgba(0,0,0,0.1); overflow: hidden;">
            <div style="background-color: #2c3e50; padding: 20px; color: white; text-align: center;">
              <h2 style="margin: 0; font-weight: 600;">Request ${statusMap[request.status]}</h2>
            </div>
            
            <div style="padding: 30px;">
              <h3 style="color: #2c3e50; margin-top: 0;">Dear ${recipient.firstName},</h3>
              
              <p style="color: #555; line-height: 1.6;">
                Your manpower request has been ${statusMap[request.status]} by ${actor.firstName}.
              </p>
              
              <div style="background-color: #f8f9fa; border: 1px solid #e0e0e0; border-radius: 5px; padding: 15px; margin: 20px 0;">
                <h4 style="margin-top: 0; color: #2c3e50; border-bottom: 1px solid #eee; padding-bottom: 8px;">Request Details</h4>
                <table style="width: 100%; color: #555;">
                  <tr>
                    <td style="width: 40%; padding: 5px 0; font-weight: 500;">Department:</td>
                    <td style="padding: 5px 0;">${request.department}</td>
                  </tr>
                  <tr>
                    <td style="padding: 5px 0; font-weight: 500;">Position:</td>
                    <td style="padding: 5px 0;">${request.position}</td>
                  </tr>
                  <tr>
                    <td style="padding: 5px 0; font-weight: 500;">Status:</td>
                    <td style="padding: 5px 0; text-transform: capitalize;">${request.status}</td>
                  </tr>
                  ${request.adminFeedback ? `
                  <tr>
                    <td style="padding: 5px 0; font-weight: 500; vertical-align: top;">Feedback:</td>
                    <td style="padding: 5px 0;">${request.adminFeedback}</td>
                  </tr>
                  ` : ''}
                </table>
              </div>
              
              <div style="text-align: center; margin: 25px 0;">
                <a href="https://zeelabgpt.com/support/need-emp" 
                   style="display: inline-block; background-color: #3498db; color: white; padding: 12px 25px; text-decoration: none; border-radius: 4px; font-weight: 500;">
                  View Request Details
                </a>
              </div>
            </div>
          </div>
        </div>
      `,
    };

    await sendEmail(mailOptions);
    console.log("Status update email sent to:", recipient.email);
  } catch (error) {
    console.error("Failed to send status update email:", error);
  }
}





// Email notification for assignments
async function getAssignmentEmail(creator, assignee, request) {
  try {
    const allNotification = await EmailNotification.findOne().lean();
    if (!allNotification?.getFeedbackMailFromManagerForManpower) return;

    const mailOptions = {
      from: `${EmailConfig.mailFromName} <${EmailConfig.mailFromAddress}>`,
      to: assignee.email,
      subject: `New Manpower Request Assigned to You - Zeelab`,
      html: `
        <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f4f4f4; padding: 20px;">
          <div style="max-width: 600px; margin: auto; background-color: white; border-radius: 8px; box-shadow: 0 4px 12px rgba(0,0,0,0.1); overflow: hidden;">
            <div style="background-color: #2c3e50; padding: 20px; color: white; text-align: center;">
              <h2 style="margin: 0; font-weight: 600;">New Request Assignment</h2>
            </div>
            
            <div style="padding: 30px;">
              <h3 style="color: #2c3e50; margin-top: 0;">Dear ${assignee.firstName},</h3>
              
              <p style="color: #555; line-height: 1.6;">
                You have been assigned a new manpower request by ${creator.firstName} for review.
              </p>
              
              <div style="background-color: #f8f9fa; border: 1px solid #e0e0e0; border-radius: 5px; padding: 15px; margin: 20px 0;">
                <h4 style="margin-top: 0; color: #2c3e50; border-bottom: 1px solid #eee; padding-bottom: 8px;">Request Details</h4>
                <table style="width: 100%; color: #555;">
                  <tr>
                    <td style="width: 40%; padding: 5px 0; font-weight: 500;">Department:</td>
                    <td style="padding: 5px 0;">${request.department}</td>
                  </tr>
                  <tr>
                    <td style="padding: 5px 0; font-weight: 500;">Position:</td>
                    <td style="padding: 5px 0;">${request.position}</td>
                  </tr>
                  <tr>
                    <td style="padding: 5px 0; font-weight: 500;">Urgency:</td>
                    <td style="padding: 5px 0; text-transform: capitalize;">${request.urgency}</td>
                  </tr>
                  <tr>
                    <td style="padding: 5px 0; font-weight: 500; vertical-align: top;">Description:</td>
                    <td style="padding: 5px 0;">${request.jobDescription}</td>
                  </tr>
                </table>
              </div>
              
              <div style="text-align: center; margin: 25px 0;">
                <a href="https://zeelabgpt.com/support/manager-request" 
                   style="display: inline-block; background-color: #3498db; color: white; padding: 12px 25px; text-decoration: none; border-radius: 4px; font-weight: 500;">
                  Review Request
                </a>
              </div>
              
              <p style="color: #777; font-size: 14px; text-align: center;">
                Please review this request at your earliest convenience.
              </p>
            </div>
          </div>
        </div>
      `,
    };

    await sendEmail(mailOptions);
    console.log("Assignment email sent to:", assignee.email);
  } catch (error) {
    console.error("Failed to send assignment email:", error);
  }
}












 






const sendOTPEmail = async (user, otp) => {
  const mailOptions = {
    from: `${EmailConfig.mailFromName} <${EmailConfig.mailFromAddress}>`,
    to: user.email,
    subject: "Zeelab - Email Verification OTP",
    html: `
      <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f4f4f4; padding: 20px;">
        <div style="max-width: 600px; margin: auto; background-color: white; border-radius: 8px; box-shadow: 0 4px 12px rgba(0,0,0,0.1); overflow: hidden;">
          <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 25px; color: white; text-align: center;">
            <h2 style="margin: 0; font-size: 24px;">Email Verification</h2>
            <p style="margin: 10px 0 0 0; font-size: 14px; opacity: 0.9;">Zeelab Pharmacy - Secure Your Account</p>
          </div>
          
          <div style="padding: 30px;">
            <h3 style="color: #2c3e50; margin-bottom: 20px;">Dear ${user.firstName} ${user.lastName},</h3>
            
            <p style="color: #555; line-height: 1.6; margin-bottom: 20px;">
              You are receiving this email to verify your email address for your Zeelab Pharmacy account.
            </p>
            
            <div style="background: #f8f9fa; padding: 20px; border-radius: 8px; text-align: center; margin: 25px 0;">
              <p style="color: #333; font-size: 14px; margin-bottom: 10px;">Your One-Time Password (OTP) is:</p>
              <div style="font-size: 32px; font-weight: bold; color: #667eea; letter-spacing: 8px; margin: 15px 0;">
                ${otp}
              </div>
              <p style="color: #e74c3c; font-size: 12px; margin: 10px 0;">
                ⚠️ This OTP will expire in 10 minutes
              </p>
            </div>

            <div style="background: #fff3cd; border: 1px solid #ffeaa7; border-radius: 5px; padding: 15px; margin: 20px 0;">
              <p style="color: #856404; margin: 0; font-size: 13px; line-height: 1.5;">
                <strong>Why is this important?</strong><br>
                This email verification ensures that all important communications, salary slips, company notifications, and updates reach you securely and without interruption.
              </p>
            </div>

            <p style="color: #555; line-height: 1.6; margin-bottom: 10px;">
              If you did not request this verification, please contact our support team immediately.
            </p>
            
            <p style="color: #667eea; font-weight: 500; margin-top: 25px;">Best regards,</p>
            <p style="color: #2c3e50;"><strong>– Zeelab Team</strong></p>
          </div>
          
          <div style="background-color: #f1f1f1; text-align: center; padding: 15px; font-size: 12px; color: #888;">
            <p style="margin: 0;">© ${new Date().getFullYear()} Zeelab Pharmacy. All rights reserved.</p>
            <p style="margin: 5px 0 0 0;">${EmailConfig.mailFromAddress || 'Your Company Address'}</p>
          </div>
        </div>
      </div>
    `,
  };

  await sendEmail(mailOptions);
};



const sendVerificationSuccessEmail = async (user) => {
  const mailOptions = {
    from: `${EmailConfig.mailFromName} <${EmailConfig.mailFromAddress}>`,
    to: user.email,
    
    subject: "Zeelab - Email Verified Successfully",
    html: `
      <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f4f4f4; padding: 20px;">
        <div style="max-width: 600px; margin: auto; background-color: white; border-radius: 8px; box-shadow: 0 4px 12px rgba(0,0,0,0.1); overflow: hidden;">
          <div style="background: linear-gradient(135deg, #27ae60, #2ecc71); padding: 25px; color: white; text-align: center;">
            <h2 style="margin: 0; font-size: 24px;">✅ Email Verified Successfully</h2>
            <p style="margin: 10px 0 0 0; font-size: 14px; opacity: 0.9;">Zeelab Pharmacy - Account Secured</p>
          </div>
          
          <div style="padding: 30px;">
            <h3 style="color: #2c3e50; margin-bottom: 20px;">Dear ${user.firstName} ${user.lastName},</h3>
            
            <div style="text-align: center; margin: 25px 0;">
              <div style="background: #d4edda; color: #155724; padding: 20px; border-radius: 8px; display: inline-block;">
                <p style="font-size: 18px; font-weight: bold; margin: 0;">🎉 Your email has been verified successfully!</p>
              </div>
            </div>

            <p style="color: #555; line-height: 1.6; margin-bottom: 15px;">
              Your email address <strong>${user.email}</strong> has been successfully verified and secured.
            </p>

            <div style="background: #e8f4fd; border-left: 4px solid #3498db; padding: 15px; margin: 20px 0;">
              <p style="color: #2c3e50; margin: 0; font-size: 14px; line-height: 1.5;">
                <strong>📧 What this means for you:</strong><br>
                • You will receive all salary slips securely<br>
                • Important company notifications will reach you<br>
                • System updates and announcements will be delivered<br>
                • Your account communications are now fully active
              </p>
            </div>

            <p style="color: #555; line-height: 1.6;">
              Thank you for securing your account. If you have any questions, please contact our support team.
            </p>
            
            <p style="color: #27ae60; font-weight: 500; margin-top: 25px;">Best regards,</p>
            <p style="color: #2c3e50;"><strong>– Zeelab Team</strong></p>
          </div>
          
          <div style="background-color: #f1f1f1; text-align: center; padding: 15px; font-size: 12px; color: #888;">
            <p style="margin: 0;">© ${new Date().getFullYear()} Zeelab Pharmacy. All rights reserved.</p>
            <p style="margin: 5px 0 0 0;">${EmailConfig.mailFromAddress} |  www.zeelabpharmacy.com</p>
          </div>
        </div>
      </div>
    `,
  };

  await sendEmail(mailOptions);
};

 




module.exports = { RejectionMail ,sendManagerConfirmationEmail,    sendManpowerRequestReminder   ,sendOTPEmail ,sendVerificationSuccessEmail,  mailFromInterviwerToHRaboutFeedback,     RegulizationNotificationFromEmp ,leaveNotificationFromEmp,sendLeaveActionMail,   getDocumentUploadDoneMailFromCandidateToHR,        getAssignmentEmail,getStatusUpdateEmail,       getFeedbackMailFromManagerForManpower,     ActiveInactiveEmail,CVTransftermail,getFeedbackMailFromReviwer,  OwnSeparationMailEmail, sendConfirmationEmail,   onboardingMail  };