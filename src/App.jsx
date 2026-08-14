import { useEffect, useState } from "react";
import CardPreview from "./components/CardPreview";
import CardBack from "./components/CardBack";
import Login from "./pages/Login";
import CreateSubAdmin from "./pages/CreateSubAdmin";
import SubAdminsList from "./pages/SubAdminsList";
import VerifyCard from "./pages/VerifyCard"; // ✅ যোগ করুন
import html2canvas from "html2canvas";
import jsPDF from "jspdf";
import "./App.css";

function App() {
  const currentUser = JSON.parse(
    localStorage.getItem("currentUser")
  );

  // ✅ Verify পেজ চেক করুন
  if (window.location.pathname === "/verify") {
    return <VerifyCard />;
  }

  return currentUser ? (
    <Dashboard currentUser={currentUser} />
  ) : (
    <Login />
  );
}

function Dashboard({ currentUser }) {
  const isSuperAdmin =
    currentUser.role === "SUPER_ADMIN";


  // =========================
  // CARDS
  // =========================

  const [cards, setCards] = useState(() => {
    const saved =
      localStorage.getItem("demoCards");

    return saved
      ? JSON.parse(saved)
      : [];
  });

  const [search, setSearch] =
    useState("");

  const [selectedCard, setSelectedCard] =
    useState(null);


  // =========================
  // FORM
  // =========================

  const [form, setForm] = useState({
    name: "",
    idNo: "",
    company: "",
    issuedOn: "",
    validUntil: "",
    trainingLocation: "",
    type: "",
    model: "",
    trainer: "",
    photo: "",
    balance: "",
  });


  // =========================
  // SUB ADMINS
  // =========================

  const [subAdmins, setSubAdmins] =
    useState(() => {
      const saved =
        localStorage.getItem("subAdmins");

      return saved
        ? JSON.parse(saved)
        : [];
    });


  // =========================
  // NAVIGATION
  // =========================

  const [activeMenu, setActiveMenu] =
    useState("dashboard");


  // =========================
  // SAVE CARDS
  // =========================

  useEffect(() => {
    localStorage.setItem(
      "demoCards",
      JSON.stringify(cards)
    );
  }, [cards]);


  // =========================
  // SAVE SUB ADMINS
  // =========================

  useEffect(() => {
    localStorage.setItem(
      "subAdmins",
      JSON.stringify(subAdmins)
    );
  }, [subAdmins]);


  // =========================
  // FORM CHANGE
  // =========================

  const change = (
    field,
    value
  ) => {
    setForm((prev) => ({
      ...prev,
      [field]: value,
    }));
  };


  // =========================
  // NEXT CERTIFICATE NUMBER
  // =========================

  const getNextCertificateNumber = () => {
    let highest = 0;

    cards.forEach((card) => {
      const match = String(
        card.certificateNo || ""
      ).match(/-(\d{6})-EN$/);

      if (match) {
        highest = Math.max(
          highest,
          Number(match[1])
        );
      }
    });

    return highest + 1;
  };


  // =========================
  // CREATE CARD
  // =========================

  const createCard = () => {
    if (!form.name || !form.idNo) {
      alert(
        "Name and ID/Iqama Number are required"
      );

      return;
    }


    const number =
      getNextCertificateNumber();


    const certificateNo =
      `148-2026-${String(
        number
      ).padStart(6, "0")}-EN`;


    let rate = 0;


    if (!isSuperAdmin) {
      const adminData =
        subAdmins.find(
          (a) =>
            a.username ===
            currentUser.username
        );

      rate = Number(
        adminData?.ratePerCard || 0
      );
    }


    const newCard = {
      ...form,

      balance: form.balance
        ? parseFloat(form.balance)
        : 0,

      issuanceNo: "1",

      certificateNo,

      createdAt:
        new Date().toISOString(),

      createdBy:
        currentUser.username,

      createdByRole:
        currentUser.role,

      ownerUsername:
        currentUser.username,
    };


    setCards((prev) => [
      ...prev,
      newCard,
    ]);


    // =========================
    // SUB ADMIN BALANCE
    // =========================

    if (
      !isSuperAdmin &&
      rate > 0
    ) {
      const updatedAdmins =
        subAdmins.map((admin) => {

          if (
            admin.username ===
            currentUser.username
          ) {

            const newBalance =
              Number(
                admin.balance || 0
              ) + rate;


            const newTotal =
              Number(
                admin.totalEarned || 0
              ) + rate;


            return {
              ...admin,

              balance:
                newBalance,

              totalEarned:
                newTotal,

              totalCards:
                Number(
                  admin.totalCards || 0
                ) + 1,
            };
          }


          return admin;
        });


      setSubAdmins(
        updatedAdmins
      );


      localStorage.setItem(
        "subAdmins",
        JSON.stringify(
          updatedAdmins
        )
      );
    }


    // =========================
    // TRANSACTION
    // =========================

    const transactions =
      JSON.parse(
        localStorage.getItem(
          "transactions"
        )
      ) || [];


    const currentAdmin =
      subAdmins.find(
        (a) =>
          a.username ===
          currentUser.username
      );


    const currentBalanceAfter =
      isSuperAdmin
        ? 0
        : Number(
            currentAdmin?.balance || 0
          ) + rate;


    transactions.push({
      id:
        Date.now(),

      username:
        currentUser.username,

      certificateNo,

      amount:
        rate,

      type:
        "CARD_CREATED",

      balanceAfter:
        currentBalanceAfter,

      date:
        new Date().toISOString(),
    });


    localStorage.setItem(
      "transactions",
      JSON.stringify(
        transactions
      )
    );


    setSelectedCard(
      newCard
    );


    // =========================
    // RESET FORM
    // =========================

    setForm({
      name: "",
      idNo: "",
      company: "",
      issuedOn: "",
      validUntil: "",
      trainingLocation: "",
      type: "",
      model: "",
      trainer: "",
      photo: "",
      balance: "",
    });
  };


  // =========================
  // DELETE CARD
  // =========================

  const deleteCard = (
    certificateNo
  ) => {

    if (
      !window.confirm(
        "Are you sure you want to delete this card?"
      )
    ) {
      return;
    }


    const updated =
      cards.filter(
        (card) =>
          card.certificateNo !==
          certificateNo
      );


    setCards(updated);


    if (
      selectedCard &&
      selectedCard.certificateNo ===
        certificateNo
    ) {
      setSelectedCard(null);
    }
  };


  // =========================
  // SEARCH
  // =========================

  const results =
    cards.filter((card) =>
      String(card.idNo || "")
        .toLowerCase()
        .includes(
          search.toLowerCase()
        )
    );


  // ======================================================
  // IMPORTANT:
  // SUPER ADMIN = ALL CARDS
  // SUB ADMIN = ONLY OWN CARDS
  // ======================================================

  const visibleCards =
    isSuperAdmin
      ? cards
      : cards.filter(
          (card) =>
            card.ownerUsername ===
            currentUser.username
        );


  const visibleResults =
    isSuperAdmin
      ? results
      : results.filter(
          (card) =>
            card.ownerUsername ===
            currentUser.username
        );


  // =========================
  // ADD BALANCE TO CARD
  // =========================

  const addBalance = (
    certificateNo,
    amount
  ) => {

    const cardToUpdate =
      visibleCards.find(
        (card) =>
          card.certificateNo ===
          certificateNo
      );


    if (!cardToUpdate) {
      alert(
        "You do not have permission to modify this card."
      );

      return;
    }


    const updated =
      cards.map((card) => {

        if (
          card.certificateNo ===
          certificateNo
        ) {

          const newBalance =
            Number(
              card.balance || 0
            ) + amount;


          return {
            ...card,
            balance:
              newBalance,
          };
        }


        return card;
      });


    setCards(updated);


    if (
      selectedCard &&
      selectedCard.certificateNo ===
        certificateNo
    ) {

      const updatedCard =
        updated.find(
          (card) =>
            card.certificateNo ===
            certificateNo
        );


      setSelectedCard(
        updatedCard
      );
    }
  };


  // =========================
  // PDF DOWNLOAD
  // =========================

  const downloadPDF = async (
    card
  ) => {

    setSelectedCard(card);


    await new Promise(
      (resolve) =>
        setTimeout(resolve, 600)
    );


    const frontElement =
      document.getElementById(
        "pdf-front"
      );


    const backElement =
      document.getElementById(
        "pdf-back"
      );


    if (
      !frontElement ||
      !backElement
    ) {

      alert(
        "PDF preview is not ready."
      );

      return;
    }


    try {

      const frontCanvas =
        await html2canvas(
          frontElement,
          {
            scale: 3,
            useCORS: true,
            backgroundColor:
              "#ffffff",
            logging: false,
          }
        );


      const backCanvas =
        await html2canvas(
          backElement,
          {
            scale: 3,
            useCORS: true,
            backgroundColor:
              "#ffffff",
            logging: false,
          }
        );


      const frontImage =
        frontCanvas.toDataURL(
          "image/png"
        );


      const backImage =
        backCanvas.toDataURL(
          "image/png"
        );


      const pdf =
        new jsPDF({
          orientation:
            "portrait",

          unit:
            "mm",

          format:
            "a4",
        });


      // Standard card size
      const cardWidth =
        85.6;


      const cardHeight =
        54;


      const pageWidth =
        pdf.internal.pageSize.getWidth();


      const x =
        (
          pageWidth -
          cardWidth
        ) / 2;


      const frontY =
        25;


      const gap =
        12;


      const backY =
        frontY +
        cardHeight +
        gap;


      // FRONT
      pdf.addImage(
        frontImage,
        "PNG",
        x,
        frontY,
        cardWidth,
        cardHeight
      );


      // BACK
      pdf.addImage(
        backImage,
        "PNG",
        x,
        backY,
        cardWidth,
        cardHeight
      );


      pdf.save(
        `Card_${card.certificateNo}.pdf`
      );

    } catch (error) {

      console.error(
        "PDF download error:",
        error
      );


      alert(
        "PDF download failed. Please try again."
      );
    }
  };


  // =========================
  // LOGOUT
  // =========================

  const logout = () => {

    localStorage.removeItem(
      "currentUser"
    );


    window.location.reload();
  };


  // =========================
  // RENDER CONTENT
  // =========================

  const renderContent = () => {

    switch (activeMenu) {


      // ==========================================
      // DASHBOARD
      // ==========================================

      case "dashboard":

        return (
          <>

            <div className="stats">


              {/* TOTAL CARDS */}

              <div className="stat-box">

                <span>
                  {
                    isSuperAdmin
                      ? "Total Cards"
                      : "My Cards"
                  }
                </span>


                <strong>
                  {
                    visibleCards.length
                  }
                </strong>

              </div>


              {/* SEARCH RESULTS */}

              <div className="stat-box">

                <span>
                  Search Results
                </span>


                <strong>
                  {
                    visibleResults.length
                  }
                </strong>

              </div>


              {/* SUB ADMIN MY CARDS */}

              {!isSuperAdmin && (
                <div className="stat-box">

                  <span>
                    My Cards
                  </span>


                  <strong>
                    {
                      visibleCards.length
                    }
                  </strong>

                </div>
              )}


              {/* SUB ADMIN BALANCE */}

              {!isSuperAdmin && (
                <div className="stat-box">

                  <span>
                    Balance (Credits)
                  </span>


                  <strong>

                    {
                      subAdmins.find(
                        (a) =>
                          a.username ===
                          currentUser.username
                      )?.balance || 0
                    }

                    {" SAR"}

                  </strong>

                </div>
              )}


              {/* SUPER ADMIN USERS */}

              {isSuperAdmin && (
                <div className="stat-box">

                  <span>
                    Total Sub Admins
                  </span>


                  <strong>
                    {
                      subAdmins.length
                    }
                  </strong>

                </div>
              )}

            </div>


            {/* ACTION BUTTONS */}

            <div className="action-grid">

              <button
                className="action-btn primary"
                onClick={() =>
                  setActiveMenu(
                    "createCard"
                  )
                }
              >
                <i className="fas fa-plus"></i>
                {" "}Create Card
              </button>


              <button
                className="action-btn secondary"
                onClick={() =>
                  setActiveMenu(
                    "search"
                  )
                }
              >
                <i className="fas fa-search"></i>
                {" "}Search
              </button>


              <button
                className="action-btn tertiary"
                onClick={() =>
                  setActiveMenu(
                    "settings"
                  )
                }
              >
                <i className="fas fa-cog"></i>
                {" "}Settings
              </button>

            </div>


            {/* CARDS TABLE */}

            <section className="panel">

              <h2>

                📋{" "}

                {
                  isSuperAdmin
                    ? "All Demo Cards"
                    : "My Cards"
                }

              </h2>


              {visibleCards.length ===
              0 ? (

                <p className="no-cards">

                  {
                    isSuperAdmin
                      ? "No cards created yet."
                      : "You have not created any cards yet."
                  }

                </p>

              ) : (

                <div className="table-wrapper">

                  <table className="card-table">

                    <thead>

                      <tr>

                        <th>
                          Name
                        </th>

                        <th>
                          ID
                        </th>

                        <th>
                          Certificate
                        </th>

                        <th>
                          Balance (SAR)
                        </th>

                        <th>
                          Created By
                        </th>

                        <th>
                          Actions
                        </th>

                      </tr>

                    </thead>


                    <tbody>

                      {visibleCards.map(
                        (card) => (

                          <tr
                            key={
                              card.certificateNo
                            }
                          >

                            <td>

                              <strong>
                                {card.name}
                              </strong>

                            </td>


                            <td>
                              {card.idNo}
                            </td>


                            <td>
                              {
                                card.certificateNo
                              }
                            </td>


                            <td>

                              {
                                card.balance ??
                                0
                              }{" "}
                              SAR

                            </td>


                            <td>
                              {card.createdBy}
                            </td>


                            <td className="actions">


                              {/* VIEW */}

                              <button
                                className="view-btn"
                                onClick={() =>
                                  setSelectedCard(
                                    card
                                  )
                                }
                              >
                                View
                              </button>


                              {/* DELETE */}

                              <button
                                className="delete-btn"
                                onClick={() =>
                                  deleteCard(
                                    card.certificateNo
                                  )
                                }
                              >
                                Delete
                              </button>


                              {/* BALANCE */}

                              <button
                                className="balance-btn"
                                onClick={() => {

                                  const amount =
                                    prompt(
                                      "Enter amount to add (SAR):"
                                    );


                                  if (
                                    amount &&
                                    !isNaN(
                                      amount
                                    ) &&
                                    parseFloat(
                                      amount
                                    ) > 0
                                  ) {

                                    addBalance(
                                      card.certificateNo,
                                      parseFloat(
                                        amount
                                      )
                                    );

                                  } else {

                                    alert(
                                      "Please enter a valid positive number."
                                    );
                                  }

                                }}
                              >
                                ➕ Add Balance
                              </button>


                              {/* PDF */}

                              <button
                                className="pdf-btn"
                                onClick={() =>
                                  downloadPDF(
                                    card
                                  )
                                }
                              >

                                <i className="fas fa-file-pdf"></i>

                                {" "}PDF

                              </button>

                            </td>

                          </tr>

                        )
                      )}

                    </tbody>

                  </table>

                </div>

              )}

            </section>


            {/* ======================================
                SELECTED CARD PREVIEW
            ====================================== */}

            {selectedCard && (

              <section className="panel preview-panel">


                <div className="preview-header">

                  <div>

                    <h2>
                      👁️ Demo Card Preview
                    </h2>


                    <p>
                      {
                        selectedCard.certificateNo
                      }
                    </p>

                  </div>


                  <div className="preview-actions">

                    <button
                      className="pdf-btn"
                      onClick={() =>
                        downloadPDF(
                          selectedCard
                        )
                      }
                    >

                      <i className="fas fa-file-pdf"></i>

                      {" "}Download PDF

                    </button>


                    <button
                      className="close-btn"
                      onClick={() =>
                        setSelectedCard(
                          null
                        )
                      }
                    >
                      ✕
                    </button>

                  </div>

                </div>


                {/* HIDDEN PDF AREA */}

                <div className="pdf-render-area">

                  <div id="pdf-front">

                    <CardPreview
                      card={
                        selectedCard
                      }
                    />

                  </div>


                  <div id="pdf-back">

                    <CardBack
                      card={
                        selectedCard
                      }
                    />

                  </div>

                </div>


                {/* SCREEN PREVIEW */}

                <div className="screen-pdf-preview">

                  <div className="screen-a4-page">


                    {/* FRONT */}

                    <div className="screen-card-slot">

                      <div className="screen-card-scale">

                        <CardPreview
                          card={
                            selectedCard
                          }
                        />

                      </div>

                    </div>


                    {/* BACK */}

                    <div className="screen-card-slot">

                      <div className="screen-card-scale">

                        <CardBack
                          card={
                            selectedCard
                          }
                        />

                      </div>

                    </div>

                  </div>

                </div>


                <div className="balance-display">

                  <h4>
                    💰 Current Balance:{" "}
                    {
                      selectedCard.balance ??
                      0
                    }{" "}
                    SAR
                  </h4>

                </div>

              </section>

            )}

          </>
        );


      // ==========================================
      // CREATE CARD
      // ==========================================

      case "createCard":

        return (

          <section className="panel">

            <h2>
              ➕ Add Demo Card
            </h2>


            <div className="form-grid">


              <input
                placeholder="Name"
                value={form.name}
                onChange={(e) =>
                  change(
                    "name",
                    e.target.value
                  )
                }
              />


              <input
                placeholder="ID / Iqama Number"
                value={form.idNo}
                onChange={(e) =>
                  change(
                    "idNo",
                    e.target.value
                  )
                }
              />


              <input
                placeholder="Company"
                value={form.company}
                onChange={(e) =>
                  change(
                    "company",
                    e.target.value
                  )
                }
              />


              <input
                type="date"
                value={
                  form.issuedOn
                }
                onChange={(e) =>
                  change(
                    "issuedOn",
                    e.target.value
                  )
                }
              />


              <input
                type="date"
                value={
                  form.validUntil
                }
                onChange={(e) =>
                  change(
                    "validUntil",
                    e.target.value
                  )
                }
              />


              <input
                placeholder="Training Location"
                value={
                  form.trainingLocation
                }
                onChange={(e) =>
                  change(
                    "trainingLocation",
                    e.target.value
                  )
                }
              />


              <input
                placeholder="Type"
                value={
                  form.type
                }
                onChange={(e) =>
                  change(
                    "type",
                    e.target.value
                  )
                }
              />


              <input
                placeholder="Model"
                value={
                  form.model
                }
                onChange={(e) =>
                  change(
                    "model",
                    e.target.value
                  )
                }
              />


              <input
                placeholder="Trainer"
                value={
                  form.trainer
                }
                onChange={(e) =>
                  change(
                    "trainer",
                    e.target.value
                  )
                }
              />


              <input
                type="number"
                placeholder="Balance (SAR)"
                value={
                  form.balance
                }
                onChange={(e) =>
                  change(
                    "balance",
                    e.target.value
                  )
                }
              />


              <label className="photo-upload">

                <i className="fas fa-camera"></i>

                {" "}Upload Photo


                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => {

                    const file =
                      e.target.files?.[0];


                    if (!file)
                      return;


                    const reader =
                      new FileReader();


                    reader.onload =
                      () => {

                        change(
                          "photo",
                          reader.result
                        );

                      };


                    reader.readAsDataURL(
                      file
                    );

                  }}
                />

              </label>

            </div>


            <button
              className="create-button"
              onClick={
                createCard
              }
            >

              <i className="fas fa-save"></i>

              {" "}Create Card with Balance

            </button>

          </section>
        );


      // ==========================================
      // SEARCH
      // ==========================================

      case "search":

        return (

          <section className="panel">

            <h2>
              🔍 Search Card
            </h2>


            <input
              className="search-box"
              placeholder="Enter Iqama / ID Number..."
              value={
                search
              }
              onChange={(e) =>
                setSearch(
                  e.target.value
                )
              }
            />


            {search && (

              <div className="search-results">


                {visibleResults.length ===
                0 ? (

                  <p className="no-results">

                    No card found.

                  </p>

                ) : (

                  visibleResults.map(
                    (card) => (

                      <div
                        className="result-row"
                        key={
                          card.certificateNo
                        }
                      >

                        <div>

                          <strong>
                            {card.name}
                          </strong>


                          <small>
                            ID:{" "}
                            {card.idNo}
                          </small>


                          <small>
                            Certificate:{" "}
                            {
                              card.certificateNo
                            }
                          </small>

                        </div>


                        <button
                          className="view-btn"
                          onClick={() =>
                            setSelectedCard(
                              card
                            )
                          }
                        >
                          View
                        </button>

                      </div>

                    )
                  )

                )}

              </div>

            )}

          </section>
        );


      // ==========================================
      // SUB ADMINS
      // ==========================================

      case "subAdmins":

        return isSuperAdmin ? (
          <SubAdminsList />
        ) : (
          <p>
            Access Denied
          </p>
        );


      // ==========================================
      // CREATE SUB ADMIN
      // ==========================================

      case "createSubAdmin":

        return isSuperAdmin ? (
          <CreateSubAdmin />
        ) : (
          <p>
            Access Denied
          </p>
        );


      // ==========================================
      // TRANSACTIONS
      // ==========================================

      case "transactions":

        return (
          <Transactions
            isSuperAdmin={
              isSuperAdmin
            }
            currentUser={
              currentUser
            }
          />
        );


      // ==========================================
      // BALANCE
      // ==========================================

      case "balance":

        return (
          <Balance
            currentUser={
              currentUser
            }
          />
        );


      // ==========================================
      // SETTINGS
      // ==========================================

      case "settings":

        return (

          <section className="panel">

            <h2>
              ⚙ Settings
            </h2>


            <p>
              Settings panel is ready.
            </p>

          </section>

        );


      default:

        return (
          <div>
            Page not found
          </div>
        );
    }
  };


  // =========================
  // SIDEBAR
  // =========================

  return (

    <div className="app-container">

      <aside className="sidebar">


        <div className="sidebar-brand">

          <i className="fas fa-id-card"></i>

          <span>
            CardStudio
          </span>

        </div>


        <div className="user-profile">

          <div className="avatar">

            {
              currentUser.username
                .charAt(0)
                .toUpperCase()
            }

          </div>


          <div className="user-info">

            <h4>
              {
                currentUser.username
              }
            </h4>


            <span className="role-badge">

              {
                isSuperAdmin
                  ? "Super Admin"
                  : "Sub Admin"
              }

            </span>

          </div>

        </div>


        <nav className="sidebar-nav">

          <ul>


            <li
              className={
                activeMenu ===
                "dashboard"
                  ? "active"
                  : ""
              }
              onClick={() =>
                setActiveMenu(
                  "dashboard"
                )
              }
            >

              <i className="fas fa-th-large"></i>

              {" "}Dashboard

            </li>


            <li
              className={
                activeMenu ===
                "createCard"
                  ? "active"
                  : ""
              }
              onClick={() =>
                setActiveMenu(
                  "createCard"
                )
              }
            >

              <i className="fas fa-plus-circle"></i>

              {" "}Create Card

            </li>


            <li
              className={
                activeMenu ===
                "search"
                  ? "active"
                  : ""
              }
              onClick={() =>
                setActiveMenu(
                  "search"
                )
              }
            >

              <i className="fas fa-search"></i>

              {" "}Search

            </li>


            <li
              className={
                activeMenu ===
                "balance"
                  ? "active"
                  : ""
              }
              onClick={() =>
                setActiveMenu(
                  "balance"
                )
              }
            >

              <i className="fas fa-coins"></i>

              {" "}Balance / Credits

            </li>


            <li
              className={
                activeMenu ===
                "transactions"
                  ? "active"
                  : ""
              }
              onClick={() =>
                setActiveMenu(
                  "transactions"
                )
              }
            >

              <i className="fas fa-history"></i>

              {" "}Transactions

            </li>


            {isSuperAdmin && (
              <>

                <li
                  className={
                    activeMenu ===
                    "subAdmins"
                      ? "active"
                      : ""
                  }
                  onClick={() =>
                    setActiveMenu(
                      "subAdmins"
                    )
                  }
                >

                  <i className="fas fa-users"></i>

                  {" "}Sub Admins

                </li>


                <li
                  className={
                    activeMenu ===
                    "createSubAdmin"
                      ? "active"
                      : ""
                  }
                  onClick={() =>
                    setActiveMenu(
                      "createSubAdmin"
                    )
                  }
                >

                  <i className="fas fa-user-plus"></i>

                  {" "}Create Sub Admin

                </li>

              </>
            )}


            <li
              className={
                activeMenu ===
                "settings"
                  ? "active"
                  : ""
              }
              onClick={() =>
                setActiveMenu(
                  "settings"
                )
              }
            >

              <i className="fas fa-cog"></i>

              {" "}Settings

            </li>

          </ul>

        </nav>


        <div className="sidebar-footer">

          <button
            className="logout-btn"
            onClick={
              logout
            }
          >

            <i className="fas fa-sign-out-alt"></i>

            {" "}Logout

          </button>

        </div>

      </aside>


      <main className="main-content">


        <header className="topbar">

          <h1>

            {
              activeMenu ===
              "dashboard"

                ? "Dashboard"

                : activeMenu ===
                  "createCard"

                ? "Create Card"

                : activeMenu ===
                  "search"

                ? "Search"

                : activeMenu ===
                  "subAdmins"

                ? "Sub Admins"

                : activeMenu ===
                  "createSubAdmin"

                ? "Create Sub Admin"

                : activeMenu ===
                  "transactions"

                ? "Transactions"

                : activeMenu ===
                  "balance"

                ? "Balance / Credits"

                : "Settings"
            }

          </h1>


          <div className="topbar-actions">

            <span className="greeting">

              Welcome,{" "}

              {
                currentUser.username
              }

            </span>

          </div>

        </header>


        {renderContent()}

      </main>

    </div>
  );
}


