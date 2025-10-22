function generateEmailHTML(user, body , trackingLink  ) {
  return `
    <!DOCTYPE html>
    <html>
    <head>
        <style>
            body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; line-height: 1.6; color: #333; max-width: 750px; margin: 0 auto; padding: 20px; }
            .header { background-color: #22c55e; padding: 30px 20px; text-align: center; }
            .logo { height: 60px; }
            .content { padding: 30px 20px; }
            .footer { background-color: #f8f9fa; padding: 15px; text-align: center; font-size: 12px; color: #666; }
            h1 { color: #22c55e; font-size: 24px; margin-bottom: 25px; }
            p { margin-bottom: 15px; }
            ol { margin: 15px 0; padding-left: 20px; }
            .signature { margin-top: 30px; color: #555; }
            .slogan { margin-top: 25px; font-style: italic; font-size: 14px; color: #444; }
            .footer-logo { margin-top: 15px; }
            .footer-logo img { height: 50px; }
        </style>
    </head>
    <body>
        <div class="header">
            <img src="https://zeelabpharmacy.com/img/logo.png" alt="Zeelab Pharmacy" class="logo">
        </div>
        
        <div class="content">
            <p>Dear Mr. ${user.name || "Rupesh"},</p>

            <p><strong>Congratulations on your selection!</strong></p>

            <p>With reference to your application and the subsequent interview you had with us, we are pleased to offer you the position of <strong>“${body?.designation || "TBM"}”</strong> at Zeelab Pharmacy Pvt Ltd, based on the terms and conditions we mutually discussed and agreed upon. Please share your current company resignation letter within 3 working days.</p>

            <p>You will be based at <strong>${body?.hq || "Dhanbad"}</strong>. Please find attached the formal copy of your offer letter and join us on <strong>
  ${body?.joiningDate
    ? new Date(body.joiningDate).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        timeZone: "Asia/Kolkata", // 🔑 yaha fix hai
      })
    : new Date().toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        timeZone: "Asia/Kolkata", // yaha bhi same fix
      })}
</strong>.</p>

            <p><strong>Below documents are required before joining:</strong></p>
            <ol>
                <li>One passport-size photograph</li>
                <li>Aadhaar Card and PAN Card</li>
                <li>Educational Documents (10th, 12th, and Graduation)</li>
                <li>Present company Appointment</li>
                <li>Present company last 2 months salary slips</li>
                <li>Present company resignation with acceptance</li>
                <li>Previous company appointment letter</li>
                <li>Previous company relieving letters</li>
                <li>Signed Joining form</li>
             
            </ol>


                  <div style="text-align: center; margin: 25px 0;">
                    <a href="${trackingLink}" style="background-color: #2ecc71; color: white; padding: 12px 25px; text-decoration: none; border-radius: 4px; font-weight: 500; display: inline-block;">Upload Details & Documents</a>
                  </div>


            <p>Please note that this employment is subject to the submission of the above-mentioned documents and background verification from your previous employer.</p>

            <p>We look forward to a long and successful association with you. Kindly confirm your acceptance of this offer via return email.</p>

            <div class="signature">
                <p>Regards,</p>
                <p><strong>Zeelab Pharmacy Pvt. Ltd.</strong><br>
                Web Address: <a href="https://www.zeelabpharmacy.com">www.zeelabpharmacy.com</a></p>
            </div>
  <div class="footer-logo">
                <img src="https://zeelabpharmacy.com/img/logo.png" alt="Zeelab Generics Logo">
            </div>

            <div class="slogan">
                <p><em>Zeelab Pharmacy: Making Quality Healthcare Affordable for All in India.</em></p>
            </div>

          
        </div>
        
        <div class="footer">
            <p>This is an automated message. Please do not reply directly to this email.</p>
            <p>© ${new Date().getFullYear()} Zeelab Pharmacy Pvt. Ltd. All rights reserved.</p>
        </div>
    </body>
    </html>
  `;
}




