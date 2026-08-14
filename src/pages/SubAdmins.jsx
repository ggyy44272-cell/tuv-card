export default function SubAdmins() {
  const saved = localStorage.getItem("subAdmins");

  const subAdmins = saved
    ? JSON.parse(saved)
    : [];

  return (
    <section className="panel">

      <h2>
        Sub Admins
      </h2>

      {subAdmins.length === 0 ? (
        <p>
          No Sub Admin accounts yet.
        </p>
      ) : (
        <div className="table-wrapper">

          <table className="card-table">

            <thead>
              <tr>
                <th>Name</th>
                <th>Username</th>
                <th>Rate / Card</th>
                <th>Balance</th>
                <th>Total Cards</th>
              </tr>
            </thead>

            <tbody>

              {subAdmins.map((user) => (
                <tr key={user.id}>

                  <td>
                    {user.name}
                  </td>

                  <td>
                    {user.username}
                  </td>

                  <td>
                    {user.ratePerCard} SAR
                  </td>

                  <td>
                    {Number(user.balance).toFixed(2)} SAR
                  </td>

                  <td>
                    {user.totalCards}
                  </td>

                </tr>
              ))}

            </tbody>

          </table>

        </div>
      )}

    </section>
  );
}