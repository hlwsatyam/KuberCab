const { default: mongoose } = require("mongoose");
const Document = require("../../models/Document");
const Application = require("../../models/jobs/applicationSchema");
const Onboarding = require("../../models/jobs/Onboarding");
const User = require("../../models/User");

// Create or Update Document
// exports.createOrUpdateDocument = async (req, res) => {
//   try {
//     const { documentType, id, applicationId, documentNumber, documentUrl } =
//       req.body;
//     console.log(req.body);

//     const application = await Application.findById(applicationId);
//     if (!application) {
//       return res.status(404).json({
//         success: false,
//         message: "No application found with that ID",
//       });
//     }

//     if (id) {
//       await Document.findByIdAndUpdate(id, req.body);
//       return res.status(200).json({ message: "Document Updated!" });
//     }



   
//       // Create new document
//   const    document = new Document({
//         applicationId,
//         documentType,
//         documentNumber,
//         documentUrl,
//       });
//       await document.save();

//       const onboarding = await Onboarding.findOne({ applicationId });

//       if (onboarding) {
//         onboarding.Document.push(document._id);
//         await onboarding.save();
//       } else {
//         const newOnboarding = new Onboarding({
//           applicationId,
//           Document: [document._id],
//         });
//         await newOnboarding.save();
//       }
    

//     res.status(200).json({
//       success: true,
//       data: document,
//     });
//   } catch (error) {
//     console.log(error);
//     res.status(500).json({
//       success: false,
//       message: error.message,
//     });
//   }
// };



// exports.createOrUpdateDocument = async (req, res) => {
//    const { isPermanentUser } = req.query;
//   try {
//     const { documentType, id, applicationId, documentNumber, documentUrl } = req.body;
   
//   if (isPermanentUser === "y") {
//       // if permanent user → search by user
//       query.user = applicationId;
//     } else {
//       // otherwise → search by applicationId
//       query.applicationId = applicationId;
//     }
//     // Basic validation
//     if (!applicationId || !mongoose.Types.ObjectId.isValid(applicationId)) {
//       return res.status(400).json({
//         success: false,
//         message: "Invalid application ID",
//       });
//     }
// isPermanentUser !== "y"){
//     const applicationExists = await Application.exists({ _id:  applicationId });
//     if (!applicationExists) {
//       return res.status(404).json({
//         success: false,
//         message: "No application found with that ID",
//       });
//     }
// }
//     // Check if application exists
  

//     // Update existing document if ID is provided
//     if (id) {
//       const updatedDoc = await Document.findByIdAndUpdate(id, req.body, { new: true });
//       return res.status(200).json({ 
//         success: true,
//         message: "Document Updated!",
//         data: updatedDoc
//       });
//     }

//     // Create new document
//     const document = new Document({
//       applicationId,
//       documentType,
//       documentNumber,
//       documentUrl,
//     });
//    const latDoc= await document.save();

//     // Handle onboarding record
//     const onboarding = await Onboarding.findOne({ applicationId });

//     if (onboarding) {
      
//       // Add document to existing onboarding
//       onboarding.Document.push(latDoc._id);
//       await onboarding.save();
//     } else {
//       // Create new onboarding record
//       const newOnboarding = new Onboarding({
//         applicationId,
//         Document: [latDoc._id],
//       });
//       await newOnboarding.save();
//     }

//     // Return success response
//     res.status(200).json({
//       success: true,
//       message: "Document created successfully",
//       data: document,
//     });

//   } catch (error) {
//     console.error("Error in createOrUpdateDocument:", error);
//     res.status(500).json({
//       success: false,
//       message: error.message || 'Internal server error',
//     });
//   }
// };


