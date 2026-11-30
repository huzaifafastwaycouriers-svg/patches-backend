// controllers/cmsController.js
import fs from "node:fs";
import { Cms } from "../models/cms.model.js";
import { uploadOnCloudinary } from "../utils/cloudinary.js";

const VALID_SLUGS = [
  "pvc",
  "embroidered",
  "leather",
  "printed",
  "woven",
  "chenille",
  "home-page",
  "application",
  "how-it-works",
];

const removeLocalFile = (filePath) => {
  if (!filePath) return;

  try {
    fs.unlinkSync(filePath);
  } catch (error) {
    console.log("Failed to remove local file:", error.message);
  }
};

const uploadFileForCMS = async (file) => {
  if (!file?.path) return null;

  const uploadedFile = await uploadOnCloudinary(file.path, "CMS");
  removeLocalFile(file.path);

  return uploadedFile?.secure_url || null;
};

const getFileDataPath = (fieldName) => {
  const path = fieldName
    .replace(/\[(\w+)\]/g, ".$1")
    .split(".")
    .filter(Boolean);

  if (path[0] === "data") path.shift();

  if (
    path.length === 0 ||
    path.some((part) =>
      ["__proto__", "prototype", "constructor"].includes(part),
    )
  ) {
    return null;
  }

  return path;
};

const setNestedValue = (target, path, value) => {
  let current = target;

  path.forEach((part, index) => {
    if (index === path.length - 1) {
      current[part] = value;
      return;
    }

    const nextPart = path[index + 1];
    const nextValueIsArray = /^\d+$/.test(nextPart);

    if (!current[part] || typeof current[part] !== "object") {
      current[part] = nextValueIsArray ? [] : {};
    }

    current = current[part];
  });
};

const getPageSections = async (req, res) => {
  try {
    const normalizedSlug = req.params.slug.toLowerCase().trim();
    const sectionType = req.query.sectionType?.toLowerCase().trim();

    if (!VALID_SLUGS.includes(normalizedSlug)) {
      return res.status(400).json({
        success: false,
        message: `Invalid page slug: '${req.params.slug}'.`,
      });
    }

    // Build query dynamically
    const query = { pageSlug: normalizedSlug };

    if (sectionType) {
      query.sectionType = sectionType;
    }

    const sections = await Cms.find(query)
      .sort({ createdAt: 1 })
      .select("-__v");

    return res.status(200).json({
      success: true,
      message: sectionType
        ? `${sectionType} section retrieved successfully for ${normalizedSlug}.`
        : `Sections retrieved successfully for ${normalizedSlug}.`,
      data: sections,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Internal server error while retrieving page sections.",
      error: error.message,
    });
  }
};

const savePageSection = async (req, res) => {
  try {
    const { slug, sectionType } = req.params;

    // 1. Validate Slug
    const normalizedSlug = slug.toLowerCase().trim();
    if (!VALID_SLUGS.includes(normalizedSlug)) {
      return res.status(400).json({
        success: false,
        message: `Invalid page slug: '${slug}'.`,
      });
    }

    const hasDataField = Object.hasOwn(req.body, "data");
    const rawData = hasDataField ? req.body.data : req.body;
    let parsedData = {};

    if (typeof rawData === "string") {
      try {
        parsedData = JSON.parse(rawData);
      } catch (err) {
        return res.status(400).json({
          success: false,
          message: "Invalid JSON in data field.",
        });
      }
    } else if (
      rawData &&
      typeof rawData === "object" &&
      !Array.isArray(rawData)
    ) {
      parsedData = rawData;
    }

    for (const file of req.files || []) {
      const filePath = getFileDataPath(file.fieldname);
      if (!filePath) continue;

      const imageUrl = await uploadFileForCMS(file);
      if (imageUrl) {
        setNestedValue(parsedData, filePath, imageUrl);
      }
    }

    // 4. Save/Update in MongoDB
    const section = await Cms.findOneAndUpdate(
      {
        pageSlug: normalizedSlug,
        sectionType: sectionType.toLowerCase().trim(),
      },
      {
        $set: {
          data: parsedData,
          updated_at: new Date(),
        },
      },
      {
        new: true,
        upsert: true,
        runValidators: true,
        setDefaultsOnInsert: true,
      },
    );

    return res.status(200).json({
      success: true,
      message: `${sectionType} section saved successfully for ${normalizedSlug}.`,
      data: section,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Internal server error while saving section.",
      error: error.message,
    });
  }
};

export { getPageSections, savePageSection };
