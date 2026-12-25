import { User } from "../models/user.model.js";
import ApiError from "../utils/ApiError.js";
import ApiResponse from "../utils/ApiResponse.js";
import asyncHandler from "../utils/asyncHandler.js";
import uploadOnCloudinary from "../utils/cloudinary.js";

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

  const isUserExists = await User.findOne({
    $or: [{ email: normalizedEmail }, { userName: normalizedUserName }],
  });

  if (isUserExists) {
    throw new ApiError(409, "User with username or email already exists!");
  }

  let avatarLocalPath = req.files?.avatar[0]?.path;

  if (!avatarLocalPath) {
    throw new ApiError(400, "Avatar is required!");
  }

  let coverImageLocalPath;
  if (
    req.files &&
    Array.isArray(req.files.coverImage) &&
    req.files.coverImage.length > 0
  ) {
    coverImageLocalPath = req.files.coverImage[0].path;
  }

  const avatar = await uploadOnCloudinary(avatarLocalPath);
  if (!avatar?.url) {
    throw new ApiError(500, "Avatar upload failed while uploading on cloudinary!");
  }
  let coverImage;
  if (coverImageLocalPath) {
    coverImage = await uploadOnCloudinary(coverImageLocalPath);
    if (!coverImage?.url) {
      throw new ApiError(500, "Cover Image upload failed while uploading on cloudinary!");
    }
  }

  const user = await User.create({
    fullName,
    userName: userName.trim().toLowerCase(),
    email: email.trim().toLowerCase(),
    password,
    avatar: avatar?.url,
    coverImage: coverImage?.url,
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
