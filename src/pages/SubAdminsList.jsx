import { useEffect, useState } from "react";

export default function SubAdminsList() {
  const [subAdmins, setSubAdmins] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [selectedAdmin, setSelectedAdmin] = useState(null);

  const loadData = () => {
    const data =
      JSON.parse(
        localStorage.getItem("subAdmins")
      ) || [];

    setSubAdmins(data);
  };

  useEffect(() => {
    loadData();

    window.addEventListener(
      "subAdminsUpdated",
      loadData
    );

    return () => {
      window.removeEventListener(
        "subAdminsUpdated",
        loadData
      );
    };
  }, []);

  // =========================
  // ENABLE / DISABLE
  // =========================

  const toggleEnable = (id) => {
    const updated = subAdmins.map((admin) =>
      admin.id === id
        ? {
            ...admin,
            enabled:
              admin.enabled === false
                ? true
                : false,
          }
        : admin
    );

    localStorage.setItem(
      "subAdmins",
      JSON.stringify(updated)
    );

    setSubAdmins(updated);

    window.dispatchEvent(
      new Event("subAdminsUpdated")
    );
  };


  // =========================
  // DELETE ADMIN
  // =========================

  const deleteAdmin = (id) => {
    if (
      !window.confirm(
        "Delete this sub admin?"
      )
    ) {
      return;
    }

    const updated =
      subAdmins.filter(
        (admin) =>
          admin.id !== id
      );

    localStorage.setItem(
      "subAdmins",
      JSON.stringify(updated)
    );

    setSubAdmins(updated);

    if (
      selectedAdmin &&
      selectedAdmin.id === id
    ) {
      setSelectedAdmin(null);
    }

    window.dispatchEvent(
      new Event("subAdminsUpdated")
    );
  };


  // =========================
  // UPDATE RATE
  // =========================

  const updateRate = (
    id,
    newRate
  ) => {
    const value = Number(newRate);

    if (
      !Number.isFinite(value) ||
      value < 0
    ) {
      alert(
        "Please enter a valid rate."
      );
      return;
    }

    const updated =
      subAdmins.map((admin) =>
        admin.id === id
          ? {
              ...admin,
              ratePerCard: value,
            }
          : admin
      );

    localStorage.setItem(
      "subAdmins",
      JSON.stringify(updated)
    );

    setSubAdmins(updated);
    setEditingId(null);

    const updatedAdmin =
      updated.find(
        (admin) =>
          admin.id === id
      );

    if (updatedAdmin) {
      setSelectedAdmin(
        updatedAdmin
      );
    }

    window.dispatchEvent(
      new Event("subAdminsUpdated")
    );
  };


  // =========================
  // ADD DEMO CREDITS
  // =========================

  const addDemoCredits = (
    username
  ) => {
    const input =
      window.prompt(
        "Enter Demo Credits to add:"
      );

    if (
      input === null ||
      input.trim() === ""
    ) {
      return;
    }

    const amount = Number(input);

    if (
      !Number.isFinite(amount) ||
      amount <= 0
    ) {
      alert(
        "Please enter a valid positive amount."
      );
      return;
    }

    let balanceAfter = 0;

    const updated =
      subAdmins.map((admin) => {
        if (
          admin.username !==
          username
        ) {
          return admin;
        }

        balanceAfter =
          Number(
            admin.balance || 0
          ) + amount;

        return {
          ...admin,
          balance:
            balanceAfter,
        };
      });

    localStorage.setItem(
      "subAdmins",
      JSON.stringify(updated)
    );

    setSubAdmins(updated);

    const updatedAdmin =
      updated.find(
        (admin) =>
          admin.username ===
          username
      );

    setSelectedAdmin(
      updatedAdmin || null
    );


    // Transaction

    const transactions =
      JSON.parse(
        localStorage.getItem(
          "transactions"
        )
      ) || [];

    transactions.unshift({
      id: Date.now(),

      username,

      certificateNo: "-",

      amount,

      type:
        "ADMIN_DEMO_CREDIT",

      balanceAfter,

      date:
        new Date().toISOString(),
    });

    localStorage.setItem(
      "transactions",
      JSON.stringify(
        transactions
      )
    );

    window.dispatchEvent(
      new Event("subAdminsUpdated")
    );

    alert(
      `${amount} Demo Credits added successfully.\nNew balance: ${balanceAfter}`
    );
  };


  // =========================
  // RESET BALANCE
  // =========================

  const resetBalance = (
    username
  ) => {
    const admin =
      subAdmins.find(
        (item) =>
          item.username ===
          username
      );

    if (!admin) {
      alert(
        "Sub Admin not found."
      );
      return;
    }

    const currentBalance =
      Number(
        admin.balance || 0
      );

    if (currentBalance === 0) {
      alert(
        "Balance is already 0."
      );
      return;
    }

    const confirmed =
      window.confirm(
        `Set ${username}'s balance to 0?\n\nCurrent balance: ${currentBalance} Credits`
      );

    if (!confirmed) {
      return;
    }

    const updated =
      subAdmins.map((item) => {
        if (
          item.username !==
          username
        ) {
          return item;
        }

        return {
          ...item,
          balance: 0,
        };
      });

    localStorage.setItem(
      "subAdmins",
      JSON.stringify(updated)
    );

    setSubAdmins(updated);

    const updatedAdmin =
      updated.find(
        (item) =>
          item.username ===
          username
      );

    setSelectedAdmin(
      updatedAdmin || null
    );


    // Transaction

    const transactions =
      JSON.parse(
        localStorage.getItem(
          "transactions"
        )
      ) || [];

    transactions.unshift({
      id: Date.now(),

      username,

      certificateNo: "-",

      amount: 0,

      type:
        "ADMIN_BALANCE_RESET",

      balanceAfter: 0,

      previousBalance:
        currentBalance,

      date:
        new Date().toISOString(),
    });

    localStorage.setItem(
      "transactions",
      JSON.stringify(
        transactions
      )
    );

    window.dispatchEvent(
      new Event("subAdminsUpdated")
    );

    alert(
      `${username}'s balance is now 0 Credits.`
    );
  };


  // =========================
  // VIEW ADMIN DETAILS
  // =========================

  const viewAdmin = (admin) => {
    setSelectedAdmin(admin);
  };


  // =========================
  // RENDER
  // =========================

  return (
    <div className="panel">

      <h2>
        👥 Sub Admins
      </h2>


      {subAdmins.length === 0 ? (

        <p>
          No sub admins created yet.
        </p>

      ) : (

        <div className="table-wrapper">

          <table className="card-table">

            <thead>

              <tr>

                <th>
                  Full Name
                </th>

                <th>
                  Username
                </th>

                <th>
                  Rate/Card
                </th>

                <th>
                  Balance
                </th>

                <th>
                  Total Cards
                </th>

                <th>
                  Status
                </th>

                <th>
                  Actions
                </th>

              </tr>

            </thead>


            <tbody>

              {subAdmins.map(
                (admin) => (

                  <tr
                    key={
                      admin.id
                    }
                  >

                    {/* NAME */}

                    <td>
                      {
                        admin.fullName ||
                        admin.name ||
                        admin.username
                      }
                    </td>


                    {/* USERNAME */}

                    <td>
                      {
                        admin.username
                      }
                    </td>


                    {/* RATE */}

                    <td>

                      {editingId ===
                      admin.id ? (

                        <input
                          type="number"
                          min="0"
                          step="1"
                          defaultValue={
                            admin.ratePerCard ||
                            0
                          }
                          onBlur={(e) =>
                            updateRate(
                              admin.id,
                              e.target.value
                            )
                          }
                          onKeyDown={(e) => {

                            if (
                              e.key ===
                              "Enter"
                            ) {

                              updateRate(
                                admin.id,
                                e.target.value
                              );

                            }

                            if (
                              e.key ===
                              "Escape"
                            ) {

                              setEditingId(
                                null
                              );

                            }

                          }}
                          autoFocus
                          style={{
                            width:
                              "90px",
                            padding:
                              "7px",
                            border:
                              "1px solid #ccc",
                            borderRadius:
                              "6px",
                          }}
                        />

                      ) : (

                        <span
                          onClick={() =>
                            setEditingId(
                              admin.id
                            )
                          }
                          style={{
                            cursor:
                              "pointer",
                            fontWeight:
                              "700",
                          }}
                          title="Click to edit rate"
                        >

                          {
                            admin.ratePerCard ||
                            0
                          }

                          {" "}Credits

                        </span>

                      )}

                    </td>


                    {/* BALANCE */}

                    <td>

                      <strong>

                        {
                          Number(
                            admin.balance ||
                            0
                          )
                        }

                      </strong>

                      {" "}Credits

                    </td>


                    {/* TOTAL CARDS */}

                    <td>

                      {
                        admin.totalCards ||
                        0
                      }

                    </td>


                    {/* STATUS */}

                    <td>

                      {admin.enabled !==
                      false
                        ? "✅ Active"
                        : "❌ Disabled"}

                    </td>


                    {/* ACTIONS */}

                    <td className="actions">


                      {/* VIEW */}

                      <button
                        className="view-btn"
                        onClick={() =>
                          viewAdmin(
                            admin
                          )
                        }
                      >
                        View
                      </button>


                      {/* ADD CREDITS */}

                      <button
                        className="balance-btn"
                        onClick={() =>
                          addDemoCredits(
                            admin.username
                          )
                        }
                      >
                        + Add Credits
                      </button>


                      {/* RESET */}

                      <button
                        className="balance-reset-btn"
                        onClick={() =>
                          resetBalance(
                            admin.username
                          )
                        }
                      >
                        Set 0
                      </button>


                      {/* ENABLE/DISABLE */}

                      <button
                        onClick={() =>
                          toggleEnable(
                            admin.id
                          )
                        }
                      >
                        {
                          admin.enabled !==
                          false
                            ? "Disable"
                            : "Enable"
                        }
                      </button>


                      {/* DELETE */}

                      <button
                        className="delete-btn"
                        onClick={() =>
                          deleteAdmin(
                            admin.id
                          )
                        }
                      >
                        Delete
                      </button>

                    </td>

                  </tr>

                )
              )}

            </tbody>

          </table>

        </div>

      )}


      {/* =========================
          ADMIN DETAILS
      ========================= */}

      {selectedAdmin && (

        <div
          style={{
            marginTop: "25px",
            padding: "25px",
            borderRadius: "12px",
            background: "#f7f8fa",
            border:
              "1px solid #e1e4e8",
          }}
        >

          <div
            style={{
              display: "flex",
              justifyContent:
                "space-between",
              alignItems: "center",
              marginBottom: "20px",
            }}
          >

            <div>

              <h3
                style={{
                  margin:
                    "0 0 5px",
                }}
              >
                {selectedAdmin.fullName ||
                  selectedAdmin.name ||
                  selectedAdmin.username}
              </h3>

              <span
                style={{
                  color:
                    "#666",
                }}
              >
                @
                {
                  selectedAdmin.username
                }
              </span>

            </div>


            <button
              onClick={() =>
                setSelectedAdmin(
                  null
                )
              }
            >
              ✕ Close
            </button>

          </div>


          <div
            style={{
              display:
                "grid",

              gridTemplateColumns:
                "repeat(4, 1fr)",

              gap: "15px",
            }}
          >

            <div className="stat-box">

              <span>
                Rate / Card
              </span>

              <strong>
                {
                  selectedAdmin.ratePerCard ||
                  0
                }{" "}
                Credits
              </strong>

            </div>


            <div className="stat-box">

              <span>
                Current Balance
              </span>

              <strong>
                {
                  Number(
                    selectedAdmin.balance ||
                    0
                  )
                }{" "}
                Credits
              </strong>

            </div>


            <div className="stat-box">

              <span>
                Total Cards
              </span>

              <strong>
                {
                  selectedAdmin.totalCards ||
                  0
                }
              </strong>

            </div>


            <div className="stat-box">

              <span>
                Total Earned
              </span>

              <strong>
                {
                  Number(
                    selectedAdmin.totalEarned ||
                    0
                  )
                }{" "}
                Credits
              </strong>

            </div>

          </div>


          <div
            style={{
              marginTop:
                "15px",

              fontSize:
                "14px",

              color:
                "#666",
            }}
          >

            Status:{" "}

            {selectedAdmin.enabled !==
            false
              ? "Active"
              : "Disabled"}

          </div>

        </div>

      )}

    </div>
  );
}