exports.createOrUpdateDocument = async (req, res) => {
  const { isPermanentUser } = req.query;

  try {
    const { documentType, id, applicationId, documentNumber, documentUrl } = req.body;

    // Basic validation for applicationId
    if (!applicationId || !mongoose.Types.ObjectId.isValid(applicationId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid application ID",
      });
    }

    // If not permanent user → check application existence
    if (isPermanentUser !== "y") {
      const applicationExists = await Application.exists({ _id: applicationId });
      if (!applicationExists) {
        return res.status(404).json({
          success: false,
          message: "No application found with that ID",
        });
      }
    }

    // ✅ Update existing document if ID is provided
    if (id) {
      const updatedDoc = await Document.findByIdAndUpdate(id, req.body, { new: true });
      return res.status(200).json({
        success: true,
        message: "Document Updated!",
        data: updatedDoc,
      });
    }

    // ✅ Build new document payload
    let docPayload = {
      documentType,
      documentNumber,
      documentUrl,
    };

    if (isPermanentUser === "y") {
      docPayload.user = applicationId; // store under "user"
    } else {
      docPayload.applicationId = applicationId; // store under "applicationId"
    }

    // ✅ Create new document
    const document = new Document(docPayload);
    const savedDoc = await document.save();

    // ✅ Handle onboarding record (only for non-permanent users)
    if (isPermanentUser !== "y") {
      const onboarding = await Onboarding.findOne({ applicationId });

      if (onboarding) {
        onboarding.Document.push(savedDoc._id);
        await onboarding.save();
      } else {
        const newOnboarding = new Onboarding({
          applicationId,
          Document: [savedDoc._id],
        });
        await newOnboarding.save();
      }
    }

    // ✅ Return success response
    res.status(200).json({
      success: true,
      message: "Document created successfully",
      data: savedDoc,
    });

  } catch (error) {
    console.error("Error in createOrUpdateDocument:", error);
    res.status(500).json({
      success: false,
      message: error.message || "Internal server error",
    });
  }
};






// Get All Documents for User
exports.getUserDocuments = async (req, res) => {
  const { applicationId } = req.params;
  const { isPermanentUser } = req.query;

  try {
    let query = {};

    if (isPermanentUser === "y") {
      // if permanent user → search by user
      query.user = applicationId;
    } else {
      // otherwise → search by applicationId
      query.applicationId = applicationId;
    }

    const documents = await Document.find(query);

    res.status(200).json({
      success: true,
      data: documents,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};


// Delete Document
// exports.deleteDocument = async (req, res) => {
//    const { isPermanentUser } = req.query;
//   try {
//     const document = await Document.findOneAndDelete({
//       _id: req.params.id,
//     });

//     if (!document) {
//       return res.status(404).json({
//         success: false,
//         error: "Document not found",
//       });
//     }

//     // Remove the document reference from Onboarding
//     await Onboarding.findOneAndUpdate(
//       { applicationId: document.applicationId },
//       { $pull: { Document: document._id } }
//     );

//     res.status(200).json({
//       success: true,
//       message: "Document deleted successfully and removed from onboarding",
//     });
//   } catch (error) {
//     console.log(error);
//     res.status(500).json({
//       success: false,
//       message: error.message,
//     });
//   }
// };





exports.deleteDocument = async (req, res) => {
  const { isPermanentUser } = req.query;

  try {
    // Delete the document
    const document = await Document.findOneAndDelete({ _id: req.params.id });

    if (!document) {
      return res.status(404).json({
        success: false,
        error: "Document not found",
      });
    }

    if (isPermanentUser === "y") {
      // ✅ Permanent user → remove from User model
      await User.findOneAndUpdate(
        { _id: document.user },
        { $pull: { Document: document._id } },
        { new: true }
      );
    } else {
      // ✅ Non-permanent user → remove from Onboarding model
      await Onboarding.findOneAndUpdate(
        { applicationId: document.applicationId },
        { $pull: { Document: document._id } },
        { new: true }
      );
    }

    res.status(200).json({
      success: true,
      message: `Document deleted successfully and removed from ${
        isPermanentUser === "y" ? "user" : "onboarding"
      }`,
    });
  } catch (error) {
    console.log("Error in deleteDocument:", error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};




// Admin: Get All Documents (for verification)
exports.getAllDocuments = async (req, res) => {
  try {
    const documents = await Document.find().populate("user", "name email");
    res.status(200).json({
      success: true,
      data: documents,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};
