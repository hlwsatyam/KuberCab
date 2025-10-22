const mongoose = require("mongoose");
const moment = require("moment-timezone");
const User = require("../models/User");
const CompOff = require("../models/CompOff");
const Holiday = require("../models/Holiday");

async function updateUserCompOffLeaves(userId) {
  try {
    // Get user details
    const user = await User.findById(userId);
    if (!user) {
      throw new Error("User not found");
    }

    const currentDate = moment().tz("Asia/Kolkata");
    const currentYear = currentDate.year();
    const currentMonth = currentDate.month() + 1;

    console.log(`Processing for user ${userId} for ${currentMonth}/${currentYear}`);

    // Calculate months since joining
    const joiningDate = moment(user.dateOfJoining);
    const monthsSinceJoining = currentDate.diff(joiningDate, 'months');
    
    // Check if user joined more than equal to 6 months ago
    const isEligibleForMedicalLeave = monthsSinceJoining >= 6;

    // Find or create CompOff document for current month
    let compOff = await CompOff.findOne({
      userId: userId,
      year: currentYear,
      month: currentMonth
    });

    if (!compOff) {
      compOff = new CompOff({
        userId: userId,
        year: currentYear,
        month: currentMonth,
        expiryDate: moment().endOf('month').add(60, 'days').toDate()
      });
      console.log(`Created new CompOff for user ${userId}`);
    } else {
      console.log(`Found existing CompOff for user ${userId}`);
    }

    // Clear existing totalLeavesExplain
    compOff.totalLeavesExplain = [];

    // Current month ka start date (1st of current month)
    const monthStartDate = moment.tz(`${currentYear}-${currentMonth.toString().padStart(2, '0')}-01`, "Asia/Kolkata");
    
    // Agar user current month mein join kiya hai, to uske joining date se start karo
    // Agar current month se pehle join kiya hai, to 1st of current month se start karo
    const startDateForCalculation = joiningDate.isAfter(monthStartDate) ? joiningDate : monthStartDate;

    console.log(`User joined on: ${joiningDate.format('YYYY-MM-DD')}`);
    console.log(`Start date for calculation: ${startDateForCalculation.format('YYYY-MM-DD')}`);
    console.log(`Eligible for medical leave: ${isEligibleForMedicalLeave}`);

    // 1. Add Sundays of current month AFTER joining date or 1st of month
    const sundays = getSundaysInMonthAfterJoining(currentYear, currentMonth, startDateForCalculation);
    console.log(`Found ${sundays.length} Sundays`);
    sundays.forEach(sunday => {
      compOff.totalLeavesExplain.push({
        date: sunday.toDate(),
        type: "Sunday",
        description: "Weekly off"
      });
    });

    // 2. Add holidays of current month AFTER joining date or 1st of month
    const holidays = await getHolidaysInMonthAfterJoining(currentYear, currentMonth, startDateForCalculation);
    console.log(`Found ${holidays.length} holidays`);
    holidays.forEach(holiday => {
      compOff.totalLeavesExplain.push({
        date: holiday.date,
        type: "Holiday",
        description: holiday.name
      });
    });

    // 3. Add one medical leave if eligible (joined more than 6 months ago)
    if (isEligibleForMedicalLeave) {
      const medicalLeaveDate = await findAvailableDateForMedicalLeave(
        currentYear, 
        currentMonth, 
        startDateForCalculation,
        sundays, 
        holidays
      );
      
      if (medicalLeaveDate) {
        compOff.totalLeavesExplain.push({
          date: medicalLeaveDate.toDate(),
          type: "Medical Leave",
          description: "Earned medical leave"
        });
        console.log(`Added medical leave on: ${medicalLeaveDate.format('YYYY-MM-DD')}`);
      } else {
        console.log(`No available date found for medical leave`);
      }
    }

    // Update total leaves count
    compOff.totalLeaves = compOff.totalLeavesExplain.length;

    await compOff.save();
    console.log(`Updated CompOff for user ${userId}: ${compOff.totalLeaves} leaves`);
    return compOff;

  } catch (error) {
    console.error("Error updating comp off leaves:", error);
    throw error;
  }
}

// Helper function to get Sundays in current month AFTER specific start date
function getSundaysInMonthAfterJoining(year, month, startDate) {
  const sundays = [];
  const startDateOfMonth = moment.tz(`${year}-${month.toString().padStart(2, '0')}-01`, "Asia/Kolkata");
  const endDate = startDateOfMonth.clone().endOf('month');

  let currentDate = startDate.clone(); // Joining date ya 1st of month se start karo

  while (currentDate.isBefore(endDate) || currentDate.isSame(endDate, 'day')) {
    if (currentDate.day() === 0) { // Sunday
      // Only add if it's on or after start date
      if (currentDate.isSameOrAfter(startDate, 'day')) {
        sundays.push(currentDate.clone());
      }
    }
    currentDate.add(1, 'day');
  }

  return sundays;
}

