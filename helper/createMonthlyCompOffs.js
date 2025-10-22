const CompOff = require("../models/CompOff");
const Holiday = require("../models/Holiday");
const Organization = require("../models/Organization");
const User = require("../models/User");
const { countSundays } = require("./l1");
const moment = require("moment-timezone");
// const createMonthlyCompOffsDaily = async () => {
//   const today = moment.tz("Asia/Kolkata");
//   const month = today.month() + 1; // 1-12
//   const year = today.year();

//   const users = await User.find({ isActive: true, contactNumber: { $exists: true } }).lean();

//   // Count Sundays this month
//   const sundaysCount = countSundays(year, month);

//   for (const user of users) {
//     if (!user.dateOfJoining) continue;

//     const monthsSinceDOJ = moment(today).diff(moment(user.dateOfJoining), "months");

//     // Base leave: Sundays in month (4 or 5)
//     let totalLeaves = sundaysCount+1;

//     // Extra leave if DOJ > 6 months
//     if (monthsSinceDOJ >= 6) totalLeaves += 1;

//     // Expiry: 60 days after month end
//     const lastDayOfMonth = moment.tz(`${year}-${month}-01`, "YYYY-M-D", "Asia/Kolkata").endOf("month");
//     const expiryDate = lastDayOfMonth.clone().add(60, "days").toDate();

//     // Check if CompOff exists
//     const exists = await CompOff.findOne({ userId: user._id, year, month });
//     if (!exists) {
//       await CompOff.create({
//         userId: user._id,
//         year,
//         month,
//         totalLeaves,
//         usedLeaves: [],
//         status: "active",
//         expiryDate,
//       });
//     }
//   }
// };




const createMonthlyCompOffsDaily = async () => {
  const today = moment.tz("Asia/Kolkata");
  const month = today.month() + 1;  
  const year = today.year();

  const users = await User.find({ 
    isActive: true, 
    contactNumber: { $exists: true } 
  }).lean();

  // Sundays count for the month
  const sundaysCount = countSundays(year, month);

  // All holidays of this month (not expired)
  const monthStart = moment.tz(`${year}-${month}-01`, "YYYY-MM-DD", "Asia/Kolkata").startOf("month");
  const monthEnd = monthStart.clone().endOf("month");

  const holidays = await Holiday.find({
    isActive: true,
    isExpired: false,
    date: { $gte: monthStart.toDate(), $lte: monthEnd.toDate() }
  }).lean();

  for (const user of users) {
    if (!user.dateOfJoining) continue;

    // Fetch user organization mapping
    const org = await Organization.findOne({ user: user._id }).lean();
    if (!org) continue;

    const monthsSinceDOJ = moment(today).diff(moment(user.dateOfJoining), "months");

    // Base leaves = Sundays
    let totalLeaves = sundaysCount ; // तुम्हारे code में +1 पहले से था

    // Extra leave if DOJ > 6 months
    if (monthsSinceDOJ >= 6) totalLeaves += 1;

    // Add holidays that match user's scope
    for (const holiday of holidays) {
      const hDate = moment(holiday.date).tz("Asia/Kolkata");
      if (!hDate.isBetween(monthStart, monthEnd, "day", "[]")) continue;

      let isApplicable = false;

      if (holiday.scope?.type === "branch" && holiday.scope.branches?.length) {
        if (holiday.scope.branches.some(b => b.toString() === org.branch?.toString())) {
          isApplicable = true;
        }
      } 
      else if (holiday.scope?.type === "department" && holiday.scope.departments?.length) {
        if (holiday.scope.departments.some(d => d.toString() === org.department?.toString())) {
          isApplicable = true;
        }
      }
      else if (holiday.scope?.type === "role" && holiday.scope.roles?.length) {
        if (holiday.scope.roles.some(r => r.toString() === org.role?.toString())) {
          isApplicable = true;
        }
      }
      else {
        // अगर कोई scope नहीं दिया तो सब पर लागू
        isApplicable = true;
      }

      if (isApplicable) {
        totalLeaves += 1;
      }
    }

    // Expiry = 60 days after month end
    const expiryDate = monthEnd.clone().add(60, "days").toDate();

    // Already exists?
    const exists = await CompOff.findOne({ userId: user._id, year, month });
    if (!exists) {
      await CompOff.create({
        userId: user._id,
        year,
        month,
        totalLeaves,
        usedLeaves: [],
        status: "active",
        expiryDate,
      });
    }
  }
};







module.exports=createMonthlyCompOffsDaily