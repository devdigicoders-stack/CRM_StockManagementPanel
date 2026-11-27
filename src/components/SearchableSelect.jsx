import { useState, useRef, useEffect } from "react";
import { FaSearch, FaChevronDown, FaTimes, FaCheck } from "react-icons/fa";

export default function SearchableSelect({
  options = [],
  value = "",
  onChange,
  placeholder = "Search...",
  defaultLabel = "Select an option",
  icon: Icon = null,
  className = "w-full",
  disabled = false,
  required = false,
  renderOption = null,
  renderSelected = null,
  focusColor = "rose",
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const containerRef = useRef(null);
  const searchInputRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    if (isOpen && searchInputRef.current) {
      searchInputRef.current.focus();
    }
    if (!isOpen) {
      setSearchTerm("");
    }
  }, [isOpen]);

  const selectedOption = options.find((opt) => String(opt.value) === String(value));

  const filteredOptions = options.filter((opt) => {
    if (!searchTerm) return true;
    const term = searchTerm.toLowerCase();
    const labelMatch = (opt.label || "").toLowerCase().includes(term);
    const subMatch = (opt.subLabel || "").toLowerCase().includes(term);
    const searchMatch = (opt.searchKey || "").toLowerCase().includes(term);
    return labelMatch || subMatch || searchMatch;
  });

  const handleSelect = (val) => {
    onChange(val);
    setIsOpen(false);
  };

  const ringFocusClass =
    focusColor === "emerald"
      ? "focus-within:border-emerald-500 focus-within:ring-1 focus-within:ring-emerald-500"
      : "focus-within:border-rose-500 focus-within:ring-1 focus-within:ring-rose-500";

  return (
    <div className={`relative ${className}`} ref={containerRef}>
      {/* Hidden input for HTML5 form validation */}
      <input
        tabIndex={-1}
        className="sr-only"
        value={value || ""}
        onChange={() => {}}
        required={required}
      />

      {/* Trigger Button */}
      <button
        type="button"
        disabled={disabled}
        onClick={() => !disabled && setIsOpen(!isOpen)}
        className={`w-full flex items-center justify-between pl-3.5 pr-3 py-2.5 rounded-xl border text-xs transition-all text-left cursor-pointer bg-gray-50 border-gray-200 text-gray-800 hover:border-gray-300 focus:outline-none ${
          isOpen
            ? focusColor === "emerald"
              ? "border-emerald-500 ring-1 ring-emerald-500 bg-white"
              : "border-rose-500 ring-1 ring-rose-500 bg-white"
            : ""
        } ${disabled ? "opacity-60 cursor-not-allowed" : ""}`}
      >
        <div className="flex items-center gap-2 truncate pr-2 flex-1">
          {Icon && <Icon className="text-gray-400 text-xs shrink-0" />}
          {selectedOption ? (
            renderSelected ? (
              renderSelected(selectedOption)
            ) : (
              <div className="truncate flex items-center gap-1.5">
                <span className="font-semibold text-gray-800 truncate">{selectedOption.label}</span>
                {selectedOption.badge && (
                  <span
                    className={`text-[10px] px-1.5 py-0.5 rounded-md font-bold shrink-0 ${
                      selectedOption.badgeColor || "bg-gray-100 text-gray-600"
                    }`}
                  >
                    {selectedOption.badge}
                  </span>
                )}
              </div>
            )
          ) : (
            <span className="text-gray-400 font-normal">{defaultLabel}</span>
          )}
        </div>
        <FaChevronDown
          className={`text-[10px] text-gray-400 transition-transform duration-200 shrink-0 ${
            isOpen ? "rotate-180" : ""
          }`}
        />
      </button>

      {/* Dropdown Menu */}
      {isOpen && (
        <div className="absolute left-0 top-full mt-1.5 w-full bg-white border border-gray-200 rounded-xl shadow-xl z-50 overflow-hidden animate-in fade-in zoom-in-95 duration-100">
          {/* Search Box Header */}
          <div className="p-2 border-b border-gray-100 bg-gray-50/70">
            <div className={`relative flex items-center bg-white border border-gray-200 rounded-lg px-2.5 py-1.5 ${ringFocusClass}`}>
              <FaSearch className="text-gray-400 text-xs shrink-0 mr-2" />
              <input
                ref={searchInputRef}
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder={placeholder}
                className="w-full bg-transparent border-0 p-0 text-xs text-gray-800 placeholder-gray-400 focus:outline-none"
              />
              {searchTerm && (
                <button
                  type="button"
                  onClick={() => setSearchTerm("")}
                  className="text-gray-400 hover:text-gray-600 text-xs p-0.5 cursor-pointer"
                >
                  <FaTimes />
                </button>
              )}
            </div>
            {options.length > 0 && (
              <div className="text-[10px] text-gray-400 px-1 pt-1 font-medium flex justify-between">
                <span>Showing {filteredOptions.length} of {options.length} options</span>
                {searchTerm && <span className="text-rose-600 font-semibold">Filtered</span>}
              </div>
            )}
          </div>

          {/* Options List */}
          <div className="max-h-60 overflow-y-auto p-1 divide-y divide-gray-50">
            {filteredOptions.length === 0 ? (
              <div className="p-4 text-center text-xs text-gray-400">
                No matching results found
              </div>
            ) : (
              filteredOptions.map((opt) => {
                const isSelected = String(opt.value) === String(value);
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => handleSelect(opt.value)}
                    className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-left text-xs transition-colors cursor-pointer ${
                      isSelected
                        ? "bg-rose-50 text-rose-900 font-medium"
                        : "hover:bg-gray-50 text-gray-700"
                    }`}
                  >
                    <div className="flex-1 pr-2 truncate">
                      {renderOption ? (
                        renderOption(opt, isSelected)
                      ) : (
                        <div className="flex flex-col">
                          <div className="flex items-center gap-1.5 truncate">
                            <span className="font-semibold truncate">{opt.label}</span>
                            {opt.badge && (
                              <span
                                className={`text-[10px] px-1.5 py-0.5 rounded-md font-bold shrink-0 ${
                                  opt.badgeColor || "bg-gray-100 text-gray-600"
                                }`}
                              >
                                {opt.badge}
                              </span>
                            )}
                          </div>
                          {opt.subLabel && (
                            <span className="text-[10px] text-gray-400 truncate mt-0.5">
                              {opt.subLabel}
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                    {isSelected && <FaCheck className="text-xs text-rose-600 shrink-0" />}
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}
