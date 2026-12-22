
import './SettingsView.css'
import { Moon, Sun, LogOut, User, Sparkles } from 'lucide-react'

export default function SettingsView({
  theme,
  onToggleTheme,
  onLogout,
  profile,
}) {
  return (
    <div className="settings-page">
      <div className="settings-header">
        <h1>Settings <Sparkles size={23} /></h1>
        <p>Manage your A♥B Vibe experience.</p>
      </div>

      <section className="settings-section">
        <h3>Appearance</h3>

        <div className="settings-item">
          <div className="settings-item-info">
            {theme === 'dark' ? <Moon size={20} /> : <Sun size={20} />}
            <div>
              <strong>Theme</strong>
              <p>Switch between light and dark mode.</p>
            </div>
          </div>

          <button
            type="button"
            className="settings-action"
            onClick={onToggleTheme}
          >
            {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
            <span>{theme === 'dark' ? 'Switch to Light' : 'Switch to Dark'}</span>
          </button>
        </div>
      </section>

      <section className="settings-section">
        <h3>Account</h3>

        <div className="settings-item">
          <div className="settings-item-info">
            <User size={20} />
            <div>
              <strong>{profile?.full_name || profile?.username || 'Your account'}</strong>
              <p>{profile?.email || 'Account information'}</p>
            </div>
          </div>
        </div>
      </section>

      <section className="settings-section">
        <h3>Session</h3>

        <div className="settings-item">
          <div className="settings-item-info">
            <LogOut size={20} />
            <div>
              <strong>Log out</strong>
              <p>Sign out of your A♥B Vibe account.</p>
            </div>
          </div>

          <button
            type="button"
            className="settings-action danger"
            onClick={onLogout}
          >
            <LogOut size={16} />
            <span>Log out</span>
          </button>
        </div>
      </section>
    </div>
  )
}
