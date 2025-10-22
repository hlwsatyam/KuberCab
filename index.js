// server.js
const express = require("express");
 require("dotenv").config(); 
 
const cors = require("cors");
const cookieParser = require("cookie-parser");
 
const connectDB = require("./config/db"); 
const morgan = require("morgan");
const { refreshEmailConfig } = require("./helper/emailConfig.js");
const cron = require("node-cron"); 
const Separation = require("./models/Separation.js");
 
 
const webpush = require("web-push");
const Subscription = require("./models/Subscription.js");
const fetchAndSaveStoreData = require("./middlewares/fetchStore.js");
const { refreshExternalConfig } = require("./helper/externalVariableConfig.js");
 

const { sendPushNotification, expireOldHolidays, dailyCheckCO, dailyCheck1RXItem, checkAndSendReminderEmails } = require("./helper/l1.js");
const path = require('path');
const createMonthlyCompOffsDaily = require("./helper/createMonthlyCompOffs.js");
const initializeChatRoutes = require("./websocket/chatRoutes.js");
// const { initializeWebSocket } = require("./websocket/index.js");
const { getMessageFromUser, admin_reply } = require("./middlewares/socket.js");

const app = express();
const httpServer = require('http').createServer(app);

connectDB();




webpush.setVapidDetails(
  "mailto:satyampandit021@gmail.com",
  process.env.publicKeyForRealWebNotify,
  process.env.privateKeyForRealWebNotify
);





app.use("/uploads", express.static("uploads"));

app.use(
  "/files",
  express.static(path.join(__dirname, "files"), {
    setHeaders: (res, filePath) => {
      if (filePath.endsWith(".mp4")) {
        res.setHeader("Content-Type", "video/mp4");
      }
    },
  })
);


app.use("/profile", express.static("profile"));
app.use(morgan("tiny"));

// Middleware

app.use(express.json());
app.use(cookieParser());

app.use(
  cors({
    origin: "*",
    credentials: false,
  })
);



 
cron.schedule(
  "1 0 * * *",  
  async () => {
    try {
       await expireOldHolidays();
       await createMonthlyCompOffsDaily();
        await dailyCheck1RXItem()
         await dailyCheckCO()
         await dailyCheck1RXItem()
         await refreshExternalConfig()
       await refreshEmailConfig();
       await fetchAndSaveStoreData()
      console.log("Cron job ran successfully at", moment().tz("Asia/Kolkata").format());
    } catch (error) {
      console.log(error);
    }
  },
  {
    timezone: "Asia/Kolkata"
  }
);



  
cron.schedule(
  "59 17 * * *",
  async () => {
    try {

      const today = new Date();

      const separations = await Separation.find({
        status: "approved",
        expectedSeparationDate: { $lte: today },
      }).populate("user");

      for (const sep of separations) {
        if (sep.user && sep.user.isActive) {
          await User.findByIdAndUpdate(sep.user._id, { isActive: false });
          console.log(
            `User ${sep.user._id} deactivated (Separation Date: ${sep.expectedSeparationDate})`
          ); 
        }
      }
      await fetchAndSaveStoreData()

      console.log("Done");
    } catch (err) {
      console.error("Separation cron job error:", err);
    }
  },
  {
    scheduled: true,
    timezone: "Asia/Kolkata",
  }
);

 
 cron.schedule('0 4 * * *', checkAndSendReminderEmails, {
  timezone: "Asia/Kolkata"
});


app.post("/api/subscribe", async (req, res) => {
  try {
    const { subscription, userId } = req.body;

    // Validate input
    if (!subscription?.endpoint || !userId) {
      return res
        .status(400)
        .json({ message: "Invalid subscription or userId" });
    }

    // Check if subscription exists for this user + endpoint
    const existing = await Subscription.findOne({
      userId,

    });

    if (existing) {
      // Update subscription keys
      existing.keys = subscription.keys;
      existing.endpoint = subscription.endpoint;
      await existing.save();
      return res.status(200).json({ message: "Subscription updated" });
    } else {

      await Subscription.create({
        endpoint: subscription.endpoint,
        keys: subscription.keys,
        userId,
      });
      return res.status(201).json({ message: "Subscribed successfully" });
    }
  } catch (err) {
    
    res.status(500).json({ message: "Failed to save subscription" });
  }
});



app.use("/api/v1", require("./routes/route.js"));
  

 
// socket.io and then i added cors for cross origin to localhost only
const io = require('socket.io')(httpServer, {
       cors: {
        origin: '*', 
    },
});
//Whenever someone connects this gets executed
 io.on("connection", (socket) => {
  


  socket.on("join_admin", () => {
    socket.join("admin_room");
   
  });



  socket.on("disconnect", () => {
   
  });

  // Load chat history once when connected
  socket.on("connect_chat", (data) => {

    getMessageFromUser(io,socket, data);   
  });
  socket.on("admin_reply",  (data) => {
  
    admin_reply( io,socket, data); 
  });

  // On new message
  socket.on("user_message", (data) => {
   
    getMessageFromUser(io,socket, data); 
  });
});
app.use("/api/v1/chat", initializeChatRoutes);

 















 
















 
 






















































 

 
 
  



































































































































