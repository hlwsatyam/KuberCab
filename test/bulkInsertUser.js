const mongoose = require('mongoose');
const EmployeeId = require('../models/EmployeeId');
const Profile = require('../models/Profile');
const Organization = require('../models/Organization');
const User = require('../models/User');
const EmployeeMapping = require('../models/EmployeeMapping');


 
//   const XLSX = require("xlsx");

 

 



 
// const ss = async () => {
//   try {
//     const employees = await EmployeeId.find({
//       employeeId: { $gte: "EMP897", $lte: "EMP981" },
//     }).populate("user");

//     // Group 1
//     const group1 = employees
//       .filter(
//         (e) =>
//           e.user &&
//           e.user.reportingto?.toString() === "6882ff5d92fdaf860beb8b8d"
//       )
//       .map((e) => ({
//         EmployeeId: e.employeeId,
//         Name: e.user.fullName,
//         Mobile: e.user.contactNumber || "N/A",
//         Email: e.user.email,
//         Password: "zee@12345",
//       }));
//     const group2 = employees
//       .filter(
//         (e) =>
//           e.user &&
//           e.user.reportingto?.toString() === "688300f592fdaf860beb8fd1"
//       )
//       .map((e) => ({
//         EmployeeId: e.employeeId,
//         Name: e.user.fullName,
//         Mobile: e.user.contactNumber || "N/A",
//         Email: e.user.email,
//         Password: "zee@12345",
//       }));

//     const group3 = employees
//       .filter(
//         (e) =>
//           e.user &&
//           e.user.reportingto?.toString() === "688302c192fdaf860beb95ec"
//       )
//       .map((e) => ({
//         EmployeeId: e.employeeId,
//         Name: e.user.fullName,
//         Mobile: e.user.contactNumber || "N/A",
//         Email: e.user.email,
//         Password: "zee@12345",
//       }));
//     const group4 = employees
//       .filter(
//         (e) =>
//           e.user &&
//           e.user.reportingto?.toString() === "6882fe5392fdaf860beb8881"
//       )
//       .map((e) => ({
//         EmployeeId: e.employeeId,
//         Name: e.user.fullName,
//         Mobile: e.user.contactNumber || "N/A",
//         Email: e.user.email,
//         Password: "zee@12345",
//       }));
 
//     const group5 = employees
//       .filter(
//         (e) =>
//           e.user &&
//           e.user.reportingto?.toString() === "6882ff2492fdaf860beb8af1"
//       )
//       .map((e) => ({
//         EmployeeId: e.employeeId,
//         Name: e.user.fullName,
//         Mobile: e.user.contactNumber || "N/A",
//         Email: e.user.email,
//         Password: "zee@12345",
//       }));
 
  

//     // File 1 banao
//     if (group1.length > 0) {
//       const wb1 = XLSX.utils.book_new();
//       const ws1 = XLSX.utils.json_to_sheet(group1);
//       XLSX.utils.book_append_sheet(wb1, ws1, "Employees");
//       XLSX.writeFile(wb1, "bs.xlsx");
//       console.log("✅ employees_688304f9.xlsx ban gayi hai!");
//     }
//     if (group2.length > 0) {
//       const wb1 = XLSX.utils.book_new();
//       const ws1 = XLSX.utils.json_to_sheet(group2);
//       XLSX.utils.book_append_sheet(wb1, ws1, "Employees");
//       XLSX.writeFile(wb1, "pr.xlsx");
//       console.log("✅ employees_688304f9.xlsx ban gayi hai!");
//     }
//     if (group3.length > 0) {
//       const wb1 = XLSX.utils.book_new();
//       const ws1 = XLSX.utils.json_to_sheet(group3);
//       XLSX.utils.book_append_sheet(wb1, ws1, "Employees");
//       XLSX.writeFile(wb1, "sh.xlsx");
//       console.log("✅ employees_688304f9.xlsx ban gayi hai!");
//     }
 
//     if (group4.length > 0) {
//       const wb1 = XLSX.utils.book_new();
//       const ws1 = XLSX.utils.json_to_sheet(group4);
//       XLSX.utils.book_append_sheet(wb1, ws1, "Employees");
//       XLSX.writeFile(wb1, "dhee.xlsx");
//       console.log("✅ employees_688304f9.xlsx ban gayi hai!");
//     }
//     if (group5.length > 0) {
//       const wb1 = XLSX.utils.book_new();
//       const ws1 = XLSX.utils.json_to_sheet(group5);
//       XLSX.utils.book_append_sheet(wb1, ws1, "Employees");
//       XLSX.writeFile(wb1, "asi.xlsx");
//       console.log("✅ employees_688304f9.xlsx ban gayi hai!");
//     }
 
 

    
//   } catch (error) {
//     console.error(error);
//   }
// };

