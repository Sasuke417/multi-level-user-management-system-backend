require('dotenv').config();
const connectDB = require('./src/config/db');
const app = require('./src/app');

const startServer = async () => {
  try {
    await connectDB();
    app.listen(process.env.PORT, () => {
      console.log(`Server running on ${process.env.PORT}`);
    });
  } catch (err) {
    console.error('Startup failed', err);
    process.exit(1);
  }
};

startServer();