function generateWithoutCompensationHTML(user, body, ref, logo) {
  return `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Appointment Letter</title>
    <style>
      body {
        font-family: Arial, sans-serif;
        line-height: 1.5;
        margin: 0;
        padding: 20px;
        color: #333;
      }
      .page {
        margin-bottom: 30px;
        page-break-after: always;
      }
      .header {
        text-align: center;
        margin-bottom: 20px;
      }
      .header h1 {
        font-size: 24px;
        margin: 0;
        color: #2c3e50;
      }
      .company-address {
        text-align: center;
        margin-bottom: 20px;
        font-size: 14px;
        color: #555;
      }
      .ref {
        text-align: left;
        margin-bottom: 20px;
        font-weight: bold;
      }
      .to-address {
        margin-bottom: 20px;
      }
      .confidential {
        font-weight: bold;
        text-align: center;
        margin: 20px 0;
        text-decoration: underline;
      }
      .content {
        margin-bottom: 20px;
      }
      .content p {
        margin: 10px 0;
      }
      .content b {
        font-weight: bold;
      }
      .terms-list {
        margin-left: 20px;
      }
      .terms-list li {
        margin-bottom: 10px;
        text-align: justify;
      }
      .signature {
        display: flex;
        justify-content: space-between;
        margin-top: 50px;
      }
      .signature-block {
        width: 45%;
        border-top: 1px solid #333;
        padding-top: 10px;
      }
      .annexure-header {
        text-align: center;
        margin-bottom: 20px;
      }
      .annexure-header h2 {
        font-size: 20px;
        margin: 10px 0;
        color: #2c3e50;
      }
      .note {
        margin-top: 20px;
        font-style: italic;
      }
      .footer {
        margin-top: 50px;
      }
      .strong {
        font-weight: 900;
      }
      .page:last-child {
        page-break-after: auto;
      }
    </style>
  </head>
  <body>
    <!-- Page 1 -->
    <div >

  <div style="display: flex; justify-content: right">
        <img src="${logo}" style="width: 100px" alt="" />
      </div>

      <div class="company-address">
        <h2>ZEELAB PHARMACY PRIVATE LIMITED</h2>
        <p>913, D-MALL, NETAJI SUBHASH CHANDRA PLACE, PITAMPURA, DELHI - 34</p>
      </div>

      <div class="header">
        <h1>APPOINTMENT LETTER</h1>
      </div>

       <div class="ref">${ref}</div>

      <div class="to-address">
        To,<br />
        Mr.${user?.name}<br />
        Location: ${user?.currentLocation || "NA"}<br />
      </div>

      <div class="confidential">
        <b>Private and Confidential</b>
      </div>

      <div class="content">
        <p><b> Dear Mr. ${user.name}</b></p>

        <p>
          With reference to your application and subsequent interview held by the selection committee, we are pleased to offer you employment as "${
            body?.designation
          }" in ${
    body?.hq || "New Delhi Zee Lab Pharmacy Store"
  } at Zeelab Pharmacy Pvt Ltd. You will be based be "Ranchi" and your date of joining is  <b
            >${body?.joiningDate
    ? new Date(body.joiningDate).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        timeZone: "Asia/Kolkata", // 🔑 yaha fix hai
      })
    : new Date().toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        timeZone: "Asia/Kolkata", // yaha bhi same fix
      })}</b. Compensation details mentioned in Annexure-A.
        </p>

        <p>
          The terms and conditions incidental to the appointment are as mentioned below: 
        </p>

        <ol class="terms-list">
          <li>
            You will be initially on probation for a period of 6 months with effect from date of joining, which may be extended at the sole discretion of the management. There will be no presumption of automatic confirmation in the absence of any written letter of confirmation from the company.
          </li>
          <li>
            Any employee would be entitled for leave as per the company policy may be in force at any relevant time.
          </li>
          <li>
            Apart from your usual duties, your activities can also be extended over any other kind of duties, as deemed appropriate by the company at its discretion.
          </li>
          <li>
            Company has reserve the right to revise your compensation and transfer your services to any other establishment of the company. In this case In such case, you will be governed by the terms and conditions of service applicable to the new assignment. Your refusal for such transfer will be considered as your unwillingness to serve the company and in such a case, the management will be free to terminate your appointment for committing breach of agreed terms and conditions of employment.
          </li>
          <li>
            Your age mentioned in the Matriculation / Passport will be deemed to be the conclusive proof of your date of birth and You will automatically retire from the service of the company on attaining the age of 58 years.
          </li>
          <li>
            During the period of this appointment, you shall not engage yourself in any other Job/ Business with or without any remuneration. You are required to maintain the highest order of discipline as regard the work of the company. In case of breach of discipline/ Trust, the company has right to reserve terminate your services with immediate effect.
          </li>
          <li>
            Your appointment will be subject to the verification of your past service record and antecedents.
          </li>
          <li>
            In case any information furnished by you in connection with the above appointment or during the currency of your employment in the company is found to be incorrect at any stage or correct information is found suppressed, you are liable to be removed from the services at any time without any notice.
          </li>
        </ol>
      </div>
    </div>

    <!-- Page 2 -->
    <div  >
      <div class="content">
        <ol class="terms-list" start="9">
          <li>
            This appointment is given on the basis that you under take to work honestly, diligently and will achieve the minimum sales target as communicated from time to time and with the understanding that you will ensure reasonable growth continuously and will control the field staff working under you, if any, and communicating about day to day progress to the management.
          </li>
          <li>
            You are required to maintain company's secrecy in regard to strategies, offers, incentives schemes, etc. and shall ensure that company's interests are safeguarded at all the times.
          </li>
          <li>
            You will be devoting entire duty hours to the company and will not utilize any time resources for any other activities.
          </li>
          <li>
            You will take good care of and be responsible for the promotional items and other properties of the Company provided to you from time to time, and compensate to the Company in case of any loss of the same. If your services are terminated due to misconduct resulting in financial loss to the Company, the loss will be recovered from any amount due to you or otherwise.
          </li>
          <li>
            If you remain absent without prior permission or overstay the sanctioned leave for more than five consecutive days, you will be deemed to have deserted your employment thereby bring about termination of your services with the Company automatically on your own.
          </li>
          <li>
            The Management has the right to get you medically examined by any certified medical practitioner during the period of your service. In case you are found medically unfit to continue with the job, you may be terminated from employment.
          </li>
          <li>
            Upon leaving employment you are required to return Company's property in your possession immediately without fail. Further you are required to obtain and submit NOC from the Distributors/others/reporting manager with proper handover is required to settle your account in full and final settlement. If the claim of payable due is not received in maximum one month from the date of leaving, it would not be entertained. In case you fail to comply with the exit formalities, the cost of property as determined by the Company will be recovered from your dues payable to you in full and final settlement.
          </li>
        </ol>

        <p style="text-decoration: underline; font-weight: bold; margin-top: 20px;">
          Discharge or Termination of Employment or Dismissal: -
        </p>

        <ol class="terms-list">
          <li>
            During Probation, Employer may terminate employee's employment with one (7) day notice period or salary in lieu thereof. After confirmation of the service, the company has reserved the right to terminate this employment either on giving 30 days' notice or payment of pro rata 30 days salary, in lieu thereof. 
          </li>
          <li>
            However, during the probation period and thereafter also, the employee will have to give ${
              body?.noticePeriod
            } days' notice in writing or by payment of pro rata salary, in lieu thereof. The company has reserved the right to accept such resignation and can relieve from duties with immediate effect or at any time during the notice period and the employee shall not be entitled to any salary or other benefit after the effective date of relieving. In that event, employee shall also surrender all other benefit and company's property immediately and NOCs. 
          </li>
        </ol>
      </div>
    </div>

    <!-- Page 3 -->
    <div  >
      <div class="content">
        <ol class="terms-list" start="3">
          <li>
            Termination for Misconduct: This employment can be terminated immediately during probation period and thereafter also in case of fake reporting, Misconduct and insubordination behavior with colleagues, in this connection employee will not be eligible for any full and final and will have no legal binding on employer.
          </li>
          <li>
            If you absent yourself without leave more than 5 days, you shall be considered as voluntarily left the services without giving notice period. In this connection you will not be entitled for any F&F. If any dispute arises then jurisdictions will be resolve at Karnal courts.
          </li>
        </ol>

        <p style="margin-top: 30px;">
          Please sign and return to the undersigned the duplicate copy of this letter signifying your acceptance.
        </p>

        <p>
          We take this opportunity to whole heartily welcome you to Zeelab and hope that your association with the Company will prove to be mutually beneficial and rewarding.
        </p>
      </div>

      <div class="signature">
        <div class="signature-block">
          <p><b>Authorized Signatory</b></p>
          <p><b>Zeelab Pharmacy Pvt Ltd</b></p>
          <p><b>HR Department</b></p>
        </div>
        <div class="signature-block">
          <p><b>Acknowledgment & Acceptance</b></p>
          <p>I, _____________________ have read, understood, and accept the terms of this appointment.</p>
          <p>Signature: ___________________</p>
          <p>Date: ___________________</p>
        </div>
      </div>

      <div class="annexure-header" style="margin-top: 50px;">
        <h2>ANNEXURE- A</h2>
      </div>

      <div class="note">
        <p>Note- TDS will be deducted as per rules.</p>
      </div>
    </div>
  </body>
</html>`;
}

