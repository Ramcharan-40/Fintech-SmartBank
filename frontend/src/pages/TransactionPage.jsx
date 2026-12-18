import './TransactionPage.css';

export default function TransactionsPage({ transactions, accountId }) {
    return (
        <section className="tx-card">
            <h2>Transaction history</h2>
            {transactions.length === 0 ? (
                <p className="tx-empty">No transactions yet.</p>
            ) : (
                <div className="tx-list">
                    {transactions.map((tx) => {
                        const isIncoming = tx.to_account_id === accountId;
                        const otherName = isIncoming ? tx.from_name : tx.to_name;
                        const otherAcc = isIncoming ? tx.from_account_number : tx.to_account_number;

                        const title = otherAcc
                            ? `${isIncoming ? 'From' : 'To'} ${otherName} (${otherAcc})`
                            : tx.description || tx.type;

                        return (
                            <div key={tx.id} className="tx-item">
                                <div>
                                    <div className="tx-title">{title}</div>
                                    <div className="tx-sub">
                                        {tx.description ? `${tx.description} • ` : ''}
                                        {new Date(tx.created_at).toLocaleString()}
                                    </div>
                                </div>
                                <span className={isIncoming ? 'tx-in' : 'tx-out'}>
                                    {isIncoming ? '+' : '-'}₹{tx.amount}
                                </span>
                            </div>
                        );
                    })}
                </div>
            )}
        </section>
    );
}