import { User } from "../models/user.model.js";
import ApiError from "../utils/ApiError.js";
import ApiResponse from "../utils/ApiResponse.js";
import asyncHandler from "../utils/asyncHandler.js";
import uploadOnCloudinary from "../utils/cloudinary.js";
import removeTempFiles from "../utils/removeTempFiles.js";

const registerUser = asyncHandler(async (req, res) => {
  const { fullName, userName, email, password } = req.body;

  if (
    [fullName, userName, email, password].some(
      (field) => !field || field.trim() === ""
    )
  ) {
    throw new ApiError(400, "All fields are required!");
  }

  const normalizedEmail = email.trim().toLowerCase();
  const normalizedUserName = userName.trim().toLowerCase();

  const isUerExists = await User.findOne({
    $or: [{ email: normalizedEmail }, { userName: normalizedUserName }],
  });

  if (isUerExists) {
    throw new ApiError(
      409,
      "User with this email  or username already  exists!"
    );
  }

  const { avatar = [], coverImage = [] } = req.files || {};

  const avatarLocalPath = avatar[0]?.path;
  const coverImageLocalPath = coverImage[0]?.path;

  if (!avatarLocalPath) {
    removeTempFiles(req.files);
    throw new ApiError(400, "Avatar is required!");
  }

  const avatarUrl = await uploadOnCloudinary(avatarLocalPath);
  if (!avatarUrl?.url) {
    throw new ApiError(500, "Failed to upload avatar!");
  }

  let coverImageUrl;
  if (coverImageLocalPath) {
    coverImageUrl = await uploadOnCloudinary(coverImageLocalPath);
    if (!coverImageUrl?.url) {
      throw new ApiError(500, "Failed to upload cover image!");
    }
  }

  const user = await User.create({
    fullName: fullName.trim(),
    userName: normalizedUserName,
    email: normalizedEmail,
    password,
    avatar: avatarUrl.url,
    coverImage: coverImageUrl?.url,
  });

  const createdUser = await User.findById(user._id).select(
    "-password -refreshToken"
  );

  if (!createdUser) {
    throw new ApiError(500, "Something went wrong while creating user!");
  }

  return res
    .status(201)
    .json(new ApiResponse(201, createdUser, "User register successfully!"));
});

export { registerUser };
