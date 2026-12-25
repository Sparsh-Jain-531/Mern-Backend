import "dotenv/config";
import connectDB from "./db/index.js";
import app from "./app.js";
import dns from 'node:dns';
dns.setServers(['8.8.8.8', '1.1.1.1']);

connectDB()
  .then(() => {
    app.listen(process.env.PORT || 8000, () => {
      console.log(`Server running on port: ${process.env.PORT}`);
    });
  })
  .catch((err) => {
    console.log(`Connection failed with DB`, err);
  });
