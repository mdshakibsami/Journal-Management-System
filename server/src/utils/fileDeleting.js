import fs from "fs";
import path from "path";

export const deleteFileIfExists = (filePath) => {
  try {
    const absolutePath = path.resolve(filePath);

    if (fs.existsSync(absolutePath)) {
      fs.unlinkSync(absolutePath);
      console.log(`File deleted: ${absolutePath}`);
    }
  } catch (err) {}
};
