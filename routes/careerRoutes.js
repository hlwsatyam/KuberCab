const express = require("express");
const mongoose = require("mongoose");
const Application = require("../models/jobs/applicationSchema");
const Profile = require("../models/Profile");
const Onboarding = require("../models/jobs/Onboarding");
const Document = require("../models/Document");
const Experience = require("../models/Experience");
const { getFeedbackMailFromReviwer, getDocumentUploadDoneMailFromCandidateToHR } = require("../services/RejectionMail");
const { createNotification, sendPushNotification } = require("../helper/l1");
const Subscription = require("../models/Subscription");
const router = express.Router();

// Simple application tracking route
router.get("/application-track/:id", async (req, res) => {
  try {
    // Check if ID is valid
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).send("Invalid application ID");
    }

    // Find application
    const application = await Application.findById(req.params.id)
      .select("name status jobId appliedAt updatedAt")
      .populate("jobId", "title");

    if (!application) {
      return res.status(404).send("Application not found");
    }

    // Send response
    res.json({
      id: application._id,
      name: application.name,
      status: application.status,
      jobTitle: application.jobId?.title || "Not specified",
      applied: application.appliedAt,
      updated: application.appliedAt,
    });
  } catch (err) {
    res.status(500).send("Server error");
  }
});
// router.post("/onboarding", async (req, res) => {
//   try {
  
//     if (!mongoose.isValidObjectId(req.body.applicationId)) {
//       return res.status(400).json({ message : "Invalid application ID"});
//     }

//     const onboarding=await Onboarding.findOne({applicationId:req.body.applicationId})
//  if (!onboarding) {
//       return res.status(400).json({message : "Inavlid Onboarding ID"});
//     }


//     if (req?.body?.profile || req?.body?.family  ) {
       

//       const newProfile = new Profile({
//         ...req?.body?.profile,

       
//         family: {
//           ...req.body.family,
//         },
//       });
//       await newProfile.save();

//       await onboarding.updateOne(
//         { $set: { Profile: newProfile._id } },
        
//       );





//     }

//     if (
//       req?.body?.documents &&
//       Array.isArray(req.body.documents) &&
//       req?.body?.documents?.length === 0
//     ) {
//       return res.status(404).json({ message: "Document add pls!" });
//     }





//      if (req.body.documents && req.body.documents.length > 0) {
//         // Assuming you have an Experience model
//         const documents = req.body.documents.map((exp) => ({
          
//            applicationId:req.body.applicationId,
//           ...exp,
//         }));
//         const savedAssets = await Document.insertMany(documents, {
           
//         });
//         const AssetIds = savedAssets.map((exp) => exp._id);
//         await onboarding.updateOne(
//           { $set: { Document: AssetIds } },
//           {   }
//         );
//       }




//       if (req.body.experiences && req.body.experiences.length > 0) {
//         // Assuming you have an Experience model
//         const experiences = req.body.experiences.map((exp) => ({
//           applicationId:req.body.applicationId,
//           ...exp,
//         }));
//         const savedExperiences = await Experience.insertMany(experiences, {
           
//         });
//         const experienceIds = savedExperiences.map((exp) => exp._id);
//         await onboarding.updateOne(
//           { $set: { Experience: experienceIds } },
        
//         );
//       }


// res.status(200).json({message:"Thanks For Sharing Data."})


  
    
//   } catch (err) {
//     console.log(err)
//     res.status(500).json( { message:err.message || 'internal error'} );
//   }
// });









// router.post("/onboarding", async (req, res) => {
//   try {
//     // Validate application ID
//     if (!mongoose.isValidObjectId(req.body.applicationId)) {
//       return res.status(400).json({ message: "Invalid application ID" });
//     }

//     // Find onboarding record
//     const onboarding = await Onboarding.findOne({ applicationId: req.body.applicationId });
//     if (!onboarding) {
//       return res.status(400).json({ message: "Invalid Onboarding ID" });
//     }

//     // Handle Profile/Family (Update if exists, otherwise create)
//     if (req?.body?.profile || req?.body?.family) {
//       if (onboarding.Profile) {
//         // Update existing profile
//         await Profile.findByIdAndUpdate(onboarding.Profile, {
//           ...req?.body?.profile,
//           family: {
//             ...req.body.family,
//           },
//         });
//       } else {
//         // Create new profile
//         const newProfile = new Profile({
//           ...req?.body?.profile,
//           family: {
//             ...req.body.family,
//           },
//         });
//         await newProfile.save();
//         onboarding.Profile = newProfile._id;
//       }
//     }

//     // Handle Documents (Delete existing and create new ones)
//     if (req?.body?.documents) {
//       if (!Array.isArray(req.body.documents) || req.body.documents.length === 0) {
//         return res.status(400).json({ message: "Please add at least one document" });
//       }

//       // Delete existing documents
//       if (onboarding.Document && onboarding.Document.length > 0) {
//         await Document.deleteMany({ _id: { $in: onboarding.Document } });
//       }

//       // Create new documents
//       const documents = req.body.documents.map(doc => ({
//         applicationId: req.body.applicationId,
//         ...doc
//       }));
      
//       const savedDocuments = await Document.insertMany(documents);
//       onboarding.Document = savedDocuments.map(doc => doc._id);
//     }

//     // Handle Experiences (Delete existing and create new ones)
//     if (req.body.experiences && req.body.experiences.length > 0) {
//       // Delete existing experiences
//       if (onboarding.Experience && onboarding.Experience.length > 0) {
//         await Experience.deleteMany({ _id: { $in: onboarding.Experience } });
//       }

