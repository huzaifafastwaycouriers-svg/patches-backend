import { v2 as cloudinary } from "cloudinary";
import dotenv from "dotenv";

// dotenv.config({
//   path: "./.env",
// });

const uploadOnCloudinary = async (
  localFilePath,
  folderName = "default_folder",
) => {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
  });
  if (!localFilePath) return null;

  // if (
  //   !process.env.CLOUDINARY_CLOUD_NAME ||
  //   !process.env.CLOUDINARY_API_KEY ||
  //   !process.env.CLOUDINARY_API_SECRET
  // ) {
  //   console.error(
  //     "Cloudinary credentials are not loaded from environment variables.",
  //   );
  //   return null;
  // }

  try {
    const response = await cloudinary.uploader.upload(localFilePath, {
      resource_type: "auto",
      folder: folderName,
    });

    return response;
  } catch (error) {
    console.log("Cloudinary upload failed:", error.message);
    return null;
  }
};

const deleteFromCloudinary = async (cloudinaryUrl) => {
  try {
    if (!cloudinaryUrl) return null;

    cloudinary.config({
      cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
      api_key: process.env.CLOUDINARY_API_KEY,
      api_secret: process.env.CLOUDINARY_API_SECRET,
    });

    // 1. URL me se extension (.jpg, .png etc) aur path alag karein
    const parts = cloudinaryUrl.split("/");
    const filenameWithExtension = parts.pop(); // sample_id.jpg
    const folderName = parts.pop(); // folder_name (agar folder me save thi)

    const publicIdWithExtension = `${folderName}/${filenameWithExtension}`; // folder_name/sample_id.jpg
    const publicId = publicIdWithExtension.substring(
      0,
      publicIdWithExtension.lastIndexOf("."),
    ); // folder_name/sample_id

    // 2. Cloudinary se delete karein
    const response = await cloudinary.uploader.destroy(publicId);
    return response;
  } catch (error) {
    console.error("Cloudinary Delete Error:", error);
    return null;
  }
};
export { uploadOnCloudinary, deleteFromCloudinary };
