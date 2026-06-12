import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';

function Row({ label, value, valueColor, onClick }) {
  return (
    <button type="button" onClick={onClick}
      style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px 20px', background: 'none', border: 'none', borderBottom: '1px solid #1E2A3A', cursor: onClick ? 'pointer' : 'default', textAlign: 'left' }}>
      <span style={{ color: '#fff', fontSize: 15 }}>{label}</span>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        {value && <span style={{ color: valueColor || '#8B95A7', fontSize: 15 }}>{value}</span>}
        <span style={{ color: '#4A5568', fontSize: 18 }}>›</span>
      </div>
    </button>
  );
}

function Sheet({ title, children, onClose }) {
  return (
    <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.65)', zIndex: 50, display: 'flex', alignItems: 'flex-end', justifyContent: 'center' }}
      onClick={onClose}>
      <div onClick={e => e.stopPropagation()}
        style={{ backgroundColor: '#1A2332', borderRadius: '24px 24px 0 0', padding: '24px 20px 44px', width: '100%', maxWidth: 430 }}>
        <div style={{ width: 36, height: 4, backgroundColor: '#4A5568', borderRadius: 2, margin: '0 auto 20px' }} />
        <p style={{ color: '#fff', fontWeight: 700, fontSize: 17, marginBottom: 20 }}>{title}</p>
        {children}
      </div>
    </div>
  );
}

function InputField({ label, value, onChange, type = 'text', placeholder }) {
  return (
    <label style={{ display: 'block', marginBottom: 14 }}>
      <span style={{ color: '#8B95A7', fontSize: 13, fontWeight: 600, display: 'block', marginBottom: 8 }}>{label}</span>
      <input type={type} value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder}
        style={{ width: '100%', backgroundColor: '#252F40', border: '1px solid #3A4555', borderRadius: 10, padding: '11px 14px', color: '#fff', fontSize: 15, boxSizing: 'border-box', outline: 'none' }} />
    </label>
  );
}

function SaveBtn({ onPress, label = 'Save', disabled }) {
  return (
    <button type="button" onClick={onPress} disabled={disabled}
      style={{ width: '100%', padding: '14px 0', borderRadius: 99, border: 'none', cursor: disabled ? 'not-allowed' : 'pointer', backgroundColor: disabled ? '#3A4555' : '#FF6B3D', color: '#fff', fontWeight: 700, fontSize: 15, marginTop: 4 }}>
      {label}
    </button>
  );
}

