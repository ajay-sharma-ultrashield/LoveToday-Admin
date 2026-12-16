import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import {
  changeAdminPassword,
  getCurrentAdminProfile,
  updateAdminProfilePicture,
  type AdminProfile,
} from "../services/api";

function EyeButton({
  visible,
  onClick,
  label,
}: {
  visible: boolean;
  onClick: () => void;
  label: string;
}) {
  return (
    <button
      className="absolute right-3 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center border-0 bg-transparent text-[#777]"
      type="button"
      aria-label={label}
      onClick={onClick}
    >
      <svg
        className="h-5 w-5"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        aria-hidden="true"
      >
        <path d="M2.5 12s3.5-6 9.5-6 9.5 6 9.5 6-3.5 6-9.5 6-9.5-6-9.5-6Z" />
        <circle cx="12" cy="12" r="2.5" />
        {visible && <path d="m4 4 16 16" />}
      </svg>
    </button>
  );
}

export function Settings() {
  const [profile, setProfile] = useState<AdminProfile | null>(null);
  const [avatarFailed, setAvatarFailed] = useState(false);
  const [passwords, setPasswords] = useState({
    old: "",
    next: "",
    confirm: "",
  });
  const [visible, setVisible] = useState({
    old: false,
    next: false,
    confirm: false,
  });
  const [message, setMessage] = useState("");
  const [messageIsError, setMessageIsError] = useState(true);
  const [passwordSubmitting, setPasswordSubmitting] = useState(false);
  const [photoMessage, setPhotoMessage] = useState("");
  const [photoUploading, setPhotoUploading] = useState(false);
  const photoInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    getCurrentAdminProfile()
      .then((result) => {
        if (result.success) setProfile(result.profile);
      })
      .catch(() => undefined);
  }, []);

  async function updatePassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!passwords.old || !passwords.next || !passwords.confirm) {
      setMessageIsError(true);
      return setMessage("Please fill in all password fields.");
    }
    if (passwords.next !== passwords.confirm) {
      setMessageIsError(true);
      return setMessage("New passwords do not match.");
    }

    setPasswordSubmitting(true);
    setMessage("");
    try {
      const result = await changeAdminPassword(
        passwords.old,
        passwords.next,
        passwords.confirm,
      );
      if (!result.success)
        throw new Error(result.message || "Password could not be changed.");
      setMessageIsError(false);
      setMessage(result.message || "Password changed successfully.");
      setPasswords({ old: "", next: "", confirm: "" });
    } catch (reason) {
      setMessageIsError(true);
      setMessage(
        reason instanceof Error
          ? reason.message
          : "Password could not be changed.",
      );
    } finally {
      setPasswordSubmitting(false);
    }
  }

  async function uploadProfilePhoto(file?: File) {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setPhotoMessage("Choose an image file to upload.");
      return;
    }
    setPhotoUploading(true);
    setPhotoMessage("");
    try {
      const result = await updateAdminProfilePicture(file);
      if (!result.success || !result.profile)
        throw new Error(result.message ?? "Profile photo could not be updated");
      setProfile(result.profile);
      setAvatarFailed(false);
      setPhotoMessage(result.message ?? "Profile photo updated successfully.");
      window.dispatchEvent(new Event("admin-profile-updated"));
    } catch (reason) {
      setPhotoMessage(
        reason instanceof Error
          ? reason.message
          : "Profile photo could not be updated",
      );
    } finally {
      setPhotoUploading(false);
      if (photoInputRef.current) photoInputRef.current.value = "";
    }
  }

  const email = profile?.email || "admin@lovetoday.com";
  const avatar = profile?.profilePictureUrl;
  const field = (
    key: "old" | "next" | "confirm",
    label: string,
    placeholder: string,
  ) => (
    <label
      className="grid gap-2 text-[13px] text-[#252327]"
      htmlFor={`settings-${key}`}
    >
      {label}
      <span className="relative block">
        <input
          id={`settings-${key}`}
          className="h-12 w-full rounded-[14px] border border-[#d9d9d9] bg-[#f6f6f6] px-4 pr-12 text-sm text-[#343139] outline-none placeholder:text-[#999] focus:border-[#ff7417]"
          type={visible[key] ? "text" : "password"}
          placeholder={placeholder}
          value={passwords[key]}
          onChange={(event) => {
            setMessage("");
            setMessageIsError(true);
            setPasswords((current) => ({
              ...current,
              [key]: event.target.value,
            }));
          }}
        />
        <EyeButton
          visible={visible[key]}
          onClick={() =>
            setVisible((current) => ({ ...current, [key]: !current[key] }))
          }
          label={`${visible[key] ? "Hide" : "Show"} ${label.toLowerCase()}`}
        />
      </span>
    </label>
  );

  return (
    <div className="grid min-w-0 gap-5 lg:grid-cols-[346px_minmax(0,1fr)]">
      <section
        className="min-h-[456px] rounded-[12px] border border-[#e2e5e9] bg-white p-6"
        aria-labelledby="settings-profile-title"
      >
        <h2
          id="settings-profile-title"
          className="m-0 text-xl font-semibold text-[#252327]"
        >
          Profile Picture
        </h2>
        <div className="grid justify-items-center pt-8">
          {avatar && !avatarFailed ? (
            <img
              className="h-[160px] w-[160px] rounded-full object-cover"
              src={avatar}
              alt="Admin profile"
              onError={() => setAvatarFailed(true)}
            />
          ) : (
            <div className="grid h-[160px] w-[160px] place-items-center rounded-full bg-[#e8edf8] text-[92px]">
              👨‍💼
            </div>
          )}
          <p className="mt-4 mb-0 text-sm text-[#252327]">{email}</p>
          <input
            ref={photoInputRef}
            className="sr-only"
            type="file"
            accept="image/*"
            aria-label="Choose profile photo"
            onChange={(event) => uploadProfilePhoto(event.target.files?.[0])}
          />
          <button
            className="mt-7 h-12 w-full rounded-[10px] border-0 bg-[#ff7417] text-sm font-semibold text-white hover:bg-[#ed6911] disabled:cursor-not-allowed disabled:opacity-60"
            type="button"
            disabled={photoUploading}
            onClick={() => photoInputRef.current?.click()}
          >
            {photoUploading ? "Uploading…" : "Change Photo"}
          </button>
          {photoMessage && (
            <p
              className="mb-0 mt-3 text-center text-xs text-[#5b5760]"
              role="status"
            >
              {photoMessage}
            </p>
          )}
        </div>
      </section>
      <section
        className="min-h-[456px] rounded-[12px] border border-[#e2e5e9] bg-white p-6"
        aria-labelledby="settings-password-title"
      >
        <h2
          id="settings-password-title"
          className="m-0 text-xl font-semibold text-[#252327]"
        >
          Change Password
        </h2>
        <form className="mt-7 grid gap-5" onSubmit={updatePassword}>
          {field("old", "Old Password", "Old Password")}
          {field("next", "New Password", "New Password")}
          {field("confirm", "Confirm Password", "Confirm Password")}
          {message && (
            <p className={`m-0 text-xs ${messageIsError ? "text-[#a33b36]" : "text-[#16804a]"}`} role={messageIsError ? "alert" : "status"}>
              {message}
            </p>
          )}
          <button
            className="mt-3 h-[52px] rounded-[10px] border-0 bg-[#ff7417] text-sm font-semibold text-white hover:bg-[#ed6911]"
            type="submit"
            disabled={passwordSubmitting}
          >
            {passwordSubmitting ? "Changing Password…" : "Change Password"}
          </button>
        </form>
      </section>
    </div>
  );
}