function SIS_AppointmentLetter_withoutcompete(
  user,
  body,
  ref,
  logo,
  salaryBreakdown 
) {
  return `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Appointment Letter</title>
    <style>
      body {
        font-family: Arial, sans-serif;
        line-height: 1.5;
        margin: 0;
        padding: 40px;
      }
      .page {
        margin-bottom: 40px;
      }
      .header {
        text-align: center;
        margin-bottom: 35px;
      }
      .header h1 {
        font-size: 24px;
        margin: 10px 0;
      }
      .ref {
        text-align: left;
        margin-bottom: 40px;
      }
      .to-address {
        margin-bottom: 30px;
      }
      .confidential {
        font-weight: bold;
        text-align: center;
        margin: 25px 0;
      }
      .content {
        margin-bottom: 30px;
      }
      .content p {
        margin: 17px 0;
      }
      .content b {
        font-weight: bold;
      }
      .terms-list {
        margin-left: 20px;
      }
      .terms-list li {
        margin: 25px 0;
      }
      .signature {
        display: flex;
        justify-content: space-between;
        margin-top: 70px;
      }
      .signature-block {
        width: 45%;
      }
      .annexure-header {
        text-align: center;
        margin-bottom: 30px;
      }
      .annexure-header h1 {
        font-size: 24px;
        margin: 0;
      }
      .annexure-header h2 {
        font-size: 20px;
        margin: 10px 0;
      }
      table {
        width: 100%;
        border-collapse: collapse;
        margin: 20px 0;
      }
      table,
      th,
      td {
        border: 1px solid black;
      }
      th,
      td {
        padding: 8px;
        text-align: left;
      }
      .note {
        margin-top: 20px;
        font-style: italic;
      }
      .footer {
        margin-top: 50px;
      }
      .strong {
        font-weight: 900;
      }
    </style>
  </head>
  <body>
    <!-- Page 1 -->
    <div class="page">
      <div style="display: flex; justify-content: right">
        <img src="${logo}" style="width: 100px" alt="" />
      </div>

      <div class="header">
        <h1>ZEELAB PHARMACY PRIVATE LIMITED</h1>
        <p>913, D-MALL, NETAJI SUBHASH CHANDRA PLACE, PITAMPURA, DELHI - 34</p>
        <h1>APPOINTMENT LETTER</h1>
      </div>

      <div class="ref">${ref}</div>

      <div class="to-address">
        To,<br />
        ${user?.name}<br />
        HQ- ${user?.currentLocation || "Dhanbad"}<br />
      </div>

      <div class="confidential">
        <b style="text-decoration: underline">Private and Confidential</b>
      </div>

      <div class="content">
        <p><b>Dear ${user.name},</b></p>

        <p>
          With reference to your application and subsequent interview held by the
          selection committee, we are pleased to offer you employment as
          <b> ${body.designation} at <b>Zeelab
          Pharmacy Pvt Ltd.</b> You will be based at <b>"${
            body.hq
          }"</b> and your date of
          joining is <b>${body?.joiningDate
    ? new Date(body.joiningDate).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        timeZone: "Asia/Kolkata", // 🔑 yaha fix hai
      })
    : new Date().toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        timeZone: "Asia/Kolkata", // yaha bhi same fix
      })} </b> Compensation details mentioned in
          <b>Annexure-A</b>.
        </p>

        <p>
          The terms and conditions incidental to the appointment are as mentioned
          below:
        </p>

        <ol class="terms-list">
          <li>
            You will be initially on probation for a period of 6 months with
            effect from date of joining, which may be extended at the sole
            discretion of the management. There will be no presumption of
            automatic confirmation in the absence of any written letter of
            confirmation from the company.
          </li>
          <li>
            Any employee would be entitled for leave as per the company policy
            may be in force at any relevant time.
          </li>
          <li>
            Apart from your usual duties, your activities can also be extended
            over any other kind of duties, as deemed appropriate by the company
            at its discretion.
          </li>
          <li>
            Company has reserve the right to revise your compensation and
            transfer your services to any other establishment of the company. In
            such case, you will be governed by the terms and conditions of
            service applicable to the new assignment. Your refusal for such
            transfer will be considered as your unwillingness to serve the
            company and in such a case, the management will be free to terminate
            your appointment for committing breach of agreed terms and conditions
            of employment.
          </li>
          <li>
            Your age mentioned in the Matriculation / Passport will be deemed to
            be the conclusive proof of your date of birth and You will
            automatically retire from the service of the company on attaining
            the age of 58 years.
          </li>
          <li>
            During the period of this appointment, you shall not engage yourself
            in any other Job/ Business with or without any remuneration. You are
            required to maintain the highest order of discipline as regard the
            work of the company. In case of breach of discipline/ Trust, the
            company has right to reserve terminate your services with immediate
            effect.
          </li>
          <li>
            Your appointment will be subject to the verification of your past
            service record and antecedents.
          </li>
          <li>
            In case any information furnished by you in connection with the
            above appointment or during the currency of your employment in the
            company is found to be incorrect at any stage or correct information
            is found suppressed, you are liable to be removed from the services
            at any time without any notice.
          </li>
        </ol>
      </div>
    </div>

    <!-- Page 2 -->
    <div>
      <div class="content">
        <ol class="terms-list" start="9">
          <li>
            This appointment is given on the basis that you under take to work
            honestly, diligently and will achieve the minimum sales target as
            communicated from time to time and with the understanding that you
            will ensure reasonable growth continuously and will control the
            field staff working under you, if any, and communicating about day
            to day progress to the management.
          </li>
          <li>
            You are required to maintain company's secrecy in regard to
            strategies, offers, incentives schemes, etc. and shall ensure that
            company's interests are safeguarded at all the times.
          </li>
          <li>
            You will be devoting entire duty hours to the company and will not
            utilize any time resources for any other activities.
          </li>
          <li>
            You will take good care of and be responsible for the promotional
            items and other properties of the Company provided to you from time
            to time, and compensate to the Company in case of any loss of the
            same. If your services are terminated due to misconduct resulting in
            financial loss to the Company, the loss will be recovered from any
            amount due to you or otherwise.
          </li>
          <li>
            If you remain absent without prior permission or overstay the
            sanctioned leave for more than five consecutive days, you will be
            deemed to have deserted your employment thereby bring about
            termination of your services with the Company automatically on your
            own.
          </li>
          <li>
            The Management has the right to get you medically examined by any
            certified medical practitioner during the period of your service. In
            case you are found medically unfit to continue with the job, you may
            be terminated from employment.
          </li>
          <li>
            Upon leaving employment you are required to return Company's
            property in your possession immediately without fail. Further you
            are required to obtain and submit NOC from the
            Distributors/others/reporting manager with proper handover is
            required to settle your account in full and final settlement. If the
            claim of payable due is not received in maximum one month from the
            date of leaving, it would not be entertained. In case you fail to
            comply with the exit formalities, the cost of property as determined
            by the Company will be recovered from your dues payable to you in
            full and final settlement.
          </li>
        </ol>
      </div>
    </div>

    <!-- Page 3 -->
    <div class="page">
      <div class="content">
        <p>
          <b style="text-decoration: underline">Discharge or Termination of Employment or Dismissal: -</b>
        </p>

        <ol>
          <li>
            During Probation, Employer may terminate employee's employment with
            one (7) day notice period or salary in lieu thereof. After
            confirmation of the service, the company has reserved the right to
            terminate this employment <b>either on giving 30 days' notice or
            payment of pro rata 30 days salary, in lieu thereof.</b>
          </li>
          <li>
            However, during the probation period and thereafter also, the
            employee will have to give <b>${body.noticePeriod || 30} days' notice in writing or by
            payment of pro rata salary</b>, in lieu thereof. The company has
            reserved the right to accept such resignation and can relieve from
            duties with immediate effect or at any time during the notice period
            and the employee shall not be entitled to any salary or other
            benefit after the effective date of relieving. In that event,
            employee shall also surrender all other benefit and company's
            property immediately and NOCs.
          </li>
          <li>
            <b>Termination for Misconduct:</b> This employment can be terminated
            immediately during probation period and thereafter also in case of
            fake reporting, Misconduct and insubordination behavior with
            colleagues, in this connection employee will not be eligible for any
            full and final and will have no legal binding on employer.
          </li>
          <li>
            If you absent yourself without leave more than 5 days, you shall be
            considered as voluntarily left the services without giving notice
            period. In this connection you will not be entitled for any F&F. If
            any dispute arises then jurisdictions will be resolve at Karnal
            courts.
          </li>
        </ol>
      </div>
    </div>

    <!-- Page 4 -->
    <div>
      <div class="annexure-header">
        <h2>ZEELAB PHARMACY</h2>
        <h3 style="margin: 0; padding: 0">"ANNEXURE- A"</h3>
      </div>

      <table style="width: 100%; border-collapse: collapse; font-family: Arial, sans-serif; font-size: 14px; margin-top: 20px;">
        <!-- Header Row -->
        <tr style="background-color: #f2f2f2; font-weight: bold; text-align: left;">
          <th style="border: 1px solid #ccc; padding: 8px;">Name</th>
         
          <th style="border: 1px solid #ccc; padding: 8px;">Designation</th>
          <th style="border: 1px solid #ccc; padding: 8px;">HQ</th>
         
        </tr>

        <!-- User Details -->
        <tr>
          <td style="border: 1px solid #ccc; padding: 8px;">${
            user?.name || " "
          }</td>
           
          <td style="border: 1px solid #ccc; padding: 8px;">${
            body.designation
          }</td>
          <td style="border: 1px solid #ccc; padding: 8px;">${body.hq}</td>
       
        </tr>

        <!-- Conditional Image Row -->
        ${
          salaryBreakdown
            ? `
        <tr>
          <td colspan="4" style="text-align: center; border: 1px solid #ccc; padding: 8px;">
            <img src="${salaryBreakdown}" style="width: 100%; height: auto; display: block;" alt="Salary Breakdown" />
          </td>
        </tr>`
            : ""
        }
      </table>

      <div class="note">
        <p>Note- TDS will be deducted as per rules.</p>
      </div>

      <div class="footer">
        <div class="signature">
          <div class="signature-block">
            <p><b>Authorized Signatory</b></p>
            <p><b>Zeelab Pharmacy Pvt Ltd</b></p>
            <p><b>HR Department</b></p>
          </div>
          <div class="signature-block">
            <p><b>Acknowledgment & Acceptance</b></p>
            <p>I, ______________________ have read, understood, and accept the terms of this appointment.</p>
            <p>Signature: _______________</p>
            <p>Date: _______________</p>
          </div>
        </div>
      </div>
    </div>
  </body>
</html>`;
}