// ss();



 

const createBulkStaff = async (employeesData) => {
  const createdUsers = [];
  const errors = [];

return
  // Get current employee count to generate sequential IDs
  const userCount = await EmployeeId.countDocuments();
  let nextEmployeeId = userCount + 1;

  // Process each employee in separate transactions
  for (const [index, employeeData] of employeesData.entries()) {
 
   
    const session = await mongoose.startSession();
     
    try { 
      await session.withTransaction(async () => {
        const newEmployeeId = `EMP${nextEmployeeId++}`;
        
        const userData = {
          firstName: employeeData["E.Name"]?.split(" ")[0] || "", 
          lastName: employeeData["E.Name"]?.split(" ").slice(1).join(" ") || "zeelab",
          email: `cempoye${newEmployeeId.toLocaleLowerCase()}@gmail.com`,
          contactNumber: employeeData["Mobile"]?.toString() || "",
          isActive: employeeData["Status"] === "ACTIVE",
          reportingto: employeeData["Manager"],
          isCocoEmployee: !!employeeData["Manager"],
          password: 'zee@12345',
        };

        // Create user
        const newUser = new User(userData);
        const savedUser = await newUser.save({ session });

        // Save EmployeeId record
        const employeeIdDoc = new EmployeeId({
          employeeId: newEmployeeId,
          user: savedUser._id,
        });
        await employeeIdDoc.save({ session });

        await User.updateOne(
          { _id: savedUser._id },
          { $set: { EmployeeId: employeeIdDoc._id } },
          { session }
        );


// await EmployeeMapping.findOneAndUpdate(
//         { oldEmployeeId: employeeData['Emp-Id'] },
//         { newEmployee: savedUser._id, oldUserId: employeeData['User-ID'],    updatedAt: Date.now() },
//         { new: true, upsert: true, new: true }
//       );






 const generateRandomId = () => {
  return Math.random().toString(36).substring(2, 10).toUpperCase();
};     



const oldEmpId = employeeData['Emp-Id'] ? employeeData['Emp-Id'] : generateRandomId();
const oldUserId = employeeData['User-ID'];

if (employeeData["Mobile"]) {
  // Find existing mapping by oldEmployeeId OR oldUserId
  let mapping = await EmployeeMapping.findOne({
    $or: [{ oldEmployeeId: oldEmpId }, { oldUserId: oldUserId }],
  });

  if (mapping) {
    // Update existing mapping
    mapping.oldEmployeeId = oldEmpId; // update if needed
    mapping.oldUserId = oldUserId;     // update if needed
    mapping.newEmployee = savedUser._id;
    mapping.updatedAt = Date.now();
    await mapping.save();
  } else {
    // Create new mapping
    mapping = await EmployeeMapping.create({
      oldEmployeeId: oldEmpId,
      oldUserId: oldUserId,
      newEmployee: savedUser._id,
    });
  }
}




        // Create profile
        const newProfile = new Profile({
          photo: "2025/09/05/1757076041737-644552376.png",
          gender: 'male',
          user: savedUser._id,
        });
        await newProfile.save({ session });

        await User.updateOne(
          { _id: savedUser._id },
          { $set: { Profile: newProfile._id } },
          { session }
        );

        // Create organization record
        const newOrg = new Organization({
          user: savedUser._id,
          branch: "685a45cfac371d35857d3acf",
          department: "6880844d3a515fbe672288ed",
          role: "6883383292fdaf860beba1d5",
          employmentType: "full-time",
          isActive: employeeData["Status"] === "ACTIVE",
        });
        await newOrg.save({ session });

        await User.updateOne(
          { _id: savedUser._id },
          { $set: { Organization: newOrg._id } },
          { session }
        );

        // Add to created users array
        createdUsers.push({
          user: savedUser,
          employeeId: newEmployeeId,
          password: userData.password
        });

        console.log(`Created employee ${index + 1}/${employeesData.length}: ${employeeData["E.Name"]}`);
      });
    } catch (error) {
      console.error(`Error creating employee ${employeeData["E.Name"]}:`, error.message);
      errors.push({
        employee: employeeData["E.Name"],
        error: error.message
      });
    } finally {
      await session.endSession();
    }
  }

  console.log(`Successfully created ${createdUsers.length} out of ${employeesData.length} staff members`);
  
  if (errors.length > 0) {
    console.log("Errors encountered:", errors);
  }
  
  return {
    successCount: createdUsers.length,
    totalCount: employeesData.length,
    createdUsers,
    errors
  };
};

module.exports = { createBulkStaff };