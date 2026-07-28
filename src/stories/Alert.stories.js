import React, { useState } from "react";
import Alert from "../components/alert/Alert";

const baseArgs = {
	title: "Berhasil",
	description: "Operasi berhasil diproses dan data sudah tersimpan.",
	type: "success",
	mode: "inline",
	duration: 0,
	showCloseButton: true,
	closeLabel: "Tutup alert",
	offsetTop: 16,
	offsetRight: 16,
};

export default {
	title: "Components/Alert",
	component: Alert,
	parameters: {
		layout: "padded",
		docs: {
			description: {
				component:
					"Alert komponen notifikasi dengan type (`general`, `info`, `success`, `warning`, `delete`), mode (`inline`/`absolute`), optional auto-close (`duration`), close button, dan callback `onClose(reason)`.",
			},
		},
	},
	tags: ["autodocs"],
	args: {
		...baseArgs,
	},
	argTypes: {
		title: {
			control: "text",
			description: "Judul alert (wajib).",
			table: { category: "Content" },
		},
		description: {
			control: "text",
			description: "Deskripsi alert (wajib).",
			table: { category: "Content" },
		},
		type: {
			control: "radio",
			options: ["general", "info", "success", "warning", "delete"],
			description: "Tipe/tone alert.",
			table: { category: "Appearance", defaultValue: { summary: "info" } },
		},
		mode: {
			control: "radio",
			options: ["inline", "absolute"],
			description: "Mode posisi alert.",
			table: { category: "Behavior", defaultValue: { summary: "inline" } },
		},
		duration: {
			control: { type: "number", min: 0, step: 100 },
			description: "Durasi auto-close dalam ms. `0` berarti tidak auto-close.",
			table: { category: "Behavior", defaultValue: { summary: "0" } },
		},
		showCloseButton: {
			control: "boolean",
			description: "Tampilkan tombol close manual.",
			table: { category: "Behavior", defaultValue: { summary: "true" } },
		},
		closeLabel: {
			control: "text",
			description: "Accessible label untuk tombol close.",
			table: { category: "Accessibility", defaultValue: { summary: "Tutup alert" } },
		},
		offsetTop: {
			control: { type: "number", min: 0, step: 4 },
			description: "Jarak dari atas saat mode absolute.",
			table: { category: "Position", defaultValue: { summary: "16" } },
		},
		offsetRight: {
			control: { type: "number", min: 0, step: 4 },
			description: "Jarak dari kanan saat mode absolute.",
			table: { category: "Position", defaultValue: { summary: "16" } },
		},
		className: {
			control: "text",
			description: "Class tambahan untuk container alert.",
			table: { category: "Appearance" },
		},
		onClose: {
			action: "close",
			description: "Dipanggil saat alert hilang, dengan reason `manual` atau `timeout`.",
			table: { category: "Events" },
		},
	},
};

export const Playground = {};

export const InlineSuccess = {
	args: {
		title: "Berhasil",
		description: "Data berhasil diperbarui.",
		type: "success",
		mode: "inline",
	},
};

export const AbsoluteAutoClose = {
	parameters: {
		docs: {
			description: {
				story: "Contoh absolute alert dengan auto-close 3 detik.",
			},
		},
	},
	args: {
		title: "Notifikasi",
		description: "Alert ini akan menutup otomatis.",
		type: "info",
		mode: "absolute",
		duration: 3000,
		offsetTop: 24,
		offsetRight: 24,
	},
	render: (args) =>
		React.createElement(
			"div",
			{
				style: {
					minHeight: "160px",
					position: "relative",
					border: "1px dashed var(--border)",
					borderRadius: "12px",
				},
			},
			React.createElement(Alert, args),
		),
};

export const NoCloseButton = {
	args: {
		title: "Info",
		description: "Alert ini tanpa tombol close manual.",
		type: "info",
		showCloseButton: false,
	},
};

export const AllTypes = {
	parameters: {
		docs: {
			description: {
				story: "Preview semua type alert dalam satu tampilan.",
			},
		},
	},
	render: (args) => {
		const types = ["general", "info", "success", "warning", "delete"];

		return React.createElement(
			"div",
			{ style: { display: "grid", gap: "12px", width: "min(780px, 100%)" } },
			...types.map((type) =>
				React.createElement(Alert, {
					...args,
					key: type,
					type,
					title: `Type: ${type}`,
					description: `Ini contoh alert dengan type ${type}.`,
				}),
			),
		);
	},
	args: {
		mode: "inline",
		duration: 0,
	},
};
