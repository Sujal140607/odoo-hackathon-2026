import app from './src/app.js';
import config from './src/config/config.js';
import dns from 'node:dns/promises'
dns.setServers(['8.8.8.8', '1.1.1.1'])
import dotenv from 'dotenv';
dotenv.config();

const PORT = config.port || 5000;

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});