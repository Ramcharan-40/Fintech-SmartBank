import './BalancePage.css'
export default function BalancePage({ account }) {
    return (
        <section className="dash-card">
            <p className="dash-label">Available balance</p>
            <p className="dash-balance">₹{account?.balance ?? '0.00'}</p>
            <p className="dash-account-no">Account: {account?.account_number}</p>
        </section>
    );
}