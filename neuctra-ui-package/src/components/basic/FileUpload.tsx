"use client";

import React, { forwardRef, useEffect, useId, useRef, useState } from "react";
import { UploadCloud, File as FileIcon, X } from "lucide-react";
import { cn } from "../../lib/cn";
import { useFormReset } from "../../lib/useFormReset";
import { iconBoxClass, type IconVariant } from "../../lib/iconBox";

export interface FileUploadProps {
  /** Fired with the full current file list on every change. */
  onFilesChange?: (files: File[]) => void;
  /** Fired for each rejected file with the reason. */
  onError?: (message: string, file: File) => void;
  /** Allow selecting or dropping more than one file. */
  multiple?: boolean;
  /** Native accept string, e.g. "image/*,.pdf". */
  accept?: string;
  /** Per-file size limit in megabytes; oversized files are rejected. */
  maxSizeMB?: number;
  /** Maximum number of files allowed in total; extra files are rejected. */
  maxFiles?: number;
  /** Headline text inside the drop zone. */
  label?: string;
  /** Sub-line text inside the drop zone; defaults to a summary of accept/maxSizeMB/maxFiles. */
  description?: string;
  /** Disables the drop zone and file input. */
  disabled?: boolean;
  /** Hide the built-in selected-files list. */
  hideFileList?: boolean;
  /** Submits the files with the surrounding form under this name. */
  name?: string;
  /** Id applied to the hidden file input. */
  id?: string;
  /** Additional classes for the outermost wrapper. */
  className?: string;

  /** Additional classes for the drop zone label/container. */
  dropzoneClassName?: string;
  /** Icon style: "plain" (icon only), "soft" (tinted box) or "solid" (filled box in the theme colour). */
  iconVariant?: IconVariant;
  /** Additional classes for the upload icon wrapper. */
  iconClassName?: string;
  /** Additional classes for the headline text. */
  labelClassName?: string;
  /** Additional classes for the sub-line description text. */
  descriptionClassName?: string;
  /** Additional classes for the inline rejection message. */
  errorClassName?: string;
  /** Additional classes for the selected-files list container. */
  listClassName?: string;
  /** Additional classes for each file row in the list. */
  fileItemClassName?: string;
  /** Additional classes for the file icon in each row. */
  fileIconClassName?: string;
  /** Additional classes for the file name text. */
  fileNameClassName?: string;
  /** Additional classes for the file size text. */
  fileSizeClassName?: string;
  /** Additional classes for the per-file remove button. */
  removeButtonClassName?: string;
}

