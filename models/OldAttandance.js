const { default: mongoose } = require("mongoose");

const DynamicSchema = new mongoose.Schema({}, { strict: false });
const OldEMPDAttandaceDATA = mongoose.model("OldEMPDAttandaceDATA", DynamicSchema);
module.exports=OldEMPDAttandaceDATA