//       // Create new experiences
//       const experiences = req.body.experiences.map(exp => ({
//         applicationId: req.body.applicationId,
//         ...exp
//       }));
      
//       const savedExperiences = await Experience.insertMany(experiences);
//       onboarding.Experience = savedExperiences.map(exp => exp._id);
//     }









//       await getDocumentUploadDoneMailFromCandidateToHR(oldApplicaiton.createdBy, oldApplicaiton.managerIdForReview, oldApplicaiton);

 




// // Create notification for the creator about the manager's feedback
// await createNotification({
//   receiver: oldApplicaiton?.createdBy?._id,  // Who receives the notification (original creator)
//   sender: oldApplicaiton?.managerIdForReview?._id,  // Who sent the feedback (manager)
//   title: `Feedback Received on Application`,
//   message: `${oldApplicaiton?.managerIdForReview?.firstName} has provided ${application.managerReview.status} feedback on application (ID: ${id})`,
//   type: "system",
//   link: `recruitment/application?id=${application._id}`,
// });

// // Find subscription for the creator to send push notification
// const subscribe = await Subscription.findOne({ userId: oldApplicaiton?.createdBy?._id });
// if (subscribe) {
//   await sendPushNotification(
//     JSON.stringify({
//       title: "Feedback Received!",
//       body: `${oldApplicaiton?.managerIdForReview?.firstName} has reviewed the application you assigned`,
//       url: `recruitment/application?id=${application._id}`
//     }),
//     subscribe
//   );
// }















//     // Save all changes
//     await onboarding.save();
//     res.status(200).json({ message: "Data saved successfully" });

//   } catch (err) {
//     console.error(err);
//     res.status(500).json({ message: err.message || 'Internal server error' });
//   }
// });


router.post("/onboarding", async (req, res) => {
  try {
    // Validate application ID
    if (!mongoose.isValidObjectId(req.body.applicationId)) {
      return res.status(400).json({ message: "Invalid application ID" });
    }

    // Find onboarding record and application
    const onboarding = await Onboarding.findOne({ applicationId: req.body.applicationId });
    if (!onboarding) {
      return res.status(400).json({ message: "Invalid Onboarding ID" });
    }

    const application = await Application.findById(req.body.applicationId)
      .populate('createdBy', 'firstName lastName email')
      

    if (!application) {
      return res.status(400).json({ message: "Application not found" });
    }

    // Handle Profile/Family (Update if exists, otherwise create)
    if (req?.body?.profile || req?.body?.family) {
      if (onboarding.Profile) {
        // Update existing profile
        await Profile.findByIdAndUpdate(onboarding.Profile, {
          ...req?.body?.profile,
          family: {
            ...req.body.family,
          },
        });
      } else {
        // Create new profile
        const newProfile = new Profile({
          ...req?.body?.profile,
          family: {
            ...req.body.family,
          },
        });
        await newProfile.save();
        onboarding.Profile = newProfile._id;
      }
    }

    // Handle Documents (Delete existing and create new ones)
    let documentsUploaded = false;
    if (req?.body?.documents) {
      if (!Array.isArray(req.body.documents) || req.body.documents.length === 0) {
        return res.status(400).json({ message: "Please add at least one document" });
      }

      // Delete existing documents
      if (onboarding.Document && onboarding.Document.length > 0) {
        await Document.deleteMany({ _id: { $in: onboarding.Document } });
      }

      // Create new documents
      const documents = req.body.documents?.map(doc => ({
        applicationId: req.body.applicationId,
        ...doc
      }));
      
      const savedDocuments = await Document.insertMany(documents);
      onboarding.Document = savedDocuments.map(doc => doc._id);
      documentsUploaded = true;
    }

    // Handle Experiences (Delete existing and create new ones)
    if (req.body.experiences && req.body.experiences.length > 0) {
      // Delete existing experiences
      if (onboarding.Experience && onboarding.Experience.length > 0) {
        await Experience.deleteMany({ _id: { $in: onboarding.Experience } });
      }

      // Create new experiences
      const experiences = req.body.experiences.map(exp => ({
        applicationId: req.body.applicationId,
        ...exp
      }));
      
      const savedExperiences = await Experience.insertMany(experiences);
      onboarding.Experience = savedExperiences.map(exp => exp._id);
    }

    // Save all changes
    await onboarding.save();

    // Send notification, email, and push notification if documents were uploaded
    if (application.createdBy) {
      try {
        // Send email notification
        await getDocumentUploadDoneMailFromCandidateToHR(
          application.createdBy, 
            
          application
        );

        // Create system notification
        await createNotification({
          receiver: application.createdBy._id,
        
          title: `${application.name} Uploaded Documents for Onboarding`,
          message: `Candidate ${application.name} has uploaded required documents for onboarding`,
          type: "task",
          link: `recruitment/startonboarding?id=${application._id}`,
        });

        // Find subscription for push notification
        const subscribe = await Subscription.findOne({ userId: application.createdBy._id });
        if (subscribe) {
          await sendPushNotification(
            JSON.stringify({
              title: "Documents Uploaded!",
              body: `${application.name} has uploaded onboarding documents`,
              url: `recruitment/startonboarding?id=${application._id}`,
            }),
            subscribe
          );
        }
      } catch (error) {
        console.error("Error in sending notifications:", error);
        // Don't fail the whole request if notifications fail
      }
    }

    res.status(200).json({ message: "Data saved successfully" });

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message || 'Internal server error' });
  }
});





module.exports = router;