export default function Account() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [sheet, setSheet] = useState(null); // 'name' | 'email' | 'password' | '2fa' | 'data' | 'subscription' | 'notifications' | 'privacy'
  const [err, setErr] = useState('');
  const [ok, setOk] = useState('');

  // Edit fields
  const [editName, setEditName] = useState('');
  const [editEmail, setEditEmail] = useState('');
  const [curPwd, setCurPwd] = useState('');
  const [newPwd, setNewPwd] = useState('');
  const [confPwd, setConfPwd] = useState('');

  useEffect(() => {
    api.get('/auth/me')
      .then(({ data }) => setUser(data.user))
      .catch(() => { localStorage.clear(); navigate('/login'); });
  }, [navigate]);

  const openSheet = (name) => { setErr(''); setOk(''); setSheet(name); };
  const closeSheet = () => setSheet(null);

  const saveName = async () => {
    if (!editName.trim()) return setErr('Name cannot be empty.');
    try {
      const { data } = await api.patch('/auth/me', { name: editName.trim() });
      setUser(data.user); setOk('Name updated!'); setTimeout(closeSheet, 800);
    } catch (e) { setErr(e.response?.data?.message || 'Failed to update.'); }
  };

  const saveEmail = async () => {
    if (!editEmail.trim()) return setErr('Email cannot be empty.');
    try {
      const { data } = await api.patch('/auth/me', { email: editEmail.trim() });
      setUser(data.user); setOk('Email updated!'); setTimeout(closeSheet, 800);
    } catch (e) { setErr(e.response?.data?.message || 'Failed to update.'); }
  };

  const savePassword = async () => {
    if (newPwd !== confPwd) return setErr('Passwords do not match.');
    if (newPwd.length < 6) return setErr('New password must be at least 6 characters.');
    try {
      await api.post('/auth/change-password', { currentPassword: curPwd, newPassword: newPwd });
      setOk('Password changed!'); setCurPwd(''); setNewPwd(''); setConfPwd('');
      setTimeout(closeSheet, 800);
    } catch (e) { setErr(e.response?.data?.message || 'Failed to change password.'); }
  };

  const logout = () => { localStorage.clear(); navigate('/login'); };

  return (
    <div style={{ backgroundColor: '#0F1626', minHeight: '100vh', fontFamily: 'Inter, sans-serif', maxWidth: 430, margin: '0 auto', display: 'flex', flexDirection: 'column' }}>

      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', padding: '54px 20px 16px', gap: 16 }}>
        <button type="button" onClick={() => navigate('/settings')}
          style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#fff', fontSize: 22, padding: 0, lineHeight: 1 }}>‹</button>
        <h1 style={{ color: '#fff', fontSize: 20, fontWeight: 700, margin: 0 }}>Account</h1>
      </div>

      {/* Rows */}
      <div style={{ backgroundColor: '#131E2E', flex: 1, paddingBottom: 40 }}>
        <Row label="Name"    value={user?.name}  onClick={() => { setEditName(user?.name || '');  openSheet('name'); }} />
        <Row label="Email"   value={user?.email} onClick={() => { setEditEmail(user?.email || ''); openSheet('email'); }} />
        <Row label="Change Password"           onClick={() => { setCurPwd(''); setNewPwd(''); setConfPwd(''); openSheet('password'); }} />
        <Row label="Two-Factor Authentication" onClick={() => openSheet('2fa')} />
        <Row label="Account Data"              onClick={() => openSheet('data')} />
        <Row label="Subscription: Free" value="UPGRADE" valueColor="#5FC9C0" onClick={() => openSheet('subscription')} />
        <Row label="Notifications"             onClick={() => openSheet('notifications')} />
        <Row label="Privacy"                   onClick={() => openSheet('privacy')} />

        {/* Log Out */}
        <div style={{ padding: '32px 20px 0' }}>
          <button type="button" onClick={logout}
            style={{ width: '100%', padding: '15px 0', borderRadius: 99, border: 'none', cursor: 'pointer', backgroundColor: '#FF6B3D', color: '#fff', fontWeight: 800, fontSize: 15, letterSpacing: '0.05em' }}>
            LOG OUT
          </button>
        </div>
      </div>

      {/* ── Edit Name sheet ── */}
      {sheet === 'name' && (
        <Sheet title="Edit Name" onClose={closeSheet}>
          <InputField label="Full Name" value={editName} onChange={setEditName} placeholder="Your name" />
          {err && <p style={{ color: '#F87171', fontSize: 13, marginBottom: 10 }}>{err}</p>}
          {ok  && <p style={{ color: '#4ADE80', fontSize: 13, marginBottom: 10 }}>{ok}</p>}
          <SaveBtn onPress={saveName} />
        </Sheet>
      )}

      {/* ── Edit Email sheet ── */}
      {sheet === 'email' && (
        <Sheet title="Edit Email" onClose={closeSheet}>
          <InputField label="Email Address" value={editEmail} onChange={setEditEmail} type="email" placeholder="you@example.com" />
          {err && <p style={{ color: '#F87171', fontSize: 13, marginBottom: 10 }}>{err}</p>}
          {ok  && <p style={{ color: '#4ADE80', fontSize: 13, marginBottom: 10 }}>{ok}</p>}
          <SaveBtn onPress={saveEmail} />
        </Sheet>
      )}

      {/* ── Change Password sheet ── */}
      {sheet === 'password' && (
        <Sheet title="Change Password" onClose={closeSheet}>
          <InputField label="Current Password" value={curPwd} onChange={setCurPwd} type="password" placeholder="••••••••" />
          <InputField label="New Password"     value={newPwd} onChange={setNewPwd} type="password" placeholder="Min 6 characters" />
          <InputField label="Confirm New Password" value={confPwd} onChange={setConfPwd} type="password" placeholder="Repeat new password" />
          {err && <p style={{ color: '#F87171', fontSize: 13, marginBottom: 10 }}>{err}</p>}
          {ok  && <p style={{ color: '#4ADE80', fontSize: 13, marginBottom: 10 }}>{ok}</p>}
          <SaveBtn onPress={savePassword} disabled={!curPwd || !newPwd || !confPwd} />
        </Sheet>
      )}

      {/* ── Info sheets (2FA / Data / Subscription / Notifications / Privacy) ── */}
      {sheet === '2fa' && (
        <Sheet title="Two-Factor Authentication" onClose={closeSheet}>
          <p style={{ color: '#8B95A7', fontSize: 14, lineHeight: 1.6 }}>Two-factor authentication adds an extra layer of security to your account. This feature is coming soon.</p>
          <SaveBtn onPress={closeSheet} label="Got it" />
        </Sheet>
      )}
      {sheet === 'data' && (
        <Sheet title="Account Data" onClose={closeSheet}>
          <p style={{ color: '#8B95A7', fontSize: 14, lineHeight: 1.6 }}>Export or delete all your data. Data export and deletion tools are coming soon.</p>
          <SaveBtn onPress={closeSheet} label="Got it" />
        </Sheet>
      )}
      {sheet === 'subscription' && (
        <Sheet title="Subscription" onClose={closeSheet}>
          <p style={{ color: '#8B95A7', fontSize: 14, lineHeight: 1.6, marginBottom: 16 }}>You are on the <strong style={{ color: '#fff' }}>Free</strong> plan.</p>
          <p style={{ color: '#8B95A7', fontSize: 14, lineHeight: 1.6 }}>Upgrade to unlock advanced nutrient tracking, custom targets, and more. Premium plans coming soon.</p>
          <SaveBtn onPress={closeSheet} label="Close" />
        </Sheet>
      )}
      {sheet === 'notifications' && (
        <Sheet title="Notifications" onClose={closeSheet}>
          <p style={{ color: '#8B95A7', fontSize: 14, lineHeight: 1.6 }}>Notification preferences will be available in a future update.</p>
          <SaveBtn onPress={closeSheet} label="Got it" />
        </Sheet>
      )}
      {sheet === 'privacy' && (
        <Sheet title="Privacy" onClose={closeSheet}>
          <p style={{ color: '#8B95A7', fontSize: 14, lineHeight: 1.6 }}>Your data is stored securely and never shared with third parties without your consent. Privacy controls are coming soon.</p>
          <SaveBtn onPress={closeSheet} label="Got it" />
        </Sheet>
      )}
    </div>
  );
}
