import dotenv from 'dotenv';
dotenv.config();

import app from './src/app.js';
import config from './src/config/config.js';

const PORT = config.PORT;

app.listen(PORT, () => {
  console.log(`🚀 TransitOps server running on port ${PORT}`);
});
