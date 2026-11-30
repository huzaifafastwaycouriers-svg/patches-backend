import dotenv from "dotenv";
dotenv.config({
  path: "./.env",
});

import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";

//cookie parser for maipulating cookies in browser which is only accessible by browser

const app = express();

const allowedOrigins = (process.env.CORS_ORIGIN || "http://localhost:3000")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(
  cors({
    origin: allowedOrigins,
    credentials: true,
  }),
);

//below four are configurations for app using express
app.use(express.json({ limit: "16kb" })); //to accept json
app.use(express.urlencoded()); // to accept url querry params
app.use(express.static("public")); //to save temp files like logo or favicon icon or naam public eslye kyu k humne public naam ka folder banaya hua hai
app.use(cookieParser());

//routes import
import userRouter from "./routes/user.route.js";
import categoryRouter from "./routes/category.route.js";
import coverageRouter from "./routes/coverage.route.js";
import backingRouter from "./routes/backing.route.js";
import borderRouter from "./routes/border.route.js";
import masterRouter from "./routes/master.route.js";
import subCategoryRouter from "./routes/subCategory.route.js";
import orderRouter from "./routes/order.route.js";
import contactRouter from "./routes/contact.route.js";
import orderIssueRouter from "./routes/orderIssue.route.js";
import blogRouter from "./routes/blog.route.js";
import galleryRouter from "./routes/gallery.route.js";
import patchType from "./routes/patchType.route.js";
import priceOrderRouter from "./routes/priceOrder.route.js";
import freeQouteRouter from "./routes/freeQoute.route.js";
import cmsRouter from "./routes/cms.route.js";

import { errorHandler } from "./middleware/error.middleware.js";

//routes declaration
app.use("/api/v1", userRouter);
app.use("/api/v1", categoryRouter);
app.use("/api/v1", coverageRouter);
app.use("/api/v1", backingRouter);
app.use("/api/v1", borderRouter);
app.use("/api/v1", masterRouter);
app.use("/api/v1", subCategoryRouter);
app.use("/api/v1", orderRouter);
app.use("/api/v1", contactRouter);
app.use("/api/v1", orderIssueRouter);
app.use("/api/v1", blogRouter);
app.use("/api/v1", galleryRouter);
app.use("/api/v1", patchType);
app.use("/api/v1", priceOrderRouter);
app.use("/api/v1", freeQouteRouter);
app.use("/api/v1", cmsRouter);

app.use(errorHandler);

export { app };