function office_Appointment_zlp(user, body, ref, logo, salaryBreakdown) {
  return `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Appointment Letter</title>
    <style>
      body {
        font-family: Arial, sans-serif;
        line-height: 1.5;
        margin: 0;
        padding: 40px;
      }
      .page {
        margin-bottom: 40px;
      }
      .header {
        text-align: center;
        margin-bottom: 35px;
      }
      .header h1 {
        font-size: 24px;
        margin: 10px 0;
      }
      .ref {
        text-align: left;
        margin-bottom: 40px;
      }
      .to-address {
        margin-bottom: 30px;
      }
      .confidential {
        font-weight: bold;
        text-align: center;
        margin: 25px 0;
      }
      .content {
        margin-bottom: 30px;
      }
      .content p {
        margin: 17px 0;
      }
      .content b {
        font-weight: bold;
      }
      .terms-list {
        margin-left: 20px;
      }
      .terms-list li {
        margin: 25px 0;
      }
      .signature {
        display: flex;
        justify-content: space-between;
        margin-top: 70px;
      }
      .signature-block {
        width: 45%;
      }
      .annexure-header {
        text-align: center;
        margin-bottom: 30px;
      }
      .annexure-header h1 {
        font-size: 24px;
        margin: 0;
      }
      .annexure-header h2 {
        font-size: 20px;
        margin: 10px 0;
      }
      table {
        width: 100%;
        border-collapse: collapse;
        margin: 20px 0;
      }
      table,
      th,
      td {
        border: 1px solid black;
      }
      th,
      td {
        padding: 8px;
        text-align: left;
      }
      .note {
        margin-top: 20px;
        font-style: italic;
      }
      .footer {
        margin-top: 50px;
      }
      .strong {
        font-weight: 900;
      }
      .underline {
        text-decoration: underline;
      }
    </style>
  </head>
  <body>
    <!-- Page 1 -->
    <div class="page">
      <div style="display: flex; justify-content: right">
        <img src="${logo}" style="width: 100px" alt="" />
      </div>

      <div class="header">
        <h1 class="underline">Appointment Letter</h1>
      </div>

      <div class="ref">${ref}</div>

      <div class="to-address">
        To,<br />
        ${user?.name}<br />
        ${user?.currentLocation || "Karnal"}<br />
      </div>

      <div class="confidential">
        <b class="underline">Private and Confidential</b>
      </div>

      <div class="content">
        <p><b>Dear ${user.name},</b></p>

        <p>
          With reference to your application and subsequent interview held by the
          selection committee, we are pleased to confirm your appointment as
          <b>"${body.designation}"</b> at <b>Zeelab Pharmacy Pvt Ltd.</b>
        </p>

        <p>
          Base location at <b>${
            body.hq
          }</b> and Date of joining <b>is ${body?.joiningDate
    ? new Date(body.joiningDate).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        timeZone: "Asia/Kolkata", // 🔑 yaha fix hai
      })
    : new Date().toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        timeZone: "Asia/Kolkata", // yaha bhi same fix
      })}.</b>
          Compensation is mentioned in Annexure A.
        </p>

        <p>
          The terms and conditions incidental to the appointment are as mentioned
          below:
        </p>

        <ol class="terms-list"  >
          <li  style="margin:15px 0" >
            You will be on probation for a period of 6 months with effect from
            date of joining. This period may be extended at the sole discretion
            of the company to enable you to achieve the expected standard of
            your performance. Management reserve the right to extend your
            probation period as deemed fit up to maximum period of 6 months. If
            on the completion of probation period, originally fixed or
            subsequently extended, you are found suitable for the post, you may
            be confirmed in your employment in writing. There will be no
            presumption of automatic confirmation in the absence of any written
            letter of confirmation from the company.
          </li>
          <li>
            Any employee would be entitled for leave as per the company policy
            may be in force at any relevant time.
          </li>
          <li>
            Apart from your usual duties, your activities can also be extended
            over any other kind of duties, as deemed appropriate by the company
            at its discretion.
          </li>
          <li>
            Company has reserve the right to revise your compensation and
            transfer your services to any other establishment within India as
            and when desired by the management. Your refusal for such transfer
            will be considered as your unwillingness to serve the company and in
            such a case, the management will be free to terminate your
            appointment for committing breach of agreed terms and conditions of
            employment.
          </li>
          <li>
            During the period of this appointment, you shall not engage yourself
            in any other Job/ Business with or without any remuneration. You are
            required to maintain the highest order of discipline as regard the
            work of the company. In case of breach of discipline/ Trust, the
            company has right to reserve terminate your services with immediate
            effect.
          </li>
          <li>
            Your appointment will be subject to the verification of your past
            service record and antecedents.
          </li>
          <li>
            In case any information furnished by you in connection with the
            above appointment or during the currency of your employment in the
            company is found to be incorrect at any stage or correct information
            is found suppressed, you are liable to be removed from the services
            at any time without any notice.
          </li>
        </ol>
      </div>
    </div>

    <!-- Page 2 -->
    <div>
      <div class="content">
        <ol class="terms-list" start="8">
          <li  style="margin:25px 0" >
            This appointment is given on the basis that you under take to work
            honestly, diligently and will achieve the minimum performance as
            communicated from time to time and with the understanding that you
            will ensure reasonable growth continuously and will control the
            field staff working under you, if any, and communicating about day
            to day progress to the management.
          </li>
          <li>
            You are required to maintain company's secrecy in regard to
            strategies, offers, incentives schemes, etc. and shall ensure that
            company's interests are safeguarded at all the times.
          </li>
          <li style="margin:15px 0" >
            You will be devoting entire duty hours to the company and will not
            utilize any time resources for any other activities.
          </li>
          <li>
            You will take good care of and be responsible for the promotional
            items and other properties of the Company provided to you from time
            to time, and compensate to the Company in case of any loss of the
            same. If your services are terminated due to misconduct resulting in
            financial loss to the Company, the loss will be recovered from any
            amount due to you or otherwise.
          </li>
          <li style="margin:15px 0" >
            If you remain absent without prior permission or overstay the
            sanctioned leave for more than five consecutive days, you will be
            deemed to have deserted your employment thereby bring about
            termination of your services with the Company automatically on your
            own.
          </li>
          <li>
            Upon leaving employment you are required to return Company's
            property in your possession immediately without fail. Further you
            are required to obtain and submit NOC from your reporting Manager as
            required to settle your account in full and final settlement. In
            case you fail to comply with the exit formalities, the cost of
            property as determined by the Company will be recovered from your
            dues payable to you in full and final settlement.
          </li>
        </ol>
      </div>
    </div>

    <!-- Page 3 -->
    <div class="page" >
      <div class="content">
        <p style="margin:25px 0" >
          <b class="underline">Discharge or Termination of Employment or Dismissal: -</b>
        </p>

        <ol>
          <li>
            The services of an employee can be discontinue during the probation
            period with [7] days' notice without assigning any reason.
            After probation period, the company has reserved the right to
            terminate this appointment at any time without assigning any reason
            <b>either on giving 30 days' notice or without any notice on payment
            of 30 days' basic salary in lieu of notice.</b>
          </li>
          <li>
            However, during the probation period employee will have to give 30
            days' notice and after probation <b>${
              body.noticePeriod || 30
            } days' notice or salary in lieu
            thereof</b>, before leaving services of the company. The company has
            reserved the right to accept such resignation and can relieve from
            duties with immediate effect or at any time during the notice period
            and the employee shall not be entitled to any salary or other
            benefit after the effective date of relieving. In that event,
            employee shall also surrender all other benefit and company's
            property immediately and NOCs.
          </li>
          <li>
            Please note that company has reserve the right to relieve the
            employee services subject to completion of all clearance
            formalities.
          </li>
          <li>
            The services of an employee can be terminated immediately during
            probation period and thereafter also in case of fake reporting,
            Misconduct and insubordination behavior, in this connection employee
            will not be eligible for any full and final and will have no legal
            binding on employer.
          </li>
          <li>
            If you absent yourself without leave more than 5 days, you shall be
            considered as voluntarily left the services without giving notice
            period. In this connection you will not be entitled for any F&F.
          </li>
        </ol>

        <p style="margin:25px 0" >
          Please sign and return to the undersigned the duplicate copy of this
          letter signifying your acceptance.
        </p>
      </div>
    </div>

    <!-- Page 4 -->
    <div style="margin:25px 0" >
      <div class="annexure-header">
        <h2 style="margin:15px 0" >"Annexure -A"</h2>
      </div>

      <table style="width: 100%; border-collapse: collapse; font-family: Arial, sans-serif; font-size: 14px; margin-top: 20px;">
        <!-- Header Row -->
        <tr style="background-color: #f2f2f2; font-weight: bold; text-align: left;">
          <th style="border: 1px solid #ccc; padding: 8px;">Name</th>
         
          <th style="border: 1px solid #ccc; padding: 8px;">Designation</th>
          <th style="border: 1px solid #ccc; padding: 8px;">HQ</th>
        </tr>

        <!-- User Details -->
        <tr>
          <td style="border: 1px solid #ccc; padding: 8px;">${
            user?.name || " "
          }</td>
          
          <td style="border: 1px solid #ccc; padding: 8px;">${
            body.designation
          }</td>
          <td style="border: 1px solid #ccc; padding: 8px;">${body.hq}</td>
        </tr>

        <!-- Conditional Image Row -->
        ${
          salaryBreakdown
            ? `
        <tr>
          <td colspan="4" style="text-align: center; border: 1px solid #ccc; padding: 8px;">
            <img src="${salaryBreakdown}" style="width: 100%; height: auto; display: block;" alt="Salary Breakdown" />
          </td>
        </tr>`
            : ""
        }
      </table>

      <div class="note">
        <p>1-TDS Will deduct as per policy.</p>
      </div>

      <div class="footer">
        <div class="signature">
          <div class="signature-block">
            <p><b>Authorized Signatory</b></p>
            <p><b>Zeelab Pharmacy Pvt Ltd</b></p>
            <p><b>HR Department</b></p>
          </div>
          <div class="signature-block">
            <p><b>I accept the term and condition</b></p>
            <p><b>Candidate Name-</b></p>
            <p><b>Signature -</b></p>
          </div>
        </div>
      </div>
    </div>
  </body>
</html>`;
}
















