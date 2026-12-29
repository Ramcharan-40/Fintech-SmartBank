const express = require('express')
const pool = require('../db/pool')
const authMiddleWare = require('../middleware/auth');


const router = express.Router();


/// GET API (IT FETCHES THE USERACCOUNT AND TRANSACTIONS)


router.get('/', authMiddleWare, async (req, res) => {
    try {
        const accResult = await pool.query(
            `SELECT id,account_number,balance FROM accounts WHERE user_id=$1`, [req.userId]
        );

        const account = accResult.rows[0];

        if (!account) {
            return res.status(404).json({
                error: "Account not Found"
            });
        }

        const txResult = await pool.query(
            `SELECT
     t.id,
     t.from_account_id,
     t.to_account_id,
     t.amount,
     t.type,
     t.status,
     t.description,
     t.created_at,
     fa.account_number AS from_account_number,
     fu.name           AS from_name,
     fu.avatar_url     AS from_avatar_url,
     ta.account_number AS to_account_number,
     tu.name           AS to_name,
     tu.avatar_url     AS to_avatar_url
   FROM transactions t
   LEFT JOIN accounts fa ON t.from_account_id = fa.id
   LEFT JOIN users    fu ON fa.user_id = fu.id
   LEFT JOIN accounts ta ON t.to_account_id = ta.id
   LEFT JOIN users    tu ON ta.user_id = tu.id
   WHERE t.from_account_id = $1 OR t.to_account_id = $1
   ORDER BY t.created_at DESC`,
            [account.id]
        );
        res.json({
            account, transactions: txResult.rows
        });
    } catch (err) {
        console.error('History error:', err.message);
        res.status(500).json({ error: 'Server error fetching history' });
    }
});

/// POST API (FOR TRANSACTIONS USING ACID PROPERTIES)


router.post('/', authMiddleWare, async (req, res) => {
    const { toAccountNumber, amount, description, simulateCrash } = req.body;
    const parsedAmount = Number(amount);

    if (!toAccountNumber || !parsedAmount || parsedAmount <= 0) {
        return res.status(400).json({
            error: "Valid toAccountNumber and positive amount are required"
        });
    }

    const client = await pool.connect();

    try {
        await client.query('BEGIN');

        //locking sender account 

        const fromResult = await client.query(
            `SELECT id,account_number,balance FROM accounts WHERE user_id=$1 FOR UPDATE`
            , [req.userId]
        )

        const fromAccount = fromResult.rows[0];

        if (!fromAccount) {
            await client.query('ROLLBACK');
            return res.status(404).json({
                error: 'Sender Account Not Found'
            })
        }


        //FINDING RECIEVER ACCOUNT AND LOCKING IT 

        const toResult = await client.query(
            `SELECT id,account_number,balance FROM accounts WHERE account_number=$1 FOR UPDATE`
            , [toAccountNumber.trim()]
        )

        const toAccount = toResult.rows[0];

        if (!toAccount) {
            await client.query('ROLLBACK');
            return res.status(404).json({
                error: 'Receiver Account Not Found'
            })
        }


        //CAN'T TRANSFER TO OWN ACCOUNT

        if (fromAccount.id === toAccount.id) {
            await client.query('ROLLBACK');
            return res.status(400).json({
                error: 'You Cannot Transfer to Your Own AccountFound'
            })
        }


        //CHECk SUFFICIENT BALANCE

        if (Number(fromAccount.balance) < parsedAmount) {
            await client.query('ROLLBACK');
            return res.status(400).json({
                error: 'Insufficient Balance'
            })
        }

        //Substract money from sender bank account

        const updateFrom = await client.query(
            `UPDATE accounts SET balance = balance - $1 WHERE 
            id = $2 RETURNING balance`, [parsedAmount, fromAccount.id]
        );

        if (simulateCrash) {
            throw new Error('Simulated crash mid-transfer!');
        }

        //ADD MONEY TO RECEIVER BANK ACCOUNT

        await client.query(
            `UPDATE accounts SET balance = balance +$1 WHERE
            id = $2`, [parsedAmount, toAccount.id]
        );

        const txResult = await client.query(
            `INSERT INTO transactions (from_account_id,to_account_id,amount,type,description)
            VALUES ($1,$2,$3,'transfer',$4) RETURNING *`, [fromAccount.id, toAccount.id, parsedAmount,
        description || 'Transfer'
        ]
        );

        await client.query('COMMIT');

        res.json({
            message: 'Transaction Successful',
            newBalance: updateFrom.rows[0].balance,
            transaction: txResult.rows[0]
        });
    } catch (err) {
        await client.query('ROLLBACK');
        console.error('Transfer error:', err.message);
        res.status(500).json({ error: 'Transfer failed and was rolled back' });
    } finally {
        client.release();
    }

});

module.exports = router;