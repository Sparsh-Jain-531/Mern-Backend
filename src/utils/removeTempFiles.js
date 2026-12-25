import fs from "fs";

const removeTempFiles = (files) => {
  if (!files) return;

  Object.values(files).flat().forEach((file) => {
    if (fs.existsSync(file.path)) {
      fs.unlinkSync(file.path);
    }
  });
};

export default removeTempFiles;