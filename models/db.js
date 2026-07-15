import mongoose from "mongoose";

const conn = async () => {
  try {
    await mongoose.connect("mongodb+srv://zunera:zunera1234@cluster0.ls8wklt.mongodb.net/trendora?retryWrites=true&w=majority&appName=Cluster0");
    console.log("Database is connected!");
  } catch (error) {
    console.log("Database is not connected due to ", error);
  }
};

export default conn;