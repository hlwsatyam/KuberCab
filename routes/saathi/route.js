// server.js
const express = require('express');

const pool = require('./../../config/mysql');
const { default: axios } = require('axios');
const { createDynamicModel } = require('../../models/DynamicUniversal');
const { default: mongoose } = require('mongoose');

const app = express.Router()


 

app.get('/users', async (req, res) => {
  try {
    const { 
      page = 1,
      pageSize = 100000,
      sortField = 'userId',
      sortOrder = 'ASC',
      search = ''
    } = req.query;

    const offset = (parseInt(page) - 1) * parseInt(pageSize);
    const limit = parseInt(pageSize);

    // ✅ Allowed fields (to prevent SQL injection)
    const allowedSortFields = ['userId', 'userName', 'email', 'mobile'];
    const allowedSortOrders = ['ASC', 'DESC'];

    const safeSortField = allowedSortFields.includes(sortField) ? sortField : 'userId';
    const safeSortOrder = allowedSortOrders.includes(sortOrder.toUpperCase()) ? sortOrder.toUpperCase() : 'ASC';

    // Build WHERE clause
    let whereClause = '';
    const searchParams = [];

    if (search && search.trim() !== '') {
      whereClause = `WHERE userName LIKE ? OR email LIKE ? OR storeCode LIKE ? OR mobile LIKE ?`;
      const searchTerm = `%${search}%`;
      searchParams.push(searchTerm, searchTerm, searchTerm,   searchTerm);
    }

    // Count total
    const countQuery = `SELECT COUNT(*) as total FROM zeeuser_login ${whereClause}`;
    const [countResult] = await pool.execute(countQuery, searchParams);
    const total = countResult[0].total;

    // ✅ Main query (limit & offset injected as numbers)
    const query = `
      SELECT * FROM zeeuser_login 
      ${whereClause} 
      ORDER BY ${safeSortField} ${safeSortOrder} 
      LIMIT ${limit} OFFSET ${offset}
    `;

    const [rows] = await pool.execute(query, searchParams);

    res.json({
      data: rows,
      pagination: {
        current: parseInt(page),
        pageSize: limit,
        total
      }
    });
  } catch (error) {
    console.error('Error fetching users:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});


 app.get("/encode/:plain", async (req, res) => {
  try {
    const { plain } = req.params;

    // Directly run MySQL MD5
    const [rows] = await pool.query("SELECT MD5(?) as md5hass", [plain]);

    if (!rows || rows.length === 0) {
      return res.status(404).json({ message: "Password not found" });
    }
 
    res.json({
      plain,
      codedpass: rows[0].md5hass,
    });
  } catch (err) {
    console.error("Error:", err);
    res.status(500).json({ error: "Server error" });
  }
});



app.get("/location/states", async (req, res) => {
  try {
    const [rows] = await pool.query("SELECT * FROM state");
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});
app.get("/location/cities", async (req, res) => {
  try {
    const [rows] = await pool.query("SELECT * FROM city");
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

// Get all cities
app.get("/location/cities/:stateId", async (req, res) => {
  try {
    const { stateId } = req.params;
    const [rows] = await pool.query(
      "SELECT id, name FROM city WHERE stateId = ? ORDER BY name ASC",
      [stateId]
    );
    res.json(rows);
  } catch (err) {
    console.log(err)
    res.status(500).json({ error: "Failed to fetch cities" });
  }
});









app.get('/tables', async (req, res) => {
  try {
    // const countQuery = `SELECT * FROM zeeuser_login LIMIT 1`;
  
    // const [countResult] = await pool.execute(countQuery);
    const b = `show tables`;
  
    const [gb] = await pool.execute(b);
    console.log(gb)
    // res.json(countResult);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server Error' });
  }
});




app.get('/zeeorder_details', async (req, res) => {
  try {
    const orderID = req.query.orderID;

    if (!orderID) {
      return res.status(400).json({ message: 'orderID is required' });
    }

    const countQuery = `SELECT * FROM zeeorder_details WHERE zl_order_ID = ? LIMIT 10`;
    const [countResult] = await pool.execute(countQuery, [orderID]);

    res.json(countResult);
  } catch (error) {
    console.error("❌ Error fetching order details:", error);
    res.status(500).json({ message: 'Server Error' });
  }
});






app.get('/transToMarcus', async (req, res) => {
  try {

 const orderID = req.query.orderID;

    if (!orderID) {
      return res.status(400).json({ message: 'orderID is required' });
    }


 const countQuery = `SELECT * FROM zeeorder_details WHERE zl_order_ID = ? `;
const [countResult] = await pool.execute(countQuery, [orderID]);

if (countResult.length === 0) {
  return res.status(404).json({ message: "Order not found" });
}

// fetch related user details
const [userDetails] = await pool.execute(
  `SELECT * FROM zeeuser_login WHERE userId = ?`,
  [countResult[0].fk_userID]
);

 
 
 
 
if(!userDetails[0].storeCode){
  return res.json({message:"Store Not FOund for this order!IOS_FETCH"})
}

 
// const allOrder=[]
//     const collectionName = "ZeelabItems";
//     const Model = createDynamicModel(collectionName, data[0]);
// countResult?.map((singleRow , idx)=>{
   
// const oneRXInsertOBJ={
//       "ordId":singleRow.zl_order_ID,
//         "storeId": userDetails[0].storeCode ,
//         "ordDate": singleRow.zl_indate,
//         "ECode": idx+1, 
//         "itemId":  singleRow.zl_product_id, /// ye model se check kro exist na ho to mt dal0o
//         "quantity": Number(singleRow.zl_count),
//         "freeQty":singleRow.offer_qty?  Number(singleRow.offer_qty): 0,
//         "rate":singleRow.ptr ,
//         "gstRate": Number(singleRow.gst)/Number(singleRow.zl_totalAmnt)*100,
//         "mrp": Number(singleRow.zl_mrp)
// }  
//   allOrder.push(oneRXInsertOBJ)
// })
 








const allOrder = [];
const Model = createDynamicModel("ZeelabItems", {});

// 1. Collect all product_ids from countResult
const allItemIds = Array.isArray(countResult) && countResult.map(row => row.zl_product_id);
 
// 2. Get only those itemIds which exist in ZeelabItems collection
const existingItems = await Model.find(
  { ItemCode: { $in: allItemIds } },  // assuming ItemCode field is product id
  { ItemCode: 1 }
).lean();

const existingItemSet = new Set(existingItems.map(item => item.ItemCode));

// 3. Now build orders only for existing items
countResult.forEach((singleRow, idx) => {
  if (!existingItemSet.has(singleRow.zl_product_id)) {
    console.log(`⏭️ Skipping itemId ${singleRow.zl_product_id} (not found in ZeelabItems)`);
    return; // skip this one
  }

  const oneRXInsertOBJ = {
    "ordId": singleRow.zl_order_ID,
    "storeId": userDetails[0].storeCode,
    "ordDate": singleRow.zl_indate,
    "ECode": idx + 1,
    "itemId": singleRow.zl_product_id,
    "quantity": Number(singleRow.zl_count),
    "freeQty": singleRow.offer_qty ? Number(singleRow.offer_qty) : 0,
    "rate": singleRow.ptr,
    "gstRate": Number(singleRow.gst) / Number(singleRow.zl_totalAmnt) * 100,
    "mrp": Number(singleRow.zl_mrp)
  };

  allOrder.push(oneRXInsertOBJ);
});








 
// const allOrder = countResult
  
//   .map((row, idx) => ({
//     // ordId: row.zl_order_ID,
//     // storeId: userDetails[0]?.storeCode,
//     // ordDate: row.zl_indate,
//     // ECode: idx + 1,
//     itemId: row.zl_product_id
//     // quantity: Number(row.zl_count),
//     // freeQty: row.offer_qty ? Number(row.offer_qty) : 0,
//     // rate: row.ptr,
//     // gstRate: Number(row.gst) / Number(row.zl_totalAmnt) * 100,
//     // mrp: Number(row.zl_mrp),
//   }));


//  allOrder.map((s)=>console.log(s.itemId))

// console.log(allOrder)
// return res.json(allOrder)
 
try {
  const s = await axios.post(
    "http://122.187.28.26:1144/localapi/api/Trans/zlpOrd",
    allOrder
  );
 
   
  res.json({ message: s.data });

} catch (err) {
 
 
  // agar server ka response mila hai
  if (err.response) {
    
    res.status(err.response.status || 500).json({
      error: true,
      status: err.response.status,
      message: err.response.data?.message || "Server Error",
      details: err.response.data || null,
    });
  } 
  // agar request gaya hi nahi
  else if (err.request) {
    res.status(500).json({
      error: true,
      message: "No response received from API",
      details: err.request,
    });
  } 
  // koi aur unexpected error
  else {
  

    res.status(500).json({
      error: true,
      message: err.message,
      stack: err.stack,
    });
  }
}



  } catch (error) {
 console.log(error)
    res.status(500).json({ message:error ||  'Server Error' });
  }
});


















// Get single user by ID
app.get('/users/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const [rows] = await pool.execute(
      'SELECT * FROM zeeuser_login WHERE userId = ?',
      [id]
    );
    
    if (rows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    res.json(rows[0]);
  } catch (error) {
    console.error('Error fetching user:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Create new user
 

// app.post('/users', async (req, res) => {
//   try {
//     const userData = req.body;
          
   
//     // Helper function to convert undefined to null
//     const safeValue = (value) => (value === undefined ? null : value);
    
//     const result = await pool.execute(
//       `INSERT INTO zeeuser_login 
//       (userName, mobile, email, codedPass, address, pincode, status, passPlain, 
//       firstName, lastName, storeCode, storeName, createdBy, userTypeId, 
//       zoneId, cityId, stateId, gst, licenseNo, dob, bankDetails, credit_limit, available_limit) 
//       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
//       [
//         safeValue(userData.userName), 
//         safeValue(userData.mobile), 
//         safeValue(userData.email), 
//         safeValue(userData.codedPass), 
//         safeValue(userData.address), 
//         safeValue(userData.pincode), 
//         safeValue(userData.status), 
//         safeValue(userData.passPlain),
//         safeValue(userData.firstName), 
//         safeValue(userData.lastName), 
//         safeValue(userData.storeCode), 
//         safeValue(userData.storeName),
//         safeValue(userData.createdBy), 
//         safeValue(userData.userTypeId), 
//         safeValue(userData.zoneId), 
//         safeValue(userData.cityId),
//         safeValue(userData.stateId), 
//         safeValue(userData.gst), 
//         safeValue(userData.licenseNo), 
//         safeValue(userData.dob), 
//         safeValue(userData.bankDetails), 
//         safeValue(userData.credit_limit), 
//         safeValue(userData.available_limit)
//       ]
//     );
    
//     res.status(201).json({ message: 'User created successfully', userId: result[0].insertId });
//   } catch (error) {
//     console.error('Error creating user:', error);
//     res.status(500).json({ error: 'Internal server error' });
//   }
// });




app.post("/users", async (req, res) => {
  try {
    const userData = req.body;
  if (userData.dob) {
      userData.dob = new Date(userData.dob).toISOString().slice(0, 10);
    }
    userData.createdDate= new Date().toISOString().slice(0, 10);
    // Keys from request body (like userName, email, etc.)
    const keys = Object.keys(userData);
    const values = Object.values(userData);

    // Generate placeholders (?, ?, ?...)
    const placeholders = keys.map(() => "?").join(", ");

    // Build dynamic query
    const sql = `
      INSERT INTO zeeuser_login (${keys.join(", ")})
      VALUES (${placeholders})
    `;

    const [result] = await pool.execute(sql, values);

    res.status(201).json({
      message: "User created successfully",
      userId: result.insertId,
    });
  } catch (error) {
    console.error("Error creating user:", error);
    res.status(500).json({ error:error.message ||  "Internal server error" ,message: error.message ||  "Internal server error"    });
  }
});







app.put('/users/:id', async (req, res) => {
try {
    const { id } = req.params;
    const userData = req.body;

    // dob format fix
    if (userData.dob) {
      userData.dob = new Date(userData.dob).toISOString().slice(0, 10);
    }

    // filter only defined values
    const entries = Object.entries(userData).filter(
      ([, value]) => value !== undefined
    );

    if (entries.length === 0) {
      return res.status(400).json({ error: "No fields provided for update" });
    }

    // dynamic set clause
    const setClause = entries.map(([key]) => `${key} = ?`).join(", ");

    // values
    const values = entries.map(([, value]) => value);

    // add updatedDate always
    const finalSetClause = `${setClause}, updatedDate = NOW()`;

    // execute query
    const [result] = await pool.execute(
      `UPDATE zeeuser_login SET ${finalSetClause} WHERE userId = ?`,
      [...values, id]  // make sure id is last
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "User not found" });
    }

    res.json({ message: "User updated successfully" });
  }  catch (error) {
    console.error('Error updating user:', error);
     res.status(500).json({ error:error.message ||  "Internal server error" ,message: error.message ||  "Internal server error"    });
  }
});

 






// Delete user
app.delete('/users/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    const result = await pool.execute(
      'DELETE FROM zeeuser_login WHERE userId = ?',
      [id]
    );
    
    if (result[0].affectedRows === 0) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    res.json({ message: 'User deleted successfully' });
  } catch (error) {
    console.error('Error deleting user:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports=app