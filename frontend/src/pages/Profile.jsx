
import { useState, useEffect } from "react";
import "./Profile.css";

const API_URL = "http://localhost:3001/api";

export default function Profile({ currentUser, token, onUserUpdate }) {
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [message, setMessage] = useState("");
  const [error, setError] = useState(false);

  // Change password states
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordSaving, setPasswordSaving] = useState(false);
  const [passwordMessage, setPasswordMessage] = useState("");
  const [passwordError, setPasswordError] = useState(false);

  useEffect(() => {
    async function loadProfile() {
      if (!token) {
        setMessage("Kirjaudu sisään nähdäksesi profiilisi.");
        setError(true);
        setLoading(false);
        return;
      }

      try {
        const response = await fetch(`${API_URL}/auth/me`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error || "Profiilin hakeminen epäonnistui.");
        }

        setName(data.user.name || "");
        onUserUpdate?.(data.user);
      } catch (err) {
        setMessage(err.message);
        setError(true);
      } finally {
        setLoading(false);
      }
    }

    loadProfile();
  }, [token]);

  // Save profile
  async function handleSave(e) {
    e.preventDefault();

    if (!currentUser?.id || !token) {
      setMessage("Kirjaudu sisään ennen tallentamista.");
      setError(true);
      return;
    }

    setSaving(true);
    setMessage("");
    setError(false);

    try {
      const response = await fetch(`${API_URL}/users/${currentUser.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ name }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Tallennus epäonnistui.");
      }

      onUserUpdate?.(data.user);
      setMessage("Profiilisi on tallennettu onnistuneesti!");
    } catch (err) {
      setMessage(err.message || "Tallennus epäonnistui.");
      setError(true);
    } finally {
      setSaving(false);
    }
  }

  // Change password
  async function handleChangePassword(e) {
    e.preventDefault();

    setPasswordMessage("");
    setPasswordError(false);

    if (newPassword.length < 8) {
      setPasswordMessage("Uuden salasanan pitää olla vähintään 8 merkkiä.");
      setPasswordError(true);
      return;
    }

    if (newPassword !== confirmPassword) {
      setPasswordMessage("Uudet salasanat eivät täsmää.");
      setPasswordError(true);
      return;
    }

    setPasswordSaving(true);

    try {
      const response = await fetch(`${API_URL}/auth/change-password`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          currentPassword,
          newPassword,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Salasanan vaihtaminen epäonnistui.");
      }

      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");

      setPasswordMessage("Salasana vaihdettu onnistuneesti!");
    } catch (err) {
      setPasswordMessage(err.message);
      setPasswordError(true);
    } finally {
      setPasswordSaving(false);
    }
  }

  if (loading) {
    return (
      <main className="page profile-page">
        <div className="profile-loading">Ladataan profiiliasi...</div>
      </main>
    );
  }

  const initial = (name || currentUser?.name || "J")
    .trim()
    .charAt(0)
    .toUpperCase();

  return (
    <main className="page profile-page">
      <div className="profile-container">

        <header className="profile-heading">
          <h1>Oma profiili</h1>
        </header>

        <section className="profile-card">

          <div className="profile-cover">
            <span>💜</span>
          </div>

          <div className="profile-user">
            <div className="profile-avatar">{initial}</div>

            <div className="profile-user-info">
              <h2>{name || "Uusi käyttäjä"}</h2>
              <p>{currentUser?.email || "JoinUP-käyttäjä"}</p>
            </div>

            <span className="profile-status">● Aktiivinen</span>
          </div>

          {/* Personal information */}
          <form className="profile-form" onSubmit={handleSave}>

            <div className="profile-section-title">
              <h3>Henkilötiedot</h3>
            </div>

            <div className="profile-field">
              <label htmlFor="profile-name">Nimi</label>
              <input
                id="profile-name"
                type="text"
                placeholder="Kirjoita nimesi"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>

            <div className="profile-field">
              <label htmlFor="profile-email">Sähköposti</label>
              <input
                id="profile-email"
                type="email"
                value={currentUser?.email || ""}
                disabled
              />
              <small>Sähköpostia ei voi muuttaa tällä sivulla.</small>
            </div>

            {message && (
              <div
                className={`profile-message ${
                  error
                    ? "profile-message-error"
                    : "profile-message-success"
                }`}
                role="status"
              >
                {message}
              </div>
            )}

            <div className="profile-actions">
              <button type="submit" disabled={saving}>
                {saving ? "Tallennetaan..." : "Tallenna muutokset"}
              </button>
            </div>

          </form>

          {/* Change password */}
          <form
            className="profile-form password-section"
            onSubmit={handleChangePassword}
          >
            <div className="profile-section-title">
              <h3>Vaihda salasana</h3>
              <p>Voit vaihtaa tilisi salasanan täällä.</p>
            </div>

            <div className="profile-field">
              <label htmlFor="current-password">
                Nykyinen salasana
              </label>
              <input
                id="current-password"
                type="password"
                placeholder="Kirjoita nykyinen salasana"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                autoComplete="current-password"
                required
              />
            </div>

            <div className="profile-field">
              <label htmlFor="new-password">
                Uusi salasana
              </label>
              <input
                id="new-password"
                type="password"
                placeholder="Kirjoita uusi salasana"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                autoComplete="new-password"
                minLength={8}
                required
              />
              <small>Vähintään 8 merkkiä.</small>
            </div>

            <div className="profile-field">
              <label htmlFor="confirm-password">
                Vahvista uusi salasana
              </label>
              <input
                id="confirm-password"
                type="password"
                placeholder="Kirjoita uusi salasana uudelleen"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                autoComplete="new-password"
                required
              />
            </div>

            {passwordMessage && (
              <div
                className={`profile-message ${
                  passwordError
                    ? "profile-message-error"
                    : "profile-message-success"
                }`}
                role="status"
                aria-live="polite"
              >
                {passwordMessage}
              </div>
            )}

            <div className="profile-actions">
              <button type="submit" disabled={passwordSaving}>
                {passwordSaving
                  ? "Vaihdetaan..."
                  : "Vaihda salasana"}
              </button>
            </div>

          </form>

        </section>
      </div>
    </main>
  );
}