function SIS_Appointment_Letter_with_compete(
  user,
  body,
  ref,
  logo,
  salaryBreakdown
) {

return `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Appointment Letter</title>
    <style>
      body {
        font-family: Arial, sans-serif;
        line-height: 1.5;
        margin: 0;
        padding: 40px;
      }
      .page {
        margin-bottom: 40px;
      }
      .header {
        text-align: center;
        margin-bottom: 35px;
      }
      .header h1 {
        font-size: 24px;
        margin: 10px 0;
      }
      .ref {
        text-align: left;
        margin-bottom: 40px;
      }
      .to-address {
        margin-bottom: 30px;
      }
      .confidential {
        font-weight: bold;
        text-align: center;
        margin: 25px 0;
      }
      .content {
        margin-bottom: 30px;
      }
      .content p {
        margin: 17px 0;
      }
      .content b {
        font-weight: bold;
      }
      .terms-list {
        margin-left: 20px;
      }
      .terms-list li {
        margin: 25px 0;
      }
      .signature {
        display: flex;
        justify-content: space-between;
        margin-top: 70px;
      }
      .signature-block {
        width: 45%;
      }
      .annexure-header {
        text-align: center;
       
        margin-bottom: 30px;
      }
      .annexure-header h1 {
        font-size: 24px;
        margin: 0;
      }
      .annexure-header h2 {
        font-size: 20px;
        margin: 10px 0;
      }
      table {
        width: 100%;
        border-collapse: collapse;
        margin: 20px 0;
      }
      table,
      th,
      td {
        border: 1px solid black;
      }
      th,
      td {
        padding: 8px;
        text-align: left;
      }
      .note {
        margin-top: 20px;
        font-style: italic;
      }
      .footer {
        margin-top: 50px;
      }
      .strong {
        font-weight: 900;
      }
      .underline {
        text-decoration: underline;
      }
      sup {
        vertical-align: super;
        font-size: smaller;
      }
    </style>
  </head>
  <body>
    <!-- Page 1 -->
    <div class="page">

      <div style="display: flex; justify-content: right">
        <img src="${logo}" style="width: 100px" alt="" />
      </div>


      <div class="header">
        <h1>ZEELAB PHARMACY PRIVATE LIMITED</h1>
        <p>913, D-MALL, NETAJI SUBHASH CHANDRA PLACE, PITAMPURA, DELHI - 34</p>
        <h1>APPOINTMENT LETTER</h1>
      </div>

      <div class="ref">${ref}</div>

      <div class="to-address">
        To,<br />
        ${user?.name}<br />
        HQ- ${user?.currentLocation || "Ranchi"}<br />
      </div>

      <div class="confidential">
        <b class="underline">Private and Confidential</b>
      </div>

      <div class="content">
        <p><b>Dear ${user.name},</b></p>

        <p>
          With reference to your application and subsequent interview held by the
          selection committee, we are pleased to offer you employment as
          <b>"${body.designation}" at <b>Zeelab
          Pharmacy Pvt Ltd.</b> You will be based at <b>"${body.hq}"</b> and your date of
          joining is <b>${body?.joiningDate
    ? new Date(body.joiningDate).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        timeZone: "Asia/Kolkata", // 🔑 yaha fix hai
      })
    : new Date().toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        timeZone: "Asia/Kolkata", // yaha bhi same fix
      })}</b> Compensation details mentioned in
          <b>Annexure-A</b>.
        </p>

        <p style="margin-top:30px;">
          The terms and conditions incidental to the appointment are as mentioned
          below:
        </p>

        <ol class="terms-list">
          <li>
            You will be initially on probation for a period of 6 months with
            effect from date of joining, which may be extended at the sole
            discretion of the management. There will be no presumption of
            automatic confirmation in the absence of any written letter of
            confirmation from the company.
          </li>
          <li>
            Any employee would be entitled for leave as per the company policy
            may be in force at any relevant time.
          </li>
          <li>
            Apart from your usual duties, your activities can also be extended
            over any other kind of duties, as deemed appropriate by the company
            at its discretion.
          </li>
          <li>
            Company has reserve the right to revise your compensation and
            transfer your services to any other establishment of the company. In
            such case, you will be governed by the terms and conditions of
            service applicable to the new assignment. Your refusal for such
            transfer will be considered as your unwillingness to serve the
            company and in such a case, the management will be free to terminate
            your appointment for committing breach of agreed terms and conditions
            of employment.
          </li>
          <li>
            You agree that during the term of your employment and a further
            period of 12 (twelve) calendar months after separation from the
            Company, for whatever reasons, you shall not either directly or
            indirectly solicit or entice away or endeavor to solicit or to
            entice away or assist any other Person to solicit or hire or entice
            away from the Company, any Company employee.
          </li>
          <li>
            You certify not to share your salary or any company details along
            with not joining any direct competitor of Zeelab in Low MRP Concept
            further period of 12 months after separation from the company as an
            employee or contractor or solicit any employee from the company to
            join a company.
          </li>
          <li>
            Your age mentioned in the Matriculation / Passport will be deemed to
            be the conclusive proof of your date of birth and You will
            automatically retire from the service of the company on attaining
            the age of 58 years.
          </li>
        </ol>
      </div>
    </div>

    <!-- Page 2 -->
    <div>
      <div class="content">
        <ol class="terms-list" start="8">
          <li style="margin-top:40px;">
            During the period of this appointment, you shall not engage yourself
            in any other Job/ Business with or without any remuneration. You are
            required to maintain the highest order of discipline as regard the
            work of the company. In case of breach of discipline/ Trust, the
            company has right to reserve terminate your services with immediate
            effect.
          </li>
          <li style="margin-top:50px;">
            Your appointment will be subject to the verification of your past
            service record and antecedents.
          </li>
          <li>
            In case any information furnished by you in connection with the
            above appointment or during the currency of your employment in the
            company is found to be incorrect at any stage or correct information
            is found suppressed, you are liable to be removed from the services
            at any time without any notice.
          </li>
          <li>
            This appointment is given on the basis that you under take to work
            honestly, diligently and will achieve the minimum sales target as
            communicated from time to time and with the understanding that you
            will ensure reasonable growth continuously and will control the
            field staff working under you, if any, and communicating about day
            to day progress to the management.
          </li>
          <li>
            You are required to maintain company's secrecy in regard to
            strategies, offers, incentives schemes, etc. and shall ensure that
            company's interests are safeguarded at all the times.
          </li>
          <li>
            You will be devoting entire duty hours to the company and will not
            utilize any time resources for any other activities.
          </li>
          <li>
            You will take good care of and be responsible for the promotional
            items and other properties of the Company provided to you from time
            to time, and compensate to the Company in case of any loss of the
            same. If your services are terminated due to misconduct resulting in
            financial loss to the Company, the loss will be recovered from any
            amount due to you or otherwise.
          </li>
        </ol>
      </div>
    </div>

    <!-- Page 3 -->
    <div class="page">
      <div class="content">
        <ol class="terms-list" start="15">
          <li>
            If you remain absent without prior permission or overstay the
            sanctioned leave for more than five consecutive days, you will be
            deemed to have deserted your employment thereby bring about
            termination of your services with the Company automatically on your
            own.
          </li>
          <li>
            The Management has the right to get you medically examined by any
            certified medical practitioner during the period of your service. In
            case you are found medically unfit to continue with the job, you may
            be terminated from employment.
          </li>
          <li>
            Upon leaving employment you are required to return Company's
            property in your possession immediately without fail. Further you
            are required to obtain and submit NOC from the
            Distributors/others/reporting manager with proper handover is
            required to settle your account in full and final settlement. If the
            claim of payable due is not received in maximum one month from the
            date of leaving, it would not be entertained. In case you fail to
            comply with the exit formalities, the cost of property as determined
            by the Company will be recovered from your dues payable to you in
            full and final settlement.
          </li>
        </ol>

        <p style="margin-top: 50px;">
          <b class="underline" >Discharge or Termination of Employment or Dismissal: -</b>
        </p>

        <ol>
          <li style="margin-top:30px;">
            During Probation, Employer may terminate employee's employment with
            one (7) day notice period or salary in lieu thereof. After
            confirmation of the service, the company has reserved the right to
            terminate this employment <b>either on giving 30 days' notice or
            payment of pro rata 30 days salary, in lieu thereof.</b>
          </li>
          <li style="margin-top:30px;">
            However, during the probation period and thereafter also, the
            employee will have to give <b>${body.noticePeriod || 30} days' notice in writing or by
            payment of pro rata salary</b>, in lieu thereof. The company has
            reserved the right to accept such resignation and can relieve from
            duties with immediate effect or at any time during the notice period
            and the employee shall not be entitled to any salary or other
            benefit after the effective date of relieving. In that event,
            employee shall also surrender all other benefit and company's
            property immediately and NOCs.
          </li>
          <li style="margin-top:30px;">
            <b>Termination for Misconduct:</b> This employment can be terminated
            immediately during probation period and thereafter also in case of
            fake reporting, Misconduct and insubordination behavior with
            colleagues, in this connection employee will not be eligible for any
            full and final and will have no legal binding on employer.
          </li>
          <li style="margin-top:30px;">
            If you absent yourself without leave more than 5 days, you shall be
            considered as voluntarily left the services without giving notice
            period. In this connection you will not be entitled for any F&F. If
            any dispute arises then jurisdictions will be resolve at Karnal
            courts.
          </li>
        </ol>
      </div>
    </div>

    <!-- Page 4 -->
    <div>
      
     


      <div   class="annexure-header">
        <h2>ZEELAB PHARMACY</h2>
        <h3 style="margin: 25px 0; padding: 0">"ANNEXURE- A"</h3>
      </div>

      <table style="width: 100%; border-collapse: collapse; font-family: Arial, sans-serif; font-size: 14px; margin-top: 20px;">
        <!-- Header Row -->
        <tr style="background-color: #f2f2f2; font-weight: bold; text-align: left;">
          <th style="border: 1px solid #ccc; padding: 8px;">Name</th>
        
          <th style="border: 1px solid #ccc; padding: 8px;">Designation</th>
          <th style="border: 1px solid #ccc; padding: 8px;">HQ</th>
         
        </tr>

        <!-- User Details -->
        <tr>
          <td style="border: 1px solid #ccc; padding: 8px;">${
            user?.name || " "
          }</td>
         
          <td style="border: 1px solid #ccc; padding: 8px;">${
            body.designation
          }</td>
          <td style="border: 1px solid #ccc; padding: 8px;">${body.hq}</td>
       
        </tr>

        <!-- Conditional Image Row -->
        ${
          salaryBreakdown
            ? `
        <tr>
          <td colspan="4" style="text-align: center; border: 1px solid #ccc; padding: 8px;">
            <img src="${salaryBreakdown}" style="width: 100%; height: auto; display: block;" alt="Salary Breakdown" />
          </td>
        </tr>`
            : ""
        }
      </table>










      
      <div class="note">
        <p>Note- TDS will be deducted as per rules.</p>
      </div>

      <div class="footer">
        <div class="signature">
          <div class="signature-block">
            <p><b>Authorized Signatory</b></p>
            <p><b>Zeelab Pharmacy Pvt Ltd</b></p>
            <p><b>HR Department</b></p>
          </div>
          <div class="signature-block">
            <p><b>Acknowledgment & Acceptance</b></p>
            <p>I, ______________________ have read, understood, and accept the terms of this appointment.</p>
            <p>Signature: _______________</p>
            <p>Date: _______________</p>
          </div>
        </div>
      </div>
    </div>
  </body>
</html>`

}












