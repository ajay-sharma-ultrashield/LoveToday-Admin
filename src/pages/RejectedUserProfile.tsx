import { useEffect, useMemo, useState } from "react";
import {
  deleteRejectedUser,
  getAdminUserProfile,
  updateAdminUserVerificationStatus,
  type AdminUserProfile as UserProfileData,
} from "../services/api";
import { formatLocation, navigateTo } from "../utils/helpers";
import { ImagePreview } from "../components/ImagePreview";

function text(value: unknown) {
  return value === null || value === undefined || value === ""
    ? "—"
    : String(value);
}

function profileName(user: UserProfileData) {
  return (
    user.name?.trim() ||
    `${user.firstName ?? ""} ${user.lastName ?? ""}`.trim() ||
    "User"
  );
}

function profileDate(value?: string | null) {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : date.toLocaleDateString("en-GB");
}

function tags(
  values?: Array<string | { name?: string; title?: string }> | null,
) {
  return (values ?? [])
    .map((value) =>
      typeof value === "string" ? value : (value.name ?? value.title ?? ""),
    )
    .filter(Boolean);
}

function TagList({
  title,
  values,
  expandable = false,
  emptyText = "—",
}: {
  title: string;
  values: string[];
  expandable?: boolean;
  emptyText?: string;
}) {
  const [showAll, setShowAll] = useState(false);
  const visibleValues = expandable && !showAll ? values.slice(0, 5) : values;
  return (
    <div className="mt-4">
      <h3 className="mb-2 text-xs font-semibold text-[#343139]">{title}</h3>
      {values.length ? (
        <div className="flex flex-wrap gap-2">
          {visibleValues.map((value) => (
            <span
              key={value}
              className="rounded-lg bg-[#f5f0e9] px-3 py-2 text-xs text-[#55515a]"
            >
              {value}
            </span>
          ))}
        </div>
      ) : (
        <p className="m-0 text-xs text-[#85818a]">{emptyText}</p>
      )}
      {expandable && values.length > 5 && (
        <button
          className="mt-2 border-0 bg-transparent p-0 text-[10px] font-medium text-[#f36d13] hover:text-[#d95808]"
          type="button"
          onClick={() => setShowAll((current) => !current)}
          aria-expanded={showAll}
        >
          {showAll ? "View Less" : "View More"}
        </button>
      )}
    </div>
  );
}

