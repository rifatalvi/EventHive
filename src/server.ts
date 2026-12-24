import app from "./app.js";
import config from "./config/index.js";

const main = async () => {
  app.listen(config.port, () => {
    console.log(`Server is running on port ${config.port}`);
  });
};

main();
