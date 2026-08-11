require('dotenv').config();

const sql = require('mssql');

const config = {
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    server: process.env.DB_SERVER,
    database: process.env.DB_DATABASE,
    port: Number(process.env.DB_PORT),
    options: {
        encrypt: false,
        trustServerCertificate: true
    }
};

async function connectDB() {
  try {
    const pool = await sql.connect(config);
    console.log("Connected to BlackjackDB");
    return pool;
  } catch (err) {
    console.error("Database connection failed:", err);
  }
}

async function saveGameResult(result, betAmount, endingBalance) {
    try {
        const pool = await sql.connect(config);

        await pool.request()
            .input('result', sql.VarChar(100), result)
            .input('betAmount', sql.Decimal(10, 2), betAmount)
            .input('endingBalance', sql.Decimal(10, 2), endingBalance)
            .query(`
                INSERT INTO GameResults
                    (result, bet_amount, ending_balance)
                VALUES
                    (@result, @betAmount, @endingBalance)
            `);

        console.log("Game result saved to SQL Server");
    } catch (err) {
        console.error("Failed to save game result:", err);
    }
}

module.exports = { 
    sql, 
    connectDB,
    saveGameResult
};