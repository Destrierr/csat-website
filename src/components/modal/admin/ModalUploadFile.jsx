import { useState, useRef } from "react";
import Modal from "../Modal";
import Button from "../../button/Button";

import {
  ArrowUpTrayIcon,
  DocumentArrowDownIcon,
  DocumentTextIcon,
} from "@heroicons/react/24/outline";

const MAX_FILE_SIZE_MB = 5;

const ALLOWED_FILE_TYPES = [
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  "application/vnd.ms-excel",
];

function ModalImportPegawai({ open, onClose, onSubmit }) {
  const [file, setFile] = useState(null);
  const [errorMessage, setErrorMessage] = useState("");
  const [isDragging, setIsDragging] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const fileInputRef = useRef(null);

  const handleDownloadTemplate = () => {
  const link = document.createElement("a");

  link.href = "/template-import-data-pegawai.xlsx";
  link.download = "template-import-data-pegawai.xlsx";

  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

  const handleFile = (selectedFile) => {
    if (!selectedFile) return;

    if (!ALLOWED_FILE_TYPES.includes(selectedFile.type)) {
      setFile(null);
      setErrorMessage(
        "Format file tidak sesuai. Silakan upload file Excel (.xlsx atau .xls)."
      );
      return;
    }

    if (selectedFile.size > MAX_FILE_SIZE_MB * 1024 * 1024) {
      setFile(null);
      setErrorMessage(
        `Ukuran file maksimal ${MAX_FILE_SIZE_MB}MB.`
      );
      return;
    }

    setErrorMessage("");
    setFile(selectedFile);
  };

  const handleFileInputChange = (e) => {
    handleFile(e.target.files?.[0]);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);

    handleFile(e.dataTransfer.files?.[0]);
  };

  const handleRemoveFile = () => {
    setFile(null);
    setErrorMessage("");

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const resetState = () => {
    setFile(null);
    setErrorMessage("");
    setIsDragging(false);

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleClose = () => {
    if (submitting) return;

    resetState();
    onClose?.();
  };

  const handleSubmit = async () => {
    if (!file || submitting) return;

    setSubmitting(true);
    setErrorMessage("");

    try {
      await onSubmit?.(file);

      resetState();
      onClose?.();
    } catch (err) {
      setErrorMessage(
        err?.message ||
          "Gagal mengimport data pegawai. Silakan coba lagi."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title="Import Data Pegawai"
      size="xl"
      footer={
        <>
          <Button
            variant="secondary"
            size="medium"
            onClick={handleClose}
            disabled={submitting}
          >
            Batal
          </Button>

          <Button
            variant="primary"
            size="medium"
            leftIcon={ArrowUpTrayIcon}
            onClick={handleSubmit}
            disabled={!file || submitting}
          >
            {submitting ? "Mengimport..." : "Import Data"}
          </Button>
        </>
      }
    >
      <div className="space-y-4">

        {/* Header */}
        <div>
          <p className="text-sm font-semibold text-gray-900">
            Import Data Pegawai
          </p>

          <p className="text-sm text-gray-400 mt-1">
            Upload file Excel untuk menambahkan data
            pegawai secara massal.
          </p>
        </div>

        {/* Upload Area */}
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          className={`w-full rounded-2xl border-2 border-dashed p-10
            flex flex-col items-center justify-center text-center
            transition-colors ${
              isDragging
                ? "border-sky-400 bg-sky-50"
                : "border-gray-200 bg-gray-50"
            }`}
        >
          <div className="w-14 h-14 rounded-full bg-sky-500 flex items-center justify-center mb-4">
            <DocumentTextIcon className="w-7 h-7 text-white" />
          </div>

          {file ? (
            <>
              <p className="text-base font-semibold text-gray-900">
                {file.name}
              </p>

              <p className="text-sm text-gray-400 mt-1">
                {(file.size / 1024 / 1024).toFixed(2)} MB
              </p>

              <button
                type="button"
                onClick={handleRemoveFile}
                className="mt-3 text-sm font-semibold text-red-500 hover:text-red-600"
              >
                Hapus file
              </button>
            </>
          ) : (
            <>
              <p className="text-base font-semibold text-gray-900">
                Tarik & lepas file Excel di sini
              </p>

              <p className="text-sm text-gray-400 mt-1 mb-4">
                atau pilih file dari perangkat
              </p>

              <button
                type="button"
                onClick={() =>
                  fileInputRef.current?.click()
                }
                className="flex items-center gap-1.5 text-sm font-semibold text-sky-500 hover:text-sky-600"
              >
                <ArrowUpTrayIcon className="w-4 h-4" />
                Pilih File
              </button>
            </>
          )}

          <input
            ref={fileInputRef}
            type="file"
            accept=".xlsx,.xls"
            onChange={handleFileInputChange}
            className="hidden"
          />
        </div>

        {/* Error */}
        {errorMessage && (
          <div className="rounded-xl bg-red-50 px-4 py-3">
            <p className="text-sm text-red-600">
              {errorMessage}
            </p>
          </div>
        )}

        {/* Template */}
        <div className="flex items-center justify-between rounded-xl bg-gray-50 px-4 py-3">
          <div>
            <p className="text-sm font-medium text-gray-700">
              Belum punya template?
            </p>

            <p className="text-xs text-gray-400 mt-1">
              Gunakan template Excel yang telah disediakan.
            </p>
          </div>

          <Button
            variant="secondary"
            size="small"
            leftIcon={DocumentArrowDownIcon}
            type="button"
            onClick={handleDownloadTemplate}
          >
            Download Template
          </Button>
        </div>

      </div>
    </Modal>
  );
}

export default ModalImportPegawai;