import fs from "node:fs";
import path from "node:path";
import multer from "multer";

const storage = multer.diskStorage({
  destination: (req, _file, cb) => {
    const type = typeof req.body?.type === "string" ? req.body.type : "";
    let folder = "uploads/others/";
    if (type === "single") folder = "uploads/single/";
    else if (type === "double") folder = "uploads/double/";
    else if (type === "family") folder = "uploads/family/";
    else if (type === "vip") folder = "uploads/vip/";

    fs.mkdirSync(folder, { recursive: true });
    cb(null, folder);
  },
  filename: (_req, file, cb) => {
    cb(null, `${Date.now()}-${file.originalname}`);
  },
});

const upload = multer({ storage });

export const uploadMiddleware = {
  single: upload.single("file"),
  multiple: upload.array("files", 10),
};