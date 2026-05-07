const express = require('express');
const { pool, connect } = require('./src/database/database');
const transactionRoutes = require('./src/routes/transaction.routes');
const userRoutes = require('./src/routes/user.routes');

const app = express();
app.use(express.json()); 

app.use('/api/v1/wallet', transactionRoutes);
app.use('/api/v1/user', userRoutes);

const PORT = process.env.PORT || 3000;
if (require.main === module) {
    app.listen(PORT, async () => {
        await connect();
        console.log(`Server running on port ${PORT}`);
    });
}

module.exports = app;
module.exports.app = app;
module.exports.pool = pool;