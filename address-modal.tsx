"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  AlertCircle,
  Check,
  ChevronDown,
  Loader2,
  LocateFixed,
  MapPin,
  Search,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/dovan/shared";
import {
  getDistrictsByProvince,
  getMunicipalitiesByDistrict,
  getProvinces,
  getTolesByLocation,
  matchReverseGeocodeToNepal,
} from "@/lib/dovan/nepal-locations";
import type { SavedAddress } from "@/lib/dovan/store";

type SearchableSelectProps = {
  label: string;
  placeholder: string;
  searchPlaceholder?: string;
  options: string[];
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  loading?: boolean;
  allowCustom?: boolean;
  required?: boolean;
  error?: string;
  emptyText?: string;
};

function SearchableSelect({
  label,
  placeholder,
  searchPlaceholder = "Search...",
  options,
  value,
  onChange,
  disabled = false,
  loading = false,
  allowCustom = false,
  required = false,
  error,
  emptyText = "No matching options",
}: SearchableSelectProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const [menuStyle, setMenuStyle] = useState<{
    top: number;
    left: number;
    width: number;
    openUp: boolean;
  } | null>(null);

  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const listboxId = useId();

  const allOptions = useMemo(() => {
    if (value && !options.some((o) => o.toLowerCase() === value.toLowerCase())) {
      return [value, ...options];
    }
    return options;
  }, [options, value]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return allOptions;
    return allOptions.filter((opt) => opt.toLowerCase().includes(q));
  }, [allOptions, query]);

  const trimmedQuery = query.trim();
  const canCreateCustom =
    allowCustom &&
    trimmedQuery.length > 0 &&
    !filtered.some((opt) => opt.toLowerCase() === trimmedQuery.toLowerCase());

  const totalItems = filtered.length + (canCreateCustom ? 1 : 0);

  const updatePosition = () => {
    const btn = triggerRef.current;
    if (!btn) return;
    const rect = btn.getBoundingClientRect();
    const spaceBelow = window.innerHeight - rect.bottom;
    const openUp = spaceBelow < 240 && rect.top > 240;
    setMenuStyle({
      top: openUp ? rect.top - 6 : rect.bottom + 6,
      left: rect.left,
      width: rect.width,
      openUp,
    });
  };

  useEffect(() => {
    if (!open) return;
    updatePosition();
    const timer = window.setTimeout(() => {
      searchInputRef.current?.focus();
    }, 20);

    const handleOutside = (event: MouseEvent | TouchEvent) => {
      const target = event.target as Node | null;
      if (
        target &&
        !triggerRef.current?.contains(target) &&
        !panelRef.current?.contains(target)
      ) {
        setOpen(false);
      }
    };

    const handleScrollOrResize = () => updatePosition();

    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("touchstart", handleOutside);
    window.addEventListener("resize", handleScrollOrResize);
    window.addEventListener("scroll", handleScrollOrResize, true);

    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("touchstart", handleOutside);
      window.removeEventListener("resize", handleScrollOrResize);
      window.removeEventListener("scroll", handleScrollOrResize, true);
    };
  }, [open]);

  const selectValue = (next: string) => {
    onChange(next);
    setOpen(false);
    setQuery("");
    triggerRef.current?.focus();
  };

  const handleKeyDown = (event: React.KeyboardEvent) => {
    if (!open) {
      if (event.key === "Enter" || event.key === " " || event.key === "ArrowDown") {
        event.preventDefault();
        if (!disabled) {
          setQuery("");
          setActiveIndex(0);
          setOpen(true);
        }
      }
      return;
    }

    if (event.key === "Escape") {
      event.preventDefault();
      setOpen(false);
      triggerRef.current?.focus();
    } else if (event.key === "ArrowDown") {
      event.preventDefault();
      setActiveIndex((prev) => (totalItems > 0 ? (prev + 1) % totalItems : 0));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex((prev) => (totalItems > 0 ? (prev - 1 + totalItems) % totalItems : 0));
    } else if (event.key === "Enter") {
      event.preventDefault();
      if (activeIndex < filtered.length && filtered[activeIndex]) {
        selectValue(filtered[activeIndex]);
      } else if (canCreateCustom) {
        selectValue(trimmedQuery);
      }
    }
  };

  return (
    <div className="form-field">
      <span className="flex items-center justify-between text-xs font-medium text-foreground">
        <span>
          {label}
          {required && <span className="text-destructive ml-0.5">*</span>}
        </span>
        {loading && (
          <span className="inline-flex items-center gap-1 text-[11px] text-primary font-normal">
            <Loader2 size={11} className="animate-spin" />
            Detecting...
          </span>
        )}
      </span>

      <button
        ref={triggerRef}
        type="button"
        role="combobox"
        aria-expanded={open}
        aria-controls={listboxId}
        aria-invalid={Boolean(error)}
        disabled={disabled}
        onClick={() => {
          if (disabled) return;
          setQuery("");
          setActiveIndex(0);
          setOpen((prev) => !prev);
        }}
        onKeyDown={handleKeyDown}
        className={`address-select-trigger ${error ? "has-error" : ""} ${open ? "is-open" : ""}`}
      >
        <span className={`truncate ${value ? "text-foreground" : "text-muted-foreground"}`}>
          {value || placeholder}
        </span>
        <ChevronDown
          size={15}
          className={`shrink-0 text-muted-foreground transition-transform duration-200 ${
            open ? "rotate-180 text-primary" : ""
          }`}
        />
      </button>

      {error && <span className="text-[11px] text-destructive font-normal mt-0.5">{error}</span>}

      {open &&
        menuStyle &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            ref={panelRef}
            id={listboxId}
            role="listbox"
            className={`address-dropdown-panel ${menuStyle.openUp ? "is-up" : ""}`}
            style={{
              position: "fixed",
              top: menuStyle.openUp ? undefined : menuStyle.top,
              bottom: menuStyle.openUp ? window.innerHeight - menuStyle.top : undefined,
              left: menuStyle.left,
              width: menuStyle.width,
            }}
            onKeyDown={handleKeyDown}
          >
            <div className="address-dropdown-search">
              <Search size={13} className="text-muted-foreground shrink-0" />
              <input
                ref={searchInputRef}
                type="text"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setActiveIndex(0);
                }}
                placeholder={searchPlaceholder}
                aria-label={`Search ${label}`}
              />
              {query && (
                <button
                  type="button"
                  onClick={() => {
                    setQuery("");
                    setActiveIndex(0);
                    searchInputRef.current?.focus();
                  }}
                  className="text-muted-foreground hover:text-foreground p-0.5 cursor-pointer"
                  aria-label="Clear filter"
                >
                  <X size={12} />
                </button>
              )}
            </div>

            <div className="address-dropdown-list">
              {filtered.map((opt, index) => {
                const isSelected = opt.toLowerCase() === value.toLowerCase();
                const isActive = index === activeIndex;
                return (
                  <button
                    key={opt}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    className={`address-dropdown-option ${isSelected ? "is-selected" : ""} ${
                      isActive ? "is-active" : ""
                    }`}
                    onMouseEnter={() => setActiveIndex(index)}
                    onClick={() => selectValue(opt)}
                  >
                    <span className="truncate">{opt}</span>
                    {isSelected && <Check size={14} className="text-primary shrink-0" />}
                  </button>
                );
              })}

              {canCreateCustom && (
                <button
                  type="button"
                  role="option"
                  aria-selected={false}
                  className={`address-dropdown-option ${
                    activeIndex === filtered.length ? "is-active" : ""
                  }`}
                  onMouseEnter={() => setActiveIndex(filtered.length)}
                  onClick={() => selectValue(trimmedQuery)}
                >
                  <span className="truncate text-primary font-medium">
                    Use &ldquo;{trimmedQuery}&rdquo;
                  </span>
                  <Check size={14} className="text-primary shrink-0 opacity-60" />
                </button>
              )}

              {filtered.length === 0 && !canCreateCustom && (
                <div className="px-3 py-4 text-center text-xs text-muted-foreground">
                  {emptyText}
                </div>
              )}
            </div>
          </div>,
          document.body,
        )}
    </div>
  );
}

