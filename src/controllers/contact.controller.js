import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { Contact } from "../models/contact.model.js";

const getContacts = asyncHandler(async (req, res) => {
  const contacts = await Contact.find().sort({ createdAt: -1 }).select("-__v");

  return res.status(200).json(
    new ApiResponse(
      200,
      {
        data: contacts,
      },
      "Contacts fetched successfully",
    ),
  );
});

const updateContactStatus = asyncHandler(async (req, res) => {
  const { contactId } = req.params;
  const { status } = req.body;

  if (!["contacted", "rejected"].includes(status)) {
    throw new ApiError(400, "Status must be contacted or rejected");
  }

  const contact = await Contact.findByIdAndUpdate(
    contactId,
    { $set: { status } },
    { new: true, runValidators: true },
  ).select("-__v");

  if (!contact) {
    throw new ApiError(404, "Contact not found");
  }

  return res
    .status(200)
    .json(new ApiResponse(200, contact, "Contact status updated successfully"));
});

const createContact = asyncHandler(async (req, res) => {
  const { firstName, lastName, email, phoneNumber, message } = req.body;

  if (!firstName?.trim()) {
    throw new ApiError(400, "First name is required");
  }

  if (!lastName?.trim()) {
    throw new ApiError(400, "Last name is required");
  }

  if (!email?.trim()) {
    throw new ApiError(400, "Email is required");
  }

  if (!phoneNumber?.trim()) {
    throw new ApiError(400, "Phone number is required");
  }

  if (!message?.trim()) {
    throw new ApiError(400, "Message is required");
  }

  const contact = await Contact.create({
    firstName: firstName.trim(),
    lastName: lastName.trim(),
    email: email.trim(),
    phoneNumber: phoneNumber.trim(),
    message: message.trim(),
  });

  return res
    .status(201)
    .json(
      new ApiResponse(201, contact, "Contact request submitted successfully"),
    );
});

export { createContact, getContacts, updateContactStatus };
