import { User } from "../models/user.model.js";
import ApiError from "../utils/ApiError.js";
import asyncHandler from "../utils/asyncHandler.js";

const registerUser = asyncHandler(async (req, res) => {
  const [fullName, email, username, password] = req.body;

  if ([fullName, username, email, password].some((i) => i.trim() === "")) {
    throw new ApiError(401, "All fields are required!");
  }

  const isUserExists = User.findOne({
    $or: [{username}, {email}]
  })

  if(isUserExists){
    throw new ApiError(409, "User with this username or email already exists!");
  }

  
});

export { registerUser };