const ADDRESS_LABELS = ["Home", "Work", "Other"] as const;

type FormErrors = Partial<
  Record<"label" | "name" | "phone" | "province" | "municipality" | "district" | "tole", string>
>;

export function AddressForm({
  initialAddress,
  defaultName = "",
  defaultPhone = "",
  onCancel,
  onSave,
  inline = false,
}: {
  initialAddress?: SavedAddress | null;
  defaultName?: string;
  defaultPhone?: string;
  onCancel?: () => void;
  onSave: (payload: Omit<SavedAddress, "id">, existingId?: number) => void;
  inline?: boolean;
}) {
  const [label, setLabel] = useState(initialAddress?.label || "Home");
  const [name, setName] = useState(initialAddress?.name ?? defaultName);
  const [phone, setPhone] = useState(initialAddress?.phone ?? defaultPhone);
  const [province, setProvince] = useState(initialAddress?.province ?? "");
  const [municipality, setMunicipality] = useState(initialAddress?.municipality ?? "");
  const [district, setDistrict] = useState(initialAddress?.district ?? "");
  const [tole, setTole] = useState(initialAddress?.tole ?? "");
  const [street, setStreet] = useState(initialAddress?.street ?? "");
  const [latitude, setLatitude] = useState<number | undefined>(initialAddress?.latitude);
  const [longitude, setLongitude] = useState<number | undefined>(initialAddress?.longitude);

  const [detectingGps, setDetectingGps] = useState(false);
  const [gpsError, setGpsError] = useState("");
  const [gpsDetectedNote, setGpsDetectedNote] = useState("");
  const [errors, setErrors] = useState<FormErrors>({});

  const provinces = useMemo(() => getProvinces(), []);
  const districts = useMemo(() => getDistrictsByProvince(province), [province]);
  const municipalities = useMemo(() => getMunicipalitiesByDistrict(district), [district]);
  const toles = useMemo(
    () => getTolesByLocation(province, district, municipality),
    [province, district, municipality],
  );

  const handleProvinceChange = (nextProvince: string) => {
    setProvince(nextProvince);
    setDistrict("");
    setMunicipality("");
    setTole("");
    setErrors((prev) => ({
      ...prev,
      province: undefined,
      district: undefined,
      municipality: undefined,
      tole: undefined,
    }));
  };

  const handleDistrictChange = (nextDistrict: string) => {
    setDistrict(nextDistrict);
    setMunicipality("");
    setTole("");
    setErrors((prev) => ({
      ...prev,
      district: undefined,
      municipality: undefined,
      tole: undefined,
    }));
  };

  const handleMunicipalityChange = (nextMunicipality: string) => {
    setMunicipality(nextMunicipality);
    setTole("");
    setErrors((prev) => ({
      ...prev,
      municipality: undefined,
      tole: undefined,
    }));
  };

  const handleDetectLocation = () => {
    setGpsError("");
    setGpsDetectedNote("");

    if (typeof navigator === "undefined" || !navigator.geolocation) {
      setGpsError("Geolocation is not supported by your browser. Please enter your address manually.");
      return;
    }

    setDetectingGps(true);
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const lat = position.coords.latitude;
        const lon = position.coords.longitude;
        setLatitude(lat);
        setLongitude(lon);

        try {
          const response = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${encodeURIComponent(
              lat,
            )}&lon=${encodeURIComponent(lon)}&addressdetails=1&accept-language=en`,
            {
              headers: {
                Accept: "application/json",
              },
            },
          );

          if (!response.ok) {
            throw new Error(`Reverse geocoding failed (${response.status})`);
          }

          const data = (await response.json()) as {
            address?: Record<string, string | undefined>;
          };

          const matched = matchReverseGeocodeToNepal(data.address ?? {});
          if (matched.province) setProvince(matched.province);
          if (matched.municipality) setMunicipality(matched.municipality);
          if (matched.district) setDistrict(matched.district);
          if (matched.tole) setTole(matched.tole);
          if (matched.street) setStreet(matched.street);

          setErrors((prev) => ({
            ...prev,
            province: undefined,
            municipality: undefined,
            district: undefined,
            tole: undefined,
          }));
          setGpsDetectedNote(
            "Location detected. Please review and adjust any details before saving.",
          );
        } catch {
          setGpsError(
            "GPS coordinates captured, but we could not resolve the street address. Please select your location manually.",
          );
        } finally {
          setDetectingGps(false);
        }
      },
      (geoError) => {
        setDetectingGps(false);
        if (geoError.code === geoError.PERMISSION_DENIED) {
          setGpsError(
            "Location permission was denied. Allow location access in your browser or enter your address manually.",
          );
        } else if (geoError.code === geoError.TIMEOUT) {
          setGpsError("Location request timed out. Please try again or enter your address manually.");
        } else {
          setGpsError(
            "Unable to detect your current location. Please enter your address manually.",
          );
        }
      },
      {
        enableHighAccuracy: true,
        timeout: 12000,
        maximumAge: 0,
      },
    );
  };

  const submitAddress = () => {
    const nextErrors: FormErrors = {};
    const cleanPhone = phone.replace(/[\s-]+/g, "");

    if (!label.trim()) nextErrors.label = "Please select an address label.";
    if (name.trim().length < 2) nextErrors.name = "Please enter your full name.";
    if (!/^[0-9]{10}$/.test(cleanPhone)) {
      nextErrors.phone = "Please enter a valid 10-digit phone number.";
    }
    if (!province.trim()) nextErrors.province = "Please select a province.";
    if (!municipality.trim()) nextErrors.municipality = "Please select a municipality.";
    if (!district.trim()) nextErrors.district = "Please select a district.";
    if (!tole.trim()) nextErrors.tole = "Please select or enter your Tole / Area.";

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    const formattedAddress = [
      street.trim(),
      tole.trim(),
      municipality.trim(),
      district.trim(),
      province.trim(),
    ]
      .filter(Boolean)
      .join(", ");

    onSave(
      {
        label: label.trim(),
        name: name.trim(),
        phone: cleanPhone,
        address: formattedAddress,
        province: province.trim(),
        municipality: municipality.trim(),
        district: district.trim(),
        tole: tole.trim(),
        street: street.trim() || undefined,
        ...(typeof latitude === "number" && typeof longitude === "number"
          ? { latitude, longitude }
          : {}),
      },
      initialAddress?.id,
    );
  };

  const fieldsContent = (
    <>
        {/* 1. Address Label */}
        <div className="form-field">
          <span className="text-xs font-medium text-foreground">
            Address Label<span className="text-destructive ml-0.5">*</span>
          </span>
          <div className="grid grid-cols-3 gap-2">
            {ADDRESS_LABELS.map((option) => {
              const active = label === option;
              return (
                <button
                  key={option}
                  type="button"
                  onClick={() => {
                    setLabel(option);
                    setErrors((prev) => ({ ...prev, label: undefined }));
                  }}
                  className={`address-label-pill ${active ? "is-active" : ""}`}
                >
                  {option}
                </button>
              );
            })}
          </div>
          {errors.label && (
            <span className="text-[11px] text-destructive font-normal">{errors.label}</span>
          )}
        </div>

        {/* 2 & 3. Full Name & Phone Number */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <label className="form-field">
            <span className="text-xs font-medium text-foreground">
              Full Name<span className="text-destructive ml-0.5">*</span>
            </span>
            <input
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                setErrors((prev) => ({ ...prev, name: undefined }));
              }}
              placeholder="Your full name"
              aria-invalid={Boolean(errors.name)}
            />
            {errors.name && (
              <span className="text-[11px] text-destructive font-normal">{errors.name}</span>
            )}
          </label>

          <label className="form-field">
            <span className="text-xs font-medium text-foreground">
              Phone Number<span className="text-destructive ml-0.5">*</span>
            </span>
            <input
              type="tel"
              value={phone}
              onChange={(e) => {
                setPhone(e.target.value);
                setErrors((prev) => ({ ...prev, phone: undefined }));
              }}
              placeholder="10-digit number"
              aria-invalid={Boolean(errors.phone)}
            />
            {errors.phone && (
              <span className="text-[11px] text-destructive font-normal">{errors.phone}</span>
            )}
          </label>
        </div>

        {/* 4. Use My Current Location Button */}
        <div className="pt-1">
          <button
            type="button"
            onClick={handleDetectLocation}
            disabled={detectingGps}
            className="gps-detect-btn"
          >
            {detectingGps ? (
              <>
                <Loader2 size={15} className="animate-spin text-primary shrink-0" />
                <span>Detecting your location...</span>
              </>
            ) : (
              <>
                <LocateFixed size={15} className="text-primary shrink-0" />
                <span>Use My Current Location</span>
              </>
            )}
          </button>

          {gpsDetectedNote && (
            <p className="flex items-start gap-1.5 text-[11px] text-primary mt-2">
              <MapPin size={13} className="shrink-0 mt-0.5" />
              <span>
                {gpsDetectedNote}
                {typeof latitude === "number" && typeof longitude === "number" && (
                  <span className="text-muted-foreground ml-1">
                    ({latitude.toFixed(4)}, {longitude.toFixed(4)})
                  </span>
                )}
              </span>
            </p>
          )}

          {gpsError && (
            <p className="flex items-start gap-1.5 text-[11px] text-destructive mt-2" role="alert">
              <AlertCircle size={13} className="shrink-0 mt-0.5" />
              <span>{gpsError}</span>
            </p>
          )}
        </div>

        {/* 5–9. Structured Complete Address Hierarchy */}
        <div className="pt-2 border-t border-border space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {/* 5. Province */}
            <SearchableSelect
              label="Province"
              placeholder="Select province"
              searchPlaceholder="Search province..."
              options={provinces}
              value={province}
              onChange={handleProvinceChange}
              loading={detectingGps}
              required
              error={errors.province}
            />

            {/* 6. District */}
            <SearchableSelect
              label="District"
              placeholder={province ? "Select district" : "Select province first"}
              searchPlaceholder="Search district..."
              options={districts}
              value={district}
              onChange={handleDistrictChange}
              disabled={!province}
              loading={detectingGps}
              required
              error={errors.district}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {/* 7. Municipality / Rural Municipality */}
            <SearchableSelect
              label="Municipality / Rural Municipality"
              placeholder={district ? "Select municipality or rural municipality" : "Select district first"}
              searchPlaceholder="Search municipality or rural municipality..."
              options={municipalities}
              value={municipality}
              onChange={handleMunicipalityChange}
              disabled={!district}
              loading={detectingGps}
              required
              error={errors.municipality}
            />

            {/* 8. Tole / Area */}
            <SearchableSelect
              label="Tole / Area"
              placeholder="Select or type Tole / Area"
              searchPlaceholder="Search or type Tole / Area..."
              options={toles}
              value={tole}
              onChange={(val) => {
                setTole(val);
                setErrors((prev) => ({ ...prev, tole: undefined }));
              }}
              loading={detectingGps}
              allowCustom
              required
              error={errors.tole}
              emptyText="Type your Tole or area name above"
            />
          </div>

          {/* 9. Street Address / Landmark (Optional) */}
          <label className="form-field">
            <span className="text-xs font-medium text-foreground">
              Street Address / Landmark{" "}
              <span className="text-muted-foreground font-normal">(Optional)</span>
            </span>
            <input
              value={street}
              onChange={(e) => setStreet(e.target.value)}
              placeholder="House no., street name, or nearby landmark"
            />
          </label>
        </div>

        {/* 10. Save Address Button */}
        <div className={inline ? "flex flex-col sm:flex-row gap-2.5 pt-2" : "pt-2"}>
          <Button
            type={inline ? "button" : "submit"}
            onClick={inline ? submitAddress : undefined}
            className={inline ? "flex-1" : "w-full"}
          >
            {initialAddress ? "Update Address" : "Save Address"}
            <Check />
          </Button>
          {inline && onCancel && (
            <Button type="button" variant="outline" onClick={onCancel}>
              Cancel
            </Button>
          )}
        </div>
    </>
  );

  if (inline) {
    return <div className="space-y-3.5">{fieldsContent}</div>;
  }

  return (
    <form
      className="space-y-3.5"
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        submitAddress();
      }}
    >
      {fieldsContent}
    </form>
  );
}

export function AddressModal({
  initialAddress,
  defaultName = "",
  defaultPhone = "",
  onClose,
  onSave,
}: {
  initialAddress?: SavedAddress | null;
  defaultName?: string;
  defaultPhone?: string;
  onClose: () => void;
  onSave: (payload: Omit<SavedAddress, "id">, existingId?: number) => void;
}) {
  return (
    <Modal
      title={initialAddress ? "Edit delivery address" : "Add a delivery address"}
      close={onClose}
    >
      <AddressForm
        initialAddress={initialAddress}
        defaultName={defaultName}
        defaultPhone={defaultPhone}
        onSave={onSave}
      />
    </Modal>
  );
}