// Helper function to get holidays in current month AFTER specific start date
async function getHolidaysInMonthAfterJoining(year, month, startDate) {
  const startDateOfMonth = moment.tz(`${year}-${month.toString().padStart(2, '0')}-01`, "Asia/Kolkata");
  const endDate = startDateOfMonth.clone().endOf('month');

  const allHolidays = await Holiday.find({
    date: {
      $gte: startDateOfMonth.startOf('day').toDate(),
      $lte: endDate.endOf('day').toDate()
    },

  });

  // Filter holidays that are on or after start date
  const filteredHolidays = allHolidays.filter(holiday => {
    const holidayDate = moment(holiday.date);
    return holidayDate.isSameOrAfter(startDate, 'day');
  });

  return filteredHolidays;
}

// Helper function to find available date for medical leave in current month
async function findAvailableDateForMedicalLeave(year, month, startDate, sundays, holidays) {
  const startDateOfMonth = moment.tz(`${year}-${month.toString().padStart(2, '0')}-01`, "Asia/Kolkata");
  const endDate = startDateOfMonth.clone().endOf('month');
  const currentDate = moment().tz("Asia/Kolkata");

  // Start from start date or current date (whichever is later)
  const searchStartDate = startDate.isAfter(currentDate) ? startDate : currentDate;

  // Convert Sundays and holidays to date strings for easy comparison
  const sundayDates = sundays.map(s => s.format('YYYY-MM-DD'));
  const holidayDates = holidays.map(h => moment(h.date).format('YYYY-MM-DD'));
  const excludedDates = [...sundayDates, ...holidayDates];

  console.log(`Excluded dates: ${excludedDates}`);

  // Try to find a random available date (excluding already allocated dates)
  let availableDate = null;
  const maxAttempts = 31;
  let attempts = 0;

  while (!availableDate && attempts < maxAttempts) {
    // Get a random day in current month after start date
    const daysFromStart = endDate.diff(searchStartDate, 'days');
    
    if (daysFromStart <= 0) {
      break; // No available days
    }

    const randomDayOffset = Math.floor(Math.random() * (daysFromStart + 1));
    const candidateDate = searchStartDate.clone().add(randomDayOffset, 'days');
    
    // Check if date is valid and not excluded
    if (candidateDate.isValid() && 
        candidateDate.isBetween(searchStartDate, endDate, null, '[]') &&
        !excludedDates.includes(candidateDate.format('YYYY-MM-DD')) &&
        candidateDate.isAfter(currentDate, 'day')) {
      availableDate = candidateDate;
    }
    
    attempts++;
  }

  // If no random date found, try sequential search
  if (!availableDate) {
    let currentCheck = searchStartDate.clone();
    while (currentCheck.isBefore(endDate) || currentCheck.isSame(endDate, 'day')) {
      const dateStr = currentCheck.format('YYYY-MM-DD');
      if (!excludedDates.includes(dateStr) && currentCheck.isAfter(currentDate, 'day')) {
        availableDate = currentCheck.clone();
        break;
      }
      currentCheck.add(1, 'day');
    }
  }

  return availableDate;
}

// Cron job function to run for all users (current month ke liye)
async function runCompOffUpdateCronJob() {
  try {
    const currentDate = moment().tz("Asia/Kolkata");
    console.log(`Starting Comp Off update cron job for ${currentDate.format('MMMM YYYY')}...`);
    
    const users = await User.find({ isActive: true });
    let successCount = 0;
    let errorCount = 0;

    for (const user of users) {
      try {
        await updateUserCompOffLeaves(user._id);
        successCount++;
      } catch (error) {
        console.error(`Error updating comp off for user ${user._id}:`, error);
        errorCount++;
      }
    }

    console.log(`Comp Off update for ${currentDate.format('MMMM YYYY')} completed. Success: ${successCount}, Errors: ${errorCount}`);
    
  } catch (error) {
    console.error("Error in comp off cron job:", error);
  }
}

// Manual function to run for specific user (testing ke liye)
async function updateCurrentMonthCompOffForUser(userId) {
  return await updateUserCompOffLeaves(userId);
}
 
module.exports = {
  updateUserCompOffLeaves,
  runCompOffUpdateCronJob,
  updateCurrentMonthCompOffForUser
};