function generateOfferLetterHTML(user, body, ref, logo, salaryBreakdown) {
  return `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Appointment Letter</title>
    <style>
      body {
        font-family: Arial, sans-serif;
        line-height: 1.5;
        margin: 0;
        padding: 20px;
      }
      .page {
        margin-bottom: 30px;
      }

 .annexure-header {
        text-align: center;
        margin-bottom: 20px;
      }
      .annexure-header h1 {
        font-size: 24px;
        margin: 0;
      }
      .annexure-header h2 {
        font-size: 20px;
        margin: 10px 0;
      }
      table {
        width: 100%;
        border-collapse: collapse;
        margin: 20px 0;
      }
      table,
      th,
      td {
        border: 1px solid black;
      }
      th,
      td {
        padding: 8px;
        text-align: left;
      }


      .header {
        text-align: center;
        margin-bottom: 20px;
      }
      .header h1 {
        font-size: 24px;
        margin: 0;
      }
      .ref {
        text-align: left;
        margin-bottom: 20px;
      }
      .to-address {
        margin-bottom: 20px;
      }
      .confidential {
        font-weight: bold;
        text-align: center;
        margin: 20px 0;
      }
      .content {
        margin-bottom: 20px;
      }
      .content p {
        margin: 10px 0;
      }
      .content b {
        font-weight: bold;
      }
      .terms-list {
        margin-left: 20px;
      }
      .terms-list li {
        margin-bottom: 10px;
      }
      .signature {
        display: flex;
        justify-content: space-between;
        margin-top: 50px;
      }
      .signature-block {
        width: 45%;
      }
      .annexure-header {
        text-align: center;
        margin-bottom: 20px;
      }
      .annexure-header h1 {
        font-size: 24px;
        margin: 0;
      }
      .annexure-header h2 {
        font-size: 20px;
        margin: 10px 0;
      }
      table {
        width: 100%;
        border-collapse: collapse;
        margin: 20px 0;
      }
      table,
      th,
      td {
        border: 1px solid black;
      }
      th,
      td {
        padding: 8px;
        text-align: left;
      }
      .note {
        margin-top: 20px;
        font-style: italic;
      }
      .footer {
        margin-top: 50px;
      }
      .strong {
        font-weight: 900;
      }
    </style>
  </head>
  <body>
    <!-- Page 1 -->
    <div class="page">
      <div style="display: flex; justify-content: right">
        <img src="${logo}" style="width: 100px" alt="" />
      </div>

      <div class="header">
        <h1 style="text-align: center">
          <b>ZEELAB PHARMACY PRIVATE LIMITED</b>
        </h1>
        <p style="text-align: center">
          913, D-MALL, NETAJI SUBHASH CHANDRA PLACE, PITAMPURA, DELHI - 34
        </p>
      </div>

      <div class="ref"><b>${ref}</b></div>

      <div class="confidential">
        <b style="text-decoration: underline">Offer letter</b>
      </div>

      <div class="to-address">
        <b>Dear ${user?.name}</b>
      </div>

      <div class="content">
   

        
       

       
      </div>
    </div>

 

    <!-- Page 3 -->
    <div class="page">
     



<div style="font-family: Arial, sans-serif; font-size: 14px; line-height: 1.5; color: #000;">
  <p style="margin: 8px 0;">
    It was indeed a great pleasure for us to have interact with you.
  </p>

  <p style="margin: 8px 0;">
    This reference to your interview with us we are pleased to offer you an employment as 
    <strong>“${
      body?.designation
    }”</strong> at <strong>“Zeelab Pharmacy Pvt. Ltd”</strong>. Compensation details are mentioned below. 
    Please keep this confidential and it’s known to you only.
  </p>

  <p style="margin: 8px 0;">
    Your will be based at <strong>${
      body?.hq
    }</strong> and Joining will be on or before <strong>${body?.joiningDate
    ? new Date(body.joiningDate).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        timeZone: "Asia/Kolkata", // 🔑 yaha fix hai
      })
    : new Date().toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        timeZone: "Asia/Kolkata", // yaha bhi same fix
      })}  </strong>. 
    Please share your current company resignation letter as your confirmation. 
    Please note that detailed appointment letter will be issue at the time of joining.
  </p>

  <p style="margin: 8px 0;">
    You will be on probation period for next 6 month and it can be extended for next 6 month 
    on behalf of your performance.
  </p>

  <p style="margin: 8px 0;">
    This position is offered subject to satisfactory reference and pre-employment checks 
    by third party vendors /Zeelab.
  </p>

  <p style="margin: 8px 0;">
    You are requested to kindly accept the contents of this letter and return to us an executed 
    copy of the same for our records purposes.
  </p>
</div>











      <div class="signature">
        <div class="signature-block">
          <p><b>Zeelab Pharmacy Pvt Ltd</b></p>
          <p><b>Name and Signature</b></p>
        </div>
        <div class="signature-block">
          <p><b>Name and Signature</b></p>
        </div>
      </div>
    </div>

    <!-- Page 4 -->
    <div class="page">
      <div class="annexure-header">
        <h2>ZEELAB PHARMACY</h2>
        <h3 style="margin: 0; padding: 0">"ANNEXURE- A"</h3>
      </div>

      <table
        style="
          width: 100%;
          border-collapse: collapse;
          font-family: Arial, sans-serif;
          font-size: 14px;
          margin-top: 20px;
        "
      >
        <!-- Header Row -->
        <tr
          style="background-color: #f2f2f2; font-weight: bold; text-align: left"
        >
          <th style="border: 1px solid #ccc; padding: 8px">Name</th>
          <th style="border: 1px solid #ccc; padding: 8px">Designation</th>
          <th style="border: 1px solid #ccc; padding: 8px">HQ</th>
        </tr>

        <tr>
          <td style="border: 1px solid #ccc; padding: 8px">
            ${user?.name || " "}
          </td>
          <td style="border: 1px solid #ccc; padding: 8px">
            ${body?.designation || "Sr. Pharmacist"}
          </td>
          <td style="border: 1px solid #ccc; padding: 8px">
            ${body?.hq || " "}
          </td>
        </tr>



 

  <!-- Conditional Image Row -->
  ${
    salaryBreakdown
      ? `<tr>
          <td colspan="3" style="text-align: center; border: 1px solid #ccc; padding: 8px;">
            <img src=${salaryBreakdown} style="width: 100%; height: auto; display: block;" alt="Salary Breakdown" />
          </td>
        </tr>`
      : ""
  }
 







      </table>

      <div class="note">
        <p>Rest of compliance as per policy.</p>
      </div>

      <div class="footer">
        <p>
          Note- TDS and Compliance as per rules.
        </p>

        <div class="signature">
          <div class="signature-block">
            <p><b>Zeelab Pharmacy Pvt. Ltd</b></p>
            <p><b>HR Dept.</b></p>
          </div>
          <div class="signature-block">
            <p><b>I accept the above terms and Conditions</b></p>
          </div>
        </div>
      </div>
    </div>
  </body>
</html>
`;
}