// ==================================================
// TRANSACTIONS
// ==================================================

function Transactions({
  isSuperAdmin,
  currentUser,
}) {

  const [transactions] =
    useState(() => {

      return (
        JSON.parse(
          localStorage.getItem(
            "transactions"
          )
        ) || []
      );

    });


  const visibleTransactions =
    isSuperAdmin

      ? transactions

      : transactions.filter(
          (tx) =>
            tx.username ===
            currentUser.username
        );


  return (

    <section className="panel">

      <h2>

        📜{" "}

        {
          isSuperAdmin
            ? "All Transactions"
            : "My Transactions"
        }

      </h2>


      {visibleTransactions.length ===
      0 ? (

        <p>
          No transactions yet.
        </p>

      ) : (

        <div className="table-wrapper">

          <table className="card-table">

            <thead>

              <tr>

                <th>
                  User
                </th>

                <th>
                  Certificate
                </th>

                <th>
                  Amount
                </th>

                <th>
                  Type
                </th>

                <th>
                  Balance After
                </th>

                <th>
                  Date
                </th>

              </tr>

            </thead>


            <tbody>

              {
                visibleTransactions.map(
                  (tx) => (

                    <tr
                      key={
                        tx.id
                      }
                    >

                      <td>
                        {
                          tx.username
                        }
                      </td>


                      <td>
                        {
                          tx.certificateNo
                        }
                      </td>


                      <td>
                        {
                          tx.amount
                        }{" "}
                        SAR
                      </td>


                      <td>
                        {
                          tx.type
                        }
                      </td>


                      <td>
                        {
                          tx.balanceAfter
                        }{" "}
                        SAR
                      </td>


                      <td>
                        {
                          new Date(
                            tx.date
                          ).toLocaleString()
                        }
                      </td>

                    </tr>

                  )
                )
              }

            </tbody>

          </table>

        </div>

      )}

    </section>
  );
}


