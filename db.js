import mssql from 'mssql';
import config from './dbconfig.js'; // Import your existing config

let poolPromise;

export const getConnection = async () => {
  if (!poolPromise) {
    poolPromise = mssql.connect(config)
      .then(pool => {
        console.log('✅ Connected to MSSQL Database');
        return pool;
      })
      .catch(err => {
        console.error('❌ Database Connection Failed:', err);
        poolPromise = null;
        throw err;
      });
  }
  return poolPromise;
};