function generateWithCompensationHTML(user, body, ref, logo, salaryBreakdown) {
  return `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Appointment Letter</title>
    <style>
      body {
        font-family: Arial, sans-serif;
        line-height: 1.5;
        margin: 0;
        padding: 40px;
      }
      .page {
        margin-bottom: 40px;
      }
      .header {
        text-align: center;
        margin-bottom: 35px;
      }
      .header h1 {
        font-size: 24px;
        margin: 10px 0;
      }
      .ref {
        text-align: left;
        margin-bottom: 40px;
      }F
      .to-address {
        margin-bottom: 30px;
      }
      .confidential {
        font-weight: bold;
        text-align: center;
        margin: 25px 0;
      }
      .content {
        margin-bottom: 30px;
      }
      .content p {
        margin: 17px 0;
      }
      .content b {
        font-weight: bold;
      }
      .terms-list {
        margin-left: 20px;
      }
      .terms-list li {
        margin: 25px 0;
      }
      
      .signature {
        display: flex;
        justify-content: space-between;
        margin-top: 70px;
      }
      .signature-block {
        width: 45%;
      }
      .annexure-header {
        text-align: center;
        margin-bottom: 30px;
      }
      .annexure-header h1 {
        font-size: 24px;
        margin: 0;
      }
      .annexure-header h2 {
        font-size: 20px;
        margin: 10px 0;
      }
      table {
        width: 100%;
        border-collapse: collapse;
        margin: 20px 0;
      }
      table,
      th,
      td {
        border: 1px solid black;
      }
      th,
      td {
        padding: 8px;
        text-align: left;
      }
      .note {
        margin-top: 20px;
        font-style: italic;
      }
      .footer {
        margin-top: 50px;
      }
      .strong {
        font-weight: 900;
      }
    </style>
  </head>
  <body>
    <!-- Page 1 -->
    <div class="page">
      <div style="display: flex; justify-content: right">
        <img src="${logo}" style="width: 100px" alt="" />
      </div>

      <div class="header">
        <h1>Appointment Letter</h1>
      </div>

      <div class="ref">${ref}</div>

      <div class="to-address">
        To,<br />
        Mr.${user?.name}<br />
        Location: ${user?.currentLocation || "NA"}<br />
      </div>

      <div class="confidential">
        <b style="text-decoration: underline">Private and Confidential</b>
      </div>

      <div class="content">
        <p><b> Dear Mr. ${user.name}</b> ,</p>

        <p>
          With reference to your application and subsequent interview held
          before the selection committee, we are pleased to confirm your
          appointment as "${body?.designation}" at Zeelab Pvt Ltd.<br />
          You will be based on ${
            body?.hq || "New Delhi Zee Lab Pharmacy Store"
          }. Subjected to Store Opening / Joining:
          <b
            >${body?.joiningDate
    ? new Date(body.joiningDate).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        timeZone: "Asia/Kolkata", // 🔑 yaha fix hai
      })
    : new Date().toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        timeZone: "Asia/Kolkata", // yaha bhi same fix
      })}</b
          >
          .
        </p>

        <p>
          <b style="text-decoration: underline"
            >Note: There is 9 hrs. Shift as per company policy. Also you have to
            indulge in Store Sales Promotional Activity.</b
          >
        </p>

        <p>
          The terms and conditions incidental to the appointment are as
          mentioned below:
        </p>

        <ol class="terms-list">
          <li>
            Your compensation package is attached herewith as an
            "ANNEXURE- A"
          </li>
          <li>Your salary is confidential and should be known to you only.</li>
          <li>
            The management will be free to withhold and or refuse to pay you
            salary and allowance till it is satisfied that you have actually
            worked as per the instructions or requirements of the management.
          </li>
          <li>
            You will be on probation period until a written confirmation. There
            will be no presumption of automatic confirmation in the absence of
            any written letter of confirmation from the company. You will get
            confirmation letter on the basis of your performance.
          </li>
          <li>
            You would be entitled for leave as per the company policy may be in
            force at any relevant time.
          </li>
          <li>
            Apart from your usual duties, your activities can also be extended
            over any other kind of duties, as deemed appropriate by the company
            at its discretion.
          </li>
          <li>
            Your services are liable to be transferred to any other
            establishment within India as and when desired by the management.
            Your refusal for such transfer will be considered as your
            unwillingness to serve the company and in such a case, the
            management will be free to terminate your appointment for committing
            breach of agreed terms and conditions of employment.
          </li>
          <li>
            During the period of this appointment, you shall not engage yourself
            in any other Job/ Business
          </li>
        </ol>
      </div>
    </div>

    <!-- Page 2 -->
    <div  >
      <div class="content">
        <ol class="terms-list" start="9">
          <li>
            With or without any remuneration. You are required to maintain the
            highest order of discipline as regard the work of the company. In
            case of breach of discipline/ Trust, the company has right to
            reserve terminate your services with immediate effect.
          </li>
          <li>
            Your appointment will be subject to the verification of your past
            service record and antecedents.
          </li>
          <li>
            In case any information furnished by you in connection with the
            above appointment or during the currency of your employment in the
            company is found to be incorrect at any stage or correct information
            is found suppressed, you are liable to be removed from the services
            at any time without any notice.
          </li>
          <li>
            You are required to maintain company's secrecy in regard to
            strategies, offers, incentives schemes, etc. and shall ensure that
            company's interests are safeguarded at all the times
          </li>
          <li>
            You will be devoting entire duty hours to the company and will not
            utilize any time resources for any other activities.
          </li>
          <li>
            You will take good care of and be responsible for the promotional
            items and other properties of the Company provided to you from time
            to time, and compensate to the Company in case of any loss of the
            same. If your services are terminated due to misconduct resulting in
            financial loss to the Company, the loss will be recovered from any
            amount due to you or otherwise.
          </li>
          <li>
            If you remain absent without prior permission or overstay the
            sanctioned leave for more than five consecutive days, you will be
            deemed to have deserted your employment thereby bring about
            termination of your services with the Company automatically on your
            own.
          </li>
          <li>
            Upon leaving employment you are required to return Company's
            property in your possession immediately without fail. Further you
            are required to obtain and submit NOC from the Distributors/others
            as required to settle your account in full and final settlement. If
            the claim of payable due is not received in maximum one month from
            the date of leaving, it would not be entertained. In case you fail
            to comply with the exit formalities, the cost of property as
            determined by the Company will be recovered from your dues payable
            to you in full and final settlement.
          </li>
          <li>
            <b
              >Please note that 10% of security amount will be deducted from
              your base salary for Next 10 months only from date of joining and
              it will be payable in your F&F settlement, when you will leave the
              organization in a proper manner. The same will not be payable in
              case of leaving the organization before completion of 10 months
              and not serving the notice period as per terms of appointment
              letter.</b
            >
          </li>
        </ol>
      </div>
    </div>

    <!-- Page 3 -->
    <div class="page">
      <div class="content">
        <p>
          <b style="text-decoration: underline"
            >Discharge or Termination of Employment or Dismissal: -</b
          >
        </p>

        <ol>
          <li>
            The services of an employee can be terminated during the probation
            period at any time without assigning any reason. After confirmation
            of the service, the company has reserve the right to terminate this
            appointment at any time without assigning any reason either on
            <b
              >giving ${
                body?.noticePeriod
              } days' notice or without any notice on payment of 30
              days' basic salary in lieu of notice.</b
            >
          </li>
          <li>
            However, during the probation period and thereafter also, the
            employee will have to give 30 days' notice or salary in lieu
            thereof, before leaving services of the company. The company has
            reserved the right to accept such resignation with immediate effect
            or at any time during the notice period and the employee shall not
            be entitled to any salary or other benefit after the effective date
            from which resignation such accepted. In that event, employee shall
            also surrender all other benefit and Company's property immediately
            and NOC's. The company has reserved the right to relieve the
            employee services subject to completion of all clearance
            formalities.
          </li>
          <li>
            The services of an employee can be terminated immediately during
            probation period and thereafter also in case of fake reporting,
            Misconduct and insubordination behavior, in this connection employee
            will not be eligible for any full and final and will have no legal
            binding on employer.
          </li>
          <li>
            If you absent yourself without leave more than 5 days, you shall be
            considered as voluntarily left the services without giving notice
            period. In this connection you will not be entitled for any F&F.
          </li>
          <li>
            If any dispute arise then jurisdiction matter will be resolve in
            Delhi court only.
          </li>
        </ol>


      </div>
 
    </div>

    <!-- Page 4 -->
    <div  >
      <div class="annexure-header">
        <h2>ZEELAB PHARMACY</h2>
        <h3 style="margin: 0; padding: 0">"ANNEXURE- A"</h3>
      </div>

 







<table style="width: 100%; border-collapse: collapse; font-family: Arial, sans-serif; font-size: 14px; margin-top: 20px;">
  <!-- Header Row -->
  <tr style="background-color: #f2f2f2; font-weight: bold; text-align: left;">
    <th style="border: 1px solid #ccc; padding: 8px;">Name</th>
    <th style="border: 1px solid #ccc; padding: 8px;">Designation</th>
    <th style="border: 1px solid #ccc; padding: 8px;">HQ</th>
  </tr>

  <!-- User Details -->
  <tr>
    <td style="border: 1px solid #ccc; padding: 8px;">${user?.name || " "}</td>
    <td style="border: 1px solid #ccc; padding: 8px;">
      ${body?.designation || "Sr. Pharmacist"}
    </td>
    <td style="border: 1px solid #ccc; padding: 8px;">
      ${body?.hq || " "}
    </td>
  </tr>

  <!-- Conditional Image Row -->
  ${
    salaryBreakdown
      ? `<tr>
          <td colspan="3" style="text-align: center; border: 1px solid #ccc; padding: 8px;">
            <img src=${salaryBreakdown} style="width: 100%; height: auto; display: block;" alt="Salary Breakdown" />
          </td>
        </tr>`
      : ""
  }
</table>














      <div class="note">
        <p>Note: The drug license Amount is included in your Salary</p>
      </div>

      <div class="footer">
        <p>
          Please note - TDS will be deducted as per rules.<br />
          I confirm that this contract is in accordance with our mutual
          understanding and unconditionally and irrevocably accept the above
          terms and conditions.
        </p>
      <div class="note">
               <p>
          Please sign and return to the undersigned the duplicate copy of this
          letter signifying your acceptance.
        </p>

        <p>
          We take this opportunity to whole heartily welcome you to Zeelab and
          hope that your association with the Company will prove to be mutually
          beneficial and rewarding.
        </p>
      </div>

        <div class="signature">
          <div class="signature-block">
            <p><b>Zeelab Pharmacy Pvt. Ltd</b></p>
            <p><b>HR Dept.</b></p>
          </div>
          <div class="signature-block">
            <p><b>I accept the above terms and Conditions</b></p>
          </div>
        </div>
      </div>
    </div>
  </body>
</html>`;
}

module.exports = {
  SIS_AppointmentLetter_withoutcompete,
  generateEmailHTML,
  office_Appointment_zlp,
  generateOfferLetterHTML,
  SIS_Appointment_Letter_with_compete,
  generateWithCompensationHTML,
  generateWithoutCompensationHTML,
};