const formatBytes = (bytes: number) => {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

/** Same rules as the native `accept`, which browsers don't apply to dropped files. */
const isAccepted = (file: File, accept: string) => {
  const name = file.name.toLowerCase();
  const type = file.type.toLowerCase();
  return accept
    .toLowerCase()
    .split(",")
    .map((rule) => rule.trim())
    .some((rule) =>
      rule.startsWith(".")
        ? name.endsWith(rule)
        : rule === "*" || rule === "*/*"
          ? true
          : rule.endsWith("/*")
            ? type.startsWith(rule.slice(0, -1))
            : rule !== "" && type === rule,
    );
};

export const FileUpload = forwardRef<HTMLInputElement, FileUploadProps>(
  function FileUpload(
    {
      onFilesChange,
      onError,
      multiple = false,
      accept,
      maxSizeMB,
      maxFiles,
      label = "Click to upload or drag and drop",
      description,
      disabled = false,
      hideFileList = false,
      name,
      id,
      className,

      dropzoneClassName,
      iconVariant,
      iconClassName,
      labelClassName,
      descriptionClassName,
      errorClassName,
      listClassName,
      fileItemClassName,
      fileIconClassName,
      fileNameClassName,
      fileSizeClassName,
      removeButtonClassName,
    },
    ref,
  ) {
    const generatedId = useId();
    const inputId = id ?? generatedId;
    const inputRef = useRef<HTMLInputElement | null>(null);
    const [files, setFiles] = useState<File[]>([]);
    const [dragging, setDragging] = useState(false);
    const [message, setMessage] = useState<string | null>(null);

    // The input people pick with is emptied every time, so that the same file can
    // be picked again. A second one carries the list into the form.
    const formInputRef = useRef<HTMLInputElement | null>(null);
    useEffect(() => {
      if (!formInputRef.current) return;
      const transfer = new DataTransfer();
      files.forEach((file) => transfer.items.add(file));
      formInputRef.current.files = transfer.files;
    }, [files, name]);

    useFormReset(inputRef, () => {
      setMessage(null);
      setFiles([]);
      onFilesChange?.([]);
    });

    const addFiles = (incoming: FileList | File[]) => {
      if (disabled) return;
      setMessage(null);

      let next = multiple ? [...files] : [];
      for (const file of Array.from(incoming)) {
        // Skip a file that is already in the list.
        if (
          next.some(
            (f) =>
              f.name === file.name &&
              f.size === file.size &&
              f.lastModified === file.lastModified,
          )
        ) {
          continue;
        }
        if (accept && !isAccepted(file, accept)) {
          const msg = `"${file.name}" is not an accepted file type`;
          setMessage(msg);
          onError?.(msg, file);
          continue;
        }
        if (maxSizeMB && file.size > maxSizeMB * 1024 * 1024) {
          const msg = `"${file.name}" exceeds the ${maxSizeMB} MB limit`;
          setMessage(msg);
          onError?.(msg, file);
          continue;
        }
        if (maxFiles && next.length >= maxFiles) {
          const msg = `Maximum of ${maxFiles} files`;
          setMessage(msg);
          onError?.(msg, file);
          continue;
        }
        next.push(file);
        if (!multiple) break;
      }

      // A rejected file must not clear the one already chosen.
      if (!multiple && next.length === 0) return;
      setFiles(next);
      onFilesChange?.(next);
    };

    const removeFile = (index: number) => {
      const next = files.filter((_, i) => i !== index);
      setMessage(null);
      setFiles(next);
      onFilesChange?.(next);
    };

    return (
      <div className={cn("w-full", className)}>
        <label
          htmlFor={inputId}
          onDragOver={(e) => {
            e.preventDefault();
            if (!disabled) setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragging(false);
            addFiles(e.dataTransfer.files);
          }}
          className={cn(
            "relative flex w-full flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed px-6 py-10 text-center transition-colors",
            dragging
              ? "border-primary bg-primary/5"
              : "border-border bg-transparent hover:border-muted-foreground/50 hover:bg-accent/30",
            disabled ? "cursor-not-allowed opacity-50" : "cursor-pointer",
            "focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2 focus-within:ring-offset-background",
            dropzoneClassName,
          )}
        >
          {name && (
            <input ref={formInputRef} type="file" name={name} multiple={multiple} disabled={disabled} hidden />
          )}
          <input
            ref={(el) => {
              inputRef.current = el;
              if (typeof ref === "function") ref(el);
              else if (ref) ref.current = el;
            }}
            id={inputId}
            type="file"
            multiple={multiple}
            accept={accept}
            disabled={disabled}
            onChange={(e) => {
              if (e.target.files) addFiles(e.target.files);
              // Allow re-selecting the same file.
              e.target.value = "";
            }}
            className="sr-only"
          />

          <span
            aria-hidden="true"
            className={
              iconVariant
                ? iconBoxClass(iconVariant, { tone: "primary", size: "lg", className: iconClassName })
                : cn("rounded-full bg-muted p-3 text-muted-foreground", iconClassName)
            }
          >
            <UploadCloud className="h-6 w-6" />
          </span>

          <p className={cn("text-sm font-medium text-foreground", labelClassName)}>{label}</p>

          <p className={cn("text-xs text-muted-foreground", descriptionClassName)}>
            {description ??
              [
                accept ? `Accepted: ${accept}` : null,
                maxSizeMB ? `Max ${maxSizeMB} MB` : null,
                maxFiles ? `Up to ${maxFiles} files` : null,
              ]
                .filter(Boolean)
                .join(" · ")}
          </p>
        </label>

        {message && (
          <p role="alert" className={cn("mt-2 text-xs font-medium text-destructive", errorClassName)}>
            {message}
          </p>
        )}

        {!hideFileList && files.length > 0 && (
          <ul className={cn("mt-3 space-y-2", listClassName)}>
            {files.map((file, i) => (
              <li
                // By position: the focused remove button then becomes the next file's.
                key={i}
                className={cn(
                  "flex items-center gap-3 rounded-lg border border-border bg-card px-3 py-2",
                  fileItemClassName,
                )}
              >
                <FileIcon
                  aria-hidden="true"
                  className={cn("h-4 w-4 shrink-0 text-muted-foreground", fileIconClassName)}
                />
                <div className="min-w-0 flex-1">
                  <p className={cn("truncate text-sm font-medium text-foreground", fileNameClassName)}>
                    {file.name}
                  </p>
                  <p className={cn("text-xs text-muted-foreground", fileSizeClassName)}>
                    {formatBytes(file.size)}
                  </p>
                </div>
                <button
                  type="button"
                  aria-label={`Remove ${file.name}`}
                  disabled={disabled}
                  onClick={(e) => {
                    // Removing the last one with the keyboard would drop focus to <body>.
                    if (e.detail === 0 && i === files.length - 1) {
                      const previous = e.currentTarget.parentElement?.previousElementSibling;
                      (previous?.querySelector("button") ?? inputRef.current)?.focus();
                    }
                    removeFile(i);
                  }}
                  className={cn(
                    "shrink-0 rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50",
                    removeButtonClassName,
                  )}
                >
                  <X aria-hidden="true" className="h-4 w-4" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    );
  },
);

FileUpload.displayName = "FileUpload";
