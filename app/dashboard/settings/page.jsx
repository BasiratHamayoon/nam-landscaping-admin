'use client';
import { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import {
  selectCompanyProfile,
  selectNotificationSettings,
  selectSecuritySettings,
  selectPricingRules,
  selectSettingsLoading,
  selectSettingsActionLoading,
  selectSettingsError,
  selectSettingsLastUpdated,
} from '@/redux/slices/settingsSlice';
import {
  fetchAdminSettings,
  saveCompanyProfile,
  saveNotifications,
  savePricingRules,
  saveSecurity,
} from '@/redux/actions/settingsActions';
import {
  Building2, Bell, ShieldCheck, CreditCard, Save, CheckCircle2,
  RefreshCw, FileText, DollarSign, AlertCircle, Lock
} from 'lucide-react';

export default function SettingsPage() {
  const dispatch = useDispatch();
  const companyProfile = useSelector(selectCompanyProfile);
  const notifications = useSelector(selectNotificationSettings);
  const security = useSelector(selectSecuritySettings);
  const pricingRules = useSelector(selectPricingRules);
  const loading = useSelector(selectSettingsLoading);
  const actionLoading = useSelector(selectSettingsActionLoading);
  const error = useSelector(selectSettingsError);
  const lastUpdated = useSelector(selectSettingsLastUpdated);

  const [activeTab, setActiveTab] = useState('profile');
  const [saveSuccess, setSaveSuccess] = useState(false);

  const [profileForm, setProfileForm] = useState(companyProfile);
  const [notificationForm, setNotificationForm] = useState(notifications);
  const [securityForm, setSecurityForm] = useState(security);
  const [pricingForm, setPricingForm] = useState(pricingRules);

  useEffect(() => { dispatch(fetchAdminSettings()); }, [dispatch]);
  useEffect(() => { if (companyProfile) setProfileForm(companyProfile); }, [companyProfile]);
  useEffect(() => { if (notifications) setNotificationForm(notifications); }, [notifications]);
  useEffect(() => { if (security) setSecurityForm(security); }, [security]);
  useEffect(() => { if (pricingRules) setPricingForm(pricingRules); }, [pricingRules]);

  const triggerSuccess = () => {
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 3000);
  };

  const handleSaveProfile = async (e) => {
    e?.preventDefault();
    await dispatch(saveCompanyProfile(profileForm));
    triggerSuccess();
  };
  const handleSaveNotifications = async (e) => {
    e?.preventDefault();
    await dispatch(saveNotifications(notificationForm));
    triggerSuccess();
  };
  const handleSavePricing = async (e) => {
    e?.preventDefault();
    await dispatch(savePricingRules(pricingForm));
    triggerSuccess();
  };
  const handleSaveSecurity = async (e) => {
    e?.preventDefault();
    await dispatch(saveSecurity(securityForm));
    triggerSuccess();
  };

  const handleTopSave = () => {
    if (activeTab === 'profile') handleSaveProfile();
    if (activeTab === 'notifications') handleSaveNotifications();
    if (activeTab === 'pricing') handleSavePricing();
    if (activeTab === 'security') handleSaveSecurity();
  };

  const activeAlerts = Object.values(notificationForm || {}).filter(Boolean).length;
  const inputCls = "w-full p-3 text-xs bg-slate-950 border border-slate-800 rounded-xl text-slate-200 focus:outline-none focus:ring-1 focus:ring-emerald-500 placeholder-slate-500";
  const labelCls = "block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2";

  const tabs = [
    { id: 'profile', label: 'Company Profile & VAT', icon: Building2 },
    { id: 'notifications', label: 'Notification Alerts', icon: Bell },
    { id: 'pricing', label: 'Pricing & Invoicing', icon: CreditCard },
    { id: 'security', label: 'Security & Access', icon: ShieldCheck },
  ];

  return (
    <div className="space-y-6 pb-20">
      {/* Header - same grid as other pages */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-100 tracking-tight" style={{ fontFamily: 'var(--font-playfair), serif' }}>
            System Control & Settings
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Configure The Maple Landscaping credentials, VAT compliance, triggers, and security.
            {lastUpdated && <span className="ml-2 font-mono text-[11px] text-slate-500">Updated: {new Date(lastUpdated).toLocaleString()}</span>}
          </p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          {saveSuccess && (
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-950/60 text-emerald-300 border border-emerald-800/60 rounded-xl text-xs font-semibold">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" /> Settings updated successfully
            </div>
          )}
          <button
            onClick={() => dispatch(fetchAdminSettings())}
            disabled={loading}
            className="p-2.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-300 hover:text-white hover:bg-slate-800 transition-colors shadow-sm disabled:opacity-50"
            title="Refresh Settings"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin text-emerald-400' : ''}`} />
          </button>
          <button
            onClick={handleTopSave}
            disabled={actionLoading}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-medium text-sm transition-colors shadow-sm shadow-emerald-950/40 disabled:opacity-50"
          >
            <Save className="w-4 h-4" /> {actionLoading ? 'Saving...' : 'Save Current Tab'}
          </button>
        </div>
      </div>

      {error && (
        <div className="flex items-center gap-2 p-3.5 rounded-xl bg-rose-950/40 border border-rose-900/60 text-rose-300 text-xs">
          <AlertCircle className="w-4 h-4 shrink-0" /> {error}
        </div>
      )}

      {/* 4 KPI Cards - same to same */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-slate-900/90 rounded-xl p-5 border border-slate-800 shadow-sm flex items-start justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Corporate VAT Rate</p>
            <h3 className="text-2xl font-bold text-slate-100 mt-2 font-mono">{profileForm?.vatRate ?? 5}%</h3>
            <span className="inline-flex items-center gap-1 text-xs text-blue-400 mt-1 font-medium font-mono">TRN: {profileForm?.trnNumber || '—'}</span>
          </div>
          <div className="w-11 h-11 rounded-xl bg-blue-950/60 border border-blue-800/50 flex items-center justify-center text-blue-400"><FileText className="w-5 h-5" /></div>
        </div>
        <div className="bg-slate-900/90 rounded-xl p-5 border border-slate-800 shadow-sm flex items-start justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Min Contract Value</p>
            <h3 className="text-2xl font-bold text-slate-100 mt-2 font-mono">AED {Number(pricingForm?.minContractValue || 0).toLocaleString()}</h3>
            <span className="inline-flex items-center gap-1 text-xs text-emerald-400 mt-1 font-medium">Approved Threshold</span>
          </div>
          <div className="w-11 h-11 rounded-xl bg-emerald-950/60 border border-emerald-800/50 flex items-center justify-center text-emerald-400"><DollarSign className="w-5 h-5" /></div>
        </div>
        <div className="bg-slate-900/90 rounded-xl p-5 border border-slate-800 shadow-sm flex items-start justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Active Alert Triggers</p>
            <h3 className="text-2xl font-bold text-slate-100 mt-2 font-mono">{activeAlerts} / 4</h3>
            <span className="inline-flex items-center gap-1 text-xs text-amber-400 mt-1 font-medium"><Bell className="w-3 h-3" /> Ops Notifications</span>
          </div>
          <div className="w-11 h-11 rounded-xl bg-amber-950/60 border border-amber-800/50 flex items-center justify-center text-amber-400"><Bell className="w-5 h-5" /></div>
        </div>
        <div className="bg-slate-900/90 rounded-xl p-5 border border-slate-800 shadow-sm flex items-start justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Session Security</p>
            <h3 className="text-2xl font-bold text-slate-100 mt-2 font-mono">{securityForm?.sessionTimeoutMinutes || 60}m</h3>
            <span className={`inline-flex items-center gap-1 text-xs mt-1 font-medium ${securityForm?.require2FA ? 'text-emerald-400' : 'text-slate-500'}`}>
              <Lock className="w-3 h-3" /> {securityForm?.require2FA ? '2FA Enforced' : '2FA Disabled'}
            </span>
          </div>
          <div className="w-11 h-11 rounded-xl bg-purple-950/60 border border-purple-800/50 flex items-center justify-center text-purple-400"><ShieldCheck className="w-5 h-5" /></div>
        </div>
      </div>

      {/* Tabs Bar */}
      <div className="bg-slate-900/90 rounded-2xl border border-slate-800 p-2 shadow-sm flex flex-wrap items-center gap-1">
        {tabs.map((t) => {
          const Icon = t.icon;
          const active = activeTab === t.id;
          return (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold transition-all border ${
                active ? 'bg-slate-800 text-emerald-400 border-slate-700 shadow-xs' : 'text-slate-400 hover:bg-slate-800/60 hover:text-slate-200 border-transparent'
              }`}
            >
              <Icon className="w-4 h-4" /> {t.label}
            </button>
          );
        })}
      </div>

      {/* PROFILE */}
      {activeTab === 'profile' && (
        <form onSubmit={handleSaveProfile} className="bg-slate-900/90 rounded-2xl border border-slate-800 p-6 sm:p-8 shadow-sm space-y-6">
          <div className="border-b border-slate-800 pb-4">
            <h3 className="text-lg font-bold text-slate-100" style={{ fontFamily: 'var(--font-playfair), serif' }}>Corporate Entity & VAT Registration</h3>
            <p className="text-xs text-slate-400 mt-1">Official registration displayed on UAE tax invoices and landscape contracts.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div><label className={labelCls}>Registered Company Name</label><input type="text" required value={profileForm?.companyName || ''} onChange={(e) => setProfileForm({ ...profileForm, companyName: e.target.value })} className={inputCls} /></div>
            <div><label className={labelCls}>Commercial License Number</label><input type="text" required value={profileForm?.licenseNumber || ''} onChange={(e) => setProfileForm({ ...profileForm, licenseNumber: e.target.value })} className={`${inputCls} font-mono`} /></div>
            <div><label className={labelCls}>UAE TRN Number</label><input type="text" required value={profileForm?.trnNumber || ''} onChange={(e) => setProfileForm({ ...profileForm, trnNumber: e.target.value })} className={`${inputCls} font-mono`} /></div>
            <div><label className={labelCls}>UAE Standard VAT Rate (%)</label><input type="number" required min="0" max="100" value={profileForm?.vatRate ?? 5} onChange={(e) => setProfileForm({ ...profileForm, vatRate: Number(e.target.value) })} className={`${inputCls} font-mono`} /></div>
            <div><label className={labelCls}>Corporate Email Address</label><input type="email" required value={profileForm?.email || ''} onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })} className={inputCls} /></div>
            <div><label className={labelCls}>Support & Emergency Hotline</label><input type="text" required value={profileForm?.supportHotline || ''} onChange={(e) => setProfileForm({ ...profileForm, supportHotline: e.target.value })} className={inputCls} /></div>
            <div><label className={labelCls}>Free Delivery Threshold (AED)</label><input type="number" min="0" value={profileForm?.freeDeliveryThreshold ?? 0} onChange={(e) => setProfileForm({ ...profileForm, freeDeliveryThreshold: Number(e.target.value) })} className={`${inputCls} font-mono`} /></div>
            <div><label className={labelCls}>Storefront Top Banner Text</label><input type="text" value={profileForm?.topBannerText || ''} onChange={(e) => setProfileForm({ ...profileForm, topBannerText: e.target.value })} placeholder="e.g. Free site survey across Dubai this month" className={inputCls} /></div>
          </div>
          <div><label className={labelCls}>Dubai Headquarters Address</label><input type="text" required value={profileForm?.headquarters || ''} onChange={(e) => setProfileForm({ ...profileForm, headquarters: e.target.value })} className={inputCls} /></div>
          <div className="flex justify-end pt-4 border-t border-slate-800">
            <button type="submit" disabled={actionLoading} className="inline-flex items-center gap-2 px-6 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold rounded-xl transition-colors disabled:opacity-50">
              <Save className="w-4 h-4" /> {actionLoading ? 'Saving...' : 'Save Profile Settings'}
            </button>
          </div>
        </form>
      )}

      {/* NOTIFICATIONS */}
      {activeTab === 'notifications' && (
        <form onSubmit={handleSaveNotifications} className="bg-slate-900/90 rounded-2xl border border-slate-800 p-6 sm:p-8 shadow-sm space-y-6">
          <div className="border-b border-slate-800 pb-4">
            <h3 className="text-lg font-bold text-slate-100" style={{ fontFamily: 'var(--font-playfair), serif' }}>Operational Alerts & Triggers</h3>
            <p className="text-xs text-slate-400 mt-1">Automatic notifications sent to senior engineers and executive managers.</p>
          </div>
          <div className="space-y-4">
            {[
              { key: 'emailVipLeads', title: 'Instant VIP Lead Alerts', desc: 'Immediate email when a high-priority villa lead is submitted.' },
              { key: 'smsHighValueOrders', title: 'SMS Alerts for High-Value Orders', desc: 'Alert PMs via SMS when an order exceeds AED 100,000.' },
              { key: 'weeklyExecutiveDigest', title: 'Weekly Executive Financial Digest', desc: 'Monday breakdown of closures and stock levels.' },
              { key: 'lowStockAlerts', title: 'Low Nursery Inventory Warning', desc: 'Trigger when specimen stock falls below reorder level.' },
            ].map((row) => (
              <div key={row.key} className="flex items-center justify-between p-4 bg-slate-950 rounded-xl border border-slate-800">
                <div><h4 className="text-xs font-bold text-slate-100">{row.title}</h4><p className="text-xs text-slate-400 mt-0.5">{row.desc}</p></div>
                <input type="checkbox" checked={!!notificationForm?.[row.key]} onChange={(e) => setNotificationForm({ ...notificationForm, [row.key]: e.target.checked })} className="w-5 h-5 accent-emerald-500 cursor-pointer" />
              </div>
            ))}
          </div>
          <div className="flex justify-end pt-4 border-t border-slate-800">
            <button type="submit" disabled={actionLoading} className="inline-flex items-center gap-2 px-6 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold rounded-xl transition-colors disabled:opacity-50">
              <Save className="w-4 h-4" /> {actionLoading ? 'Saving...' : 'Save Alert Settings'}
            </button>
          </div>
        </form>
      )}

      {/* PRICING */}
      {activeTab === 'pricing' && (
        <form onSubmit={handleSavePricing} className="bg-slate-900/90 rounded-2xl border border-slate-800 p-6 sm:p-8 shadow-sm space-y-6">
          <div className="border-b border-slate-800 pb-4">
            <h3 className="text-lg font-bold text-slate-100" style={{ fontFamily: 'var(--font-playfair), serif' }}>Pricing Rules & Payment Terms</h3>
            <p className="text-xs text-slate-400 mt-1">Minimum thresholds and approved billing milestone schedules.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div><label className={labelCls}>Minimum Service Contract Threshold (AED)</label><input type="number" min="0" value={pricingForm?.minContractValue ?? 0} onChange={(e) => setPricingForm({ ...pricingForm, minContractValue: Number(e.target.value) })} className={`${inputCls} font-mono`} /></div>
            <div><label className={labelCls}>Default Payment Milestone Schedule</label><input type="text" value={pricingForm?.defaultPaymentTerms || ''} onChange={(e) => setPricingForm({ ...pricingForm, defaultPaymentTerms: e.target.value })} className={inputCls} /></div>
          </div>
          <div className="flex justify-end pt-4 border-t border-slate-800">
            <button type="submit" disabled={actionLoading} className="inline-flex items-center gap-2 px-6 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold rounded-xl transition-colors disabled:opacity-50">
              <Save className="w-4 h-4" /> {actionLoading ? 'Saving...' : 'Save Pricing Rules'}
            </button>
          </div>
        </form>
      )}

      {/* SECURITY */}
      {activeTab === 'security' && (
        <form onSubmit={handleSaveSecurity} className="bg-slate-900/90 rounded-2xl border border-slate-800 p-6 sm:p-8 shadow-sm space-y-6">
          <div className="border-b border-slate-800 pb-4">
            <h3 className="text-lg font-bold text-slate-100" style={{ fontFamily: 'var(--font-playfair), serif' }}>Portal Security & Authentication Rules</h3>
            <p className="text-xs text-slate-400 mt-1">Enforce MFA and session policies for The Maple Landscaping admin portal.</p>
          </div>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 bg-slate-950 rounded-xl border border-slate-800">
              <div><h4 className="text-xs font-bold text-slate-100">Mandatory Two-Factor Authentication (2FA)</h4><p className="text-xs text-slate-400 mt-0.5">Require authenticator verification for all admin logins.</p></div>
              <input type="checkbox" checked={!!securityForm?.require2FA} onChange={(e) => setSecurityForm({ ...securityForm, require2FA: e.target.checked })} className="w-5 h-5 accent-emerald-500 cursor-pointer" />
            </div>
            <div>
              <label className={labelCls}>Inactivity Session Timeout (Minutes)</label>
              <select value={securityForm?.sessionTimeoutMinutes ?? 60} onChange={(e) => setSecurityForm({ ...securityForm, sessionTimeoutMinutes: Number(e.target.value) })} className={inputCls}>
                <option value={15}>15 Minutes</option>
                <option value={30}>30 Minutes</option>
                <option value={60}>60 Minutes</option>
                <option value={120}>120 Minutes</option>
              </select>
            </div>
          </div>
          <div className="flex justify-end pt-4 border-t border-slate-800">
            <button type="submit" disabled={actionLoading} className="inline-flex items-center gap-2 px-6 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold rounded-xl transition-colors disabled:opacity-50">
              <Save className="w-4 h-4" /> {actionLoading ? 'Saving...' : 'Save Security Policies'}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}