// server/websocket/chatRoutes.js
const express = require('express');
const ChatMessage = require('../models/ChatMessage');
const chatRequest = require('../models/ChatRequest');
const app = express.Router();

 

 



app.get("/admin/requests", async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      search = "",
      sortBy = "lastMessageAt",
      sortOrder = "desc"
    } = req.query;

    const skip = (page - 1) * limit;

    // Build aggregation pipeline
    const aggregationPipeline = [
      // Lookup chat messages
      {
        $lookup: {
          from: "chatmessages",
          localField: "_id",
          foreignField: "chatRequest",
          as: "messages"
        }
      },
      // Only include requests that have messages
      {
        $match: {
          "messages.0": { $exists: true }
        }
      },
      // Lookup user
      {
        $lookup: {
          from: "users",
          localField: "userId",
          foreignField: "_id",
          as: "userId"
        }
      },
      { $unwind: { path: "$userId", preserveNullAndEmptyArrays: true } },
      // Lookup profile
      {
        $lookup: {
          from: "profiles",
          localField: "userId.Profile",
          foreignField: "_id",
          as: "userId.Profile"
        }
      },
      { $unwind: { path: "$userId.Profile", preserveNullAndEmptyArrays: true } },
      // Create fullName field
      {
        $addFields: {
          fullName: {
            $concat: [
              { $ifNull: ["$userId.firstName", ""] },
              " ",
              { $ifNull: ["$userId.lastName", ""] }
            ]
          }
        }
      },
      // Search filter
      ...(search
        ? [
            {
              $match: {
                $or: [
                  { fullName: { $regex: search, $options: "i" } },
                  { "userId.email": { $regex: search, $options: "i" } },
                  { guestId: { $regex: search, $options: "i" } }
                ]
              }
            }
          ]
        : []),
      // Add message count
      {
        $addFields: {
          messageCount: { $size: "$messages" }
        }
      },
      // Sort
      {
        $sort: { [sortBy]: sortOrder === "desc" ? -1 : 1 }
      },
      // Pagination using facet
      {
        $facet: {
          metadata: [{ $count: "total" }],
          data: [{ $skip: skip }, { $limit: parseInt(limit) }]
        }
      }
    ];

    const result = await chatRequest.aggregate(aggregationPipeline);

    const requests = result[0]?.data || [];
    const total = result[0]?.metadata[0]?.total || 0;

    // Total unread messages
    const unreadAggregationPipeline = [
      {
        $lookup: {
          from: "chatmessages",
          localField: "_id",
          foreignField: "chatRequest",
          as: "messages"
        }
      },
      { $match: { "messages.0": { $exists: true } } },
      {
        $lookup: {
          from: "users",
          localField: "userId",
          foreignField: "_id",
          as: "userId"
        }
      },
      { $unwind: { path: "$userId", preserveNullAndEmptyArrays: true } },
      {
        $lookup: {
          from: "profiles",
          localField: "userId.Profile",
          foreignField: "_id",
          as: "userId.Profile"
        }
      },
      { $unwind: { path: "$userId.Profile", preserveNullAndEmptyArrays: true } },
      // Full name for search
      {
        $addFields: {
          fullName: {
            $concat: [
              { $ifNull: ["$userId.firstName", ""] },
              " ",
              { $ifNull: ["$userId.lastName", ""] }
            ]
          }
        }
      },
      ...(search
        ? [
            {
              $match: {
                $or: [
                  { fullName: { $regex: search, $options: "i" } },
                  { "userId.email": { $regex: search, $options: "i" } },
                  { guestId: { $regex: search, $options: "i" } }
                ]
              }
            }
          ]
        : []),
      {
        $group: {
          _id: null,
          totalUnread: { $sum: "$unreadCount" }
        }
      }
    ];

    const totalUnreadResult = await chatRequest.aggregate(unreadAggregationPipeline);
    const totalUnread = totalUnreadResult[0]?.totalUnread || 0;

    res.json({
      data: requests,
      pagination: {
        current: parseInt(page),
        pageSize: parseInt(limit),
        total,
        totalPages: Math.ceil(total / limit)
      },
      totalUnread,
      hasNextPage: page * limit < total,
      hasPrevPage: page > 1
    });
  } catch (error) {
    console.error("Error fetching chat requests:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});









app.get("/admin/messages/:chatId", async (req, res) => {
  const ss= await chatRequest.findById(req.params.chatId)
  const messages = await ChatMessage.find({ chatRequest: ss._id }).sort({ timestamp: 1 }).limit(200)
  res.json(messages)
});
 
app.patch("/admin/status/:chatId", async (req, res) => {
  const { status } = req.body;
  const chat = await ChatRequest.findByIdAndUpdate(req.params.chatId, { status }, { new: true });
  res.json(chat);
});



module.exports = app;