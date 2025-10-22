const { default: mongoose } = require("mongoose");

const DynamicSchema = new mongoose.Schema({}, { strict: false });
const OldPharmasist = mongoose.model("OldPharmasist", DynamicSchema);
module.exports=OldPharmasist