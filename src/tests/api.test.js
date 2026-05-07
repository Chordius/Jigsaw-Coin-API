const request = require('supertest');
const { app, pool } = require('../../index');
const baseResponse = require('../utils/base_response.util');

// Paste a UUID and a Raw API Key generated from your seed.js run here
const testUserId = '0fec1ee4-44ad-45e1-9471-3eb48c6dca85'; 
const validApiKey = 'cefed2efac8d8695181553e364c5c1cfec708b8fdb63e976509db284d5007fed';

describe('Central Wallet API Transactions', () => {
    
    afterAll(async () => {
        // Close DB connection after tests finish
        await pool.end();
    });

    it('should reject requests missing an API key', async () => {
        const res = await request(app)
            .post('/api/v1/wallet/transaction')
            .send({
                global_user_id: testUserId,
                amount: -50,
                reference_id: 'test_order_1'
            });

        expect(res.statusCode).toEqual(401);
        expect(res.body).toEqual(baseResponse(false, 'API key is missing in headers', null));
    });

    it('should reject requests with an invalid API key', async () => {
        const res = await request(app)
            .post('/api/v1/wallet/transaction')
            .set('x-api-key', 'completely_fake_key_123')
            .send({
                global_user_id: testUserId,
                amount: -50,
                reference_id: 'test_order_2'
            });

        expect(res.statusCode).toEqual(403);
        expect(res.body).toMatchObject(baseResponse(false, 'Invalid API Key'));
    });

    it('should successfully deduct points for a valid transaction', async () => {
        const res = await request(app)
            .post('/api/v1/wallet/transaction')
            .set('x-api-key', validApiKey)
            .send({
                global_user_id: testUserId,
                amount: -500,
                reference_id: 'poly_order_99'
            });

        expect(res.statusCode).toEqual(200);
        expect(res.body).toMatchObject(baseResponse(true, 'Transaction Successful', {
            global_transaction_id: expect.anything(),
            new_balance: 4500
        }));
    });

    it('should prevent balance from going below zero', async () => {
        const res = await request(app)
            .post('/api/v1/wallet/transaction')
            .set('x-api-key', validApiKey)
            .send({
                global_user_id: testUserId,
                amount: -99999, // Attempt to overdraw
                reference_id: 'poly_order_100'
            });

        expect(res.statusCode).toEqual(400);
        expect(res.body).toEqual(baseResponse(false, 'Insufficient balance', null));
    });
});