// ==================================================
// BALANCE
// ==================================================

function Balance({
  currentUser,
}) {

  const [subAdmins] =
    useState(() => {

      return (
        JSON.parse(
          localStorage.getItem(
            "subAdmins"
          )
        ) || []
      );

    });


  const myData =
    subAdmins.find(
      (a) =>
        a.username ===
        currentUser.username
    );


  return (

    <section className="panel">

      <h2>
        💰 My Balance / Credits
      </h2>


      {myData ? (

        <div
          style={{
            display:
              "grid",

            gridTemplateColumns:
              "1fr 1fr",

            gap:
              "20px",

            marginTop:
              "20px",
          }}
        >


          <div className="stat-box">

            <span>
              Rate Per Card
            </span>


            <strong>

              {
                myData.ratePerCard ||
                0
              }{" "}
              SAR

            </strong>

          </div>


          <div className="stat-box">

            <span>
              Total Cards
            </span>


            <strong>

              {
                myData.totalCards ||
                0
              }

            </strong>

          </div>


          <div className="stat-box">

            <span>
              Current Balance
            </span>


            <strong>

              {
                myData.balance ||
                0
              }{" "}
              SAR

            </strong>

          </div>


          <div className="stat-box">

            <span>
              Total Earned
            </span>


            <strong>

              {
                myData.totalEarned ||
                0
              }{" "}
              SAR

            </strong>

          </div>

        </div>

      ) : (

        <p>
          No balance data found.
        </p>

      )}

    </section>
  );
}


export default App;