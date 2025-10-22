const ChatMessage = require("../models/ChatMessage");
const ChatRequest = require("../models/ChatRequest");





const getMessageFromUser = async (io,socket, data) => {
  const { userInfo, timestamp, socketId, message } = data;

  try {
    let query = {};
    if (userInfo.userId) {
      query = { userId: userInfo.userId };
    } else if (userInfo.guestId) {
      query = { guestId: userInfo.guestId };
    }

    // find or create ChatRequest
    const chatRequestDoc = await ChatRequest.findOneAndUpdate(
      query,
      {
        $set: {
          socketId,
          lastMessageAt: new Date(),
        },
      
      },
      { new: true, upsert: true }
    );

    // ✅ fetch old messages
const messages = await ChatMessage.find({ chatRequest: chatRequestDoc._id })
  .sort({ createdAt: -1 }) // naya pehle
  .limit(100); // sirf 100 messages

// agar chaho to reverse karke purane -> naye order me bhej do
const orderedMessages = messages.reverse(); 

if (orderedMessages && orderedMessages.length > 0) {
  
  socket.emit("chat_history", orderedMessages);
}

    // ✅ save new message if present
    if (message) {
      const newMessage = new ChatMessage({
        chatRequest: chatRequestDoc._id,
        content: message,
        senderType: userInfo.userId ? "user" : "guest",
        timestamp: timestamp || new Date(),
      });
      await newMessage.save();
      io.to("admin_room").emit("new_message", newMessage);
      socket.emit("new_message", newMessage);
    }
  } catch (err) {
    console.error("Error saving chat request:", err);
  }
};


 





const admin_reply = async (io, socket, data) => {
  try {
    console.log("Admin reply data:", data);

    // 1. message DB me save karo
    const newMessage = await ChatMessage.create({
      chatRequest: data.chatId,
      content: data.message,
      senderType: "admin"
    });

    // 2. ChatRequest nikal lo taaki user ka socketId mil jaaye
    const chatReq = await ChatRequest.findById(data.chatId);

    if (!chatReq) {
      console.log("Chat request not found for chatId:", data.chatId);
      return;
    }

    // 3. Admin ko bhi send karo (acknowledgement)
    socket.emit("new_message", newMessage);

    // 4. User ko bhi send karo agar socketId available hai
    if (chatReq.socketId) {
      io.to(chatReq.socketId).emit("new_message", newMessage);
      console.log("Message sent to user:", chatReq.socketId);
    }

  } catch (err) {
    console.error("Error in admin_reply:", err);
  }
};











module.exports = {  admin_reply, getMessageFromUser };