app.use("/api/v1/roles", require("./routes/roles-routes.js"));

app.use("/api/v1/role", require("./routes/role.js"));
app.use("/api/v1/department", require("./routes/department.js"));
app.use("/api/v1/branch", require("./routes/branch.js"));

app.use("/api/v1/finance", require("./routes/finance-routes.js"));
app.use("/api/v1/company", require("./routes/company-routes.js"));
app.use("/api/v1/user", require("./routes/user-route.js"));
app.use("/api/v1/helper", require("./routes/helper-route.js"));
app.use("/api/v1/attendance", require("./routes/attendance-routes.js"));
app.use("/api/v1/CompOff", require("./routes/CompOff.js"));
app.use("/api/v1/report/attandance", require("./routes/reports/attandance-report.js"));
app.use("/api/v1/action/attandance", require("./routes/admin-attendance-routes.js"));
app.use("/api/v1/separations", require("./routes/separation.js"));
app.use("/api/v1/regularization", require("./routes/regularization.js"));
app.use("/api/v1/mapping", require("./routes/employeeMapping.js"));
app.use("/api/v1/holidays", require("./routes/HolidayRoutes.js"));
app.use("/api/v1/mapping/bulk", require("./routes/employeeMappingBulk.js"));
app.use("/api/v1/scroll", require("./routes/ScrollMessage.js"));
app.use("/api/v1/videos", require("./routes/Video.js"));
app.use("/api/v1/packages", require("./routes/Package.js"));


app.use("/api/v1/messages", require("./routes/messageRoutes.js"));
app.use("/api/v1/grievances", require("./routes/grievances.js"));
app.use("/api/v1/tracker/job-link", require("./routes/jobLink.js"));
app.use(
  "/api/v1/store/storeGroups",
  require("./routes/store/storeGroupRoutes.js")
);
app.use("/api/v1/store/roles", require("./routes/store/storeRoles.js"));

app.use("/api/v1/jobs", require("./routes/jobsRoute.js"));
app.use("/api/v1/application", require("./routes/applicationReview.js"));
app.use("/api/v1/news", require("./routes/newsRoutes.js"));
app.use("/api/v1/recruitment", require("./routes/recruitment.js"));
app.use("/api/v1/notifications", require("./routes/Notification.js"));
app.use("/api/v1/uploads", require("./routes/uploads.js"));

app.use(
  "/api/v1/interview/interviewSessions",
  require("./routes/interviewSessions.js")
);

app.use(
  "/api/v1/interview-sessions",
  require("./routes/interviewsessionss.js")
);

 
app.use("/api/v1/analytics", require("./routes/analytics.js"));
app.use("/api/v1/documents", require("./routes/documentRoutes.js"));
app.use("/api/v1/assets", require("./routes/AssetRoute.js"));
app.use("/api/v1/trainings", require("./routes/TrainingRoutes.js"));
app.use("/api/v1/letters", require("./routes/RelevantLetterRoutes.js"));
app.use("/api/v1/manage-letter", require("./routes/letterTemplates.js"));
app.use("/api/v1/stores", require("./routes/storeRoutes.js"));
app.use("/api/v1/storeuser", require("./routes/storeuser.js"));
app.use("/api/v1/team", require("./routes/team.js"));
app.use("/api/v1/hrstats", require("./routes/hrstats/hrstats.js"));
app.use("/api/v1/support", require("./routes/managerCandidateRequests.js"));
app.use(
  "/api/v1/performance",
  require("./routes/performance/performanceRouter.js")
);
app.use(
  "/api/v1/daily-assignment",
  require("./routes/dailyassignment.js")
);

app.use("/api/v1/settings", require("./routes/setting/settingsRouter.js"));
app.use(
  "/api/v1/email-settings",
  require("./routes/setting/emailSettingRoutes.js")
);
app.use(
  "/api/v1/Externalvariable-settings",
  require("./routes/setting/updateExternalVariableSettings.js")
);
app.use(
  "/api/v1/email-notification-setting",
  require("./routes/setting/emailNotificationRouter.js")
);

// permission
app.use("/api/v1/permission", require("./routes/permissionRoutes.js"));
// career
app.use("/api/v1/career", require("./routes/careerRoutes.js"));

// access For Only Developer

app.use(
  "/api/v2/developer/routes",
  require("./routes/DeveloperRouteAccess.js")
);
 

 
 







  app.get("/health", async (req, res) => {
    return res.send('Ok Tested')
  });






app.get("/", (req, res) => {
  res.send(`
    <h2>Welcome to server!</h2>
    <p>
      Go To 
      <a href="https://zeelabgpt.com" target="_blank">
        zeelabgpt.com
      </a> 
      For Zeelab Data Access
    </p>
  `);
});


const PORT = process.env.PORT || 5000;

httpServer.listen(PORT, async () => {
     await refreshExternalConfig()
       await refreshEmailConfig();
  console.log(`Server running on port ${PORT}`);
});