export function RejectedUserProfile({ userId }: { userId: string }) {
  const [user, setUser] = useState<UserProfileData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [approving, setApproving] = useState(false);
  const [approveError, setApproveError] = useState<string | null>(null);
  const [previewPhoto, setPreviewPhoto] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setUser(null);
    setError(null);
    getAdminUserProfile(userId)
      .then((result) => {
        if (active && result.success) setUser(result.user);
        else if (active) setError("Profile details could not be loaded");
      })
      .catch((reason: unknown) => {
        if (active)
          setError(
            reason instanceof Error
              ? reason.message
              : "Profile details could not be loaded",
          );
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [userId]);

  async function deleteProfile() {
    if (!window.confirm("Delete this rejected profile permanently?")) return;
    setDeleting(true);
    setDeleteError(null);
    try {
      const result = await deleteRejectedUser(userId);
      if (result.success === false)
        throw new Error(result.message || "Profile could not be deleted.");
      navigateTo("/rejected-profiles");
    } catch (reason) {
      setDeleteError(
        reason instanceof Error
          ? reason.message
          : "Profile could not be deleted.",
      );
    } finally {
      setDeleting(false);
    }
  }

  async function approveProfile() {
    setApproving(true);
    setApproveError(null);
    try {
      const result = await updateAdminUserVerificationStatus(
        userId,
        "accepted",
      );
      if (result.success === false)
        throw new Error(result.message || "Profile could not be approved.");
      navigateTo("/rejected-profiles");
    } catch (reason) {
      setApproveError(
        reason instanceof Error
          ? reason.message
          : "Profile could not be approved.",
      );
    } finally {
      setApproving(false);
    }
  }

  const categories = useMemo(() => {
    if (!user) return [];
    const selected = tags(user.selectedCategories);
    const fromSelections = (user.interestSelections ?? [])
      .flatMap((selection) => selection.categoryIds ?? [])
      .map((category) => category.name ?? "")
      .filter(Boolean);
    return [...new Set([...selected, ...fromSelections])];
  }, [user]);
  const languages = tags(user?.languages);
  const photos = [
    ...new Set(
      [user?.activeProfilePhoto, ...(user?.profilePhotos ?? [])].filter(
        (photo): photo is string => Boolean(photo),
      ),
    ),
  ];
  const name = user ? profileName(user) : "User Profile";
  const location =
    user?.location ||
    [user?.city, user?.district, user?.state, user?.pincode]
      .filter(Boolean)
      .join(", ");

  return (
    <div className="min-w-0">
      <button
        className="mb-4 inline-flex items-center rounded-full border-0 bg-transparent px-2.5 py-1.5 text-[13px] font-semibold text-[#f36d13] transition-colors hover:bg-[#fff0e5] hover:no-underline"
        type="button"
        onClick={() => navigateTo("/rejected-profiles")}
      >
        ← &nbsp;Rejected Profile
      </button>
      <h1 className="mb-4 mt-0 font-serif text-xl text-[#252327]">
        User Profile
      </h1>
      {loading && (
        <p className="py-8 text-center text-sm text-[#77737e]">
          Loading profile details…
        </p>
      )}
      {error && (
        <p className="rounded-xl border border-red-200 bg-white p-5 text-sm text-red-700">
          Profile details could not be loaded. {error}
        </p>
      )}
      {!loading && user && (
        <div className="grid min-w-0 grid-cols-1 items-stretch gap-3 xl:grid-cols-[minmax(330px,0.72fr)_minmax(0,1fr)]">
          <section className="min-w-0 rounded-[13px] border border-[#e8e5e0] bg-white p-4 sm:p-5">
            <div className="flex flex-col items-center text-center">
              {user.activeProfilePhoto ? (
                <button
                  className="rounded-full border-0 bg-transparent p-0"
                  type="button"
                  onClick={() => setPreviewPhoto(user.activeProfilePhoto!)}
                  aria-label={`View ${name}'s profile photo`}
                >
                  <img
                    className="h-24 w-24 rounded-full object-cover"
                    src={user.activeProfilePhoto}
                    alt={`${name} profile`}
                  />
                </button>
              ) : (
                <span className="grid h-24 w-24 place-items-center rounded-full bg-[#fff0e5] text-2xl font-semibold text-[#f36d13]">
                  {name
                    .split(" ")
                    .map((part) => part[0])
                    .join("")
                    .slice(0, 2)
                    .toUpperCase()}
                </span>
              )}
              <h2 className="mb-0 mt-3 text-base font-semibold text-[#252327]">
                {name}
              </h2>
              <p className="mb-0 mt-1 text-xs text-[#77737e]">
                {user.countryCode ? `${user.countryCode} ` : ""}
                {user.phoneNumber ?? "—"}
              </p>
            </div>
            <div className="mt-5">
              <p className="mb-1 text-xs font-semibold text-[#343139]">
                Short Bio:
              </p>
              <p className="m-0 break-normal text-xs leading-5 text-[#77737e]">
                {text(user.bio)}
              </p>
            </div>
            <dl className="mb-0 mt-4 grid grid-cols-[minmax(100px,0.45fr)_minmax(0,1fr)] gap-x-3 gap-y-3 text-xs">
              <dt className="text-[#85818a]">Date Of Birth:</dt>
              <dd className="m-0 text-[#343139]">
                {profileDate(user.dateOfBirth)}
              </dd>
              <dt className="text-[#85818a]">Gender:</dt>
              <dd className="m-0 capitalize text-[#343139]">
                {text(user.gender)}
              </dd>
              <dt className="text-[#85818a]">Height (in cm):</dt>
              <dd className="m-0 text-[#343139]">{text(user.height)}</dd>
            </dl>
            <div className="mt-5 grid gap-2.5">
              <button
                className="h-10 rounded-[10px] cursor-pointer border border-[#ff7417] bg-[#ff7417] text-xs font-semibold text-white transition-colors hover:bg-[#ef690f] disabled:cursor-not-allowed disabled:opacity-50"
                type="button"
                disabled={approving}
                onClick={() => void approveProfile()}
              >
                {approving ? "Approving…" : "Approve Profile"}
              </button>
              {approveError && (
                <p className="m-0 text-xs text-[#a33b36]" role="alert">
                  {approveError}
                </p>
              )}
              <button
                className="h-10 rounded-[10px] cursor-pointer border border-[#ef4444] bg-white text-xs font-semibold text-[#ef4444] transition-colors hover:bg-[#fff4f4] disabled:cursor-not-allowed disabled:opacity-50"
                type="button"
                disabled={deleting}
                onClick={() => void deleteProfile()}
              >
                {deleting ? "Deleting…" : "Delete Profile"}
              </button>
              {deleteError && (
                <p className="m-0 text-xs text-[#a33b36]" role="alert">
                  {deleteError}
                </p>
              )}
            </div>
          </section>
          <section className="min-w-0 rounded-[13px] border border-[#e8e5e0] bg-white p-4 sm:p-5">
            <div className="mb-4">
              <p className="mb-2 text-xs font-semibold text-[#343139]">
                Location
              </p>
              <p className="m-0 break-words rounded-[10px] bg-[#fff0e5] p-3 text-xs text-[#77737e]">
                {formatLocation(location)}
              </p>
            </div>
            <dl className="mb-0 grid grid-cols-[minmax(95px,0.3fr)_minmax(0,1fr)] gap-x-3 gap-y-2 text-xs">
              <dt className="text-[#85818a]">Qualification:</dt>
              <dd className="m-0 text-[#343139]">{text(user.education)}</dd>
              <dt className="text-[#85818a]">Occupation:</dt>
              <dd className="m-0 text-[#343139]">{text(user.occupation)}</dd>
              <dt className="text-[#85818a]">Do you drink?:</dt>
              <dd className="m-0 text-[#343139]">{text(user.drinkingHabit)}</dd>
              <dt className="text-[#85818a]">Do you smoke?:</dt>
              <dd className="m-0 text-[#343139]">{text(user.smokingHabit)}</dd>
            </dl>
            <TagList title="Language" values={languages} />
            <TagList
              title="Interest Selections"
              values={categories}
              expandable
              emptyText="No Interest Selected"
            />
            <div className="mt-4">
              <h3 className="mb-2 text-xs font-semibold text-[#343139]">
                Reason
              </h3>
              <p className="m-0 rounded-[10px] font-sans font-semibold border border-red-200 bg-[#fff4f4] p-3 text-sm text-[#e34b4b]">
                {text(user.verification?.reason)
                  .replaceAll("_", " ")
                  .toLowerCase()
                  .replace(/^\w/, (letter) => letter.toUpperCase())}
              </p>
            </div>
            <div className="mt-4">
              <h3 className="mb-2 text-xs font-semibold text-[#343139]">
                Photo Gallery
              </h3>
              {photos.length ? (
                <div className="grid grid-cols-4 gap-2 sm:grid-cols-6">
                  {photos.map((photo) => (
                    <button
                      key={photo}
                      className="overflow-hidden rounded-lg border-0 bg-transparent p-0"
                      type="button"
                      onClick={() => setPreviewPhoto(photo)}
                      aria-label={`View ${name}'s photo`}
                    >
                      <img
                        className="aspect-square w-full cursor-zoom-in rounded-lg object-cover transition-transform hover:scale-[1.03]"
                        src={photo}
                        alt={`${name} gallery`}
                      />
                    </button>
                  ))}
                </div>
              ) : (
                <p className="m-0 text-xs text-[#85818a]">No photos</p>
              )}
            </div>
          </section>
        </div>
      )}
      {previewPhoto && (
        <ImagePreview
          src={previewPhoto}
          alt={`${name} enlarged photo`}
          onClose={() => setPreviewPhoto(null)}
        />
      )}
    </div>
  );
}
