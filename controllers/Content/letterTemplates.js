const Onboarding = require("../../models/jobs/Onboarding");
const LetterTemplate = require("../../models/LetterTemplate");
const sendEmail = require("../../services/forgetpassmail");

const fs = require("fs");
const path = require("path");
const puppeteer = require("puppeteer-core");

const job = require("../../models/jobs/jobsSchema");
const { EmailConfig } = require("../../helper/emailConfig");
const {
  generateEmailHTML,
   
  generateWithCompensationHTML,
  generateOfferLetterHTML,
  SIS_AppointmentLetter_withoutcompete,
  office_Appointment_zlp,
  SIS_Appointment_Letter_with_compete,
} = require("../../Html/Template/GenerateOfferLEtterMailBody");

const logoDDD = path.join(__dirname, "../../public/img/zeelabLogo.png");
const logoDDDDDD = fs.readFileSync(logoDDD, { encoding: "base64" });

const logo = `data:image/png;base64,${logoDDDDDD}`;

const letterTemplateController = {
  // Get all templates for the authenticated user
  getAllTemplates: async (req, res) => {
    try {
      const templates = await LetterTemplate.find();
      res.json({ success: true, data: templates });
    } catch (error) {
      res.status(500).json({ success: false, message: "Server error" });
    }
  },

  viewLetter: async (req, res) => {
    try {
      const { applicationId } = req.query;
      console.log(applicationId);
      if (!applicationId) {
        return res.status(400).json({
          success: false,
          message: "Application ID is required",
        });
      }

      const onboarding = await Onboarding.findOne({
        applicationId,
      }).populate({
        path: "Letters.templateUsed",
        model: "LetterTemplate",
        select: "name type content",
      });

      if (!onboarding) {
        return res.status(404).json({
          success: false,
          message: "Onboarding record not found",
        });
      }

      // Format the response data
      const letters = onboarding.Letters.map((letter) => ({
        _id: letter._id,
        type: letter.type,
        templateName: letter.templateUsed?.name || "Unknown Template",
        templateContent: letter.templateUsed?.content || "",
        sentAt: letter.sentAt,
        recipient: letter.recipient,
        downloadUrl: `/api/v1/letters/download/${letter._id}`,
      }));

      res.json({
        success: true,
        data: letters,
      });
    } catch (error) {
      console.error("Error fetching letters:", error);
      res.status(500).json({
        success: false,
        message: "Server error",
      });
    }
  },
  // Get templates by type
  getTemplatesByType: async (req, res) => {
    try {
      const templates = await LetterTemplate.find({
        createdBy: req.user.id,
        type: req.params.type,
      });
      res.json({ success: true, data: templates });
    } catch (error) {
      res.status(500).json({ success: false, message: "Server error" });
    }
  },

  // Get single template
  getTemplate: async (req, res) => {
    try {
      const template = await LetterTemplate.findOne({
        _id: req.params.id,
        createdBy: req.user.id,
      });

      if (!template) {
        return res
          .status(404)
          .json({ success: false, message: "Template not found" });
      }

      res.json({ success: true, data: template });
    } catch (error) {
      res.status(500).json({ success: false, message: "Server error" });
    }
  },

  // Create new template
  createTemplate: async (req, res) => {
    try {
      const { name, type, content, variables } = req.body;
      console.log(req.body);
      // Validate variables
      if (variables && variables.some((v) => !v.name || !v.description)) {
        return res.status(400).json({
          success: false,
          message: "All variables must have name and description",
        });
      }

      const newTemplate = new LetterTemplate({
        name,
        type,
        content,
        variables: variables || [],
        createdBy: req?.user?.id,
      });

      await newTemplate.save();

      res.status(201).json({
        success: true,
        message: "Template created successfully",
        data: newTemplate,
      });
    } catch (error) {
      console.log(error);
      res.status(500).json({ success: false, message: "Server error" });
    }
  },

  // Update template
  updateTemplate: async (req, res) => {
    try {
      const { name, type, content, variables } = req.body;

      // Validate variables
      if (variables && variables.some((v) => !v.name || !v.description)) {
        return res.status(400).json({
          success: false,
          message: "All variables must have name and description",
        });
      }

      const updatedTemplate = await LetterTemplate.findOneAndUpdate(
        { _id: req.params.id },
        { name, type, content, variables: variables || [] },
        { new: true }
      );

      if (!updatedTemplate) {
        return res
          .status(404)
          .json({ success: false, message: "Template not found" });
      }

      res.json({
        success: true,
        message: "Template updated successfully",
        data: updatedTemplate,
      });
    } catch (error) {
      res.status(500).json({ success: false, message: "Server error" });
    }
  },

  // Delete template
  deleteTemplate: async (req, res) => {
    try {
      const deletedTemplate = await LetterTemplate.findOneAndDelete({
        _id: req.params.id,
      });

      if (!deletedTemplate) {
        return res
          .status(404)
          .json({ success: false, message: "Template not found" });
      }

      res.json({
        success: true,
        message: "Template deleted successfully",
      });
    } catch (error) {
      res.status(500).json({ success: false, message: "Server error" });
    }
  },

  generateLetter: async (req, res) => {
    let tempFilePath = null;
   

    try {
      
      if (!req.body.template || !req.body.applicationId) {
        return res.status(400).json({
          success: false,
          message: "Template ID and Application ID are required",
        });
      }

      // Create temp directory
      const tempDir = path.join(process.cwd(), "temp");
      if (!fs.existsSync(tempDir)) fs.mkdirSync(tempDir, { recursive: true });

      // Find template and application
      const [template, ApplicationDetails] = await Promise.all([
        LetterTemplate.findById(req.body.template),
        Onboarding.findOne({ applicationId: req.body.applicationId }).populate({
          path: "applicationId",
          populate: {
            path: "createdBy",
          },
        }),
      ]);

      if (!template)
        return res
          .status(404)
          .json({ success: false, message: "Template not found" });
      if (!ApplicationDetails)
        return res
          .status(404)
          .json({ success: false, message: "Application not found" });

      const user = ApplicationDetails.applicationId;
      const jobDetails = await job.findById(user.jobId);
      if (!jobDetails)
        return res
          .status(404)
          .json({ success: false, message: "Job details not found" });

      // Generate reference
      const ref = `ZLP/HR–${new Date().toLocaleDateString("en-IN", {
        day: "numeric",
        month: "long",
        year: "numeric",
        timeZone: "Asia/Kolkata",
      })}`;

      // Generate PDF based on template type
      tempFilePath = path.join(
        tempDir,
        `${req.body.type}_letter_${Date.now()}.pdf`
      );
      const browser = await puppeteer.launch({
        // executablePath:
          // "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
        executablePath: "/usr/bin/chromium-browser",
        args: ["--no-sandbox", "--disable-setuid-sandbox"],
        headless: "new",
      });

      const page = await browser.newPage(); 

      // Select appropriate HTML template based on type
      let htmlContent;
      let salaryBreakdown;
      if (req.body.salaryBreakdown) {
        const sPIC = path.join(
          __dirname,
          `../../uploads/${req.body.salaryBreakdown}`
        );
        const SpicRead = fs.readFileSync(sPIC, { encoding: "base64" });

        salaryBreakdown = `data:image/png;base64,${SpicRead}`;
      }
      if (
        template.type === "appointment" &&
        template.name === "SIS_Appointment Letter_without compete"
      ) {
        htmlContent = SIS_AppointmentLetter_withoutcompete(
          user,
          req.body,
          ref,
          logo,
          salaryBreakdown
        );
      } else if (
        template.type === "appointment" &&
        template.name === "office_Appointment_zlp"
      ) {
        htmlContent = office_Appointment_zlp(
          user,
          req.body,
          ref,
          logo,
          salaryBreakdown
        );
      } else if (
        template.type === "appointment" &&
        template.name === "SIS_Appointment_Letter_with_compete"
      ) {
        htmlContent = SIS_Appointment_Letter_with_compete(
          user,
          req.body,
          ref,
          logo,
          salaryBreakdown
        );
      } else if (template.type === "appointment") {
        htmlContent = generateWithCompensationHTML(
          user,
          req.body,
          ref,
          logo,
          salaryBreakdown
        );
      } else if (template.type === "offer") {
        htmlContent = generateOfferLetterHTML(
          user,
          req.body,
          ref,
          logo,
          salaryBreakdown
        );
      }

      await page.setContent(htmlContent, { waitUntil: "networkidle0" });
      await page.pdf({
        path: tempFilePath,
        format: "A4",
        printBackground: true,
        margin: { top: "5mm", right: "5mm", bottom: "5mm", left: "5mm" },
      });
      await browser.close();
    const trackingLink = `https://zeelabgpt.com/career/application?id=${user?._id}`;
      // Send email
      const mailOptions = {
        from: `Zeelab Pharmacy HR <${EmailConfig.mailFromAddress}>`,
        to: user.email,
        cc: user.createdBy.email,
        subject: `Offer of Employment - ${req.body.designation} - ${req.body.hq} || Zeelab`,
        html: generateEmailHTML(user, req.body ,trackingLink  ),
        attachments: [
          {
            filename: `Zeelab_Pharmacy_${
              template.type
            }_Letter_${user.name.replace(/\s+/g, "_")}.pdf`,
            path: tempFilePath,
          },

          {
            filename: "Joining Form Zlp.pdf",
            path: path.join(__dirname, "../../public/letter/Joining.pdf"),
          },
        ],
      };

       

      const emailResult = await sendEmail(mailOptions);
      if (!emailResult.success)
        throw new Error(emailResult.error?.message || "Failed to send email");

      // Update application
      ApplicationDetails.Letters.push({
        type: template.type,
        sentAt: new Date(),
        recipient: user.email,
        templateUsed: template._id,
        documentPath: tempFilePath,
        reference: `ZL/HR/${new Date().getFullYear()}/${Math.floor(
          1000 + Math.random() * 9000
        )}`,
      });

      await ApplicationDetails.save();
      res.json({
        success: true,
        message: "Letter generated and sent successfully",
        data: ApplicationDetails,
      });
    } catch (error) {
      console.error("Error:", error);
      res.status(500).json({
        success: false,
        message: "Failed to generate letter",
        error: error.message,
      });
    } finally {
      if (tempFilePath && fs.existsSync(tempFilePath))
        fs.unlinkSync(tempFilePath);
    }
  },
};

module.exports = letterTemplateController;