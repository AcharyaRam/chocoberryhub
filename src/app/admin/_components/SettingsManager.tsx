"use client";

import { useState, type FormEvent } from "react";
import type { AdminUser } from "@/lib/auth";
import type { AvailabilityMode, MakerContact, StoreSettings } from "@/lib/store-types";
import { useToast } from "./ToastContext";

export function SettingsManager({
  initialSettings,
  currentUser,
}: {
  initialSettings: StoreSettings;
  currentUser: AdminUser;
}) {
  const [settings, setSettings] = useState<StoreSettings>(initialSettings);
  const [saving, setSaving] = useState(false);

  // Admin account security state
  const [adminName, setAdminName] = useState(currentUser.name);
  const [adminEmail, setAdminEmail] = useState(currentUser.email);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [savingAuth, setSavingAuth] = useState(false);

  const { notify } = useToast();

  const updateField = <K extends keyof StoreSettings>(key: K, value: StoreSettings[K]) => {
    setSettings((prev) => ({ ...prev, [key]: value }));
  };

  const updateMaker = (index: number, patch: Partial<MakerContact>) => {
    setSettings((prev) => ({
      ...prev,
      makers: prev.makers.map((m, i) => (i === index ? { ...m, ...patch } : m)),
    }));
  };

  const addMaker = () => {
    setSettings((prev) => ({
      ...prev,
      makers: [...prev.makers, { name: "", phone: "" }],
    }));
  };

  const removeMaker = (index: number) => {
    setSettings((prev) => ({
      ...prev,
      makers: prev.makers.filter((_, i) => i !== index),
    }));
  };

  const handleSaveSettings = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const cleanedMakers = settings.makers.filter((m) => m.name.trim() && m.phone.trim());
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...settings, makers: cleanedMakers }),
      });
      const json = (await res.json()) as { settings?: StoreSettings; error?: string };
      if (!res.ok || !json.settings) {
        notify(json.error || "Unable to save settings.", "error");
        return;
      }
      setSettings(json.settings);
      notify("Store settings saved.");
    } catch {
      notify("Network error while saving settings.", "error");
    } finally {
      setSaving(false);
    }
  };

  const handleSaveAuth = async (e: FormEvent) => {
    e.preventDefault();
    if (!currentPassword) {
      notify("Please enter your current password.", "error");
      return;
    }
    setSavingAuth(true);
    try {
      const res = await fetch("/api/admin/auth/me", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          currentPassword,
          newName: adminName,
          newEmail: adminEmail,
          ...(newPassword && { newPassword }),
        }),
      });
      const json = (await res.json()) as { user?: AdminUser; error?: string };
      if (!res.ok || !json.user) {
        notify(json.error || "Unable to update account.", "error");
        return;
      }
      setAdminName(json.user.name);
      setAdminEmail(json.user.email);
      setCurrentPassword("");
      setNewPassword("");
      notify("Administrator account updated.");
    } catch {
      notify("Unable to update administrator account.", "error");
    } finally {
      setSavingAuth(false);
    }
  };

  return (
    <div className="space-y-8">
      <form onSubmit={handleSaveSettings} className="space-y-6">
        {/* Store Identity & Links */}
        <section className="rounded-3xl border border-chocolate/12 bg-cream p-6 shadow-sm">
          <h2 className="text-lg font-extrabold text-chocolate">Store Identity &amp; Links</h2>
          <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <label className="block text-xs font-bold text-chocolate/75 uppercase">Store Name *</label>
              <input
                type="text"
                required
                value={settings.storeName}
                onChange={(e) => updateField("storeName", e.target.value)}
                className="mt-1 w-full rounded-xl border border-chocolate/20 bg-[#fffaf2] px-3.5 py-2.5 text-sm font-semibold"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-chocolate/75 uppercase">FSSAI License (optional, 14 digits)</label>
              <input
                type="text"
                value={settings.fssai}
                onChange={(e) => updateField("fssai", e.target.value)}
                placeholder="14-digit FSSAI number"
                className="mt-1 w-full rounded-xl border border-chocolate/20 bg-[#fffaf2] px-3.5 py-2.5 text-sm font-mono"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs font-bold text-chocolate/75 uppercase">Address *</label>
              <input
                type="text"
                required
                value={settings.address}
                onChange={(e) => updateField("address", e.target.value)}
                className="mt-1 w-full rounded-xl border border-chocolate/20 bg-[#fffaf2] px-3.5 py-2.5 text-sm font-medium"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-chocolate/75 uppercase">Instagram Handle</label>
              <input
                type="text"
                value={settings.instagramHandle}
                onChange={(e) => updateField("instagramHandle", e.target.value)}
                className="mt-1 w-full rounded-xl border border-chocolate/20 bg-[#fffaf2] px-3.5 py-2.5 text-sm font-medium"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-chocolate/75 uppercase">Instagram URL</label>
              <input
                type="url"
                value={settings.instagramUrl}
                onChange={(e) => updateField("instagramUrl", e.target.value)}
                className="mt-1 w-full rounded-xl border border-chocolate/20 bg-[#fffaf2] px-3.5 py-2.5 text-sm font-medium"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs font-bold text-chocolate/75 uppercase">Google Maps Link</label>
              <input
                type="url"
                value={settings.mapsUrl}
                onChange={(e) => updateField("mapsUrl", e.target.value)}
                className="mt-1 w-full rounded-xl border border-chocolate/20 bg-[#fffaf2] px-3.5 py-2.5 text-sm font-medium"
              />
            </div>
          </div>
        </section>

        {/* Opening Hours & Availability */}
        <section className="rounded-3xl border border-chocolate/12 bg-cream p-6 shadow-sm">
          <h2 className="text-lg font-extrabold text-chocolate">Opening Hours &amp; Store Availability</h2>
          <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <label className="block text-xs font-bold text-chocolate/75 uppercase">Hours Display Text</label>
              <input
                type="text"
                required
                value={settings.hoursLabel}
                onChange={(e) => updateField("hoursLabel", e.target.value)}
                placeholder="Open 10 PM to 3 AM"
                className="mt-1 w-full rounded-xl border border-chocolate/20 bg-[#fffaf2] px-3.5 py-2.5 text-sm font-semibold"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-chocolate/75 uppercase">Availability Mode</label>
              <select
                value={settings.availabilityMode}
                onChange={(e) => updateField("availabilityMode", e.target.value as AvailabilityMode)}
                className="mt-1 w-full rounded-xl border border-chocolate/20 bg-[#fffaf2] px-3.5 py-2.5 text-sm font-semibold"
              >
                <option value="auto">Automatic (based on opening/closing hours)</option>
                <option value="open">Force Open Now</option>
                <option value="closed">Temporarily Closed</option>
              </select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-chocolate/75 uppercase">Open Hour (0-23)</label>
                <input
                  type="number"
                  min={0}
                  max={23}
                  value={settings.openHour}
                  onChange={(e) => updateField("openHour", Number(e.target.value))}
                  className="mt-1 w-full rounded-xl border border-chocolate/20 bg-[#fffaf2] px-3.5 py-2.5 text-sm font-semibold"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-chocolate/75 uppercase">Open Minute</label>
                <input
                  type="number"
                  min={0}
                  max={59}
                  value={settings.openMinute}
                  onChange={(e) => updateField("openMinute", Number(e.target.value))}
                  className="mt-1 w-full rounded-xl border border-chocolate/20 bg-[#fffaf2] px-3.5 py-2.5 text-sm font-semibold"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-chocolate/75 uppercase">Close Hour (0-23)</label>
                <input
                  type="number"
                  min={0}
                  max={23}
                  value={settings.closeHour}
                  onChange={(e) => updateField("closeHour", Number(e.target.value))}
                  className="mt-1 w-full rounded-xl border border-chocolate/20 bg-[#fffaf2] px-3.5 py-2.5 text-sm font-semibold"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-chocolate/75 uppercase">Close Minute</label>
                <input
                  type="number"
                  min={0}
                  max={59}
                  value={settings.closeMinute}
                  onChange={(e) => updateField("closeMinute", Number(e.target.value))}
                  className="mt-1 w-full rounded-xl border border-chocolate/20 bg-[#fffaf2] px-3.5 py-2.5 text-sm font-semibold"
                />
              </div>
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs font-bold text-chocolate/75 uppercase">Closed Message</label>
              <input
                type="text"
                value={settings.closedNote}
                onChange={(e) => updateField("closedNote", e.target.value)}
                className="mt-1 w-full rounded-xl border border-chocolate/20 bg-[#fffaf2] px-3.5 py-2.5 text-sm font-medium"
              />
            </div>
          </div>
        </section>

        {/* WhatsApp & Contact Numbers */}
        <section className="rounded-3xl border border-chocolate/12 bg-cream p-6 shadow-sm">
          <h2 className="text-lg font-extrabold text-chocolate">WhatsApp Orders &amp; Contact Numbers</h2>
          <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <label className="block text-xs font-bold text-chocolate/75 uppercase">WhatsApp Order Phone *</label>
              <input
                type="text"
                required
                value={settings.whatsappPhone}
                onChange={(e) => updateField("whatsappPhone", e.target.value)}
                placeholder="7567982057"
                className="mt-1 w-full rounded-xl border border-chocolate/20 bg-[#fffaf2] px-3.5 py-2.5 text-sm font-mono font-semibold"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-chocolate/75 uppercase">Orders Contact Name *</label>
              <input
                type="text"
                required
                value={settings.ordersContactName}
                onChange={(e) => updateField("ordersContactName", e.target.value)}
                placeholder="Krupa"
                className="mt-1 w-full rounded-xl border border-chocolate/20 bg-[#fffaf2] px-3.5 py-2.5 text-sm font-semibold"
              />
            </div>
          </div>

          <div className="mt-5 border-t border-chocolate/10 pt-4">
            <div className="flex items-center justify-between">
              <p className="text-xs font-bold text-chocolate/75 uppercase">Makers / Phone Numbers</p>
              <button
                type="button"
                onClick={addMaker}
                className="rounded-full border border-chocolate/20 bg-[#fffaf2] px-3 py-1 text-xs font-bold text-chocolate hover:bg-wafer/60"
              >
                + Add Contact
              </button>
            </div>
            <div className="mt-3 space-y-2.5">
              {settings.makers.map((maker, idx) => (
                <div key={idx} className="grid grid-cols-1 gap-2 sm:grid-cols-12">
                  <input
                    type="text"
                    placeholder="Name"
                    value={maker.name}
                    onChange={(e) => updateMaker(idx, { name: e.target.value })}
                    className="rounded-xl border border-chocolate/20 bg-[#fffaf2] px-3.5 py-2 text-sm font-semibold sm:col-span-5"
                  />
                  <input
                    type="text"
                    placeholder="Phone"
                    value={maker.phone}
                    onChange={(e) => updateMaker(idx, { phone: e.target.value })}
                    className="rounded-xl border border-chocolate/20 bg-[#fffaf2] px-3.5 py-2 text-sm font-mono font-semibold sm:col-span-5"
                  />
                  <button
                    type="button"
                    onClick={() => removeMaker(idx)}
                    className="rounded-xl border border-berry/30 px-3 py-2 text-xs font-bold text-berry hover:bg-berry hover:text-cream sm:col-span-2"
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>
          </div>
        </section>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="cursor-pointer rounded-full bg-berry px-7 py-2.5 text-sm font-bold text-cream shadow-sm transition hover:bg-berry-deep disabled:opacity-50"
          >
            {saving ? "Saving…" : "Save Store Settings"}
          </button>
        </div>
      </form>

      {/* Admin Security */}
      <form
        onSubmit={handleSaveAuth}
        className="rounded-3xl border border-chocolate/12 bg-cream p-6 shadow-sm"
      >
        <h2 className="text-lg font-extrabold text-chocolate">Administrator Account &amp; Security</h2>
        <p className="text-xs font-medium text-chocolate/70">
          Update your admin login email or password. Enter your current password to confirm changes.
        </p>

        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <label className="block text-xs font-bold text-chocolate/75 uppercase">Admin Display Name</label>
            <input
              type="text"
              required
              value={adminName}
              onChange={(e) => setAdminName(e.target.value)}
              className="mt-1 w-full rounded-xl border border-chocolate/20 bg-[#fffaf2] px-3.5 py-2.5 text-sm font-semibold"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-chocolate/75 uppercase">Admin Email</label>
            <input
              type="email"
              required
              value={adminEmail}
              onChange={(e) => setAdminEmail(e.target.value)}
              className="mt-1 w-full rounded-xl border border-chocolate/20 bg-[#fffaf2] px-3.5 py-2.5 text-sm font-semibold"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-chocolate/75 uppercase">Current Password *</label>
            <input
              type="password"
              required
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="mt-1 w-full rounded-xl border border-chocolate/20 bg-[#fffaf2] px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-chocolate/75 uppercase">New Password (optional, min 8 chars)</label>
            <input
              type="password"
              minLength={8}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Leave blank to keep current password"
              className="mt-1 w-full rounded-xl border border-chocolate/20 bg-[#fffaf2] px-3.5 py-2.5 text-sm"
            />
          </div>
        </div>

        <div className="mt-5 flex justify-end">
          <button
            type="submit"
            disabled={savingAuth}
            className="cursor-pointer rounded-full bg-chocolate px-6 py-2.5 text-sm font-bold text-cream transition hover:bg-berry disabled:opacity-50"
          >
            {savingAuth ? "Updating…" : "Update Admin Credentials"}
          </button>
        </div>
      </form>
    </div>
  );
}
